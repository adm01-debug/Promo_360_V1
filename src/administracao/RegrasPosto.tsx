// Etapa 231: a regra do tempo fora por cargo e por setor, com exceção por pessoa. Turno e posto vêm do DP.
import { useState } from 'react'
import { gravarAdministracao, useAdmin, type LinhasDaAdministracao } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { dia } from '../design/formato'
import { Pilula } from '../design/Pilula'
import { SUA_META } from '../design/textosDeEstado'
import { escreverPausas, inteiroOpcional, lerPausas, lerZonas } from './campos'
import { Cabecalho, Conteudo, Escolha, Formulario, Marcacoes, Texto } from './comum'

type Regra = LinhasDaAdministracao['administracao_regras_posto']
type Excecao = LinhasDaAdministracao['administracao_excecoes']

const SINAIS = [
  { id: 'computador', rotulo: 'Computador em uso' },
  { id: 'ordem_em_andamento', rotulo: 'Ordem em andamento' },
  { id: 'coletor', rotulo: 'Coletor' },
  { id: 'camera_setor', rotulo: 'Câmera do setor' },
]
/** Trilhas da linha do dia (Q29). Nenhuma marcada = ainda não definido para a função. */
const TRILHAS = [
  { id: 'jornada', rotulo: 'Jornada' },
  { id: 'entrega', rotulo: 'Entrega' },
  { id: 'tarefa', rotulo: 'Tarefa' },
  { id: 'computador', rotulo: 'Computador' },
  { id: 'posto_ocupado', rotulo: 'Posto ocupado' },
  { id: 'setor', rotulo: 'No setor' },
  { id: 'conversa', rotulo: 'Ligação e mensagem' },
  { id: 'leitura_coletor', rotulo: 'Leitura de coletor' },
  { id: 'fora_previsto', rotulo: 'Fora previsto' },
]
const QUEM_VE = [
  { id: 'dono', rotulo: 'Dono' },
  { id: 'coordenador_do_setor', rotulo: 'Coordenador do setor' },
  { id: 'coordenador_rh', rotulo: 'Coordenador de RH' },
]
const nomes = (opcoes: typeof SINAIS, ids: readonly string[]) => ids.map((id) => opcoes.find((o) => o.id === id)?.rotulo ?? id).join(', ')

interface Contexto {
  opcoes: LinhasDaAdministracao['administracao_opcoes'][]
  /** As duas chaves jurídicas de que o detalhe "onde esteve" depende. */
  ondeEsteveLiberado: boolean
}

