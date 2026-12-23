/**
 * receber-aviso: recebe o aviso crítico assinado do kit de eventos (etapa 075).
 *
 * Só três coisas acontecem aqui: conferir a assinatura, ler o envelope e chamar
 * `api.registrar_evento`. O resto (lista de tipos da fonte, deduplicação, dado proibido,
 * modo de assinatura da fonte) é decidido no SQL.
 *
 * A fonte do aviso é a dona do segredo que confere a assinatura, não um campo do corpo:
 * `PROMO_EVENTOS_WEBHOOK_SECRETS` traz uma chave nomeada por produtor, `promo360_hmac_<fonte>`.
 *
 * Este arquivo não usa nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
import {
  CABECALHO_ASSINATURA,
  CABECALHO_TIMESTAMP,
  conferirAssinaturaCompativel,
  type Dialeto,
} from '../_shared/promo-tarefas/assinatura.ts';
import { correlacaoDe, lerChaves } from '../_shared/promo-tarefas/envelope.ts';

export const NOME_DA_VARIAVEL = 'PROMO_EVENTOS_WEBHOOK_SECRETS';
const NOME_DO_SEGREDO = /^promo360_hmac_([a-z0-9]+)(\.[A-Za-z0-9_]+)?$/;
const TAMANHO_MAXIMO = 64 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TIPO = /^[a-z0-9_]+(\.[a-z0-9_]+)+$/;
const INSTANTE_COM_FUSO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

export type Registro = {
  p_evento_id: string;
  p_fonte: string;
  p_tipo: string;
  p_versao: string;
  p_ocorrido_em: string;
  p_correlacao_id: string | null;
  p_corpo: { ids: Record<string, unknown>; dados: Record<string, unknown> };
  p_dialeto: Dialeto;
};

export type Dependencias = {
  /** Valor de PROMO_EVENTOS_WEBHOOK_SECRETS (JSON com uma chave `promo360_hmac_<fonte>` por produtor). */
  segredos: string | undefined | null;
  /** Chama `api.registrar_evento` e devolve o texto que ela respondeu. */
  registrar: (registro: Registro) => Promise<string>;
  agoraMs?: () => number;
  /** Recebe só códigos curtos; nunca o corpo nem o segredo. */
  logErro?: (...args: unknown[]) => void;
};

function json(corpo: unknown, status: number): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

function objeto(valor: unknown): Record<string, unknown> | null {
  return valor && typeof valor === 'object' && !Array.isArray(valor) ? (valor as Record<string, unknown>) : null;
}

/** Segredos por fonte: `promo360_hmac_fast` ou, na rotação, `promo360_hmac_fast.atual` e `.anterior`. */
export function segredosPorFonte(valor: string | undefined | null): Map<string, string[]> {
  const porFonte = new Map<string, string[]>();
  for (const [nome, segredo] of Object.entries(lerChaves(valor))) {
    const fonte = NOME_DO_SEGREDO.exec(nome)?.[1];
    if (fonte) porFonte.set(fonte, [...(porFonte.get(fonte) ?? []), segredo]);
  }
  return porFonte;
}

/** Lê o envelope já conferido. Devolve o registro ou o código da recusa (422). */
export function lerAviso(cru: unknown): Omit<Registro, 'p_fonte' | 'p_dialeto'> | string {
  const corpo = objeto(cru);
  if (!corpo) return 'envelope_invalido';
  const { evento_id, tipo, versao, ocorrido_em } = corpo;
  if (typeof evento_id !== 'string' || !UUID.test(evento_id)) return 'evento_id_invalido';
  if (typeof tipo !== 'string' || tipo.length > 60 || !TIPO.test(tipo)) return 'tipo_invalido';
  if (!((typeof versao === 'number' && Number.isInteger(versao) && versao > 0) || (typeof versao === 'string' && /^\d{1,3}(\.\d{1,3})?$/.test(versao)))) {
    return 'versao_ausente';
  }
  if (typeof ocorrido_em !== 'string' || !INSTANTE_COM_FUSO.test(ocorrido_em) || Number.isNaN(Date.parse(ocorrido_em))) {
    return 'ocorrido_em_invalido';
  }
  const ids = corpo.ids === undefined ? {} : objeto(corpo.ids);
  const dados = corpo.dados === undefined ? {} : objeto(corpo.dados);
  if (!ids || !dados) return 'envelope_invalido';
  const idsTexto: Record<string, string> = {};
  for (const [nome, valor] of Object.entries(ids)) if (typeof valor === 'string') idsTexto[nome] = valor;
  const correlacao = correlacaoDe({
    correlacao_id: typeof corpo.correlacao_id === 'string' ? corpo.correlacao_id : undefined,
    ids: idsTexto,
  });
  return {
    p_evento_id: evento_id.toLowerCase(),
    p_tipo: tipo,
    p_versao: String(versao),
    p_ocorrido_em: ocorrido_em,
    p_correlacao_id: correlacao ? correlacao.slice(0, 100) : null,
    p_corpo: { ids, dados },
  };
}

