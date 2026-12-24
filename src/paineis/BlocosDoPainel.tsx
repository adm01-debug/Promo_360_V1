// Os três blocos da linha do meio do painel: alertas do painel, tendência do número principal e
// saúde das fontes. Sem fonte ligada, cada um guarda o lugar em traço fantasma.
import { useContext, useState } from 'react'
import { ContextoDeAcesso } from '../auth/contexto'
import { podeVerPainel } from '../auth/permissoes'
import { temBanco } from '../dados/leituraDoMotor'
import { useSaudeFontes } from '../dados/useSaudeFontes'
import { AvisoDeFrescor } from '../design/AvisoDeFrescor'
import { ChipDeIcone } from '../design/ChipDeIcone'
import type { EstadoDoDado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { formatar, haQuantoTempo, partesDoValor } from '../design/formato'
import { avaliacaoParada, naoAtualizado, semAvaliacaoDesde } from '../design/frescor'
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
import { codigosDaFonte, estaLigada, situacaoDaLinha } from './fontesDaFicha'
import { gruposDeAlerta, type Ficha } from './fichas'
import { naturezaDoNumero, nomeDaFonte } from './natureza'
import { alertasAtivosAgora } from './dadosReais'
import {
  contagemDeAlertas,
  contagemDeFontes,
  FONTES_SO_PARA_SISTEMAS,
  LENDO_AS_FONTES,
  SEM_LEITURA_DAS_FONTES,
  sistemasLigados,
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
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
      <ChipDeIcone icone={props.icone} tamanho="medio" />
      <h2 id={props.id} className="text-titulo font-semibold">
        {props.children}
      </h2>
      {props.deExemplo && <MarcaDeExemplo />}
    </div>
  )
}

const MAXIMO_DE_ALERTAS = 4

