// Textos dos estados sem número. Único lugar onde "sem dado" é escrito; as telas importam daqui.
import type { CorDoSemaforo, EstadoDoDado } from './estado'

/** O que todo formatador e todo componente mostra quando não há valor. Nunca zero, nunca traço. */
export const SEM_DADO = 'sem dado'

export const TEXTO_DO_SEMAFORO: Record<CorDoSemaforo, string> = {
  verde: 'ok',
  amarelo: 'atenção',
  vermelho: 'crítico',
  cinza: SEM_DADO,
}

export const FONTE_NAO_LIGADA = 'fonte: aguardando implantação'
/** "virá de Fast": o sistema previsto para um número que ainda não tem fonte ligada. */
export const VIRA_DE = 'virá de'
export const SEM_HORA = 'sem hora de atualização'
/** Marca de todo cartão e bloco preenchido pelo modo de exemplo. */
export const MARCA_DE_EXEMPLO = 'exemplo'
export const LUGAR_RESERVADO = 'o desenho aparece quando a fonte for ligada'
export const DESATUALIZADO = 'desatualizado'

/** As cinco variantes do `EstadoVazio` (seção 3.5 da espinha). "Carregando" é o `Esqueleto`. */
export type TipoDeVazio = 'sem-dado' | 'aguardando-implantacao' | 'historico-em-formacao' | 'sem-permissao' | 'erro'

export const TIPOS_DE_VAZIO: readonly TipoDeVazio[] = [
  'sem-dado',
  'aguardando-implantacao',
  'historico-em-formacao',
  'sem-permissao',
  'erro',
]

export const TITULO_DO_VAZIO: Record<TipoDeVazio, string> = {
  'sem-dado': SEM_DADO,
  'aguardando-implantacao': 'aguardando implantação',
  'historico-em-formacao': 'histórico em formação',
  'sem-permissao': 'você não tem acesso a este conteúdo',
  erro: 'não foi possível carregar',
}

export const DETALHE_DO_VAZIO: Record<TipoDeVazio, string | null> = {
  'sem-dado': null,
  'aguardando-implantacao': 'o sistema de origem ainda não entrega este número',
  'historico-em-formacao': null,
  'sem-permissao': null,
  erro: 'Tente de novo em instantes.',
}

/** "conta a partir de 02/01/2027" — a data vem do banco; sem ela, o texto não inventa uma. */
export const contaAPartirDe = (data: string) => `conta a partir de ${data}`

export const TENTAR_DE_NOVO = 'Tentar de novo'
export const CARREGANDO = 'carregando'

/** Converte o estado do dado no tipo de vazio; `ok` não tem vazio. */
export function vazioDoEstado(estado: EstadoDoDado): TipoDeVazio | 'carregando' | null {
  return estado === 'ok' ? null : estado
}

/** Meta ainda em branco: o dono preenche na administração (metas em branco nos 3 primeiros meses). */
export const SUA_META = 'meta a definir'
export const VALOR_A_INFORMAR = 'valor a informar'

/** Selo de maturidade da previsão (Q36). */
export type SeloDePrevisao = 'baseada-em-fatos' | 'estimativa-simples' | 'modelo-testado'

export const TEXTO_DO_SELO: Record<SeloDePrevisao, string> = {
  'baseada-em-fatos': 'Baseada em fatos',
  'estimativa-simples': 'Estimativa simples',
  'modelo-testado': 'Modelo testado',
}

export const ACERTO_NAO_MEDIDO = 'acerto ainda não medido'
export const PREVISAO_SEM_FAIXA = 'previsão sem faixa não é exibida'

export const NADA_PEDE_ATENCAO = 'nada pede a sua atenção agora'
export const TITULO_DA_ATENCAO = 'Precisa da sua atenção'
/** Teto da lista de atenção (seção 2 das melhorias): no máximo 7, um por causa. */
export const MAXIMO_DE_ATENCAO = 7

/** Estado da margem (melhorias 3.3): só o custo fechado é margem de verdade. */
export type EstadoDaMargem = 'prevista' | 'provisoria' | 'fechada'

export const TEXTO_DA_MARGEM: Record<EstadoDaMargem, string> = {
  prevista: 'margem prevista',
  provisoria: 'margem provisória',
  fechada: 'margem fechada',
}

export const GARGALO = 'gargalo'

/** Os quatro estados de `cruzamento.trecho_dia`. O componente descreve o sinal; não rotula conduta. */
export type EstadoDoTrecho = 'ativo' | 'parado' | 'fora_previsto' | 'sem_dado'

export const ESTADOS_DO_TRECHO: readonly EstadoDoTrecho[] = ['ativo', 'parado', 'fora_previsto', 'sem_dado']

export const TEXTO_DO_TRECHO: Record<EstadoDoTrecho, string> = {
  ativo: 'ativo',
  parado: 'parado',
  fora_previsto: 'fora do previsto',
  sem_dado: SEM_DADO,
}

export const ESCALA_NAO_CADASTRADA = 'escala não cadastrada'
export const TRILHA_INDISPONIVEL = 'indisponível'

/** Comparação entre pessoas (Q41, melhorias 8.4). */
export const GRUPO_MINIMO = 5
export const AMOSTRA_MINIMA = 20
export const GRUPO_PEQUENO = 'grupo pequeno: sem posição'
export const VISAO_INDIVIDUAL = 'visão individual: não exibir em tela coletiva'
export const MAXIMO_LADO_A_LADO = 4

export const TODAS_AS_EMPRESAS_ROTULO = 'Todas as empresas'
/** Enquanto `nucleo.empresa_emissora` não existir, só o consolidado. Nenhum nome é inventado. */
export const EMPRESAS_AGUARDANDO = 'empresas emissoras: aguardando implantação'