export async function receberAviso(req: Request, dep: Dependencias): Promise<Response> {
  const log = dep.logErro ?? (() => {});
  if (req.method !== 'POST') return json({ erro: 'metodo_nao_aceito' }, 405);

  const corpoCru = await req.text();
  if (corpoCru.length > TAMANHO_MAXIMO) return json({ erro: 'corpo_grande_demais' }, 413);

  // 1. Assinatura: a fonte é a dona do segredo que confere.
  const assinatura = req.headers.get(CABECALHO_ASSINATURA);
  const timestamp = req.headers.get(CABECALHO_TIMESTAMP);
  let fonte: string | null = null;
  let dialeto: Dialeto = 'kit';
  let motivo = 'sem_segredo';
  for (const [candidata, segredos] of segredosPorFonte(dep.segredos)) {
    // 'transicao' aqui só diz qual dialeto conferiu; quem decide se a fonte pode usar o dialeto
    // sem carimbo de hora é `api.registrar_evento` (modo_assinatura da fonte).
    const r = await conferirAssinaturaCompativel({
      segredos, assinatura, timestamp, corpo: corpoCru, agoraMs: dep.agoraMs?.(), modo: 'transicao',
    });
    if (r.ok) {
      fonte = candidata;
      dialeto = r.dialeto;
      break;
    }
    motivo = r.motivo;
    if (r.motivo !== 'assinatura_invalida') break;
  }
  if (!fonte) {
    log('receber-aviso: assinatura recusada', motivo);
    return json({ erro: 'assinatura_invalida' }, 401);
  }

  // 2. Envelope.
  let cru: unknown;
  try {
    cru = JSON.parse(corpoCru);
  } catch {
    return json({ erro: 'json_invalido' }, 422);
  }
  const aviso = lerAviso(cru);
  if (typeof aviso === 'string') return json({ erro: aviso }, 422);

  // 3. Registro: o SQL decide o resto.
  let resultado: string;
  try {
    resultado = await dep.registrar({ ...aviso, p_fonte: fonte, p_dialeto: dialeto });
  } catch (erro) {
    log('receber-aviso: registro falhou', fonte, erro instanceof Error ? erro.message : 'erro');
    return json({ erro: 'registro_indisponivel' }, 500);
  }
  if (resultado === 'assinatura_recusada') {
    log('receber-aviso: fonte em modo estrito recebeu aviso sem carimbo de hora', fonte);
    return json({ erro: 'assinatura_invalida' }, 401);
  }
  // novo e repetido: recebido. tipo_nao_aceito e dado_proibido: recusado em definitivo e já anotado
  // em ingestao.rejeitado; responder 200 evita que o kit reenvie por 32 minutos o que nunca vai entrar.
  return json({ resultado }, 200);
}

/** Chamada de `api.registrar_evento` pelo PostgREST, com a chave de serviço. */
export function registrarPeloRest(opts: { url: string; chaveDeServico: string; buscar?: typeof fetch }) {
  const buscar = opts.buscar ?? fetch;
  return async (registro: Registro): Promise<string> => {
    const resposta = await buscar(`${opts.url.replace(/\/$/, '')}/rpc/registrar_evento`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-profile': 'api',
        apikey: opts.chaveDeServico,
        authorization: `Bearer ${opts.chaveDeServico}`,
      },
      body: JSON.stringify(registro),
    });
    if (!resposta.ok) throw new Error(`rest_${resposta.status}`);
    const texto: unknown = await resposta.json();
    if (typeof texto !== 'string') throw new Error('resposta_inesperada');
    return texto;
  };
}
