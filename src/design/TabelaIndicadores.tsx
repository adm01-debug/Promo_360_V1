import { useState } from 'react'
import { Comparacao, type DadosDaComparacao } from './Comparacao'
import type { Meta } from './CartaoNumero'
import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
import type { EstadoDoDado } from './estado'
import { formatar, percentual, type Formato } from './formato'
import type { Ponto } from './graficos/geometria'
import { ordenarPorNumero, ordenarPorTexto, type Direcao } from './ordenacao'
import { Pilula } from './Pilula'
import { SeloOrigem, type Origem } from './SeloOrigem'
import { Silhueta, TracoFantasma } from './Silhueta'
import { Tendencia } from './Tendencia'
import { SEM_DADO, SUA_META, TITULO_DO_VAZIO, vazioDoEstado } from './textosDeEstado'

export interface LinhaDeIndicador {
  /** Código do catálogo: `Pnn.Fx.Iyy`. */
  codigo: string
  nome: string
  definicao?: string
  valor: number | null
  formato: Formato
  mediana?: number | null
  comparacao?: DadosDaComparacao
  meta?: Meta
  tendencia?: readonly Ponto[]
  origem?: Origem
  estado: EstadoDoDado
}

interface Propriedades {
  /** Nome da tabela para leitor de tela (a pergunta da família). */
  titulo: string
  linhas: readonly LinhaDeIndicador[]
  aoAbrir?: (codigo: string) => void
  /** Estado da tabela inteira; `ok` desenha as linhas. */
  estado?: EstadoDoDado
}

type Coluna = 'nome' | 'valor'

const temValor = (linha: LinhaDeIndicador) => linha.estado === 'ok' && linha.valor !== null

function Cabecalho(props: {
  coluna: Coluna
  rotulo: string
  ordem: { coluna: Coluna; direcao: Direcao } | null
  aoOrdenar: (coluna: Coluna) => void
  alinhar?: 'direita'
}) {
  const ativa = props.ordem?.coluna === props.coluna
  const direcao = ativa ? props.ordem?.direcao : undefined
  return (
    <th
      scope="col"
      aria-sort={direcao === 'crescente' ? 'ascending' : direcao === 'decrescente' ? 'descending' : 'none'}
      className={`px-4 py-0 font-medium ${props.alinhar === 'direita' ? 'text-right' : 'text-left'}`}
    >
      <button
        type="button"
        onClick={() => props.aoOrdenar(props.coluna)}
        className={`inline-flex min-h-10 items-center gap-1 rounded-controle hover:text-texto ${ativa ? 'text-texto' : ''}`}
      >
        {props.rotulo}
        <Icone nome={direcao === 'crescente' ? 'seta-cima' : direcao === 'decrescente' ? 'seta-baixo' : 'ordenar'} tamanho={16} />
        <span className="sr-only">
          {direcao ? `, ordenado em ordem ${direcao}` : ', ordenar'}
        </span>
      </button>
    </th>
  )
}

