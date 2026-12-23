import { useEffect, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { useAcesso } from '../auth/contexto'
import { podeVerPainel } from '../auth/permissoes'
import { PERIODOS, rotuloDe, useRecorte } from '../dados/useRecorte'
import { TODAS_AS_EMPRESAS_ROTULO } from '../design/textosDeEstado'
import { obterFicha, type FichaObtida } from '../dados/fonteDasFichas'
import { CLASSE_DO_TOM, tomDoEstado } from '../design/estado'
import { SEM_DADO } from '../design/textosDeEstado'
import {
  gruposDeAlerta,
  painelPorSlug,
  separarIndicador,
  type Ficha,
  type PainelDoCatalogo,
} from './fichas'

type Carga = { slug: string; obtida: FichaObtida } | { slug: string; erro: string }

function Selo({ children, classe }: { children: string; classe: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${classe}`}>
      {children}
    </span>
  )
}

const SeloSemDado = () => <Selo classe={CLASSE_DO_TOM.cinza}>{SEM_DADO}</Selo>

function Secao({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-base font-semibold">{titulo}</h2>
        {nota && <p className="text-sm text-suave">{nota}</p>}
      </div>
      {children}
    </section>
  )
}

function ConteudoDoPainel({ ficha }: { ficha: Ficha }) {
  const { recorte } = useRecorte()
  const grupos = gruposDeAlerta(ficha)

  return (
    <article className="flex max-w-6xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{ficha.nome}</h1>
          <Selo classe={CLASSE_DO_TOM[tomDoEstado(ficha.estado)]}>{ficha.estado}</Selo>
        </div>
        <p className="text-lg text-texto">{ficha.pergunta}</p>
        <p className="text-sm text-suave">{ficha.estado_nota}</p>
        <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-[max-content_1fr]">
          <dt className="font-medium">Recorte</dt>
          <dd className="text-suave">
            {TODAS_AS_EMPRESAS_ROTULO} · {rotuloDe(PERIODOS, recorte.periodo)}
          </dd>
          <dt className="font-medium">Quem vê</dt>
          <dd className="text-suave">{ficha.quem_ve}</dd>
          <dt className="font-medium">Fontes previstas</dt>
          <dd className="text-suave">{ficha.fontes.join(' · ')}</dd>
        </dl>
      </header>

      <Secao titulo="Números de entrada">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ficha.entrada.map((numero) => (
            <div key={numero.nome} className="cartao flex flex-col gap-3 p-5">
              <h3 className="text-sm font-medium text-suave">{numero.nome}</h3>
              <p className="text-3xl font-semibold tracking-tight text-cinza-texto">{SEM_DADO}</p>
              <p className="text-sm text-suave">{numero.o_que_e}</p>
              <p className="mt-auto border-t border-borda pt-3 text-xs text-suave">
                Fonte: ainda não ligada · sem hora de atualização
              </p>
            </div>
          ))}
        </div>
      </Secao>

      <Secao titulo="Indicadores por pergunta" nota="Abra uma pergunta para ver a definição de cada indicador.">
        {ficha.familias.map((familia) => (
          <details key={familia.pergunta} className="cartao group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3">
              <span className="font-medium">{familia.pergunta}</span>
              <span className="shrink-0 text-xs text-suave">
                {familia.indicadores.length} indicadores · {SEM_DADO}
              </span>
            </summary>
            <ul className="divide-y divide-borda border-t border-borda">
              {familia.indicadores.map((texto) => {
                const { nome, definicao } = separarIndicador(texto)
                return (
                  <li key={texto} className="flex items-start justify-between gap-4 px-5 py-3">
                    <div>
                      <p className="text-sm font-medium">{nome}</p>
                      {definicao && <p className="text-sm text-suave">{definicao}</p>}
                    </div>
                    <SeloSemDado />
                  </li>
                )
              })}
            </ul>
          </details>
        ))}
      </Secao>

      <Secao
        titulo="Alertas previstos"
        nota="Nenhum alerta está ativo: os avisos só começam quando a fonte de cada um for ligada."
      >
        {grupos.length === 0 && <p className="cartao p-5 text-sm text-suave">Nenhum alerta previsto na ficha.</p>}
        {grupos.map((grupo) => (
          <div key={grupo.grupo} className="cartao">
            {grupo.grupo && <h3 className="border-b border-borda px-5 py-3 text-sm font-semibold">{grupo.grupo}</h3>}
            <ul className="divide-y divide-borda">
              {grupo.alertas.map((alerta) => (
                <li key={alerta.nome} className="flex flex-col gap-1 px-5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">{alerta.nome}</p>
                    <Selo classe={CLASSE_DO_TOM.cinza}>{`Chega: ${alerta.quando}`}</Selo>
                  </div>
                  <p className="text-sm text-suave">{alerta.regra}</p>
                  {alerta.segundo_sinal && (
                    <p className="text-sm text-suave">
                      <span className="font-medium text-texto">Segundo sinal:</span> {alerta.segundo_sinal}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Secao>
    </article>
  )
}

/** Sem a ficha (a porta do banco ainda não foi publicada): só o nome do painel e o estado, em cinza. */
function PainelAguardando({ painel, estado }: { painel: PainelDoCatalogo; estado: string }) {
  return (
    <article className="flex max-w-6xl flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{painel.nome}</h1>
        <Selo classe={CLASSE_DO_TOM[tomDoEstado(estado)]}>{estado}</Selo>
      </div>
      <p className="text-sm text-suave">
        O conteúdo deste painel é entregue pelo banco, só a quem entrou com as duas etapas. Essa ligação ainda não
        foi publicada.
      </p>
    </article>
  )
}

function PainelCarregado({ painel }: { painel: PainelDoCatalogo }) {
  const [carga, setCarga] = useState<Carga | null>(null)

  useEffect(() => {
    let vigente = true
    obterFicha(painel.n).then(
      (obtida) => vigente && setCarga({ slug: painel.slug, obtida }),
      (falha: unknown) =>
        vigente && setCarga({ slug: painel.slug, erro: falha instanceof Error ? falha.message : String(falha) }),
    )
    return () => {
      vigente = false
    }
  }, [painel])

  if (!carga || carga.slug !== painel.slug) {
    return (
      <p role="status" className="text-sm text-suave">
        Carregando o painel {painel.nome}…
      </p>
    )
  }
  if ('erro' in carga) {
    return (
      <p role="alert" className="rounded-xl bg-erro-fundo px-4 py-3 text-sm text-erro-texto">
        Não foi possível abrir o painel {painel.nome}: {carga.erro}.
      </p>
    )
  }
  if (carga.obtida.estado !== 'pronta') return <PainelAguardando painel={painel} estado={carga.obtida.estado} />
  return <ConteudoDoPainel ficha={carga.obtida.ficha} />
}

export function PaginaPainel() {
  const { slug } = useParams()
  const { usuario } = useAcesso()
  const painel = painelPorSlug(slug)

  if (!painel) return <p className="text-sm text-suave">Painel não encontrado.</p>
  if (!podeVerPainel(usuario, painel)) {
    return <p className="text-sm text-suave">Você não tem acesso ao painel {painel.nome}.</p>
  }
  return <PainelCarregado painel={painel} />
}
