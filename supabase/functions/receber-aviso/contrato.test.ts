// @vitest-environment node
/**
 * Teste de contrato da porta `receber-aviso` — o único endpoint do Promo 360 que
 * recebe pedido de FORA (webhook assinado das fontes).
 *
 * O que este arquivo cobra, caso a caso:
 *  1. payload válido entra e responde o mesmo formato sempre;
 *  2. payload inválido responde 422 com código, mensagem e a lista de campos;
 *  3. a matriz de defeito — campo ausente, tipo errado, valor vazio — em cada campo
 *     do envelope, e o corpo da resposta com a MESMA forma em todas elas;
 *  4. versão de contrato v1/v2 e a janela de descontinuação;
 *  5. o portão de contrato do par (tipo, versão) nos três modos;
 *  6. nada do corpo recebido volta na resposta nem vai para o log.
 */
import { describe, expect, it } from 'vitest';
import { assinar } from '../_shared/promo-tarefas/assinatura.ts';
import { ENVELOPE_V1, ENVELOPE_V2 } from '../_shared/promo360/contratos.ts';
import { MOTIVOS } from '../_shared/promo360/erro.ts';
import { conferir } from '../_shared/promo360/validar.ts';
import { CABECALHO_VERSAO, type Descontinuacao, type VersaoDeContrato } from '../_shared/promo360/versao.ts';
import { lerAviso, receberAviso, type Registro } from './handler.ts';

const SEGREDO = 'segredo-ficticio-do-teste-de-contrato';
const SEGREDOS = JSON.stringify({ promo360_hmac_fast: SEGREDO });
const AGORA = 1_800_000_000_000;
const CORRELACAO = '00000000-0000-4000-8000-0000000000aa';

/** Envelope que CUMPRE o contrato registrado de `gravacao.concluida@1`. */
function envelopeValido(troca: Record<string, unknown> = {}) {
  return {
    evento_id: '00000000-0000-4000-8000-000000000001',
    tipo: 'gravacao.concluida',
    versao: 1,
    origem: 'fast',
    ocorrido_em: '2027-01-15T10:00:00-03:00',
    ids: {
      fast_ordem_id: 'ordem-1',
      champions_pedido_id: 'pedido-1',
      champions_item_id: 'item-1',
      correlacao_id: CORRELACAO,
    },
    dados: { concluido_em: '2027-01-15T10:00:00-03:00', quantidade: 120 },
    ...troca,
  };
}

async function pedido(corpo: unknown, cabecalhosExtras: Record<string, string> = {}, agoraMs = AGORA) {
  const texto = typeof corpo === 'string' ? corpo : JSON.stringify(corpo);
  // O carimbo acompanha o relógio do caso: a janela da assinatura é de 5 min, então
  // um teste que anda no tempo (a janela de descontinuação) precisa assinar na hora dele.
  const carimbo = String(Math.floor(agoraMs / 1000));
  return new Request('http://localhost/receber-aviso', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-webhook-signature': await assinar(SEGREDO, carimbo, texto),
      'x-timestamp': carimbo,
      ...cabecalhosExtras,
    },
    body: texto,
  });
}

function dependencias(extra: Partial<Parameters<typeof receberAviso>[1]> = {}) {
  const chamadas: Registro[] = [];
  const registros: unknown[][] = [];
  return {
    chamadas,
    registros,
    dep: {
      segredos: SEGREDOS,
      agoraMs: () => AGORA,
      registrar: async (r: Registro) => {
        chamadas.push(r);
        return 'novo';
      },
      logErro: (...a: unknown[]) => registros.push(a),
      ...extra,
    },
  };
}

interface CorpoDeRecusa {
  erro: string;
  codigo: string;
  mensagem: string;
  campos: { campo: string; motivo: string }[];
}

/** Toda recusa tem de ter a mesma forma, seja qual for o defeito. */
async function recusaBemFormada(resposta: Response): Promise<CorpoDeRecusa> {
  expect(resposta.headers.get('content-type')).toBe('application/json; charset=utf-8');
  const corpo = (await resposta.json()) as CorpoDeRecusa;
  expect(Object.keys(corpo).sort()).toEqual(['campos', 'codigo', 'erro', 'mensagem']);
  expect(corpo.erro).toBe(corpo.codigo);
  expect(typeof corpo.mensagem).toBe('string');
  expect(corpo.mensagem.length).toBeGreaterThan(0);
  expect(Array.isArray(corpo.campos)).toBe(true);
  for (const c of corpo.campos) {
    expect(typeof c.campo).toBe('string');
    expect(MOTIVOS as readonly string[]).toContain(c.motivo);
  }
  return corpo;
}

