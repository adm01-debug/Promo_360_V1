// Etapa 230: quem recebe cada aviso e por qual canal. Telefone e e-mail não ficam aqui: o Zapp resolve pela pessoa.
import { useState } from 'react'
import { gravarAdministracao, useAdmin, type LinhasDaAdministracao } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { Pilula } from '../design/Pilula'
import { inteiroOpcional } from './campos'
import { Cabecalho, Conteudo, Escolha, Formulario, SeletorDePainel, Texto } from './comum'

type Destinatario = LinhasDaAdministracao['administracao_destinatarios']
type Papel = LinhasDaAdministracao['administracao_papeis']

const PAPEIS = [
  { id: 'dono', rotulo: 'Dono' },
  { id: 'coordenador_do_setor', rotulo: 'Coordenador do setor' },
  { id: 'coordenador_rh', rotulo: 'Coordenador de RH' },
  { id: 'ti', rotulo: 'TI' },
]
const GRUPOS: Record<string, string> = {
  dono: 'Avisos gerais',
  so_master: 'Avisos só do dono',
  risco_furto: 'Risco de furto',
  posto_critico_descoberto: 'Posto crítico descoberto',
  erro_integracao: 'Erro de integração entre sistemas',
}
const CANAIS: Record<string, string> = { whatsapp: 'WhatsApp', email: 'e-mail' }
const nomeDoGrupo = (grupo: string) => GRUPOS[grupo] ?? grupo.replace(/_/g, ' ')
const quemE = (d: Destinatario) => d.pessoa_nome ?? PAPEIS.find((p) => p.id === d.papel)?.rotulo ?? 'pessoa não encontrada'

type Alvo = { tipo: 'grupo'; grupo: string } | { tipo: 'regra'; codigo: string; nome: string }

function Editar(props: { alvo: Alvo | null; atual: Destinatario | null; aoGravado: () => void; aoFechar: () => void }) {
  const { atual } = props
  const pessoas = useAdmin('administracao_opcoes', {})
  const [quem, setQuem] = useState(atual ? (atual.papel ?? `pessoa:${atual.pessoa_id}`) : 'dono')
  const [canal, setCanal] = useState(atual?.canal ?? 'whatsapp')
  const [modo, setModo] = useState(atual?.modo ?? 'imediato')
  const [ordem, setOrdem] = useState(String(atual?.ordem ?? 1))
  const [espera, setEspera] = useState(atual?.escalona_apos_min ? String(atual.escalona_apos_min) : '10')
  const [ativo, setAtivo] = useState(atual?.ativo === false ? 'nao' : 'sim')
  // Sem alvo escolhido no botão, a pessoa escolhe a regra.
  const [painel, setPainel] = useState(1)
  const regras = useAdmin('administracao_alertas', { p_painel: painel }, props.alvo === null)
  const [codigo, setCodigo] = useState('')

  async function gravar(motivo: string) {
    const alvo = props.alvo ?? (codigo ? { tipo: 'regra' as const, codigo, nome: '' } : null)
    if (!alvo) throw new Error('Escolha a regra.')
    if (modo === 'imediato' && canal !== 'whatsapp') throw new Error('Aviso na hora só sai por WhatsApp.')
    const substituto = ordem !== '1'
    const minutos = substituto ? inteiroOpcional(espera, 'Minutos sem leitura', 1) : null
    if (substituto && minutos === null) throw new Error('Diga depois de quantos minutos o substituto recebe.')
    await gravarAdministracao('admin_definir_destinatario', {
      p_destinatario: {
        ...(atual ? { id: atual.id } : {}),
        regra_codigo: alvo.tipo === 'regra' ? alvo.codigo : null,
        grupo: alvo.tipo === 'grupo' ? alvo.grupo : null,
        pessoa_id: quem.startsWith('pessoa:') ? quem.slice(7) : null,
        papel: quem.startsWith('pessoa:') ? null : quem,
        canal,
        modo,
        ordem: Number(ordem),
        escalona_apos_min: minutos,
        ativo: ativo === 'sim',
      },
      p_motivo: motivo,
    })
  }

  const listaDePessoas = pessoas.dados.filter((o) => o.tipo === 'pessoa').map((o) => ({ id: `pessoa:${o.id}`, rotulo: o.nome }))
  if (atual?.pessoa_id && !listaDePessoas.some((p) => p.id === `pessoa:${atual.pessoa_id}`)) listaDePessoas.push({ id: `pessoa:${atual.pessoa_id}`, rotulo: quemE(atual) })

  return (
    <Formulario
      titulo={atual ? 'Mudar quem recebe' : 'Incluir quem recebe'}
      subtitulo={props.alvo ? (props.alvo.tipo === 'grupo' ? nomeDoGrupo(props.alvo.grupo) : props.alvo.nome) : 'Destinatário de uma regra só'}
      aoGravar={gravar}
      aoGravado={props.aoGravado}
      aoFechar={props.aoFechar}
    >
      {props.alvo === null && (
        <>
          <SeletorDePainel
            valor={painel}
            aoMudar={(n) => {
              setPainel(n)
              setCodigo('')
            }}
          />
          <Escolha
            rotulo="Regra"
            nota="Com destinatário próprio, a regra deixa de seguir o grupo dela."
            valor={codigo}
            opcoes={[{ id: '', rotulo: regras.situacao === 'carregando' ? 'Carregando…' : 'Escolha a regra' }, ...regras.dados.map((r) => ({ id: r.codigo, rotulo: r.nome }))]}
            aoMudar={setCodigo}
          />
        </>
      )}
      <Escolha
        rotulo="Quem recebe"
        nota={listaDePessoas.length === 0 ? 'As pessoas aparecem aqui quando o Departamento Pessoal enviar o cadastro.' : 'Receber aviso não dá acesso ao painel.'}
        valor={quem}
        opcoes={[...PAPEIS, ...listaDePessoas]}
        aoMudar={setQuem}
      />
      <Escolha
        rotulo="Quando"
        valor={modo}
        opcoes={[
          { id: 'imediato', rotulo: 'Na hora (só alerta crítico)' },
          { id: 'resumo_8h', rotulo: 'No resumo do dia' },
        ]}
        aoMudar={setModo}
      />
      <Escolha rotulo="Canal" valor={canal} opcoes={Object.entries(CANAIS).map(([id, rotulo]) => ({ id, rotulo }))} aoMudar={setCanal} />
      <Escolha
        rotulo="Ordem"
        valor={ordem}
        opcoes={[
          { id: '1', rotulo: 'Recebe primeiro' },
          { id: '2', rotulo: '1º substituto' },
          { id: '3', rotulo: '2º substituto' },
        ]}
        aoMudar={setOrdem}
      />
      {ordem !== '1' && <Texto rotulo="Minutos sem leitura até chamar o substituto" valor={espera} aoMudar={setEspera} modo="numeric" />}
      {atual && (
        <Escolha
          rotulo="Situação"
          valor={ativo}
          opcoes={[
            { id: 'sim', rotulo: 'Recebendo' },
            { id: 'nao', rotulo: 'Desligado' },
          ]}
          aoMudar={setAtivo}
        />
      )}
    </Formulario>
  )
}

