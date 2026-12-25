// Etapa 229: o limite de cada regra e a saída da fase de silêncio.
import { useState } from 'react'
import { useAcesso } from '../auth/contexto'
import { gravarAdministracao, useAdmin, type LimiteDaRegra, type LinhasDaAdministracao } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { dia } from '../design/formato'
import { Pilula } from '../design/Pilula'
import { acerto, comUnidade, exigirNumero, numeroNaTela } from './campos'
import { Cabecalho, Conteudo, Formulario, Mudou, SeletorDePainel, Texto } from './comum'

type Regra = LinhasDaAdministracao['administracao_alertas']
type Decisao = 'liberada' | 'mantida_no_painel' | 'silencio'

const QUANDO: Record<string, string> = {
  na_hora: 'avisa na hora',
  resumo_8h: 'entra no resumo do dia',
  so_painel: 'só no painel',
  lista_presenca: 'vai na lista de presença',
}
const DECISOES: Record<Decisao, { titulo: string; botao: string; efeito: string }> = {
  liberada: { titulo: 'Promover para o WhatsApp', botao: 'Promover', efeito: 'A partir da gravação, a regra passa a avisar também fora do painel.' },
  mantida_no_painel: { titulo: 'Manter só no painel', botao: 'Só no painel', efeito: 'A regra continua aparecendo no painel e não avisa por WhatsApp nem e-mail.' },
  silencio: { titulo: 'Devolver ao silêncio', botao: 'Devolver ao silêncio', efeito: 'A regra para de avisar fora do painel até você promover de novo.' },
}

function Fase({ regra }: { regra: Regra }) {
  if (regra.seguranca_fisica && regra.fase === 'liberada') return <Pilula tom="destaque">WhatsApp desde o primeiro dia</Pilula>
  if (regra.fase === 'liberada') return <Pilula tom="destaque">promovida</Pilula>
  if (regra.fase === 'mantida_no_painel') return <Pilula tom="neutro">só no painel</Pilula>
  return <Pilula tom="cinza">em silêncio</Pilula>
}

function AjustarLimite(props: { regra: Regra; limite: LimiteDaRegra; aoGravado: () => void; aoFechar: () => void }) {
  const { regra, limite } = props
  const [valor, setValor] = useState(limite.valor === null ? '' : numeroNaTela(limite.valor))
  return (
    <Formulario
      titulo="Ajustar limite"
      subtitulo={regra.nome}
      aviso={limite.estado === 'vigente' && limite.fonte !== 'administração' ? 'Este limite já é regra confirmada, não proposta. Mudar aqui muda quando o alerta dispara; o texto da regra continua o mesmo.' : undefined}
      aoGravar={(motivo) =>
        gravarAdministracao('admin_definir_limite', {
          p_regra_codigo: regra.codigo,
          p_nome_limite: limite.nome,
          p_valor: exigirNumero(valor, 'Novo limite'),
          p_unidade: limite.unidade,
          p_motivo: motivo,
        })
      }
      aoGravado={props.aoGravado}
      aoFechar={props.aoFechar}
    >
      <p className="text-corpo text-suave">{regra.texto_regra}</p>
      <Texto rotulo={limite.unidade ? `Novo limite (${limite.unidade})` : 'Novo limite'} valor={valor} aoMudar={setValor} modo="decimal" />
    </Formulario>
  )
}

function Decidir({ regra, decisao, aoGravado, aoFechar }: { regra: Regra; decisao: Decisao; aoGravado: () => void; aoFechar: () => void }) {
  const { titulo, botao, efeito } = DECISOES[decisao]
  return (
    <Formulario
      titulo={titulo}
      subtitulo={regra.nome}
      rotuloDeGravar={botao}
      aviso={regra.seguranca_fisica && decisao !== 'liberada' ? 'Regra de segurança física: ela foi feita para avisar desde o primeiro dia.' : undefined}
      aoGravar={(motivo) => gravarAdministracao('decidir_silencio', { p_regra: regra.codigo, p_decisao: decisao, p_motivo: motivo })}
      aoGravado={aoGravado}
      aoFechar={aoFechar}
    >
      <p className="text-corpo">{efeito}</p>
      {acerto(regra) && <p className="text-corpo text-suave">Até aqui: {acerto(regra)}.</p>}
    </Formulario>
  )
}

