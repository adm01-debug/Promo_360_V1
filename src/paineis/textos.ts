// Textos fixos do molde de painel.
export const MAXIMO_DE_ENTRADA = 5

export const SOBRE_O_PAINEL = 'Sobre este painel: recorte, quem vê e fontes previstas'
export const TITULO_DA_ENTRADA = 'Números de entrada'
export const TITULO_DAS_FAMILIAS = 'Indicadores por pergunta'
export const NOTA_DAS_FAMILIAS = 'Abra uma pergunta para ver os indicadores; clique em um deles para ver a definição.'
export const TITULO_DOS_ALERTAS = 'Alertas previstos'
export const NOTA_DOS_ALERTAS = 'Nenhum alerta está ativo: os alertas só começam quando a fonte de cada um for ligada.'
export const SEM_ALERTA_PREVISTO = 'Nenhum alerta previsto na ficha.'
export const PAINEL_NAO_ENCONTRADO = 'Painel não encontrado.'
export const ITEM_NAO_ENCONTRADO = 'Este indicador não faz parte deste painel.'
export const FICHA_PELO_BANCO =
  'O conteúdo deste painel ainda não foi publicado. Avise o desenvolvedor.'

export const verTodos = (total: number) => `Ver todos os ${total} números`
export const VER_SO_OS_PRIMEIROS = 'Mostrar só os cinco primeiros'
export const contagemDeIndicadores = (n: number) => (n === 1 ? '1 indicador' : `${n} indicadores`)
export const NAO_FOI_POSSIVEL_LER = 'Não foi possível ler este painel agora'

export const TITULO_DO_MES = 'O mês até aqui'
export const TITULO_DAS_AREAS = 'Como está cada área'
export const TITULO_DA_JORNADA = 'Jornada do pedido'
export const ABRIR_O_PAINEL = 'Abrir o painel'
export const TITULO_DA_TENDENCIA = 'Tendência'
export const TITULO_DAS_FONTES = 'Saúde das fontes'
export const TITULO_DOS_ALERTAS_DO_PAINEL = 'Alertas deste painel'
export const NENHUM_ALERTA_ATIVO = 'nenhum está ativo: os alertas começam quando a fonte de cada um for ligada'
export const VER_AS_REGRAS = 'Ver as regras de todos'
export const NENHUMA_FONTE_LIGADA = 'nenhuma fonte ligada'
export const sistemasLigados = (n: number, total: number) => `${n} de ${total} sistemas ligados`
export const ligadasNaLinha = (n: number, total: number) => `${n} de ${total} ligados`
export const FONTE_NAO_LIGADA_NA_LINHA = 'não ligada'
export const FONTE_SEM_SINAL = 'sem sinal'
export const FONTE_COM_ERRO = 'com erro'
export const FONTE_SEM_CONFERENCIA = 'sem conferência'
export const COLETA_PARADA = 'coleta parada'
export const FONTE_SEM_MOVIMENTO = 'sem movimento'
export const FONTE_SEM_DADO = 'sem dado'
export const LENDO_AS_FONTES = 'lendo a situação'
export const SEM_LEITURA_DAS_FONTES = 'situação não lida'
export const FONTES_SO_PARA_SISTEMAS = 'situação de cada uma só para quem vê o painel Sistemas'
export const contagemDeFontes = (n: number) => (n === 1 ? '1 fonte prevista' : `${n} fontes previstas`)
export const contagemDeAlertas = (n: number) => (n === 1 ? '1 alerta previsto' : `${n} alertas previstos`)
export const contagemDeNumeros = (n: number) => (n === 1 ? '1 número de entrada' : `${n} números de entrada`)
export const contagemDePerguntas = (n: number) => (n === 1 ? '1 pergunta' : `${n} perguntas`)
export const maisFontes = (n: number) => `e mais ${n}`
export const JANELAS_DA_TENDENCIA = [
  { id: '30', rotulo: '30 dias', pontos: 30 },
  { id: '90', rotulo: '90 dias', pontos: 45 },
  { id: '12m', rotulo: '12 meses', pontos: 12 },
] as const
export const NOTA_DO_ESTADO = 'Situação da ligação'

export const FALHA_AO_LER = 'Não foi possível ler os números agora.'
export const FALHA_AO_ATUALIZAR = 'Não foi possível atualizar os números. O que está na tela é a última leitura que chegou.'
export const RECORTE_RESTRITO = 'Você não tem acesso a este recorte: os números não são mostrados.'
export const SEM_NUMERO_NO_FILTRO = 'Nenhum número para esta combinação de filtros. O total não é mostrado no lugar.'

export const TITULO_DA_COMPARACAO = 'Comparar pessoas'
export const NOTA_DA_COMPARACAO = 'Escolha de 2 a 4 pessoas. Vale o período e a empresa do topo; os outros filtros não entram.'
export const COMPARAR = 'Comparar'
export const POUCAS_PESSOAS = 'Ainda não há duas pessoas para comparar: o Departamento Pessoal precisa enviar o cadastro.'
export const SEM_DADO_DAS_PESSOAS = 'sem número destas pessoas neste período'
export const AMOSTRA_PEQUENA = 'amostra pequena: sem posição'
export const TITULO_DA_LINHA_DO_DIA = 'Linha do dia'
export const NOTA_DA_LINHA_DO_DIA = 'Escolha a pessoa e o dia. Cada consulta fica registrada.'
export const VER_O_DIA = 'Ver o dia'
export const SEM_NOMES_PARA_O_DIA = 'Ainda não há nomes para escolher: o Departamento Pessoal precisa enviar o cadastro.'
export const termoPendente = (nomes: readonly string[]) => `Termo de ciência pendente: ${nomes.join(', ')}. Sem o termo assinado, o painel não mostra a pessoa.`
export const SEM_TRECHOS = 'nenhuma fonte entregou trechos desse dia'

