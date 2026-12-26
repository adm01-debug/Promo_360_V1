// Os três blocos da linha do meio do painel: alertas do painel, tendência do número principal e
// saúde das fontes. Sem fonte ligada, cada um guarda o lugar em traço fantasma.
import { useContext, useState } from 'react'
import { ContextoDeAcesso } from '../auth/contexto'
import { podeVerPainel } from '../auth/permissoes'
import { temBanco } from '../dados/leituraDoMotor'
import { useEnderecos } from '../dados/useEnderecos'
import { useSaudeFontes } from '../dados/useSaudeFontes'
import { AvisoDeFrescor } from '../design/AvisoDeFrescor'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import { ChipDeIcone } from '../design/ChipDeIcone'
import type { EstadoDoDado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { formatar, haQuantoTempo } from '../design/formato'
import { avaliacaoParada, naoAtualizado, semAvaliacaoDesde } from '../design/frescor'
import { Icone } from '../design/Icone'
import { LinhaDeLista } from '../design/LinhaDeLista'
import { Pilula } from '../design/Pilula'
import { SeletorEmPilulas } from '../design/SeletorEmPilulas'
import { Semaforo } from '../design/Semaforo'
import { Silhueta, TracoFantasma } from '../design/Silhueta'
import { Superficie } from '../design/Superficie'
import { Tendencia } from '../design/Tendencia'
import { ValorComUnidade } from '../design/ValorComUnidade'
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
      <CabecalhoDeBloco id={id} icone="sino" titulo={TITULO_DOS_ALERTAS_DO_PAINEL}>
        {alertas.length > 0 && <Pilula tom="neutro">{contagemDeAlertas(alertas.length)}</Pilula>}
      </CabecalhoDeBloco>
      {alertas.length === 0 ? (
        <p className="text-corpo text-suave">{SEM_ALERTA_PREVISTO}</p>
      ) : (
        <>
          {falhou && <EstadoVazio tipo="erro" tamanho="marca" />}
          {semAtualizacaoDesde && <AvisoDeFrescor>{naoAtualizado(semAtualizacaoDesde)}</AvisoDeFrescor>}
          {parada && avaliadoEm && <AvisoDeFrescor>{semAvaliacaoDesde(avaliadoEm)}</AvisoDeFrescor>}
          <ul className="flex flex-col gap-2">
            {alertas.slice(0, MAXIMO_DE_ALERTAS).map((alerta) => (
              <LinhaDeLista key={alerta.nome} marca={<ChipDeIcone icone="sino" tamanho="pequeno" tom="neutro" />}>
                <span className="truncate text-corpo font-medium leading-tight" title={alerta.nome}>
                  {alerta.nome}
                </span>
                <span className="mt-1 truncate text-legenda leading-tight text-suave" title={alerta.quando}>
                  Chega: {alerta.quando}
                </span>
              </LinhaDeLista>
            ))}
          </ul>
          <p className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-borda pt-3 text-legenda text-suave">
            <span data-alertas-ativos={ativos ?? undefined}>{ativos !== null && ativos > 0 ? alertasAtivosAgora(ativos) : semFrescor ? '' : NENHUM_ALERTA_ATIVO}</span>
            <a
              href={`#alertas-${ficha.n}`}
              className="inline-flex min-h-controle-m items-center gap-1 rounded-controle font-semibold text-destaque-texto underline-offset-2 hover:underline"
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
      <CabecalhoDeBloco id={id} icone="tendencia" titulo={TITULO_DA_TENDENCIA} deExemplo={exemplo !== null}>
        <SeletorEmPilulas rotulo="Janela da tendência" opcoes={JANELAS_DA_TENDENCIA} valor={janela} aoMudar={setJanela} />
      </CabecalhoDeBloco>
      {numero && (
        <ValorComUnidade texto={formatar(numero.valor, numero.formato)} className="pt-3" />
      )}
      {principal && (
        <p className="line-clamp-2 pt-2 text-legenda text-suave" title={principal.nome}>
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
  const enderecos = useEnderecos(podeVer)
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
      <CabecalhoDeBloco id={id} icone="pulso" titulo={TITULO_DAS_FONTES} deExemplo={exemplo !== null} />
      {podeVer && saude.situacao === 'erro' && !saude.lidoEm && <EstadoVazio tipo="erro" tamanho="marca" />}
      {podeVer && saude.situacao === 'erro' && saude.lidoEm && <AvisoDeFrescor>{naoAtualizado(saude.lidoEm)}</AvisoDeFrescor>}
      {/* A lista divide a altura livre do cartão por igual entre as linhas: não sobra bloco vazio. */}
      <ul className="flex flex-1 flex-col gap-2">
        {visiveis.map((nome) => {
          const linha = podeVer ? situacaoDaLinha(nome, saude.fontes) : null
          const fila = podeVer ? enderecos.find((e) => e.fila !== null && codigosDaFonte(nome).includes(e.fonte))?.fila : undefined
          return (
            <LinhaDeLista
              key={nome}
              className="flex-1"
              marca={
                exemplo ? (
                  <Semaforo cor={exemplo.semaforoDeExemplo(`fonte:${nome}`) === 'vermelho' ? 'amarelo' : 'verde'} compacto />
                ) : linha && linha.cor !== 'cinza' ? (
                  <Semaforo cor={linha.cor} rotulo={linha.texto} compacto />
                ) : (
                  <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-pilula border border-dashed border-borda-controle" />
                )
              }
              acao={
                exemplo ? (
                  <span className="shrink-0 text-corpo text-suave">{haQuantoTempo(exemplo.atualizacaoDeExemplo(nome))}</span>
                ) : linha ? (
                  <span className="flex shrink-0 items-center gap-3 text-corpo text-suave">
                    {linha.texto}
                    {fila && (
                      <a href={fila} target="_blank" rel="noopener noreferrer" className="botao-leve px-3 text-legenda">
                        Abrir a fila
                        <span className="sr-only"> de {nome} (abre em outra aba)</span>
                      </a>
                    )}
                  </span>
                ) : (
                  <TracoFantasma largura="3rem" />
                )
              }
            >
              <span className="truncate text-corpo font-medium leading-tight" title={nome}>
                {nome}
              </span>
            </LinhaDeLista>
          )
        })}
        {restantes > 0 && <li className="text-legenda text-suave">{maisFontes(restantes)}</li>}
      </ul>
      <p className="flex items-center gap-2 border-t border-borda pt-3 text-legenda text-suave">
        <Icone nome="fonte" tamanho={16} />
        {contagemDeFontes(nomes.length)}
        {!exemplo && ligacao && <span>· {ligacao}</span>}
      </p>
      {!exemplo && !podeVer && <span className="sr-only">{LUGAR_RESERVADO}</span>}
    </Superficie>
  )
}