export function Alertas() {
  const { permissoes } = useAcesso()
  const ehDono = permissoes?.permissoes.perfil === 'master'
  const [painel, setPainel] = useState(1)
  const leitura = useAdmin('administracao_alertas', { p_painel: painel })
  const [limite, setLimite] = useState<{ regra: Regra; limite: LimiteDaRegra } | null>(null)
  const [decidir, setDecidir] = useState<{ regra: Regra; decisao: Decisao } | null>(null)

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Alertas">Toda regra nasce em silêncio: aparece no painel, mas não avisa. Quando ela acertar, o dono promove. As de segurança física avisam desde o primeiro dia.</Cabecalho>
      <div className="flex flex-wrap items-end gap-4">
        <SeletorDePainel valor={painel} aoMudar={setPainel} />
        {leitura.situacao === 'pronto' && <p className="pb-3 text-corpo text-suave">{leitura.dados.length} regras neste painel</p>}
      </div>
      <Conteudo leitura={leitura} vazio="nenhuma regra neste painel">
        <ul className="flex flex-col gap-3">
          {leitura.dados.map((r) => (
            <Superficie como="li" key={r.codigo} data-regra={r.codigo} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 max-w-leitura flex-1 basis-72 flex-col gap-1">
                  <h3 className="text-corpo font-semibold">{r.nome}</h3>
                  <p className="text-corpo text-suave">{r.texto_regra}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!r.ligada_a_numero && <Pilula tom="cinza">ainda sem número ligado</Pilula>}
                  <Fase regra={r} />
                </div>
              </div>
              <p className="text-legenda text-suave">
                {[QUANDO[r.quando_avisar], acerto(r), r.fase === 'silencio' && r.silencio_fim_maximo && `decisão até ${dia(r.silencio_fim_maximo)}`].filter(Boolean).join(' · ')}
              </p>
              {r.limites.map((l) => (
                <div key={l.nome} className="flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-3">
                  <div className="flex flex-col gap-1">
                    <p className="text-corpo">
                      {l.nome === 'limite principal' ? 'Limite' : l.nome}: <span className="numero font-semibold">{comUnidade(l.valor, l.unidade)}</span>{' '}
                      <span className="text-legenda text-suave">({l.estado === 'proposta_inicial' ? 'proposta inicial' : l.estado === 'a_confirmar' ? 'a confirmar' : 'regra confirmada'})</span>
                    </p>
                    <Mudou antes={l.anterior === null ? null : comUnidade(l.anterior, l.unidade)} quem={l.quem} quando={l.quando} motivo={l.motivo} />
                  </div>
                  <button type="button" className="botao-leve" onClick={() => setLimite({ regra: r, limite: l })}>
                    Ajustar{' '}<span className="sr-only">o limite de {r.nome}</span>
                  </button>
                </div>
              ))}
              {ehDono && (
                <div className="flex flex-wrap gap-2 border-t border-borda pt-3">
                  {(Object.keys(DECISOES) as Decisao[])
                    .filter((d) => d !== r.fase)
                    .map((d) => (
                      <button key={d} type="button" className="botao-leve" onClick={() => setDecidir({ regra: r, decisao: d })}>
                        {DECISOES[d].botao}
                        <span className="sr-only">: {r.nome}</span>
                      </button>
                    ))}
                </div>
              )}
            </Superficie>
          ))}
        </ul>
      </Conteudo>
      {limite && <AjustarLimite {...limite} aoGravado={leitura.recarregar} aoFechar={() => setLimite(null)} />}
      {decidir && <Decidir {...decidir} aoGravado={leitura.recarregar} aoFechar={() => setDecidir(null)} />}
    </section>
  )
}
