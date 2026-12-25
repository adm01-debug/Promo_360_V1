// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { assinar, assinarCorpo } from '../_shared/promo-tarefas/assinatura.ts';
import { lerAviso, receberAviso, segredosPorFonte, type Registro } from './handler.ts';

// Segredos fictícios, só deste teste.
const SEGREDO_FAST = 'segredo-ficticio-do-teste-fast';
const SEGREDO_CHAMPIONS = 'segredo-ficticio-do-teste-champions';
const SEGREDOS = JSON.stringify({
  promo360_hmac_fast: SEGREDO_FAST,
  promo360_hmac_champions: { atual: SEGREDO_CHAMPIONS, anterior: 'segredo-ficticio-antigo' },
  outra_coisa: 'ignorado',
});
const AGORA = 1_800_000_000_000;

function envelope(troca: Record<string, unknown> = {}) {
  return {
    evento_id: '00000000-0000-4000-8000-000000000001',
    tipo: 'gravacao.concluida',
    versao: 1,
    origem: 'fast',
    ocorrido_em: '2027-01-15T10:00:00-03:00',
    ids: { fast_ordem_id: 'ordem-1', correlacao_id: '00000000-0000-4000-8000-0000000000aa' },
    dados: { pecas: 120 },
    ...troca,
  };
}

/** Banco de mentira com a mesma regra do SQL: um registro por evento_id. */
function banco(estritas: string[] = ['fast']) {
  const linhas = new Map<string, Registro>();
  const chamadas: Registro[] = [];
  return {
    linhas,
    chamadas,
    registrar: async (r: Registro) => {
      chamadas.push(r);
      if (r.p_dialeto !== 'kit' && estritas.includes(r.p_fonte)) return 'assinatura_recusada';
      if (linhas.has(r.p_evento_id)) return 'repetido';
      linhas.set(r.p_evento_id, r);
      return 'novo';
    },
  };
}

async function pedido(corpo: unknown, opts: { segredo?: string; carimboMs?: number; semCarimbo?: boolean; assinatura?: string } = {}) {
  const texto = typeof corpo === 'string' ? corpo : JSON.stringify(corpo);
  const segredo = opts.segredo ?? SEGREDO_FAST;
  const carimbo = String(Math.floor((opts.carimboMs ?? AGORA) / 1000));
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (opts.semCarimbo) {
    headers['x-webhook-signature'] = opts.assinatura ?? (await assinarCorpo(segredo, texto));
  } else {
    headers['x-webhook-signature'] = opts.assinatura ?? (await assinar(segredo, carimbo, texto));
    headers['x-timestamp'] = carimbo;
  }
  return new Request('http://localhost/receber-aviso', { method: 'POST', headers, body: texto });
}

const dependencias = (b: ReturnType<typeof banco>) => ({ segredos: SEGREDOS, registrar: b.registrar, agoraMs: () => AGORA });

