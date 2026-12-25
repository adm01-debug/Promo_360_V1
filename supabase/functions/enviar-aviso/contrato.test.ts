// @vitest-environment node
/**
 * Teste de contrato da porta `enviar-aviso`.
 *
 * Dois contratos vivem aqui: o do PEDIDO que a rotina do banco manda (`{ limite }`) e
 * o da RESPOSTA que `api.proximo_lote_de_avisos` devolve. O segundo é o que estava
 * sem conferência nenhuma: `lote as Aviso[]` é molde de tipo, que some na compilação.
 */
import { describe, expect, it } from 'vitest';
import { AVISO_DA_FILA, LOTE_MAXIMO, PEDIDO_ENVIAR_AVISO, RESPOSTA_PROXIMO_LOTE } from '../_shared/promo360/contratos.ts';
import { MOTIVOS } from '../_shared/promo360/erro.ts';
import { conferir } from '../_shared/promo360/validar.ts';
import { CABECALHO_VERSAO } from '../_shared/promo360/versao.ts';
import { enviarAviso, portasPeloRest, type Aviso, type Resultado } from './handler.ts';

const CHAVE = 'chave-ficticia-da-rotina';

const AVISO: Aviso = {
  entrega_id: 1,
  tipo: 'alerta',
  canal: 'whatsapp',
  dp_colaborador_id: 'colab-1',
  modelo: 'alerta_padrao',
  variaveis: { alerta: 'Pedido atrasado', setor: 'Comercial', hora: '08:00', link: 'https://painel.invalid' },
  modelo_texto: '{alerta} em {setor} às {hora}. Abrir: {link}',
  carga: null,
};

function pedido(corpo?: unknown, cabecalhos: Record<string, string> = {}, chave: string | null = CHAVE) {
  return new Request('http://localhost/enviar-aviso', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(chave ? { authorization: `Bearer ${chave}` } : {}),
      ...cabecalhos,
    },
    body: corpo === undefined ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
}