// -----------------------------------------------------------------------------
// 1. Payload válido
// -----------------------------------------------------------------------------
describe('receber-aviso · payload válido', () => {
  it('entra, responde 200 com o desfecho e carimba a versão de contrato que valeu', async () => {
    const { dep, chamadas } = dependencias();
    const resposta = await receberAviso(await pedido(envelopeValido()), dep);
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get(CABECALHO_VERSAO)).toBe('v1');
    expect(await resposta.json()).toEqual({ resultado: 'novo' });
    expect(chamadas).toHaveLength(1);
  });

  it('campo a mais que a fonte mandar é aceito: o Promo 360 não é dono do formato dela', async () => {
    const { dep, chamadas } = dependencias();
    const resposta = await receberAviso(await pedido(envelopeValido({ assinado_em: 'x', seja_o_que_for: [1] })), dep);
    expect(resposta.status).toBe(200);
    expect(chamadas).toHaveLength(1);
  });

  it('os quatro desfechos que o SQL pode responder saem todos como 200, nunca como recusa', async () => {
    for (const resultado of ['novo', 'repetido', 'tipo_nao_aceito', 'dado_proibido']) {
      const { dep } = dependencias({ registrar: async () => resultado });
      const resposta = await receberAviso(await pedido(envelopeValido()), dep);
      expect(resposta.status, resultado).toBe(200);
      expect(await resposta.json()).toEqual({ resultado });
    }
  });

  it('palavra que `api.registrar_evento` não deveria dizer vira 502, não um 200 calado', async () => {
    const { dep } = dependencias({ registrar: async () => 'talvez' });
    const resposta = await receberAviso(await pedido(envelopeValido()), dep);
    expect(resposta.status).toBe(502);
    expect((await recusaBemFormada(resposta)).codigo).toBe('resposta_inesperada');
  });
});

