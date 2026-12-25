// A administração fala com o banco por aqui: leituras `api.administracao_*` e gravações `api.admin_*`.
// Toda gravação leva o motivo; quem confere a permissão e grava o histórico é o banco.
import { useCallback } from 'react'
import { supabase } from './cliente'
import type { Database } from './banco.tipos'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type Leitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO } from './useIndicadores'

type Funcoes = Database['api']['Functions']
type LinhaDe<F extends keyof Funcoes> = Funcoes[F]['Returns'] extends (infer L)[] ? L : never
/** O gerador de tipos não sabe o que pode vir nulo; aqui fica escrito. */
type ComNulos<L, K extends keyof L> = Omit<L, K> & { [P in K]: L[P] | null }

type Mudanca = 'valor_anterior' | 'mudou_quem' | 'mudou_quando' | 'mudou_motivo'
type DaRegra = 'tolerancia_saida_curta_min' | 'alerta_apos_min' | 'vigente_ate'

export interface LimiteDaRegra {
  nome: string
  valor: number | null
  unidade: string | null
  fonte: string
  estado: string
  anterior: number | null
  quem: string | null
  quando: string | null
  motivo: string | null
}

export interface LinhasDaAdministracao {
  administracao_parametros: ComNulos<LinhaDe<'administracao_parametros'>, Mudanca | 'valor' | 'unidade'>
  administracao_metas: ComNulos<LinhaDe<'administracao_metas'>, Mudanca | 'valor' | 'unidade' | 'origem'>
  administracao_alertas: Omit<
    ComNulos<LinhaDe<'administracao_alertas'>, 'silencio_inicio' | 'silencio_fim_maximo' | 'disparos' | 'confirmados' | 'com_desfecho'>,
    'limites'
  > & { limites: LimiteDaRegra[] }
  administracao_destinatarios: ComNulos<
    LinhaDe<'administracao_destinatarios'>,
    'regra_codigo' | 'regra_nome' | 'grupo' | 'pessoa_id' | 'pessoa_nome' | 'papel' | 'escalona_apos_min'
  >
  administracao_papeis: ComNulos<LinhaDe<'administracao_papeis'>, 'setor_id' | 'setor_nome' | 'pessoa_nome'>
  administracao_grupos_de_aviso: LinhaDe<'administracao_grupos_de_aviso'>
  administracao_regras_posto: ComNulos<
    LinhaDe<'administracao_regras_posto'>,
    DaRegra | 'cargo_id' | 'cargo_nome' | 'setor_id' | 'setor_nome' | 'efetivo_minimo'
  >
  administracao_excecoes: ComNulos<
    LinhaDe<'administracao_excecoes'>,
    DaRegra | 'sinais_em_posto' | 'pausas_previstas' | 'zonas_validas' | 'quem_ve' | 'detalhe_onde_esteve'
  >
  administracao_opcoes: ComNulos<LinhaDe<'administracao_opcoes'>, 'escala'>
  administracao_chaves: ComNulos<
    LinhaDe<'administracao_chaves'>,
    'parecer_referencia' | 'parecer_data' | 'parecer_autor' | 'termo_ciencia_referencia' | 'termo_ciencia_data' | 'ligada_em' | 'assinaram'
  >
  administracao_historico: ComNulos<
    LinhaDe<'administracao_historico'>,
    'registro' | 'registro_nome' | 'valor_anterior' | 'valor_novo' | 'autor_nome' | 'autor_perfil' | 'motivo'
  >
  administracao_acessos: ComNulos<LinhaDe<'administracao_acessos'>, 'usuario_nome' | 'usuario_perfil' | 'painel' | 'alvo_nome' | 'nivel_aal'>
  admin_usuarios: ComNulos<LinhaDe<'admin_usuarios'>, 'pessoa_id' | 'nome_exibicao' | 'motivo_inativo'>
  admin_pedidos_recuperacao: ComNulos<LinhaDe<'admin_pedidos_recuperacao'>, 'nome_exibicao' | 'atendido_por' | 'atendido_em'>
}

