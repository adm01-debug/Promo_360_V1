/**
 * enviar-aviso: tira da fila os avisos vencidos e os entrega à porta de envio do Zapp (etapa 101).
 *
 * O Promo 360 gera o aviso; o Zapp resolve o número e o e-mail a partir da chave do colaborador
 * (`dp_colaborador_id`). Daqui não sai telefone, e-mail nem nome. Enquanto a porta do Zapp não existir
 * (`ZAPP_ALERTAS_URL` vazio), nada é chamado: cada aviso volta como `sem_canal` e fica só no painel.
 * Nenhum canal alternativo é inventado.
 *
 * Quem chama é a rotina `enviar-avisos` do banco, com `Authorization: Bearer <ENVIAR_AVISO_CHAVE>`.
 * Este arquivo não usa nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
import { cabecalhosAssinados } from '../_shared/promo-tarefas/assinatura.ts';
import { montarResumo, type DadosDoResumo } from '../resumo-diario/texto.ts';

export const VARIAVEIS = ['ENVIAR_AVISO_CHAVE', 'ZAPP_ALERTAS_URL', 'ZAPP_ALERTAS_SEGREDO'] as const;

export type Aviso = {
  entrega_id: number;
  tipo: 'alerta' | 'resumo' | 'lista_presenca' | 'vigia';
  canal: 'whatsapp' | 'email';
  dp_colaborador_id: string;
  modelo: string;
  variaveis: Record<string, string>;
  carga: Record<string, unknown> | null;
};

export type Resultado = 'entregue' | 'falhou' | 'sem_canal';

export type Dependencias = {
  /** Valor de ENVIAR_AVISO_CHAVE: a rotina do banco prova que é ela. */
  chaveDaRotina: string | undefined | null;
  /** Endereço da porta de envio do Zapp. Vazio = porta aguardando implantação. */
  zappUrl: string | undefined | null;
  /** Segredo HMAC combinado com o Zapp para assinar o pedido (kit de eventos). */
  zappSegredo: string | undefined | null;
  proximoLote: (limite: number) => Promise<Aviso[]>;
  registrar: (entregaId: number, resultado: Resultado, erro?: string) => Promise<void>;
  buscar?: typeof fetch;
  agoraMs?: () => number;
  /** Recebe só códigos curtos; nunca o corpo nem o segredo. */
  logErro?: (...args: unknown[]) => void;
};

function json(corpo: unknown, status: number): Response {
  return new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
}

function mesmoTexto(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diferenca = 0;
  for (let i = 0; i < a.length; i++) diferenca |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferenca === 0;
}

/** O que vai para o Zapp: chave do colaborador, canal, modelo e variáveis. Sem telefone, e-mail ou nome. */
export function pedidoParaOZapp(aviso: Aviso): Record<string, unknown> {
  const variaveis: Record<string, string> = { ...aviso.variaveis };
  if (aviso.tipo === 'resumo' && aviso.carga) variaveis.texto = montarResumo(aviso.carga as unknown as DadosDoResumo);
  if (aviso.tipo !== 'resumo' && aviso.carga && typeof aviso.carga.texto === 'string') variaveis.texto = aviso.carga.texto;
  return {
    referencia: `promo360-entrega-${aviso.entrega_id}`,
    dp_colaborador_id: aviso.dp_colaborador_id,
    canal: aviso.canal,
    modelo: aviso.modelo,
    variaveis,
  };
}

export async function enviarAviso(req: Request, deps: Dependencias): Promise<Response> {
  if (req.method !== 'POST') return json({ erro: 'metodo_nao_permitido' }, 405);
  const chave = deps.chaveDaRotina ?? '';
  const recebida = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (chave === '' || !mesmoTexto(recebida, chave)) return json({ erro: 'nao_autorizado' }, 401);

  let limite = 20;
  try {
    const corpo: unknown = await req.json();
    const pedido = (corpo as { limite?: unknown } | null)?.limite;
    if (typeof pedido === 'number' && Number.isInteger(pedido) && pedido > 0) limite = Math.min(pedido, 50);
  } catch {
    // corpo vazio: usa o limite padrão
  }

  const avisos = await deps.proximoLote(limite);
  const contagem: Record<Resultado, number> = { entregue: 0, falhou: 0, sem_canal: 0 };
  const buscar = deps.buscar ?? fetch;
  const semPorta = !deps.zappUrl || !deps.zappSegredo;

  for (const aviso of avisos) {
    if (semPorta) {
      // Porta do Zapp ainda não existe: o aviso fica só no painel. Não se inventa canal.
      await deps.registrar(aviso.entrega_id, 'sem_canal');
      contagem.sem_canal++;
      continue;
    }
    try {
      const corpo = JSON.stringify(pedidoParaOZapp(aviso));
      const assinados = await cabecalhosAssinados(deps.zappSegredo as string, corpo, deps.agoraMs?.());
      const resposta = await buscar(deps.zappUrl as string, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...assinados },
        body: corpo,
      });
      if (resposta.ok) {
        await deps.registrar(aviso.entrega_id, 'entregue');
        contagem.entregue++;
      } else {
        await deps.registrar(aviso.entrega_id, 'falhou', `zapp_${resposta.status}`);
        contagem.falhou++;
      }
    } catch (falha) {
      deps.logErro?.('enviar-aviso', 'falha_de_rede');
      await deps.registrar(aviso.entrega_id, 'falhou', falha instanceof Error ? 'falha_de_rede' : 'falha_desconhecida');
      contagem.falhou++;
    }
  }
  return json({ avisos: avisos.length, ...contagem }, 200);
}

/** Liga o handler às duas portas de `api` pelo PostgREST, com a chave de serviço. */
export function portasPeloRest(opts: { url: string; chaveDeServico: string; buscar?: typeof fetch }) {
  const buscar = opts.buscar ?? fetch;
  const chamar = async (funcao: string, corpo: unknown): Promise<unknown> => {
    const resposta = await buscar(`${opts.url.replace(/\/$/, '')}/rpc/${funcao}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-profile': 'api',
        apikey: opts.chaveDeServico,
        authorization: `Bearer ${opts.chaveDeServico}`,
      },
      body: JSON.stringify(corpo),
    });
    if (!resposta.ok) throw new Error(`rest_${resposta.status}`);
    return resposta.json();
  };
  return {
    proximoLote: async (limite: number): Promise<Aviso[]> => {
      const lote = await chamar('proximo_lote_de_avisos', { p_limite: limite });
      if (!Array.isArray(lote)) throw new Error('resposta_inesperada');
      return lote as Aviso[];
    },
    registrar: async (entregaId: number, resultado: Resultado, erro?: string): Promise<void> => {
      await chamar('registrar_envio_de_aviso', { p_entrega: entregaId, p_resultado: resultado, p_erro: erro ?? null });
    },
  };
}