// -----------------------------------------------------------------------------
// 2 e 3. Matriz de defeito do envelope
// -----------------------------------------------------------------------------
describe('receber-aviso · matriz de campo ausente, tipo errado e valor vazio', () => {
  const casos: { nome: string; corpo: unknown; codigo: string; campo: string; motivo: string }[] = [
    // ausente
    { nome: 'evento_id ausente', corpo: envelopeValido({ evento_id: undefined }), codigo: 'evento_id_invalido', campo: 'evento_id', motivo: 'ausente' },
    { nome: 'tipo ausente', corpo: envelopeValido({ tipo: undefined }), codigo: 'tipo_invalido', campo: 'tipo', motivo: 'ausente' },
    { nome: 'versao ausente', corpo: envelopeValido({ versao: undefined }), codigo: 'versao_ausente', campo: 'versao', motivo: 'ausente' },
    { nome: 'ocorrido_em ausente', corpo: envelopeValido({ ocorrido_em: undefined }), codigo: 'ocorrido_em_invalido', campo: 'ocorrido_em', motivo: 'ausente' },
    // tipo errado
    { nome: 'evento_id numérico', corpo: envelopeValido({ evento_id: 1 }), codigo: 'evento_id_invalido', campo: 'evento_id', motivo: 'tipo_invalido' },
    { nome: 'tipo como objeto', corpo: envelopeValido({ tipo: { a: 1 } }), codigo: 'tipo_invalido', campo: 'tipo', motivo: 'tipo_invalido' },
    { nome: 'versao como booleano', corpo: envelopeValido({ versao: true }), codigo: 'versao_ausente', campo: 'versao', motivo: 'tipo_invalido' },
    { nome: 'ocorrido_em numérico', corpo: envelopeValido({ ocorrido_em: 1737000000 }), codigo: 'ocorrido_em_invalido', campo: 'ocorrido_em', motivo: 'tipo_invalido' },
    { nome: 'ids como lista', corpo: envelopeValido({ ids: ['a'] }), codigo: 'envelope_invalido', campo: 'ids', motivo: 'tipo_invalido' },
    { nome: 'dados como lista', corpo: envelopeValido({ dados: [1, 2] }), codigo: 'envelope_invalido', campo: 'dados', motivo: 'tipo_invalido' },
    { nome: 'dados como texto', corpo: envelopeValido({ dados: 'nada' }), codigo: 'envelope_invalido', campo: 'dados', motivo: 'tipo_invalido' },
    // valor vazio
    { nome: 'evento_id vazio', corpo: envelopeValido({ evento_id: '' }), codigo: 'evento_id_invalido', campo: 'evento_id', motivo: 'formato_invalido' },
    { nome: 'tipo vazio', corpo: envelopeValido({ tipo: '' }), codigo: 'tipo_invalido', campo: 'tipo', motivo: 'formato_invalido' },
    { nome: 'versao vazia', corpo: envelopeValido({ versao: '' }), codigo: 'versao_ausente', campo: 'versao', motivo: 'formato_invalido' },
    { nome: 'ocorrido_em vazio', corpo: envelopeValido({ ocorrido_em: '' }), codigo: 'ocorrido_em_invalido', campo: 'ocorrido_em', motivo: 'formato_invalido' },
    // nulo onde não cabe nulo
    { nome: 'evento_id nulo', corpo: envelopeValido({ evento_id: null }), codigo: 'evento_id_invalido', campo: 'evento_id', motivo: 'ausente' },
    { nome: 'dados nulo', corpo: envelopeValido({ dados: null }), codigo: 'envelope_invalido', campo: 'dados', motivo: 'ausente' },
    // formato que parece certo e não é
    { nome: 'evento_id quase uuid', corpo: envelopeValido({ evento_id: '00000000-0000-4000-8000-00000000000' }), codigo: 'evento_id_invalido', campo: 'evento_id', motivo: 'formato_invalido' },
    { nome: 'tipo sem ponto', corpo: envelopeValido({ tipo: 'gravacao' }), codigo: 'tipo_invalido', campo: 'tipo', motivo: 'formato_invalido' },
    { nome: 'tipo em maiúscula', corpo: envelopeValido({ tipo: 'Gravacao.Concluida' }), codigo: 'tipo_invalido', campo: 'tipo', motivo: 'formato_invalido' },
    { nome: 'tipo longo demais', corpo: envelopeValido({ tipo: `a.${'b'.repeat(80)}` }), codigo: 'tipo_invalido', campo: 'tipo', motivo: 'fora_do_intervalo' },
    { nome: 'versao zero', corpo: envelopeValido({ versao: 0 }), codigo: 'versao_ausente', campo: 'versao', motivo: 'fora_do_intervalo' },
    { nome: 'versao negativa', corpo: envelopeValido({ versao: -1 }), codigo: 'versao_ausente', campo: 'versao', motivo: 'fora_do_intervalo' },
    { nome: 'versao fracionada', corpo: envelopeValido({ versao: 1.5 }), codigo: 'versao_ausente', campo: 'versao', motivo: 'tipo_invalido' },
    { nome: 'ocorrido_em sem fuso', corpo: envelopeValido({ ocorrido_em: '2027-01-15T10:00:00' }), codigo: 'ocorrido_em_invalido', campo: 'ocorrido_em', motivo: 'formato_invalido' },
    { nome: 'ocorrido_em em dd/mm/aaaa', corpo: envelopeValido({ ocorrido_em: '15/01/2027' }), codigo: 'ocorrido_em_invalido', campo: 'ocorrido_em', motivo: 'formato_invalido' },
    // corpo que não é envelope
    { nome: 'corpo como lista', corpo: [envelopeValido()], codigo: 'envelope_invalido', campo: 'corpo', motivo: 'tipo_invalido' },
    { nome: 'corpo como texto JSON', corpo: '"só um texto"', codigo: 'envelope_invalido', campo: 'corpo', motivo: 'tipo_invalido' },
    { nome: 'corpo nulo', corpo: 'null', codigo: 'envelope_invalido', campo: 'corpo', motivo: 'ausente' },
    { nome: 'corpo vazio', corpo: '', codigo: 'json_invalido', campo: 'corpo', motivo: 'formato_invalido' },
    { nome: 'corpo não é JSON', corpo: 'isto não é json', codigo: 'json_invalido', campo: 'corpo', motivo: 'formato_invalido' },
  ];

  for (const caso of casos) {
    it(`${caso.nome} → 422 ${caso.codigo}, apontando ${caso.campo}`, async () => {
      const { dep, chamadas } = dependencias();
      const resposta = await receberAviso(await pedido(caso.corpo), dep);
      expect(resposta.status).toBe(422);
      const corpo = await recusaBemFormada(resposta);
      expect(corpo.codigo).toBe(caso.codigo);
      expect(corpo.campos).toContainEqual({ campo: caso.campo, motivo: caso.motivo });
      // nada chega ao banco quando o envelope não cumpre o contrato
      expect(chamadas).toHaveLength(0);
    });
  }

  it('COMPORTAMENTO CONHECIDO: dia que não existe no calendário passa, e vira outro dia', async () => {
    // `Date.parse('2027-02-30T10:00:00Z')` não é NaN: o JS rola para 02/03. O kit só
    // confere calendário no formato `date` (contrato.ts, ehDataDeCalendario), não no
    // `date-time`. Fica registrado aqui para não passar por descuido; corrigir exige
    // mexer no dialeto que as fontes já falam, então é decisão do dono, não desta PR.
    const { dep, chamadas } = dependencias();
    const resposta = await receberAviso(await pedido(envelopeValido({ ocorrido_em: '2027-02-30T10:00:00Z' })), dep);
    expect(resposta.status).toBe(200);
    expect(chamadas[0]?.p_ocorrido_em).toBe('2027-02-30T10:00:00Z');
  });

  it('vários defeitos juntos viram uma lista, não só o primeiro', async () => {
    const { dep } = dependencias();
    const resposta = await receberAviso(
      await pedido(envelopeValido({ evento_id: 'x', tipo: 'SEM.PONTO.MAIUSCULO', ocorrido_em: 'ontem' })),
      dep,
    );
    const corpo = await recusaBemFormada(resposta);
    expect(corpo.campos.map((c) => c.campo).sort()).toEqual(['evento_id', 'ocorrido_em', 'tipo']);
    // o código curto é o do primeiro campo na ordem de sempre
    expect(corpo.codigo).toBe('evento_id_invalido');
  });
});

