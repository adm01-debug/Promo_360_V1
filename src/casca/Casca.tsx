import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAcesso } from '../auth/contexto'
import { ehMaster, podeVerPainel } from '../auth/permissoes'
import { aplicarTema, lerTema, type Tema } from '../design/tema'
import { PAINEIS } from '../paineis/fichas'
import { EMPRESAS, PERIODOS, PERIODO_PADRAO, TODAS_AS_EMPRESAS, type Filtros } from './filtros'
import { Marca } from './Marca'

const classeDoItem = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm ${
    isActive ? 'bg-destaque font-semibold text-sobre-destaque' : 'text-suave hover:bg-relevo hover:text-texto'
  }`

function Seletor(props: {
  rotulo: string
  valor: string
  opcoes: readonly { id: string; rotulo: string }[]
  aoMudar: (id: string) => void
}) {
  return (
    <label className="flex items-center gap-2 text-xs text-suave">
      <span className="sr-only">{props.rotulo}</span>
      <select
        className="min-h-11 rounded-full border border-borda bg-superficie px-4 text-sm font-medium text-texto"
        value={props.valor}
        onChange={(e) => props.aoMudar(e.target.value)}
      >
        {props.opcoes.map((o) => (
          <option key={o.id} value={o.id}>
            {o.rotulo}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Casca() {
  const { usuario, erro, sair } = useAcesso()
  const [tema, setTema] = useState<Tema>(lerTema)
  const [filtros, setFiltros] = useState<Filtros>({ empresa: TODAS_AS_EMPRESAS, periodo: PERIODO_PADRAO })

  function trocarTema() {
    const novo: Tema = tema === 'escuro' ? 'claro' : 'escuro'
    aplicarTema(novo)
    setTema(novo)
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r border-borda bg-superficie p-4">
        <Marca />
        <nav aria-label="Painéis" className="flex flex-col gap-1">
          {PAINEIS.filter((p) => podeVerPainel(usuario, p)).map((p) => (
            <NavLink key={p.slug} to={`/painel/${p.slug}`} className={classeDoItem}>
              <span className="w-5 text-right text-xs tabular-nums opacity-60">{p.n}</span>
              {p.nome}
            </NavLink>
          ))}
        </nav>
        {ehMaster(usuario) && (
          <nav aria-label="Configuração" className="mt-auto flex flex-col gap-1 border-t border-borda pt-4">
            <NavLink to="/administracao" className={classeDoItem}>
              Administração
            </NavLink>
          </nav>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-borda px-8 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Seletor
              rotulo="Empresa"
              valor={filtros.empresa}
              opcoes={EMPRESAS}
              aoMudar={(empresa) => setFiltros((f) => ({ ...f, empresa }))}
            />
            <Seletor
              rotulo="Período"
              valor={filtros.periodo}
              opcoes={PERIODOS}
              aoMudar={(periodo) => setFiltros((f) => ({ ...f, periodo }))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-suave">{usuario?.email}</span>
            <button type="button" className="botao-leve" onClick={trocarTema} aria-pressed={tema === 'escuro'}>
              {tema === 'escuro' ? 'Tema claro' : 'Tema escuro'}
            </button>
            <button type="button" className="botao-leve" onClick={() => void sair()}>
              Sair
            </button>
          </div>
        </header>
        {erro && (
          <p role="alert" className="mx-8 mt-4 rounded-xl bg-erro-fundo px-3 py-2 text-sm text-erro-texto">
            {erro}
          </p>
        )}
        <main className="flex-1 px-8 py-6">
          <Outlet context={filtros} />
        </main>
      </div>
    </div>
  )
}
