// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { enviarAviso, pedidoParaOZapp, textoDoAviso, type Aviso, type Resultado } from './handler.ts';

// Valores fictícios, só deste teste.
const CHAVE = 'chave-ficticia-da-rotina';
const SEGREDO = 'chave-ficticia-do-projeto';
const ZAPP = 'https://zapp.invalid/external-send-message';

/** Resposta da porta do Zapp: 200 com o desfecho de cada destinatário. */
const zapp = (itens: object[] = [{ ref: 'dp-ficticio-1', status: 'sent' }], status = 200) =>
  new Response(JSON.stringify({ ok: itens.every((i) => (i as { status: string }).status !== 'failed'), results: itens }), { status });

function aviso(troca: Partial<Aviso> = {}): Aviso {
  return {
    entrega_id: 1,
    tipo: 'alerta',
    canal: 'whatsapp',
    dp_colaborador_id: 'dp-ficticio-1',
    modelo: 'alerta_critico',
    variaveis: { alerta: 'Ordem que vai estourar a data', setor: 'Gravação', hora: '04/01 10:00', link: 'https://painel.invalid/abrir' },
    modelo_texto: 'Promo 360 · {alerta} · {setor} · {hora}. Abrir: {link}',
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
  /** Roda um aviso contra uma porta simulada e devolve o que foi enviado e registrado. */
  async function rodar(a: Aviso, resposta: () => Response) {
    const f = fila([a]);
    const recebidos: { url: string; corpo: Record<string, unknown>; cabecalhos: Headers }[] = [];
    const saida = await enviarAviso(pedido(), {
      chaveDaRotina: CHAVE,
      zappUrl: ZAPP,
      zappSegredo: SEGREDO,
      ...f,
      buscar: (async (url: string, init: RequestInit) => {
        recebidos.push({ url, corpo: JSON.parse(String(init.body)), cabecalhos: new Headers(init.headers) });
        return resposta();
      }) as unknown as typeof fetch,
    });
    return { recebidos, estado: f.estados.get(a.entrega_id), contagem: (await saida.json()) as Record<string, number> };
  }

  it('fala o contrato da porta do Zapp e o enviado vira entregue', async () => {
    const { recebidos, estado, contagem } = await rodar(aviso(), () => zapp());
    expect(contagem).toEqual({ avisos: 1, entregue: 1, falhou: 0, sem_canal: 0 });
    expect(estado?.resultado).toBe('entregue');
    expect(recebidos).toHaveLength(1);
    expect(recebidos[0]?.url).toBe(ZAPP);
    expect(recebidos[0]?.cabecalhos.get('x-cron-secret')).toBe(SEGREDO);
    expect(recebidos[0]?.corpo).toEqual({
      action: 'send',
      audience: 'collaborator',
      recipients: [{ dp_colaborador_id: 'dp-ficticio-1' }],
      text: 'Promo 360 · Ordem que vai estourar a data · Gravação · 04/01 10:00. Abrir: https://painel.invalid/abrir',
      request_id: 'promo360-entrega-1',
    });
  });

  it('o que vai ao Zapp não leva telefone, e-mail nem nome', () => {
    expect(JSON.stringify(pedidoParaOZapp(aviso(), 'texto'))).not.toMatch(/phone|telefone|email|@|nome/i);
  });

  it('regra por pessoa vai sem setor', () => {
    const texto = textoDoAviso(
      aviso({
        modelo: 'alerta_pessoa',
        modelo_texto: 'Promo 360 · {alerta} · {hora}. Detalhe só no painel: {link}',
        variaveis: { alerta: 'Ausência longa', hora: '04/01 10:00', link: 'https://painel.invalid/abrir' },
      }),
    );
    expect(texto).toBe('Promo 360 · Ausência longa · 04/01 10:00. Detalhe só no painel: https://painel.invalid/abrir');
  });

  it('o resumo vai só como aviso com link: nenhum número do resumo sai no texto', async () => {
    const carga = { dia: '2027-01-05', numeros: [{ rotulo: 'Faturamento', valor: 987654, unidade: 'R$', estado: 'com_dado' }] };
    const { recebidos } = await rodar(
      aviso({ tipo: 'resumo', modelo: 'resumo_8h', modelo_texto: '{texto}', variaveis: { link: 'https://painel.invalid' }, carga }),
      () => zapp(),
    );
    expect(recebidos[0]?.corpo.text).toBe('Promo 360 · resumo de 05/01/2027 disponível no painel. Abrir: https://painel.invalid');
  });

  it('canal e-mail nunca é entregue à porta (viraria um segundo WhatsApp)', async () => {
    const { recebidos, estado } = await rodar(aviso({ canal: 'email' }), () => zapp());
    expect(recebidos).toHaveLength(0);
    expect(estado?.resultado).toBe('sem_canal');
  });

  it.each([
    ['200 com ok:false', () => zapp([{ status: 'failed', error_code: 'colaborador_sem_whatsapp' }]), 'zapp_colaborador_sem_whatsapp'],
    ['falha parcial', () => zapp([{ status: 'sent' }, { status: 'failed', error_code: 'provider_500' }]), 'zapp_provider_500'],
    ['recusa com 400', () => zapp([{ status: 'failed', error_code: 'colaborador_desconhecido' }], 400), 'zapp_colaborador_desconhecido'],
    ['200 sem resultados', () => new Response('{}'), 'zapp_resposta_inesperada'],
    ['200 que não é JSON', () => new Response('<html>'), 'zapp_resposta_inesperada'],
  ])('%s não vira entregue', async (_nome, resposta, erro) => {
    const { estado } = await rodar(aviso(), resposta);
    expect(estado).toEqual({ resultado: 'falhou', erro });
  });

  it.each([
    ['status duplicate / sent_before', { status: 'duplicate', error_code: 'sent_before' }],
    ['status duplicate sem código', { status: 'duplicate' }],
  ])('duplicado já enviado conta como entregue (%s)', async (_nome, item) => {
    expect((await rodar(aviso(), () => zapp([item]))).estado?.resultado).toBe('entregue');
  });

  it('duplicate_state sent conta como entregue na hora', async () => {
    const item = { status: 'failed', error_code: 'duplicate', duplicate_state: 'sent' };
    expect((await rodar(aviso(), () => zapp([item]))).estado?.resultado).toBe('entregue');
  });

  it('duplicate_state sending não dá por entregue', async () => {
    const item = { status: 'failed', error_code: 'duplicate', duplicate_state: 'sending' };
    expect((await rodar(aviso(), () => zapp([item]))).estado?.resultado).toBe('duplicado');
  });

  it.each(['duplicate', 'in_flight'])('failed/%s ambíguo volta ao banco como duplicado, sem dar por entregue', async (codigo) => {
    const { estado, contagem } = await rodar(aviso(), () => zapp([{ status: 'failed', error_code: codigo }]));
    expect(estado?.resultado).toBe('duplicado');
    expect(contagem).toEqual({ avisos: 1, entregue: 0, falhou: 0, sem_canal: 0, duplicado: 1 });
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
        return zapp();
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
      buscar: (async () => zapp()) as unknown as typeof fetch,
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
