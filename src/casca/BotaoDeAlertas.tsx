import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { temBanco, ultimaBoaDeQuemFalhou } from '../dados/leituraDoMotor'
import { situacaoDaAtencao, useAtencao } from '../dados/useAtencao'
import { useEnderecos } from '../dados/useEnderecos'
import { EstadoVazio } from '../design/EstadoVazio'
import { ListaAtencao } from '../design/ListaAtencao'
import { useExemplo } from '../exemplo/contexto'
import { estadoSemNumero, itensDeAtencao } from '../paineis/dadosReais'
import { PAINEIS } from '../paineis/fichas'
import { BotaoDeIcone } from './BotaoDeIcone'

/**
 * O sino e o quadro de alertas: fecha com clique fora, com Esc em qualquer lugar e ao trocar de página.
 * Só quem pode ver o painel Visão geral recebe a contagem e a lista; para os demais, o sino segue como aviso de implantação.
 */
export function BotaoDeAlertas({ podeVerAlertas = false }: { podeVerAlertas?: boolean } = {}) {
  const id = useId()
  const { pathname } = useLocation()
  const caixa = useRef<HTMLDivElement>(null)
  const sino = useRef<HTMLButtonElement>(null)
  const exemplo = useExemplo()
  const atencao = useAtencao(podeVerAlertas && exemplo === null)
  const enderecos = useEnderecos(podeVerAlertas && exemplo === null && temBanco)
  const atencaoSituacao = atencao.situacao === 'erro' && atencao.lidoEm ? situacaoDaAtencao(atencao.dados) : atencao.situacao
  const contagem = podeVerAlertas && exemplo === null && atencaoSituacao === 'pronto' && atencao.dados.itens.length > 0 ? atencao.dados.itens.length : undefined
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
        contagem={contagem}
        aoClicar={() => setAbertoEm(aberto ? null : pathname)}
      />
      {aberto && (
        <section
          id={id}
          aria-label="Alertas"
          className="absolute right-0 top-12 z-popover w-80 rounded-cartao border border-borda bg-superficie p-4 shadow-sombra-2 max-md:fixed max-md:inset-x-4 max-md:top-20 max-md:w-auto"
        >
          {podeVerAlertas ? (
            <ListaAtencao
              itens={exemplo ? exemplo.atencaoDeExemplo(PAINEIS.map((painel) => painel.nome)) : itensDeAtencao(atencao.dados.itens, enderecos)}
              avaliadoEm={exemplo ? new Date() : (atencao.dados.motor?.avaliadoEm ?? undefined)}
              estado={exemplo || atencaoSituacao === 'pronto' ? 'ok' : estadoSemNumero(atencaoSituacao, 'aguardando-implantacao', temBanco)}
              semAtualizacaoDesde={exemplo ? null : ultimaBoaDeQuemFalhou(atencao)}
              deExemplo={exemplo !== null}
            />
          ) : (
            <EstadoVazio
              tipo="aguardando-implantacao"
              tamanho="cartao"
              detalhe="nenhum alerta está ativo: os alertas começam quando a fonte de cada um for ligada"
            />
          )}
        </section>
      )}
    </div>
  )
}
