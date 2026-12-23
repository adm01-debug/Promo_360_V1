import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { PERIODOS, TODAS_AS_EMPRESAS, useRecorte } from '../dados/useRecorte'
import { EstadoVazio } from '../design/EstadoVazio'
import { haQuantoTempo } from '../design/formato'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { MigalhasNivel } from '../design/MigalhasNivel'
import { Pilula } from '../design/Pilula'
import { SeletorEmpresa } from '../design/SeletorEmpresa'
import { SeletorPeriodo } from '../design/SeletorPeriodo'
import { aplicarTema, aplicarVidro } from '../design/tema'
import { TITULO_DO_VAZIO, TODAS_AS_EMPRESAS_ROTULO } from '../design/textosDeEstado'
import { useTema, useVidro } from '../design/useAparencia'
import { ChaveDeExemplo } from '../exemplo/ChaveDeExemplo'
import type { PainelDoCatalogo } from '../paineis/fichas'

interface Propriedades {
  aoSair: () => void
  trilhoRecolhido: boolean
  aoAlternarTrilho: () => void
  /** Painéis liberados para a pessoa: é neles que a busca procura. */
  paineis: readonly PainelDoCatalogo[]
  /** Empresas emissoras lidas do banco (F2). Sem lista, só o consolidado. */
  empresas?: readonly { id: string; nome: string }[]
  /** Hora da última coleta. Sem ela, o topo diz que os dados ainda aguardam implantação. */
  atualizadoEm?: Date | string | null
  /** "Agora" para a conta de "atualizado há…" (os testes fixam a hora). */
  agora?: Date
}

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

