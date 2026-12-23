import { Icone } from './Icone'
import { TEXTO_DO_TOM, tomDaComparacao, type Tom } from './estado'
import { variacao, type Sentido } from './formato'

export interface DadosDaComparacao {
  /** Variação já calculada pelo banco, em pontos percentuais. */
  valor: number
  /** Contra o quê: "contra o mês anterior". */
  rotulo: string
  /** Sentido do indicador: é ele que dá o tom, não o sinal. */
  sentido: Sentido
}

const PALAVRA: Record<Tom, string> = {
  ok: 'melhorou',
  critico: 'piorou',
  cinza: 'sem mudança de leitura',
  neutro: '',
  ambar: '',
  destaque: '',
}

/** Seta, variação e contra o quê. A leitura ("melhorou", "piorou") vai escrita para leitor de tela. */
export function Comparacao({ valor, rotulo, sentido }: DadosDaComparacao) {
  const tom = tomDaComparacao(valor, sentido)
  return (
    <p data-comparacao={tom} className="flex flex-wrap items-center gap-x-1.5 text-legenda text-suave">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${TEXTO_DO_TOM[tom]}`}>
        <Icone nome={valor > 0 ? 'seta-cima' : valor < 0 ? 'seta-baixo' : 'estavel'} tamanho={16} />
        <span className="numero">{variacao(valor)}</span>
        <span className="sr-only">({PALAVRA[tom]})</span>
      </span>
      {rotulo}
    </p>
  )
}
