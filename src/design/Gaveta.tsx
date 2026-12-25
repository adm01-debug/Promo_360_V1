import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
import type { EstadoDoDado } from './estado'
import { vazioDoEstado } from './textosDeEstado'

interface Propriedades {
  aberta: boolean
  titulo: string
  subtitulo?: string
  aoFechar: () => void
  largura?: 'media' | 'larga'
  /** Estado do conteúdo; diferente de `ok`, o conteúdo não é desenhado (sem permissão não revela nada). */
  estado?: EstadoDoDado
  children?: ReactNode
  rodape?: ReactNode
}

const LARGURA = { media: 'max-w-xl', larga: 'max-w-leitura' } as const

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/** Detalhe por clique: abre pela direita, sobre a tela, sem tirar a pessoa do lugar. */
export function Gaveta({ aberta, titulo, subtitulo, aoFechar, largura = 'media', estado = 'ok', children, rodape }: Propriedades) {
  const idDoTitulo = useId()
  const painel = useRef<HTMLDivElement>(null)
  const botaoFechar = useRef<HTMLButtonElement>(null)

  // Ao abrir: guarda quem tinha o foco, trava a rolagem da página e leva o foco para dentro.
  // Ao fechar: devolve o foco a quem abriu.
  useEffect(() => {
    if (!aberta) return
    const origem = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const rolagem = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    botaoFechar.current?.focus()
    return () => {
      document.body.style.overflow = rolagem
      if (origem?.isConnected) origem.focus()
    }
  }, [aberta])

  if (!aberta) return null

  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === 'Escape') {
      evento.stopPropagation()
      aoFechar()
      return
    }
    if (evento.key !== 'Tab' || !painel.current) return
    // Foco preso: do último volta ao primeiro, e do primeiro (com Shift) vai ao último.
    const itens = [...painel.current.querySelectorAll<HTMLElement>(FOCAVEIS)]
    const primeiro = itens[0]
    const ultimo = itens[itens.length - 1]
    if (!primeiro || !ultimo) {
      evento.preventDefault()
      return
    }
    const atual = document.activeElement
    if (!painel.current.contains(atual)) {
      evento.preventDefault()
      primeiro.focus()
    } else if (evento.shiftKey && atual === primeiro) {
      evento.preventDefault()
      ultimo.focus()
    } else if (!evento.shiftKey && atual === ultimo) {
      evento.preventDefault()
      primeiro.focus()
    }
  }

  const vazio = vazioDoEstado(estado)

  return createPortal(
    <div className="fixed inset-0 z-gaveta flex justify-end" onKeyDown={aoTeclar}>
      <div data-veu aria-hidden="true" className="veu veu-entra absolute inset-0" onClick={aoFechar} />
      <div
        ref={painel}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={idDoTitulo}
        className={`gaveta-entra relative flex outline-none h-full w-full flex-col border-l border-borda bg-superficie shadow-sombra-3 ${LARGURA[largura]}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-borda px-6 py-5">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id={idDoTitulo} className="text-titulo font-semibold tracking-tight">
              {titulo}
            </h2>
            {subtitulo && <p className="text-corpo text-suave">{subtitulo}</p>}
          </div>
          <button
            ref={botaoFechar}
            type="button"
            onClick={aoFechar}
            className="botao-leve w-controle-m shrink-0 px-0"
            aria-label="Fechar o detalhe"
          >
            <Icone nome="fechar" />
          </button>
        </header>
        <div data-conteudo className="flex-1 overflow-y-auto px-6 py-5">
          {vazio !== null ? <EstadoVazio tipo={vazio} tamanho="secao" /> : children}
        </div>
        {rodape && vazio === null && <footer className="border-t border-borda px-6 py-4">{rodape}</footer>}
      </div>
    </div>,
    document.body,
  )
}
