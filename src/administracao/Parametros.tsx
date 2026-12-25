// Etapa 227: o período ao abrir, as tolerâncias e os prazos que o motor usa.
import { useState } from 'react'
import { gravarAdministracao, useAdmin, type LinhasDaAdministracao } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { Pilula } from '../design/Pilula'
import { exigirNumero, numeroNaTela, OPCOES_DO_PARAMETRO, valorNaTela } from './campos'
import { Cabecalho, Conteudo, Escolha, Formulario, Mudou, Texto } from './comum'

type Parametro = LinhasDaAdministracao['administracao_parametros']

const GRUPOS: Record<string, string> = {
  periodo: 'Ao abrir o painel',
  acesso: 'Acesso e sessão',
  sessao: 'Acesso e sessão',
  resumo: 'Resumo do dia e lista de presença',
  presenca: 'Resumo do dia e lista de presença',
  alerta: 'Alertas e atenção',
  atencao: 'Alertas e atenção',
  semaforo: 'Semáforo e comparação',
  comparacao: 'Semáforo e comparação',
  cruzamento: 'Semáforo e comparação',
  medida: 'Semáforo e comparação',
  prazo: 'Prazos',
  margem: 'Comercial e financeiro',
  comissao: 'Comercial e financeiro',
  cliente: 'Comercial e financeiro',
  financeiro: 'Comercial e financeiro',
  comunicacao: 'Comunicação e tarefas',
  tarefa: 'Comunicação e tarefas',
  compras: 'Compras, estoque, gravação e logística',
  estoque: 'Compras, estoque, gravação e logística',
  gravacao: 'Compras, estoque, gravação e logística',
  logistica: 'Compras, estoque, gravação e logística',
  frete: 'Compras, estoque, gravação e logística',
  posto: 'Pessoas e segurança',
  pessoas: 'Pessoas e segurança',
  furto: 'Pessoas e segurança',
  visao: 'Pessoas e segurança',
  ia: 'Pessoas e segurança',
}
const DO_SISTEMA = 'Funcionamento do sistema'
const ORDEM = [...new Set(Object.values(GRUPOS)), DO_SISTEMA]
const grupoDe = (chave: string) => GRUPOS[chave.split('.')[0] ?? ''] ?? DO_SISTEMA

/** Endereço, fuso e lista não se ajustam por aqui: um erro neles para o envio ou o resumo. */
const ajustavel = (p: Parametro) => p.tipo === 'number' || p.chave === 'resumo.hora' || p.chave in OPCOES_DO_PARAMETRO
const REGRA_DO_MANUAL = /\b(RN|DD|DEC)-\d+/

function Ajustar({ parametro, aoGravado, aoFechar }: { parametro: Parametro; aoGravado: () => void; aoFechar: () => void }) {
  const opcoes = OPCOES_DO_PARAMETRO[parametro.chave]
  const [valor, setValor] = useState(
    typeof parametro.valor === 'number' ? numeroNaTela(parametro.valor) : parametro.valor === null ? '' : String(parametro.valor),
  )
  const rotulo = parametro.unidade ? `Novo valor (${parametro.unidade})` : 'Novo valor'
  return (
    <Formulario
      titulo="Ajustar parâmetro"
      subtitulo={parametro.descricao}
      aviso={REGRA_DO_MANUAL.test(parametro.fonte) ? `Este valor é regra do manual (${parametro.fonte}). Mudar aqui muda o painel, não o manual.` : undefined}
      aoGravar={(motivo) =>
        gravarAdministracao('admin_definir_parametro', {
          p_chave: parametro.chave,
          p_valor: parametro.tipo === 'number' ? exigirNumero(valor, 'Novo valor') : valor,
          p_motivo: motivo,
        })
      }
      aoGravado={aoGravado}
      aoFechar={aoFechar}
    >
      <p className="text-corpo text-suave">Valor de hoje: {valorNaTela(parametro, parametro.valor)}</p>
      {opcoes ? (
        <Escolha rotulo={rotulo} valor={valor} opcoes={opcoes} aoMudar={setValor} />
      ) : (
        <Texto rotulo={rotulo} valor={valor} aoMudar={setValor} tipo={parametro.tipo === 'number' ? 'text' : 'time'} modo="decimal" />
      )}
    </Formulario>
  )
}

export function Parametros() {
  const leitura = useAdmin('administracao_parametros', {})
  const [aberto, setAberto] = useState<Parametro | null>(null)

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Parâmetros">O período com que o painel abre, as tolerâncias e os prazos. A mudança vale na próxima leitura do painel; o período ao abrir vale na próxima entrada.</Cabecalho>
      <Conteudo leitura={leitura}>
        {ORDEM.map((grupo) => {
          const itens = leitura.dados.filter((p) => grupoDe(p.chave) === grupo)
          if (itens.length === 0) return null
          return (
            <Superficie como="section" key={grupo} aria-label={grupo} className="flex flex-col">
              <h3 className="pb-2 text-subtitulo font-semibold">{grupo}</h3>
              <ul>
                {itens.map((p) => (
                  <li key={p.chave} data-parametro={p.chave} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-t border-borda py-3">
                    <div className="flex min-w-0 max-w-2xl flex-1 basis-72 flex-col gap-1">
                      <p className="text-corpo">{p.descricao}</p>
                      <p className="text-legenda text-suave">Origem: {p.fonte}</p>
                      <Mudou antes={valorNaTela(p, p.valor_anterior)} quem={p.mudou_quem} quando={p.mudou_quando} motivo={p.mudou_motivo} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {p.estado === 'proposta_inicial' && <Pilula tom="ambar">proposta inicial</Pilula>}
                      {p.estado === 'a_confirmar' && <Pilula tom="cinza">a confirmar</Pilula>}
                      <span className="numero text-corpo font-semibold">{valorNaTela(p, p.valor)}</span>
                      {ajustavel(p) ? (
                        <button type="button" className="botao-leve" onClick={() => setAberto(p)}>
                          Ajustar<span className="sr-only">: {p.descricao}</span>
                        </button>
                      ) : (
                        <span className="text-legenda text-suave">ajuste técnico</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Superficie>
          )
        })}
      </Conteudo>
      {aberto && <Ajustar parametro={aberto} aoGravado={leitura.recarregar} aoFechar={() => setAberto(null)} />}
    </section>
  )
}
