// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CABECALHO_ASSINATURA, CABECALHO_TIMESTAMP, conferirAssinatura } from '../_shared/promo-tarefas/assinatura.ts';
import { enviarAviso, pedidoParaOZapp, type Aviso, type Resultado } from './handler.ts';

// Valores fictícios, só deste teste.
const CHAVE = 'chave-ficticia-da-rotina';
const SEGREDO = 'segredo-ficticio-do-zapp';
const ZAPP = 'https://zapp.invalid/alertas';
const AGORA = 1_800_000_000_000;

function aviso(troca: Partial<Aviso> = {}): Aviso {
  return {
    entrega_id: 1,
    tipo: 'alerta',
    canal: 'whatsapp',
    dp_colaborador_id: 'dp-ficticio-1',
    modelo: 'alerta_critico',
    variaveis: { alerta: 'Ordem que vai estourar a data', setor: 'Gravação', hora: '04/01 10:00', link: 'https://painel.invalid/abrir' },
    carga: null,
    ...troca,
  };
}

/** Fila de mentira: guarda o estado de cada entrega como o banco faria. */
function fila(avisos: Aviso[]) {
  const estados = new Map<number, { resultado: Resultado; erro?: string }>();
  let chamadasDoLote = 0;
  return {
    estados,
    chamadasDoLote: () => chamadasDoLote,
    proximoLote: async () => {
      chamadasDoLote++;
      return avisos.filter((a) => !estados.has(a.entrega_id));
    },
    registrar: async (id: number, resultado: Resultado, erro?: string) => {
      estados.set(id, { resultado, erro });
    },
  };
}

function pedido(chave: string | null = CHAVE, metodo = 'POST') {
  return new Request('https://edge.invalid/enviar-aviso', {
    method: metodo,
    headers: chave ? { authorization: `Bearer ${chave}`, 'content-type': 'application/json' } : {},
    body: metodo === 'POST' ? JSON.stringify({ limite: 10 }) : undefined,
  });
}

