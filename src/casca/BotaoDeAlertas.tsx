import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { EstadoVazio } from '../design/EstadoVazio'
import { BotaoDeIcone } from './BotaoDeIcone'

/** O sino e o quadro de alertas: fecha com clique fora, com Esc em qualquer lugar e ao trocar de página. */
export function BotaoDeAlertas() {
  const id = useId()
  const { pathname } = useLocation()
  const caixa = useRef<HTMLDivElement>(null)
  const sino = useRef<HTMLButtonElement>(null)
  // Guarda em qual página o quadro foi aberto: trocar de página o fecha.
  const [abertoEm, setAbertoEm] = useState<string | null>(null)
  const aberto = abertoEm === pathname

  useEffect(() => {
    if (!aberto) return
    const fora = (evento: PointerEvent) => {
      if (!caixa.current?.contains(evento.target as Node)) setAbertoEm(null)
    }
    const esc = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return
      setAbertoEm(null)
      sino.current?.focus()
    }
    document.addEventListener('pointerdown', fora)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', fora)
      document.removeEventListener('keydown', esc)
    }
  }, [aberto])

  return (
    <div ref={caixa} className="relative">
      <BotaoDeIcone
        ref={sino}
        icone="sino"
        rotulo="Alertas"
        expandido={aberto}
        controla={id}
        aoClicar={() => setAbertoEm(aberto ? null : pathname)}
      />
      {aberto && (
        <section
          id={id}
          aria-label="Alertas"
          className="absolute right-0 top-12 z-popover w-80 rounded-cartao border border-borda bg-superficie p-4 shadow-sombra-2 max-md:fixed max-md:inset-x-4 max-md:top-20 max-md:w-auto"
        >
          <EstadoVazio
            tipo="aguardando-implantacao"
            tamanho="cartao"
            detalhe="nenhum alerta está ativo: os alertas começam quando a fonte de cada um for ligada"
          />
        </section>
      )}
    </div>
  )
}
