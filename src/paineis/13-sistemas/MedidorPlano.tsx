import type { Leitura } from '../../dados/leituraDoMotor'
import type { UsoDoPlano } from '../../dados/useUsoPlano'
import { CabecalhoDeBloco } from '../../design/CabecalhoDeBloco'
import type { EstadoDoDado } from '../../design/estado'
import { EstadoVazio } from '../../design/EstadoVazio'
import { formatar } from '../../design/formato'
import { SeloOrigem } from '../../design/SeloOrigem'
import { Superficie } from '../../design/Superficie'
import { vazioDoEstado } from '../../design/textosDeEstado'
import { NOTA_DO_PLANO, PLANO_NAO_MEDIDO, TITULO_DO_PLANO } from '../textos'

const MEGA = 1024 * 1024
const SEM_MEDIDA = 'sem medida'
const FONTE_DO_PLANO = 'supabase'

function emMegas(bytes: number | null): string {
  if (bytes === null) return SEM_MEDIDA
  return `${(bytes / MEGA).toFixed(1).replace('.', ',')} MB`
}

function fatiaDe(usado: number | null, limite: number | null): number | null {
  if (usado === null || limite === null || limite === 0) return null
  return (usado / limite) * 100
}

interface Propriedades {
  uso: Leitura<UsoDoPlano | null>
  estado: EstadoDoDado
}

export function MedidorPlano({ uso, estado }: Propriedades) {
  const medido = uso.situacao === 'pronto' ? uso.dados : null
  const espaco = fatiaDe(medido?.espacoUsadoBytes ?? null, medido?.espacoLimiteBytes ?? null)
  const chamadas = fatiaDe(medido?.chamadasFeitas ?? null, medido?.chamadasLimite ?? null)
  const doEstado = vazioDoEstado(uso.situacao === 'pronto' ? 'ok' : estado)

  return (
    <Superficie como="section" aria-labelledby="medidor-do-plano" className="flex flex-col gap-4">
      <CabecalhoDeBloco
        id="medidor-do-plano"
        icone="desempenho"
        titulo={TITULO_DO_PLANO}
        nota={NOTA_DO_PLANO}
      />
      <div data-trecho="plano" className="flex flex-col gap-3">
        <dl className="flex flex-col gap-1">
          <dt className="text-legenda text-suave">espaço usado</dt>
          <dd className="numero text-titulo">
            {emMegas(medido?.espacoUsadoBytes ?? null)}
            {medido?.espacoLimiteBytes ? ` de ${emMegas(medido.espacoLimiteBytes)}` : ''}
          </dd>
          <dd className="text-corpo text-suave">
            {espaco === null ? PLANO_NAO_MEDIDO : `${formatar(espaco, 'percentual')} do total`}
          </dd>
        </dl>
        <dl className="flex flex-col gap-1">
          <dt className="text-legenda text-suave">chamadas feitas</dt>
          <dd className="numero text-titulo">
            {medido?.chamadasFeitas === null || medido?.chamadasFeitas === undefined
              ? SEM_MEDIDA
              : formatar(medido.chamadasFeitas, 'inteiro')}
            {medido?.chamadasLimite ? ` de ${formatar(medido.chamadasLimite, 'inteiro')}` : ''}
          </dd>
          <dd className="text-corpo text-suave">
            {chamadas === null ? PLANO_NAO_MEDIDO : `${formatar(chamadas, 'percentual')} do limite`}
          </dd>
        </dl>
        {doEstado ? <EstadoVazio tipo={doEstado} tamanho="cartao" /> : null}
      </div>
      <SeloOrigem
        fonte={FONTE_DO_PLANO}
        atualizadoEm={medido?.medidoEm ?? null}
        semAtualizacaoDesde={medido?.medidoEm ? null : new Date()}
      />
    </Superficie>
  )
}