describe('enviar-aviso', () => {
  it('com o Zapp simulado respondendo 200, o aviso pendente vira entregue', async () => {
    const f = fila([aviso()]);
    const recebidos: { url: string; corpo: string; cabecalhos: Headers }[] = [];
    const resposta = await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...f,
      agoraMs: () => AGORA,
      buscar: (async (url: string, init: RequestInit) => {
        recebidos.push({ url, corpo: String(init.body), cabecalhos: new Headers(init.headers) });
        return new Response('{}', { status: 200 });
      }) as unknown as typeof fetch,
    });
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ avisos: 1, entregue: 1, falhou: 0, sem_canal: 0 });
    expect(f.estados.get(1)?.resultado).toBe('entregue');
    expect(recebidos).toHaveLength(1);
    expect(recebidos[0]?.url).toBe(ZAPP);
    // O pedido vai assinado com o kit de eventos.
    const conferencia = await conferirAssinatura({
      segredos: [SEGREDO],
      assinatura: recebidos[0]?.cabecalhos.get(CABECALHO_ASSINATURA) ?? null,
      timestamp: recebidos[0]?.cabecalhos.get(CABECALHO_TIMESTAMP) ?? null,
      corpo: recebidos[0]?.corpo ?? '',
      agoraMs: AGORA,
    });
    expect(conferencia.ok).toBe(true);
  });

  it('o que vai ao Zapp é só chave do colaborador, canal, modelo e variáveis', () => {
    const corpo = pedidoParaOZapp(aviso());
    expect(Object.keys(corpo).sort()).toEqual(['canal', 'dp_colaborador_id', 'modelo', 'referencia', 'variaveis']);
    expect(JSON.stringify(corpo)).not.toMatch(/telefone|email|@|nome/i);
  });

  it('regra por pessoa vai sem nome e sem setor', () => {
    const corpo = pedidoParaOZapp(
      aviso({ modelo: 'alerta_pessoa', variaveis: { alerta: 'Ausência longa', hora: '04/01 10:00', link: 'https://painel.invalid/abrir' } }),
    );
    expect(corpo.modelo).toBe('alerta_pessoa');
    expect(Object.keys(corpo.variaveis as object).sort()).toEqual(['alerta', 'hora', 'link']);
  });

  it('Zapp respondendo 500 registra falhou com o código, para a nova tentativa do banco', async () => {
    const f = fila([aviso()]);
    await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...f,
      buscar: (async () => new Response('erro', { status: 500 })) as unknown as typeof fetch,
    });
    expect(f.estados.get(1)).toEqual({ resultado: 'falhou', erro: 'zapp_500' });
  });

  it('queda de rede registra falhou sem vazar a mensagem do erro', async () => {
    const f = fila([aviso()]);
    await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...f,
      buscar: (async () => {
        throw new Error('ECONNREFUSED 10.0.0.1 segredo');
      }) as unknown as typeof fetch,
    });
    expect(f.estados.get(1)).toEqual({ resultado: 'falhou', erro: 'falha_de_rede' });
  });

  it('sem a porta do Zapp nada é chamado e o aviso volta como sem_canal', async () => {
    const f = fila([aviso(), aviso({ entrega_id: 2, canal: 'email' })]);
    let chamadas = 0;
    const resposta = await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: undefined,
      zappSegredo: undefined,
      ...f,
      buscar: (async () => {
        chamadas++;
        return new Response('{}');
      }) as unknown as typeof fetch,
    });
    expect(await resposta.json()).toEqual({ avisos: 2, entregue: 0, falhou: 0, sem_canal: 2 });
    expect(chamadas).toBe(0);
    expect([...f.estados.values()].map((e) => e.resultado)).toEqual(['sem_canal', 'sem_canal']);
  });

  it('fila vazia não chama o Zapp', async () => {
    const f = fila([]);
    let chamadas = 0;
    const resposta = await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...f,
      buscar: (async () => {
        chamadas++;
        return new Response('{}');
      }) as unknown as typeof fetch,
    });
    expect(await resposta.json()).toEqual({ avisos: 0, entregue: 0, falhou: 0, sem_canal: 0 });
    expect(chamadas).toBe(0);
  });

  it('sem a chave da rotina, com a chave errada ou por GET, não lê a fila', async () => {
    const f = fila([aviso()]);
    const deps = { chaveDaRotina: CHAVE, zappUrl: ZAPP, zappSegredo: SEGREDO, ...f };
    expect((await enviarAviso(pedido(null), deps)).status).toBe(401);
    expect((await enviarAviso(pedido('outra-chave'), deps)).status).toBe(401);
    expect((await enviarAviso(pedido(CHAVE, 'GET'), deps)).status).toBe(405);
    expect((await enviarAviso(pedido(), { ...deps, chaveDaRotina: undefined })).status).toBe(401);
    expect(f.chamadasDoLote()).toBe(0);
  });

  it('Zapp aceitou e o registro falhou uma vez: tenta registrar de novo, sem marcar falhou nem reenviar', async () => {
    const f = fila([aviso()]);
    const pedidos: Resultado[] = [];
    let chamadas = 0;
    await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...f,
      registrar: async (id, resultado, erro) => {
        pedidos.push(resultado);
        if (pedidos.length === 1) throw new Error('rest_503');
        await f.registrar(id, resultado, erro);
      },
      buscar: (async () => {
        chamadas++;
        return new Response('{}');
      }) as unknown as typeof fetch,
    });
    expect(pedidos).toEqual(['entregue', 'entregue']);
    expect(f.estados.get(1)?.resultado).toBe('entregue');
    expect(chamadas).toBe(1);
  });

  it('registro indisponível: nunca vira falhou e os demais avisos do lote seguem', async () => {
    const pedidos: [number, Resultado][] = [];
    const logs: unknown[][] = [];
    const resposta = await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...fila([aviso(), aviso({ entrega_id: 2 })]),
      registrar: async (id, resultado) => {
        pedidos.push([id, resultado]);
        if (id === 1) throw new Error('rest_503');
      },
      buscar: (async () => new Response('{}')) as unknown as typeof fetch,
      logErro: (...args) => void logs.push(args),
    });
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ avisos: 2, entregue: 2, falhou: 0, sem_canal: 0, sem_registro: 1 });
    expect(pedidos.filter(([, r]) => r === 'falhou')).toEqual([]);
    expect(pedidos).toContainEqual([2, 'entregue']);
    expect(logs).toContainEqual(['enviar-aviso', 'sem_registro', 1, 'entregue']);
  });

  it('Zapp que não responde é cortado no prazo e conta como falha de rede', async () => {
    const f = fila([aviso()]);
    await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...f,
      prazoDoZappMs: 20,
      buscar: ((_url: string, init: RequestInit) =>
        new Promise((_ok, falhar) => {
          init.signal?.addEventListener('abort', () => falhar(init.signal?.reason));
        })) as unknown as typeof fetch,
    });
    expect(f.estados.get(1)).toEqual({ resultado: 'falhou', erro: 'falha_de_rede' });
  }, 2000);
});
