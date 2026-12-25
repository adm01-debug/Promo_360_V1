/**
 * enviar-aviso: tira da fila os avisos vencidos e os entrega à porta de envio do Zapp
 * (`external-send-message` do Zapp Web) (etapa 101).
 *
 * O Promo 360 gera o aviso; o Zapp resolve o número a partir da chave do colaborador (`dp_colaborador_id`).
 * Daqui não sai telefone, e-mail nem nome. A porta só manda WhatsApp: aviso do canal e-mail nunca é
 * entregue a ela (viraria um segundo WhatsApp) e volta como `sem_canal`, assim como tudo enquanto
 * `ZAPP_ALERTAS_URL` estiver vazio. Nenhum canal alternativo é inventado.
 *
 * O texto não leva valores: a porta copia a mensagem para a caixa de atendimento do Zapp, então o resumo
 * vai só como aviso com o link do painel (decisão a confirmar pelo dono).
 *
 * Quem chama é a rotina `enviar-avisos` do banco, com `Authorization: Bearer <ENVIAR_AVISO_CHAVE>`.
 * Este arquivo não usa nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */

import {
  LOTE_PADRAO,
  PEDIDO_ENVIAR_AVISO,
  RESPOSTA_PROXIMO_LOTE,
} from '../_shared/promo360/contratos.ts';
import { respostaDeErro, respostaOk } from '../_shared/promo360/erro.ts';
import { conferir } from '../_shared/promo360/validar.ts';
import { CABECALHO_VERSAO, cabecalhosDaVersao, versaoPedida } from '../_shared/promo360/versao.ts';

export const VARIAVEIS = ['ENVIAR_AVISO_CHAVE', 'ZAPP_ALERTAS_URL', 'ZAPP_ALERTAS_SEGREDO'] as const;

export type Aviso = {
  entrega_id: number;
  tipo: 'alerta' | 'resumo' | 'lista_presenca' | 'vigia';
  canal: 'whatsapp' | 'email';
  dp_colaborador_id: string;
  modelo: string;
  variaveis: Record<string, string>;
  /** Texto de `alerta.modelo_aviso`, com os marcadores {alerta}, {setor}, {hora}, {link} e {texto}. */
  modelo_texto: string | null;
  carga: Record<string, unknown> | null;
};

/** `duplicado` = a porta já tem o aviso, sem dizer se já enviou: o banco pergunta de novo antes de dar por entregue. */
export type Resultado = 'entregue' | 'falhou' | 'sem_canal' | 'duplicado';

export type Dependencias = {
  /** Valor de ENVIAR_AVISO_CHAVE: a rotina do banco prova que é ela. */
  chaveDaRotina: string | undefined | null;
  /** Endereço da porta de envio do Zapp. Vazio = porta aguardando implantação. */
  zappUrl: string | undefined | null;
  /** Chave do projeto do Promo 360 na porta do Zapp (cabeçalho x-cron-secret). */
  zappSegredo: string | undefined | null;
  proximoLote: (limite: number) => Promise<Aviso[]>;
  registrar: (entregaId: number, resultado: Resultado, erro?: string) => Promise<void>;
  buscar?: typeof fetch;
  /** Quanto esperar o Zapp antes de desistir do pedido. */
  prazoDoZappMs?: number;
  agoraMs?: () => number;
  /** Recebe só códigos curtos; nunca o corpo nem o segredo. */
  logErro?: (...args: unknown[]) => void;
};

const PRAZO_DO_ZAPP_MS = 10_000;
const TENTATIVAS_DE_REGISTRO = 3;

/**
 * Grava o desfecho, tentando de novo se o banco não responder. Nunca troca o desfecho: aviso que o Zapp
 * aceitou não pode virar `falhou` (seria reenviado). Falso = ficou sem registro.
 */
async function registrarDesfecho(deps: Dependencias, entregaId: number, resultado: Resultado, erro?: string): Promise<boolean> {
  for (let tentativa = 1; tentativa <= TENTATIVAS_DE_REGISTRO; tentativa++) {
    try {
      await deps.registrar(entregaId, resultado, erro);
      return true;
    } catch {
      if (tentativa < TENTATIVAS_DE_REGISTRO) await new Promise((feito) => setTimeout(feito, 200 * tentativa));
    }
  }
  deps.logErro?.('enviar-aviso', 'sem_registro', entregaId, resultado);
  return false;
}