describe('receber-aviso', () => {
  it('assinatura válida → 200 novo, com a fonte tirada do segredo', async () => {
    const b = banco();
    const resposta = await receberAviso(await pedido(envelope()), dependencias(b));
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ resultado: 'novo' });
    expect(b.chamadas[0]).toMatchObject({
      p_fonte: 'fast',
      p_tipo: 'gravacao.concluida',
      p_versao: '1',
      p_dialeto: 'kit',
      p_correlacao_id: '00000000-0000-4000-8000-0000000000aa',
      p_corpo: { dados: { pecas: 120 } },
    });
  });

  it('assinatura inválida → 401 e nada chega ao banco', async () => {
    const b = banco();
    const resposta = await receberAviso(await pedido(envelope(), { assinatura: `sha256=${'0'.repeat(64)}` }), dependencias(b));
    expect(resposta.status).toBe(401);
    expect(b.chamadas).toHaveLength(0);
  });

  it('segredo de quem não está cadastrado → 401', async () => {
    const b = banco();
    const resposta = await receberAviso(await pedido(envelope(), { segredo: 'segredo-de-outro-sistema' }), dependencias(b));
    expect(resposta.status).toBe(401);
  });

  it('carimbo fora da janela de 5 minutos → 401', async () => {
    const b = banco();
    const resposta = await receberAviso(await pedido(envelope(), { carimboMs: AGORA - 6 * 60 * 1000 }), dependencias(b));
    expect(resposta.status).toBe(401);
    expect(b.chamadas).toHaveLength(0);
  });

  it('sem assinatura ou sem segredo configurado → 401', async () => {
    const b = banco();
    const semCabecalho = new Request('http://localhost/receber-aviso', { method: 'POST', body: JSON.stringify(envelope()) });
    expect((await receberAviso(semCabecalho, dependencias(b))).status).toBe(401);
    const semSegredo = await receberAviso(await pedido(envelope()), { ...dependencias(b), segredos: undefined });
    expect(semSegredo.status).toBe(401);
  });

  it('o mesmo evento duas vezes → 200 nas duas e uma linha no banco', async () => {
    const b = banco();
    const primeira = await receberAviso(await pedido(envelope()), dependencias(b));
    const segunda = await receberAviso(await pedido(envelope()), dependencias(b));
    expect([primeira.status, segunda.status]).toEqual([200, 200]);
    expect(await segunda.json()).toEqual({ resultado: 'repetido' });
    expect(b.linhas.size).toBe(1);
  });

  it('envelope inválido → 422 com o código do problema', async () => {
    const b = banco();
    const casos: [unknown, string][] = [
      [envelope({ evento_id: 'nao-e-uuid' }), 'evento_id_invalido'],
      [envelope({ tipo: 'SemPonto' }), 'tipo_invalido'],
      [envelope({ versao: undefined }), 'versao_ausente'],
      [envelope({ ocorrido_em: '2027-01-15T10:00:00' }), 'ocorrido_em_invalido'],
      [envelope({ dados: [1, 2] }), 'envelope_invalido'],
      ['isto não é json', 'json_invalido'],
    ];
    for (const [corpo, erro] of casos) {
      const resposta = await receberAviso(await pedido(corpo), dependencias(b));
      expect(resposta.status).toBe(422);
      // Formato único de erro: o código curto de sempre em `erro`, mais `codigo`,
      // `mensagem` e a lista de campos (supabase/functions/_shared/promo360/erro.ts).
      const corpoDaResposta = (await resposta.json()) as { erro: string; codigo: string; mensagem: string; campos: unknown[] };
      expect(corpoDaResposta.erro).toBe(erro);
      expect(corpoDaResposta.codigo).toBe(erro);
      expect(corpoDaResposta.mensagem.length).toBeGreaterThan(0);
      expect(Array.isArray(corpoDaResposta.campos)).toBe(true);
    }
    expect(b.chamadas).toHaveLength(0);
  });

  it('fonte em modo estrito recusa aviso assinado sem carimbo de hora → 401', async () => {
    const b = banco(['fast']);
    const resposta = await receberAviso(await pedido(envelope(), { semCarimbo: true }), dependencias(b));
    expect(resposta.status).toBe(401);
    expect(b.chamadas[0].p_dialeto).toBe('corpo');
    expect(b.linhas.size).toBe(0);
  });

  it('fonte em transição aceita o dialeto sem carimbo; a chave anterior ainda confere (rotação)', async () => {
    const b = banco(['fast']);
    const corpo = envelope({ tipo: 'pedido.aprovado' });
    const semCarimbo = await receberAviso(await pedido(corpo, { segredo: SEGREDO_CHAMPIONS, semCarimbo: true }), dependencias(b));
    expect(semCarimbo.status).toBe(200);
    expect(b.chamadas[0]).toMatchObject({ p_fonte: 'champions', p_dialeto: 'corpo' });
    const chaveAntiga = await receberAviso(await pedido(corpo, { segredo: 'segredo-ficticio-antigo' }), dependencias(b));
    expect(chaveAntiga.status).toBe(200);
  });

  it('tipo recusado pelo banco → 200 com o motivo (o kit não reenvia)', async () => {
    const resposta = await receberAviso(await pedido(envelope()), {
      segredos: SEGREDOS, agoraMs: () => AGORA, registrar: async () => 'tipo_nao_aceito',
    });
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ resultado: 'tipo_nao_aceito' });
  });

  it('banco fora do ar → 500, sem vazar o erro; GET → 405', async () => {
    const registros: unknown[][] = [];
    const resposta = await receberAviso(await pedido(envelope()), {
      segredos: SEGREDOS, agoraMs: () => AGORA,
      registrar: async () => { throw new Error('rest_503'); },
      logErro: (...a) => registros.push(a),
    });
    expect(resposta.status).toBe(500);
    expect(await resposta.json()).toMatchObject({ erro: 'registro_indisponivel', codigo: 'registro_indisponivel', campos: [] });
    expect(JSON.stringify(registros)).not.toContain(SEGREDO_FAST);
    const get = await receberAviso(new Request('http://localhost/receber-aviso'), { segredos: SEGREDOS, registrar: async () => 'novo' });
    expect(get.status).toBe(405);
  });

  it('20 chamadas respondem em menos de 500 ms cada', async () => {
    const b = banco();
    const tempos: number[] = [];
    for (let i = 0; i < 20; i += 1) {
      const req = await pedido(envelope({ evento_id: `00000000-0000-4000-8000-0000000001${String(i).padStart(2, '0')}` }));
      const inicio = performance.now();
      const resposta = await receberAviso(req, dependencias(b));
      tempos.push(performance.now() - inicio);
      expect(resposta.status).toBe(200);
    }
    expect(Math.max(...tempos)).toBeLessThan(500);
    expect(b.linhas.size).toBe(20);
  });

  it('segredosPorFonte só lê chaves promo360_hmac_<fonte>; lerAviso não aceita ocorrido_em sem fuso', () => {
    expect([...segredosPorFonte(SEGREDOS).keys()]).toEqual(['fast', 'champions']);
    expect(segredosPorFonte(SEGREDOS).get('champions')).toHaveLength(2);
    expect(segredosPorFonte('')).toEqual(new Map());
    expect(lerAviso(envelope({ ocorrido_em: '15/01/2027' }))).toBe('ocorrido_em_invalido');
  });
});