/** Os alertas que este painel vai disparar, pelo nome. As regras ficam na seção "Alertas previstos". */
export function AlertasDoPainel({
  ficha,
  ativos = null,
  falhou = false,
  semAtualizacaoDesde,
  avaliadoEm,
  className = '',
}: {
  ficha: Ficha
  /** Alertas ativos na última leitura boa do motor. `null` = sem leitura. */
  ativos?: number | null
  /** A leitura falhou sem nunca ter dado certo. */
  falhou?: boolean
  semAtualizacaoDesde?: Date | null
  avaliadoEm?: string | null
  className?: string
}) {
  const parada = avaliacaoParada(avaliadoEm)
  // "Nenhum ativo" só com leitura e avaliação em dia: silêncio não é saúde.
  const semFrescor = falhou || parada || Boolean(semAtualizacaoDesde)
  const alertas = gruposDeAlerta(ficha).flatMap((grupo) => grupo.alertas)
  const id = `alertas-do-painel-${ficha.n}`
  return (
    <Superficie como="section" aria-labelledby={id} data-alertas-do-painel className={`flex flex-col gap-3 ${className}`.trim()}>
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
          {falhou && <EstadoVazio tipo="erro" tamanho="marca" />}
          {semAtualizacaoDesde && <AvisoDeFrescor>{naoAtualizado(semAtualizacaoDesde)}</AvisoDeFrescor>}
          {parada && avaliadoEm && <AvisoDeFrescor>{semAvaliacaoDesde(avaliadoEm)}</AvisoDeFrescor>}
          <ul className="flex flex-col gap-2">
            {alertas.slice(0, MAXIMO_DE_ALERTAS).map((alerta) => (
              <li key={alerta.nome} className="linha-de-lista flex min-h-11 items-center gap-2.5 py-1 pl-1 pr-3.5">
                <ChipDeIcone icone="sino" tamanho="medio" tom="neutro" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[0.90625rem] font-medium leading-tight" title={alerta.nome}>
                    {alerta.nome}
                  </span>
                  <span className="mt-0.5 truncate text-[0.78125rem] leading-tight text-suave">chega: {alerta.quando}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-borda pt-3 text-legenda text-suave">
            <span data-alertas-ativos={ativos ?? undefined}>{ativos !== null && ativos > 0 ? alertasAtivosAgora(ativos) : semFrescor ? '' : NENHUM_ALERTA_ATIVO}</span>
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
  const numero = exemplo && principal ? exemplo.numeroDeExemplo(codigoDaEntrada(ficha.n, 0), naturezaDoNumero(principal.nome)) : null

  return (
    <Superficie como="section" aria-labelledby={id} data-tendencia-do-painel className={`flex flex-col ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Titulo id={id} icone="tendencia" deExemplo={exemplo !== null}>
          {TITULO_DA_TENDENCIA}
        </Titulo>
        <SeletorEmPilulas rotulo="Janela da tendência" opcoes={JANELAS_DA_TENDENCIA} valor={janela} aoMudar={setJanela} />
      </div>
      {numero && (
        <p className="numero flex items-baseline gap-1 pt-3 text-numero-grande font-semibold">
          {partesDoValor(formatar(numero.valor, numero.formato)).prefixo && (
            <span className="text-base font-normal text-suave">{partesDoValor(formatar(numero.valor, numero.formato)).prefixo}</span>
          )}
          {partesDoValor(formatar(numero.valor, numero.formato)).numero}
          {partesDoValor(formatar(numero.valor, numero.formato)).unidade && (
            <span className="text-base font-normal text-suave">{partesDoValor(formatar(numero.valor, numero.formato)).unidade}</span>
          )}
        </p>
      )}
      {principal && (
        <p className="line-clamp-2 pt-1.5 text-rotulo text-suave" title={principal.nome}>
          {principal.nome}
        </p>
      )}
      <div className="relative mt-4 flex min-h-24 flex-1 flex-col justify-end gap-3">
        {exemplo && numero && principal ? (
          <Tendencia
            pontos={exemplo.serieDeExemplo(`${codigoDaEntrada(ficha.n, 0)}:${janela}`, pontos, numero.valor)}
            rotulo={principal.nome}
            formato={numero.formato}
            sentido={numero.comparacao.sentido}
            preencher
            grade
            bolha
          />
        ) : (
          <>
            <Silhueta tipo="linha" className="min-h-24 w-full flex-1" />
            {vazio && vazio !== 'carregando' && <EstadoVazio tipo={vazio} tamanho="marca" />}
          </>
        )}
      </div>
    </Superficie>
  )
}

const MAXIMO_DE_FONTES = 6

/** As fontes previstas na ficha, uma por linha, com o que o banco informa de cada uma. */
export function SaudeDasFontes({
  ficha,
  fontesLigadasNoMotor,
  className = '',
}: {
  ficha: Ficha
  /** De `api.situacao_do_motor()`: vale para quem não vê o painel Sistemas. `undefined` = sem leitura. */
  fontesLigadasNoMotor?: number
  className?: string
}) {
  const exemplo = useExemplo()
  // `api.saude_fontes` só responde a quem vê o painel Sistemas (13).
  const acesso = useContext(ContextoDeAcesso)
  const podeVer = !exemplo && temBanco && podeVerPainel(acesso?.permissoes?.permissoes, 13)
  const saude = useSaudeFontes(podeVer)
  const id = `fontes-${ficha.n}`
  const nomes = ficha.fontes.map(nomeDaFonte)
  const visiveis = nomes.slice(0, MAXIMO_DE_FONTES)
  const restantes = nomes.length - visiveis.length
  const doPainel = new Set(nomes.flatMap(codigosDaFonte).filter((codigo) => codigo !== 'promo360'))
  const lidas = saude.fontes.filter((f) => doPainel.has(f.fonte))

  // O rodapé só afirma o que uma leitura disse.
  let ligacao: string | null
  if (nomes.length === 0) ligacao = FONTE_NAO_LIGADA
  else if (!temBanco) ligacao = null
  else if (!podeVer) {
    ligacao = fontesLigadasNoMotor === 0 ? NENHUMA_FONTE_LIGADA : fontesLigadasNoMotor === undefined ? SEM_LEITURA_DAS_FONTES : FONTES_SO_PARA_SISTEMAS
  } else if (saude.situacao === 'carregando') ligacao = LENDO_AS_FONTES
  else if (lidas.length === 0) ligacao = saude.situacao === 'erro' ? null : SEM_LEITURA_DAS_FONTES
  else {
    const ligadas = lidas.filter(estaLigada).length
    ligacao = ligadas === 0 ? NENHUMA_FONTE_LIGADA : sistemasLigados(ligadas, doPainel.size)
  }

  return (
    <Superficie como="section" aria-labelledby={id} data-saude-das-fontes className={`flex flex-col gap-3 ${className}`.trim()}>
      <Titulo id={id} icone="pulso" deExemplo={exemplo !== null}>
        {TITULO_DAS_FONTES}
      </Titulo>
      {podeVer && saude.situacao === 'erro' && !saude.lidoEm && <EstadoVazio tipo="erro" tamanho="marca" />}
      {podeVer && saude.situacao === 'erro' && saude.lidoEm && <AvisoDeFrescor>{naoAtualizado(saude.lidoEm)}</AvisoDeFrescor>}
      <ul className="flex flex-col gap-1.5">
        {visiveis.map((nome) => {
          const linha = podeVer ? situacaoDaLinha(nome, saude.fontes) : null
          return (
            <li key={nome} className="linha-de-lista flex min-h-9 items-center gap-2.5 px-3.5 py-1.5">
              {exemplo ? (
                <Semaforo cor={exemplo.semaforoDeExemplo(`fonte:${nome}`) === 'vermelho' ? 'amarelo' : 'verde'} compacto />
              ) : linha && linha.cor !== 'cinza' ? (
                <Semaforo cor={linha.cor} rotulo={linha.texto} compacto />
              ) : (
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-pilula border border-dashed border-borda-controle" />
              )}
              <span className="min-w-0 flex-1 truncate text-[0.90625rem] font-medium leading-tight" title={nome}>
                {nome}
              </span>
              {exemplo ? (
                <span className="shrink-0 text-[0.84375rem] text-suave">{haQuantoTempo(exemplo.atualizacaoDeExemplo(nome))}</span>
              ) : linha ? (
                <span className="shrink-0 text-[0.84375rem] text-suave">{linha.texto}</span>
              ) : (
                <TracoFantasma largura="3rem" />
              )}
            </li>
          )
        })}
        {restantes > 0 && <li className="text-legenda text-suave">{maisFontes(restantes)}</li>}
      </ul>
      <p className="mt-auto flex items-center gap-1.5 border-t border-borda pt-3 text-legenda text-suave">
        <Icone nome="fonte" tamanho={16} />
        {contagemDeFontes(nomes.length)}
        {!exemplo && ligacao && <span>· {ligacao}</span>}
      </p>
      {!exemplo && !podeVer && <span className="sr-only">{LUGAR_RESERVADO}</span>}
    </Superficie>
  )
}