function Editar(props: Contexto & { regra: Regra | null; excecao: Excecao | null; tipo: 'regra' | 'excecao'; aoGravado: () => void; aoFechar: () => void }) {
  const { opcoes, tipo, regra, excecao, ondeEsteveLiberado } = props
  const atual = tipo === 'regra' ? regra : excecao
  const ehExcecao = tipo === 'excecao'
  const [setor, setSetor] = useState(regra?.setor_id ?? '')
  const [cargo, setCargo] = useState(regra?.cargo_id ?? '')
  const [pessoa, setPessoa] = useState(excecao?.pessoa_id ?? '')
  const [sinais, setSinais] = useState<string[]>(atual?.sinais_em_posto ?? [])
  const [trilhas, setTrilhas] = useState<string[]>(regra?.trilhas ?? [])
  const [tolerancia, setTolerancia] = useState(String(atual?.tolerancia_saida_curta_min ?? ''))
  const [pausas, setPausas] = useState(escreverPausas(atual?.pausas_previstas ?? null))
  const [zonas, setZonas] = useState((atual?.zonas_validas ?? []).join(', '))
  const [alerta, setAlerta] = useState(String(atual?.alerta_apos_min ?? ''))
  const [quemVe, setQuemVe] = useState<string[]>(atual?.quem_ve ?? [])
  const [efetivo, setEfetivo] = useState(String(regra?.efetivo_minimo ?? ''))
  const [ondeEsteve, setOndeEsteve] = useState(atual?.detalhe_onde_esteve ? 'sim' : 'nao')
  const [de, setDe] = useState(atual?.vigente_de ?? '')
  const [ate, setAte] = useState(atual?.vigente_ate ?? '')

  const daLista = (t: string, vazio: string) => [{ id: '', rotulo: vazio }, ...opcoes.filter((o) => o.tipo === t).map((o) => ({ id: o.id, rotulo: o.nome }))]

  async function gravar(motivo: string) {
    if (ehExcecao ? !pessoa : !setor && !cargo) throw new Error(ehExcecao ? 'Escolha a pessoa.' : 'Escolha o setor, o cargo ou os dois.')
    if (de && ate && ate < de) throw new Error('A data final vem antes da inicial.')
    const listaDeZonas = lerZonas(zonas)
    const listaDePausas = lerPausas(pausas)
    // Na exceção, campo em branco herda da regra do cargo ou do setor.
    const ouHerda = <T,>(lista: T[]) => (ehExcecao && lista.length === 0 ? null : lista)
    const comuns = {
      ...(atual ? { id: atual.id } : {}),
      sinais_em_posto: ouHerda(sinais),
      tolerancia_saida_curta_min: inteiroOpcional(tolerancia, 'Tolerância de saída curta'),
      pausas_previstas: ouHerda(listaDePausas),
      zonas_validas: ouHerda(listaDeZonas),
      alerta_apos_min: inteiroOpcional(alerta, 'Vira alerta depois de', 1),
      quem_ve: ouHerda(quemVe),
      detalhe_onde_esteve: ondeEsteveLiberado ? ondeEsteve === 'sim' : ehExcecao ? null : false,
      vigente_de: de || null,
      vigente_ate: ate || null,
    }
    if (ehExcecao) await gravarAdministracao('admin_definir_excecao_pessoa', { p_excecao: { ...comuns, pessoa_id: pessoa, motivo }, p_motivo: motivo })
    else {
      await gravarAdministracao('admin_definir_regra_posto', {
        p_regra: { ...comuns, trilhas, setor_id: setor || null, cargo_id: cargo || null, efetivo_minimo: inteiroOpcional(efetivo, 'Mínimo de pessoas') },
        p_motivo: motivo,
      })
    }
  }

  const herda = ehExcecao ? ' Em branco, vale a regra do cargo ou do setor.' : ''
  return (
    <Formulario
      titulo={ehExcecao ? 'Exceção para uma pessoa' : 'Regra do tempo fora'}
      subtitulo="Não gera advertência: só mostra e avisa quem você escolher."
      aoGravar={gravar}
      aoGravado={props.aoGravado}
      aoFechar={props.aoFechar}
    >
      {ehExcecao ? (
        excecao ? <p className="text-corpo font-medium">{excecao.pessoa_nome}</p> : <Escolha rotulo="Pessoa" valor={pessoa} opcoes={daLista('pessoa', 'Escolha a pessoa')} aoMudar={setPessoa} />
      ) : (
        <>
          <Escolha rotulo="Setor" valor={setor} opcoes={daLista('setor', 'Qualquer setor')} aoMudar={setSetor} />
          <Escolha rotulo="Cargo" valor={cargo} opcoes={daLista('cargo', 'Qualquer cargo')} aoMudar={setCargo} />
        </>
      )}
      {!ehExcecao && <Marcacoes rotulo="Trilhas do dia que valem para a função (nenhuma = não definido)" opcoes={TRILHAS} marcadas={trilhas} aoMudar={setTrilhas} />}
      <Marcacoes rotulo={`O que conta como "em posto"${ehExcecao ? ' (nenhum = herda)' : ''}`} opcoes={SINAIS} marcadas={sinais} aoMudar={setSinais} />
      <Texto rotulo="Tolerância de saída curta (min)" nota={ehExcecao ? herda.trim() : 'Em branco, vale o parâmetro geral.'} valor={tolerancia} aoMudar={setTolerancia} modo="numeric" />
      <Texto rotulo="Pausas previstas" nota={`Exemplo: 10:00-10:15, 15:00-15:15.${herda}`} valor={pausas} aoMudar={setPausas} />
      <Texto rotulo="Zonas de trabalho válidas" nota={`Separe por vírgula. Banheiro e vestiário nunca entram.${herda}`} valor={zonas} aoMudar={setZonas} />
      <Texto rotulo="Vira alerta depois de (min)" nota={ehExcecao ? herda.trim() : 'Em branco, não vira alerta.'} valor={alerta} aoMudar={setAlerta} modo="numeric" />
      <Marcacoes rotulo={`Quem vê${ehExcecao ? ' (nenhum = herda)' : ''}`} opcoes={QUEM_VE} marcadas={quemVe} aoMudar={setQuemVe} />
      {!ehExcecao && <Texto rotulo="Mínimo de pessoas no setor" nota={`Em branco: ${SUA_META}.`} valor={efetivo} aoMudar={setEfetivo} modo="numeric" />}
      <Escolha
        rotulo='Detalhe "onde esteve"'
        nota={ondeEsteveLiberado ? undefined : 'Travado: depende das chaves jurídicas "onde esteve" e "tempo fora por pessoa", que estão desligadas.'}
        desabilitado={!ondeEsteveLiberado}
        valor={ondeEsteveLiberado ? ondeEsteve : 'nao'}
        opcoes={[
          { id: 'nao', rotulo: 'Desligado' },
          { id: 'sim', rotulo: 'Ligado' },
        ]}
        aoMudar={setOndeEsteve}
      />
      <Texto rotulo="Vale a partir de" nota="Em branco, vale de hoje." valor={de} aoMudar={setDe} tipo="date" />
      <Texto rotulo="Vale até" nota="Em branco, sem data para acabar." valor={ate} aoMudar={setAte} tipo="date" />
    </Formulario>
  )
}

