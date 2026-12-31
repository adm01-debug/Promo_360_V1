import type { Leitura } from '../../dados/leituraDoMotor'
import type { AlertaAberto } from '../../dados/useAlertas'
import type { NumeroDoPainel } from '../../dados/useIndicadores'
import type { UsoDoPlano } from '../../dados/useUsoPlano'
import type { EstadoDoDado } from '../../design/estado'
import { Superficie } from '../../design/Superficie'
import { AguardandoAprovacao } from './AguardandoAprovacao'
import { AvisosEntregues } from './AvisosEntregues'
import { MedidorPlano } from './MedidorPlano'
import { TITULO_DOS_AVISOS } from '../textos'

const REGRA_SEM_ENTREGA = 'vigia:alerta_sem_entrega'
const REGRA_RESUMO = 'vigia:resumo:'

interface Propriedades {
  numeros: ReadonlyMap<string, NumeroDoPainel>
  alertas: AlertaAberto[]
  uso: Leitura<UsoDoPlano | null>
  estado: EstadoDoDado
}

export function Entrada({ numeros, alertas, uso, estado }: Propriedades) {
  const semEntrega = alertas.find((a) => a.regra === REGRA_SEM_ENTREGA) ?? null
  const resumoNaoSaiuHoje = alertas.some((a) => a.regra.startsWith(REGRA_RESUMO))
  const naoChegou = numeros.get('P13.F2.I08') ?? null
  const idadeDoResumo = numeros.get('P13.F2.I09') ?? null
  const aprovacao = numeros.get('P13.E.05') ?? null

  return (
    <Superficie como="section" aria-labelledby="entrada-dos-sistemas" className="flex flex-col gap-4">
      <h2 id="entrada-dos-sistemas" className="sr-only">
        {TITULO_DOS_AVISOS}
      </h2>
      <div data-faixa="entrada" className="grid gap-4 lg:grid-cols-2">
        <AvisosEntregues
          semEntrega={semEntrega}
          naoChegou={naoChegou}
          idadeDoResumo={idadeDoResumo}
          estado={estado}
          resumoNaoSaiuHoje={resumoNaoSaiuHoje}
        />
        <MedidorPlano uso={uso} estado={estado} />
        <AguardandoAprovacao numero={aprovacao} estado={estado} />
      </div>
    </Superficie>
  )
}
