import type { KeyboardEvent } from 'react'
import { NavLink } from 'react-router-dom'
import { Esqueleto } from '../design/Esqueleto'
import { EstadoVazio } from '../design/EstadoVazio'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { iconeDoPainel } from '../design/iconesDosPaineis'
import { Semaforo } from '../design/Semaforo'
import type { CorDoSemaforo } from '../design/estado'
import type { PainelDoCatalogo } from '../paineis/fichas'
import { gruposVisiveis } from './gruposDeNavegacao'
import { Marca } from './Marca'

interface Propriedades {
  /** Quem decide é `src/auth/permissoes.ts`; o trilho só desenha o que foi liberado. */
  podeVer: (painel: PainelDoCatalogo) => boolean
  /** Mostra a Administração no pé (Q50). */
  ehMaster: boolean
  /** Mostra o catálogo de componentes (só em desenvolvimento, perfil dev). */
  mostrarCatalogo?: boolean
  email?: string | null
  recolhido?: boolean
  /** Cor do semáforo por endereço de painel. Sem dado, o ponto é cinza. */
  semaforos?: Readonly<Record<string, CorDoSemaforo>>
  /** Estado da leitura das permissões. */
  estado?: 'ok' | 'carregando' | 'erro'
}

const classeDoItem =
  (recolhido: boolean) =>
  ({ isActive }: { isActive: boolean }) =>
    `group flex min-h-10 items-center gap-3 rounded-controle border text-corpo ${recolhido ? 'justify-center px-0' : 'px-3'} ${
      isActive
        ? 'border-destaque/40 bg-destaque-suave font-semibold text-destaque-texto'
        : 'border-transparent text-texto hover:bg-relevo'
    }`

function Item(props: { para: string; icone: NomeDoIcone; nome: string; recolhido: boolean; cor?: CorDoSemaforo | null; comPonto?: boolean }) {
  return (
    <NavLink to={props.para} className={classeDoItem(props.recolhido)} title={props.recolhido ? props.nome : undefined} data-item-do-trilho>
      <span className="relative flex shrink-0">
        <Icone nome={props.icone} />
        {props.comPonto && props.recolhido && (
          <span className="absolute -right-1 -top-1">
            <Semaforo cor={props.cor} compacto />
          </span>
        )}
      </span>
      <span className={props.recolhido ? 'sr-only' : 'min-w-0 flex-1 truncate'}>{props.nome}</span>
      {props.comPonto && !props.recolhido && <Semaforo cor={props.cor} compacto />}
    </NavLink>
  )
}

/** Setas sobem e descem entre os itens; Home e End vão ao primeiro e ao último. */
function aoTeclar(evento: KeyboardEvent<HTMLElement>) {
  const teclas = ['ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!teclas.includes(evento.key)) return
  const itens = [...evento.currentTarget.querySelectorAll<HTMLElement>('[data-item-do-trilho]')]
  const atual = itens.indexOf(document.activeElement as HTMLElement)
  if (itens.length === 0) return
  evento.preventDefault()
  const destino =
    evento.key === 'Home'
      ? 0
      : evento.key === 'End'
        ? itens.length - 1
        : evento.key === 'ArrowDown'
          ? Math.min(atual + 1, itens.length - 1)
          : Math.max(atual - 1, 0)
  itens[destino]?.focus()
}

/** Barra lateral: aberta com ícone e nome, ou recolhida em trilho só de ícones. */
export function TrilhoLateral({
  podeVer,
  ehMaster,
  mostrarCatalogo = false,
  email,
  recolhido = false,
  semaforos,
  estado = 'ok',
}: Propriedades) {
  const grupos = estado === 'ok' ? gruposVisiveis(podeVer) : []

  return (
    <aside
      data-trilho={recolhido ? 'recolhido' : 'aberto'}
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-borda bg-superficie ${recolhido ? 'w-trilho-recolhido' : 'w-trilho'}`}
    >
      <div className={`flex h-[var(--altura-topo)] shrink-0 items-center ${recolhido ? 'justify-center' : 'px-5'}`}>
        <Marca compacta={recolhido} />
      </div>

      <nav aria-label="Painéis" onKeyDown={aoTeclar} className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-3">
        {estado === 'carregando' && (
          <div className="flex flex-col gap-2 pt-2">
            <Esqueleto forma="numero" rotulo="Carregando os painéis liberados" className="[&>span:first-child]:w-full" />
            <Esqueleto forma="numero" className="[&>span:first-child]:w-full" />
            <Esqueleto forma="numero" className="[&>span:first-child]:w-full" />
          </div>
        )}
        {estado === 'erro' && <EstadoVazio tipo="erro" tamanho="cartao" titulo="não foi possível ler as suas permissões" />}
        {grupos.map(({ grupo, paineis }) => (
          <div key={grupo.id} role="group" aria-label={grupo.titulo} data-grupo={grupo.id} className="flex flex-col gap-0.5">
            {/* Grupo de um painel só não repete o título; recolhido, o título vira uma divisória. */}
            {grupo.paineis.length > 1 &&
              (recolhido ? (
                <hr className="mx-2 my-2 border-borda" />
              ) : (
                <p aria-hidden="true" className="truncate px-3 pb-1 pt-3 text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-suave">
                  {grupo.titulo}
                </p>
              ))}
            {paineis.map((painel) => (
              <Item
                key={painel.slug}
                para={`/painel/${painel.slug}`}
                icone={iconeDoPainel(painel.slug)}
                nome={painel.nome}
                recolhido={recolhido}
                cor={semaforos?.[painel.slug]}
                comPonto
              />
            ))}
          </div>
        ))}
      </nav>

      <div className="flex shrink-0 flex-col gap-0.5 border-t border-borda px-3 py-2">
        {(ehMaster || mostrarCatalogo) && (
          <nav aria-label="Configuração" className="flex flex-col gap-0.5">
            {ehMaster && <Item para="/administracao" icone="engrenagem" nome="Administração" recolhido={recolhido} />}
            {mostrarCatalogo && <Item para="/dev/componentes" icone="componentes" nome="Componentes" recolhido={recolhido} />}
          </nav>
        )}
        {email && (
          <p
            title={email}
            className={`flex min-h-10 items-center gap-3 text-legenda text-suave ${recolhido ? 'justify-center' : 'px-3'}`}
          >
            <Icone nome="usuario" />
            <span className={recolhido ? 'sr-only' : 'min-w-0 truncate'}>{email}</span>
          </p>
        )}
      </div>
    </aside>
  )
}
