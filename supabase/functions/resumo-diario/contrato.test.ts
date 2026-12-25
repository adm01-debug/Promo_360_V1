// @vitest-environment node
/**
 * Teste de contrato da porta `resumo-diario`.
 *
 * O buraco que estes casos fecham: a porta lia a resposta do banco com
 * `(await resposta.json()) as DadosDoResumo` — molde de tipo, que o TypeScript apaga.
 * `montarResumo` (texto.ts) lê `dados.dia.split` e `dados.numeros.filter` sem defesa,
 * então uma coluna que mudasse no SQL não virava recusa: virava TypeError dentro da
 * edge, 500 de texto puro e stack no log.
 */
import { describe, expect, it } from 'vitest';
import { RESPOSTA_DADOS_DO_RESUMO } from '../_shared/promo360/contratos.ts';
import { MOTIVOS } from '../_shared/promo360/erro.ts';
import { conferir } from '../_shared/promo360/validar.ts';
import { CABECALHO_VERSAO } from '../_shared/promo360/versao.ts';
import { resumoDiario } from './handler.ts';
import type { DadosDoResumo, NumeroDoResumo } from './texto.ts';

const CHAVE = 'chave-ficticia-do-resumo';

const semDado = (rotulo: string): NumeroDoResumo => ({ rotulo, codigo: null, valor: null, unidade: null, estado: 'sem_dado' });

function dadosValidos(troca: Partial<Record<keyof DadosDoResumo, unknown>> = {}) {
  return {
    dia: '2027-01-05',
    dia_da_semana: 2,
    numeros: [semDado('Faturamento')],
    entregas_paradas: semDado('Entregas paradas'),
    entregue_sem_faturamento: semDado('Entregue sem faturamento'),
    contas_da_semana: null,
    alertas: [],
    atencao: [],
    mais_atencao: 0,
    semaforo: [],
    corte_dos_dados: '05/01 08:00',
    link: 'https://painel.invalid',
    ...troca,
  };
}

function dependencias(resposta: unknown = dadosValidos(), status = 200, extra: Record<string, unknown> = {}) {
  const registros: unknown[][] = [];
  return {
    registros,
    dep: {
      chave: CHAVE,
      urlDoRest: 'https://banco.invalid/rest/v1',
      chaveDeServico: 'servico-ficticio',
      buscar: (async () =>
        typeof resposta === 'string'
          ? new Response(resposta, { status })
          : new Response(JSON.stringify(resposta), { status })) as unknown as typeof fetch,
      logErro: (...a: unknown[]) => registros.push(a),
      ...extra,
    },
  };
}

