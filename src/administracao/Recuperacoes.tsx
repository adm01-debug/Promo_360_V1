// Etapa 058: a tela onde o dono e o desenvolvedor atendem quem perdeu o autenticador. A troca em si do
// fator é feita fora daqui (docs/plano/TROCA-DE-AUTENTICADOR.md); esta tela lê os pedidos e registra o
// atendimento com o motivo — quem confere a permissão e escreve o histórico é o banco.
import { useState } from 'react'
import { gravarAdministracao, useAdmin } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { dataHora } from '../design/formato'
import type { Tom } from '../design/estado'
import { Pilula } from '../design/Pilula'
import { nomeDeQuem } from './campos'
import { Cabecalho, Conteudo, Formulario } from './comum'
import { Paginas, POR_PAGINA } from './Paginas'

const ESTADO: Record<string, { rotulo: string; tom: Tom }> = {
  aberto: { rotulo: 'aguardando', tom: 'ambar' },
  atendido: { rotulo: 'atendido', tom: 'ok' },
  recusado: { rotulo: 'recusado', tom: 'cinza' },
}
const linha = 'border-t border-borda align-top'
const celula = 'px-4 py-3'
const naoHa = <span className="text-suave">—</span>

export function Recuperacoes() {
  const [pagina, setPagina] = useState(0)
  const [atendendo, setAtendendo] = useState<string | null>(null)
  const leitura = useAdmin('admin_pedidos_recuperacao', { p_limite: POR_PAGINA, p_deslocamento: pagina * POR_PAGINA })
  const abertos = leitura.dados.filter((p) => p.estado === 'aberto').length
  const pedidoEmAtendimento = leitura.dados.find((p) => p.usuario_id === atendendo)

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Recuperação do autenticador">
        Quem entrou com a senha e perdeu o autenticador deixa um pedido aqui. Confira a identidade da pessoa fora do sistema, troque o autenticador e registre o
        atendimento — o motivo fica no histórico.
      </Cabecalho>
      {abertos > 0 && (
        <p role="status" className="max-w-leitura rounded-controle bg-ambar-fundo px-3 py-2 text-corpo text-ambar-texto">
          {abertos === 1 ? '1 pessoa espera atendimento.' : `${abertos} pessoas esperam atendimento.`}
        </p>
      )}
      <Conteudo leitura={leitura} vazio="nenhum pedido de troca do autenticador">
        <Superficie respiro="nenhum" role="region" aria-label="Pedidos de troca do autenticador" tabIndex={0} className="overflow-x-auto">
          <table className="w-full border-collapse text-corpo">
            <caption className="sr-only">Pedidos de troca do autenticador</caption>
            <thead className="text-left text-legenda text-suave">
              <tr>
                {['Pedido em', 'Quem pediu', 'Situação', 'Atendido em', 'Atendido por', ''].map((c) => (
                  <th key={c} scope="col" className={`${celula} font-medium`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leitura.dados.map((p) => {
                const estado = ESTADO[p.estado] ?? { rotulo: p.estado, tom: 'neutro' as Tom }
                return (
                  <tr key={p.id} className={linha}>
                    <td className={`${celula} numero whitespace-nowrap`}>{dataHora(p.pedido_em)}</td>
                    <td className={celula}>{nomeDeQuem(p.nome_exibicao)}</td>
                    <td className={celula}>
                      <Pilula tom={estado.tom}>{estado.rotulo}</Pilula>
                    </td>
                    <td className={`${celula} numero whitespace-nowrap`}>{p.atendido_em ? dataHora(p.atendido_em) : naoHa}</td>
                    <td className={celula}>{p.atendido_por ? nomeDeQuem(p.atendido_por) : naoHa}</td>
                    <td className={`${celula} text-right`}>
                      {p.estado === 'aberto' && (
                        <button type="button" className="botao-leve" onClick={() => setAtendendo(p.usuario_id)}>
                          Registrar atendimento
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Superficie>
      </Conteudo>
      <Paginas pagina={pagina} naPagina={leitura.dados.length} aoMudar={setPagina} />
      {atendendo && (
        <Formulario
          titulo="Registrar atendimento"
          subtitulo={pedidoEmAtendimento?.nome_exibicao ?? undefined}
          aviso="Antes de gravar: confira a identidade da pessoa fora do sistema e troque o autenticador dela. Aqui fica só o registro."
          rotuloDeGravar="Registrar"
          aoGravar={(motivo) => gravarAdministracao('admin_registrar_troca_autenticador', { p_usuario: atendendo, p_motivo: motivo })}
          aoGravado={leitura.recarregar}
          aoFechar={() => setAtendendo(null)}
        />
      )}
    </section>
  )
}
