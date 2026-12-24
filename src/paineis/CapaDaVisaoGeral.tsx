// A capa do painel 01: a barra do mês, o semáforo das áreas e a jornada do pedido.
// Enquanto nenhuma fonte está ligada, os três aparecem em traço fantasma — nenhum número é escrito.
import { useBuscaDoRecorte, useRecorte } from '../dados/useRecorte'
import { temBanco, ultimaBoaDeQuemFalhou } from '../dados/leituraDoMotor'
import { corDoPainel, situacaoDoSemaforo, useSemaforo } from '../dados/useSemaforo'
import { Link } from 'react-router-dom'
import { AvisoDeFrescor } from '../design/AvisoDeFrescor'
import { BarraDeMeta } from '../design/BarraDeMeta'
import { ChipDeIcone } from '../design/ChipDeIcone'
import type { EstadoDoDado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { naoAtualizado, recalculoParado, SEM_RECALCULO_REGISTRADO, semRecalculoDesde } from '../design/frescor'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { iconeDoPainel } from '../design/iconesDosPaineis'
import { MarcaDeExemplo } from '../design/MarcaDeExemplo'
import { Semaforo } from '../design/Semaforo'
import { Silhueta } from '../design/Silhueta'
import { Superficie } from '../design/Superficie'
import { Tendencia } from '../design/Tendencia'
import { LUGAR_RESERVADO, vazioDoEstado } from '../design/textosDeEstado'
import { TrilhaDeEtapas } from '../design/TrilhaDeEtapas'
import { useExemplo } from '../exemplo/contexto'
import { estadoSemNumero } from './dadosReais'
import type { Ficha, PainelDoCatalogo } from './fichas'
import { etapasDaJornada } from './natureza'
import { ABRIR_O_PAINEL, TITULO_DA_JORNADA, TITULO_DAS_AREAS, TITULO_DO_MES } from './textos'

interface Propriedades {
  ficha: Ficha
  /** Os outros painéis que a pessoa pode abrir: cada um vira um cartão do semáforo das áreas. */
  areas: readonly PainelDoCatalogo[]
  estado: EstadoDoDado
}

function Cabecalho(props: { id: string; icone: NomeDoIcone; titulo: string; estado: EstadoDoDado; deExemplo: boolean; aviso?: string | null }) {
  const vazio = vazioDoEstado(props.estado)
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <ChipDeIcone icone={props.icone} tamanho="medio" />
        <h2 id={props.id} className="text-titulo font-semibold">
          {props.titulo}
        </h2>
        {props.deExemplo && <MarcaDeExemplo />}
      </div>
      {!props.deExemplo && vazio && <EstadoVazio tipo={vazio} tamanho="marca" />}
      {props.aviso && <AvisoDeFrescor>{props.aviso}</AvisoDeFrescor>}
    </div>
  )
}

export function CapaDaVisaoGeral({ ficha, areas, estado }: Propriedades) {
  const exemplo = useExemplo()
  const recorteNaUrl = useBuscaDoRecorte()
  const { empresa } = useRecorte().recorte
  const efetivo: EstadoDoDado = exemplo ? 'ok' : estado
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
  const mes = exemplo?.barraDoMesDeExemplo()
  const jornada = exemplo?.jornadaDeExemplo(etapas.length)

  return (
    <div data-capa className="contents">
      <div className="grade-3">
        <Superficie como="section" aria-labelledby="capa-mes" className="flex flex-col gap-4">
          <Cabecalho id="capa-mes" icone="dinheiro" titulo={TITULO_DO_MES} estado={estado} deExemplo={exemplo !== null} />
          <BarraDeMeta
            rotulo={TITULO_DO_MES}
            forma="rosca"
            partes={[
              { rotulo: 'Faturado', valor: mes?.faturado ?? null },
              { rotulo: 'Já garantido', valor: mes?.garantido ?? null },
              { rotulo: 'Previsto', valor: mes?.previsto ?? null },
            ]}
            meta={mes?.meta ?? null}
            estado={efetivo}
          />
          {/* O dia a dia do mês, por baixo da rosca. */}
          <div className="relative mt-auto flex min-h-16 flex-1 flex-col justify-end gap-2">
            {exemplo && mes ? (
              <Tendencia pontos={exemplo.serieDeExemplo('dia-a-dia-do-mes', 23, mes.faturado / 12)} rotulo="Faturado por dia" formato="moeda-curta" variante="barras" preencher grade />
            ) : (
              <>
                <Silhueta tipo="barras" className="min-h-14 w-full flex-1" />
                <p className="text-legenda text-suave">{LUGAR_RESERVADO}</p>
              </>
            )}
          </div>
        </Superficie>

        <Superficie como="section" aria-labelledby="capa-areas" className="flex flex-col gap-3 [container-type:inline-size]">
          <Cabecalho
            id="capa-areas"
            icone="visao-geral"
            titulo={TITULO_DAS_AREAS}
            estado={estadoDasAreas}
            deExemplo={exemplo !== null}
            aviso={ultimaBoa ? naoAtualizado(ultimaBoa) : semRecalculo}
          />
          <ul data-areas className="grid flex-1 grid-cols-2 gap-2 [@container(min-width:420px)]:grid-cols-3">
            {areas.map((area) => (
              <li key={area.slug} className="flex">
                <Link
                  to={`/painel/${area.slug}${recorteNaUrl(area.n)}`}
                  data-area={area.slug}
                  className="linha-de-lista group flex min-h-[5.25rem] flex-1 flex-col justify-between gap-3 p-2.5 hover:bg-realce"
                >
                  <span className="flex items-center justify-between gap-2">
                    <ChipDeIcone icone={iconeDoPainel(area.slug)} tamanho="medio" />
                    <Semaforo cor={exemplo ? exemplo.semaforoDeExemplo(area.slug) : corDoPainel(semaforo.dados.cores, area.n, empresa)?.cor} />
                  </span>
                  <span className="flex items-center justify-between gap-1 px-1 text-[0.90625rem] font-medium leading-tight">
                    <span className="min-w-0 truncate">{area.nome}</span>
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
          <Cabecalho id="capa-jornada" icone="jornada" titulo={TITULO_DA_JORNADA} estado={estado} deExemplo={exemplo !== null} />
          <TrilhaDeEtapas
            rotulo={TITULO_DA_JORNADA}
            estado={efetivo}
            etapas={etapas.map((nome, i) => ({
              nome,
              quantidade: jornada?.[i]?.quantidade ?? null,
              proporcao: jornada?.[i]?.proporcao ?? null,
              gargalo: jornada?.[i]?.gargalo ?? false,
            }))}
          />
        </Superficie>
      )}
    </div>
  )
}