// -----------------------------------------------------------------------------
// Dois validadores, uma só verdade
// -----------------------------------------------------------------------------
describe('receber-aviso · o esquema e o leitor do envelope não podem divergir', () => {
  it('para cada caso da matriz, `lerAviso` e o esquema concordam em aprovar ou reprovar', () => {
    const corpos: unknown[] = [
      envelopeValido(),
      envelopeValido({ versao: '2' }),
      envelopeValido({ versao: '1.2' }),
      envelopeValido({ ids: undefined, dados: undefined }),
      envelopeValido({ evento_id: 'nao-e-uuid' }),
      envelopeValido({ tipo: 'SemPonto' }),
      envelopeValido({ versao: undefined }),
      envelopeValido({ versao: 0 }),
      envelopeValido({ ocorrido_em: '2027-01-15T10:00:00' }),
      envelopeValido({ ocorrido_em: '15/01/2027' }),
      envelopeValido({ dados: [1, 2] }),
      envelopeValido({ ids: ['a'] }),
      [1, 2],
      'texto',
      null,
      42,
    ];
    for (const corpo of corpos) {
      const peloEsquema = conferir(ENVELOPE_V1, corpo).ok;
      const peloLeitor = typeof lerAviso(corpo) !== 'string';
      expect(peloEsquema, JSON.stringify(corpo)).toBe(peloLeitor);
    }
  });
});

