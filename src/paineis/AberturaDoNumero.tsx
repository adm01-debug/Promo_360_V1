// Dentro do detalhe de um número: a linha dele no tempo e a lista do maior ao menor (vendedor, cliente, ramo,
// produto, setor, empresa…). Tudo vem do que o motor guardou; o que não há, a tela não desenha.
import { useCallback, useState } from 'react'
import { useLeitura, type SituacaoDaLeitura } from '../dados/leituraDoMotor'
import { DIAS_DA_SERIE, lerAbertura, lerCasos, lerCortes, lerSerie, type CasoLido, type Corte, type LinhaDaAbertura, type PontoDaSerie } from '../dados/useAbertura'
import { recorteParaOBanco } from '../dados/useIndicadores'
import { PERIODO_DO_MOTOR, type Recorte } from '../dados/useRecorte'
import { EstadoVazio } from '../design/EstadoVazio'
import { dia, dataHora, formatar } from '../design/formato'
import { SeloOrigem } from '../design/SeloOrigem'
import { Tendencia } from '../design/Tendencia'
import { formatoDaUnidade } from './dadosReais'
import { pontosPorDia } from './pontosPorDia'
import { contagemDaLista, contagemDosCasos, LEITURA_DA_SERIE, SEGUE_ABERTO, TITULO_DA_LISTA, TITULO_DO_HISTORICO, TITULO_DOS_CASOS } from './textos'

const pronto = (): SituacaoDaLeitura => 'pronto'
const RELEITURA_MS = 5 * 60_000
const SEM_PONTOS: PontoDaSerie[] = []
const SEM_CORTES: Corte[] = []
const SEM_LINHAS: LinhaDaAbertura[] = []
const SEM_CASOS: CasoLido[] = []

/** Dia sem hora (gravado ao meio-dia) mostra só a data. */
const quandoFoi = (instante: string) => (/T15:00:00(\.0+)?(Z|\+00:00)$/.test(instante) ? dia(instante) : dataHora(instante))

