// Os filtros do painel aberto: o botão no topo, a gaveta curta com um campo por filtro e a linha dos
// filtros aplicados. Desenho puro sobre o que o topo entrega; quem lê o banco é `src/dados/useFiltros.ts`.
import { useEffect, useId, useRef } from 'react'
import type { SituacaoDaLeitura } from '../dados/leituraDoMotor'
import { MAXIMO_DE_OPCOES, type FiltroDoPainel, type OpcoesPorFiltro } from '../dados/useFiltros'
import { valorDoFiltro, type Filtro, type Recorte } from '../dados/useRecorte'
import { EstadoVazio } from '../design/EstadoVazio'
import { Icone } from '../design/Icone'
import {
  FALHA_NAS_OPCOES,
  FILTROS,
  LIMPAR_FILTROS,
  motivoSemOpcao,
  NOME_DO_FILTRO,
  SEM_FILTRO_NESTE_PAINEL,
  TODOS_DO_FILTRO,
  LISTA_INCOMPLETA,
} from './textosDosFiltros'

interface PropriedadesDoBotao {
  painel: number
  filtros: readonly FiltroDoPainel[]
  situacao: SituacaoDaLeitura
  opcoes: OpcoesPorFiltro
  /** A leitura das listas falhou: o campo sem lista diz isso. */
  falhaNasOpcoes: boolean
  recorte: Recorte
  aberto: boolean
  aoAbrir: (aberto: boolean) => void
  aoFiltrar: (filtro: Filtro, valor: string | null, departamento?: string | null) => void
  aoLimpar: () => void
  aoRecarregar: () => void
  /** Quantos filtros estão aplicados (vai no botão). */
  aplicados: number
}

export function BotaoDeFiltros(props: PropriedadesDoBotao) {
  const id = useId()
  const caixa = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const { aberto, aoAbrir } = props

  useEffect(() => {
    if (!aberto) return
    const fora = (evento: PointerEvent) => {
      if (!caixa.current?.contains(evento.target as Node)) aoAbrir(false)
    }
    document.addEventListener('pointerdown', fora)
    return () => document.removeEventListener('pointerdown', fora)
  }, [aberto, aoAbrir])

  return (
    <div
      ref={caixa}
      className="relative"
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape' || !aberto) return
        aoAbrir(false)
        botao.current?.focus()
      }}
      onBlur={(evento) => {
        if (aberto && evento.relatedTarget && !evento.currentTarget.contains(evento.relatedTarget as Node)) aoAbrir(false)
      }}
    >
      <button
        ref={botao}
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => aoAbrir(!aberto)}
        className="pilula-seletor flex h-9 items-center gap-2 px-3.5 text-corpo font-medium hover:text-texto"
      >
        <Icone nome="filtro" tamanho={16} />
        {FILTROS}
        {props.aplicados > 0 && (
          <span className="numero rounded-pilula bg-destaque px-1.5 text-legenda font-semibold text-sobre-destaque">{props.aplicados}</span>
        )}
      </button>
      {aberto && (
        <section
          id={id}
          aria-label="Filtros deste painel"
          className="absolute left-0 top-11 z-40 flex max-h-[min(70vh,34rem)] w-[min(34rem,calc(100vw-2rem))] max-sm:fixed max-sm:inset-x-3 max-sm:top-20 max-sm:w-auto flex-col gap-3 overflow-y-auto rounded-cartao border border-borda bg-superficie p-4 shadow-sombra-2"
        >
          <CamposDeFiltro {...props} />
        </section>
      )}
    </div>
  )
}

