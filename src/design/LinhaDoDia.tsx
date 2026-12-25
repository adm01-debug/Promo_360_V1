import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
import type { EstadoDoDado } from './estado'
import { horaCheia, percentual } from './formato'
import { Pilula } from './Pilula'
import {
  ESCALA_NAO_CADASTRADA,
  ESTADOS_DO_TRECHO,
  TEXTO_DO_TRECHO,
  TRILHA_INDISPONIVEL,
  vazioDoEstado,
  type EstadoDoTrecho,
} from './textosDeEstado'

export interface Trecho {
  /** Hora local no formato `HH:MM`. */
  inicio: string
  fim: string
  estado: EstadoDoTrecho
}

export interface Trilha {
  nome: string
  /** Sistema dono que alimenta a trilha. */
  fonte: string
  /** Trilha desligada por chave jurídica: aparece como "indisponível", sem trecho. */
  indisponivel?: boolean
  trechos: readonly Trecho[]
}

interface Propriedades {
  /** De quem e de quando é a linha, para leitor de tela. */
  rotulo: string
  trilhas: readonly Trilha[]
  /** Escala do dia. Sem ela aparece a marca "escala não cadastrada" (Q60). */
  /** `undefined`: a leitura não informa a escala, então nada é dito sobre ela. */
  escala?: { inicio: string; fim: string } | null
  /** "% do dia explicado", recebido pronto do banco (em pontos percentuais). `undefined`: não informado. */
  explicado?: number | null
  estado?: EstadoDoDado
  aoAbrir?: (trilha: string, trecho: Trecho) => void
}

const PADRAO: Record<EstadoDoTrecho, string> = {
  ativo: 'padrao-ativo',
  parado: 'padrao-parado',
  fora_previsto: 'padrao-fora-previsto',
  sem_dado: 'padrao-sem-dado',
}

const emMinutos = (hora: string): number => {
  const [h = '0', m = '0'] = hora.split(':')
  return Number(h) * 60 + Number(m)
}

/** Trilhas da pessoa por horário (Q42). Indício, não veredito: descreve o sinal, não a conduta. */
export function LinhaDoDia({ rotulo, trilhas, escala, explicado, estado = 'ok', aoAbrir }: Propriedades) {
  const vazio = vazioDoEstado(estado)
  if (vazio !== null) return <EstadoVazio tipo={vazio} tamanho="secao" />
  if (trilhas.length === 0) return <EstadoVazio tipo="sem-dado" tamanho="secao" />

  // Eixo: a escala recebida; sem escala, do primeiro ao último trecho recebido.
  const todos = trilhas.flatMap((t) => (t.indisponivel ? [] : t.trechos))
  const inicio = escala ? emMinutos(escala.inicio) : Math.min(...todos.map((t) => emMinutos(t.inicio)), 24 * 60)
  const fim = escala ? emMinutos(escala.fim) : Math.max(...todos.map((t) => emMinutos(t.fim)), 0)
  const duracao = Math.max(fim - inicio, 1)
  const em = (minutos: number) => Math.min(100, Math.max(0, ((minutos - inicio) / duracao) * 100))
  const horas: number[] = []
  for (let h = Math.ceil(inicio / 60); h * 60 <= fim; h++) horas.push(h)

  return (
    <figure aria-label={rotulo} className="flex flex-col gap-4">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {explicado !== undefined && (
          <p data-explicado className="flex items-baseline gap-2">
            <span className="numero text-numero font-semibold">{percentual(explicado, 0)}</span>
            <span className="text-legenda text-suave">do dia explicado</span>
          </p>
        )}
        {escala === null && (
          <Pilula tom="cinza" icone="calendario">
            {ESCALA_NAO_CADASTRADA}
          </Pilula>
        )}
        <ul aria-label="Legenda" className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-legenda text-suave">
          {ESTADOS_DO_TRECHO.map((estadoDoTrecho) => (
            <li key={estadoDoTrecho} className="flex items-center gap-2">
              <span aria-hidden="true" className={`h-3 w-5 rounded-pilula ${PADRAO[estadoDoTrecho]}`} />
              {TEXTO_DO_TRECHO[estadoDoTrecho]}
            </li>
          ))}
        </ul>
      </figcaption>

      <div className="flex flex-col gap-2">
        {trilhas.map((trilha) => (
          <div key={trilha.nome} data-trilha={trilha.nome} className="grid grid-cols-[9rem_1fr] items-center gap-3">
            <div className="min-w-0">
              <p title={trilha.nome} className="truncate text-corpo font-medium">{trilha.nome}</p>
              <p title={trilha.fonte} className="truncate text-legenda text-suave">{trilha.fonte}</p>
            </div>
            {trilha.indisponivel ? (
              <p className="flex h-10 items-center gap-2 rounded-controle border border-dashed border-borda px-3 text-legenda text-cinza-texto">
                <Icone nome="cadeado" tamanho={16} />
                {TRILHA_INDISPONIVEL}
              </p>
            ) : (
              <div className="relative h-10 overflow-hidden rounded-controle bg-relevo">
                {trilha.trechos.map((trecho) => {
                  const descricao = `${trilha.nome}: ${TEXTO_DO_TRECHO[trecho.estado]}, das ${trecho.inicio} às ${trecho.fim}`
                  const estilo = {
                    left: `${em(emMinutos(trecho.inicio))}%`,
                    width: `${Math.max(em(emMinutos(trecho.fim)) - em(emMinutos(trecho.inicio)), 0.5)}%`,
                  }
                  const classe = `absolute inset-y-0 ${PADRAO[trecho.estado]}`
                  return aoAbrir ? (
                    <button
                      key={`${trecho.inicio}-${trecho.fim}`}
                      type="button"
                      data-trecho={trecho.estado}
                      title={descricao}
                      aria-label={descricao}
                      onClick={() => aoAbrir(trilha.nome, trecho)}
                      className={`${classe} focus-visible:z-fixo`}
                      style={estilo}
                    />
                  ) : (
                    <span
                      key={`${trecho.inicio}-${trecho.fim}`}
                      role="img"
                      data-trecho={trecho.estado}
                      title={descricao}
                      aria-label={descricao}
                      className={classe}
                      style={estilo}
                    />
                  )
                })}
              </div>
            )}
          </div>
        ))}
        <div aria-hidden="true" className="grid grid-cols-[9rem_1fr] gap-3">
          <span />
          <div className="relative h-4 text-legenda text-suave">
            {horas.map((h) => (
              <span key={h} className="numero absolute -translate-x-1/2" style={{ left: `${em(h * 60)}%` }}>
                {horaCheia(h)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}
