// As previsões de um painel, em cartões iguais. Enquanto o Fator X não publica, cada cartão diz do que precisa.
import { useNavigate } from 'react-router-dom'
import { ultimaBoaDeQuemFalhou } from '../dados/leituraDoMotor'
import { lerPrevisoes, usePrevisoes, type PrevisaoLida } from '../dados/usePrevisoes'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import type { EstadoDoDado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { FaixaPrevisao } from '../design/FaixaPrevisao'
import { formatar } from '../design/formato'
import { formatoDaUnidade } from '../paineis/dadosReais'
import { faltamMeses, horizonteEmPalavras, MARCA_DA_DIVISAO, NOTA_DAS_PREVISOES, precisaDe, PREVISOES_SOBRE_ORCAMENTO, ROTA_DA_CONFIANCA, TITULO_DAS_PREVISOES } from './textos'
import { TODAS_AS_EMPRESAS } from '../dados/useRecorte'
import { Caixa13Semanas } from './Caixa13Semanas'
import { CenariosCaixa } from './CenariosCaixa'
import { cenariosDoCaixa, PREVISAO_DO_CAIXA, PREVISAO_DOS_CENARIOS, semanasDoCaixa } from './caixa'
import { lerCaixaMinimo, useCaixaMinimo } from './useCaixaMinimo'

const ESTADO: Record<PrevisaoLida['situacao'], EstadoDoDado> = {
  pronto: 'ok',
  sem_dado: 'sem-dado',
  aguardando_implantacao: 'aguardando-implantacao',
  historico_em_formacao: 'historico-em-formacao',
}
/** Com menos de três medições o acerto ainda não diz nada. */
const MEDICOES_MINIMAS = 3
/** O livro é diário: previsão com mais de um dia e meio está velha. */
const VALIDADE_EM_MINUTOS = 36 * 60

/** Uma previsão: a primeira linha é a principal; as outras são os demais prazos e cenários. */
function CartaoPrevisao({
  linhas,
  semAtualizacaoDesde,
  aoAbrirConfianca,
  dividida,
}: {
  linhas: [PrevisaoLida, ...PrevisaoLida[]]
  semAtualizacaoDesde: Date | null
  aoAbrirConfianca: () => void
  /** Uma empresa só escolhida no topo. */
  dividida: boolean
}) {
  const [p, ...outras] = linhas
  const { formato, fator } = formatoDaUnidade(p.unidade)
  const vezes = (valor: number | null) => (valor === null ? null : valor * fator)
  return (
    <FaixaPrevisao
      codigo={p.codigo}
      rotulo={p.nome}
      nota={p.horizonte ? horizonteEmPalavras(p.horizonte, p.cenario) : p.pergunta}
      maisProvavel={vezes(p.valor)}
      faixa={p.faixa && { ...p.faixa, minimo: p.faixa.minimo * fator, maximo: p.faixa.maximo * fator }}
      fato={vezes(p.fato)}
      estimado={vezes(p.estimado)}
      meta={vezes(p.meta)}
      anterior={vezes(p.valorAnterior)}
      selo={p.selo ?? 'estimativa-simples'}
      erroMedio={p.medicoes !== null && p.medicoes >= MEDICOES_MINIMAS ? p.erroPct : null}
      piorQueSimples={p.piorQueSimples}
      previstaEm={p.geradoEm}
      formato={formato}
      origem={{ fonte: 'Fator X', atualizadoEm: p.geradoEm, referenciaAbrir: p.explicacaoRef, limiteEmMinutos: VALIDADE_EM_MINUTOS, semAtualizacaoDesde }}
      estado={ESTADO[p.situacao]}
      detalheDoVazio={p.mesesQueFaltam ? faltamMeses(p.mesesQueFaltam) : precisaDe(p.dadoMinimo, p.dono)}
      aoAbrirConfianca={aoAbrirConfianca}
    >
      {dividida && p.valor !== null && PREVISOES_SOBRE_ORCAMENTO.includes(p.codigo) && (
        <p className="text-legenda text-suave" data-divisao-estimada>
          {MARCA_DA_DIVISAO}
        </p>
      )}
      {outras.length > 0 && (
        <ul aria-label="Outros prazos e cenários" className="flex flex-col gap-1 border-t border-borda pt-3 text-legenda">
          {outras.map((o) => {
            const u = formatoDaUnidade(o.unidade)
            return (
              <li key={`${o.horizonte}|${o.cenario}`} className="flex justify-between gap-4">
                <span className="text-suave">{horizonteEmPalavras(o.horizonte ?? '', o.cenario)}</span>
                <span className="numero font-semibold">{o.valor === null ? faltamMeses(o.mesesQueFaltam ?? 0) : formatar(o.valor * u.fator, u.formato)}</span>
              </li>
            )
          })}
        </ul>
      )}
    </FaixaPrevisao>
  )
}

export function PrevisoesDoPainel({ painel, empresa, ativo, ler = lerPrevisoes, lerMinimo = lerCaixaMinimo }: { painel: number; empresa: string; ativo: boolean; ler?: typeof lerPrevisoes; lerMinimo?: typeof lerCaixaMinimo }) {
  const navegar = useNavigate()
  const leitura = usePrevisoes(painel, empresa, ativo, ler)
  const { situacao, dados, recarregar } = leitura
  const temCaixa = (dados ?? []).some((l) => l.codigo === PREVISAO_DO_CAIXA || l.codigo === PREVISAO_DOS_CENARIOS)
  const minimo = useCaixaMinimo(ativo && temCaixa, lerMinimo)
  // Painel sem previsão, sem acesso ou banco que ainda não tem o livro: a seção não existe.
  if (!ativo || (dados === null ? situacao !== 'erro' : dados.length === 0)) return null
  const porCodigo = new Map<string, [PrevisaoLida, ...PrevisaoLida[]]>()
  for (const linha of dados ?? []) {
    const grupo = porCodigo.get(linha.codigo)
    if (grupo) grupo.push(linha)
    else porCodigo.set(linha.codigo, [linha])
  }
  const id = `previsoes-${painel}`
  return (
    <section aria-labelledby={id} className="flex scroll-mt-24 flex-col gap-[var(--vao-da-grade)] pt-3">
      <CabecalhoDeBloco id={id} icone="previsao" titulo={TITULO_DAS_PREVISOES} nota={NOTA_DAS_PREVISOES} />
      {dados === null ? (
        <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: recarregar }} />
      ) : (
        <div className="grid items-start gap-[var(--vao-da-grade)] md:grid-cols-2 xl:grid-cols-3">
          {[...porCodigo.values()].map((linhas) => {
            const [{ codigo }] = linhas
            const comum = { minimo, total: empresa === TODAS_AS_EMPRESAS, semAtualizacaoDesde: ultimaBoaDeQuemFalhou(leitura) }
            const semanas = codigo === PREVISAO_DO_CAIXA ? semanasDoCaixa(linhas) : []
            if (semanas.length > 0) return <Caixa13Semanas key={codigo} {...comum} semanas={semanas} />
            const cenarios = codigo === PREVISAO_DOS_CENARIOS ? cenariosDoCaixa(linhas) : []
            if (cenarios.length > 0) return <CenariosCaixa key={codigo} {...comum} cenarios={cenarios} />
            return (
              <CartaoPrevisao key={codigo} dividida={empresa !== TODAS_AS_EMPRESAS} linhas={linhas} semAtualizacaoDesde={ultimaBoaDeQuemFalhou(leitura)} aoAbrirConfianca={() => void navegar(ROTA_DA_CONFIANCA)} />
            )
          })}
        </div>
      )}
    </section>
  )
}
