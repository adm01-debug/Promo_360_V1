// Textos das telas de detalhe (ficha do colaborador e linha do pedido).
export const TITULO_DA_FICHA = 'Ficha do colaborador'
export const NOTA_DA_FICHA = 'Cada abertura desta ficha fica registrada no histórico.'
export const ABRIR_A_FICHA = 'Abrir a ficha do colaborador'

/** Os blocos que vêm do banco, na ordem da ficha. */
export const BLOCOS_DA_FICHA: Readonly<Record<string, { titulo: string; nota: string }>> = {
  custo: { titulo: 'Custo', nota: 'Salário e custo total da pessoa. Só quem o dono liberou.' },
  presenca: { titulo: 'Presença', nota: 'Férias, faltas, atrasos e afastamentos.' },
  advertencias: { titulo: 'Advertências e treinamentos', nota: 'Advertências só para quem o dono liberou.' },
  comunicacao: { titulo: 'Comunicação', nota: 'Ligações, WhatsApp e e-mails da pessoa.' },
  entrega: { titulo: 'Entrega', nota: 'O que a pessoa entregou. Margem só para o dono e o Coordenador Comercial.' },
  tarefas: { titulo: 'Tarefas', nota: 'Concluídas, no prazo, abertas, atrasadas e retrabalho.' },
}

export const TITULO_DOS_RESUMOS = 'Resumos por IA'
export const NOTA_DOS_RESUMOS = 'Resumo do dia e parágrafo do mês, só com fatos.'
export const RESUMOS_AGUARDANDO = 'Os resumos por IA ainda não foram ligados.'
export const bloqueadoPelaChave = (chave: string) => `Este bloco só abre para o dono, com a chave jurídica "${chave}" ligada na Administração.`
export const CHAVE_DA_COMPARACAO = 'Comparação entre pessoas'
export const CHAVE_DA_LINHA_DO_DIA = 'Linha do dia individual'
export const TITULO_BLOQUEADO = 'desligado'

export const TITULO_DO_PEDIDO = 'Linha do pedido'
export const NOTA_DO_PEDIDO = 'Quanto tempo o pedido passou em cada etapa, e quanto disso foi espera. Mostra o processo, não as pessoas.'
export const ABRIR_O_PEDIDO = 'Ver a linha do pedido'
export const SEM_ETAPAS = 'Nenhum sistema mandou ainda o tempo deste pedido por etapa.'
export const FALTA_A_FUNCAO = 'Esta leitura ainda não foi publicada no banco.'
export const VOLTAR = 'Voltar'