function pedido(corpo?: unknown, cabecalhos: Record<string, string> = {}, chave: string | null = CHAVE) {
  return new Request('http://localhost/resumo-diario', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(chave ? { authorization: `Bearer ${chave}` } : {}),
      ...cabecalhos,
    },
    body: corpo === undefined ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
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

describe('resumo-diario · contrato do pedido', () => {
  it('sem corpo devolve o texto do dia e carimba a versão', async () => {
    const { dep } = dependencias();
    const resposta = await resumoDiario(pedido(), dep);
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get(CABECALHO_VERSAO)).toBe('v1');
    expect(((await resposta.json()) as { dia: string; texto: string }).dia).toBe('2027-01-05');
  });

  it('corpo vazio e `{}` também valem', async () => {
    for (const corpo of ['', {}]) {
      const { dep } = dependencias();
      expect((await resumoDiario(pedido(corpo), dep)).status).toBe(200);
    }
  });

  it('parâmetro que a porta não tem → 422 apontando o campo (a porta não recebe parâmetro)', async () => {
    for (const corpo of [{ dia: '2027-01-05' }, { limite: 1 }, { forcar: true }]) {
      const { dep } = dependencias();
      const resposta = await resumoDiario(pedido(corpo), dep);
      expect(resposta.status, JSON.stringify(corpo)).toBe(422);
      const recusa = await recusaBemFormada(resposta);
      expect(recusa.codigo).toBe('pedido_invalido');
      expect(recusa.campos[0]?.motivo).toBe('campo_nao_previsto');
    }
  });

  it('corpo que não é JSON, ou que não é objeto → 422 json_invalido', async () => {
    for (const corpo of ['isto não é json', '[1,2]', '"texto"', '42', 'null']) {
      const { dep } = dependencias();
      const resposta = await resumoDiario(pedido(corpo), dep);
      expect(resposta.status, corpo).toBe(422);
      expect((await recusaBemFormada(resposta)).codigo).toBe('json_invalido');
    }
  });

  it('GET → 405 e chave errada → 401, no mesmo formato das outras portas', async () => {
    const { dep } = dependencias();
    const get = await resumoDiario(new Request('http://localhost/resumo-diario'), dep);
    expect(get.status).toBe(405);
    expect((await recusaBemFormada(get)).codigo).toBe('metodo_nao_permitido');

    for (const chave of [null, 'outra']) {
      const r = await resumoDiario(pedido({}, {}, chave), dep);
      expect(r.status).toBe(401);
      expect((await recusaBemFormada(r)).codigo).toBe('nao_autorizado');
    }
  });

  it('a versão de contrato também vale aqui', async () => {
    const { dep } = dependencias();
    const v2 = await resumoDiario(pedido({ contrato_versao: 'v2' }), dep);
    expect(v2.status).toBe(200);
    expect(v2.headers.get(CABECALHO_VERSAO)).toBe('v2');

    const errada = await resumoDiario(pedido({}, { [CABECALHO_VERSAO]: 'v4' }), dep);
    expect(errada.status).toBe(400);
    expect((await recusaBemFormada(errada)).codigo).toBe('contrato_versao_invalida');
  });
});