// -----------------------------------------------------------------------------
// 4. Versionamento v1/v2 e janela de descontinuação
// -----------------------------------------------------------------------------
describe('receber-aviso · versão de contrato', () => {
  it('sem dizer nada, vale o v1, e a resposta carimba qual valeu', async () => {
    const { dep } = dependencias();
    const resposta = await receberAviso(await pedido(envelopeValido()), dep);
    expect(resposta.headers.get(CABECALHO_VERSAO)).toBe('v1');
  });

  it('o v2 cobra correlação em UUID, `versao` numérica e id de negócio', async () => {
    const { dep } = dependencias();
    const comCabecalho = { [CABECALHO_VERSAO]: 'v2' };

    const bom = await receberAviso(await pedido(envelopeValido(), comCabecalho), dep);
    expect(bom.status).toBe(200);
    expect(bom.headers.get(CABECALHO_VERSAO)).toBe('v2');

    const semCorrelacao = await receberAviso(
      await pedido(envelopeValido({ ids: { fast_ordem_id: 'ordem-1' } }), comCabecalho),
      dep,
    );
    expect(semCorrelacao.status).toBe(422);
    expect((await recusaBemFormada(semCorrelacao)).codigo).toBe('correlacao_ausente');

    const soCorrelacao = await receberAviso(
      await pedido(envelopeValido({ ids: { correlacao_id: CORRELACAO } }), comCabecalho),
      dep,
    );
    expect(soCorrelacao.status).toBe(422);
    expect((await recusaBemFormada(soCorrelacao)).codigo).toBe('ids_ausentes');

    const versaoEmTexto = await receberAviso(await pedido(envelopeValido({ versao: '1' }), comCabecalho), dep);
    expect(versaoEmTexto.status).toBe(422);
    expect((await recusaBemFormada(versaoEmTexto)).codigo).toBe('versao_ausente');
  });

  it('o MESMO corpo que o v2 recusa, o v1 aceita: a versão antiga não muda de comportamento', async () => {
    const soCorrelacao = envelopeValido({ ids: { correlacao_id: CORRELACAO } });
    const { dep: depV1 } = dependencias();
    const noV1 = await receberAviso(await pedido(soCorrelacao), depV1);
    expect(noV1.status).toBe(200);

    const { dep: depV2 } = dependencias();
    const noV2 = await receberAviso(await pedido(soCorrelacao, { [CABECALHO_VERSAO]: 'v2' }), depV2);
    expect(noV2.status).toBe(422);
  });

  it('o corpo também pode pedir a versão, por `contrato_versao`', async () => {
    const { dep } = dependencias();
    const resposta = await receberAviso(await pedido(envelopeValido({ contrato_versao: 2 })), dep);
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get(CABECALHO_VERSAO)).toBe('v2');
  });

  it('versão que não existe → 400, sem tocar no banco', async () => {
    const { dep, chamadas } = dependencias();
    const resposta = await receberAviso(await pedido(envelopeValido(), { [CABECALHO_VERSAO]: 'v9' }), dep);
    expect(resposta.status).toBe(400);
    const corpo = await recusaBemFormada(resposta);
    expect(corpo.codigo).toBe('contrato_versao_invalida');
    expect(corpo.campos).toContainEqual({ campo: CABECALHO_VERSAO, motivo: 'fora_do_enum' });
    expect(chamadas).toHaveLength(0);
  });

  describe('compatibilidade retroativa durante a descontinuação', () => {
    const DIA = 24 * 60 * 60 * 1000;
    const SAI_EM_MS = Date.parse('2027-06-01T00:00:00Z');
    const JANELA: Readonly<Partial<Record<VersaoDeContrato, Descontinuacao>>> = {
      v1: { desde: '2027-03-01', sai_em: '2027-06-01' },
    };

    it('DENTRO da janela o v1 continua respondendo 200 e gravando — só ganha o aviso', async () => {
      for (const quando of [SAI_EM_MS - 90 * DIA, SAI_EM_MS - DIA, SAI_EM_MS - 1]) {
        const { dep, chamadas } = dependencias({ catalogoDeVersoes: JANELA, agoraMs: () => quando });
        const resposta = await receberAviso(await pedido(envelopeValido(), {}, quando), dep);
        expect(resposta.status, String(quando)).toBe(200);
        expect(await resposta.json()).toEqual({ resultado: 'novo' });
        expect(chamadas).toHaveLength(1);
        expect(resposta.headers.get('deprecation')).toBe('true');
        expect(resposta.headers.get('sunset')).toBe(new Date(SAI_EM_MS).toUTCString());
        expect(resposta.headers.get(CABECALHO_VERSAO)).toBe('v1');
      }
    });

    it('dentro da janela a recusa de validação também sai no formato de sempre, com o aviso junto', async () => {
      const { dep } = dependencias({ catalogoDeVersoes: JANELA, agoraMs: () => SAI_EM_MS - DIA });
      const resposta = await receberAviso(await pedido(envelopeValido({ tipo: 'SemPonto' }), {}, SAI_EM_MS - DIA), dep);
      expect(resposta.status).toBe(422);
      expect((await recusaBemFormada(resposta)).codigo).toBe('tipo_invalido');
      expect(resposta.headers.get('deprecation')).toBe('true');
    });

    it('a versão nova, essa não leva aviso nenhum', async () => {
      const { dep } = dependencias({ catalogoDeVersoes: JANELA, agoraMs: () => SAI_EM_MS - DIA });
      const resposta = await receberAviso(await pedido(envelopeValido(), { [CABECALHO_VERSAO]: 'v2' }, SAI_EM_MS - DIA), dep);
      expect(resposta.status).toBe(200);
      expect(resposta.headers.get('deprecation')).toBeNull();
      expect(resposta.headers.get('sunset')).toBeNull();
    });

    it('DEPOIS da janela o v1 responde 410 e não grava mais', async () => {
      const { dep, chamadas } = dependencias({ catalogoDeVersoes: JANELA, agoraMs: () => SAI_EM_MS });
      const resposta = await receberAviso(await pedido(envelopeValido(), { [CABECALHO_VERSAO]: 'v1' }, SAI_EM_MS), dep);
      expect(resposta.status).toBe(410);
      expect((await recusaBemFormada(resposta)).codigo).toBe('contrato_versao_encerrada');
      expect(chamadas).toHaveLength(0);
    });

    it('DEPOIS da janela o v2 segue intacto: tirar a versão velha não derruba a nova', async () => {
      const { dep, chamadas } = dependencias({ catalogoDeVersoes: JANELA, agoraMs: () => SAI_EM_MS + 30 * DIA });
      const resposta = await receberAviso(await pedido(envelopeValido(), { [CABECALHO_VERSAO]: 'v2' }, SAI_EM_MS + 30 * DIA), dep);
      expect(resposta.status).toBe(200);
      expect(chamadas).toHaveLength(1);
    });
  });
});

