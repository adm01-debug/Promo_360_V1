// "Posso confiar?" (etapa 223): o verso de todos os cartões de previsão. Abre por clique; não é um painel da lista.
import { lerConfianca, useConfianca, type ConfiancaLida } from '../dados/usePrevisoes'
import { CabecalhoDoDetalhe } from '../detalhe/Cabecalho'
import { EstadoVazio } from '../design/EstadoVazio'
import { percentual } from '../design/formato'
import { Pilula } from '../design/Pilula'
import { Superficie } from '../design/Superficie'
import { TITULO_DO_VAZIO } from '../design/textosDeEstado'
import { useTituloDaPagina } from '../useTituloDaPagina'
import {
  ACERTO_POUCO, degrauEmPalavras, horizonteEmPalavras, LIVRO_NAO_PUBLICADO, NOTA_DA_CONFIANCA, PIOR_QUE_SIMPLES, SEM_PREVISOES, TITULO_DA_CONFIANCA, viesEmPalavras,
} from './textos'

const COLUNAS = ['Previsão', 'Erro médio', 'Costuma', 'Faixa', 'Contra a conta simples', 'Mudou em 7 dias', 'Degrau']

/** O que a linha diz no lugar dos números que não existem. */
const semMedida = (l: ConfiancaLida) =>
  l.situacao === 'aguardando_implantacao' ? TITULO_DO_VAZIO['aguardando-implantacao'] : l.situacao === 'sem_dado' ? TITULO_DO_VAZIO['sem-dado'] : ACERTO_POUCO

function Linha({ l }: { l: ConfiancaLida }) {
  const medida = l.situacao === 'pronto'
  return (
    <tr data-codigo={l.codigo} className="border-t border-borda align-top">
      <th scope="row" className="min-w-56 px-4 py-3 text-left font-medium">
        {l.nome}
        {l.horizonte && <span className="text-suave"> · {horizonteEmPalavras(l.horizonte)}</span>}
        <span className="block text-legenda font-normal text-suave">Vale a previsão feita: {l.diaCompromisso}</span>
      </th>
      {medida ? (
        <>
          <td className="numero px-4 py-3">{percentual(l.erroPct, 0)}</td>
          <td className="px-4 py-3">{l.viesPct === null ? TITULO_DO_VAZIO['sem-dado'] : viesEmPalavras(l.viesPct, percentual(Math.abs(l.viesPct), 0))}</td>
          <td className="numero px-4 py-3">{l.faixaTotal === null ? 'sem faixa' : `acertou ${l.faixaDentro} de ${l.faixaTotal}`}</td>
          <td className="px-4 py-3">
            {l.ganhoSobreSimples === null ? (
              TITULO_DO_VAZIO['sem-dado']
            ) : l.piorQueSimples ? (
              <Pilula tom="ambar">{PIOR_QUE_SIMPLES}</Pilula>
            ) : (
              `erra ${percentual((1 - l.ganhoSobreSimples) * 100, 0)} menos`
            )}
          </td>
          <td className="numero px-4 py-3">{percentual(l.mudanca7dPct, 0)}</td>
        </>
      ) : (
        <td colSpan={5} className="px-4 py-3 text-cinza-texto">
          {semMedida(l)}
        </td>
      )}
      <td className="min-w-48 px-4 py-3">
        {l.degrau && <span className="font-medium">{degrauEmPalavras(l.degrau)}</span>}
        <span className="block text-legenda text-suave">{l.faltaParaSubir ?? `precisa de: ${l.dadoMinimo} (${l.dono})`}</span>
      </td>
    </tr>
  )
}

export function PossoConfiar({ ler = lerConfianca }: { ler?: typeof lerConfianca }) {
  useTituloDaPagina(TITULO_DA_CONFIANCA)
  const { situacao, dados, recarregar } = useConfianca(ler)
  return (
    <article className="mx-auto flex w-full max-w-conteudo flex-col gap-6">
      <CabecalhoDoDetalhe titulo={TITULO_DA_CONFIANCA} nota={NOTA_DA_CONFIANCA} />
      {situacao === 'carregando' && <EstadoVazio tipo="carregando" />}
      {situacao === 'sem_permissao' && <EstadoVazio tipo="sem-permissao" />}
      {situacao === 'aguardando_implantacao' && <EstadoVazio tipo="aguardando-implantacao" detalhe={LIVRO_NAO_PUBLICADO} />}
      {situacao === 'sem_dado' && <EstadoVazio tipo="sem-dado" detalhe={SEM_PREVISOES} />}
      {situacao === 'erro' && <EstadoVazio tipo="erro" tamanho={dados ? 'cartao' : 'secao'} acao={{ aoAcionar: recarregar }} />}
      {dados && dados.length > 0 && (
        <Superficie respiro="nenhum" className="overflow-hidden">
          <div role="region" aria-label={TITULO_DA_CONFIANCA} tabIndex={0} className="overflow-x-auto">
            <table className="w-full text-corpo">
              <thead>
                <tr>
                  {COLUNAS.map((c) => (
                    <th key={c} scope="col" className="whitespace-nowrap px-4 py-3 text-left text-legenda font-medium text-suave">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dados.map((l) => (
                  <Linha key={`${l.codigo}|${l.horizonte}`} l={l} />
                ))}
              </tbody>
            </table>
          </div>
        </Superficie>
      )}
    </article>
  )
}
