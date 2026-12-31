import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { podeAdministrar, type Permissoes } from '../auth/permissoes'
import { useBuscaDoRecorte } from '../dados/useRecorte'
import { ChipDeIcone } from '../design/ChipDeIcone'
import { Esqueleto } from '../design/Esqueleto'
import { EstadoVazio } from '../design/EstadoVazio'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { iconeDoPainel } from '../design/iconesDosPaineis'
import { Semaforo } from '../design/Semaforo'
import type { CorDoSemaforo } from '../design/estado'
import { gruposVisiveis } from './gruposDeNavegacao'
import { Marca } from './Marca'
import { VERSAO_PUBLICADA } from '../versaoPublicada'

interface Propriedades {
  /** O que o banco liberou. Quem decide é `src/auth/permissoes.ts`; o trilho só desenha. */
  permissoes: Permissoes
  /** Mostra o catálogo de componentes (só em desenvolvimento, perfil dev). */
  mostrarCatalogo?: boolean
  email?: string | null
  recolhido?: boolean
  /** Cor do semáforo por endereço de painel. Sem dado, o ponto é cinza. */
  semaforos?: Readonly<Record<string, CorDoSemaforo>>
  /** Estado da leitura das permissões. */
  estado?: 'ok' | 'carregando' | 'erro'
  /** Lê as permissões de novo, quando a leitura falhou. */
  aoRecarregar?: () => void
  /** Encerra a sessão. O botão fica no pé da barra, como na referência. */
  aoSair?: () => void
}

/** Item do trilho: 44 px de altura (32 entre 832 e 959 px de janela, 28 abaixo de 832), canto de controle, ícone de 20 e texto de 14. */
const classeDoItem =
  (recolhido: boolean) =>
  ({ isActive }: { isActive: boolean }) =>
    `item-do-trilho group flex min-h-11 shrink-0 items-center gap-2 text-corpo leading-snug [@media(min-height:832px)_and_(max-height:959px)]:min-h-8 [@media(max-height:831px)]:min-h-7 ${
      recolhido ? 'w-12 justify-center self-center px-0' : 'px-3'
    } ${isActive ? 'item-ativo' : ''}`

