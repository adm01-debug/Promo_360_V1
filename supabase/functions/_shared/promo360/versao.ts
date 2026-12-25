/**
 * Versionamento de contrato das portas HTTP (v1/v2) e a janela de descontinuação.
 *
 * Por que existe: `receber-aviso` já aceitava dois dialetos de envelope — o v1
 * (`_shared/promo-tarefas/assinatura.ts` + `eventos.ts`) e o v2 (`envelope.ts`, que
 * cobra correlação e `versao` numérica) — mas quem chamava não tinha como DIZER em
 * qual estava falando, e a porta não tinha como avisar que um deles ia sair. Trocar
 * de versão virava, na prática, combinar por mensagem e torcer.
 *
 * Como a fonte escolhe, nesta ordem:
 *   1. cabeçalho `x-promo360-contrato: v2`
 *   2. campo `contrato_versao` no corpo (`2`, `"2"` ou `"v2"`)
 *   3. nada disso -> VERSAO_PADRAO (hoje v1)
 *
 * Toda resposta devolve `x-promo360-contrato` com a versão que de fato valeu, para
 * a fonte conferir no log dela sem precisar perguntar.
 *
 * Uma versão DEPRECIADA continua funcionando igual — é esse o ponto da janela. A
 * resposta ganha `Deprecation: true` e `Sunset: <data>` (RFC 8594) e nada mais muda.
 * Só depois de `sai_em` a versão passa a responder 410 `contrato_versao_encerrada`.
 *
 * Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
export const VERSOES = ['v1', 'v2'] as const;
export type VersaoDeContrato = (typeof VERSOES)[number];

/** O que a porta assume quando a fonte não diz nada. Hoje é o dialeto que as fontes falam. */
export const VERSAO_PADRAO: VersaoDeContrato = 'v1';

export const CABECALHO_VERSAO = 'x-promo360-contrato';

export interface Descontinuacao {
  /** Dia em que a versão foi marcada para sair (AAAA-MM-DD). */
  desde: string;
  /** Dia em que ela para de ser atendida (AAAA-MM-DD). Até lá, funciona igual. */
  sai_em: string;
}

/**
 * Versões em janela de descontinuação. VAZIO de propósito: nenhuma versão está
 * saindo hoje. Quando o v1 for sair, é aqui que entra a linha — e os testes de
 * `versao.test.ts` já cobram que, dentro da janela, o v1 continua respondendo 200.
 */
export const DESCONTINUADAS: Readonly<Partial<Record<VersaoDeContrato, Descontinuacao>>> = {};

function meiaNoiteUtc(dia: string): number {
  return Date.parse(`${dia}T00:00:00Z`);
}

export type EstadoDaVersao = 'vigente' | 'depreciada' | 'encerrada';

export function estadoDaVersao(
  versao: VersaoDeContrato,
  agoraMs: number,
  catalogo: Readonly<Partial<Record<VersaoDeContrato, Descontinuacao>>> = DESCONTINUADAS,
): EstadoDaVersao {
  const aviso = catalogo[versao];
  if (!aviso) return 'vigente';
  return agoraMs >= meiaNoiteUtc(aviso.sai_em) ? 'encerrada' : 'depreciada';
}

/** `v2`, `2`, `"2"` e `V2` chegam na mesma versão; qualquer outra coisa é null. */
export function normalizarVersao(valor: unknown): VersaoDeContrato | null {
  if (valor === undefined || valor === null || valor === '') return null;
  const texto = String(valor).trim().toLowerCase();
  const comPrefixo = (texto.startsWith('v') ? texto : `v${texto}`) as VersaoDeContrato;
  return (VERSOES as readonly string[]).includes(comPrefixo) ? comPrefixo : null;
}

export type VersaoPedida =
  | { ok: true; versao: VersaoDeContrato; estado: EstadoDaVersao }
  | { ok: false; codigo: 'contrato_versao_invalida' | 'contrato_versao_encerrada'; campo: string; versao: string };

/**
 * A versão que vale para este pedido. `corpo` pode vir undefined (corpo ainda não
 * lido ou ilegível): aí só o cabeçalho conta.
 */
export function versaoPedida(opts: {
  cabecalho?: string | null;
  corpo?: Record<string, unknown> | null;
  agoraMs: number;
  catalogo?: Readonly<Partial<Record<VersaoDeContrato, Descontinuacao>>>;
}): VersaoPedida {
  const doCabecalho = opts.cabecalho ?? null;
  const doCorpo = opts.corpo?.contrato_versao;
  const cru = doCabecalho !== null && doCabecalho !== '' ? doCabecalho : doCorpo;
  const campo = doCabecalho !== null && doCabecalho !== '' ? CABECALHO_VERSAO : 'contrato_versao';

  if (cru === undefined || cru === null || cru === '') {
    // Padrão já encerrado é erro de configuração DESTA porta (quem tira o v1 do ar
    // tem de mover VERSAO_PADRAO junto). Recusar alto é melhor do que seguir
    // atendendo calado numa versão que a porta diz não atender mais — e
    // `versao.test.ts` cobra a invariante para isso não chegar a produção.
    const estado = estadoDaVersao(VERSAO_PADRAO, opts.agoraMs, opts.catalogo);
    if (estado === 'encerrada') {
      return { ok: false, codigo: 'contrato_versao_encerrada', campo: CABECALHO_VERSAO, versao: VERSAO_PADRAO };
    }
    return { ok: true, versao: VERSAO_PADRAO, estado };
  }
  const versao = normalizarVersao(cru);
  if (!versao) return { ok: false, codigo: 'contrato_versao_invalida', campo, versao: String(cru).slice(0, 12) };

  const estado = estadoDaVersao(versao, opts.agoraMs, opts.catalogo);
  if (estado === 'encerrada') return { ok: false, codigo: 'contrato_versao_encerrada', campo, versao };
  return { ok: true, versao, estado };
}

/**
 * Cabeçalhos que acompanham a resposta: sempre a versão que valeu; na janela de
 * descontinuação, também o aviso de que ela vai sair e quando.
 */
export function cabecalhosDaVersao(
  versao: VersaoDeContrato,
  estado: EstadoDaVersao,
  catalogo: Readonly<Partial<Record<VersaoDeContrato, Descontinuacao>>> = DESCONTINUADAS,
): Record<string, string> {
  const cabecalhos: Record<string, string> = { [CABECALHO_VERSAO]: versao };
  const aviso = catalogo[versao];
  if (!aviso || estado === 'vigente') return cabecalhos;
  cabecalhos.deprecation = 'true';
  cabecalhos.sunset = new Date(meiaNoiteUtc(aviso.sai_em)).toUTCString();
  return cabecalhos;
}