/** Os indicadores de uma família: o "resto por clique". Só mostra: nenhuma saída de dado (espinha 2.5). */
export function TabelaIndicadores({ titulo, linhas, aoAbrir, estado = 'ok' }: Propriedades) {
  const [ordem, setOrdem] = useState<{ coluna: Coluna; direcao: Direcao } | null>(null)

  const vazio = vazioDoEstado(estado)
  if (vazio !== null) return <EstadoVazio tipo={vazio} tamanho="secao" />
  if (linhas.length === 0) return <EstadoVazio tipo="sem-dado" tamanho="secao" />

  function ordenar(coluna: Coluna) {
    setOrdem((atual) =>
      atual?.coluna === coluna
        ? { coluna, direcao: atual.direcao === 'crescente' ? 'decrescente' : 'crescente' }
        : { coluna, direcao: coluna === 'valor' ? 'decrescente' : 'crescente' },
    )
  }

  const ordenadas =
    ordem === null
      ? linhas
      : ordem.coluna === 'valor'
        ? ordenarPorNumero(linhas, (l) => (temValor(l) ? l.valor : null), ordem.direcao)
        : ordenarPorTexto(linhas, (l) => l.nome, ordem.direcao)

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-corpo">
        <caption className="sr-only">{titulo}</caption>
        <thead className="cabecalho-fixo sticky top-0 z-fixo bg-superficie text-legenda text-suave">
          <tr>
            <Cabecalho coluna="nome" rotulo="Indicador" ordem={ordem} aoOrdenar={ordenar} />
            <Cabecalho coluna="valor" rotulo="Valor" ordem={ordem} aoOrdenar={ordenar} alinhar="direita" />
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Mediana
            </th>
            <th scope="col" className="px-4 py-2 text-left font-medium">
              Comparação
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">
              Meta
            </th>
            <th scope="col" className="px-4 py-2 text-left font-medium">
              Tendência
            </th>
            <th scope="col" className="px-4 py-2 text-left font-medium">
              Origem
            </th>
          </tr>
        </thead>
        <tbody>
          {ordenadas.map((linha) => {
            const comDado = temValor(linha)
            const tipo = vazioDoEstado(linha.estado)
            return (
              <tr key={linha.codigo} data-codigo={linha.codigo} className="border-t border-borda align-middle hover:bg-relevo">
                <th scope="row" className="max-w-md px-4 py-2 text-left font-normal">
                  {aoAbrir ? (
                    <button
                      type="button"
                      onClick={() => aoAbrir(linha.codigo)}
                      title={linha.definicao}
                      className="min-h-controle-p rounded-controle text-left font-medium leading-snug text-texto underline-offset-2 hover:underline"
                    >
                      {linha.nome}
                      <span className="sr-only"> — abrir o detalhe</span>
                    </button>
                  ) : (
                    <span title={linha.definicao} className="font-medium">{linha.nome}</span>
                  )}
                </th>
                <td className="px-4 py-2 text-right">
                  {comDado ? (
                    <span className="numero whitespace-nowrap font-semibold">{formatar(linha.valor, linha.formato)}</span>
                  ) : (
                    <Pilula tom="cinza" icone={tipo === 'aguardando-implantacao' ? 'ampulheta' : 'sem-dado'}>
                      {tipo && tipo !== 'carregando' ? TITULO_DO_VAZIO[tipo] : SEM_DADO}
                    </Pilula>
                  )}
                </td>
                <td className="numero px-4 py-2 text-right text-suave">
                  {comDado ? (linha.mediana != null ? formatar(linha.mediana, linha.formato) : '') : <TracoFantasma largura="2.5rem" />}
                </td>
                <td className="px-4 py-2">
                  {comDado ? linha.comparacao && <Comparacao {...linha.comparacao} /> : <TracoFantasma largura="5rem" />}
                </td>
                <td className="px-4 py-2 text-right text-legenda">
                  {linha.meta === undefined ? (
                    ''
                  ) : linha.meta === 'sua-meta' ? (
                    <span className="whitespace-nowrap font-semibold text-cinza-texto">{SUA_META}</span>
                  ) : (
                    <span className="numero">
                      {formatar(linha.meta.alvo, linha.formato)}
                      {comDado && linha.meta.atingido !== null && (
                        <span className="text-suave"> · {percentual(linha.meta.atingido, 0)}</span>
                      )}
                    </span>
                  )}
                </td>
                <td className="w-28 px-4 py-2">
                  {comDado ? (
                    linha.tendencia && <Tendencia pontos={linha.tendencia} rotulo={linha.nome} formato={linha.formato} altura={32} />
                  ) : (
                    <Silhueta tipo="linha" formato="selo" className="h-8 w-24" />
                  )}
                </td>
                <td className="px-4 py-2">
                  <SeloOrigem {...linha.origem} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