function mesmoTexto(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diferenca = 0;
  for (let i = 0; i < a.length; i++) diferenca |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferenca === 0;
}

/** Teto de texto da porta do Zapp. */
const TEXTO_MAXIMO = 4096;

/** Só o aviso e o link: o resumo nunca leva os números, e nenhum modelo recebe valor. */
export function textoDoAviso(aviso: Aviso): string | null {
  if (aviso.tipo === 'resumo') {
    const dia = typeof aviso.carga?.dia === 'string' ? ` de ${aviso.carga.dia.split('-').reverse().join('/')}` : '';
    return `Promo 360 · resumo${dia} disponível no painel. Abrir: ${aviso.variaveis.link ?? ''}`.trim();
  }
  if (!aviso.modelo_texto) return null;
  const valores: Record<string, string> = { ...aviso.variaveis };
  if (typeof aviso.carga?.texto === 'string') valores.texto = aviso.carga.texto;
  return aviso.modelo_texto.replace(/\{(\w+)\}/g, (_, nome: string) => valores[nome] ?? '').slice(0, TEXTO_MAXIMO);
}

/** Corpo de `external-send-message`: chave do colaborador, texto e id estável da entrega. */
export function pedidoParaOZapp(aviso: Aviso, texto: string): Record<string, unknown> {
  return {
    action: 'send',
    audience: 'collaborator',
    recipients: [{ dp_colaborador_id: aviso.dp_colaborador_id }],
    text: texto,
    // O mesmo id em toda tentativa: é o que impede a porta de mandar duas vezes.
    request_id: `promo360-entrega-${aviso.entrega_id}`,
  };
}

type ItemDoZapp = { status?: unknown; error_code?: unknown; duplicate_state?: unknown };

/**
 * A porta responde 200 mesmo quando não enviou (`ok:false`, com o desfecho por destinatário). Só é `entregue`
 * o que tiver todos os destinatários enviados agora ou já enviados antes; o resto não conta.
 */
export async function lerRespostaDoZapp(resposta: Response): Promise<{ resultado: Resultado; erro?: string }> {
  const corpo = (await resposta.json().catch(() => null)) as { results?: unknown } | null;
  const itens = (Array.isArray(corpo?.results) ? corpo.results : []) as ItemDoZapp[];
  const enviado = (i: ItemDoZapp) =>
    i?.status === 'sent' ||
    i?.error_code === 'sent_before' ||
    (i?.status === 'duplicate' && i.error_code === undefined) ||
    (i?.error_code === 'duplicate' && i.duplicate_state === 'sent');
  // `duplicate` sem `duplicate_state: "sent"` (ainda enviando, ou não informado) não dá por entregue.
  const repetido = (i: ItemDoZapp) => i?.error_code === 'duplicate' || i?.error_code === 'in_flight';

  if (resposta.ok && itens.length > 0 && itens.every(enviado)) return { resultado: 'entregue' };
  if (resposta.ok && itens.length > 0 && itens.every((i) => enviado(i) || repetido(i))) return { resultado: 'duplicado' };
  const codigo = itens.find((i) => !enviado(i))?.error_code;
  // Só o código curto da porta; nunca o destinatário nem o corpo.
  if (typeof codigo === 'string' && /^[a-z0-9_]{1,60}$/.test(codigo)) return { resultado: 'falhou', erro: `zapp_${codigo}` };
  return { resultado: 'falhou', erro: resposta.ok ? 'zapp_resposta_inesperada' : `zapp_${resposta.status}` };
}