// -----------------------------------------------------------------------------
// 5. Portão de contrato do par (tipo, versão)
// -----------------------------------------------------------------------------
describe('receber-aviso · contrato do par tipo+versão', () => {
  // Falta `quantidade`, que o contrato de `gravacao.concluida@1` exige.
  const semQuantidade = envelopeValido({ dados: { concluido_em: '2027-01-15T10:00:00-03:00' } });

  it('off (padrão): não confere nada — o aviso entra como antes desta etapa', async () => {
    const { dep, chamadas, registros } = dependencias();
    const resposta = await receberAviso(await pedido(semQuantidade), dep);
    expect(resposta.status).toBe(200);
    expect(chamadas).toHaveLength(1);
    expect(JSON.stringify(registros)).not.toContain('contrato_invalido');
  });

  it('avisar: o aviso entra do mesmo jeito, e o defeito fica no log em vez de sumir', async () => {
    const { dep, chamadas, registros } = dependencias({ modoDeContrato: 'avisar' });
    const resposta = await receberAviso(await pedido(semQuantidade), dep);
    expect(resposta.status).toBe(200);
    expect(chamadas).toHaveLength(1);
    expect(JSON.stringify(registros)).toContain('contrato_invalido');
    expect(JSON.stringify(registros)).toContain('dados.quantidade:ausente');
  });

  it('exigir: 422 contrato_invalido com o campo que faltou, e o banco não é tocado', async () => {
    const { dep, chamadas } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(await pedido(semQuantidade), dep);
    expect(resposta.status).toBe(422);
    const corpo = await recusaBemFormada(resposta);
    expect(corpo.codigo).toBe('contrato_invalido');
    expect(corpo.campos).toContainEqual({ campo: 'dados.quantidade', motivo: 'ausente' });
    expect(chamadas).toHaveLength(0);
  });

  it('exigir: corpo que cumpre o contrato passa', async () => {
    const { dep, chamadas } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(await pedido(envelopeValido()), dep);
    expect(resposta.status).toBe(200);
    expect(chamadas).toHaveLength(1);
  });

  it('exigir: tipo errado dentro de `dados` é apontado pelo nome do campo', async () => {
    const { dep } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(
      await pedido(envelopeValido({ dados: { concluido_em: '2027-01-15T10:00:00-03:00', quantidade: '120' } })),
      dep,
    );
    expect(resposta.status).toBe(422);
    const corpo = await recusaBemFormada(resposta);
    expect(corpo.campos).toContainEqual({ campo: 'dados.quantidade', motivo: 'tipo_invalido' });
  });

  it('exigir: id de negócio que falta é apontado dentro de `ids`', async () => {
    const { dep } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(
      await pedido(envelopeValido({ ids: { fast_ordem_id: 'ordem-1', correlacao_id: CORRELACAO } })),
      dep,
    );
    expect(resposta.status).toBe(422);
    const corpo = await recusaBemFormada(resposta);
    expect(corpo.campos.map((c) => c.campo)).toContain('ids.champions_pedido_id');
  });

  it('`correlacao_id` dentro de `ids` NÃO conta como campo fora do contrato', async () => {
    // Os contratos do kit fecham `ids` com additionalProperties:false. Sem tirar a
    // correlação antes de conferir, TODO aviso de verdade seria recusado.
    const { dep } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(await pedido(envelopeValido()), dep);
    expect(resposta.status).toBe(200);
  });

  it('exigir: tipo sem contrato registrado ENTRA, com aviso — quem decide o tipo é o SQL', async () => {
    const { dep, chamadas, registros } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(await pedido(envelopeValido({ tipo: 'tipo.que_ninguem_registrou' })), dep);
    expect(resposta.status).toBe(200);
    expect(chamadas).toHaveLength(1);
    expect(JSON.stringify(registros)).toContain('contrato_nao_registrado');
  });

  it('exigir: versão de contrato sem esquema registrado também entra com aviso', async () => {
    const { dep, chamadas, registros } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(await pedido(envelopeValido({ versao: 99 })), dep);
    expect(resposta.status).toBe(200);
    expect(chamadas).toHaveLength(1);
    expect(JSON.stringify(registros)).toContain('contrato_nao_registrado');
  });
});

