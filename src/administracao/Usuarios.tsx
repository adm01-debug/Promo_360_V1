// Etapa 232: o que cada pessoa vê. Ninguém é criado nem excluído aqui: a pessoa nasce no Departamento Pessoal.
import { useState } from 'react'
import { useAcesso } from '../auth/contexto'
import { gravarAdministracao, useAdmin, type LinhasDaAdministracao } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { dataHora, dia } from '../design/formato'
import { Pilula } from '../design/Pilula'
import { PAINEIS } from '../paineis/fichas'
import { PERFIL } from './campos'
import { Cabecalho, Conteudo, Formulario } from './comum'
import { Paginas, POR_PAGINA } from './Paginas'

type Usuario = LinhasDaAdministracao['admin_usuarios']

const SENSIVEIS = [
  { id: 'margem', rotulo: 'Margem' },
  { id: 'salario', rotulo: 'Salário' },
  { id: 'advertencia', rotulo: 'Advertências' },
  { id: 'motivo_medico', rotulo: 'Motivo médico' },
]
const RENTABILIDADE = 3
const nomeDe = (u: Pick<Usuario, 'nome_exibicao' | 'perfil'>) => u.nome_exibicao ?? `${PERFIL[u.perfil] ?? u.perfil} (sem vínculo com o Departamento Pessoal)`

interface Mudanca {
  titulo: string
  subtitulo: string
  efeito: string
  aviso?: string
  botao: string
  gravar: (motivo: string) => Promise<void>
}

function mudancaDePainel(u: Usuario, painel: { n: number; nome: string }): Mudanca {
  const tem = u.paineis.includes(painel.n)
  return {
    titulo: tem ? 'Retirar painel' : 'Liberar painel',
    subtitulo: `${painel.nome} · ${nomeDe(u)}`,
    efeito: tem ? 'A pessoa deixa de ver o painel na próxima leitura.' : 'A pessoa passa a ver os números deste painel.',
    botao: tem ? 'Retirar' : 'Liberar',
    gravar: (motivo) => gravarAdministracao(tem ? 'admin_revogar_painel' : 'admin_liberar_painel', { p_usuario: u.usuario_id, p_painel: painel.n, p_motivo: motivo }),
  }
}

function mudancaDeSensivel(u: Usuario, tipo: { id: string; rotulo: string }): Mudanca {
  const tem = u.dados_sensiveis.includes(tipo.id)
  return {
    titulo: tem ? 'Retirar dado sensível' : 'Liberar dado sensível',
    subtitulo: `${tipo.rotulo} · ${nomeDe(u)}`,
    efeito: tem ? 'A pessoa deixa de ver este dado.' : 'A pessoa passa a ver este dado nos painéis que ela já tem.',
    aviso: tem ? undefined : 'Dado sensível: por padrão, só o dono vê.',
    botao: tem ? 'Retirar' : 'Liberar',
    gravar: (motivo) => gravarAdministracao(tem ? 'admin_revogar_dado_sensivel' : 'admin_liberar_dado_sensivel', { p_usuario: u.usuario_id, p_tipo: tipo.id, p_motivo: motivo }),
  }
}

function mudancaDeCoordenador(u: Usuario): Mudanca {
  const marcado = u.eh_coordenador_comercial
  return {
    titulo: marcado ? 'Tirar a marca de Coordenador Comercial' : 'Marcar como Coordenador Comercial',
    subtitulo: nomeDe(u),
    efeito: marcado ? 'O painel Rentabilidade e a margem deixam de valer para esta pessoa na hora.' : 'A pessoa passa a poder receber o painel Rentabilidade e a margem, que você libera à parte.',
    botao: marcado ? 'Tirar a marca' : 'Marcar',
    gravar: (motivo) => gravarAdministracao('admin_marcar_coordenador_comercial', { p_usuario: u.usuario_id, p_marcado: !marcado, p_motivo: motivo }),
  }
}

function Alternar({ ligado, rotulo, desabilitado, aoClicar }: { ligado: boolean; rotulo: string; desabilitado: boolean; aoClicar: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={ligado}
      disabled={desabilitado}
      onClick={aoClicar}
      className={`inline-flex min-h-controle-p items-center rounded-pilula border px-3 text-legenda font-medium disabled:opacity-60 ${
        ligado ? 'border-destaque bg-destaque-suave text-destaque-texto' : 'border-borda bg-superficie text-suave hover:bg-realce'
      }`}
    >
      {rotulo}
      {ligado && <span className="sr-only">, liberado</span>}
    </button>
  )
}

