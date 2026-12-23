// Os três blocos da linha do meio do painel: alertas do painel, tendência do número principal e
// saúde das fontes. Sem fonte ligada, cada um guarda o lugar em traço fantasma.
import { useState } from 'react'
import { ChipDeIcone } from '../design/ChipDeIcone'
import type { EstadoDoDado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { haQuantoTempo } from '../design/formato'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { MarcaDeExemplo } from '../design/MarcaDeExemplo'
import { Pilula } from '../design/Pilula'
import { SeletorEmPilulas } from '../design/SeletorEmPilulas'
import { Semaforo } from '../design/Semaforo'
import { Silhueta, TracoFantasma } from '../design/Silhueta'
import { Superficie } from '../design/Superficie'
import { Tendencia } from '../design/Tendencia'
import { FONTE_NAO_LIGADA, LUGAR_RESERVADO, vazioDoEstado } from '../design/textosDeEstado'
import { useExemplo } from '../exemplo/contexto'
import { codigoDaEntrada } from './codigos'
import { gruposDeAlerta, type Ficha } from './fichas'
import { naturezaDoNumero, nomeDaFonte } from './natureza'
import {
  contagemDeAlertas,
  contagemDeFontes,
  JANELAS_DA_TENDENCIA,
  maisFontes,
  NENHUM_ALERTA_ATIVO,
  NENHUMA_FONTE_LIGADA,
  SEM_ALERTA_PREVISTO,
  TITULO_DA_TENDENCIA,
  TITULO_DAS_FONTES,
  TITULO_DOS_ALERTAS_DO_PAINEL,
  VER_AS_REGRAS,
} from './textos'

function Titulo(props: { id: string; icone: NomeDoIcone; children: string; deExemplo?: boolean }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
      <ChipDeIcone icone={props.icone} tamanho="pequeno" />
      <h2 id={props.id} className="text-titulo font-semibold">
        {props.children}
      </h2>
      {props.deExemplo && <MarcaDeExemplo />}
    </div>
  )
}

const MAXIMO_DE_ALERTAS = 4

/** Os alertas que este painel vai disparar, pelo nome. As regras ficam na seção "Alertas previstos". */
export function AlertasDoPainel({ ficha, className = '' }: { ficha: Ficha; className?: string }) {
  const alertas = gruposDeAlerta(ficha).flatMap((grupo) => grupo.alertas)
  const id = `alertas-do-painel-${ficha.n}`
  return (
    <Superficie como="section" aria-labelledby={id} data-alertas-do-painel className={`flex flex-col gap-4 ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Titulo id={id} icone="sino">
          {TITULO_DOS_ALERTAS_DO_PAINEL}
        </Titulo>
        {alertas.length > 0 && <Pilula tom="neutro">{contagemDeAlertas(alertas.length)}</Pilula>}
      </div>
      {alertas.length === 0 ? (
        <p className="text-corpo text-suave">{SEM_ALERTA_PREVISTO}</p>
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-borda/60">
            {alertas.slice(0, MAXIMO_DE_ALERTAS).map((alerta) => (
              <li key={alerta.nome} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pilula border border-dashed border-borda-controle/70 text-suave">
                  <Icone nome="sino" tamanho={16} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-corpo font-medium" title={alerta.nome}>
                    {alerta.nome}
                  </span>
                  <span className="truncate text-legenda text-suave">chega: {alerta.quando}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-borda pt-3 text-legenda text-suave">
            <span>{NENHUM_ALERTA_ATIVO}</span>
            <a
              href={`#alertas-${ficha.n}`}
              className="inline-flex min-h-10 items-center gap-1 rounded-controle font-semibold text-destaque-texto underline-offset-2 hover:underline"
            >
              {VER_AS_REGRAS}
              <Icone nome="direita" tamanho={16} />
            </a>
          </p>
        </>
      )}
    </Superficie>
  )
}

type Janela = (typeof JANELAS_DA_TENDENCIA)[number]['id']