function Item(props: { para: string; icone: NomeDoIcone; nome: string; recolhido: boolean; cor?: CorDoSemaforo | null; comPonto?: boolean }) {
  return (
    <NavLink to={props.para} className={classeDoItem(props.recolhido)} title={props.nome} data-item-do-trilho>
      <span className="relative z-base flex shrink-0">
        <Icone nome={props.icone} />
        {props.comPonto && props.recolhido && (
          <span className="absolute -right-1 -top-1">
            <Semaforo cor={props.cor} compacto />
          </span>
        )}
      </span>
      <span className={props.recolhido ? 'sr-only' : 'relative z-base min-w-0 flex-1 truncate'}>{props.nome}</span>
      {props.comPonto && !props.recolhido && (
        <span className="relative z-base flex">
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
  permissoes,
  mostrarCatalogo = false,
  email,
  recolhido = false,
  semaforos,
  estado = 'ok',
  aoRecarregar,
  aoSair,
}: Propriedades) {
  const grupos = estado === 'ok' ? gruposVisiveis(permissoes) : []
  const administra = podeAdministrar(permissoes)
  const recuo = recolhido ? 'px-4' : 'px-6'
  const recorteNaUrl = useBuscaDoRecorte()
  const { pathname } = useLocation()
  const menu = useRef<HTMLElement>(null)

  // Em janela baixa o menu rola: o painel aberto fica sempre à vista.
  useEffect(() => {
    menu.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest' })
  }, [pathname, estado])

  return (
    <aside
      data-trilho={recolhido ? 'recolhido' : 'aberto'}
      className={`lateral sticky top-[var(--moldura-borda)] z-lateral flex h-[calc(100vh-2*var(--moldura-borda)-var(--pe-ocupado,0px))] shrink-0 flex-col transition-[width] duration-padrao ease-padrao ${
        recolhido ? 'w-trilho-recolhido' : 'w-trilho'
      }`}
    >
      <span aria-hidden="true" className="lateral-borda" />
      <div className={`flex h-[var(--altura-topo)] shrink-0 items-center ${recolhido ? 'justify-center' : recuo}`}>
        <Marca compacta={recolhido} />
      </div>

      <nav ref={menu} aria-label="Painéis" onKeyDown={aoTeclar} className={`flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pb-3 pt-2 [@media(max-height:831px)]:gap-0 ${recuo}`}>
        {estado === 'carregando' && (
          <div className="flex flex-col gap-2 pt-2">
            <Esqueleto forma="numero" rotulo="Carregando os painéis liberados" className="[&>span:first-child]:w-full" />
            <Esqueleto forma="numero" className="[&>span:first-child]:w-full" />
            <Esqueleto forma="numero" className="[&>span:first-child]:w-full" />
          </div>
        )}
        {estado === 'erro' && (
          <EstadoVazio
            tipo="erro"
            tamanho="cartao"
            titulo="não foi possível ler as suas permissões"
            acao={aoRecarregar && { aoAcionar: aoRecarregar }}
          />
        )}
        {estado === 'ok' && grupos.length === 0 && (
          <EstadoVazio tipo="sem-permissao" tamanho="cartao" titulo="Nenhum painel liberado" detalhe="Quem libera o acesso é o dono." />
        )}
        {grupos.map(({ grupo, paineis }) => (
          <div key={grupo.id} role="group" aria-label={grupo.titulo} data-grupo={grupo.id} className="flex flex-col gap-1 [@media(max-height:831px)]:gap-0">
            {/* Grupo de um painel só não repete o título; recolhido, o título vira uma divisória em degradê. */}
            {grupo.paineis.length > 1 &&
              (recolhido ? (
                <hr className="lateral-divisor my-2" />
              ) : (
                <p aria-hidden="true" title={grupo.titulo} className="truncate px-1 pb-1 pt-3 text-legenda font-medium text-suave [@media(max-height:831px)]:pb-0 [@media(max-height:831px)]:pt-2">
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
        {(administra || mostrarCatalogo) && (
          <nav aria-label="Configuração" className="flex flex-col gap-1">
            {administra && <Item para="/administracao" icone="engrenagem" nome="Administração" recolhido={recolhido} />}
            {mostrarCatalogo && <Item para="/dev/componentes" icone="componentes" nome="Componentes" recolhido={recolhido} />}
          </nav>
        )}
        {/* Cartão de rodapé: quem está conectado. */}
        {email && (
          <div
            data-cartao-do-rodape
            title={email}
            className={recolhido ? 'flex justify-center' : 'lateral-cartao flex items-center gap-3 px-3 py-3 [@media(max-height:831px)]:py-1'}
          >
            <ChipDeIcone icone="usuario" tamanho="pequeno" tom="neutro" />
            <p className={recolhido ? 'sr-only' : 'flex min-w-0 flex-col'}>
              <span className="text-legenda text-suave [@media(max-height:831px)]:sr-only">Conectado como</span>
              <span className="truncate text-legenda font-medium text-texto">{email}</span>
            </p>
          </div>
        )}
      </div>
      {aoSair && (
        <div className={`relative flex shrink-0 py-2 ${recolhido ? 'flex-col' : 'items-center justify-between'} ${recuo}`}>
          <span aria-hidden="true" className="topo-borda !bottom-auto top-0" />
          <button
            type="button"
            onClick={aoSair}
            title={recolhido ? 'Sair' : undefined}
            className={`item-do-trilho flex min-h-11 items-center gap-2 text-corpo [@media(max-height:831px)]:min-h-7 ${recolhido ? 'w-12 justify-center self-center px-0' : 'px-3'}`}
          >
            <Icone nome="sair" />
            <span className={recolhido ? 'sr-only' : undefined}>Sair</span>
          </button>
          <Link
            to="/guia"
            title={recolhido ? 'Guia de uso' : undefined}
            className={`item-do-trilho flex min-h-11 items-center gap-2 text-corpo [@media(max-height:831px)]:min-h-7 ${recolhido ? 'w-12 justify-center self-center px-0' : 'px-3'}`}
          >
            <Icone nome="pergunta" />
            <span className={recolhido ? 'sr-only' : undefined}>Guia</span>
          </Link>
        </div>
      )}
      {/* Versao publicada (etapa 246): confere no rodape se o que esta no ar e o commit da main. */}
      <p
        data-versao={VERSAO_PUBLICADA}
        title={`Versao publicada: ${VERSAO_PUBLICADA}`}
        className={`shrink-0 pb-2 pt-1 text-legenda text-suave ${recuo} ${recolhido ? 'sr-only' : 'truncate'}`}
      >
        versao {VERSAO_PUBLICADA}
      </p>
    </aside>
  )
}
