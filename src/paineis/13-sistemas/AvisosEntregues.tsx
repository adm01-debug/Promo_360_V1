// Os avisos que o painel entregou (etapa 202): o alerta crítico que não chegou a ninguém
// (`P13.F2.I08`) e há quanto tempo saiu o último resumo diário (`P13.F2.I09`).
import type { AlertaAberto } from '../../dados/useAlertas'
import { CabecalhoDeBloco } from '../../design/CabecalhoDeBloco'
import type { EstadoDoDado } from '../../design/estado'
import { EstadoVazio } from '../../design/EstadoVazio'
import { dataHora, duracao, formatar } from '../../design/formato'
import { Pilula } from '../../design/Pilula'
import { SeloOrigem } from '../../design/SeloOrigem'
import { Superficie } from '../../design/Superficie'
import { vazioDoEstado } from '../../design/textosDeEstado'
import type { NumeroDoPainel } from '../../dados/useIndicadores'
import { estadoDoNumero } from '../dadosReais'
import {
  NAO_CHEGOU_A_NINGUEM,
  NOTA_DOS_AVISOS,
  RESUMO_DE_HOJE_NAO_SAIU,
  SEM_ENVIO_DO_RESUMO,
  TITULO_DOS_AVISOS,
  TODOS_OS_AVISOS_CHEGARAM,
  ULTIMO_ENVIO_DO_RESUMO,
} from '../textos'

interface Propriedades {
  /** O alerta crítico sem entrega aberto agora, quando o motor devolveu o item. */
  semEntrega: AlertaAberto | null
  /** `P13.F2.I08`, como o banco devolveu (contagem). */
  naoChegou: NumeroDoPainel | null
  /** `P13.F2.I09`, como o banco devolveu: **a idade em horas**, não o momento do envio. */
  idadeDoResumo: NumeroDoPainel | null
  /** O estado do painel, para quando o motor não devolveu o número. */
  estado: EstadoDoDado
  /** A pendência do resumo de hoje, quando o banco registrou que ele não saiu. */
  resumoNaoSaiuHoje: boolean
}

/** `valor * 1` não é usado aqui: o `numeroNaTela` converte horas em minutos, e a idade já vem em horas. */
function idadeDoResumoEmHoras(numero: NumeroDoPainel | null): number | null {
  if (numero === null || numero.valor === null) return null
  return numero.valor
}

export function AvisosEntregues({ semEntrega, naoChegou, idadeDoResumo, estado, resumoNaoSaiuHoje }: Propriedades) {
  const horas = idadeDoResumoEmHoras(idadeDoResumo)
  const quantos = naoChegou?.valor ?? null
  const ultimoEnvio = horas === null ? null : new Date((idadeDoResumo?.geradoEm ? new Date(idadeDoResumo.geradoEm) : new Date()).getTime() - horas * 3_600_000)
  const vazio = vazioDoEstado(naoChegou === null ? estado : estadoDoNumero(naoChegou.estado, estado, true))

  return (
    <Superficie como="section" aria-labelledby="avisos-entregues" className="flex flex-col gap-4">
      <CabecalhoDeBloco id="avisos-entregues" icone="sino" titulo={TITULO_DOS_AVISOS} nota={NOTA_DOS_AVISOS} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div data-trecho="P13.F2.I08" className="flex flex-col gap-2 rounded-controle border border-borda bg-relevo p-3">
          <p className="text-legenda font-semibold">{NAO_CHEGOU_A_NINGUEM}</p>
          {quantos === null ? (
            <EstadoVazio tipo={vazio ?? 'sem-dado'} tamanho="marca" />
          ) : quantos > 0 ? (
            <p className="flex flex-wrap items-center gap-2">
              <span className="numero text-numero font-semibold">{formatar(quantos, 'inteiro')}</span>
              <Pilula tom="critico" icone="critico">
                {semEntrega?.nome ?? NAO_CHEGOU_A_NINGUEM}
              </Pilula>
            </p>
          ) : (
            <p className="text-corpo text-suave">{TODOS_OS_AVISOS_CHEGARAM}</p>
          )}
          <SeloOrigem
            fonte={naoChegou?.fonte ?? null}
            atualizadoEm={naoChegou?.geradoEm ?? null}
            referenciaAbrir={naoChegou?.referenciaAbrir ?? null}
            validoAte={naoChegou?.validoAte ?? null}
            fonteComProblema={naoChegou?.fonteEstado === 'muda' || naoChegou?.fonteEstado === 'com_erro'}
          />
        </div>

        <div
          data-trecho="P13.F2.I09"
          data-resumo-nao-saiu={resumoNaoSaiuHoje ? 'sim' : 'nao'}
          className={`flex flex-col gap-2 rounded-controle border p-3 ${resumoNaoSaiuHoje ? 'border-critico-borda bg-critico-fundo' : 'border-borda bg-relevo'}`}
        >
          <p className="text-legenda font-semibold">{ULTIMO_ENVIO_DO_RESUMO}</p>
          {horas === null ? (
            <EstadoVazio tipo={vazioDoEstado(idadeDoResumo === null ? estado : estadoDoNumero(idadeDoResumo.estado, estado, true)) ?? 'sem-dado'} tamanho="marca" detalhe={SEM_ENVIO_DO_RESUMO} />
          ) : (
            <>
              <p className="numero text-numero font-semibold">{duracao(horas, 'h')}</p>
              {ultimoEnvio && <p className="text-legenda text-suave">Foi o de {dataHora(ultimoEnvio)}</p>}
            </>
          )}
          {resumoNaoSaiuHoje && horas !== null && (
            <Pilula tom="critico" icone="critico">
              {RESUMO_DE_HOJE_NAO_SAIU} {dataHora(ultimoEnvio ?? new Date())}
            </Pilula>
          )}
          <SeloOrigem
            fonte={idadeDoResumo?.fonte ?? null}
            atualizadoEm={idadeDoResumo?.geradoEm ?? null}
            referenciaAbrir={idadeDoResumo?.referenciaAbrir ?? null}
            validoAte={idadeDoResumo?.validoAte ?? null}
            fonteComProblema={idadeDoResumo?.fonteEstado === 'muda' || idadeDoResumo?.fonteEstado === 'com_erro'}
          />
        </div>
      </div>
    </Superficie>
  )
}
