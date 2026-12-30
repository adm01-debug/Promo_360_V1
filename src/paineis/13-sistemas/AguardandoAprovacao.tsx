// O que só entra no painel depois que o dono libera (etapa 202, `P13.E.05`).
// Estar aqui não é problema: é o que espera a sua palavra. Por isso nada aqui fica vermelho.
import type { NumeroDoPainel } from '../../dados/useIndicadores'
import { CabecalhoDeBloco } from '../../design/CabecalhoDeBloco'
import type { EstadoDoDado } from '../../design/estado'
import { EstadoVazio } from '../../design/EstadoVazio'
import { formatar } from '../../design/formato'
import { Pilula } from '../../design/Pilula'
import { SeloOrigem } from '../../design/SeloOrigem'
import { Superficie } from '../../design/Superficie'
import { vazioDoEstado } from '../../design/textosDeEstado'
import { estadoDoNumero } from '../dadosReais'
import { NADA_AGUARDANDO, NOTA_DAS_APROVACOES, TITULO_DAS_APROVACOES } from '../textos'

const ESTAGIOS: Record<string, { rotulo: string; tom: 'cinza' | 'neutro' }> = {
  'em-construcao': { rotulo: 'Em construção', tom: 'cinza' },
  'em-implantacao': { rotulo: 'Em implantação', tom: 'neutro' },
}

interface Propriedades {
  numero: NumeroDoPainel | null
  estado: EstadoDoDado
}

/** A pílula do estágio, quando o próprio motor diz em que pé está a ligação. */
function EstagioDaFonte({ numero }: { numero: NumeroDoPainel | null }) {
  const estagio = numero?.estado ? ESTAGIOS[numero.estado] : undefined
  if (!estagio) return null
  return (
    <Pilula tom={estagio.tom} icone="ampulheta">
      {estagio.rotulo}
    </Pilula>
  )
}

export function AguardandoAprovacao({ numero, estado }: Propriedades) {
  const quantos = numero?.valor ?? null
  const vazio = vazioDoEstado(numero === null ? estado : estadoDoNumero(numero.estado, estado, true))

  return (
    <Superficie como="section" aria-labelledby="aguardando-aprovacao" className="flex flex-col gap-4">
      <CabecalhoDeBloco
        id="aguardando-aprovacao"
        icone="cadeado"
        titulo={TITULO_DAS_APROVACOES}
        nota={NOTA_DAS_APROVACOES}
      />
      <div data-trecho="P13.E.05" className="flex flex-col gap-2 rounded-controle border border-borda bg-relevo p-3">
        {quantos === null ? (
          <>
            <EstadoVazio tipo={vazio ?? 'sem-dado'} tamanho="marca" />
            <EstagioDaFonte numero={numero} />
          </>
        ) : quantos > 0 ? (
          <p className="flex flex-wrap items-center gap-2">
            <span className="numero text-numero font-semibold">{formatar(quantos, 'inteiro')}</span>
            <span className="text-corpo text-suave">esperando a sua liberação</span>
          </p>
        ) : (
          <p className="text-corpo text-suave">{NADA_AGUARDANDO}</p>
        )}
        <SeloOrigem
          fonte={numero?.fonte ?? null}
          atualizadoEm={numero?.geradoEm ?? null}
          referenciaAbrir={numero?.referenciaAbrir ?? null}
          validoAte={numero?.validoAte ?? null}
          fonteComProblema={numero?.fonteEstado === 'muda' || numero?.fonteEstado === 'com_erro'}
        />
      </div>
    </Superficie>
  )
}
