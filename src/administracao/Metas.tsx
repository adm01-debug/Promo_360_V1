// Etapa 228: a meta de cada indicador por período e a meta numérica de cada resultado-chave dos OKRs.
import { useEffect, useState } from 'react'
import { useAcesso } from '../auth/contexto'
import { obterFicha } from '../dados/fonteDasFichas'
import { gravarAdministracao, useAdmin, type LinhasDaAdministracao } from '../dados/useAdmin'
import { useMetasOkr, type MetaDoOkr } from '../dados/useMetasOkr'
import { Superficie } from '../design/Superficie'
import { EstadoVazio } from '../design/EstadoVazio'
import { SeletorEmPilulas } from '../design/SeletorEmPilulas'
import { SUA_META } from '../design/textosDeEstado'
import { ComEmBranco } from '../paineis/ComEmBranco'
import { objetivosDaFicha, type Objetivo } from '../paineis/okrs'
import { comUnidade, exigirNumero, numeroDigitado, numeroNaTela } from './campos'
import { Cabecalho, Conteudo, Escolha, Formulario, Mudou, SeletorDePainel, Texto } from './comum'
import { periodosDeMeta } from './periodosDeMeta'

type MetaDoIndicador = LinhasDaAdministracao['administracao_metas']

const UNIDADES = [
  { id: '%', rotulo: '%' },
  { id: 'h', rotulo: 'horas' },
  { id: 'min', rotulo: 'minutos' },
  { id: 'dias_uteis', rotulo: 'dias úteis' },
  { id: 'BRL', rotulo: 'R$' },
  { id: 'un', rotulo: 'quantidade' },
]
const SENTIDOS = [
  { id: 'maior_melhor', rotulo: 'Chegar a este número ou passar dele' },
  { id: 'menor_melhor', rotulo: 'Ficar neste número ou abaixo dele' },
]

const EmBranco = () => <span className="text-corpo font-semibold text-cinza-texto">{SUA_META}</span>

/** Vazio volta a "meta a definir"; número inválido não grava. */
function valorDaMeta(texto: string): number | null {
  return numeroDigitado(texto) === null ? null : exigirNumero(texto, 'Meta')
}

function DefinirMeta(props: { meta: MetaDoIndicador; periodo: { id: string; rotulo: string }; aoGravado: () => void; aoFechar: () => void }) {
  const { meta, periodo } = props
  const [valor, setValor] = useState(meta.valor === null ? '' : numeroNaTela(meta.valor))
  return (
    <Formulario
      titulo="Definir meta"
      subtitulo={`${meta.nome} · ${periodo.rotulo}`}
      aoGravar={(motivo) =>
        gravarAdministracao('admin_definir_meta', {
          p_indicador_codigo: meta.indicador_codigo,
          p_tipo: 'kpi',
          p_periodo: periodo.id,
          p_recorte: null,
          p_valor: valorDaMeta(valor),
          p_motivo: motivo,
        })
      }
      aoGravado={props.aoGravado}
      aoFechar={props.aoFechar}
    >
      <Texto rotulo={meta.unidade ? `Meta (${meta.unidade})` : 'Meta'} nota={`Em branco, a meta volta a ${SUA_META} e o painel não mostra percentual.`} valor={valor} aoMudar={setValor} modo="decimal" />
    </Formulario>
  )
}

function DefinirMetaDoOkr(props: { painel: number; resultado: string; meta: MetaDoOkr | undefined; aoGravado: () => void; aoFechar: () => void }) {
  const { painel, resultado, meta } = props
  const [valor, setValor] = useState(meta ? numeroNaTela(meta.meta) : '')
  const [unidade, setUnidade] = useState(meta?.unidade ?? '%')
  const [sentido, setSentido] = useState<string>(meta?.sentido ?? 'maior_melhor')
  return (
    <Formulario
      titulo="Definir meta do resultado-chave"
      subtitulo={resultado}
      aoGravar={(motivo) =>
        gravarAdministracao('administracao_definir_meta_okr', {
          p_painel: painel,
          p_trecho: meta?.trecho ?? resultado,
          p_meta: valorDaMeta(valor),
          p_unidade: unidade,
          p_sentido: sentido,
          p_motivo: motivo,
        })
      }
      aoGravado={props.aoGravado}
      aoFechar={props.aoFechar}
    >
      <Texto rotulo="Meta" nota={`Em branco, o resultado-chave volta a ${SUA_META}.`} valor={valor} aoMudar={setValor} modo="decimal" />
      <Escolha rotulo="Unidade" valor={unidade} opcoes={UNIDADES} aoMudar={setUnidade} />
      <Escolha rotulo="O que é bom" valor={sentido} opcoes={SENTIDOS} aoMudar={setSentido} />
    </Formulario>
  )
}

