// O molde único dos 13 painéis: cabeçalho com saudação, título e pergunta; a capa (só na Visão geral);
// os números de entrada em grade variada (o primeiro maior); a linha do meio com "precisa da sua
// atenção" (Visão geral) ou os alertas do painel, a tendência e a saúde das fontes; as famílias em
// forma de pergunta e os alertas previstos.
// Sem leitura do motor (src/dados/), cada lugar mostra a silhueta do gráfico que vai ter, em traço fantasma;
// com leitura, o cartão mostra o valor, a fonte e a hora.
// O modo de exemplo (só o perfil master, src/exemplo/) preenche os desenhos com valores de demonstração.
import { useMemo, useState, type ReactNode } from 'react'
import { saudacao } from '../casca/saudacao'
import { useAlertas } from '../dados/useAlertas'
import { situacaoDaAtencao, useAtencao } from '../dados/useAtencao'
import { useEnderecos } from '../dados/useEnderecos'
import { useEntrada } from '../dados/useEntrada'
import { temBanco, ultimaBoaDeQuemFalhou } from '../dados/leituraDoMotor'
import { useIndicadores, type NumeroDoPainel } from '../dados/useIndicadores'
import { useMetasOkr, type MetaDoOkr } from '../dados/useMetasOkr'
import { useUsoPlano } from '../dados/useUsoPlano'
import { recorteNoPainel, temFiltro, useRecorte } from '../dados/useRecorte'
import { Anel } from '../design/Anel'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import { CartaoNumero } from '../design/CartaoNumero'
import { Comparacao } from '../design/Comparacao'
import { ChipDeIcone } from '../design/ChipDeIcone'
import type { EstadoDoDado } from '../design/estado'
import { tomDoEstado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { formatar, percentual } from '../design/formato'
import { Gaveta } from '../design/Gaveta'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { iconeDoPainel } from '../design/iconesDosPaineis'
import { ListaAtencao } from '../design/ListaAtencao'
import { MarcaDeExemplo } from '../design/MarcaDeExemplo'
import { Pilula } from '../design/Pilula'
import { SeloOrigem } from '../design/SeloOrigem'
import type { TipoDeSilhueta } from '../design/Silhueta'
import { Superficie } from '../design/Superficie'
import { TabelaIndicadores, type LinhaDeIndicador } from '../design/TabelaIndicadores'
import { Tendencia } from '../design/Tendencia'
import { SUA_META, TITULO_DO_VAZIO, vazioDoEstado } from '../design/textosDeEstado'
import { useGaveta } from '../design/useGaveta'
import { ValorComUnidade } from '../design/ValorComUnidade'
import { useExemplo, type Exemplo } from '../exemplo/contexto'
import { PrevisoesDoPainel } from '../previsoes/PrevisoesDoPainel'
import { AlertasDoPainel, CartaoDeTendencia, SaudeDasFontes } from './BlocosDoPainel'
import { CapaDaVisaoGeral } from './CapaDaVisaoGeral'
import { RelogioOrcamento } from './RelogioOrcamento'
import { Entrada } from './13-sistemas/Entrada'
import { codigoDaEntrada, codigoDoIndicador, itensDaFicha } from './codigos'
import { AberturaDoNumero } from './AberturaDoNumero'
import { CanalAnonimo } from './CanalAnonimo'
import { alertasAtivos, descricaoDoRecorte, estadoSemNumero, itensDeAtencao, numeroNaTela, porCodigo, type ContextoDaLeitura, type NumeroNaTela } from './dadosReais'
import { AbrirDetalhe } from './AbrirDetalhe'
import { AvisoDosNumeros } from './AvisoDosNumeros'
import { PessoasDoPainel } from './PessoasDoPainel'
import { gruposDeAlerta, PAINEIS, separarIndicador, type Familia, type Ficha, type NumeroDeEntrada, type PainelDoCatalogo } from './fichas'
import { comMetaDoOkr } from './metasDoOkr'
import { OkrsDoPainel } from './OkrsDoPainel'
import { fontePrevista, naturezaDoNumero, silhuetaDoNumero } from './natureza'
import {
  contagemDeAlertas,
  contagemDeIndicadores,
  contagemDeNumeros,
  contagemDePerguntas,
  ITEM_NAO_ENCONTRADO,
  MAXIMO_DE_ENTRADA,
  NOTA_DAS_FAMILIAS,
  NOTA_DO_ESTADO,
  NOTA_DOS_ALERTAS,
  NOTA_DOS_OKRS,
  SEM_ALERTA_PREVISTO,
  SOBRE_O_PAINEL,
  TITULO_DA_ENTRADA,
  TITULO_DAS_FAMILIAS,
  TITULO_DOS_ALERTAS,
  TITULO_DOS_OKRS,
  VER_SO_OS_PRIMEIROS,
  verTodos,
} from './textos'

/** Ícones dos cartões de entrada, pela posição: só enfeite, não dizem nada sobre o número. */
const ICONES_DA_ENTRADA: NomeDoIcone[] = ['atividade', 'meta', 'relogio', 'camadas', 'previsao', 'operacao']

type EstadoDoPainel = Exclude<EstadoDoDado, 'ok' | 'carregando' | 'erro' | 'sem-permissao'>

interface Propriedades {
  ficha: Ficha
  /**
   * Estado dos números do painel. Enquanto nenhuma fonte estiver ligada é "aguardando implantação";
   * a fase que ligar o painel passa `historico-em-formacao` ou `ok` (com os valores).
   */
  estado?: EstadoDoPainel
  /** Painéis que a pessoa pode abrir (o semáforo das áreas da Visão geral). Sem a lista, todos. */
  areas?: readonly PainelDoCatalogo[]
}

function Secao({ id, titulo, nota, icone, children }: { id: string; titulo: string; nota?: string; icone: NomeDoIcone; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex scroll-mt-24 flex-col gap-[var(--vao-da-grade)] pt-3">
      <CabecalhoDeBloco id={id} icone={icone} titulo={titulo} nota={nota} />
      {children}
    </section>
  )
}

/** O gráfico do cartão quando há valor (hoje, só no modo de exemplo): o desenho que a silhueta anunciava, ocupando o resto do cartão. */
function desenhosDoNumero(exemplo: Exemplo, codigo: string, numero: NumeroDeEntrada, silhueta: TipoDeSilhueta, grande: boolean) {
  const dado = exemplo.numeroDeExemplo(codigo, naturezaDoNumero(numero.nome))
  const redondo = silhueta === 'anel' || silhueta === 'medidor' || silhueta === 'rosca'
  const parte = percentual(dado.proporcao * 100, 0)
  const serie = (variante: 'linha' | 'barras') => (
    <div className="relative min-h-0 flex-1">
      <Tendencia pontos={dado.serie} rotulo={numero.nome} formato={dado.formato} sentido={dado.comparacao.sentido} variante={variante} preencher grade bolha />
    </div>
  )
  const grafico = redondo ? (
    <div className="flex flex-1 items-center justify-center">
      <Anel
        proporcao={dado.proporcao}
        forma={silhueta === 'medidor' ? 'medidor' : 'anel'}
        tamanho={silhueta === 'medidor' ? (grande ? 208 : 168) : grande ? 160 : 124}
        rotulo={`${numero.nome}: ${parte} preenchido`}
      >
        <span aria-hidden="true" className="numero text-numero font-semibold">
          {parte}
        </span>
      </Anel>
    </div>
  ) : silhueta === 'barra-meta' ? (
    <>
      {serie('linha')}
      <div
        role="img"
        aria-label={`${numero.nome}: ${parte} da meta de ${formatar(dado.meta.alvo, dado.formato)}`}
        className="mt-3 h-2.5 shrink-0 overflow-hidden rounded-pilula bg-trilha"
      >
        <div className="h-full rounded-pilula bg-barra" style={{ width: `${Math.min(100, dado.proporcao * 100)}%` }} />
      </div>
    </>
  ) : (
    serie(silhueta === 'barras' ? 'barras' : 'linha')
  )
  return { dado, grafico }
}

function FamiliaDeIndicadores(props: {
  painel: number
  indice: number
  familia: Familia
  estado: EstadoDoDado
  /** Números lidos do motor, por código. Vazio no modo de exemplo e enquanto não há leitura. */
  reais: ReadonlyMap<string, NumeroDoPainel>
  leitura: ContextoDaLeitura
  /** Metas escritas nos OKRs; vazio com filtro ou outro período. */
  metasDoOkr: readonly MetaDoOkr[]
  aoAbrir: (codigo: string) => void
}) {
  const exemplo = useExemplo()
  const [aberta, setAberta] = useState(false)
  const id = `familia-${props.painel}-${props.indice}`
  const linhas: LinhaDeIndicador[] = props.familia.indicadores.map((texto, i) => {
    const codigo = codigoDoIndicador(props.painel, props.indice, i)
    const partes = separarIndicador(texto)
    const dado = exemplo && aberta ? exemplo.numeroDeExemplo(codigo, naturezaDoNumero(partes.nome)) : null
    if (dado) {
      return { codigo, ...partes, valor: dado.valor, formato: dado.formato, comparacao: dado.comparacao, meta: 'sua-meta', tendencia: dado.serie, origem: dado.origem, estado: 'ok' }
    }
    const real = props.reais.get(codigo)
    return real ? { codigo, ...partes, ...comMetaDoOkr(numeroNaTela(real, props.leitura), codigo, props.metasDoOkr) } : { codigo, ...partes, valor: null, formato: 'inteiro', meta: 'sua-meta', estado: props.estado }
  })

  return (
    <Superficie respiro="nenhum" data-familia className="overflow-hidden">
      <h3>
        <button
          type="button"
          aria-expanded={aberta}
          aria-controls={id}
          onClick={() => setAberta((atual) => !atual)}
          className="flex min-h-controle-g w-full items-center gap-3 rounded-cartao px-5 py-2 text-left hover:bg-relevo focus-visible:-outline-offset-2"
        >
          <ChipDeIcone icone="pergunta" tamanho="pequeno" />
          <span title={props.familia.pergunta} className="min-w-0 flex-1 text-corpo font-medium leading-snug md:truncate">{props.familia.pergunta}</span>
          <span className="flex shrink-0 items-center gap-3 text-legenda text-suave">
            {exemplo && <MarcaDeExemplo />}
            <span className="pilula-seletor px-3 py-1 font-medium">{contagemDeIndicadores(linhas.length)}</span>
            <Icone nome={aberta ? 'acima' : 'abaixo'} tamanho={20} />
          </span>
        </button>
      </h3>
      {aberta && (
        <div id={id} className="border-t border-borda">
          <TabelaIndicadores titulo={props.familia.pergunta} linhas={linhas} aoAbrir={props.aoAbrir} />
        </div>
      )}
    </Superficie>
  )
}

export function MoldeDePainel({ ficha, estado = 'aguardando-implantacao', areas }: Propriedades) {
  const { recorte: doEndereco, limpar } = useRecorte()
  // Filtro que não existe neste painel não é aplicado nem anunciado.
  const recorte = recorteNoPainel(doEndereco, ficha.n)
  const gaveta = useGaveta()
  const exemplo = useExemplo()
  const [todos, setTodos] = useState(false)
  // Leitura do motor. No modo de exemplo nada é consultado: valor real e de exemplo não se misturam.
  // Enquanto a leitura não é aproveitável (carregando, erro, ambiente sem banco), vale o estado do painel.
  const aoVivo = exemplo === null
  const entradaLida = useEntrada(ficha.n, aoVivo, recorte)
  const indicadoresLidos = useIndicadores(ficha.n, aoVivo, recorte)
  const atencaoLida = useAtencao(aoVivo && ficha.n === 1)
  const enderecos = useEnderecos(aoVivo && temBanco && ficha.n === 1)
  const alertasLidos = useAlertas(ficha.n, aoVivo && ficha.n !== 1)
  const metasLidas = useMetasOkr(ficha.n, aoVivo && temBanco)
  const usoDoPlano = useUsoPlano(aoVivo && temBanco && ficha.n === 13)
  const entradaReal = useMemo(() => porCodigo(aoVivo ? entradaLida.dados : []), [aoVivo, entradaLida.dados])
  const indicadoresReais = useMemo(() => porCodigo(aoVivo ? indicadoresLidos.dados : []), [aoVivo, indicadoresLidos.dados])
  // O que aparece no lugar do número que não veio: carregando, erro, sem acesso ou o estado do painel.
  const semEntrada = aoVivo ? estadoSemNumero(entradaLida.situacao, estado, temBanco) : estado
  const semDetalhe = aoVivo ? estadoSemNumero(indicadoresLidos.situacao, estado, temBanco) : estado
  const periodoEncerrado = recorte.periodo === 'mes-anterior'
  // A meta escrita no OKR é do total da empresa no mês corrente: com filtro ou outro período, não compara.
  const comparavel = !temFiltro(recorte) && recorte.periodo === 'este-mes'
  const metasDoOkr = aoVivo && comparavel ? metasLidas.dados : []
  const leituraDaEntrada = { periodoEncerrado, semAtualizacaoDesde: ultimaBoaDeQuemFalhou(entradaLida) }
  const leituraDoDetalhe = { periodoEncerrado, semAtualizacaoDesde: ultimaBoaDeQuemFalhou(indicadoresLidos) }
  // Releitura que falha mantém o que a última boa mostrava, com a marca; primeira que falha é erro.
  const atencaoSituacao = atencaoLida.situacao === 'erro' && atencaoLida.lidoEm ? situacaoDaAtencao(atencaoLida.dados) : atencaoLida.situacao
  const alertasComLeitura = alertasLidos.lidoEm !== null
  const itens = useMemo(() => itensDaFicha(ficha), [ficha])
  const grupos = gruposDeAlerta(ficha)
  const totalDeAlertas = grupos.reduce((soma, grupo) => soma + grupo.alertas.length, 0)
  const visiveis = todos ? ficha.entrada : ficha.entrada.slice(0, MAXIMO_DE_ENTRADA)
  const detalhe = gaveta.codigo ? itens.get(gaveta.codigo) : undefined
  const vazio = vazioDoEstado(detalhe && ficha.entrada.some((_, i) => codigoDaEntrada(ficha.n, i) === detalhe.codigo) ? semEntrada : semDetalhe)
  const slug = PAINEIS.find((painel) => painel.n === ficha.n)?.slug ?? ''
  const outrasAreas = (areas ?? PAINEIS).filter((painel) => painel.n !== ficha.n)
  const idDaEntrada = `entrada-${ficha.n}`

  /** O que o painel traz, no painel de vidro do cabeçalho: contagens da própria ficha, não números do negócio. */
  const conteudo: { icone: NomeDoIcone; rotulo: string; total: number; inteiro: string }[] = [
    { icone: 'atividade', rotulo: 'Números', total: ficha.entrada.length, inteiro: contagemDeNumeros(ficha.entrada.length) },
    { icone: 'pergunta', rotulo: 'Perguntas', total: ficha.familias.length, inteiro: `${contagemDePerguntas(ficha.familias.length)} com indicadores` },
    { icone: 'sino', rotulo: 'Alertas', total: totalDeAlertas, inteiro: contagemDeAlertas(totalDeAlertas) },
  ]

  /** O número clicado, do mesmo jeito que o cartão (ou a linha da tabela) o mostra. Sem valor, `null`. */
  function numeroDaGaveta(codigo: string) {
    const entrada = ficha.entrada.findIndex((_, i) => codigoDaEntrada(ficha.n, i) === codigo)
    const nome =
      entrada >= 0
        ? ficha.entrada[entrada]?.nome
        : ficha.familias
            .flatMap((familia, f) => familia.indicadores.map((texto, i) => ({ codigo: codigoDoIndicador(ficha.n, f, i), nome: separarIndicador(texto).nome })))
            .find((item) => item.codigo === codigo)?.nome
    if (nome === undefined) return null
    if (exemplo) {
      const dado = exemplo.numeroDeExemplo(codigo, naturezaDoNumero(nome))
      return { ...dado, estado: 'ok' as const, meta: entrada >= 0 ? dado.meta : ('sua-meta' as const), deExemplo: true }
    }
    const lido = (entrada >= 0 ? entradaReal : indicadoresReais).get(codigo)
    if (!lido) return null
    const real = comMetaDoOkr(numeroNaTela(lido, entrada >= 0 ? leituraDaEntrada : leituraDoDetalhe), codigo, metasDoOkr)
    return real.estado === 'ok' && real.valor !== null ? { ...real, deExemplo: false } : null
  }
  const aberto = detalhe ? numeroDaGaveta(detalhe.codigo) : null

  /** O número que o painel já leu, para a linha do OKR: o de entrada ou o do detalhe. */
  function numeroDoOkr(codigo: string): NumeroNaTela | null {
    const entrada = entradaReal.get(codigo)
    if (entrada) return numeroNaTela(entrada, leituraDaEntrada)
    const detalhe = indicadoresReais.get(codigo)
    return detalhe ? numeroNaTela(detalhe, leituraDoDetalhe) : null
  }

  /** Leva à seção "Alertas previstos" e deixa o foco no título dela. */
  function irAosAlertas() {
    const titulo = document.getElementById(`alertas-${ficha.n}`)
    titulo?.scrollIntoView({ block: 'start' })
    titulo?.focus({ preventScroll: true })
  }

  const cartao = (numero: NumeroDeEntrada, i: number, grande: boolean) => {
    const codigo = codigoDaEntrada(ficha.n, i)
    const silhueta = silhuetaDoNumero(numero.nome)
    const desenhos = exemplo ? desenhosDoNumero(exemplo, codigo, numero, silhueta, grande) : null
    const lido = entradaReal.get(codigo)
    const real = lido ? comMetaDoOkr(numeroNaTela(lido, leituraDaEntrada), codigo, metasDoOkr) : null
    return (
      <CartaoNumero
        key={codigo}
        codigo={codigo}
        rotulo={numero.nome}
        legenda={numero.o_que_e}
        valor={desenhos?.dado.valor ?? real?.valor ?? null}
        formato={desenhos?.dado.formato ?? real?.formato ?? 'inteiro'}
        comparacao={desenhos?.dado.comparacao ?? real?.comparacao}
        meta={desenhos ? desenhos.dado.meta : (real?.meta ?? 'sua-meta')}
        origem={desenhos?.dado.origem ?? real?.origem}
        estado={desenhos ? 'ok' : (real?.estado ?? semEntrada)}
        tamanho={grande ? 'destaque' : 'padrao'}
        icone={ICONES_DA_ENTRADA[i % ICONES_DA_ENTRADA.length]}
        silhueta={silhueta}
        fontePrevista={fontePrevista(ficha)}
        grafico={desenhos?.grafico}
        deExemplo={desenhos !== null}
        aoAbrir={() => gaveta.abrir(codigo)}
      />
    )
  }

  return (
    <article data-painel={ficha.n} className="flex w-full flex-col">
      {/* A grade mede a largura deste bloco; a gaveta fica fora dele, presa à janela. */}
      <div className="grades-do-painel">
        {aoVivo && temBanco && (
          <AvisoDosNumeros
            leituras={[entradaLida, indicadoresLidos]}
            filtrado={temFiltro(recorte)}
            aoLimpar={limpar}
          />
        )}
        {aoVivo && <AbrirDetalhe recorte={recorte} />}
        {/* Primeira linha: o cabeçalho em cartão largo e os dois primeiros números em cartão de gráfico. */}
        <div data-entrada className="contents">
          <div className="grade-1">
            <Superficie como="header" respiro="amplo" data-largo data-cabecalho-do-painel className="relative flex flex-col overflow-hidden">
              {/* Ponto focal do cartão largo: o ícone do painel em disco grande. Só enfeite. */}
              <span aria-hidden="true" data-emblema className="emblema hidden md:flex">
                <ChipDeIcone icone={iconeDoPainel(slug)} tamanho="emblema" />
              </span>
              <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2">
                <p data-saudacao className="text-corpo text-sutil">
                  {saudacao()}
                </p>
                <Pilula tom={tomDoEstado(ficha.estado)}>{ficha.estado}</Pilula>
              </div>
              <div className="relative mt-3 flex max-w-full items-center gap-3 md:pr-32">
                <h1 title={ficha.nome} className="line-clamp-2 min-w-0 text-cabecalho font-semibold tracking-tight [overflow-wrap:anywhere]">{ficha.nome}</h1>
                <ChipDeIcone icone={iconeDoPainel(slug)} tamanho="medio" quadrado className="shrink-0" />
              </div>
              <p title={ficha.pergunta} className="relative mt-4 line-clamp-3 max-w-full text-corpo text-sutil md:pr-32">
                {ficha.pergunta}
              </p>
              <div className="relative mt-auto flex flex-col gap-2 pt-4">
                <ul aria-label="O que este painel traz" className="painel-vidro flex max-w-full flex-col items-stretch px-4 py-3 sm:flex-row">
                  {conteudo.map((item, i) => (
                    <li
                      key={item.rotulo}
                      title={item.inteiro}
                      className={`flex flex-1 flex-row items-center gap-2 whitespace-nowrap ${i > 0 ? 'border-borda max-sm:mt-3 max-sm:border-t max-sm:pt-3 sm:ml-4 sm:border-l sm:pl-4' : ''}`}
                    >
                      <Icone nome={item.icone} tamanho={16} />
                      <span className="numero text-numero font-semibold">{item.total}</span>
                      <span className="text-legenda text-suave">{item.rotulo}</span>
                    </li>
                  ))}
                </ul>
                <details className="group text-corpo">
                  <summary className="inline-flex min-h-controle-m cursor-pointer list-none items-center gap-2 rounded-controle text-legenda font-medium text-suave hover:text-texto">
                    <Icone nome="info" tamanho={16} />
                    {SOBRE_O_PAINEL}
                    <span className="flex transition-transform group-open:rotate-180">
                      <Icone nome="abaixo" tamanho={16} />
                    </span>
                  </summary>
                  <dl className="grid gap-x-8 gap-y-2 pb-1 pt-2 sm:grid-cols-[max-content_1fr]">
                    <dt className="font-medium">{NOTA_DO_ESTADO}</dt>
                    <dd className="text-suave">{ficha.estado_nota}</dd>
                    <dt className="font-medium">Recorte</dt>
                    <dd className="text-suave">
                      {descricaoDoRecorte(recorte, ficha.n)}
                    </dd>
                    <dt className="font-medium">Quem vê</dt>
                    <dd className="text-suave">{ficha.quem_ve}</dd>
                    <dt className="font-medium">Fontes previstas</dt>
                    <dd className="text-suave">{ficha.fontes.join(' · ')}</dd>
                  </dl>
                </details>
              </div>
            </Superficie>
            <h2 id={idDaEntrada} className="sr-only">
              {TITULO_DA_ENTRADA}
            </h2>
            {visiveis.slice(0, 2).map((numero, i) => cartao(numero, i, true))}
          </div>

          {/* Segunda linha: três cartões. Os que passam disso (e "ver todos") seguem na mesma grade. */}
          {visiveis.length > 2 && (
            <div className="grade-2">
              {visiveis.slice(2).map((numero, i) => cartao(numero, i + 2, false))}
            </div>
          )}
          {ficha.entrada.length > MAXIMO_DE_ENTRADA && (
            <button
              type="button"
              aria-expanded={todos}
              onClick={() => setTodos((atual) => !atual)}
              className="flex min-h-controle-m w-full items-center justify-center gap-2 rounded-cartao border border-dashed border-borda-controle/70 px-6 text-corpo font-semibold text-suave hover:bg-relevo hover:text-texto"
            >
              <Icone nome={todos ? 'acima' : 'abaixo'} tamanho={20} />
              {todos ? VER_SO_OS_PRIMEIROS : verTodos(ficha.entrada.length)}
            </button>
          )}
        </div>

        {ficha.n === 1 && (
          <CapaDaVisaoGeral ficha={ficha} areas={outrasAreas} estado={estado} numeros={indicadoresReais} leitura={leituraDoDetalhe} mesCorrente={recorte.periodo === 'este-mes'} recorte={recorte} />
        )}

        {/* No modo de exemplo não entra: os trechos são só do que o motor devolve. */}
        {ficha.n === 2 && aoVivo && <RelogioOrcamento numeros={indicadoresReais} leitura={leituraDoDetalhe} estado={semDetalhe} />}

        {/* Sistemas: a entrada de avisos, o medidor do plano e o que aguarda aprovacao. */}
        {ficha.n === 13 && aoVivo && (
          <Entrada
            numeros={indicadoresReais}
            alertas={alertasLidos.dados.alertas}
            uso={usoDoPlano}
            estado={semDetalhe}
          />
        )}

        {/* Linha do meio: o primeiro bloco é "precisa da sua atenção" na Visão geral e os alertas do painel nos demais. */}
        <div data-linha-do-meio className={`grade-2 ${exemplo ? '' : 'items-start [grid-auto-rows:auto]'}`.trim()}>
          {ficha.n === 1 ? (
            // Sem hora de avaliação a lista não diz "tudo certo": mostra o lugar reservado, em cinza.
            <ListaAtencao
              itens={exemplo ? exemplo.atencaoDeExemplo(outrasAreas.map((area) => area.nome)) : itensDeAtencao(atencaoLida.dados.itens, enderecos)}
              avaliadoEm={exemplo ? new Date() : (atencaoLida.dados.motor?.avaliadoEm ?? undefined)}
              estado={exemplo || atencaoSituacao === 'pronto' ? 'ok' : estadoSemNumero(atencaoSituacao, estado, temBanco)}
              semAtualizacaoDesde={exemplo ? null : ultimaBoaDeQuemFalhou(atencaoLida)}
              deExemplo={exemplo !== null}
              aoVerAlertas={irAosAlertas}
            />
          ) : (
            <AlertasDoPainel
              ficha={ficha}
              ativos={aoVivo && alertasComLeitura ? alertasAtivos(alertasLidos.dados.alertas) : null}
              falhou={aoVivo && temBanco && alertasLidos.situacao === 'erro' && !alertasComLeitura}
              semAtualizacaoDesde={aoVivo ? ultimaBoaDeQuemFalhou(alertasLidos) : null}
              avaliadoEm={aoVivo ? alertasLidos.dados.motor?.avaliadoEm : null}
            />
          )}
          <CartaoDeTendencia ficha={ficha} estado={estado} />
          <SaudeDasFontes
            ficha={ficha}
            fontesLigadasNoMotor={(ficha.n === 1 ? atencaoLida.dados.motor : alertasLidos.dados.motor)?.fontesLigadas}
          />
        </div>

        <PrevisoesDoPainel painel={ficha.n} empresa={recorte.empresa} ativo={aoVivo && temBanco} />

        <Secao id={`okrs-${ficha.n}`} titulo={TITULO_DOS_OKRS} nota={NOTA_DOS_OKRS} icone="meta">
          <OkrsDoPainel
            okrs={ficha.okrs ?? []}
            metas={aoVivo ? metasLidas.dados : []}
            falhouAoLerMetas={aoVivo && metasLidas.situacao === 'erro'}
            comparavel={comparavel}
            numeroDe={numeroDoOkr}
          />
        </Secao>

        <Secao id={`familias-${ficha.n}`} titulo={TITULO_DAS_FAMILIAS} nota={NOTA_DAS_FAMILIAS} icone="pergunta">
          <div className="grid grid-cols-1 gap-[var(--vao-da-grade)]">
            {ficha.familias.map((familia, f) => (
              <FamiliaDeIndicadores
                key={familia.pergunta}
                painel={ficha.n}
                indice={f}
                familia={familia}
                estado={semDetalhe}
                reais={indicadoresReais}
                leitura={leituraDoDetalhe}
                metasDoOkr={metasDoOkr}
                aoAbrir={gaveta.abrir}
              />
            ))}
          </div>
        </Secao>

        <PessoasDoPainel painel={ficha.n} recorte={recorte} ativo={aoVivo} />

        <CanalAnonimo painel={ficha.n} ativo={aoVivo && temBanco} />

        <Secao id={`alertas-${ficha.n}`} titulo={TITULO_DOS_ALERTAS} nota={NOTA_DOS_ALERTAS} icone="sino">
          {grupos.length === 0 && (
            <Superficie>
              <p className="text-corpo text-suave">{SEM_ALERTA_PREVISTO}</p>
            </Superficie>
          )}
          {grupos.map((grupo) => (
            <Superficie key={grupo.grupo} respiro="nenhum" data-alertas className="overflow-hidden">
              {grupo.grupo && <h3 className="border-b border-borda px-5 py-4 text-titulo font-semibold">{grupo.grupo}</h3>}
              <ul className="divide-y divide-borda">
                {grupo.alertas.map((alerta) => (
                  <li key={alerta.nome} className="flex flex-col gap-2 px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-corpo font-medium">{alerta.nome}</p>
                      <Pilula tom="cinza" icone="sino">{`Chega: ${alerta.quando}`}</Pilula>
                    </div>
                    <p className="text-corpo text-suave">{alerta.regra}</p>
                    {alerta.segundo_sinal && (
                      <p className="text-corpo text-suave">
                        <span className="font-medium text-texto">Segundo sinal:</span> {alerta.segundo_sinal}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Superficie>
          ))}
        </Secao>
      </div>

      <Gaveta
        aberta={gaveta.aberta}
        titulo={detalhe?.nome ?? ficha.nome}
        subtitulo={detalhe?.grupo}
        aoFechar={gaveta.fechar}
        rodape={<SeloOrigem {...aberto?.origem} />}
      >
        {detalhe ? (
          <div className="flex flex-col gap-6">
            {aberto && aberto.valor !== null && (
              <div data-valor-da-gaveta className="flex flex-col items-start gap-2">
                <ValorComUnidade texto={formatar(aberto.valor, aberto.formato)} />
                {aberto.comparacao && <Comparacao {...aberto.comparacao} />}
                {aberto.deExemplo && <MarcaDeExemplo />}
              </div>
            )}
            {aoVivo && temBanco && (
              <AberturaDoNumero
                key={detalhe.codigo}
                painel={ficha.n}
                codigo={detalhe.codigo}
                nome={detalhe.nome}
                unidade={(entradaReal.get(detalhe.codigo) ?? indicadoresReais.get(detalhe.codigo))?.unidade ?? null}
                recorte={recorte}
              />
            )}
            {detalhe.definicao && (
              <div className="flex flex-col gap-1">
                <h3 className="text-legenda font-medium uppercase tracking-rotulo text-suave">Definição</h3>
                <p className="text-corpo">{detalhe.definicao}</p>
              </div>
            )}
            {vazio && !aberto && <EstadoVazio tipo={vazio} tamanho="cartao" />}
            <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-3 text-corpo">
              <dt className="text-suave">Meta</dt>
              {aberto?.meta && aberto.meta !== 'sua-meta' ? (
                <dd className="numero text-right font-semibold">
                  {formatar(aberto.meta.alvo, aberto.formato)}
                  {aberto.meta.atingido !== null && ` · ${percentual(aberto.meta.atingido, 0)} atingido`}
                </dd>
              ) : (
                <dd className="text-right font-semibold text-cinza-texto">{SUA_META}</dd>
              )}
              <dt className="text-suave">Painel</dt>
              <dd className="text-right">{ficha.nome}</dd>
              <dt className="text-suave">Recorte</dt>
              <dd className="text-right">
                {descricaoDoRecorte(recorte, ficha.n)}
              </dd>
            </dl>
            <div className="flex flex-col gap-2">
              <h3 className="text-legenda font-medium uppercase tracking-rotulo text-suave">Fontes previstas do painel</h3>
              <ul className="flex flex-col gap-1 text-corpo text-suave">
                {ficha.fontes.map((fonte) => (
                  <li key={fonte}>{fonte}</li>
                ))}
              </ul>
            </div>
            <p className="text-legenda text-suave">Código no catálogo: {detalhe.codigo}</p>
          </div>
        ) : (
          <EstadoVazio tipo="sem-dado" titulo={TITULO_DO_VAZIO['sem-dado']} detalhe={ITEM_NAO_ENCONTRADO} />
        )}
      </Gaveta>
    </article>
  )
}
