import type { Filtro } from '../dados/useRecorte'

export const FILTROS = 'Filtros'
export const LIMPAR_FILTROS = 'Limpar filtros'
export const TODOS_DO_FILTRO = 'Sem filtro'
export const SEM_FILTRO_NESTE_PAINEL = 'Este painel não tem outros filtros.'
export const LISTA_INCOMPLETA = 'lista longa: pode não mostrar todas as opções'
export const FALHA_NAS_OPCOES = 'não foi possível ler as opções'
export const FALHA_NAS_EMPRESAS = 'não foi possível ler as empresas'
export const NAO_SE_APLICA = 'não se aplica a este painel'
export const O_QUE_NAO_SEGUE =
  'Os filtros valem para os números principais e os indicadores. Alertas, atenção, jornada e fontes mostram o conjunto todo; a cor das áreas segue só a empresa.'
export const EXEMPLO_NAO_MUDA = 'Os dados de exemplo não mudam com os filtros.'
export const EMPRESA_ESCOLHIDA = 'Empresa escolhida'

export const NOME_DO_FILTRO: Record<Filtro, string> = {
  empresa: 'Empresa',
  unidade: 'Unidade',
  setor: 'Departamento',
  pessoa: 'Pessoa',
  cargo: 'Cargo e função',
  turno: 'Turno',
  cliente: 'Cliente',
  ramo: 'Ramo de atividade',
  produto: 'Produto',
  fornecedor: 'Fornecedor',
  pedido: 'Pedido',
  canal: 'Canal',
  tecnica: 'Técnica de gravação',
  maquina: 'Máquina',
  transportadora: 'Transportadora',
  rota: 'Rota ou destino',
  camera: 'Câmera ou zona',
  sistema: 'Sistema',
  etapa: 'Etapa do pedido',
}

/** Por que o campo está desligado: quem precisa enviar para ele ter opções. */
export function motivoSemOpcao(filtro: Filtro, dono: string, painel: number): string {
  if (filtro === 'pessoa') {
    const sentinela = painel === 11 ? ', ou o detalhe por pessoa do Sentinela está desligado' : ''
    return `sem nomes: o ${dono} ainda não enviou, ou o seu acesso não inclui pessoas${sentinela}`
  }
  return `aguardando o ${dono} enviar`
}
