// O relógio do orçamento (painel Comercial): os quatro trechos, na ordem em que o tempo corre.
// Cada trecho é um número do motor; nada é somado, porque a soma das medianas não é o ciclo.
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import type { EstadoDoDado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { formatar } from '../design/formato'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { vazioDoEstado } from '../design/textosDeEstado'
import { numeroNaTela, type ContextoDaLeitura } from './dadosReais'
import { NOTA_DO_RELOGIO, TITULO_DO_RELOGIO } from './textos'
import { TRECHOS_DO_ORCAMENTO } from './trechosDoOrcamento'

interface Propriedades {
  numeros: ReadonlyMap<string, NumeroDoPainel>
  leitura: ContextoDaLeitura
  /** O estado do painel, para o trecho que o motor não devolveu. */
  estado: EstadoDoDado
}

export function RelogioOrcamento({ numeros, leitura, estado }: Propriedades) {
  return (
    <Superficie como="section" aria-labelledby="relogio-do-orcamento" className="flex flex-col gap-4">
      <CabecalhoDeBloco id="relogio-do-orcamento" icone="atividade" titulo={TITULO_DO_RELOGIO} nota={NOTA_DO_RELOGIO} />
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {TRECHOS_DO_ORCAMENTO.map(([codigo, nome], i) => {
          const lido = numeros.get(codigo)
          const numero = lido ? numeroNaTela(lido, leitura) : null
          const vazio = vazioDoEstado(numero?.estado ?? estado)
          return (
            <li key={codigo} data-trecho={codigo} className="flex flex-col gap-2 rounded-controle border border-borda bg-relevo p-3">
              <p className="text-legenda font-semibold">
                <span className="numero mr-1 text-suave">{i + 1}.</span>
                {nome}
              </p>
              {numero?.valor != null ? (
                <p className="numero text-numero font-semibold">{formatar(numero.valor, numero.formato)}</p>
              ) : (
                <EstadoVazio tipo={vazio ?? 'sem-dado'} tamanho="marca" />
              )}
              {numero?.origem && <SeloOrigem {...numero.origem} />}
            </li>
          )
        })}
      </ol>
    </Superficie>
  )
}
