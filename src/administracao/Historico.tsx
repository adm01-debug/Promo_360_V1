// Etapa 234: tudo o que foi mudado na administração e quem abriu o quê. Só leitura; nada sai daqui.
import { useState } from 'react'
import { useAdmin } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { dataHora } from '../design/formato'
import { SeletorEmPilulas } from '../design/SeletorEmPilulas'
import { PAINEIS } from '../paineis/fichas'
import { nomeDeQuem } from './campos'
import { Cabecalho, Conteudo, Escolha, Texto } from './comum'
import { camposMudados } from './diferenca'
import { Paginas, POR_PAGINA } from './Paginas'

const TELAS: Record<string, string> = {
  'config.parametro': 'Parâmetros',
  'config.meta': 'Metas de indicador',
  'config.okr_meta': 'Metas de OKR',
  'config.limite_alerta': 'Limites de alerta',
  'alerta.fase_silencio': 'Fase de silêncio',
  'config.destinatario_aviso': 'Quem recebe',
  'config.papel_setor': 'Setor do RH e da TI',
  'config.regra_posto': 'Tempo fora',
  'config.excecao_pessoa': 'Exceções por pessoa',
  'acesso.usuario': 'Usuários',
  'acesso.permissao_painel': 'Painéis liberados',
  'acesso.permissao_dado_sensivel': 'Dados sensíveis liberados',
  'acesso.pedido_recuperacao': 'Troca de autenticador',
  'config.chave': 'Chaves jurídicas',
  'config.politica_retencao': 'Tempo de guarda dos dados',
}
const OPERACAO: Record<string, string> = { INSERT: 'incluído', UPDATE: 'mudado', DELETE: 'retirado' }
const ACESSO: Record<string, string> = {
  entrada: 'entrou',
  saida: 'saiu',
  painel_aberto: 'abriu o painel',
  ficha_aberta: 'abriu a ficha de um colaborador',
  administracao_aberta: 'abriu a administração',
  negado: 'tentou abrir e foi negado',
}
const linha = 'border-t border-borda align-top'
const celula = 'px-4 py-3'

interface Filtros {
  pessoa: string
  desde: string
  ate: string
}