function dependencias(extra: Partial<Parameters<typeof enviarAviso>[1]> = {}) {
  const limites: number[] = [];
  const desfechos: [number, Resultado, string | undefined][] = [];
  return {
    limites,
    desfechos,
    dep: {
      chaveDaRotina: CHAVE,
      zappUrl: '',
      zappSegredo: '',
      proximoLote: async (limite: number) => {
        limites.push(limite);
        return [] as Aviso[];
      },
      registrar: async (id: number, r: Resultado, erro?: string) => {
        desfechos.push([id, r, erro]);
      },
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

async function recusaBemFormada(resposta: Response): Promise<CorpoDeRecusa> {
  expect(resposta.headers.get('content-type')).toBe('application/json; charset=utf-8');
  const corpo = (await resposta.json()) as CorpoDeRecusa;
  expect(Object.keys(corpo).sort()).toEqual(['campos', 'codigo', 'erro', 'mensagem']);
  expect(corpo.erro).toBe(corpo.codigo);
  expect(corpo.mensagem.length).toBeGreaterThan(0);
  for (const c of corpo.campos) expect(MOTIVOS as readonly string[]).toContain(c.motivo);
  return corpo;
}

// -----------------------------------------------------------------------------
// Pedido de entrada
// -----------------------------------------------------------------------------
describe('enviar-aviso · contrato do pedido', () => {
  it('sem corpo (a chamada normal da rotina) usa o limite padrão de 20', async () => {
    const { dep, limites } = dependencias();
    const resposta = await enviarAviso(pedido(), dep);
    expect(resposta.status).toBe(200);
    expect(limites).toEqual([20]);
    expect(resposta.headers.get(CABECALHO_VERSAO)).toBe('v1');
  });

  it('corpo vazio e `{}` valem o mesmo que não mandar corpo', async () => {
    for (const corpo of ['', '   ', {}]) {
      const { dep, limites } = dependencias();
      expect((await enviarAviso(pedido(corpo), dep)).status).toBe(200);
      expect(limites).toEqual([20]);
    }
  });

  it('limite válido é respeitado', async () => {
    for (const limite of [1, 7, LOTE_MAXIMO]) {
      const { dep, limites } = dependencias();
      expect((await enviarAviso(pedido({ limite }), dep)).status).toBe(200);
      expect(limites).toEqual([limite]);
    }
  });

  const recusados: { nome: string; corpo: unknown; campo: string; motivo: string }[] = [
    { nome: 'limite como texto', corpo: { limite: '10' }, campo: 'limite', motivo: 'tipo_invalido' },
    { nome: 'limite como texto vazio', corpo: { limite: '' }, campo: 'limite', motivo: 'tipo_invalido' },
    { nome: 'limite nulo', corpo: { limite: null }, campo: 'limite', motivo: 'ausente' },
    { nome: 'limite booleano', corpo: { limite: true }, campo: 'limite', motivo: 'tipo_invalido' },
    { nome: 'limite fracionado', corpo: { limite: 2.5 }, campo: 'limite', motivo: 'tipo_invalido' },
    { nome: 'limite zero', corpo: { limite: 0 }, campo: 'limite', motivo: 'fora_do_intervalo' },
    { nome: 'limite negativo', corpo: { limite: -5 }, campo: 'limite', motivo: 'fora_do_intervalo' },
    { nome: 'limite acima do teto', corpo: { limite: 500 }, campo: 'limite', motivo: 'fora_do_intervalo' },
    { nome: 'limite como lista', corpo: { limite: [10] }, campo: 'limite', motivo: 'tipo_invalido' },
    { nome: 'campo que a porta não tem', corpo: { lote: 10 }, campo: 'lote', motivo: 'campo_nao_previsto' },
  ];

  for (const caso of recusados) {
    it(`${caso.nome} → 422, apontando ${caso.campo} (antes virava 20 em silêncio)`, async () => {
      const { dep, limites } = dependencias();
      const resposta = await enviarAviso(pedido(caso.corpo), dep);
      expect(resposta.status).toBe(422);
      const corpo = await recusaBemFormada(resposta);
      expect(corpo.codigo).toBe('pedido_invalido');
      expect(corpo.campos).toContainEqual({ campo: caso.campo, motivo: caso.motivo });
      // nada é tirado da fila quando o pedido não cumpre o contrato
      expect(limites).toEqual([]);
    });
  }

  it('corpo que não é JSON → 422 json_invalido', async () => {
    const { dep, limites } = dependencias();
    const resposta = await enviarAviso(pedido('isto não é json'), dep);
    expect(resposta.status).toBe(422);
    expect((await recusaBemFormada(resposta)).codigo).toBe('json_invalido');
    expect(limites).toEqual([]);
  });

  it('corpo que é lista, texto ou número → 422, não um 200 com o padrão', async () => {
    for (const corpo of ['[1,2]', '"texto"', '42', 'null']) {
      const { dep, limites } = dependencias();
      const resposta = await enviarAviso(pedido(corpo), dep);
      expect(resposta.status, corpo).toBe(422);
      expect(limites).toEqual([]);
    }
  });

  it('GET → 405 e chave errada → 401, no mesmo formato', async () => {
    const { dep } = dependencias();
    const get = await enviarAviso(new Request('http://localhost/enviar-aviso'), dep);
    expect(get.status).toBe(405);
    expect((await recusaBemFormada(get)).codigo).toBe('metodo_nao_permitido');

    for (const chave of [null, 'outra']) {
      const r = await enviarAviso(pedido({}, {}, chave), dep);
      expect(r.status).toBe(401);
      expect((await recusaBemFormada(r)).codigo).toBe('nao_autorizado');
    }
  });

  it('a chave é conferida ANTES do contrato: pedido torto sem chave é 401, não 422', async () => {
    const { dep } = dependencias();
    const r = await enviarAviso(pedido({ limite: 'x' }, {}, null), dep);
    expect(r.status).toBe(401);
  });
});

// -----------------------------------------------------------------------------
// Versão de contrato
// -----------------------------------------------------------------------------
describe('enviar-aviso · versão de contrato', () => {
  it('a resposta carimba a versão que valeu, e o v2 é aceito', async () => {
    const { dep } = dependencias();
    expect((await enviarAviso(pedido({}), dep)).headers.get(CABECALHO_VERSAO)).toBe('v1');
    const v2 = await enviarAviso(pedido({}, { [CABECALHO_VERSAO]: 'v2' }), dep);
    expect(v2.status).toBe(200);
    expect(v2.headers.get(CABECALHO_VERSAO)).toBe('v2');
  });

  it('`contrato_versao` no corpo não é confundido com parâmetro do pedido', async () => {
    const { dep, limites } = dependencias();
    const resposta = await enviarAviso(pedido({ contrato_versao: 2, limite: 5 }), dep);
    expect(resposta.status).toBe(200);
    expect(limites).toEqual([5]);
    expect(resposta.headers.get(CABECALHO_VERSAO)).toBe('v2');
  });

  it('versão que não existe → 400', async () => {
    const { dep, limites } = dependencias();
    const resposta = await enviarAviso(pedido({}, { [CABECALHO_VERSAO]: 'v3' }), dep);
    expect(resposta.status).toBe(400);
    expect((await recusaBemFormada(resposta)).codigo).toBe('contrato_versao_invalida');
    expect(limites).toEqual([]);
  });
});

// -----------------------------------------------------------------------------
// Resposta do banco
// -----------------------------------------------------------------------------
describe('enviar-aviso · contrato da resposta de api.proximo_lote_de_avisos', () => {
  function portas(resposta: unknown, status = 200) {
    const registros: unknown[][] = [];
    const porta = portasPeloRest({
      url: 'https://banco.invalid/rest/v1',
      chaveDeServico: 'servico-ficticio',
      buscar: (async () => new Response(JSON.stringify(resposta), { status })) as unknown as typeof fetch,
      logErro: (...a: unknown[]) => registros.push(a),
    });
    return { porta, registros };
  }

  it('lote certo passa', async () => {
    const { porta } = portas([AVISO]);
    await expect(porta.proximoLote(10)).resolves.toHaveLength(1);
  });

  it('lote vazio passa', async () => {
    const { porta } = portas([]);
    await expect(porta.proximoLote(10)).resolves.toEqual([]);
  });

  const quebrados: [string, unknown][] = [
    ['resposta que não é lista', { avisos: [] }],
    ['linha sem entrega_id', [{ ...AVISO, entrega_id: undefined }]],
    ['entrega_id como texto', [{ ...AVISO, entrega_id: '1' }]],
    ['canal fora do enum', [{ ...AVISO, canal: 'sms' }]],
    ['canal nulo', [{ ...AVISO, canal: null }]],
    ['tipo fora do enum', [{ ...AVISO, tipo: 'novidade' }]],
    ['variaveis ausente', [{ ...AVISO, variaveis: undefined }]],
    ['variaveis com valor não-texto', [{ ...AVISO, variaveis: { link: 1 } }]],
    ['modelo_texto ausente (nulo vale, ausente não)', [{ ...AVISO, modelo_texto: undefined }]],
    ['carga ausente', [{ ...AVISO, carga: undefined }]],
    ['dp_colaborador_id numérico', [{ ...AVISO, dp_colaborador_id: 7 }]],
    ['uma linha boa e uma torta', [AVISO, { ...AVISO, entrega_id: 2, canal: 'pombo' }]],
  ];

  for (const [nome, lote] of quebrados) {
    it(`${nome} → resposta_inesperada, em vez de estourar lá na frente`, async () => {
      const { porta, registros } = portas(lote);
      await expect(porta.proximoLote(10)).rejects.toThrow('resposta_inesperada');
      expect(JSON.stringify(registros)).toContain('resposta_inesperada');
    });
  }

  it('o log da recusa traz o campo, nunca o valor que veio do banco', async () => {
    const { porta, registros } = portas([
      { ...AVISO, canal: 'sms', dp_colaborador_id: 'colab-segredo-998877', variaveis: { link: 'https://painel.invalid/x?token=abc' } },
    ]);
    await expect(porta.proximoLote(10)).rejects.toThrow('resposta_inesperada');
    const texto = JSON.stringify(registros);
    expect(texto).toContain('[0].canal');
    expect(texto).not.toContain('colab-segredo-998877');
    expect(texto).not.toContain('token=abc');
    expect(texto).not.toContain('sms');
  });

  it('`modelo_texto: null` e `carga: null` são válidos: nulo é o valor, não a ausência', () => {
    expect(conferir(AVISO_DA_FILA, { ...AVISO, modelo_texto: null, carga: null }).ok).toBe(true);
  });

  it('coluna nova no SQL não derruba a porta (passthrough)', () => {
    expect(conferir(RESPOSTA_PROXIMO_LOTE, [{ ...AVISO, coluna_nova: 'x' }]).ok).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// O esquema do pedido e o que a porta faz com ele
// -----------------------------------------------------------------------------
describe('enviar-aviso · o esquema do pedido é a única fonte do limite', () => {
  it('o teto do esquema e o teto da porta são o mesmo número', () => {
    expect(conferir(PEDIDO_ENVIAR_AVISO, { limite: LOTE_MAXIMO }).ok).toBe(true);
    expect(conferir(PEDIDO_ENVIAR_AVISO, { limite: LOTE_MAXIMO + 1 }).ok).toBe(false);
  });
});
