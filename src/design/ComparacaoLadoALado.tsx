import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
import type { EstadoDoDado } from './estado'
import { formatar, inteiro, type Formato, type Sentido } from './formato'
import { Pilula } from './Pilula'
import { SeloOrigem, type Origem } from './SeloOrigem'
import { Superficie } from './Superficie'
import {
  AMOSTRA_MINIMA,
  GRUPO_MINIMO,
  GRUPO_PEQUENO,
  MAXIMO_LADO_A_LADO,
  SEM_DADO,
  VISAO_INDIVIDUAL,
  vazioDoEstado,
} from './textosDeEstado'

export interface PessoaComparada {
  /** Chave única do colaborador (a do DP). */
  id: string
  nome: string
  valor: number | null
  /** Posição no grupo, calculada pelo banco. O componente nunca calcula posição. */
  posicao: number | null
  /** Faixa ("terço superior") quando a diferença de posição é ruído. */
  faixa: string | null
  /** Ressalva do banco sobre o valor ("amostra pequena"). */
  nota?: string
}

interface Propriedades {
  indicador: { codigo: string; nome: string; sentido: Sentido }
  /** `amostra` nula: quem confere a amostra mínima é o banco (a ressalva vem em cada pessoa). */
  grupo: { nome: string; tamanho: number; amostra: number | null }
  /** De 2 a 4 pessoas. */
  pessoas: readonly PessoaComparada[]
  media: number | null
  melhor: number | null
  formato: Formato
  origem?: Origem
  estado: EstadoDoDado
}

const LEITURA: Record<Sentido, string> = {
  'maior-melhor': 'quanto maior, melhor',
  'menor-melhor': 'quanto menor, melhor',
  neutro: 'sem sentido de melhor ou pior',
}

/** Duas a quatro pessoas lado a lado (Q41). Sem cor de vencedor: destaque só pelo peso da letra. */
export function ComparacaoLadoALado({ indicador, grupo, pessoas, media, melhor, formato, origem, estado }: Propriedades) {
  if (pessoas.length < 2 || pessoas.length > MAXIMO_LADO_A_LADO) {
    throw new Error(
      `ComparacaoLadoALado compara de 2 a ${MAXIMO_LADO_A_LADO} pessoas; recebeu ${pessoas.length} (máximo ${MAXIMO_LADO_A_LADO})`,
    )
  }

  const vazio = vazioDoEstado(estado)
  const grupoPequeno = grupo.tamanho < GRUPO_MINIMO || (grupo.amostra !== null && grupo.amostra < AMOSTRA_MINIMA)
  // Quem não tem valor fica no fim, fora da ordem recebida; ninguém é reordenado por valor aqui.
  const ordenadas = [...pessoas.filter((p) => p.valor !== null), ...pessoas.filter((p) => p.valor === null)]

  return (
    <Superficie como="section" aria-label={`Comparação: ${indicador.nome}`} data-codigo={indicador.codigo} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-titulo font-semibold">{indicador.nome}</h3>
          <p className="text-legenda text-suave">
            {grupo.nome} · grupo de <span className="numero">{inteiro(grupo.tamanho)}</span>
            {grupo.amostra !== null && (
              <>
                {' '}· amostra de <span className="numero">{inteiro(grupo.amostra)}</span>
              </>
            )}{' '}
            · {LEITURA[indicador.sentido]}
          </p>
        </div>
        <Pilula tom="neutro" icone="cadeado">
          {VISAO_INDIVIDUAL}
        </Pilula>
      </div>

      {vazio !== null ? (
        <EstadoVazio tipo={vazio} tamanho="secao" />
      ) : (
        <>
          {grupoPequeno && (
            <p data-grupo-pequeno className="flex items-center gap-2 text-corpo text-cinza-texto">
              <Icone nome="info" tamanho={16} />
              {GRUPO_PEQUENO}
            </p>
          )}
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ordenadas.map((pessoa) => (
              <li key={pessoa.id} data-pessoa={pessoa.id} className="flex flex-col gap-1 rounded-controle border border-borda bg-relevo p-4">
                <p title={pessoa.nome} className="truncate text-corpo font-medium">{pessoa.nome}</p>
                {pessoa.valor === null ? (
                  <p className="text-titulo font-semibold text-cinza-texto">{SEM_DADO}</p>
                ) : (
                  <>
                    <p data-valor className="numero text-numero font-semibold">
                      {formatar(pessoa.valor, formato)}
                    </p>
                    {!grupoPequeno && pessoa.posicao !== null ? (
                      <p data-posicao className="text-legenda text-suave">
                        <span className="numero font-semibold text-texto">{inteiro(pessoa.posicao)}º</span> de{' '}
                        <span className="numero">{inteiro(grupo.tamanho)}</span>
                      </p>
                    ) : (
                      !grupoPequeno && pessoa.faixa && <p data-faixa className="text-legenda text-suave">{pessoa.faixa}</p>
                    )}
                    {pessoa.nota && <p className="text-legenda text-cinza-texto">{pessoa.nota}</p>}
                  </>
                )}
              </li>
            ))}
          </ul>
          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-legenda text-suave">
            <div className="flex items-baseline gap-2">
              <dt>Média do grupo</dt>
              <dd className="numero text-corpo font-semibold text-texto">{formatar(media, formato)}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt>Melhor do grupo</dt>
              <dd className="numero text-corpo font-semibold text-texto">{formatar(melhor, formato)}</dd>
            </div>
          </dl>
        </>
      )}
      <SeloOrigem {...origem} className="border-t border-borda pt-3" />
    </Superficie>
  )
}
