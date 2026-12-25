// Linha do pedido (etapa 210): onde o pedido espera, por etapa. Sem nome de pessoa.
import { useParams } from 'react-router-dom'
import { lerLinhaDoPedido, useLinhaDoPedido } from '../dados/useDetalhe'
import { EstadoVazio } from '../design/EstadoVazio'
import { LinhaDoPedido } from '../design/LinhaDoPedido'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { useTituloDaPagina } from '../useTituloDaPagina'
import { CabecalhoDoDetalhe } from './Cabecalho'
import { FALTA_A_FUNCAO, NOTA_DO_PEDIDO, SEM_ETAPAS, TITULO_DO_PEDIDO } from './textos'

export function PaginaDoPedido({ ler = lerLinhaDoPedido }: { ler?: typeof lerLinhaDoPedido }) {
  const { chave = '' } = useParams()
  useTituloDaPagina(TITULO_DO_PEDIDO)
  const { situacao, dados: etapas, recarregar } = useLinhaDoPedido(chave, ler)

  return (
    <article className="mx-auto flex w-full max-w-conteudo flex-col gap-6">
      <CabecalhoDoDetalhe titulo={TITULO_DO_PEDIDO} nota={NOTA_DO_PEDIDO}>
        <p className="text-corpo">
          Pedido <span className="numero font-semibold">{chave}</span>
        </p>
      </CabecalhoDoDetalhe>
      <Superficie className="flex flex-col gap-4">
        {situacao === 'carregando' && <EstadoVazio tipo="carregando" />}
        {situacao === 'sem_permissao' && <EstadoVazio tipo="sem-permissao" />}
        {situacao === 'aguardando_implantacao' && <EstadoVazio tipo="aguardando-implantacao" detalhe={FALTA_A_FUNCAO} />}
        {situacao === 'erro' && <EstadoVazio tipo="erro" tamanho={etapas ? 'cartao' : 'secao'} acao={{ aoAcionar: recarregar }} />}
        {situacao === 'sem_dado' && <EstadoVazio tipo="sem-dado" detalhe={SEM_ETAPAS} />}
        {etapas && etapas.length > 0 && (
          <>
            <LinhaDoPedido rotulo={`${TITULO_DO_PEDIDO} ${chave}`} etapas={etapas.map((e) => ({ ...e, nome: e.rotulo, estado: 'ok' as const }))} />
            <ul aria-label="De onde veio cada etapa" className="flex flex-wrap gap-x-6 gap-y-2 border-t border-borda pt-3 text-legenda text-suave">
              {etapas.map((e) => (
                <li key={e.etapa} className="flex items-center gap-2">
                  {e.rotulo}
                  <SeloOrigem fonte={e.fonte} atualizadoEm={e.geradoEm} referenciaAbrir={e.referenciaAbrir} />
                </li>
              ))}
            </ul>
          </>
        )}
      </Superficie>
    </article>
  )
}
