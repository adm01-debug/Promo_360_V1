/**
 * Esquemas Zod das portas HTTP do Promo 360: o que ENTRA em cada edge e o que o
 * banco pode DEVOLVER para elas.
 *
 * Por que existe: duas das três portas liam a resposta do PostgREST com um molde
 * só de tipo — `(await resposta.json()) as DadosDoResumo` e `lote as Aviso[]` —
 * que o TypeScript apaga na compilação. Mudança de coluna no SQL, portanto,
 * não virava recusa: virava `TypeError` dentro do `montarResumo` (texto.ts lê
 * `dados.dia.split` e `dados.numeros.filter` sem defesa), ou desfecho `falhou`
 * com o motivo errado (`falha_de_rede` para um aviso de formato). Aqui a resposta
 * do banco passa a ser conferida de verdade, e o que não cumpre o contrato vira
 * um código curto, não um estouro.
 *
 * As três portas não falam o mesmo dialeto por acaso: `receber-aviso` recebe o
 * envelope assinado do kit de eventos (contrato de fora), enquanto `enviar-aviso`
 * e `resumo-diario` recebem um pedido simples da própria rotina do banco.
 *
 * Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
import { z } from 'zod';
import type { CampoComProblema } from './erro.ts';

// -----------------------------------------------------------------------------
// Pedaços comuns
// -----------------------------------------------------------------------------
/** Mesmas regras de `receber-aviso/handler.ts` (UUID, TIPO, INSTANTE_COM_FUSO). */
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const TIPO_DE_EVENTO = /^[a-z0-9_]+(\.[a-z0-9_]+)+$/;
export const INSTANTE_COM_FUSO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
/** Versão de contrato no corpo: inteiro positivo, ou o texto `2` / `2.1` do dialeto antigo. */
export const VERSAO_EM_TEXTO = /^\d{1,3}(\.\d{1,3})?$/;

const instante = z
  .string()
  .regex(INSTANTE_COM_FUSO)
  .refine((v) => !Number.isNaN(Date.parse(v)), { message: 'instante_inexistente' });

const objetoLivre = z.record(z.unknown());

// -----------------------------------------------------------------------------
// receber-aviso: envelope do kit de eventos
// -----------------------------------------------------------------------------
/**
 * Envelope versão 1 — o que a porta aceita hoje. Campo a mais é aceito de
 * propósito (`origem`, `assinado_em`, o que a fonte quiser): o Promo 360 só lê
 * indicadores e não é dono do formato das fontes. Quem decide se o TIPO pode
 * entrar é `api.registrar_evento`, no SQL.
 */
export const ENVELOPE_V1 = z.object({
  evento_id: z.string().regex(UUID),
  tipo: z.string().max(60).regex(TIPO_DE_EVENTO),
  versao: z.union([z.number().int().positive(), z.string().regex(VERSAO_EM_TEXTO)]),
  ocorrido_em: instante,
  correlacao_id: z.string().optional(),
  ids: objetoLivre.optional(),
  dados: objetoLivre.optional(),
}).passthrough();

/**
 * Envelope versão 2 — o que o kit cobra a mais (E014): correlação em UUID,
 * `versao` numérica (não o texto do dialeto antigo) e ao menos um id de negócio
 * além da correlação. Mesmas regras de `_shared/promo-tarefas/envelope.ts:139`,
 * escritas aqui como esquema para a resposta poder apontar o campo.
 */
export const ENVELOPE_V2 = ENVELOPE_V1.extend({
  versao: z.number().int().positive(),
  ids: objetoLivre,
}).superRefine((corpo, ctx) => {
  const ids = (corpo.ids ?? {}) as Record<string, unknown>;
  const correlacao = corpo.correlacao_id ?? (typeof ids.correlacao_id === 'string' ? ids.correlacao_id : undefined);
  if (typeof correlacao !== 'string' || !UUID.test(correlacao)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['correlacao_id'], message: 'correlacao_ausente' });
  }
  const deNegocio = Object.keys(ids).filter((nome) => nome !== 'correlacao_id');
  if (deNegocio.length === 0) {
    ctx.addIssue({ code: z.ZodIssueCode.too_small, type: 'array', minimum: 1, inclusive: true, path: ['ids'] });
  }
});

/**
 * Código curto da recusa a partir do primeiro campo reprovado, na MESMA ordem em
 * que `lerAviso` recusava antes — `evento_id`, `tipo`, `versao`, `ocorrido_em`,
 * resto. Mantém a palavra que as fontes já leem hoje (`versao_ausente` vale tanto
 * para versão faltando quanto para versão de tipo errado) e ganha a lista de campos.
 */