function Resumo({ item }: { item: Regra | Excecao }) {
  const partes = [
    'trilhas' in item && item.trilhas?.length && `trilhas: ${nomes(TRILHAS, item.trilhas)}`,
    item.sinais_em_posto?.length && `em posto: ${nomes(SINAIS, item.sinais_em_posto)}`,
    item.tolerancia_saida_curta_min !== null && `tolerância de ${item.tolerancia_saida_curta_min} min`,
    escreverPausas(item.pausas_previstas) && `pausas: ${escreverPausas(item.pausas_previstas)}`,
    item.zonas_validas?.length && `zonas: ${item.zonas_validas.join(', ')}`,
    item.alerta_apos_min !== null && `alerta depois de ${item.alerta_apos_min} min`,
    item.quem_ve?.length && `quem vê: ${nomes(QUEM_VE, item.quem_ve)}`,
    `desde ${dia(item.vigente_de)}${item.vigente_ate ? ` até ${dia(item.vigente_ate)}` : ''}`,
  ]
  return <p className="text-legenda text-suave">{partes.filter(Boolean).join(' · ')}</p>
}

export function RegrasPosto() {
  const regras = useAdmin('administracao_regras_posto', {})
  const excecoes = useAdmin('administracao_excecoes', {})
  const opcoes = useAdmin('administracao_opcoes', {})
  const chaves = useAdmin('administracao_chaves', {})
  const [aberto, setAberto] = useState<{ tipo: 'regra' | 'excecao'; regra: Regra | null; excecao: Excecao | null } | null>(null)

  const ligada = (codigo: string) => chaves.dados.some((c) => c.codigo === codigo && c.ligada)
  const setores = opcoes.dados.filter((o) => o.tipo === 'setor')
  const temAlvo = opcoes.dados.some((o) => o.tipo === 'setor' || o.tipo === 'cargo')
  const temPessoa = opcoes.dados.some((o) => o.tipo === 'pessoa')
  const vencida = (ate: string | null) => ate !== null && ate < new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Tempo fora por cargo e por setor">Cada cargo e cada setor com a sua regra de "em posto". Sem regra, o indicador mostra "regra não cadastrada", em cinza.</Cabecalho>

      <Superficie como="section" className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-subtitulo font-semibold">Regras</h3>
          {temAlvo && (
            <button type="button" className="botao-leve" onClick={() => setAberto({ tipo: 'regra', regra: null, excecao: null })}>
              Incluir regra
            </button>
          )}
        </div>
        {opcoes.situacao === 'sem_dado' && <p className="text-corpo text-suave">Os setores, os cargos e as pessoas ainda não chegaram do Departamento Pessoal. Quando chegarem, você cadastra as regras aqui.</p>}
        <Conteudo leitura={regras} vazio="nenhuma regra cadastrada">
          <ul>
            {regras.dados.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-borda py-3">
                <div className="flex min-w-0 flex-1 basis-72 flex-col gap-1">
                  <p className="text-corpo font-medium">{[r.setor_nome, r.cargo_nome].filter(Boolean).join(' · ')}</p>
                  <Resumo item={r} />
                </div>
                {vencida(r.vigente_ate) && <Pilula tom="cinza">vencida</Pilula>}
                <button type="button" className="botao-leve" onClick={() => setAberto({ tipo: 'regra', regra: r, excecao: null })}>
                  Mudar<span className="sr-only">: {[r.setor_nome, r.cargo_nome].filter(Boolean).join(' · ')}</span>
                </button>
              </li>
            ))}
          </ul>
        </Conteudo>
      </Superficie>

      <Superficie como="section" className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-subtitulo font-semibold">Exceções por pessoa</h3>
          {temPessoa && (
            <button type="button" className="botao-leve" onClick={() => setAberto({ tipo: 'excecao', regra: null, excecao: null })}>
              Incluir exceção
            </button>
          )}
        </div>
        <Conteudo leitura={excecoes} vazio="nenhuma exceção">
          <ul>
            {excecoes.dados.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-borda py-3">
                <div className="flex min-w-0 flex-1 basis-72 flex-col gap-1">
                  <p className="text-corpo font-medium">{e.pessoa_nome}</p>
                  <Resumo item={e} />
                  <p className="text-legenda text-suave">Motivo: {e.motivo}</p>
                </div>
                {vencida(e.vigente_ate) && <Pilula tom="cinza">vencida</Pilula>}
                <button type="button" className="botao-leve" onClick={() => setAberto({ tipo: 'excecao', regra: null, excecao: e })}>
                  Mudar<span className="sr-only">: {e.pessoa_nome}</span>
                </button>
              </li>
            ))}
          </ul>
        </Conteudo>
      </Superficie>

      {setores.length > 0 && (
        <Superficie como="section" className="flex flex-col gap-2">
          <h3 className="text-subtitulo font-semibold">Turno de cada setor</h3>
          <p className="text-corpo text-suave">Vem do Departamento Pessoal e só muda lá.</p>
          <ul>
            {setores.map((s) => (
              <li key={s.id} className="flex justify-between gap-3 border-t border-borda py-2 text-corpo">
                <span>{s.nome}</span>
                <span className="text-suave">{s.escala ?? 'escala não cadastrada (usando 08h–18h)'}</span>
              </li>
            ))}
          </ul>
        </Superficie>
      )}

      {aberto && (
        <Editar
          {...aberto}
          opcoes={opcoes.dados}
          ondeEsteveLiberado={ligada('pessoa_onde_esteve') && ligada('tempo_fora_por_pessoa')}
          aoGravado={aberto.tipo === 'regra' ? regras.recarregar : excecoes.recarregar}
          aoFechar={() => setAberto(null)}
        />
      )}
    </section>
  )
}