function Alteracoes({ filtros, tela, pagina, aoPaginar }: { filtros: Filtros; tela: string; pagina: number; aoPaginar: (n: number) => void }) {
  const leitura = useAdmin('administracao_historico', {
    p_limite: POR_PAGINA,
    p_deslocamento: pagina * POR_PAGINA,
    ...(tela && { p_tabela: tela }),
    ...(filtros.pessoa && { p_autor: filtros.pessoa }),
    ...(filtros.desde && { p_desde: filtros.desde }),
    ...(filtros.ate && { p_ate: filtros.ate }),
  })
  return (
    <>
      <Conteudo leitura={leitura} vazio="nenhuma alteração com estes filtros">
        <Superficie respiro="nenhum" role="region" aria-label="Alterações na administração" tabIndex={0} className="overflow-x-auto">
          <table className="w-full border-collapse text-corpo">
            <caption className="sr-only">Alterações na administração</caption>
            <thead className="text-left text-legenda text-suave">
              <tr>
                {['Quando', 'Quem', 'Tela', 'O que mudou', 'Motivo'].map((c) => (
                  <th key={c} scope="col" className={`${celula} font-medium`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leitura.dados.map((h) => (
                <tr key={h.id} className={linha}>
                  <td className={`${celula} numero whitespace-nowrap`}>{dataHora(h.quando)}</td>
                  <td className={celula}>{nomeDeQuem(h.autor_nome ?? h.autor_perfil)}</td>
                  <td className={celula}>{TELAS[h.tabela] ?? h.tabela}</td>
                  <td className={celula}>
                    <p>
                      {OPERACAO[h.operacao] ?? h.operacao}
                      {h.registro_nome && <span className="text-suave"> · {nomeDeQuem(h.registro_nome)}</span>}
                    </p>
                    <ul className="text-legenda text-suave">
                      {camposMudados(h.valor_anterior, h.valor_novo).map((c) => (
                        <li key={c.campo} className="break-words">
                          {c.campo}: {h.operacao === 'INSERT' ? c.depois : `${c.antes} → ${c.depois}`}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className={celula}>{h.motivo ?? 'sem motivo registrado'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Superficie>
      </Conteudo>
      <Paginas pagina={pagina} naPagina={leitura.dados.length} aoMudar={aoPaginar} />
    </>
  )
}

function Acessos({ filtros, pagina, aoPaginar }: { filtros: Filtros; pagina: number; aoPaginar: (n: number) => void }) {
  const leitura = useAdmin('administracao_acessos', {
    p_limite: POR_PAGINA,
    p_deslocamento: pagina * POR_PAGINA,
    ...(filtros.pessoa && { p_usuario: filtros.pessoa }),
    ...(filtros.desde && { p_desde: filtros.desde }),
    ...(filtros.ate && { p_ate: filtros.ate }),
  })
  return (
    <>
      <Conteudo leitura={leitura} vazio="nenhum acesso com estes filtros">
        <Superficie respiro="nenhum" role="region" aria-label="Acessos ao painel" tabIndex={0} className="overflow-x-auto">
          <table className="w-full border-collapse text-corpo">
            <caption className="sr-only">Acessos ao painel</caption>
            <thead className="text-left text-legenda text-suave">
              <tr>
                {['Quando', 'Quem', 'O que fez'].map((c) => (
                  <th key={c} scope="col" className={`${celula} font-medium`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leitura.dados.map((a) => (
                <tr key={a.id} className={linha}>
                  <td className={`${celula} numero whitespace-nowrap`}>{dataHora(a.quando)}</td>
                  <td className={celula}>{nomeDeQuem(a.usuario_nome ?? a.usuario_perfil)}</td>
                  <td className={`${celula} ${a.tipo === 'negado' ? 'font-semibold text-critico-texto' : ''}`}>
                    {ACESSO[a.tipo] ?? a.tipo}
                    {a.painel !== null && ` ${PAINEIS.find((p) => p.n === a.painel)?.nome ?? a.painel}`}
                    {a.alvo_nome && ` (${a.alvo_nome})`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Superficie>
      </Conteudo>
      <Paginas pagina={pagina} naPagina={leitura.dados.length} aoMudar={aoPaginar} />
    </>
  )
}

export function Historico() {
  const [aba, setAba] = useState<'alteracoes' | 'acessos'>('alteracoes')
  const [tela, setTela] = useState('')
  const [filtros, setFiltros] = useState<Filtros>({ pessoa: '', desde: '', ate: '' })
  const [pagina, setPagina] = useState(0)
  const usuarios = useAdmin('admin_usuarios', { p_limite: 100 })
  // Trocar qualquer filtro volta à primeira página.
  const filtrar = (parcial: Partial<Filtros>) => {
    setFiltros((f) => ({ ...f, ...parcial }))
    setPagina(0)
  }

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Histórico">Toda mudança feita na administração e quem abriu cada painel. Nada aqui pode ser alterado nem apagado.</Cabecalho>
      <div>
        <SeletorEmPilulas
          rotulo="O que mostrar"
          opcoes={[
            { id: 'alteracoes', rotulo: 'Alterações' },
            { id: 'acessos', rotulo: 'Acessos' },
          ]}
          valor={aba}
          aoMudar={(id) => {
            setAba(id)
            setPagina(0)
          }}
        />
      </div>
      <div className="grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Escolha
          rotulo="Pessoa"
          valor={filtros.pessoa}
          opcoes={[{ id: '', rotulo: 'Todas' }, ...usuarios.dados.map((u) => ({ id: u.usuario_id, rotulo: nomeDeQuem(u.nome_exibicao ?? u.perfil) }))]}
          aoMudar={(pessoa) => filtrar({ pessoa })}
        />
        {aba === 'alteracoes' && (
          <Escolha
            rotulo="Tela"
            valor={tela}
            opcoes={[{ id: '', rotulo: 'Todas' }, ...Object.entries(TELAS).map(([id, rotulo]) => ({ id, rotulo }))]}
            aoMudar={(id) => {
              setTela(id)
              setPagina(0)
            }}
          />
        )}
        <Texto rotulo="De" tipo="date" valor={filtros.desde} aoMudar={(desde) => filtrar({ desde })} />
        <Texto rotulo="Até" tipo="date" valor={filtros.ate} aoMudar={(ate) => filtrar({ ate })} />
      </div>
      {aba === 'alteracoes' ? <Alteracoes filtros={filtros} tela={tela} pagina={pagina} aoPaginar={setPagina} /> : <Acessos filtros={filtros} pagina={pagina} aoPaginar={setPagina} />}
    </section>
  )
}