export const TITULO_DO_HISTORICO = (dias: number) => `Histórico (até ${dias} dias)`
/** Como ler cada ponto, conforme o tipo que a fonte manda. */
export const LEITURA_DA_SERIE: Readonly<Record<string, string>> = {
  agora: 'Um valor por dia.',
  dia: 'Um valor por dia.',
  semana: 'Cada ponto é o acumulado da semana até o dia.',
  mes: 'Cada ponto é o acumulado do mês até o dia.',
}
export const TITULO_DOS_CASOS = 'Um por um'
export const SEGUE_ABERTO = 'segue aberto'
export const contagemDosCasos = (mostrados: number, total: number) => (total > mostrados ? `Os ${mostrados} mais recentes de ${total}` : total === 1 ? '1 caso' : `${total} casos`)
export const TITULO_DA_LISTA = 'Do maior ao menor'
export const contagemDaLista = (mostradas: number, total: number) => (total > mostradas ? `As ${mostradas} maiores de ${total}` : total === 1 ? '1 linha' : `${total} linhas`)
export const TITULO_DOS_OKRS = 'Objetivos do trimestre (OKRs)'
export const NOTA_DOS_OKRS = '“Meta a definir” é meta ainda em branco: sem meta, não há percentual atingido.'
export const SEM_OKR = 'Nenhum objetivo previsto na ficha.'
export const META_DO_OKR = 'Meta'
export const SEM_NUMERO_AINDA = 'sem número para comparar ainda'
export const PERCENTUAL_SO_DO_TOTAL = 'percentual só no total da empresa, neste mês'
export const METAS_NAO_LIDAS = 'Não foi possível ler as metas agora. Os objetivos abaixo estão completos.'
export const atingidoDaMeta = (valor: string, parte: string, dentro: boolean) =>
  `${valor} · ${parte} da meta · ${dentro ? 'dentro' : 'fora'} da meta`

export const TITULO_DO_CANAL = 'Canal de aviso anônimo'
export const NOTA_DO_CANAL = 'O painel mostra quantos avisos chegaram e como terminaram, e nunca mostra quem avisou.'
export const CANAL_SEM_DADO = 'Vem do Departamento Pessoal, dono do canal.'
export const DESFECHOS: Readonly<Record<string, string>> = { em_apuracao: 'em apuração', procedente: 'procedentes', improcedente: 'improcedentes', sem_apuracao: 'sem apuração' }
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
/** `2027-02-01` → `fevereiro de 2027`. */
export const mesPorExtenso = (dia: string) => `${MESES[Number(dia.slice(5, 7)) - 1] ?? dia} de ${dia.slice(0, 4)}`
export const SO_O_MES_CORRENTE = 'Este desenho é do mês corrente; escolha “Este mês” para ver os números.'
export const ETAPAS_COM_OUTRO_NOME = 'Etapas informadas com outro nome:'
export const FATURADO_ACUMULADO = 'Faturado acumulado no mês, dia a dia'
export const HISTORICO_NAO_LIDO = 'Não deu para ler o histórico do faturado.'
export const TITULO_DO_RELOGIO = 'O relógio do orçamento'
export const NOTA_DO_RELOGIO = 'Quanto tempo cada trecho leva, como o Champions informa. Os trechos não são somados.'

// Textos do painel Sistemas (etapa 202).
export const TITULO_DOS_AVISOS = 'Avisos entregues'
export const NOTA_DOS_AVISOS = 'Se o que o painel avisou chegou a alguém. A hora é a da última leitura do vigia, não a do envio.'
export const TITULO_DO_PLANO = 'O plano gratuito'
export const NOTA_DO_PLANO = 'Quanto do plano gratuito já foi usado no mês, em espaço e em chamadas.'
export const TITULO_DAS_APROVACOES = 'Aguardando sua aprovação'
export const NOTA_DAS_APROVACOES = 'O que só entra no painel depois que você libera. Estar aqui não é problema.'
export const RESUMO_DE_HOJE_NAO_SAIU = 'O resumo das 8h não saiu hoje. O último que chegou foi o de'
export const NAO_CHEGOU_A_NINGUEM = 'alerta crítico não chegou a ninguém'
export const TODOS_OS_AVISOS_CHEGARAM = 'Os avisos críticos chegaram a alguém.'
export const NADA_AGUARDANDO = 'Nada esperando a sua liberação agora.'
export const ULTIMO_ENVIO_DO_RESUMO = 'Último envio do resumo diário'
export const SEM_ENVIO_DO_RESUMO = 'Nenhum resumo diário registrado ainda.'
export const PLANO_NAO_MEDIDO = 'O uso do plano gratuito ainda não é medido por este painel.'