function CamposDeFiltro({ painel, filtros, situacao, opcoes, falhaNasOpcoes, recorte, aoFiltrar, aoLimpar, aoRecarregar, aplicados }: PropriedadesDoBotao) {
  const id = useId()
  if (situacao === 'carregando') return <EstadoVazio tipo="carregando" tamanho="cartao" />
  if (situacao === 'sem_permissao') return <EstadoVazio tipo="sem-permissao" tamanho="cartao" />
  if (situacao === 'erro') return <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: aoRecarregar }} />
  // A empresa e o período já ficam no topo.
  const campos = filtros.filter((f) => f.filtro !== 'empresa')
  if (campos.length === 0) return <p className="text-corpo text-suave">{SEM_FILTRO_NESTE_PAINEL}</p>

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {campos.map((campo) => {
          const lista = opcoes[campo.filtro]
          const valor = valorDoFiltro(recorte, campo.filtro)
          const desligado = campo.opcoes === 0 && !valor
          const idDoCampo = `${id}-${campo.filtro}`
          const nota = desligado
            ? motivoSemOpcao(campo.filtro, campo.dono, painel)
            : lista && lista.length >= MAXIMO_DE_OPCOES
              ? LISTA_INCOMPLETA
              : !lista && falhaNasOpcoes
                ? FALHA_NAS_OPCOES
                : null
          return (
            <div key={campo.filtro} className="flex min-w-0 flex-col gap-1">
              <label htmlFor={idDoCampo} className="text-legenda font-medium text-suave">
                {campo.nome}
              </label>
              <select
                id={idDoCampo}
                data-filtro={campo.filtro}
                value={valor ?? ''}
                disabled={desligado}
                aria-describedby={nota ? `${idDoCampo}-nota` : undefined}
                onChange={(evento) => {
                  const escolhido = evento.target.value || null
                  aoFiltrar(campo.filtro, escolhido, lista?.find((o) => o.chave === escolhido)?.departamento)
                }}
                className="h-10 w-full min-w-0 rounded-controle border border-borda-controle bg-superficie px-2.5 text-corpo text-texto disabled:border-dashed disabled:text-cinza-texto"
              >
                <option value="">{TODOS_DO_FILTRO}</option>
                {valor && !lista?.some((o) => o.chave === valor) && <option value={valor}>{valor}</option>}
                {lista?.map((o) => (
                  <option key={o.chave} value={o.chave}>
                    {o.rotulo}
                  </option>
                ))}
              </select>
              {nota && (
                <p id={`${idDoCampo}-nota`} className="text-legenda leading-tight text-cinza-texto">
                  {nota}
                </p>
              )}
            </div>
          )
        })}
      </div>
      {aplicados > 0 && (
        <button type="button" onClick={aoLimpar} className="botao-leve self-end">
          {LIMPAR_FILTROS}
        </button>
      )}
    </>
  )
}

interface PropriedadesDosAplicados {
  recorte: Recorte
  filtros: readonly FiltroDoPainel[]
  opcoes: OpcoesPorFiltro
  aoTirar: (filtro: Filtro) => void
  aoLimpar: () => void
}

/** Os filtros aplicados, cada um com o seu "tirar". Departamento (e a pessoa dele) ficam nas migalhas. */
export function FiltrosAplicados({ recorte, filtros, opcoes, aoTirar, aoLimpar }: PropriedadesDosAplicados) {
  const escolhidos = (Object.keys(NOME_DO_FILTRO) as Filtro[]).flatMap((filtro) => {
    const valor = valorDoFiltro(recorte, filtro)
    if (!valor || filtro === 'setor' || (filtro === 'pessoa' && recorte.setor)) return []
    return [
      {
        filtro,
        nome: filtros.find((f) => f.filtro === filtro)?.nome ?? NOME_DO_FILTRO[filtro],
        texto: opcoes[filtro]?.find((o) => o.chave === valor)?.rotulo ?? valor,
      },
    ]
  })
  return (
    <>
      {escolhidos.map(({ filtro, nome, texto }) => (
        <button
          key={filtro}
          type="button"
          data-filtro-aplicado={filtro}
          onClick={() => aoTirar(filtro)}
          className="flex min-h-8 max-w-[18rem] items-center gap-1.5 rounded-pilula border border-borda bg-relevo px-3 text-legenda text-texto hover:border-borda-controle"
        >
          <span className="truncate">
            <span className="text-suave">{nome}:</span> {texto}
          </span>
          <Icone nome="fechar" tamanho={16} />
          <span className="sr-only">— tirar este filtro</span>
        </button>
      ))}
      <button type="button" onClick={aoLimpar} className="min-h-8 rounded-controle px-2 text-legenda font-semibold text-destaque-texto hover:underline">
        {LIMPAR_FILTROS}
      </button>
    </>
  )
}
