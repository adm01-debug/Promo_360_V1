// As duas telas de detalhe: a ficha de um colaborador e a linha de um pedido.
import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type SituacaoDaLeitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO, numerosDe, situacaoDosNumeros, type NumeroDoPainel } from './useIndicadores'

/** Dado de pessoa não fica sendo relido a cada minuto: a cada cinco basta. */
const INTERVALO_DO_DETALHE_MS = 5 * 60_000

export interface CadastroDoColaborador {
  nome: string
  situacao: string
  setor: string | null
  cargo: string | null
  unidade: string | null
  gestor: string | null
  fonte: string
  geradoEm: string
}

export interface FichaDoBanco {
  cadastro: CadastroDoColaborador
  blocos: { bloco: string; numeros: NumeroDoPainel[] }[]
}

type LinhasDoBanco = Parameters<typeof numerosDe>[0]

/** `null`: o banco ainda não tem a função. */
export async function lerFichaDoColaborador(pessoa: string, periodo: string): Promise<FichaDoBanco | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('ficha_colaborador', { p_pessoa: pessoa, p_periodo: { periodo } })
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('ficha do colaborador', error.code)
  const { cadastro, blocos } = data as unknown as {
    cadastro: Omit<CadastroDoColaborador, 'geradoEm'> & { gerado_em: string }
    blocos: { bloco: string; numeros: LinhasDoBanco }[]
  }
  const { gerado_em: geradoEm, ...resto } = cadastro
  return { cadastro: { ...resto, geradoEm }, blocos: blocos.map((b) => ({ bloco: b.bloco, numeros: numerosDe(b.numeros) })) }
}

/** A ficha abre com o cadastro; cada bloco diz o próprio estado. */
const situacaoDaFicha = (ficha: FichaDoBanco | null): SituacaoDaLeitura => (ficha ? 'pronto' : 'aguardando_implantacao')

export function useFichaDoColaborador(pessoa: string, periodo: string, ler: typeof lerFichaDoColaborador = lerFichaDoColaborador) {
  const buscar = useCallback(() => ler(pessoa, periodo), [ler, pessoa, periodo])
  return useLeitura<FichaDoBanco | null>({
    podeVer: true,
    chave: JSON.stringify([pessoa, periodo]),
    vazio: null,
    ler: buscar,
    classificar: situacaoDaFicha,
    intervaloMs: INTERVALO_DO_DETALHE_MS,
  })
}

/** O estado de um bloco da ficha. Bloco sem linha nenhuma é de painel que a pessoa não vê. */
export const situacaoDoBloco = (numeros: readonly NumeroDoPainel[]): SituacaoDaLeitura =>
  numeros.length === 0 ? 'sem_permissao' : situacaoDosNumeros(numeros)

export interface EtapaLida {
  etapa: string
  rotulo: string
  /** Em minutos. Trabalhado e espera ficam `null` enquanto a fonte não manda o início do trabalho. */
  total: number | null
  trabalhado: number | null
  espera: number | null
  voltas: number | null
  fonte: string
  geradoEm: string
  referenciaAbrir: string | null
}

export async function lerLinhaDoPedido(pedido: string): Promise<EtapaLida[] | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('linha_do_pedido', { p_pedido: pedido })
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('linha do pedido', error.code)
  return data.map((l) => ({
    etapa: l.etapa,
    rotulo: l.rotulo,
    total: l.total_min,
    trabalhado: l.trabalhado_min,
    espera: l.espera_min,
    voltas: l.voltas,
    fonte: l.fonte,
    geradoEm: l.gerado_em,
    referenciaAbrir: l.referencia_abrir,
  }))
}

const situacaoDaLinha = (etapas: EtapaLida[] | null): SituacaoDaLeitura =>
  etapas === null ? 'aguardando_implantacao' : etapas.length > 0 ? 'pronto' : 'sem_dado'

export function useLinhaDoPedido(pedido: string, ler: typeof lerLinhaDoPedido = lerLinhaDoPedido) {
  const buscar = useCallback(() => ler(pedido), [ler, pedido])
  return useLeitura<EtapaLida[] | null>({ podeVer: true, chave: pedido, vazio: null, ler: buscar, classificar: situacaoDaLinha, intervaloMs: INTERVALO_DO_DETALHE_MS })
}
