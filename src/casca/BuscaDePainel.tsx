import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBuscaDoRecorte } from '../dados/useRecorte'
import { Icone } from '../design/Icone'
import type { PainelDoCatalogo } from '../paineis/fichas'

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

/** "Ir para o painel": procura pelo nome entre os painéis liberados para a pessoa. */
export function BuscaDePainel({ paineis }: { paineis: readonly PainelDoCatalogo[] }) {
  const navegar = useNavigate()
  const recorteNaUrl = useBuscaDoRecorte()
  const id = useId()
  const [busca, setBusca] = useState('')
  const [semResultado, setSemResultado] = useState(false)

  /** `exato` enquanto digita (escolheu na lista); no Enter vale parte do nome. */
  function irPara(texto: string, exato: boolean): boolean {
    const procurado = semAcento(texto)
    if (!procurado) return true
    const achado = paineis.find((p) => (exato ? semAcento(p.nome) === procurado : semAcento(p.nome).includes(procurado)))
    if (!achado) return false
    setBusca('')
    navegar(`/painel/${achado.slug}${recorteNaUrl(achado.n)}`)
    return true
  }

  function aoBuscar(evento: FormEvent) {
    evento.preventDefault()
    setSemResultado(!irPara(busca, false))
  }

  return (
    <form role="search" onSubmit={aoBuscar} className="hidden w-40 flex-col gap-1 largo:w-56 md:flex">
      <label htmlFor={`${id}-campo`} className="text-legenda font-semibold uppercase tracking-rotulo text-suave">
        Ir para o painel
      </label>
      <div className="campo-do-topo relative flex h-controle-m items-center">
        <span aria-hidden="true" className="pointer-events-none absolute left-4 text-suave">
          <Icone nome="busca" tamanho={16} />
        </span>
        <input
          type="search"
          id={`${id}-campo`}
          placeholder="Buscar"
          list={`${id}-lista`}
          aria-describedby={semResultado ? `${id}-aviso` : undefined}
          value={busca}
          onChange={(evento) => {
            setBusca(evento.target.value)
            setSemResultado(false)
            irPara(evento.target.value, true)
          }}
          className="h-full w-full rounded-controle bg-transparent pl-10 pr-1 text-corpo text-texto placeholder:text-suave"
        />
        <datalist id={`${id}-lista`}>
          {paineis.map((painel) => (
            <option key={painel.slug} value={painel.nome} />
          ))}
        </datalist>
        {semResultado && (
          <p
            id={`${id}-aviso`}
            role="status"
            className="absolute left-0 top-12 z-popover whitespace-nowrap rounded-controle border border-borda bg-superficie px-3 py-2 text-legenda text-suave shadow-sombra-2"
          >
            Nenhum painel com esse nome.
          </p>
        )}
      </div>
    </form>
  )
}