function CartaoDoUsuario({ usuario: u, ehDono, aoMudar }: { usuario: Usuario; ehDono: boolean; aoMudar: (m: Mudanca) => void }) {
  const editavel = ehDono && u.ativo
  return (
    <Superficie como="li" data-usuario={u.usuario_id} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-corpo font-semibold">{nomeDe(u)}</h3>
          <p className="text-legenda text-suave">
            {PERFIL[u.perfil] ?? u.perfil} · desde {dia(u.criado_em)}
          </p>
        </div>
        {!u.ativo && <Pilula tom="cinza">desativado{u.motivo_inativo ? `: ${u.motivo_inativo}` : ''}</Pilula>}
      </div>
      {u.perfil === 'master' && <p className="text-corpo text-suave">Vê os 13 painéis e todos os dados sensíveis.</p>}
      {u.perfil === 'dev' && <p className="text-corpo text-suave">Vê só o painel Sistemas e a administração. Não recebe número do negócio nem dado sensível.</p>}
      {u.perfil === 'leitor' && (
        <>
          <div role="group" aria-label={`Painéis de ${nomeDe(u)}`} className="flex flex-wrap gap-2">
            {PAINEIS.map((p) => (
              <Alternar
                key={p.n}
                rotulo={p.nome}
                ligado={u.paineis.includes(p.n)}
                desabilitado={!editavel || (p.n === RENTABILIDADE && !u.eh_coordenador_comercial && !u.paineis.includes(p.n))}
                aoClicar={() => aoMudar(mudancaDePainel(u, p))}
              />
            ))}
          </div>
          <div role="group" aria-label={`Dados sensíveis de ${nomeDe(u)}`} className="flex flex-wrap items-center gap-2 border-t border-borda pt-3">
            <span className="text-legenda text-suave">Dados sensíveis:</span>
            {SENSIVEIS.map((s) => (
              <Alternar
                key={s.id}
                rotulo={s.rotulo}
                ligado={u.dados_sensiveis.includes(s.id)}
                desabilitado={!editavel || (s.id === 'margem' && !u.eh_coordenador_comercial && !u.dados_sensiveis.includes(s.id))}
                aoClicar={() => aoMudar(mudancaDeSensivel(u, s))}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-borda pt-3">
            <Alternar rotulo="Coordenador Comercial" ligado={u.eh_coordenador_comercial} desabilitado={!editavel} aoClicar={() => aoMudar(mudancaDeCoordenador(u))} />
            <span className="text-legenda text-suave">Rentabilidade e margem só podem ser liberadas a quem tem esta marca.</span>
          </div>
        </>
      )}
    </Superficie>
  )
}

export function Usuarios() {
  const { permissoes } = useAcesso()
  const ehDono = permissoes?.permissoes.perfil === 'master'
  const [pagina, setPagina] = useState(0)
  const usuarios = useAdmin('admin_usuarios', { p_limite: POR_PAGINA, p_deslocamento: pagina * POR_PAGINA })
  const pedidos = useAdmin('admin_pedidos_recuperacao', { p_limite: 20 })
  const [mudanca, setMudanca] = useState<Mudanca | null>(null)
  const abertos = pedidos.dados.filter((p) => p.estado === 'aberto')

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Usuários e o que cada um vê">
        A pessoa nasce no Departamento Pessoal (Central de Acessos). Aqui o dono só libera os painéis e os dados sensíveis; quem é desligado lá perde o acesso.
      </Cabecalho>
      {!ehDono && <p className="text-corpo text-suave">Só o dono muda o que cada um vê.</p>}

      {abertos.length > 0 && (
        <Superficie como="section" className="flex flex-col gap-2">
          <h3 className="text-subtitulo font-semibold">Pedidos de troca do autenticador</h3>
          <ul>
            {abertos.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-borda py-3">
                <p className="text-corpo">
                  {p.nome_exibicao ?? 'Usuário sem vínculo com o Departamento Pessoal'} <span className="text-suave">· pediu em {dataHora(p.pedido_em)}</span>
                </p>
                <button
                  type="button"
                  className="botao-leve"
                  onClick={() =>
                    setMudanca({
                      titulo: 'Registrar a troca do autenticador',
                      subtitulo: p.nome_exibicao ?? '',
                      efeito: 'Isto só registra que o pedido foi atendido. O autenticador antigo é retirado à parte, na manutenção.',
                      aviso: 'Antes de registrar, confirme fora do sistema que é mesmo a pessoa.',
                      botao: 'Registrar',
                      gravar: async (motivo) => {
                        await gravarAdministracao('admin_registrar_troca_autenticador', { p_usuario: p.usuario_id, p_motivo: motivo })
                        pedidos.recarregar()
                      },
                    })
                  }
                >
                  Registrar a troca
                </button>
              </li>
            ))}
          </ul>
        </Superficie>
      )}

      <Conteudo leitura={usuarios} vazio="nenhum usuário nesta página">
        <ul className="flex flex-col gap-3">
          {usuarios.dados.map((u) => (
            <CartaoDoUsuario key={u.usuario_id} usuario={u} ehDono={ehDono} aoMudar={setMudanca} />
          ))}
        </ul>
      </Conteudo>
      <Paginas pagina={pagina} naPagina={usuarios.dados.length} aoMudar={setPagina} />

      {mudanca && (
        <Formulario
          titulo={mudanca.titulo}
          subtitulo={mudanca.subtitulo}
          aviso={mudanca.aviso}
          rotuloDeGravar={mudanca.botao}
          aoGravar={mudanca.gravar}
          aoGravado={usuarios.recarregar}
          aoFechar={() => setMudanca(null)}
        >
          <p className="text-corpo">{mudanca.efeito}</p>
        </Formulario>
      )}
    </section>
  )
}
