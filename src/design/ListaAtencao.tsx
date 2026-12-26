import { AvisoDeFrescor } from './AvisoDeFrescor'
import { CabecalhoDeBloco } from './CabecalhoDeBloco'
import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
import { CLASSE_DO_TOM, TEXTO_DO_TOM, TOM_DA_GRAVIDADE, type EstadoDoDado, type Gravidade } from './estado'
import { dataHora, haQuantoTempo } from './formato'
import { avaliacaoParada, naoAtualizado, semAvaliacaoDesde } from './frescor'
import type { NomeDoIcone } from './icones'
import { LinhaDeLista } from './LinhaDeLista'
import { umPorChave } from './ordenacao'
import { Pilula } from './Pilula'
import { TracoFantasma } from './Silhueta'
import { Superficie } from './Superficie'
import { LUGAR_RESERVADO, MAXIMO_DE_ATENCAO, NADA_PEDE_ATENCAO, SEM_DADO, TITULO_DA_ATENCAO, vazioDoEstado } from './textosDeEstado'

export interface ItemDeAtencao {
  id: string
  /** Um item por causa: dois itens com a mesma causa viram um (vale o primeiro recebido). */
  causa: string
  titulo: string
  detalhe: string
  /** Área ou painel de onde veio. */
  area: string
  gravidade: Gravidade
  desde: Date | string | null
  /** Abre o item no sistema dono, em aba nova. É a única ação: nada some por "lido". */
  referenciaAbrir?: string | null
  /** Quadro de tarefas do sistema dono: o painel não grava nada, só abre (Q57). */
  delegarEm?: string | null
}

interface Propriedades {
  itens: readonly ItemDeAtencao[]
  /** Hora da última avaliação dos alertas. Sem ela, lista vazia não é "tudo certo": é ausência de dado. */
  avaliadoEm?: Date | string | null
  estado?: EstadoDoDado
  /** Abre a lista completa de alertas. */
  aoVerAlertas?: () => void
  agora?: Date
  /** A releitura falhou: hora da última que deu certo. */
  semAtualizacaoDesde?: Date | null
  /** Itens do modo de exemplo: o bloco leva a marca "exemplo". */
  deExemplo?: boolean
  className?: string
}

/** Larguras fixas das linhas fantasma: só a forma da lista. */
const LINHAS_FANTASMA = [
  ['58%', '34%'],
  ['44%', '52%'],
  ['66%', '28%'],
  ['50%', '40%'],
] as const

/** A lista que vai existir, em traço parado: bolinha, duas linhas e o botão. Só decoração. */
function ListaFantasma() {
  return (
    <ul aria-hidden="true" data-lista-fantasma className="flex flex-col divide-y divide-borda/60">
      {LINHAS_FANTASMA.map(([titulo, detalhe], i) => (
        <li key={i} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <span className="h-10 w-10 shrink-0 rounded-pilula border border-dashed border-borda-controle/60" />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <TracoFantasma largura={titulo} />
            <TracoFantasma largura={detalhe} />
          </span>
          <span className="hidden h-8 w-24 shrink-0 rounded-controle border border-dashed border-borda-controle/60 sm:block" />
        </li>
      ))}
    </ul>
  )
}

const ICONE: Record<Gravidade, NomeDoIcone> = { critica: 'critico', atencao: 'atencao', informativa: 'info' }
const PALAVRA: Record<Gravidade, string> = { critica: 'crítico', atencao: 'atenção', informativa: 'informativo' }
const ORDEM: Gravidade[] = ['critica', 'atencao', 'informativa']