function Casos({ casos }: { casos: readonly CasoLido[] }) {
  return (
    <section className="flex flex-col gap-3" data-casos>
      <h3 className="text-legenda font-medium uppercase tracking-rotulo text-suave">{TITULO_DOS_CASOS}</h3>
      <ul className="divide-y divide-borda border-y border-borda">
        {casos.map((c, i) => {
          const { formato, fator } = formatoDaUnidade(c.unidade)
          const quem = [c.pessoa, c.cliente, c.tipo].filter(Boolean).join(' · ') || quandoFoi(c.quando)
          return (
            <li key={`${c.quando}-${i}`} className="flex items-baseline justify-between gap-4 py-2 text-corpo">
              <span className="min-w-0 break-words">
                {c.referenciaAbrir && /^https:\/\//i.test(c.referenciaAbrir) ? (
                  <a className="underline underline-offset-2" href={c.referenciaAbrir} target="_blank" rel="noopener noreferrer">
                    {quem}
                  </a>
                ) : (
                  quem
                )}
                <span className="block text-legenda text-suave">{[quandoFoi(c.quando), c.aberto ? SEGUE_ABERTO : null].filter(Boolean).join(' · ')}</span>
              </span>
              {c.valor !== null && <span className="numero shrink-0 font-semibold">{formatar(c.valor * fator, formato)}</span>}
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 text-legenda text-suave">
        <span>{contagemDosCasos(casos.length, casos[0]?.total ?? casos.length)}</span>
        <SeloOrigem fonte={casos[0]?.fonte} atualizadoEm={casos.reduce((m, c) => (c.geradoEm > m ? c.geradoEm : m), '')} />
      </div>
    </section>
  )
}

interface Propriedades {
  painel: number
  codigo: string
  nome: string
  unidade: string | null
  recorte: Recorte
  lerHistorico?: typeof lerSerie
  lerDimensoes?: typeof lerCortes
  lerLista?: typeof lerAbertura
  lerOsCasos?: typeof lerCasos
}

export function AberturaDoNumero({ painel, codigo, nome, unidade, recorte, lerHistorico = lerSerie, lerDimensoes = lerCortes, lerLista = lerAbertura, lerOsCasos = lerCasos }: Propriedades) {
  const filtro = JSON.stringify(recorteParaOBanco(recorte))
  const periodo = PERIODO_DO_MOTOR[recorte.periodo] ?? 'este_mes'
  const [escolhido, setEscolhido] = useState<string | null>(null)

  const historico = useCallback(async () => (await lerHistorico(painel, codigo, JSON.parse(filtro) as Record<string, string>)) ?? SEM_PONTOS, [lerHistorico, painel, codigo, filtro])
  const serie = useLeitura({ podeVer: true, chave: `${codigo}|${filtro}`, vazio: SEM_PONTOS, ler: historico, classificar: pronto, intervaloMs: RELEITURA_MS })
  const dimensoes = useCallback(async () => (await lerDimensoes(painel, codigo)) ?? SEM_CORTES, [lerDimensoes, painel, codigo])
  const cortes = useLeitura({ podeVer: true, chave: codigo, vazio: SEM_CORTES, ler: dimensoes, classificar: pronto, intervaloMs: RELEITURA_MS })
  // Com uma pessoa escolhida não há o que comparar.
  const opcoes = recorte.pessoa ? SEM_CORTES : cortes.dados
  const corte = opcoes.find((c) => c.dimensao === escolhido) ?? opcoes[0]
  const linhasDoCorte = useCallback(
    () => (corte ? lerLista(painel, codigo, corte.dimensao, JSON.parse(filtro) as Record<string, string>, periodo) : Promise.resolve(SEM_LINHAS)),
    [lerLista, painel, codigo, corte, filtro, periodo],
  )
  const lista = useLeitura({ podeVer: corte !== undefined, chave: `${codigo}|${corte?.dimensao}|${filtro}|${periodo}`, vazio: SEM_LINHAS, ler: linhasDoCorte, classificar: pronto, intervaloMs: RELEITURA_MS })

  const casosDoNumero = useCallback(
    async () => (await lerOsCasos(painel, codigo, JSON.parse(filtro) as Record<string, string>, periodo)) ?? SEM_CASOS,
    [lerOsCasos, painel, codigo, filtro, periodo],
  )
  const casos = useLeitura({ podeVer: true, chave: `casos|${codigo}|${filtro}|${periodo}`, vazio: SEM_CASOS, ler: casosDoNumero, classificar: pronto, intervaloMs: RELEITURA_MS })

  const { formato, fator } = formatoDaUnidade(unidade ?? lista.dados[0]?.unidade ?? null)
  const total = lista.dados[0]?.total ?? 0
  const maisNova = lista.dados.reduce<LinhaDaAbertura | null>((achada, l) => (!achada || l.geradoEm > achada.geradoEm ? l : achada), null)

  return (
    <>
      {serie.situacao === 'erro' && serie.dados.length === 0 && <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: serie.recarregar }} />}
      {serie.dados.length > 0 && (
        <section className="flex flex-col gap-2" data-historico>
          <h3 className="text-legenda font-medium uppercase tracking-rotulo text-suave">{TITULO_DO_HISTORICO(DIAS_DA_SERIE)}</h3>
          <Tendencia pontos={pontosPorDia(serie.dados, fator)} rotulo={nome} formato={formato} altura={56} grade />
          <p className="text-legenda text-suave">{LEITURA_DA_SERIE[serie.dados[0]?.periodoTipo ?? ''] ?? ''}</p>
        </section>
      )}
      {cortes.situacao === 'erro' && <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: cortes.recarregar }} />}
      {corte && (
        <section className="flex flex-col gap-3" data-lista-do-numero>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-legenda font-medium uppercase tracking-rotulo text-suave">{TITULO_DA_LISTA}</h3>
            <label className="flex items-center gap-2 text-legenda text-suave">
              Por
              <select className="campo min-h-controle-p w-auto" value={corte.dimensao} onChange={(e) => setEscolhido(e.target.value)}>
                {opcoes.map((c) => (
                  <option key={c.dimensao} value={c.dimensao}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {lista.situacao === 'carregando' && <EstadoVazio tipo="carregando" tamanho="cartao" />}
          {(lista.situacao === 'erro' || lista.situacao === 'sem_permissao') && lista.dados.length === 0 && (
            <EstadoVazio
              tipo={lista.situacao === 'erro' ? 'erro' : 'sem-permissao'}
              tamanho="cartao"
              acao={lista.situacao === 'erro' ? { aoAcionar: lista.recarregar } : undefined}
            />
          )}
          {lista.situacao === 'pronto' && lista.dados.length === 0 && <EstadoVazio tipo="sem-dado" tamanho="cartao" />}
          {lista.dados.length > 0 && (
            <>
              <ol className="divide-y divide-borda border-y border-borda">
                {lista.dados.map((l) => (
                  <li key={l.chave} className="flex items-baseline justify-between gap-4 py-2 text-corpo">
                    <span className="min-w-0 break-words">
                      {l.referenciaAbrir && /^https:\/\//i.test(l.referenciaAbrir) ? (
                        <a className="underline underline-offset-2" href={l.referenciaAbrir} target="_blank" rel="noopener noreferrer">
                          {l.rotulo}
                        </a>
                      ) : (
                        l.rotulo
                      )}
                    </span>
                    <span className="numero shrink-0 font-semibold">{formatar(l.valor * fator, formato)}</span>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap items-center justify-between gap-2 text-legenda text-suave">
                <span>{contagemDaLista(lista.dados.length, total)}</span>
                <SeloOrigem fonte={maisNova?.fonte} atualizadoEm={maisNova?.geradoEm} />
              </div>
            </>
          )}
        </section>
      )}
      {casos.situacao === 'erro' && casos.dados.length === 0 && <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: casos.recarregar }} />}
      {casos.dados.length > 0 && <Casos casos={casos.dados} />}
    </>
  )
}