const rotuloDoPapel = (papel: string) => PAPEIS.find((p) => p.id === papel)?.rotulo ?? papel

function EscolherSetor({ papel, aoGravado, aoFechar }: { papel: Papel; aoGravado: () => void; aoFechar: () => void }) {
  const opcoes = useAdmin('administracao_opcoes', {})
  const [setor, setSetor] = useState(papel.setor_id ?? '')
  const setores = opcoes.dados.filter((o) => o.tipo === 'setor').map((o) => ({ id: o.id, rotulo: o.nome }))
  if (papel.setor_id && !setores.some((s) => s.id === papel.setor_id)) setores.push({ id: papel.setor_id, rotulo: papel.setor_nome ?? 'setor atual' })
  return (
    <Formulario
      titulo={`Setor de ${rotuloDoPapel(papel.papel)}`}
      subtitulo="Quem recebe é o coordenador deste setor no Departamento Pessoal. Se ele mudar lá, muda aqui sozinho."
      aoGravar={async (motivo) => {
        // Sem a lista, gravar em branco apagaria a escolha sem querer.
        if (!setor && !papel.setor_id) throw new Error('Escolha o setor.')
        await gravarAdministracao('administracao_definir_papel', { p_papel: papel.papel, p_setor: setor || null, p_motivo: motivo })
      }}
      aoGravado={aoGravado}
      aoFechar={aoFechar}
    >
      <Escolha
        rotulo="Setor"
        nota={setores.length === 0 ? 'Os setores aparecem aqui quando o Departamento Pessoal enviar o cadastro.' : undefined}
        valor={setor}
        opcoes={[{ id: '', rotulo: 'Nenhum' }, ...setores]}
        aoMudar={setSetor}
      />
    </Formulario>
  )
}

