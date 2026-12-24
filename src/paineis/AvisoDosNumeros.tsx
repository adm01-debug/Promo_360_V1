// A linha que explica a tela quando os números não vieram: falha, acesso recusado ou filtro sem número.
import type { Leitura } from '../dados/leituraDoMotor'
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { Icone } from '../design/Icone'
import { TENTAR_DE_NOVO } from '../design/textosDeEstado'
import { LIMPAR_FILTROS } from '../casca/textosDosFiltros'
import { FALHA_AO_ATUALIZAR, FALHA_AO_LER, RECORTE_RESTRITO, SEM_NUMERO_NO_FILTRO } from './textos'

interface Propriedades {
  leituras: readonly (Leitura<NumeroDoPainel[]> & { recarregar: () => void })[]
  filtrado: boolean
  aoLimpar: () => void
}

export function AvisoDosNumeros({ leituras, filtrado, aoLimpar }: Propriedades) {
  const falhou = leituras.some((l) => l.situacao === 'erro')
  const restrito = leituras.every((l) => l.situacao === 'sem_permissao')
  const semNumero =
    filtrado && leituras.every((l) => l.situacao !== 'carregando' && l.situacao !== 'erro' && l.dados.every((n) => n.valor === null))
  const temLeitura = leituras.some((l) => l.dados.length > 0)
  const texto = falhou ? (temLeitura ? FALHA_AO_ATUALIZAR : FALHA_AO_LER) : restrito ? RECORTE_RESTRITO : semNumero ? SEM_NUMERO_NO_FILTRO : null
  if (!texto) return null

  return (
    <div
      role={falhou ? 'alert' : 'status'}
      data-aviso-dos-numeros
      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-controle border border-borda bg-relevo px-3.5 py-2 text-corpo"
    >
      <Icone nome={falhou ? 'erro' : restrito ? 'cadeado' : 'info'} tamanho={16} />
      <span className="min-w-0 flex-1">{texto}</span>
      {falhou && (
        <button type="button" className="botao-leve" onClick={() => leituras.forEach((l) => l.recarregar())}>
          {TENTAR_DE_NOVO}
        </button>
      )}
      {!falhou && filtrado && (
        <button type="button" className="botao-leve" onClick={aoLimpar}>
          {LIMPAR_FILTROS}
        </button>
      )}
    </div>
  )
}
