// O molde único dos 13 painéis: cabeçalho com saudação, título e pergunta; a capa (só na Visão geral);
// os números de entrada em grade variada (o primeiro maior); a linha do meio com "precisa da sua
// atenção" (Visão geral) ou os alertas do painel, a tendência e a saúde das fontes; as famílias em
// forma de pergunta e os alertas previstos.
// Hoje nenhum número existe: cada lugar mostra a silhueta do gráfico que vai ter, em traço fantasma.
// O modo de exemplo (só o perfil master, src/exemplo/) preenche os desenhos com valores de demonstração.
import { useMemo, useState, type ReactNode } from 'react'
import { saudacao } from '../casca/saudacao'
import { PERIODOS, rotuloDe, useRecorte } from '../dados/useRecorte'
import { Anel } from '../design/Anel'
import { CartaoNumero } from '../design/CartaoNumero'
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
import { SUA_META, TITULO_DO_VAZIO, TODAS_AS_EMPRESAS_ROTULO, vazioDoEstado } from '../design/textosDeEstado'
import { useGaveta } from '../design/useGaveta'
import { useExemplo, type Exemplo } from '../exemplo/contexto'
import { AlertasDoPainel, CartaoDeTendencia, SaudeDasFontes } from './BlocosDoPainel'
import { CapaDaVisaoGeral } from './CapaDaVisaoGeral'
import { codigoDaEntrada, codigoDoIndicador, itensDaFicha } from './codigos'
import { gruposDeAlerta, PAINEIS, separarIndicador, type Familia, type Ficha, type NumeroDeEntrada, type PainelDoCatalogo } from './fichas'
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
  SEM_ALERTA_PREVISTO,
  SOBRE_O_PAINEL,
  TITULO_DA_ENTRADA,
  TITULO_DAS_FAMILIAS,
  TITULO_DOS_ALERTAS,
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
    <section aria-labelledby={id} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex items-center gap-3">
        <ChipDeIcone icone={icone} tamanho="pequeno" quadrado />
        <div className="flex min-w-0 flex-col">
          <h2 id={id} className="text-xl font-semibold tracking-tight">
            {titulo}
          </h2>
          {nota && <p className="text-corpo text-suave">{nota}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

/** O desenho do cartão quando há valor (hoje, só no modo de exemplo): o gráfico que a silhueta anunciava. */
function desenhosDoNumero(
  exemplo: Exemplo,
  codigo: string,
  numero: NumeroDeEntrada,
  silhueta: TipoDeSilhueta,
  grande: boolean,
) {
  const dado = exemplo.numeroDeExemplo(codigo, naturezaDoNumero(numero.nome, numero.o_que_e))
  const redondo = silhueta === 'anel' || silhueta === 'medidor' || silhueta === 'rosca'
  const parte = percentual(dado.proporcao * 100, 0)
  const anel = (tamanho: number) => (
    <Anel
      proporcao={dado.proporcao}
      forma={silhueta === 'medidor' ? 'medidor' : 'anel'}
      tamanho={tamanho}
      rotulo={`${numero.nome}: ${parte} preenchido`}
    />
  )
  const serie = (largura: number, altura: number, variante: 'linha' | 'barras') => (
    <Tendencia
      pontos={dado.serie}
      rotulo={numero.nome}
      formato={dado.formato}
      sentido={dado.comparacao.sentido}
      variante={variante}
      largura={largura}
      altura={altura}
    />
  )
  const barra = (
    <div role="img" aria-label={`${numero.nome}: ${parte} da meta de ${formatar(dado.meta.alvo, dado.formato)}`} className="flex flex-col gap-1.5">
      <div className="h-2.5 overflow-hidden rounded-pilula bg-suave/15">
        <div className="h-full rounded-pilula bg-destaque" style={{ width: `${Math.min(100, dado.proporcao * 100)}%` }} />
      </div>
    </div>
  )
  return {
    dado,
    miniatura: grande ? (redondo ? anel(72) : undefined) : redondo ? anel(silhueta === 'medidor' ? 88 : 64) : silhueta === 'barra-meta' ? undefined : serie(120, 44, silhueta === 'barras' ? 'barras' : 'linha'),
    grafico: grande ? (
      <div className="flex flex-col gap-4">
        {serie(420, 210, silhueta === 'barras' ? 'barras' : 'linha')}
        {silhueta === 'barra-meta' && barra}
      </div>
    ) : silhueta === 'barra-meta' ? (
      barra
    ) : undefined,
  }
}

function FamiliaDeIndicadores(props: {
  painel: number
  indice: number
  familia: Familia
  estado: EstadoDoDado
  aoAbrir: (codigo: string) => void
}) {
  const exemplo = useExemplo()
  const [aberta, setAberta] = useState(false)
  const id = `familia-${props.painel}-${props.indice}`
  const linhas: LinhaDeIndicador[] = props.familia.indicadores.map((texto, i) => {
    const codigo = codigoDoIndicador(props.painel, props.indice, i)
    const partes = separarIndicador(texto)
    const dado = exemplo && aberta ? exemplo.numeroDeExemplo(codigo, naturezaDoNumero(partes.nome, partes.definicao)) : null
    return dado
      ? { codigo, ...partes, valor: dado.valor, formato: dado.formato, comparacao: dado.comparacao, meta: 'sua-meta', tendencia: dado.serie, origem: dado.origem, estado: 'ok' }
      : { codigo, ...partes, valor: null, formato: 'inteiro', meta: 'sua-meta', estado: props.estado }
  })

  return (
    <Superficie respiro="nenhum" data-familia className={`overflow-hidden ${aberta ? 'lg:col-span-2' : ''}`}>
      <h3>
        <button
          type="button"
          aria-expanded={aberta}
          aria-controls={id}
          onClick={() => setAberta((atual) => !atual)}
          className="flex min-h-[4.5rem] w-full items-center gap-4 rounded-cartao px-5 py-4 text-left hover:bg-texto/[0.03]"
        >
          <ChipDeIcone icone="pergunta" tamanho="pequeno" />
          <span className="min-w-0 flex-1 text-titulo font-semibold">{props.familia.pergunta}</span>
          <span className="flex shrink-0 items-center gap-3 text-legenda text-suave">
            {exemplo && <MarcaDeExemplo />}
            <span className="rounded-pilula border border-borda bg-relevo px-2.5 py-1 font-semibold">{contagemDeIndicadores(linhas.length)}</span>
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
  const { recorte } = useRecorte()
  const gaveta = useGaveta()
  const exemplo = useExemplo()
  const [todos, setTodos] = useState(false)
  const itens = useMemo(() => itensDaFicha(ficha), [ficha])
  const grupos = gruposDeAlerta(ficha)
  const totalDeAlertas = grupos.reduce((soma, grupo) => soma + grupo.alertas.length, 0)
  const visiveis = todos ? ficha.entrada : ficha.entrada.slice(0, MAXIMO_DE_ENTRADA)
  const detalhe = gaveta.codigo ? itens.get(gaveta.codigo) : undefined
  const vazio = vazioDoEstado(estado)
  const slug = PAINEIS.find((painel) => painel.n === ficha.n)?.slug ?? ''
  const outrasAreas = (areas ?? PAINEIS).filter((painel) => painel.n !== ficha.n)

  return (
    <article data-painel={ficha.n} className="mx-auto flex w-full max-w-[1400px] flex-col gap-8">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="flex min-w-0 flex-col gap-2">
            <p data-saudacao className="text-corpo text-suave">
              {saudacao()}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <ChipDeIcone icone={iconeDoPainel(slug)} tamanho="grande" quadrado />
              <h1 className="text-4xl font-semibold tracking-tight">{ficha.nome}</h1>
              <Pilula tom={tomDoEstado(ficha.estado)}>{ficha.estado}</Pilula>
            </div>
            <p className="max-w-3xl text-lg text-suave">{ficha.pergunta}</p>
          </div>
          <ul aria-label="O que este painel traz" className="flex flex-wrap items-center gap-2">
            <li>
              <Pilula tom="neutro" icone="atividade">
                {contagemDeNumeros(ficha.entrada.length)}
              </Pilula>
            </li>
            <li>
              <Pilula tom="neutro" icone="pergunta">
                {contagemDePerguntas(ficha.familias.length)}
              </Pilula>
            </li>
            <li>
              <Pilula tom="neutro" icone="sino">
                {contagemDeAlertas(totalDeAlertas)}
              </Pilula>
            </li>
          </ul>
        </div>
        <details className="group max-w-4xl text-corpo">
          <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 rounded-controle text-legenda font-medium text-suave hover:text-texto">
            <Icone nome="info" tamanho={16} />
            {SOBRE_O_PAINEL}
            <span className="flex transition-transform group-open:rotate-180">
              <Icone nome="abaixo" tamanho={16} />
            </span>
          </summary>
          <dl className="grid gap-x-8 gap-y-1.5 pb-1 pt-2 sm:grid-cols-[max-content_1fr]">
            <dt className="font-medium">{NOTA_DO_ESTADO}</dt>
            <dd className="text-suave">{ficha.estado_nota}</dd>
            <dt className="font-medium">Recorte</dt>
            <dd className="text-suave">
              {TODAS_AS_EMPRESAS_ROTULO} · {rotuloDe(PERIODOS, recorte.periodo)}
            </dd>
            <dt className="font-medium">Quem vê</dt>
            <dd className="text-suave">{ficha.quem_ve}</dd>
            <dt className="font-medium">Fontes previstas</dt>
            <dd className="text-suave">{ficha.fontes.join(' · ')}</dd>
          </dl>
        </details>
      </header>

      {ficha.n === 1 && <CapaDaVisaoGeral ficha={ficha} areas={outrasAreas} estado={estado} />}

      <Secao id={`entrada-${ficha.n}`} titulo={TITULO_DA_ENTRADA} icone="atividade">
        {/* Grade variada: o primeiro número é o maior (duas linhas de altura), os outros quatro ao lado. */}
        <div data-entrada className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visiveis.map((numero, i) => {
            const codigo = codigoDaEntrada(ficha.n, i)
            const silhueta = silhuetaDoNumero(numero.nome, numero.o_que_e)
            const grande = i === 0
            const desenhos = exemplo ? desenhosDoNumero(exemplo, codigo, numero, silhueta, grande) : null
            return (
              <CartaoNumero
                key={codigo}
                codigo={codigo}
                rotulo={numero.nome}
                legenda={numero.o_que_e}
                valor={desenhos?.dado.valor ?? null}
                formato={desenhos?.dado.formato ?? 'inteiro'}
                comparacao={desenhos?.dado.comparacao}
                meta={desenhos ? desenhos.dado.meta : 'sua-meta'}
                origem={desenhos?.dado.origem}
                estado={desenhos ? 'ok' : estado}
                tamanho={grande ? 'destaque' : 'padrao'}
                className={grande ? 'md:col-span-2 xl:col-span-1 xl:row-span-2' : ''}
                icone={ICONES_DA_ENTRADA[i % ICONES_DA_ENTRADA.length]}
                silhueta={silhueta}
                fontePrevista={fontePrevista(ficha)}
                miniatura={desenhos?.miniatura}
                grafico={desenhos?.grafico}
                deExemplo={desenhos !== null}
                aoAbrir={() => gaveta.abrir(codigo)}
              />
            )
          })}
          {ficha.entrada.length > MAXIMO_DE_ENTRADA && (
            <button
              type="button"
              aria-expanded={todos}
              onClick={() => setTodos((atual) => !atual)}
              className="col-span-full flex min-h-12 items-center justify-center gap-2 rounded-cartao border border-dashed border-borda-controle/70 px-6 text-corpo font-semibold text-suave hover:bg-texto/[0.03] hover:text-texto"
            >
              <Icone nome={todos ? 'acima' : 'abaixo'} tamanho={20} />
              {todos ? VER_SO_OS_PRIMEIROS : verTodos(ficha.entrada.length)}
            </button>
          )}
        </div>
      </Secao>

      {/* Linha do meio: o bloco largo é "precisa da sua atenção" na Visão geral e os alertas do painel nos demais. */}
      <div data-linha-do-meio className="grid gap-4 xl:grid-cols-12">
        {ficha.n === 1 ? (
          // Sem hora de avaliação a lista não diz "tudo certo": mostra o lugar reservado, em cinza.
          <ListaAtencao
            itens={exemplo ? exemplo.atencaoDeExemplo(outrasAreas.map((area) => area.nome)) : []}
            avaliadoEm={exemplo ? new Date() : undefined}
            estado={exemplo ? 'ok' : estado}
            deExemplo={exemplo !== null}
            className="xl:col-span-6"
          />
        ) : (
          <AlertasDoPainel ficha={ficha} className="xl:col-span-6" />
        )}
        <CartaoDeTendencia ficha={ficha} estado={estado} className="xl:col-span-3" />
        <SaudeDasFontes ficha={ficha} className="xl:col-span-3" />
      </div>

      <Secao id={`familias-${ficha.n}`} titulo={TITULO_DAS_FAMILIAS} nota={NOTA_DAS_FAMILIAS} icone="pergunta">
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {ficha.familias.map((familia, f) => (
            <FamiliaDeIndicadores
              key={familia.pergunta}
              painel={ficha.n}
              indice={f}
              familia={familia}
              estado={estado}
              aoAbrir={gaveta.abrir}
            />
          ))}
        </div>
      </Secao>

      <Secao id={`alertas-${ficha.n}`} titulo={TITULO_DOS_ALERTAS} nota={NOTA_DOS_ALERTAS} icone="sino">
        {grupos.length === 0 && (
          <Superficie>
            <p className="text-corpo text-suave">{SEM_ALERTA_PREVISTO}</p>
          </Superficie>
        )}
        {grupos.map((grupo) => (
          <Superficie key={grupo.grupo} respiro="nenhum" data-alertas className="overflow-hidden">
            {grupo.grupo && <h3 className="border-b border-borda px-6 py-4 text-titulo font-semibold">{grupo.grupo}</h3>}
            <ul className="divide-y divide-borda">
              {grupo.alertas.map((alerta) => (
                <li key={alerta.nome} className="flex flex-col gap-1.5 px-6 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-corpo font-semibold">{alerta.nome}</p>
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

      <Gaveta
        aberta={gaveta.aberta}
        titulo={detalhe?.nome ?? ficha.nome}
        subtitulo={detalhe ? `${detalhe.codigo} · ${detalhe.grupo}` : (gaveta.codigo ?? undefined)}
        aoFechar={gaveta.fechar}
        rodape={<SeloOrigem />}
      >
        {detalhe ? (
          <div className="flex flex-col gap-6">
            {detalhe.definicao && (
              <div className="flex flex-col gap-1">
                <h3 className="text-legenda font-medium uppercase tracking-[0.08em] text-suave">Definição</h3>
                <p className="text-corpo">{detalhe.definicao}</p>
              </div>
            )}
            {vazio && <EstadoVazio tipo={vazio} tamanho="cartao" />}
            <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-3 text-corpo">
              <dt className="text-suave">Meta</dt>
              <dd className="text-right font-semibold text-cinza-texto">{SUA_META}</dd>
              <dt className="text-suave">Painel</dt>
              <dd className="text-right">{ficha.nome}</dd>
              <dt className="text-suave">Recorte</dt>
              <dd className="text-right">
                {TODAS_AS_EMPRESAS_ROTULO} · {rotuloDe(PERIODOS, recorte.periodo)}
              </dd>
            </dl>
            <div className="flex flex-col gap-2">
              <h3 className="text-legenda font-medium uppercase tracking-[0.08em] text-suave">Fontes previstas do painel</h3>
              <ul className="flex flex-col gap-1 text-corpo text-suave">
                {ficha.fontes.map((fonte) => (
                  <li key={fonte}>{fonte}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <EstadoVazio tipo="sem-dado" titulo={TITULO_DO_VAZIO['sem-dado']} detalhe={ITEM_NAO_ENCONTRADO} />
        )}
      </Gaveta>
    </article>
  )
}
