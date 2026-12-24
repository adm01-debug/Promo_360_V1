// O que os hooks do motor (indicadores, entrada, alertas, atenção e semáforo) têm em comum: a
// situação da leitura, a releitura a cada 60 s e a regra de que ausência é estado, nunca zero.
import { useCallback, useEffect, useState } from 'react'
import { supabase } from './cliente'

/**
 * - `carregando`: a primeira leitura ainda não voltou.
 * - `erro`: a leitura falhou (o que já estava na tela continua, com a marca de erro).
 * - `sem_permissao`: a pessoa não vê o painel, ou o banco recusou a leitura (42501).
 * - `sem_dado`: a leitura voltou e não há valor para mostrar.
 * - `aguardando_implantacao`: nenhuma fonte daquele conteúdo está ligada ainda.
 * - `historico_em_formacao`: há leitura, mas ainda sem amostra ou período para comparar.
 * - `pronto`: há o que mostrar.
 */
export type SituacaoDaLeitura =
  | 'carregando'
  | 'erro'
  | 'sem_permissao'
  | 'sem_dado'
  | 'aguardando_implantacao'
  | 'historico_em_formacao'
  | 'pronto'

export interface Leitura<T> {
  situacao: SituacaoDaLeitura
  dados: T
  /** Quando esta leitura chegou à tela. */
  lidoEm: Date | null
}

export const INTERVALO_MS = 60_000

/** Quando a releitura falha e há uma leitura boa na tela: a hora dela. Senão `null`. */
export function ultimaBoaDeQuemFalhou(leitura: Pick<Leitura<unknown>, 'situacao' | 'lidoEm'>): Date | null {
  return leitura.situacao === 'erro' ? leitura.lidoEm : null
}

/** Sem o endereço do banco não há o que ler: a tela mostra o painel, não um erro em cada cartão. */
export const temBanco = supabase !== null

/** Falha de leitura com o motivo: o banco responder 42501 é "sem permissão", não erro. */
export class FalhaDeLeitura extends Error {
  constructor(
    mensagem: string,
    readonly motivo: 'sem-permissao' | 'falha',
  ) {
    super(mensagem)
    this.name = 'FalhaDeLeitura'
  }
}

/** Converte o erro do PostgREST na falha que os hooks entendem. O texto leva só o código. */
export function falhaDoBanco(oQue: string, codigo: string | undefined): FalhaDeLeitura {
  return new FalhaDeLeitura(`${oQue} falhou (${codigo ?? 'sem código'})`, codigo === '42501' ? 'sem-permissao' : 'falha')
}

/** Uma linha de `api.situacao_do_motor()`: nada do negócio, só se o motor já rodou. */
export interface SituacaoDoMotor {
  avaliadoEm: string | null
  recalculadoEm: string | null
  fontesLigadas: number
  regrasLiberadas: number
  regrasEmSilencio: number
}

/** Lê `api.situacao_do_motor()`. Sem a segunda etapa o banco devolve 0 linhas: `null`. */
export async function lerSituacaoDoMotor(): Promise<SituacaoDoMotor | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('situacao_do_motor')
  if (error) throw falhaDoBanco('leitura da situação do motor', error.code)
  const linha = data[0]
  if (!linha) return null
  return {
    avaliadoEm: linha.avaliado_em,
    recalculadoEm: linha.recalculado_em,
    fontesLigadas: linha.fontes_ligadas,
    regrasLiberadas: linha.regras_liberadas,
    regrasEmSilencio: linha.regras_em_silencio,
  }
}

/**
 * Lê, classifica e relê a cada 60 s. `podeVer` falso não consulta nada. `chave` muda quando muda o
 * que se lê (painel, recorte, período): a leitura anterior é descartada e volta a "carregando".
 * Quando uma releitura falha, os dados da anterior ficam e a situação vira `erro`.
 */
export function useLeitura<T>(opcoes: {
  podeVer: boolean
  chave: string
  vazio: T
  ler: () => Promise<T>
  classificar: (dados: T) => SituacaoDaLeitura
  intervaloMs?: number
}): Leitura<T> & { recarregar: () => void } {
  const { podeVer, chave, vazio, ler, classificar, intervaloMs = INTERVALO_MS } = opcoes
  const [estado, setEstado] = useState<Leitura<T> & { chave: string }>({ situacao: 'carregando', dados: vazio, lidoEm: null, chave })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (!podeVer) return
    let descartada = false
    const buscar = () => {
      ler().then(
        (dados) => {
          if (!descartada) setEstado({ situacao: classificar(dados), dados, lidoEm: new Date(), chave })
        },
        (falha: unknown) => {
          if (descartada) return
          if (falha instanceof FalhaDeLeitura && falha.motivo === 'sem-permissao') {
            // O banco recusou: nada do que estava na tela continua.
            setEstado({ situacao: 'sem_permissao', dados: vazio, lidoEm: null, chave })
          } else {
            setEstado((anterior) => (anterior.chave === chave ? { ...anterior, situacao: 'erro' } : { situacao: 'erro', dados: vazio, lidoEm: null, chave }))
          }
        },
      )
    }
    buscar()
    const relogio = setInterval(buscar, intervaloMs)
    return () => {
      descartada = true
      clearInterval(relogio)
    }
    // `vazio` e `classificar` são constantes de cada hook; `ler` é estável enquanto a chave não muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [podeVer, chave, ler, intervaloMs, tentativa])

  const recarregar = useCallback(() => setTentativa((n) => n + 1), [])
  if (!podeVer) return { situacao: 'sem_permissao', dados: vazio, lidoEm: null, recarregar }
  if (estado.chave !== chave) return { situacao: 'carregando', dados: vazio, lidoEm: null, recarregar }
  return { situacao: estado.situacao, dados: estado.dados, lidoEm: estado.lidoEm, recarregar }
}
