import type { KeyboardEvent } from 'react'
import { NavLink } from 'react-router-dom'
import { useBuscaDoRecorte } from '../dados/useRecorte'
import { ChipDeIcone } from '../design/ChipDeIcone'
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
  /** Encerra a sessão. O botão fica no pé da barra, como na referência. */
  aoSair?: () => void
}

/** Item do trilho: 44 px de altura (32 entre 832 e 959 px de janela, 28 abaixo de 832), canto de controle, ícone de 20 e texto de 14. */
const classeDoItem =
  (recolhido: boolean) =>
  ({ isActive }: { isActive: boolean }) =>
    `item-do-trilho group flex min-h-11 shrink-0 items-center gap-2 text-[0.875rem] leading-snug [@media(min-height:832px)_and_(max-height:959px)]:min-h-8 [@media(max-height:831px)]:min-h-7 ${
      recolhido ? 'w-12 justify-center self-center px-0' : 'px-3'
    } ${isActive ? 'item-ativo' : ''}`

function Item(props: { para: string; icone: NomeDoIcone; nome: string; recolhido: boolean; cor?: CorDoSemaforo | null; comPonto?: boolean }) {
  return (
    <NavLink to={props.para} className={classeDoItem(props.recolhido)} title={props.recolhido ? props.nome : undefined} data-item-do-trilho>
      <span className="relative z-[1] flex shrink-0">
        <Icone nome={props.icone} />
        {props.comPonto && props.recolhido && (
          <span className="absolute -right-1 -top-1">
            <Semaforo cor={props.cor} compacto />
          </span>
        )}
      </span>
      <span className={props.recolhido ? 'sr-only' : 'relative z-[1] min-w-0 flex-1 truncate'}>{props.nome}</span>
      {props.comPonto && !props.recolhido && (
        <span className="relative z-[1] flex">
          <Semaforo cor={props.cor} compacto />
        </span>
      )}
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
  aoSair,
}: Propriedades) {
  const grupos = estado === 'ok' ? gruposVisiveis(podeVer) : []
  const recuo = recolhido ? 'px-3.5' : 'px-[22px]'
  const recorteNaUrl = useBuscaDoRecorte()

  return (
    <aside
      data-trilho={recolhido ? 'recolhido' : 'aberto'}
      className={`lateral sticky top-[var(--moldura-borda)] z-[21] flex h-[calc(100vh-2*var(--moldura-borda)-var(--pe-ocupado,0px))] shrink-0 flex-col transition-[width] duration-300 ease-out ${
        recolhido ? 'w-trilho-recolhido' : 'w-trilho'
      }`}
    >
      <span aria-hidden="true" className="lateral-borda" />
      <div className={`flex h-[var(--altura-topo)] shrink-0 items-center ${recolhido ? 'justify-center' : recuo}`}>
        <Marca compacta={recolhido} />
      </div>

      <nav aria-label="Painéis" onKeyDown={aoTeclar} className={`flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto pb-3 pt-2 [@media(max-height:831px)]:gap-0 ${recuo}`}>
        {estado === 'carregando' && (
          <div className="flex flex-col gap-2 pt-2">
            <Esqueleto forma="numero" rotulo="Carregando os painéis liberados" className="[&>span:first-child]:w-full" />
            <Esqueleto forma="numero" className="[&>span:first-child]:w-full" />
            <Esqueleto forma="numero" className="[&>span:first-child]:w-full" />
          </div>
        )}
        {estado === 'erro' && <EstadoVazio tipo="erro" tamanho="cartao" titulo="não foi possível ler as suas permissões" />}
        {grupos.map(({ grupo, paineis }) => (
          <div key={grupo.id} role="group" aria-label={grupo.titulo} data-grupo={grupo.id} className="flex flex-col gap-0.5 [@media(max-height:831px)]:gap-0">
            {/* Grupo de um painel só não repete o título; recolhido, o título vira uma divisória em degradê. */}
            {grupo.paineis.length > 1 &&
              (recolhido ? (
                <hr className="lateral-divisor my-2" />
              ) : (
                <p aria-hidden="true" className="truncate px-1 pb-1 pt-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-suave [@media(max-height:831px)]:pb-0 [@media(max-height:831px)]:pt-2">
                  {grupo.titulo}
                </p>
              ))}
            {paineis.map((painel) => (
              <Item
                key={painel.slug}
                para={`/painel/${painel.slug}${recorteNaUrl(painel.n)}`}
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

      <div className={`flex shrink-0 flex-col gap-2 pb-2 ${recuo}`}>
        <hr className="lateral-divisor" />
        {(ehMaster || mostrarCatalogo) && (
          <nav aria-label="Configuração" className="flex flex-col gap-0.5">
            {ehMaster && <Item para="/administracao" icone="engrenagem" nome="Administração" recolhido={recolhido} />}
            {mostrarCatalogo && <Item para="/dev/componentes" icone="componentes" nome="Componentes" recolhido={recolhido} />}
          </nav>
        )}
        {/* Cartão de rodapé: quem está conectado. */}
        {email && (
          <div
            data-cartao-do-rodape
            title={email}
            className={recolhido ? 'flex justify-center' : 'lateral-cartao flex items-center gap-2.5 px-3 py-2.5 [@media(max-height:831px)]:py-1'}
          >
            <ChipDeIcone icone="usuario" tamanho="pequeno" tom="neutro" />
            <p className={recolhido ? 'sr-only' : 'flex min-w-0 flex-col'}>
              <span className="text-legenda text-suave [@media(max-height:831px)]:sr-only">Conectado como</span>
              <span className="truncate text-rotulo font-medium text-texto">{email}</span>
            </p>
          </div>
        )}
      </div>
      {aoSair && (
        <div className={`relative flex shrink-0 flex-col py-2 ${recuo}`}>
          <span aria-hidden="true" className="topo-borda !bottom-auto top-0" />
          <button
            type="button"
            onClick={aoSair}
            title={recolhido ? 'Sair' : undefined}
            className={`item-do-trilho flex min-h-11 items-center gap-2 text-[0.875rem] [@media(max-height:831px)]:min-h-7 ${recolhido ? 'w-12 justify-center self-center px-0' : 'px-3'}`}
          >
            <Icone nome="sair" />
            <span className={recolhido ? 'sr-only' : undefined}>Sair</span>
          </button>
        </div>
      )}
    </aside>
  )
}