/** Tendência do primeiro número de entrada, com a janela em pílulas dentro do cartão. */
export function CartaoDeTendencia({ ficha, estado, className = '' }: { ficha: Ficha; estado: EstadoDoDado; className?: string }) {
  const exemplo = useExemplo()
  const [janela, setJanela] = useState<Janela>('30')
  const principal = ficha.entrada[0]
  const vazio = vazioDoEstado(estado)
  const id = `tendencia-${ficha.n}`
  const pontos = JANELAS_DA_TENDENCIA.find((j) => j.id === janela)?.pontos ?? 30
  const numero = exemplo && principal ? exemplo.numeroDeExemplo(codigoDaEntrada(ficha.n, 0), naturezaDoNumero(principal.nome, principal.o_que_e)) : null

  return (
    <Superficie como="section" aria-labelledby={id} data-tendencia-do-painel className={`flex flex-col gap-4 ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Titulo id={id} icone="tendencia" deExemplo={exemplo !== null}>
          {TITULO_DA_TENDENCIA}
        </Titulo>
        <SeletorEmPilulas rotulo="Janela da tendência" opcoes={JANELAS_DA_TENDENCIA} valor={janela} aoMudar={setJanela} />
      </div>
      {principal && (
        <p className="line-clamp-2 text-legenda text-suave" title={principal.nome}>
          {principal.nome}
        </p>
      )}
      <div className="mt-auto flex min-h-28 flex-col justify-end gap-3">
        {exemplo && numero && principal ? (
          <Tendencia
            pontos={exemplo.serieDeExemplo(`${codigoDaEntrada(ficha.n, 0)}:${janela}`, pontos, numero.valor)}
            rotulo={principal.nome}
            formato={numero.formato}
            sentido={numero.comparacao.sentido}
            largura={320}
            altura={120}
          />
        ) : (
          <>
            <Silhueta tipo="linha" className="h-28 w-full" />
            {vazio && vazio !== 'carregando' && <EstadoVazio tipo={vazio} tamanho="marca" />}
          </>
        )}
      </div>
    </Superficie>
  )
}

const MAXIMO_DE_FONTES = 6

/** As fontes previstas na ficha, uma por linha, com a hora da última leitura quando houver. */
export function SaudeDasFontes({ ficha, className = '' }: { ficha: Ficha; className?: string }) {
  const exemplo = useExemplo()
  const id = `fontes-${ficha.n}`
  const nomes = ficha.fontes.map(nomeDaFonte)
  const visiveis = nomes.slice(0, MAXIMO_DE_FONTES)
  const restantes = nomes.length - visiveis.length

  return (
    <Superficie como="section" aria-labelledby={id} data-saude-das-fontes className={`flex flex-col gap-4 ${className}`.trim()}>
      <Titulo id={id} icone="pulso" deExemplo={exemplo !== null}>
        {TITULO_DAS_FONTES}
      </Titulo>
      <ul className="flex flex-col gap-2.5">
        {visiveis.map((nome) => (
          <li key={nome} className="flex items-center gap-2.5">
            {exemplo ? (
              <Semaforo cor={exemplo.semaforoDeExemplo(`fonte:${nome}`) === 'vermelho' ? 'amarelo' : 'verde'} compacto />
            ) : (
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-pilula border border-dashed border-borda-controle" />
            )}
            <span className="min-w-0 flex-1 truncate text-corpo font-medium" title={nome}>
              {nome}
            </span>
            {exemplo ? (
              <span className="shrink-0 text-legenda text-suave">{haQuantoTempo(exemplo.atualizacaoDeExemplo(nome))}</span>
            ) : (
              <TracoFantasma largura="3rem" />
            )}
          </li>
        ))}
        {restantes > 0 && <li className="text-legenda text-suave">{maisFontes(restantes)}</li>}
      </ul>
      <p className="mt-auto flex items-center gap-1.5 border-t border-borda pt-3 text-legenda text-suave">
        <Icone nome="fonte" tamanho={16} />
        {contagemDeFontes(nomes.length)}
        {!exemplo && <span>· {nomes.length === 0 ? FONTE_NAO_LIGADA : NENHUMA_FONTE_LIGADA}</span>}
      </p>
      {!exemplo && <span className="sr-only">{LUGAR_RESERVADO}</span>}
    </Superficie>
  )
}
