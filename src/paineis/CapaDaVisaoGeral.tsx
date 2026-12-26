// A capa do painel 01: a barra do mês, o semáforo das áreas e a jornada do pedido.
// Enquanto nenhuma fonte está ligada, os três aparecem em traço fantasma — nenhum número é escrito.
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { useFaturadoPorDia } from '../dados/useFaturadoPorDia'
import { useJornada } from '../dados/useJornada'
import { useBuscaDoRecorte, useRecorte, type Recorte } from '../dados/useRecorte'
import { temBanco, ultimaBoaDeQuemFalhou } from '../dados/leituraDoMotor'
import { corDoPainel, situacaoDoSemaforo, useSemaforo } from '../dados/useSemaforo'
import { Link } from 'react-router-dom'
import { AvisoDeFrescor } from '../design/AvisoDeFrescor'
import { BarraDeMeta } from '../design/BarraDeMeta'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import { ChipDeIcone } from '../design/ChipDeIcone'
import type { EstadoDoDado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { formatar } from '../design/formato'
import { naoAtualizado, recalculoParado, SEM_RECALCULO_REGISTRADO, semRecalculoDesde } from '../design/frescor'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { iconeDoPainel } from '../design/iconesDosPaineis'
import { SeloOrigem } from '../design/SeloOrigem'
import { Semaforo } from '../design/Semaforo'
import { Silhueta } from '../design/Silhueta'
import { Superficie } from '../design/Superficie'
import { Tendencia } from '../design/Tendencia'
import { LUGAR_RESERVADO, vazioDoEstado } from '../design/textosDeEstado'
import { TrilhaDeEtapas } from '../design/TrilhaDeEtapas'
import { useExemplo } from '../exemplo/contexto'
import { barraDoMes } from './barraDoMes'
import { estadoSemNumero, type ContextoDaLeitura } from './dadosReais'
import type { Ficha, PainelDoCatalogo } from './fichas'
import { trilhaDaJornada } from './jornada'
import { pontosPorDia } from './pontosPorDia'
import { etapasDaJornada } from './natureza'
import { ABRIR_O_PAINEL, ETAPAS_COM_OUTRO_NOME, FATURADO_ACUMULADO, HISTORICO_NAO_LIDO, SO_O_MES_CORRENTE, TITULO_DA_JORNADA, TITULO_DAS_AREAS, TITULO_DO_MES } from './textos'

interface Propriedades {
  ficha: Ficha
  /** Os outros painéis que a pessoa pode abrir: cada um vira um cartão do semáforo das áreas. */
  areas: readonly PainelDoCatalogo[]
  estado: EstadoDoDado
  /** Os indicadores do painel no recorte da tela. */
  numeros: ReadonlyMap<string, NumeroDoPainel>
  leitura: ContextoDaLeitura
  /** O filtro que vale neste painel. */
  recorte: Recorte
  /** O período escolhido é o mês corrente, que é o único de que a barra fala. */
  mesCorrente: boolean
}

/** Cabeçalho de bloco da capa: o estado da leitura e o aviso de cor velha ficam à direita. */
function TopoDoBloco(props: { id: string; icone: NomeDoIcone; titulo: string; estado: EstadoDoDado; deExemplo: boolean; aviso?: string | null }) {
  const vazio = vazioDoEstado(props.estado)
  return (
    <CabecalhoDeBloco id={props.id} icone={props.icone} titulo={props.titulo} deExemplo={props.deExemplo}>
      {!props.deExemplo && vazio && <EstadoVazio tipo={vazio} tamanho="marca" />}
      {props.aviso && <AvisoDeFrescor>{props.aviso}</AvisoDeFrescor>}
    </CabecalhoDeBloco>
  )
}

export function CapaDaVisaoGeral({ ficha, areas, estado, numeros, leitura, mesCorrente, recorte }: Propriedades) {
  const exemplo = useExemplo()
  const recorteNaUrl = useBuscaDoRecorte()
  const { empresa } = useRecorte().recorte
  // Cor de cada área lida do motor; no modo de exemplo nada é consultado. Sem linha, o semáforo fica cinza ("sem dado").
  const semaforo = useSemaforo(exemplo === null)
  // O selo do cabeçalho diz o que houve com a leitura das cores, e não o estado geral do painel.
  const ultimaBoa = exemplo ? null : ultimaBoaDeQuemFalhou(semaforo)
  const situacaoDasCores = ultimaBoa ? situacaoDoSemaforo(semaforo.dados) : semaforo.situacao
  const estadoDasAreas = situacaoDasCores === 'pronto' ? 'ok' : estadoSemNumero(situacaoDasCores, estado, temBanco)
  // Cor calculada com o recálculo parado é cor velha, mesmo com a leitura da tela em dia.
  const motor = exemplo ? null : semaforo.dados.motor
  const semRecalculo = !motor
    ? null
    : motor.recalculadoEm
      ? recalculoParado(motor.recalculadoEm)
        ? semRecalculoDesde(motor.recalculadoEm)
        : null
      : semaforo.dados.cores.some((c) => c.cor !== 'cinza')
        ? SEM_RECALCULO_REGISTRADO
        : null
  const etapas = etapasDaJornada(ficha)
  const deExemplo = exemplo?.barraDoMesDeExemplo()
  const real = !deExemplo && mesCorrente ? barraDoMes(numeros, leitura) : null
  const mes = deExemplo
    ? {
        meta: deExemplo.meta,
        partes: [
          { rotulo: 'Faturado', valor: deExemplo.faturado },
          { rotulo: 'Já garantido', valor: deExemplo.garantido },
          { rotulo: 'Previsto', valor: deExemplo.previsto },
        ],
      }
    : (real ?? barraDoMes(new Map()))
  const estadoDoMes: EstadoDoDado = deExemplo ? 'ok' : (real?.faturado?.estado ?? estado)
  const jornada = exemplo?.jornadaDeExemplo(etapas.length)
  const porDia = useFaturadoPorDia(exemplo === null && temBanco && mesCorrente, recorte)
  // Um ponto só não faz desenho: fica o lugar guardado até haver dois dias.
  const dias = !exemplo && mesCorrente && porDia.dados.length > 1 ? pontosPorDia(porDia.dados, 1) : []
  const porEtapa = useJornada(exemplo === null && temBanco, recorte)
  const trilha = trilhaDaJornada(etapas, exemplo ? [] : porEtapa.dados)
  const origemDaTrilha = exemplo ? undefined : porEtapa.dados[0]
  const estadoDaTrilha: EstadoDoDado = exemplo || origemDaTrilha ? 'ok' : porEtapa.situacao === 'erro' ? 'erro' : estado

  return (
    <div data-capa className="contents">
      <div className="grade-3">
        <Superficie como="section" aria-labelledby="capa-mes" className="flex flex-col gap-4">
          <TopoDoBloco id="capa-mes" icone="dinheiro" titulo={TITULO_DO_MES} estado={estado} deExemplo={exemplo !== null} />
          <BarraDeMeta rotulo={TITULO_DO_MES} forma="rosca" partes={mes.partes} meta={mes.meta} estado={estadoDoMes} parcial />
          {real?.faturado?.origem && <SeloOrigem {...real.faturado.origem} />}
          {!exemplo && !mesCorrente && <p className="text-legenda text-suave">{SO_O_MES_CORRENTE}</p>}
          {/* O dia a dia do mês, por baixo da rosca. */}
          <div className="relative mt-auto flex min-h-16 flex-1 flex-col justify-end gap-2">
            {exemplo && deExemplo ? (
              <Tendencia pontos={exemplo.serieDeExemplo('dia-a-dia-do-mes', 23, deExemplo.faturado / 12)} rotulo="Faturado por dia" formato="moeda-curta" variante="barras" preencher grade />
            ) : dias.length > 0 ? (
              <>
                <div data-faturado-por-dia className="relative min-h-14 flex-1">
                  <Tendencia pontos={dias} rotulo={FATURADO_ACUMULADO} formato="moeda-curta" variante="barras" preencher grade />
                </div>
                <p className="text-legenda text-suave">{FATURADO_ACUMULADO}</p>
              </>
            ) : (
              <>
                <Silhueta tipo="barras" className="min-h-14 w-full flex-1" />
                <p className="text-legenda text-suave">{porDia.situacao === 'erro' && mesCorrente ? HISTORICO_NAO_LIDO : LUGAR_RESERVADO}</p>
              </>
            )}
          </div>
        </Superficie>

        <Superficie como="section" aria-labelledby="capa-areas" className="flex flex-col gap-3 [container-type:inline-size]">
          <TopoDoBloco
            id="capa-areas"
            icone="visao-geral"
            titulo={TITULO_DAS_AREAS}
            estado={estadoDasAreas}
            deExemplo={exemplo !== null}
            aviso={ultimaBoa ? naoAtualizado(ultimaBoa) : semRecalculo}
          />
          <ul data-areas className="grid flex-1 grid-cols-1 gap-2 [@container(min-width:280px)]:grid-cols-2 [@container(min-width:420px)]:grid-cols-3">
            {areas.map((area) => (
              <li key={area.slug} className="flex">
                <Link
                  to={`/painel/${area.slug}${recorteNaUrl(area.n)}`}
                  data-area={area.slug}
                  className="linha-de-lista group flex min-h-20 flex-1 flex-col justify-between gap-3 p-3 hover:bg-realce"
                >
                  <span className="flex items-center justify-between gap-2">
                    <ChipDeIcone icone={iconeDoPainel(area.slug)} tamanho="pequeno" />
                    <Semaforo cor={exemplo ? exemplo.semaforoDeExemplo(area.slug) : corDoPainel(semaforo.dados.cores, area.n, empresa)?.cor} />
                  </span>
                  <span className="flex items-center justify-between gap-1 px-1 text-corpo font-medium leading-tight">
                    <span title={area.nome} className="min-w-0 truncate">
                      {area.nome}
                    </span>
                    <span className="shrink-0 text-suave group-hover:text-destaque-texto">
                      <Icone nome="direita" tamanho={16} />
                    </span>
                    <span className="sr-only">
                      {' '}
                      — {ABRIR_O_PAINEL} {area.nome}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Superficie>
      </div>

      {etapas.length > 0 && (
        <Superficie como="section" aria-labelledby="capa-jornada" className="flex flex-col gap-4">
          <TopoDoBloco id="capa-jornada" icone="jornada" titulo={TITULO_DA_JORNADA} estado={estadoDaTrilha} deExemplo={exemplo !== null} />
          <TrilhaDeEtapas
            rotulo={TITULO_DA_JORNADA}
            estado={estadoDaTrilha}
            etapas={
              jornada
                ? etapas.map((nome, i) => ({ nome, quantidade: jornada[i]?.quantidade ?? null, proporcao: jornada[i]?.proporcao ?? null, gargalo: jornada[i]?.gargalo ?? false }))
                : trilha.etapas
            }
          />
          {trilha.fora.length > 0 && (
            <p className="text-legenda text-suave" data-etapas-fora>
              {ETAPAS_COM_OUTRO_NOME} {trilha.fora.map((l) => `${l.rotulo} (${formatar(l.valor, 'inteiro')})`).join(', ')}.
            </p>
          )}
          {origemDaTrilha && (
            <SeloOrigem fonte={origemDaTrilha.fonte} atualizadoEm={origemDaTrilha.geradoEm} referenciaAbrir={origemDaTrilha.referenciaAbrir} semAtualizacaoDesde={ultimaBoaDeQuemFalhou(porEtapa)} />
          )}
        </Superficie>
      )}
    </div>
  )
}