// -----------------------------------------------------------------------------
// 6. Nada do corpo volta na resposta nem vai para o log
// -----------------------------------------------------------------------------
describe('receber-aviso · a recusa não devolve o que recebeu', () => {
  it('nem valor de campo, nem segredo, nem o corpo inteiro', async () => {
    const { dep, registros } = dependencias({ modoDeContrato: 'exigir' });
    const resposta = await receberAviso(
      await pedido(
        envelopeValido({
          dados: { concluido_em: 'ontem', quantidade: 'CPF-12345678901', nota: 'Fulano de Tal, R$ 98.765,43' },
        }),
      ),
      dep,
    );
    expect(resposta.status).toBe(422);
    const texto = JSON.stringify(await resposta.json());
    for (const vazamento of ['CPF-12345678901', '12345678901', 'Fulano de Tal', '98.765,43', 'ontem', SEGREDO]) {
      expect(texto, vazamento).not.toContain(vazamento);
    }
    expect(JSON.stringify(registros)).not.toContain(SEGREDO);
    expect(JSON.stringify(registros)).not.toContain('12345678901');
  });

  it('a recusa de assinatura não diz qual fonte era nem qual chave tentou', async () => {
    const { dep } = dependencias();
    const req = new Request('http://localhost/receber-aviso', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-webhook-signature': `sha256=${'0'.repeat(64)}`, 'x-timestamp': String(Math.floor(AGORA / 1000)) },
      body: JSON.stringify(envelopeValido()),
    });
    const resposta = await receberAviso(req, dep);
    expect(resposta.status).toBe(401);
    const corpo = await recusaBemFormada(resposta);
    expect(corpo.codigo).toBe('assinatura_invalida');
    expect(JSON.stringify(corpo)).not.toContain('fast');
  });
});

// -----------------------------------------------------------------------------
// Método e tamanho
// -----------------------------------------------------------------------------
describe('receber-aviso · método e tamanho', () => {
  it('GET → 405 com o mesmo código das outras portas', async () => {
    const { dep } = dependencias();
    const resposta = await receberAviso(new Request('http://localhost/receber-aviso'), dep);
    expect(resposta.status).toBe(405);
    expect((await recusaBemFormada(resposta)).codigo).toBe('metodo_nao_permitido');
  });

  it('corpo acima de 64 KiB → 413, antes de qualquer leitura de JSON', async () => {
    const { dep, chamadas } = dependencias();
    const gigante = envelopeValido({ dados: { enchimento: 'x'.repeat(70 * 1024) } });
    const resposta = await receberAviso(await pedido(gigante), dep);
    expect(resposta.status).toBe(413);
    expect((await recusaBemFormada(resposta)).codigo).toBe('corpo_grande_demais');
    expect(chamadas).toHaveLength(0);
  });

  it('o esquema do v2 é mais exigente que o do v1, nunca o contrário', () => {
    const corpos = [envelopeValido(), envelopeValido({ ids: { correlacao_id: CORRELACAO } }), envelopeValido({ versao: '1' })];
    for (const corpo of corpos) {
      if (conferir(ENVELOPE_V2, corpo).ok) expect(conferir(ENVELOPE_V1, corpo).ok, JSON.stringify(corpo)).toBe(true);
    }
  });
});
