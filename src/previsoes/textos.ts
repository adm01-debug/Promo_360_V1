// Textos das previsões: os cartões nos painéis e a página "posso confiar?".
export const ROTA_DA_CONFIANCA = '/previsoes/confianca'

export const TITULO_DAS_PREVISOES = 'Previsões'
export const NOTA_DAS_PREVISOES = 'Calculadas e guardadas no Fator X. Aqui só aparecem; nada é recalculado.'
export const TITULO_DA_CONFIANCA = 'Previsões: posso confiar?'
export const NOTA_DA_CONFIANCA = 'Quanto cada previsão errou até hoje e o que falta para ela melhorar. Quem mede é o Fator X, comparando com o que aconteceu.'
export const SEM_PREVISOES = 'Nenhuma previsão dos painéis que você vê.'
export const LIVRO_NAO_PUBLICADO = 'O livro de previsões ainda não foi publicado no banco.'
export const PIOR_QUE_SIMPLES = 'pior que a conta simples: volta um degrau'
export const ACERTO_POUCO = 'acerto ainda não medido'

export const precisaDe = (dado: string, dono: string) => `Precisa de: ${dado}. Vem de ${dono}, pelo Fator X.`
export const faltamMeses = (n: number) => `${n === 1 ? 'falta 1 mês' : `faltam ${n} meses`} para ligar a estimativa`

const DEGRAU: Readonly<Record<string, string>> = { 'dia-1': 'Só fatos', m3: '3 meses', m6: '6 meses', m12: '12 meses', m24: '24 meses' }
export const degrauEmPalavras = (degrau: string) => DEGRAU[degrau] ?? degrau

const CENARIO: Readonly<Record<string, string>> = { pior: 'pior caso', melhor: 'melhor caso' }

/** "mes" → "mês"; "30d" → "30 dias"; "semana-04" → "semana 4"; com o cenário quando não é o mais provável. */
export function horizonteEmPalavras(horizonte: string, cenario?: string | null): string {
  const dias = /^(\d+)d$/.exec(horizonte)
  const semana = /^semana-0*(\d+)$/.exec(horizonte)
  const texto = dias ? `${dias[1]} dias` : semana ? `semana ${semana[1]}` : horizonte === 'mes' ? 'mês' : horizonte.replaceAll('-', ' ')
  const caso = cenario ? CENARIO[cenario] : undefined
  return caso ? `${texto} · ${caso}` : texto
}

/** Viés em palavras: o lado importa mais que o número. */
export function viesEmPalavras(vies: number, percentual: string): string {
  return vies === 0 ? 'nem a mais, nem a menos' : `prevê ${percentual} a ${vies > 0 ? 'mais' : 'menos'}`
}

/** Previsões de venda que nascem de orçamento aberto, e orçamento não tem empresa (Q65): a divisão é estimada. */
export const PREVISOES_SOBRE_ORCAMENTO: readonly string[] = ['PRV-01', 'PRV-02', 'PRV-03', 'PRV-04', 'PRV-05']
export const MARCA_DA_DIVISAO = 'Por empresa: a parte dos orçamentos abertos é estimativa pelo histórico de cada cliente.'

export const TITULO_DO_CAIXA = 'Caixa nas próximas 13 semanas'
export const TITULO_DOS_CENARIOS = 'Quanto de azar o caixa aguenta'
export const DEFINA_O_MINIMO = 'Defina o caixa mínimo na administração para ver se alguma semana fica abaixo dele.'
export const MINIMO_NAO_LIDO = 'Não deu para ler o caixa mínimo. Nenhuma semana foi marcada.'
export const MINIMO_SO_NO_TOTAL = 'O caixa mínimo vale para todas as empresas juntas; escolha "Todas" para comparar.'
export const MARCA_APERTADA = 'mais apertada'
export const MARCA_ABAIXO = 'abaixo do mínimo'