export type LeituraDaAdministracao = keyof LinhasDaAdministracao
type ArgumentosDe<F extends keyof Funcoes> = Funcoes[F]['Args']

/** `null` = o banco ainda não tem esta função (migration por aplicar). */
export async function lerAdministracao<F extends LeituraDaAdministracao>(
  funcao: F,
  argumentos: ArgumentosDe<F>,
): Promise<LinhasDaAdministracao[F][] | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc(funcao, argumentos as never)
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('leitura da administração', error.code)
  return data as unknown as LinhasDaAdministracao[F][]
}

export type LeituraAberta<L> = Omit<Leitura<L[] | null>, 'dados'> & { dados: L[]; recarregar: () => void }

export function useAdmin<F extends LeituraDaAdministracao>(funcao: F, argumentos: ArgumentosDe<F>, podeVer = true): LeituraAberta<LinhasDaAdministracao[F]> {
  const chave = `${funcao}:${JSON.stringify(argumentos)}`
  // Os argumentos nascem a cada desenho; quem manda é a chave.
  const ler = useCallback(() => {
    const texto = chave.slice(funcao.length + 1)
    return lerAdministracao(funcao, JSON.parse(texto) as ArgumentosDe<F>)
  }, [chave, funcao])
  const leitura = useLeitura<LinhasDaAdministracao[F][] | null>({
    podeVer,
    chave,
    vazio: null,
    ler,
    classificar: (dados) => (dados === null ? 'aguardando_implantacao' : dados.length ? 'pronto' : 'sem_dado'),
  })
  return { ...leitura, dados: leitura.dados ?? [] }
}

export type GravacaoDaAdministracao =
  | Exclude<Extract<keyof Funcoes, `admin_${string}`>, LeituraDaAdministracao | 'admin_historico' | 'admin_registro_acesso'>
  | 'administracao_definir_meta_okr'
  | 'administracao_definir_papel'
  | 'decidir_silencio'

/** Diz à pessoa por que não gravou. As recusas escritas no banco já vêm em português. */
export function textoDaRecusa(erro: { code?: string; message?: string }): string {
  const texto = erro.message ?? ''
  if (erro.code === AUSENTE_NO_BANCO) return 'Esta gravação ainda não foi publicada no banco. Nada foi mudado.'
  if (erro.code === '23514' && texto.includes('zonas_validas')) return 'Banheiro e vestiário nunca são zona de trabalho. Nada foi gravado.'
  if (erro.code === '23514') return 'Algum campo está fora do que é permitido. Nada foi gravado.'
  if (erro.code === '23505') return 'Já existe um cadastro igual a este. Nada foi gravado.'
  if (erro.code === '42501' && /permission denied|row-level/i.test(texto)) return 'Você não tem permissão para esta mudança. Nada foi gravado.'
  if (['42501', '22023', '22004', 'P0002'].includes(erro.code ?? '') && texto) return `Não gravado: ${texto}.`
  return 'Não foi possível gravar agora. Confira a internet e tente de novo.'
}

/** Grava e devolve; na recusa, lança um erro com o texto para a tela. */
export async function gravarAdministracao<F extends GravacaoDaAdministracao>(funcao: F, argumentos: AceitaNulo<ArgumentosDe<F>>): Promise<void> {
  if (!supabase) throw new Error('Ambiente não configurado. Nada foi gravado.')
  const { error } = await supabase.rpc(funcao, argumentos as never)
  if (error) throw new Error(textoDaRecusa(error))
}
type AceitaNulo<A> = { [K in keyof A]: A[K] | null }

/** Pede de novo o código do autenticador: ligar uma chave jurídica exige a segunda etapa na hora. */
export async function confirmarSegundaEtapa(codigo: string): Promise<void> {
  if (!supabase) throw new Error('Ambiente não configurado. Nada foi gravado.')
  const { data, error } = await supabase.auth.mfa.listFactors()
  const fator = data?.totp[0]
  if (error || !fator) throw new Error('Não foi possível conferir o autenticador agora. Nada foi gravado.')
  const conferido = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: codigo.trim() })
  if (conferido.error) throw new Error('Código do autenticador incorreto ou vencido. Nada foi gravado.')
}
