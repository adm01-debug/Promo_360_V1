// Textos fixos do molde de painel.
export const MAXIMO_DE_ENTRADA = 5

export const SOBRE_O_PAINEL = 'Sobre este painel: recorte, quem vê e fontes previstas'
export const TITULO_DA_ENTRADA = 'Números de entrada'
export const TITULO_DAS_FAMILIAS = 'Indicadores por pergunta'
export const NOTA_DAS_FAMILIAS = 'Abra uma pergunta para ver os indicadores; clique em um deles para ver a definição.'
export const TITULO_DOS_ALERTAS = 'Alertas previstos'
export const NOTA_DOS_ALERTAS = 'Nenhum alerta está ativo: os avisos só começam quando a fonte de cada um for ligada.'
export const SEM_ALERTA_PREVISTO = 'Nenhum alerta previsto na ficha.'
export const PAINEL_NAO_ENCONTRADO = 'Painel não encontrado.'
export const ITEM_NAO_ENCONTRADO = 'Este indicador não faz parte deste painel.'
export const FICHA_PELO_BANCO =
  'O conteúdo deste painel é entregue pelo banco, só a quem entrou com as duas etapas. Essa ligação ainda não foi publicada.'

export const verTodos = (total: number) => `ver todos os ${total} números`
export const VER_SO_OS_PRIMEIROS = 'mostrar só os cinco primeiros'
export const contagemDeIndicadores = (n: number) => (n === 1 ? '1 indicador' : `${n} indicadores`)
export const naoFoiPossivelAbrir = (nome: string) => `Não foi possível abrir o painel ${nome}`
