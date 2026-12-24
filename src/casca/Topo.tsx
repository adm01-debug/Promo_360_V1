import { useCallback, useId, useState, type FormEvent } from 'react'
import { useMatch, useNavigate } from 'react-router-dom'
import { useDimensoes, useOpcoes } from '../dados/useFiltros'
import {
  PERIODOS,
  recorteNoPainel,
  TODAS_AS_EMPRESAS,
  temFiltro,
  useBuscaDoRecorte,
  useRecorte,
  valeNoPainel,
  valorDoFiltro,
  type Filtro,
} from '../dados/useRecorte'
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
import { useExemplo } from '../exemplo/contexto'
import type { PainelDoCatalogo } from '../paineis/fichas'
import { BotaoDeFiltros, FiltrosAplicados } from './FiltrosDoPainel'
import { EMPRESA_ESCOLHIDA, EXEMPLO_NAO_MUDA, FALHA_NAS_EMPRESAS, NAO_SE_APLICA, NOME_DO_FILTRO, O_QUE_NAO_SEGUE } from './textosDosFiltros'

interface Propriedades {
  trilhoRecolhido: boolean
  aoAlternarTrilho: () => void
  /** Painéis liberados para a pessoa: é neles que a busca procura. */
  paineis: readonly PainelDoCatalogo[]
  /** Empresas emissoras. Sem a lista pronta, o topo usa as opções do filtro do painel. */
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
      className={`botao-de-icone ${props.pressionado ? 'bg-realce' : ''}`.trim()}
    >
      <Icone nome={props.icone} tamanho={24} />
    </button>
  )
}

