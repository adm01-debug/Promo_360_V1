// O molde único dos 13 painéis (seção 2 das melhorias): título e pergunta, "precisa da sua atenção"
// (só na Visão geral), números de entrada, famílias em forma de pergunta e alertas previstos.
// Hoje nenhum número existe: tudo aparece em cinza, com o estado escrito.
import { useMemo, useState } from 'react'
import { PERIODOS, rotuloDe, useRecorte } from '../dados/useRecorte'
import { CartaoNumero } from '../design/CartaoNumero'
import type { EstadoDoDado } from '../design/estado'
import { tomDoEstado } from '../design/estado'
import { EstadoVazio } from '../design/EstadoVazio'
import { Gaveta } from '../design/Gaveta'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'
import { ListaAtencao } from '../design/ListaAtencao'
import { Pilula } from '../design/Pilula'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { TabelaIndicadores, type LinhaDeIndicador } from '../design/TabelaIndicadores'
import { SUA_META, TITULO_DO_VAZIO, TODAS_AS_EMPRESAS_ROTULO, vazioDoEstado } from '../design/textosDeEstado'
import { useGaveta } from '../design/useGaveta'
import { codigoDaEntrada, codigoDoIndicador, itensDaFicha } from './codigos'
import { gruposDeAlerta, separarIndicador, type Familia, type Ficha } from './fichas'
import {
  contagemDeIndicadores,
  ITEM_NAO_ENCONTRADO,
  MAXIMO_DE_ENTRADA,
  NOTA_DAS_FAMILIAS,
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

interface Propriedades {
  ficha: Ficha
  /**
   * Estado dos números do painel. Enquanto nenhuma fonte estiver ligada é "aguardando implantação";
   * a fase que ligar o painel passa `historico-em-formacao` ou `ok` (com os valores).
   */
  estado?: Exclude<EstadoDoDado, 'ok' | 'carregando' | 'erro' | 'sem-permissao'>
}

function Secao({ id, titulo, nota, children }: { id: string; titulo: string; nota?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-xl font-semibold tracking-tight">
          {titulo}
        </h2>
        {nota && <p className="text-corpo text-suave">{nota}</p>}
      </div>
      {children}
    </section>
  )
}

function FamiliaDeIndicadores(props: {
  painel: number
  indice: number
  familia: Familia
  estado: EstadoDoDado
  aoAbrir: (codigo: string) => void
}) {
  const [aberta, setAberta] = useState(false)
  const id = `familia-${props.painel}-${props.indice}`
  const linhas: LinhaDeIndicador[] = props.familia.indicadores.map((texto, i) => ({
    codigo: codigoDoIndicador(props.painel, props.indice, i),
    ...separarIndicador(texto),
    valor: null,
    formato: 'inteiro',
    meta: 'sua-meta',
    estado: props.estado,
  }))

  return (
    <Superficie respiro="nenhum" data-familia className="overflow-hidden">
      <h3>
        <button
          type="button"
          aria-expanded={aberta}
          aria-controls={id}
          onClick={() => setAberta((atual) => !atual)}
          className="flex min-h-16 w-full items-center justify-between gap-4 rounded-cartao px-6 py-4 text-left hover:bg-relevo"
        >
          <span className="text-titulo font-semibold">{props.familia.pergunta}</span>
          <span className="flex shrink-0 items-center gap-3 text-legenda text-suave">
            {contagemDeIndicadores(linhas.length)}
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

export function MoldeDePainel({ ficha, estado = 'aguardando-implantacao' }: Propriedades) {
  const { recorte } = useRecorte()
  const gaveta = useGaveta()
  const [todos, setTodos] = useState(false)
  const itens = useMemo(() => itensDaFicha(ficha), [ficha])
  const grupos = gruposDeAlerta(ficha)
  const visiveis = todos ? ficha.entrada : ficha.entrada.slice(0, MAXIMO_DE_ENTRADA)
  const detalhe = gaveta.codigo ? itens.get(gaveta.codigo) : undefined
  const vazio = vazioDoEstado(estado)

  return (
    <article data-painel={ficha.n} className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{ficha.nome}</h1>
          <Pilula tom={tomDoEstado(ficha.estado)}>{ficha.estado}</Pilula>
        </div>
        <p className="max-w-4xl text-lg text-texto">{ficha.pergunta}</p>
        <p className="max-w-4xl text-corpo text-suave">{ficha.estado_nota}</p>
        <details className="group max-w-4xl text-corpo">
          <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 rounded-controle font-medium text-destaque-texto">
            <Icone nome="info" tamanho={16} />
            {SOBRE_O_PAINEL}
            <span className="flex transition-transform group-open:rotate-180">
              <Icone nome="abaixo" tamanho={16} />
            </span>
          </summary>
          <dl className="grid gap-x-8 gap-y-1.5 pb-1 pt-2 sm:grid-cols-[max-content_1fr]">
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

      {/* Sem hora de avaliação a lista não diz "tudo certo": mostra o estado dos alertas, em cinza. */}
      {ficha.n === 1 && <ListaAtencao itens={[]} estado={estado} />}

      <Secao id={`entrada-${ficha.n}`} titulo={TITULO_DA_ENTRADA}>
        <div data-entrada className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visiveis.map((numero, i) => {
            const codigo = codigoDaEntrada(ficha.n, i)
            return (
              <CartaoNumero
                key={codigo}
                codigo={codigo}
                rotulo={numero.nome}
                legenda={numero.o_que_e}
                valor={null}
                formato="inteiro"
                meta="sua-meta"
                estado={estado}
                icone={ICONES_DA_ENTRADA[i % ICONES_DA_ENTRADA.length]}
                aoAbrir={() => gaveta.abrir(codigo)}
              />
            )
          })}
          {ficha.entrada.length > MAXIMO_DE_ENTRADA && (
            <button
              type="button"
              aria-expanded={todos}
              onClick={() => setTodos((atual) => !atual)}
              className="flex min-h-24 items-center justify-center gap-2 rounded-cartao border border-dashed border-borda-controle px-6 text-corpo font-semibold text-suave hover:bg-relevo hover:text-texto"
            >
              <Icone nome={todos ? 'acima' : 'abaixo'} tamanho={20} />
              {todos ? VER_SO_OS_PRIMEIROS : verTodos(ficha.entrada.length)}
            </button>
          )}
        </div>
      </Secao>

      <Secao id={`familias-${ficha.n}`} titulo={TITULO_DAS_FAMILIAS} nota={NOTA_DAS_FAMILIAS}>
        <div className="flex flex-col gap-3">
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

      <Secao id={`alertas-${ficha.n}`} titulo={TITULO_DOS_ALERTAS} nota={NOTA_DOS_ALERTAS}>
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
