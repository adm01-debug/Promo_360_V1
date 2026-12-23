// Código de catálogo de cada item da ficha, na forma da espinha: `Pnn.E.yy` (número de entrada)
// e `Pnn.Fx.Iyy` (indicador de família). É a posição na ficha; o catálogo de indicadores (F4) confere.
import { separarIndicador, type Ficha } from './fichas'

const dois = (n: number) => String(n).padStart(2, '0')

export const codigoDaEntrada = (painel: number, posicao: number) => `P${dois(painel)}.E.${dois(posicao + 1)}`

export const codigoDoIndicador = (painel: number, familia: number, posicao: number) =>
  `P${dois(painel)}.F${familia + 1}.I${dois(posicao + 1)}`

export interface ItemDaFicha {
  codigo: string
  nome: string
  definicao: string
  /** Onde o item aparece: "Número de entrada" ou a pergunta da família. */
  grupo: string
}

export const GRUPO_DA_ENTRADA = 'Número de entrada'

/** Todo item da ficha que abre a gaveta, pelo código. */
export function itensDaFicha(ficha: Ficha): Map<string, ItemDaFicha> {
  const itens = new Map<string, ItemDaFicha>()
  ficha.entrada.forEach((numero, i) => {
    const codigo = codigoDaEntrada(ficha.n, i)
    itens.set(codigo, { codigo, nome: numero.nome, definicao: numero.o_que_e, grupo: GRUPO_DA_ENTRADA })
  })
  ficha.familias.forEach((familia, f) => {
    familia.indicadores.forEach((texto, i) => {
      const codigo = codigoDoIndicador(ficha.n, f, i)
      itens.set(codigo, { codigo, ...separarIndicador(texto), grupo: familia.pergunta })
    })
  })
  return itens
}
