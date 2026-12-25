/**
 * Handler da edge resumo-diario: confere a chave de quem chama, lê `api.dados_do_resumo()` e devolve
 * o texto. Não envia nada. Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 *
 * O que o banco responde passa pelo contrato (`RESPOSTA_DADOS_DO_RESUMO`) antes de virar texto:
 * `montarResumo` lê `dados.dia.split` e `dados.numeros.filter` sem defesa, então coluna que sumiu
 * no SQL estourava um TypeError dentro da edge em vez de recusar com um código curto.
 */
import {
  PEDIDO_RESUMO_DIARIO,
  RESPOSTA_DADOS_DO_RESUMO,
} from '../_shared/promo360/contratos.ts';
import { respostaDeErro, respostaOk } from '../_shared/promo360/erro.ts';
import { conferir } from '../_shared/promo360/validar.ts';
import { cabecalhosDaVersao, versaoPedida, CABECALHO_VERSAO } from '../_shared/promo360/versao.ts';
import { montarResumo } from './texto.ts';

/** Quanto esperar o PostgREST antes de desistir, como `enviar-aviso` faz com o Zapp. */
const PRAZO_DO_BANCO_MS = 10_000;

export type Dependencias = {
  chave: string | undefined | null;
  urlDoRest: string;
  chaveDeServico: string;
  buscar?: typeof fetch;
  /** Prazo da chamada ao banco; padrão 10 s. */
  prazoDoBancoMs?: number;
  agoraMs?: () => number;
  /** Recebe só códigos curtos; nunca o corpo nem a chave. */
  logErro?: (...args: unknown[]) => void;
};

export async function resumoDiario(req: Request, deps: Dependencias): Promise<Response> {
  if (req.method !== 'POST') return respostaDeErro('metodo_nao_permitido', 405);
  const recebida = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!deps.chave || recebida !== deps.chave) return respostaDeErro('nao_autorizado', 401);

  const agora = deps.agoraMs?.() ?? Date.now();
  const texto = await req.text();
  let corpo: Record<string, unknown> = {};
  if (texto.trim() !== '') {
    try {
      const cru: unknown = JSON.parse(texto);
      if (!cru || typeof cru !== 'object' || Array.isArray(cru)) throw new Error('objeto');
      corpo = cru as Record<string, unknown>;
    } catch {
      return respostaDeErro('json_invalido', 422, [{ campo: 'corpo', motivo: 'formato_invalido' }]);
    }
  }

  const versao = versaoPedida({ cabecalho: req.headers.get(CABECALHO_VERSAO), corpo, agoraMs: agora });
  if (!versao.ok) {
    return respostaDeErro(
      versao.codigo,
      versao.codigo === 'contrato_versao_encerrada' ? 410 : 400,
      [{ campo: versao.campo, motivo: 'fora_do_enum' }],
    );
  }
  const cabecalhos = cabecalhosDaVersao(versao.versao, versao.estado);

  // `contrato_versao` é do envelope da porta, não parâmetro do resumo: sai antes da conferência.
  const parametros: Record<string, unknown> = { ...corpo };
  delete parametros.contrato_versao;
  const pedido = conferir(PEDIDO_RESUMO_DIARIO, parametros);
  if (!pedido.ok) return respostaDeErro('pedido_invalido', 422, pedido.campos, cabecalhos);

  // A chamada ao banco fica dentro de try/catch e com prazo próprio: sem isso, REST
  // fora do ar rejeitava a promise do `Deno.serve` e virava um 500 de texto puro, com
  // o stack no log — fora do formato de erro das outras portas. As outras duas edges
  // já protegiam a chamada externa (enviar-aviso/handler.ts, AbortSignal.timeout).
  let resposta: Response;
  try {
    resposta = await (deps.buscar ?? fetch)(`${deps.urlDoRest.replace(/\/$/, '')}/rpc/dados_do_resumo`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-profile': 'api',
        apikey: deps.chaveDeServico,
        authorization: `Bearer ${deps.chaveDeServico}`,
      },
      body: '{}',
      signal: AbortSignal.timeout(deps.prazoDoBancoMs ?? PRAZO_DO_BANCO_MS),
    });
  } catch {
    deps.logErro?.('resumo-diario', 'porta_de_dados_indisponivel', 'falha_de_rede');
    return respostaDeErro('porta_de_dados_indisponivel', 502, [], cabecalhos);
  }
  if (!resposta.ok) {
    deps.logErro?.('resumo-diario', 'porta_de_dados_indisponivel', resposta.status);
    return respostaDeErro('porta_de_dados_indisponivel', 502, [], cabecalhos);
  }

  let cru: unknown;
  try {
    cru = await resposta.json();
  } catch {
    return respostaDeErro('resposta_inesperada', 502, [{ campo: 'corpo', motivo: 'formato_invalido' }], cabecalhos);
  }
  const dados = conferir(RESPOSTA_DADOS_DO_RESUMO, cru);
  if (!dados.ok) {
    deps.logErro?.('resumo-diario', 'resposta_inesperada', dados.campos.map((c) => `${c.campo}:${c.motivo}`).join(' '));
    return respostaDeErro('resposta_inesperada', 502, dados.campos, cabecalhos);
  }

  return respostaOk({ dia: dados.valor.dia, texto: montarResumo(dados.valor) }, 200, cabecalhos);
}
