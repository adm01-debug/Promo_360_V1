import { useCallback, useEffect, useState } from 'react'
import { supabase } from './cliente'

export type EstadoDaFonte = 'aguardando_implantacao' | 'viva_com_movimento' | 'viva_sem_movimento' | 'muda' | 'com_erro'

const ESTADOS: readonly string[] = ['aguardando_implantacao', 'viva_com_movimento', 'viva_sem_movimento', 'muda', 'com_erro']

/** Uma linha de `api.saude_fontes`. */
export interface SaudeDaFonte {
  fonte: string
  nome: string
  estagio: string
  critica: boolean
  estado: EstadoDaFonte
  ultimoSinalDeVida: string | null
  ultimoMovimento: string | null
  ultimaColetaOk: string | null
  /** Hora do dado que o painel tem agora (o `gerado_em` da última coleta que deu certo). */
  ultimoDadoEm: string | null
  falhasSeguidas: number
  idadeDoDadoS: number | null
  idadeMedianaDoDiaS: number | null
  idadePiorDoDiaS: number | null
  desvioDeRelogioS: number | null
  rotinaParada: boolean
  atualizadoEm: string
}

/**
 * - `carregando`: primeira leitura ainda não voltou.
 * - `erro`: a leitura falhou (o que já estava na tela continua, com a marca de erro).
 * - `sem_permissao`: o usuário não vê o painel 13; nada é consultado.
 * - `sem_dado`: a leitura voltou vazia.
 * - `aguardando_implantacao`: há fontes, mas nenhuma está ligada ainda.
 * - `pronto`: há pelo menos uma fonte ligada.
 */
export type SituacaoDaSaude = 'carregando' | 'erro' | 'sem_permissao' | 'sem_dado' | 'aguardando_implantacao' | 'pronto'

export interface EstadoDaSaude {
  situacao: SituacaoDaSaude
  fontes: SaudeDaFonte[]
  /** Quando esta leitura chegou à tela. */
  lidoEm: Date | null
}

const INTERVALO_MS = 60_000
const INICIAL: EstadoDaSaude = { situacao: 'carregando', fontes: [], lidoEm: null }
const SEM_PERMISSAO: EstadoDaSaude = { situacao: 'sem_permissao', fontes: [], lidoEm: null }

/** Lê `api.saude_fontes`. Sem o painel 13 (ou sem a segunda etapa), o banco devolve 0 linhas. */
export async function lerSaudeDasFontes(): Promise<SaudeDaFonte[]> {
  if (!supabase) throw new Error('ambiente não configurado')
  const { data, error } = await supabase.from('saude_fontes').select('*').order('nome')
  if (error) throw new Error(`leitura da saúde das fontes falhou (${error.code})`)
  return data.flatMap((l) =>
    l.fonte && l.nome && l.estado && ESTADOS.includes(l.estado) && l.atualizado_em
      ? [
          {
            fonte: l.fonte,
            nome: l.nome,
            estagio: l.estagio ?? '',
            critica: l.critica ?? false,
            estado: l.estado as EstadoDaFonte,
            ultimoSinalDeVida: l.ultimo_sinal_de_vida,
            ultimoMovimento: l.ultimo_movimento,
            ultimaColetaOk: l.ultima_coleta_ok,
            ultimoDadoEm: l.ultimo_dado_em,
            falhasSeguidas: l.falhas_seguidas ?? 0,
            idadeDoDadoS: l.idade_dado_s,
            idadeMedianaDoDiaS: l.idade_mediana_dia_s,
            idadePiorDoDiaS: l.idade_pior_dia_s,
            desvioDeRelogioS: l.desvio_relogio_s,
            rotinaParada: l.rotina_parada ?? false,
            atualizadoEm: l.atualizado_em,
          },
        ]
      : [],
  )
}

export function situacaoDasFontes(fontes: SaudeDaFonte[]): SituacaoDaSaude {
  if (fontes.length === 0) return 'sem_dado'
  return fontes.every((f) => f.estado === 'aguardando_implantacao') ? 'aguardando_implantacao' : 'pronto'
}

/**
 * O que o `SeloOrigem` mostra para uma fonte: o nome e a hora do dado. Fonte ainda não ligada, ou
 * que não está na leitura, devolve `fonte: null` (o selo escreve que a fonte não está ligada):
 * nunca uma hora inventada.
 */
export function origemDaFonte(fontes: SaudeDaFonte[], codigo: string): { fonte: string | null; atualizadoEm: string | null } {
  const achada = fontes.find((f) => f.fonte === codigo)
  if (!achada || achada.estado === 'aguardando_implantacao') return { fonte: null, atualizadoEm: null }
  return { fonte: achada.nome, atualizadoEm: achada.ultimoDadoEm }
}

/**
 * Hora do dado mais recente entre as fontes ligadas (o `ultimoDadoEm` de cada uma). Fonte aguardando
 * implantação, sem dado ou com hora inválida não conta; sem nenhuma fonte com dado, devolve `null`.
 */
export function ultimaColeta(fontes: readonly SaudeDaFonte[]): string | null {
  let maior: string | null = null
  let maiorEm = -Infinity
  for (const f of fontes) {
    if (f.estado === 'aguardando_implantacao' || !f.ultimoDadoEm) continue
    const ms = Date.parse(f.ultimoDadoEm)
    if (Number.isNaN(ms) || ms <= maiorEm) continue
    maior = f.ultimoDadoEm
    maiorEm = ms
  }
  return maior
}

/**
 * Saúde das fontes, relida a cada 60 s. `podeVer` vem das permissões (painel 13): sem ele, nada é
 * consultado. Quando uma releitura falha, as fontes da leitura anterior ficam e a situação vira `erro`.
 */
export function useSaudeFontes(
  podeVer: boolean,
  ler: () => Promise<SaudeDaFonte[]> = lerSaudeDasFontes,
  intervaloMs: number = INTERVALO_MS,
): EstadoDaSaude & { recarregar: () => void } {
  const [estado, setEstado] = useState<EstadoDaSaude>(INICIAL)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (!podeVer) return
    let descartada = false
    const buscar = () => {
      ler().then(
        (fontes) => {
          if (!descartada) setEstado({ situacao: situacaoDasFontes(fontes), fontes, lidoEm: new Date() })
        },
        () => {
          if (!descartada) setEstado((anterior) => ({ ...anterior, situacao: 'erro' }))
        },
      )
    }
    buscar()
    const relogio = setInterval(buscar, intervaloMs)
    return () => {
      descartada = true
      clearInterval(relogio)
    }
  }, [podeVer, ler, intervaloMs, tentativa])

  const recarregar = useCallback(() => setTentativa((n) => n + 1), [])
  return { ...(podeVer ? estado : SEM_PERMISSAO), recarregar }
}