function BotaoDeIcone(props: {
  icone: NomeDoIcone
  rotulo: string
  aoClicar: () => void
  pressionado?: boolean
  expandido?: boolean
  controla?: string
}) {
  return (
    <button
      type="button"
      onClick={props.aoClicar}
      aria-label={props.rotulo}
      title={props.rotulo}
      aria-pressed={props.pressionado}
      aria-expanded={props.expandido}
      aria-controls={props.controla}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-pilula border hover:bg-relevo hover:text-texto ${
        props.pressionado ? 'border-borda bg-relevo text-texto' : 'border-transparent text-suave'
      }`}
    >
      <Icone nome={props.icone} />
    </button>
  )
}

/** Um topo só para todos os painéis. O recorte fica no endereço; nenhuma saída de dado. */
export function Topo({ aoSair, trilhoRecolhido, aoAlternarTrilho, paineis, empresas, atualizadoEm, agora }: Propriedades) {
  const { recorte, mudar, subirPara } = useRecorte()
  const navegar = useNavigate()
  const tema = useTema()
  const vidro = useVidro()
  const [busca, setBusca] = useState('')
  const [alertasAbertos, setAlertasAbertos] = useState(false)
  const idDaLista = useId()
  const idDosAlertas = useId()

  const nomeDaEmpresa =
    recorte.empresa === TODAS_AS_EMPRESAS
      ? TODAS_AS_EMPRESAS_ROTULO
      : (empresas?.find((e) => e.id === recorte.empresa)?.nome ?? TODAS_AS_EMPRESAS_ROTULO)

  function irParaOPainel(texto: string, exato: boolean) {
    const procurado = semAcento(texto)
    if (!procurado) return
    const achado = paineis.find((p) => (exato ? semAcento(p.nome) === procurado : semAcento(p.nome).includes(procurado)))
    if (!achado) return
    setBusca('')
    navegar(`/painel/${achado.slug}`)
  }

  function aoBuscar(evento: FormEvent) {
    evento.preventDefault()
    irParaOPainel(busca, false)
  }

  return (
    <header className="topo sticky top-0 z-30">
      <div className="flex min-h-[var(--altura-topo)] flex-wrap items-center gap-x-3 gap-y-2 px-5 py-2">
        <BotaoDeIcone
          icone="recolher-trilho"
          rotulo={trilhoRecolhido ? 'Abrir a barra lateral' : 'Recolher a barra lateral'}
          aoClicar={aoAlternarTrilho}
          pressionado={trilhoRecolhido}
        />

        {/* O recorte vale para a tela inteira: empresa, período e o nível em que a pessoa está. */}
        <div data-recorte className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <SeletorEmpresa valor={recorte.empresa} todas={TODAS_AS_EMPRESAS} empresas={empresas} aoMudar={(empresa) => mudar({ empresa })} />
          <SeletorPeriodo valor={recorte.periodo} opcoes={PERIODOS} aoMudar={(periodo) => mudar({ periodo })} />
          {/* No nível da empresa a migalha repete o seletor ao lado: fica só para leitor de tela. */}
          <div className={recorte.setor ? undefined : 'sr-only'}>
            <MigalhasNivel empresa={nomeDaEmpresa} setor={recorte.setor} pessoa={recorte.pessoa} aoSubir={subirPara} />
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <span data-ultima-atualizacao className="flex items-center">
            {atualizadoEm ? (
              <span className="flex items-center gap-1.5 text-legenda text-suave">
                <Icone nome="relogio" tamanho={16} />
                atualizado {haQuantoTempo(atualizadoEm, agora)}
              </span>
            ) : (
              <Pilula tom="cinza" icone="ampulheta">
                {`dados: ${TITULO_DO_VAZIO['aguardando-implantacao']}`}
              </Pilula>
            )}
          </span>
          <ChaveDeExemplo />
          <form role="search" onSubmit={aoBuscar} className="relative hidden items-center md:flex">
            <span aria-hidden="true" className="pointer-events-none absolute left-3 text-suave">
              <Icone nome="busca" tamanho={16} />
            </span>
            <input
              type="search"
              aria-label="Ir para o painel"
              placeholder="Ir para o painel…"
              list={idDaLista}
              value={busca}
              onChange={(evento) => {
                setBusca(evento.target.value)
                irParaOPainel(evento.target.value, true)
              }}
              className="min-h-10 w-48 rounded-pilula border border-borda-controle bg-superficie/70 pl-9 pr-3 text-corpo text-texto placeholder:text-suave"
            />
            <datalist id={idDaLista}>
              {paineis.map((painel) => (
                <option key={painel.slug} value={painel.nome} />
              ))}
            </datalist>
          </form>

          <div className="flex items-center gap-1">
            <BotaoDeIcone
              icone={tema === 'escuro' ? 'sol' : 'lua'}
              rotulo="Tema escuro"
              pressionado={tema === 'escuro'}
              aoClicar={() => aplicarTema(tema === 'escuro' ? 'claro' : 'escuro')}
            />
            <BotaoDeIcone
              icone="desempenho"
              rotulo="Modo desempenho (sem brilho nem sombra)"
              pressionado={vidro === 'desligado'}
              aoClicar={() => aplicarVidro(vidro === 'desligado' ? 'ligado' : 'desligado')}
            />
            <div className="relative" onKeyDown={(evento) => evento.key === 'Escape' && setAlertasAbertos(false)}>
              <BotaoDeIcone
                icone="sino"
                rotulo="Alertas"
                expandido={alertasAbertos}
                controla={idDosAlertas}
                aoClicar={() => setAlertasAbertos((aberto) => !aberto)}
              />
              {alertasAbertos && (
                <section
                  id={idDosAlertas}
                  aria-label="Alertas"
                  className="absolute right-0 top-12 z-40 w-80 rounded-cartao border border-borda bg-superficie p-4 shadow-sombra-2"
                >
                  <EstadoVazio
                    tipo="aguardando-implantacao"
                    tamanho="cartao"
                    detalhe="nenhum alerta está ativo: os avisos começam quando a fonte de cada um for ligada"
                  />
                </section>
              )}
            </div>
          </div>

          <button type="button" className="botao-leve min-h-10 rounded-pilula" onClick={aoSair}>
            <Icone nome="sair" tamanho={16} />
            Sair
          </button>
        </div>
      </div>
    </header>
  )
}