function MetasDosIndicadores({ painel }: { painel: number }) {
  const [periodos] = useState(() => periodosDeMeta())
  const [periodoId, setPeriodoId] = useState(periodos[0]?.id ?? '')
  const leitura = useAdmin('administracao_metas', { p_painel: painel, p_periodo: periodoId })
  const [aberta, setAberta] = useState<MetaDoIndicador | null>(null)
  const periodo = periodos.find((p) => p.id === periodoId) ?? { id: periodoId, rotulo: periodoId }
  return (
    <>
      <div className="max-w-xs">
        <Escolha
          rotulo="Período da meta"
          nota="Número que se soma no mês (pedidos, vendas) usa a meta do mesmo tamanho: a do trimestre não mede um mês."
          valor={periodoId}
          opcoes={periodos}
          aoMudar={setPeriodoId}
        />
      </div>
      <Conteudo leitura={leitura}>
        <ul className="cartao flex flex-col px-5 py-2">
          {leitura.dados.map((m, i) => (
            <li key={m.indicador_codigo} data-meta={m.indicador_codigo} className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 ${i ? 'border-t border-borda' : ''}`}>
              <div className="flex min-w-0 flex-1 basis-72 flex-col gap-1">
                <p className="text-corpo">{m.nome}</p>
                <Mudou antes={m.valor_anterior === null ? null : comUnidade(m.valor_anterior, m.unidade)} quem={m.mudou_quem} quando={m.mudou_quando} motivo={m.mudou_motivo} />
              </div>
              <div className="flex items-center gap-3">
                {m.valor === null ? <EmBranco /> : <span className="numero text-corpo font-semibold">{comUnidade(m.valor, m.unidade)}</span>}
                {m.editavel ? (
                  <button type="button" className="botao-leve" onClick={() => setAberta(m)}>
                    Definir<span className="sr-only">: {m.nome}</span>
                  </button>
                ) : (
                  <span className="text-legenda text-suave">{m.origem === 'champions' ? 'vem do Champions' : 'período encerrado'}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Conteudo>
      {aberta && <DefinirMeta meta={aberta} periodo={periodo} aoGravado={leitura.recarregar} aoFechar={() => setAberta(null)} />}
    </>
  )
}

function MetasDosOkrs({ painel }: { painel: number }) {
  const [ficha, setFicha] = useState<{ painel: number; objetivos: Objetivo[] | null; falhou: boolean } | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const metas = useMetasOkr(painel, true)
  const [aberto, setAberto] = useState<string | null>(null)

  useEffect(() => {
    let descartada = false
    obterFicha(painel).then(
      (obtida) => {
        if (!descartada) setFicha({ painel, objetivos: obtida.estado === 'pronta' ? objetivosDaFicha(obtida.ficha.okrs ?? []) : null, falhou: false })
      },
      () => {
        if (!descartada) setFicha({ painel, objetivos: null, falhou: true })
      },
    )
    return () => {
      descartada = true
    }
  }, [painel, tentativa])

  if (ficha?.painel !== painel || metas.situacao === 'carregando') return <EstadoVazio tipo="carregando" />
  // Sem saber as metas de hoje, "meta a definir" seria mentira.
  if (ficha.falhou || (metas.situacao === 'erro' && metas.lidoEm === null)) {
    return (
      <EstadoVazio
        tipo="erro"
        acao={{
          aoAcionar: () => {
            setTentativa((n) => n + 1)
            metas.recarregar()
          },
        }}
      />
    )
  }
  if (ficha.objetivos === null) return <EstadoVazio tipo="aguardando-implantacao" detalhe="a ficha deste painel ainda não foi publicada no banco" />

  const metaDe = (resultado: string) => metas.dados.find((m) => resultado.includes(m.trecho))
  return (
    <>
      {ficha.objetivos.map((o) => (
        <Superficie como="section" key={o.objetivo} className="flex flex-col">
          <h3 className="pb-2 text-subtitulo font-semibold">
            <ComEmBranco texto={o.objetivo} />
          </h3>
          <ul>
            {o.resultados.map((resultado) => {
              const meta = metaDe(resultado)
              return (
                <li key={resultado} data-resultado-chave className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-borda py-3">
                  <p className="min-w-0 flex-1 basis-72 text-corpo">
                    <ComEmBranco texto={resultado} />
                  </p>
                  <div className="flex items-center gap-3">
                    {meta ? (
                      <span className="numero text-corpo font-semibold">
                        {meta.unidade === 'BRL' ? `R$ ${numeroNaTela(meta.meta)}` : comUnidade(meta.meta, meta.unidade === '%' ? '%' : (UNIDADES.find((u) => u.id === meta.unidade)?.rotulo ?? null))}
                      </span>
                    ) : (
                      <EmBranco />
                    )}
                    <button type="button" className="botao-leve" onClick={() => setAberto(resultado)}>
                      Definir<span className="sr-only">: {resultado}</span>
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </Superficie>
      ))}
      {aberto && <DefinirMetaDoOkr painel={painel} resultado={aberto} meta={metaDe(aberto)} aoGravado={metas.recarregar} aoFechar={() => setAberto(null)} />}
    </>
  )
}

export function Metas() {
  const { permissoes } = useAcesso()
  const [painel, setPainel] = useState(2)
  const [parte, setParte] = useState<'okr' | 'kpi'>('okr')
  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Metas e OKRs">A meta de cada resultado-chave e de cada indicador. As metas comerciais do vendedor continuam no Champions e aparecem aqui só para leitura.</Cabecalho>
      {permissoes?.permissoes.perfil !== 'master' ? (
        <EstadoVazio tipo="sem-permissao" detalhe="meta é número do negócio: só o dono vê e define" />
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <SeletorDePainel valor={painel} aoMudar={setPainel} />
            <SeletorEmPilulas
              rotulo="Tipo de meta"
              opcoes={[
                { id: 'okr', rotulo: 'OKRs' },
                { id: 'kpi', rotulo: 'Indicadores' },
              ]}
              valor={parte}
              aoMudar={setParte}
            />
          </div>
          {parte === 'okr' ? <MetasDosOkrs key={painel} painel={painel} /> : <MetasDosIndicadores key={painel} painel={painel} />}
        </>
      )}
    </section>
  )
}