export const ORDEM_DA_RECUSA: readonly { campo: string; codigo: string }[] = [
  { campo: 'evento_id', codigo: 'evento_id_invalido' },
  { campo: 'tipo', codigo: 'tipo_invalido' },
  { campo: 'versao', codigo: 'versao_ausente' },
  { campo: 'ocorrido_em', codigo: 'ocorrido_em_invalido' },
  { campo: 'correlacao_id', codigo: 'correlacao_ausente' },
];

export function codigoDaRecusaDoEnvelope(campos: CampoComProblema[]): string {
  for (const { campo, codigo } of ORDEM_DA_RECUSA) {
    if (campos.some((c) => c.campo === campo || c.campo.startsWith(`${campo}.`) || c.campo.startsWith(`${campo}[`))) {
      return codigo;
    }
  }
  // `ids` vazio é a cobrança do v2 (`ids_ausentes`); `ids` que não é objeto é
  // envelope quebrado, a mesma palavra de `dados` fora de objeto.
  if (campos.some((c) => c.campo === 'ids' && c.motivo === 'vazio')) return 'ids_ausentes';
  return 'envelope_invalido';
}

// -----------------------------------------------------------------------------
// enviar-aviso e resumo-diario: pedido da rotina do banco
// -----------------------------------------------------------------------------
/** Teto de lote da porta: a rotina pede quanto quiser, a porta entrega no máximo 50. */
export const LOTE_MAXIMO = 50;
export const LOTE_PADRAO = 20;

/**
 * Corpo de `enviar-aviso`. Corpo ausente ou `{}` vale (a rotina do banco chama sem
 * corpo); `limite` fora de inteiro 1..50 é recusa, não um 20 silencioso.
 */
export const PEDIDO_ENVIAR_AVISO = z
  .object({ limite: z.number().int().min(1).max(LOTE_MAXIMO).optional() })
  .strict();

/** Corpo de `resumo-diario`: a porta não recebe parâmetro nenhum. */
export const PEDIDO_RESUMO_DIARIO = z.object({}).strict();

// -----------------------------------------------------------------------------
// Respostas do banco (PostgREST) — o que as portas podem receber de volta
// -----------------------------------------------------------------------------
/** `api.registrar_evento` (migração 20261223201000, comentário da função). */
export const RESPOSTA_REGISTRAR_EVENTO = z.enum([
  'novo',
  'repetido',
  'tipo_nao_aceito',
  'dado_proibido',
  'assinatura_recusada',
]);

const NUMERO_DO_RESUMO = z.object({
  rotulo: z.string(),
  codigo: z.string().nullable(),
  valor: z.number().nullable(),
  unidade: z.string().nullable(),
  estado: z.string(),
});

/** `api.dados_do_resumo()` — o molde que `resumo-diario/texto.ts` lê sem defesa. */
export const RESPOSTA_DADOS_DO_RESUMO = z.object({
  dia: z.string(),
  dia_da_semana: z.number().int(),
  numeros: z.array(NUMERO_DO_RESUMO),
  entregas_paradas: NUMERO_DO_RESUMO,
  entregue_sem_faturamento: NUMERO_DO_RESUMO,
  contas_da_semana: NUMERO_DO_RESUMO.nullable().optional(),
  alertas: z.array(z.object({ regra: z.string(), nome: z.string(), quantidade: z.number() })),
  atencao: z.array(z.object({ titulo: z.string(), quantidade: z.number(), gravidade: z.string() })),
  mais_atencao: z.number(),
  semaforo: z.array(z.object({ painel: z.number(), cor: z.string(), motivo: z.string() })),
  corte_dos_dados: z.string(),
  link: z.string(),
}).passthrough();

/** `api.proximo_lote_de_avisos(p_limite)` — o molde que `enviar-aviso` lê sem defesa. */
export const AVISO_DA_FILA = z.object({
  entrega_id: z.number().int(),
  tipo: z.enum(['alerta', 'resumo', 'lista_presenca', 'vigia']),
  canal: z.enum(['whatsapp', 'email']),
  dp_colaborador_id: z.string(),
  modelo: z.string(),
  variaveis: z.record(z.string()),
  modelo_texto: z.string().nullable(),
  carga: objetoLivre.nullable(),
}).passthrough();

export const RESPOSTA_PROXIMO_LOTE = z.array(AVISO_DA_FILA);