/** "Precisa da sua atenção": no máximo 7 itens, um por causa. */
export function ListaAtencao({ itens, avaliadoEm, estado = 'ok', aoVerAlertas, agora, semAtualizacaoDesde, deExemplo = false, className = '' }: Propriedades) {
  // Exemplo não envelhece; sem acesso ou sem leitura nenhuma, o próprio estado já diz.
  const parada = !deExemplo && estado !== 'erro' && estado !== 'sem-permissao' && avaliacaoParada(avaliadoEm, agora)
  const semFrescor = parada || Boolean(semAtualizacaoDesde)
  const vazio = vazioDoEstado(estado)
  // Há o que esperar (a fonte ainda não foi ligada): guarda o lugar da lista em traço fantasma.
  const reservado = vazio === 'aguardando-implantacao' || vazio === 'historico-em-formacao' || vazio === 'sem-dado'
  const unicos = umPorChave(itens, (item) => item.causa)
  const visiveis = unicos.slice(0, MAXIMO_DE_ATENCAO)
  const restantes = unicos.length - visiveis.length
  const pior = ORDEM.find((gravidade) => unicos.some((item) => item.gravidade === gravidade))

  return (
    <Superficie como="section" aria-label={TITULO_DA_ATENCAO} className={`flex flex-col gap-3 ${className}`.trim()}>
      <CabecalhoDeBloco icone="sino" titulo={TITULO_DA_ATENCAO} deExemplo={deExemplo}>
        {reservado && vazio && <EstadoVazio tipo={vazio} tamanho="marca" />}
        {vazio === null && unicos.length > 0 && pior && (
          <p data-contagem className={`text-corpo font-semibold ${TEXTO_DO_TOM[TOM_DA_GRAVIDADE[pior]]}`}>
            <span className="numero">{unicos.length}</span> {unicos.length === 1 ? 'precisa de ação' : 'precisam de ação'}
          </p>
        )}
      </CabecalhoDeBloco>

      {semAtualizacaoDesde && <AvisoDeFrescor>{naoAtualizado(semAtualizacaoDesde)}</AvisoDeFrescor>}
      {parada && avaliadoEm && <AvisoDeFrescor>{semAvaliacaoDesde(avaliadoEm)}</AvisoDeFrescor>}

      {reservado ? (
        <>
          <ListaFantasma />
          <p className="text-legenda text-suave">{LUGAR_RESERVADO}</p>
        </>
      ) : vazio !== null ? (
        <EstadoVazio tipo={vazio} tamanho="secao" />
      ) : unicos.length === 0 ? (
        // Lista vazia só é "nada pede atenção" com leitura e avaliação em dia.
        semFrescor ? null : avaliadoEm ? (
          <p data-lista-vazia className="flex flex-wrap items-center gap-2 py-4 text-corpo text-suave">
            <Icone nome="info" tamanho={16} />
            {NADA_PEDE_ATENCAO}
            <span className="text-legenda">· última avaliação {dataHora(avaliadoEm)}</span>
          </p>
        ) : (
          <EstadoVazio tipo="sem-dado" tamanho="secao" titulo={SEM_DADO} detalhe="os alertas ainda não foram avaliados" />
        )
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {visiveis.map((item) => {
              const tom = TOM_DA_GRAVIDADE[item.gravidade]
              return (
                <LinhaDeLista
                  key={item.id}
                  data-causa={item.causa}
                  marca={
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-pilula ${CLASSE_DO_TOM[tom]}`}
                    >
                      <Icone nome={ICONE[item.gravidade]} tamanho={16} />
                    </span>
                  }
                  acao={
                    <>
                      <Pilula tom="neutro" className="hidden 2xl:inline-flex">
                        {item.area}
                      </Pilula>
                      {item.referenciaAbrir && /^https?:\/\//i.test(item.referenciaAbrir) && (
                        <a href={item.referenciaAbrir} target="_blank" rel="noopener noreferrer" className="botao-leve shrink-0 px-3 text-legenda">
                          Abrir no sistema de origem
                          <Icone nome="abrir-fora" tamanho={16} />
                          <span className="sr-only">: {item.titulo} (abre em outra aba)</span>
                        </a>
                      )}
                      {item.delegarEm && /^https:\/\//i.test(item.delegarEm) && (
                        <a href={item.delegarEm} target="_blank" rel="noopener noreferrer" className="botao-leve shrink-0 px-3 text-legenda">
                          Delegar
                          <Icone nome="abrir-fora" tamanho={16} />
                          <span className="sr-only">: {item.titulo} (abre o quadro de tarefas em outra aba)</span>
                        </a>
                      )}
                    </>
                  }
                >
                  <p title={item.titulo} className="line-clamp-2 text-corpo font-medium leading-tight">
                    {item.titulo}
                  </p>
                  <p className={`mt-1 text-legenda leading-tight ${TEXTO_DO_TOM[tom]}`}>
                    <span className="font-semibold">{PALAVRA[item.gravidade]}</span>
                    {/* Sem largura para a pílula da área, ela vem escrita aqui. */}
                    <span className="2xl:hidden"> · {item.area}</span> · {item.detalhe}
                    {item.desde && <span> · {haQuantoTempo(item.desde, agora)}</span>}
                  </p>
                </LinhaDeLista>
              )
            })}
          </ul>
          {(restantes > 0 || aoVerAlertas) && (
            <div className="flex items-center justify-end gap-3 border-t border-borda pt-3 text-legenda text-suave">
              {restantes > 0 && (
                <span data-restantes>
                  mais <span className="numero">{restantes}</span> em Alertas
                </span>
              )}
              {aoVerAlertas && (
                <button
                  type="button"
                  onClick={aoVerAlertas}
                  className="inline-flex min-h-10 items-center gap-1 rounded-controle px-2 font-semibold text-destaque-texto underline-offset-2 hover:underline"
                >
                  Ver alertas
                  <Icone nome="direita" tamanho={16} />
                </button>
              )}
            </div>
          )}
        </>
      )}
    </Superficie>
  )
}