describe('resumo-diario · contrato da resposta de api.dados_do_resumo', () => {
  const quebrados: { nome: string; resposta: unknown; campo: string }[] = [
    { nome: 'dia ausente', resposta: dadosValidos({ dia: undefined }), campo: 'dia' },
    { nome: 'dia numérico', resposta: dadosValidos({ dia: 20270105 }), campo: 'dia' },
    { nome: 'numeros ausente', resposta: dadosValidos({ numeros: undefined }), campo: 'numeros' },
    { nome: 'numeros como objeto', resposta: dadosValidos({ numeros: {} }), campo: 'numeros' },
    { nome: 'numeros nulo', resposta: dadosValidos({ numeros: null }), campo: 'numeros' },
    { nome: 'numero sem rotulo', resposta: dadosValidos({ numeros: [{ codigo: null, valor: 1, unidade: null, estado: 'ok' }] }), campo: 'numeros[0].rotulo' },
    { nome: 'valor como texto', resposta: dadosValidos({ numeros: [{ ...semDado('x'), valor: '12' }] }), campo: 'numeros[0].valor' },
    { nome: 'entregas_paradas ausente', resposta: dadosValidos({ entregas_paradas: undefined }), campo: 'entregas_paradas' },
    { nome: 'entregas_paradas nulo', resposta: dadosValidos({ entregas_paradas: null }), campo: 'entregas_paradas' },
    { nome: 'entregue_sem_faturamento ausente', resposta: dadosValidos({ entregue_sem_faturamento: undefined }), campo: 'entregue_sem_faturamento' },
    { nome: 'dia_da_semana como texto', resposta: dadosValidos({ dia_da_semana: 'terça' }), campo: 'dia_da_semana' },
    { nome: 'alertas ausente', resposta: dadosValidos({ alertas: undefined }), campo: 'alertas' },
    { nome: 'atencao com item torto', resposta: dadosValidos({ atencao: [{ titulo: 'x', quantidade: 'três', gravidade: 'critico' }] }), campo: 'atencao[0].quantidade' },
    { nome: 'semaforo com painel textual', resposta: dadosValidos({ semaforo: [{ painel: '7', cor: 'vermelho', motivo: 'x' }] }), campo: 'semaforo[0].painel' },
    { nome: 'link ausente', resposta: dadosValidos({ link: undefined }), campo: 'link' },
    { nome: 'corte_dos_dados ausente', resposta: dadosValidos({ corte_dos_dados: undefined }), campo: 'corte_dos_dados' },
    { nome: 'resposta como lista', resposta: [dadosValidos()], campo: 'corpo' },
    { nome: 'resposta nula', resposta: null, campo: 'corpo' },
  ];

  for (const caso of quebrados) {
    it(`${caso.nome} → 502 resposta_inesperada apontando ${caso.campo}, em vez de TypeError`, async () => {
      const { dep } = dependencias(caso.resposta);
      const resposta = await resumoDiario(pedido(), dep);
      expect(resposta.status).toBe(502);
      const corpo = await recusaBemFormada(resposta);
      expect(corpo.codigo).toBe('resposta_inesperada');
      expect(corpo.campos.map((c) => c.campo)).toContain(caso.campo);
    });
  }

  it('coluna nova no SQL não derruba a porta', async () => {
    const { dep } = dependencias(dadosValidos({ coluna_nova: 'x' } as Record<string, unknown>));
    expect((await resumoDiario(pedido(), dep)).status).toBe(200);
  });

  it('`contas_da_semana` pode vir nulo, ausente ou preenchido', () => {
    expect(conferir(RESPOSTA_DADOS_DO_RESUMO, dadosValidos({ contas_da_semana: null })).ok).toBe(true);
    expect(conferir(RESPOSTA_DADOS_DO_RESUMO, dadosValidos({ contas_da_semana: undefined })).ok).toBe(true);
    expect(conferir(RESPOSTA_DADOS_DO_RESUMO, dadosValidos({ contas_da_semana: semDado('Contas da semana') })).ok).toBe(true);
  });

  it('corpo não-JSON vindo do banco → 502, não estouro', async () => {
    const { dep } = dependencias('<html>erro do proxy</html>');
    const resposta = await resumoDiario(pedido(), dep);
    expect(resposta.status).toBe(502);
    expect((await recusaBemFormada(resposta)).codigo).toBe('resposta_inesperada');
  });

  it('banco respondendo erro HTTP → 502 porta_de_dados_indisponivel, sem o status alheio no corpo', async () => {
    for (const status of [400, 401, 403, 500, 503]) {
      const { dep } = dependencias({ message: 'permission denied for table alerta' }, status);
      const resposta = await resumoDiario(pedido(), dep);
      expect(resposta.status, String(status)).toBe(502);
      const corpo = await recusaBemFormada(resposta);
      expect(corpo.codigo).toBe('porta_de_dados_indisponivel');
      expect(JSON.stringify(corpo)).not.toContain('permission denied');
    }
  });

  it('banco fora do ar (fetch rejeita) → 502, não um 500 de texto puro', async () => {
    const { dep, registros } = dependencias(dadosValidos(), 200, {
      buscar: (async () => {
        throw new TypeError('fetch failed');
      }) as unknown as typeof fetch,
    });
    const resposta = await resumoDiario(pedido(), dep);
    expect(resposta.status).toBe(502);
    expect((await recusaBemFormada(resposta)).codigo).toBe('porta_de_dados_indisponivel');
    expect(JSON.stringify(registros)).toContain('falha_de_rede');
  });

  it('a recusa não devolve nada que veio do banco', async () => {
    const { dep } = dependencias(
      dadosValidos({
        link: undefined,
        numeros: [{ ...semDado('Faturamento'), valor: 1234567.89, codigo: 'P01.F1.I01' }],
        corte_dos_dados: 'cliente Fulano LTDA',
      }),
    );
    const resposta = await resumoDiario(pedido(), dep);
    expect(resposta.status).toBe(502);
    const texto = JSON.stringify(await resposta.json());
    for (const vazamento of ['1234567.89', 'Fulano', 'P01.F1.I01', CHAVE, 'servico-ficticio']) {
      expect(texto, vazamento).not.toContain(vazamento);
    }
    expect(texto).toContain('link');
  });
});