/** Qual setor é o RH e qual é a TI. */
function SetoresDosPapeis({ aoMudar }: { aoMudar: () => void }) {
  const papeis = useAdmin('administracao_papeis', {})
  const [aberto, setAberto] = useState<Papel | null>(null)
  return (
    <Superficie como="section" className="flex flex-col gap-2">
      <h3 className="text-subtitulo font-semibold">Quem é o RH e quem é a TI</h3>
      <p className="text-corpo text-suave">Escolha o setor uma vez. O aviso vai para quem coordena esse setor no Departamento Pessoal.</p>
      <Conteudo leitura={papeis}>
        <ul>
          {papeis.dados.map((p) => (
            <li key={p.papel} data-papel={p.papel} className="flex flex-wrap items-center justify-between gap-3 border-t border-borda py-3">
              <div className="flex flex-col gap-1">
                <p className="text-corpo font-medium">{rotuloDoPapel(p.papel)}</p>
                <p className="text-legenda text-suave">{p.setor_nome ? `${p.setor_nome} · ${p.pessoa_nome ?? 'setor sem coordenador no DP'}` : 'setor não escolhido'}</p>
              </div>
              <div className="flex items-center gap-3">
                {!p.pessoa_nome && (
                  <Pilula tom="critico" icone="critico">
                    sem pessoa
                  </Pilula>
                )}
                <button type="button" className="botao-leve" onClick={() => setAberto(p)}>
                  Escolher setor<span className="sr-only">: {rotuloDoPapel(p.papel)}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Conteudo>
      {aberto && (
        <EscolherSetor
          papel={aberto}
          aoGravado={() => {
            papeis.recarregar()
            aoMudar()
          }}
          aoFechar={() => setAberto(null)}
        />
      )}
    </Superficie>
  )
}

function Lista({ itens, aoEditar }: { itens: readonly Destinatario[]; aoEditar: (d: Destinatario) => void }) {
  return (
    <ul>
      {itens.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-borda py-3">
          <div className="flex flex-col gap-1">
            <p className="text-corpo font-medium">{quemE(d)}</p>
            <p className="text-legenda text-suave">
              {CANAIS[d.canal] ?? d.canal} · {d.modo === 'imediato' ? 'na hora' : 'no resumo do dia'}
              {d.ordem > 1 && ` · substituto, depois de ${d.escalona_apos_min} min sem leitura`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!d.ativo ? <Pilula tom="cinza">desligado</Pilula> : !d.resolvido && <Pilula tom="critico" icone="critico">sem pessoa cadastrada</Pilula>}
            <button type="button" className="botao-leve" onClick={() => aoEditar(d)}>
              Mudar<span className="sr-only">: {quemE(d)}</span>
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function Destinatarios() {
  const destinatarios = useAdmin('administracao_destinatarios', {})
  const grupos = useAdmin('administracao_grupos_de_aviso', {})
  const [aberto, setAberto] = useState<{ alvo: Alvo | null; atual: Destinatario | null } | null>(null)

  // Sem a lista de quem recebe, o grupo pareceria sem dono: as duas leituras valem juntas.
  const leitura = destinatarios.situacao === 'pronto' || destinatarios.situacao === 'sem_dado' ? grupos : destinatarios
  const editar = (d: Destinatario) =>
    setAberto({ atual: d, alvo: d.regra_codigo ? { tipo: 'regra', codigo: d.regra_codigo, nome: d.regra_nome ?? d.regra_codigo } : { tipo: 'grupo', grupo: d.grupo ?? '' } })
  const porRegra = destinatarios.dados.filter((d) => d.regra_codigo)

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Quem recebe cada aviso">Por papel ou por pessoa. Telefone e e-mail não ficam aqui: o contato é o do Departamento Pessoal. Em vermelho, o aviso que hoje não chegaria a ninguém.</Cabecalho>
      <SetoresDosPapeis aoMudar={destinatarios.recarregar} />
      <Conteudo leitura={leitura}>
        {grupos.dados.map((g) => {
          const itens = destinatarios.dados.filter((d) => d.grupo === g.grupo)
          const semDono = !itens.some((d) => d.ativo && d.resolvido)
          return (
            <Superficie como="section" key={g.grupo} data-grupo={g.grupo} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h3 className="text-subtitulo font-semibold">{nomeDoGrupo(g.grupo)}</h3>
                  <p className="text-legenda text-suave">
                    {g.regras} {g.regras === 1 ? 'regra' : 'regras'}, {g.regras_na_hora} na hora
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {semDono && itens.length > 0 && <Pilula tom="critico" icone="critico">não chega a ninguém</Pilula>}
                  {itens.length === 0 &&
                    (g.dono_alcancavel ? (
                      <Pilula tom="ambar">sem cadastro: vai só ao dono</Pilula>
                    ) : (
                      <Pilula tom="critico" icone="critico">
                        sem cadastro, e o dono ainda não tem vínculo no DP
                      </Pilula>
                    ))}
                  <button type="button" className="botao-leve" onClick={() => setAberto({ alvo: { tipo: 'grupo', grupo: g.grupo }, atual: null })}>
                    Incluir{' '}<span className="sr-only">em {nomeDoGrupo(g.grupo)}</span>
                  </button>
                </div>
              </div>
              <Lista itens={itens} aoEditar={editar} />
            </Superficie>
          )
        })}
        <Superficie como="section" className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-subtitulo font-semibold">Regras com destinatário próprio</h3>
            <button type="button" className="botao-leve" onClick={() => setAberto({ alvo: null, atual: null })}>
              Incluir em uma regra
            </button>
          </div>
          {porRegra.length === 0 && <p className="text-corpo text-suave">Nenhuma: todas seguem o grupo.</p>}
          {[...new Set(porRegra.map((d) => d.regra_codigo))].map((codigo) => {
            const itens = porRegra.filter((d) => d.regra_codigo === codigo)
            return (
              <div key={codigo} className="flex flex-col gap-1 pt-2">
                <h4 className="text-corpo font-semibold">{itens[0]?.regra_nome}</h4>
                <Lista itens={itens} aoEditar={editar} />
              </div>
            )
          })}
        </Superficie>
      </Conteudo>
      {aberto && <Editar {...aberto} aoGravado={destinatarios.recarregar} aoFechar={() => setAberto(null)} />}
    </section>
  )
}
