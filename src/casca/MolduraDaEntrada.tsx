import type { ReactNode } from 'react'
import { ChipDeIcone } from '../design/ChipDeIcone'
import { Fundo } from '../design/Fundo'
import type { NomeDoIcone } from '../design/icones'
import { Silhueta } from '../design/Silhueta'
import { PAINEIS } from '../paineis/fichas'
import { Marca } from './Marca'

const PONTOS: { icone: NomeDoIcone; texto: string }[] = [
  { icone: 'visao-geral', texto: `${PAINEIS.length} painéis, do comercial aos sistemas` },
  { icone: 'cadeado', texto: 'Entrada em duas etapas, só por convite' },
  { icone: 'fonte', texto: 'Só leitura: nada é alterado nos sistemas de origem' },
]

/**
 * Moldura das telas de entrada: o fundo com profundidade e, em tela larga, um painel de marca ao lado.
 * Só desenho — o formulário e toda a lógica de acesso continuam em src/auth/, que entra como `children`.
 */
export function MolduraDaEntrada({ children }: { children: ReactNode }) {
  return (
    <div data-moldura-da-entrada className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <Fundo />
      <aside aria-label="Sobre o Promo 360" className="lateral hidden flex-col justify-between gap-10 p-12 lg:flex">
        <Marca />
        <div className="flex max-w-md flex-col gap-8">
          <div className="flex flex-col gap-3">
            <p className="text-legenda font-semibold uppercase tracking-[0.14em] text-suave">Painel de gestão da diretoria</p>
            <p className="text-4xl font-semibold leading-tight tracking-tight">
              A empresa inteira, <span className="text-destaque-texto">em uma tela só.</span>
            </p>
          </div>
          <ul className="flex flex-col gap-4">
            {PONTOS.map((ponto) => (
              <li key={ponto.texto} className="flex items-center gap-3 text-corpo">
                <ChipDeIcone icone={ponto.icone} tamanho="pequeno" />
                {ponto.texto}
              </li>
            ))}
          </ul>
        </div>
        {/* Só a forma dos gráficos, em traço fantasma: nenhum número aparece antes de entrar. */}
        <div aria-hidden="true" className="grid max-w-md grid-cols-3 gap-3">
          <div className="vidro flex items-center justify-center p-4">
            <Silhueta tipo="anel" className="h-16 w-16" />
          </div>
          <div className="vidro col-span-2 flex items-end p-4">
            <Silhueta tipo="barras" className="h-16 w-full" />
          </div>
          <div className="vidro col-span-3 flex items-end p-4">
            <Silhueta tipo="linha" className="h-16 w-full" />
          </div>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
