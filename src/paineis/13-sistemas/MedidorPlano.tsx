import { CabecalhoDeBloco } from '../../design/CabecalhoDeBloco'
import type { EstadoDoDado } from '../../design/estado'
import { EstadoVazio } from '../../design/EstadoVazio'
import { dataHora, percentual } from '../../design/formato'
import { SeloOrigem } from '../../design/SeloOrigem'
import { Superficie } from '../../design/Superficie'
import { vazioDoEstado } from '../../design/textosDeEstado'
import type { Leitura } from '../../dados/leituraDoMotor'
import type { UsoDoPlano } from '../../dados/useUsoPlano'
import { NOTA_DO_PLANO, PLANO_NAO_MEDIDO, TITULO_DO_PLANO } from '../textos'

const MEGA = 1024 * 1024

interface Propriedades {
  uso: Leitura<UsoDoPlano | null>
  estado: EstadoDoDado
}

function fatiaDe(usado: number | null, limite: number | null): number | null {
  if (usado === null || limite === null || limite <= 0) return null
  return (usado / limite) * 100
}

function emMegas(bytes: number | null): string {
  if (bytes === null) return SEM_MEDIDA
  return `${percentual(bytes / MEGA, 1).replace('%', '')} MB`
}

const SEM_MEDIDA = 'sem medida'

export function MedidorPlano({ uso, estado }: Propriedades) {
  const dados = uso.dados
  const doEstado = vazioDoEstado(uso.situacao === 'pronto' ? 'ok' : estado)
  const espaco = fatiaDe(dados?.espacoUsadoBytes ?? null, dados?.espacoLimiteBytes ?? null)
  const chamadas = fatiaDe(dados?.chamadasFeitas ?? null, dados?.chamadasLimite ?? null)
  const medido = dados?.medidoEm ?? null

  return (
    <Superficie como="section" aria-labelledby="medidor-do-plano" className="flex flex-col gap-4">
      <CabecalhoDeBloco id="medidor-do-plano" icone="desempenho" titulo={TITULO_DO_PLANO} nota={NOTA_DO_PLANO} />

      {doEstado !== null ? (
        <EstadoVazio tipo={doEstado} tamanho="marca" titulo={PLANO_NAO_MEDIDO} detalhe={NOTA_DO_PLANO} />
      ) : null}

      {doEstado === null ? (
        <div className="flex flex-col gap-3" data-trecho="plano">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-suave">Espaço do banco</span>
            <span className="numero text-numero font-semibold">{espaco === null ? SEM_MEDIDA : percentual(espaco)}</span>
          </div>
          <p className="text-legenda text-suave">
            {emMegas(dados?.espacoUsadoBytes ?? null)} de {emMegas(dados?.espacoLimiteBytes ?? null)}
          </p>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-suave">Chamadas do mês</span>
            <span className="numero text-numero font-semibold">{chamadas === null ? SEM_MEDIDA : percentual(chamadas)}</span>
          </div>
          <p className="text-legenda text-suave">
            {dados?.chamadasFeitas ?? SEM_MEDIDA} de {dados?.chamadasLimite ?? SEM_MEDIDA}
            {dados?.mes ? ` — ${dados.mes}` : ''}
          </p>
          <SeloOrigem fonte="supabase" atualizadoEm={medido} semAtualizacaoDesde={medido ? null : new Date()} />
        </div>
      ) : null}

      {doEstado === null && medido ? <p className="text-legenda text-suave">Medido em {dataHora(medido)}</p> : null}
    </Superficie>
  )
}