/** Um topo só para todos os painéis. O recorte fica no endereço; nenhuma saída de dado. */
export function Topo({ trilhoRecolhido, aoAlternarTrilho, paineis, empresas, atualizadoEm, agora }: Propriedades) {
  const { recorte, mudar, filtrar, limpar, subirPara } = useRecorte()
  const navegar = useNavigate()
  const recorteNaUrl = useBuscaDoRecorte()
  const exemplo = useExemplo()

  // Os filtros são os do painel aberto; fora de um painel não há o que filtrar.
  const rota = useMatch('/painel/:slug')
  const painel = paineis.find((p) => p.slug === rota?.params.slug)?.n ?? null
  const aplicavel = painel === null ? recorte : recorteNoPainel(recorte, painel)
  // Guarda em qual painel a caixa foi aberta: trocar de painel a fecha.
  const [abertosNo, setAbertosNo] = useState<number | null>(null)
  const filtrosAbertos = painel !== null && abertosNo === painel
  const abrirFiltros = useCallback((abrir: boolean) => setAbertosNo(abrir ? painel : null), [painel])
  const dimensoes = useDimensoes(painel)
  const comOpcoes = dimensoes.dados.filter((d) => d.opcoes > 0).map((d) => d.filtro)
  const aplicados = (Object.keys(NOME_DO_FILTRO) as Filtro[]).filter((f) => valorDoFiltro(aplicavel, f) !== null)
  const estreitar = { setor: aplicavel.setor, cargo: aplicavel.filtros?.cargo, unidade: aplicavel.filtros?.unidade }
  const listaDeEmpresas = useOpcoes(painel, comOpcoes.filter((f) => f === 'empresa'), {})
  // As demais listas só são lidas com a caixa aberta ou para dar nome ao que está aplicado.
  const demais = useOpcoes(
    painel,
    comOpcoes.filter((f) => f !== 'empresa' && (filtrosAbertos || aplicados.includes(f))),
    estreitar,
  )
  const opcoes = { ...demais.dados, ...listaDeEmpresas.dados }
  const asEmpresas = empresas ?? opcoes.empresa?.map((o) => ({ id: o.chave, nome: o.rotulo }))
  const nomeDe = (filtro: Filtro, valor: string | null) => valor && (opcoes[filtro]?.find((o) => o.chave === valor)?.rotulo ?? valor)
  const tema = useTema()
  const vidro = useVidro()
  const [busca, setBusca] = useState('')
  const [alertasAbertos, setAlertasAbertos] = useState(false)
  const idDaLista = useId()
  const idDosAlertas = useId()

  const nomeDaEmpresa =
    recorte.empresa === TODAS_AS_EMPRESAS
      ? TODAS_AS_EMPRESAS_ROTULO
      : (asEmpresas?.find((e) => e.id === recorte.empresa)?.nome ?? EMPRESA_ESCOLHIDA)

  function irParaOPainel(texto: string, exato: boolean) {
    const procurado = semAcento(texto)
    if (!procurado) return
    const achado = paineis.find((p) => (exato ? semAcento(p.nome) === procurado : semAcento(p.nome).includes(procurado)))
    if (!achado) return
    setBusca('')
    navegar(`/painel/${achado.slug}${recorteNaUrl(achado.n)}`)
  }

  function aoBuscar(evento: FormEvent) {
    evento.preventDefault()
    irParaOPainel(busca, false)
  }

  const migalhas = (
    <MigalhasNivel
      empresa={nomeDaEmpresa}
      setor={nomeDe('setor', recorte.setor)}
      pessoa={nomeDe('pessoa', recorte.pessoa)}
      aoSubir={subirPara}
    />
  )

  return (
    <header className="topo sticky top-[var(--moldura-borda)] z-30">
      <span aria-hidden="true" className="topo-borda" />
      {/* Uma linha só: o recorte fica inteiro; abaixo de 1500 px o estado dos dados fica só no ícone. */}
      <div className="flex min-h-[var(--altura-topo)] flex-wrap items-center gap-2 px-4 md:h-[var(--altura-topo)] md:flex-nowrap">
        <BotaoDeIcone
          icone="recolher-trilho"
          rotulo={trilhoRecolhido ? 'Abrir a barra lateral' : 'Recolher a barra lateral'}
          aoClicar={aoAlternarTrilho}
          pressionado={trilhoRecolhido}
        />

        {/* O recorte vale para a tela inteira: empresa, período e o nível em que a pessoa está. */}
        <div data-recorte className="flex min-w-0 flex-wrap items-center gap-2 md:shrink-0 md:flex-nowrap">
          <SeletorEmpresa
            valor={recorte.empresa}
            todas={TODAS_AS_EMPRESAS}
            empresas={asEmpresas}
            escolhida={EMPRESA_ESCOLHIDA}
            semEfeito={painel !== null && !valeNoPainel('empresa', painel) ? NAO_SE_APLICA : undefined}
            falha={dimensoes.situacao === 'erro' || listaDeEmpresas.situacao === 'erro' ? FALHA_NAS_EMPRESAS : undefined}
            aoMudar={(empresa) => mudar({ empresa })}
          />
          <SeletorPeriodo valor={recorte.periodo} opcoes={PERIODOS} aoMudar={(periodo) => mudar({ periodo })} />
          {painel !== null && (
            <BotaoDeFiltros
              painel={painel}
              filtros={dimensoes.dados}
              situacao={dimensoes.situacao}
              opcoes={opcoes}
              falhaNasOpcoes={demais.situacao === 'erro'}
              recorte={aplicavel}
              aberto={filtrosAbertos}
              aoAbrir={abrirFiltros}
              aoFiltrar={filtrar}
              aoLimpar={limpar}
              aoRecarregar={dimensoes.recarregar}
              aplicados={aplicados.length}
            />
          )}
          {/* No nível da empresa a migalha repete o seletor ao lado: fica só para leitor de tela. */}
          {!recorte.setor && <div className="sr-only">{migalhas}</div>}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-3">
          <span
            data-ultima-atualizacao
            title={atualizadoEm ? undefined : `dados: ${TITULO_DO_VAZIO['aguardando-implantacao']}`}
            className="flex items-center"
          >
            {atualizadoEm ? (
              <span className="flex items-center gap-1.5 whitespace-nowrap text-legenda text-suave">
                <Icone nome="relogio" tamanho={16} />
                atualizado {haQuantoTempo(atualizadoEm, agora)}
              </span>
            ) : (
              <Pilula tom="cinza" icone="ampulheta">
                <span className="sr-only min-[1500px]:not-sr-only">{`dados: ${TITULO_DO_VAZIO['aguardando-implantacao']}`}</span>
              </Pilula>
            )}
          </span>
          <ChaveDeExemplo />
          <form role="search" onSubmit={aoBuscar} className="campo-do-topo relative hidden h-[42px] w-[176px] items-center min-[1500px]:w-[228px] md:flex">
            <span aria-hidden="true" className="pointer-events-none absolute left-[17px] text-suave">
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
              className="h-full w-full rounded-controle bg-transparent pl-[45px] pr-3 text-corpo text-texto placeholder:text-suave"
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
        </div>
      </div>
      {temFiltro(aplicavel) && (
        <div data-filtros-aplicados className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-4 pb-2">
          {recorte.setor && migalhas}
          <FiltrosAplicados
            recorte={aplicavel}
            filtros={dimensoes.dados}
            opcoes={opcoes}
            aoTirar={(filtro) => filtrar(filtro, null)}
            aoLimpar={limpar}
          />
          <p className="basis-full text-legenda text-suave">{exemplo ? EXEMPLO_NAO_MUDA : O_QUE_NAO_SEGUE}</p>
        </div>
      )}
    </header>
  )
}