export async function enviarAviso(req: Request, deps: Dependencias): Promise<Response> {
  if (req.method !== 'POST') return respostaDeErro('metodo_nao_permitido', 405);
  const chave = deps.chaveDaRotina ?? '';
  const recebida = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (chave === '' || !mesmoTexto(recebida, chave)) return respostaDeErro('nao_autorizado', 401);

  // Corpo ausente ou vazio é a chamada normal da rotina do banco. Corpo presente
  // passa pelo contrato: `limite` fora de 1..50, ou de outro tipo, é recusa — antes
  // virava o padrão 20 em silêncio, e quem pedia 500 nunca soube que pediu errado.
  const cru = await req.text();
  let corpo: Record<string, unknown> = {};
  if (cru.trim() !== '') {
    try {
      const lido: unknown = JSON.parse(cru);
      if (!lido || typeof lido !== 'object' || Array.isArray(lido)) throw new Error('objeto');
      corpo = lido as Record<string, unknown>;
    } catch {
      return respostaDeErro('json_invalido', 422, [{ campo: 'corpo', motivo: 'formato_invalido' }]);
    }
  }

  const versao = versaoPedida({
    cabecalho: req.headers.get(CABECALHO_VERSAO),
    corpo,
    agoraMs: deps.agoraMs?.() ?? Date.now(),
  });
  if (!versao.ok) {
    return respostaDeErro(
      versao.codigo,
      versao.codigo === 'contrato_versao_encerrada' ? 410 : 400,
      [{ campo: versao.campo, motivo: 'fora_do_enum' }],
    );
  }
  const cabecalhos = cabecalhosDaVersao(versao.versao, versao.estado);

  const parametros: Record<string, unknown> = { ...corpo };
  delete parametros.contrato_versao;
  const pedido = conferir(PEDIDO_ENVIAR_AVISO, parametros);
  if (!pedido.ok) return respostaDeErro('pedido_invalido', 422, pedido.campos, cabecalhos);
  const limite = pedido.valor.limite ?? LOTE_PADRAO;

  const avisos = await deps.proximoLote(limite);
  const contagem: Record<Resultado, number> = { entregue: 0, falhou: 0, sem_canal: 0, duplicado: 0 };
  const buscar = deps.buscar ?? fetch;
  const semPorta = !deps.zappUrl || !deps.zappSegredo;

  let semRegistro = 0;

  for (const aviso of avisos) {
    let resultado: Resultado = 'sem_canal';
    let erro: string | undefined;
    // Sem a porta do Zapp, ou fora do WhatsApp, o aviso fica só no painel. Não se inventa canal.
    if (!semPorta && aviso.canal === 'whatsapp') {
      try {
        const texto = textoDoAviso(aviso);
        if (texto === null) {
          resultado = 'falhou';
          erro = 'sem_texto_do_modelo';
        } else {
          const resposta = await buscar(deps.zappUrl as string, {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-cron-secret': deps.zappSegredo as string },
            body: JSON.stringify(pedidoParaOZapp(aviso, texto)),
            signal: AbortSignal.timeout(deps.prazoDoZappMs ?? PRAZO_DO_ZAPP_MS),
          });
          ({ resultado, erro } = await lerRespostaDoZapp(resposta));
        }
      } catch (falha) {
        deps.logErro?.('enviar-aviso', 'falha_de_rede');
        resultado = 'falhou';
        erro = falha instanceof Error ? 'falha_de_rede' : 'falha_desconhecida';
      }
    }
    if (!(await registrarDesfecho(deps, aviso.entrega_id, resultado, erro))) semRegistro++;
    contagem[resultado]++;
  }
  const { duplicado, ...resumo } = contagem;
  return respostaOk(
    { avisos: avisos.length, ...resumo, ...(duplicado > 0 && { duplicado }), ...(semRegistro > 0 && { sem_registro: semRegistro }) },
    200,
    cabecalhos,
  );
}

/** Liga o handler às duas portas de `api` pelo PostgREST, com a chave de serviço. */
export function portasPeloRest(opts: {
  url: string;
  chaveDeServico: string;
  buscar?: typeof fetch;
  /** Recebe só códigos curtos; nunca o corpo nem a chave. */
  logErro?: (...args: unknown[]) => void;
}) {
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
    // A linha que vem do banco passa pelo contrato antes de virar aviso: sem isso,
    // uma coluna renomeada no SQL só aparecia depois, como desfecho `falhou` com o
    // motivo errado (`falha_de_rede` para um defeito de formato).
    proximoLote: async (limite: number): Promise<Aviso[]> => {
      const lote = await chamar('proximo_lote_de_avisos', { p_limite: limite });
      const conferido = conferir(RESPOSTA_PROXIMO_LOTE, lote);
      if (!conferido.ok) {
        opts.logErro?.('enviar-aviso', 'resposta_inesperada', conferido.campos.map((c) => `${c.campo}:${c.motivo}`).join(' '));
        throw new Error('resposta_inesperada');
      }
      return conferido.valor as Aviso[];
    },
    registrar: async (entregaId: number, resultado: Resultado, erro?: string): Promise<void> => {
      await chamar('registrar_envio_de_aviso', { p_entrega: entregaId, p_resultado: resultado, p_erro: erro ?? null });
    },
  };
}
