// Gera a migration de carga das fichas dos 13 painéis (config.ficha_painel) a partir de
// docs/paineis/fichas/NN.json: a migration, o irmão de verificação e a reversão.
// A fonte é o repositório: a carga grava a ficha inteira e o md5 do arquivo de origem. O SQL fica
// só no repositório privado; o pacote da tela não o leva (scripts/conferir-pacote.ts confere).
// Uso: npm run fichas:carga                      regrava a carga mais recente
//      npm run fichas:conferir                   falha se a carga estiver defasada em relação às fichas
//      npm run fichas:carga -- --nova <AAAAMMDDHHMMSS> --lote <FN-N> --etapa <NNN>
//                                                cria uma carga nova (quando a anterior já foi aplicada
//                                                em produção e uma ficha mudou)
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { validarFicha } from '../src/paineis/fichas'

export const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const SLUG = 'carga_fichas_painel'
const PRIMEIRA = { carimbo: '20261224000100', lote: 'F2-4', etapa: '010' }
const NOME_DA_CARGA = new RegExp(`^(\\d{14})_${SLUG}\\.sql$`)

export interface FichaDeOrigem {
  painel: number
  /** A ficha inteira, em uma linha, como vai para a coluna `conteudo`. */
  conteudo: string
  /** md5 dos bytes de docs/paineis/fichas/NN.json. */
  md5: string
}

export function lerFichasDeOrigem(raiz: string = RAIZ): FichaDeOrigem[] {
  const pasta = join(raiz, 'docs/paineis/fichas')
  return readdirSync(pasta)
    .filter((nome) => /^\d{2}\.json$/.test(nome))
    .sort()
    .map((nome) => {
      const bytes = readFileSync(join(pasta, nome))
      try {
        const bruta: unknown = JSON.parse(bytes.toString('utf8'))
        const ficha = validarFicha(bruta)
        if (ficha.n !== Number(nome.slice(0, 2))) throw new Error(`o campo "n" (${ficha.n}) não é o número do arquivo`)
        return { painel: ficha.n, conteudo: JSON.stringify(bruta), md5: createHash('md5').update(bytes).digest('hex') }
      } catch (falha) {
        throw new Error(`ficha ${nome}: ${falha instanceof Error ? falha.message : String(falha)}`, { cause: falha })
      }
    })
}

const dois = (n: number) => String(n).padStart(2, '0')

/** Texto entre cifrões: o marcador não pode aparecer dentro da ficha. */
function entreCifroes(ficha: FichaDeOrigem): string {
  const marcador = `$ficha_${dois(ficha.painel)}$`
  if (ficha.conteudo.includes(marcador)) throw new Error(`a ficha ${dois(ficha.painel)} contém o marcador ${marcador}`)
  return `${marcador}${ficha.conteudo}${marcador}`
}

export interface Carga {
  base: string
  lote: string
  etapa: string
}

/** Os três arquivos da carga, pelo caminho relativo à raiz do repositório. */
export function arquivosDaCarga(fichas: FichaDeOrigem[], carga: Carga): Record<string, string> {
  const { base, lote, etapa } = carga
  const total = fichas.length
  const pares = fichas.map((f) => `(${f.painel}, '${f.md5}')`).join(', ')

  const migration = `-- Etapa ${etapa} · lote ${lote} · carga das ${total} fichas de painel em config.ficha_painel, a partir de docs/paineis/fichas/NN.json.
-- GERADO por \`npm run fichas:carga\` (scripts/gerar-carga-fichas.ts). Não edite à mão: mudou uma ficha,
-- gere de novo (\`npm run fichas:conferir\` reprova a diferença).
-- A fonte da ficha é o repositório e ninguém a edita no banco; por isso a carga atualiza a linha
-- quando o arquivo de origem mudou (md5 diferente) e não toca em linha igual.
-- Verificação: ${base}.verify.sql · Reversão: supabase/rollback/${base}.down.sql

select set_config('p360.motivo', 'carga das fichas de painel (etapa ${etapa})', false);

insert into config.ficha_painel (painel, conteudo, md5_origem) values
${fichas.map((f) => `  (${f.painel}, ${entreCifroes(f)}::jsonb, '${f.md5}')`).join(',\n')}
on conflict (painel) do update
  set conteudo = excluded.conteudo, md5_origem = excluded.md5_origem
  where config.ficha_painel.md5_origem is distinct from excluded.md5_origem;

select set_config('p360.motivo', '', false);
`

  const verificacao = `-- Verifica ${base}.sql. Só lê. Cada linha devolve \`ok: …\` ou \`FALHOU: motivo\`.
-- GERADO por \`npm run fichas:carga\`.
select case when count(*) = ${total} then 'ok: ${total} fichas de painel carregadas'
            else 'FALHOU: esperadas ${total} fichas em config.ficha_painel, achadas ' || count(*) end
from config.ficha_painel;

select case when count(*) = 0 then 'ok: cada ficha tem o md5 do arquivo de origem desta carga'
            else 'FALHOU: ficha ausente ou com md5 diferente do arquivo de origem: painel ' || string_agg(e.painel::text, ', ' order by e.painel) end
from (values ${pares}) as e (painel, md5)
left join config.ficha_painel f on f.painel = e.painel and f.md5_origem = e.md5
where f.painel is null;

select case when count(*) = 0 then 'ok: toda ficha traz pergunta, números de entrada e famílias'
            else 'FALHOU: ficha sem pergunta, entrada ou famílias: painel ' || string_agg(painel::text, ', ' order by painel) end
from config.ficha_painel
where coalesce(conteudo ->> 'pergunta', '') = ''
   or jsonb_typeof(conteudo -> 'entrada') is distinct from 'array'
   or jsonb_typeof(conteudo -> 'familias') is distinct from 'array';
`

  const reversao = `-- Desfaz ${base}.sql. GERADO por \`npm run fichas:carga\`.
-- Tira as fichas da tabela: até a carga ser reaplicada, api.painel(n) responde "ficha ainda não
-- carregada" e a tela mostra erro ao abrir um painel. Nada se perde: a fonte é docs/paineis/fichas/.
-- Para voltar ao texto de uma carga anterior, reaplique a carga anterior depois desta reversão.
select set_config('p360.motivo', 'reversão da carga das fichas de painel (etapa ${etapa})', false);
delete from config.ficha_painel;
select set_config('p360.motivo', '', false);
`

  return {
    [`supabase/migrations/${base}.sql`]: migration,
    [`supabase/migrations/${base}.verify.sql`]: verificacao,
    [`supabase/rollback/${base}.down.sql`]: reversao,
  }
}

/**
 * Irmão de verificação de uma carga que foi substituída por outra mais nova: o md5 de cada ficha
 * passa a ser conferido só pela carga mais recente (o irmão roda depois de todas as migrations).
 */
export function verificacaoDeCargaSubstituida(base: string, substituta: string, total: number): string {
  return `-- Verifica ${base}.sql. Só lê. Cada linha devolve \`ok: …\` ou \`FALHOU: motivo\`.
-- GERADO por \`npm run fichas:carga\`. Carga substituída por ${substituta}.sql, que confere o md5 de cada ficha.
select case when count(*) = ${total} then 'ok: ${total} fichas de painel carregadas'
            else 'FALHOU: esperadas ${total} fichas em config.ficha_painel, achadas ' || count(*) end
from config.ficha_painel;
`
}

interface LinhaDoRegistro {
  nome: string
  lote: string | null
  etapa: string | null
  aplicada_em_producao: string | null
}

function lerRegistro(raiz: string): LinhaDoRegistro[] {
  const caminho = join(raiz, 'supabase/migrations/REGISTRO.json')
  if (!existsSync(caminho)) return []
  return (JSON.parse(readFileSync(caminho, 'utf8')) as { migrations?: LinhaDoRegistro[] }).migrations ?? []
}

/** A carga mais recente que existe no repositório; sem nenhuma, a primeira. */
export function cargaVigente(raiz: string = RAIZ): Carga & { aplicadaEmProducao: boolean } {
  const cargas = readdirSync(join(raiz, 'supabase/migrations'))
    .filter((nome) => NOME_DA_CARGA.test(nome))
    .sort()
  const ultima = cargas[cargas.length - 1]
  if (!ultima) return { base: `${PRIMEIRA.carimbo}_${SLUG}`, lote: PRIMEIRA.lote, etapa: PRIMEIRA.etapa, aplicadaEmProducao: false }
  const cabecalho = /^-- Etapa (\d{3}) · lote (F\d+-\d+) · /.exec(
    readFileSync(join(raiz, 'supabase/migrations', ultima), 'utf8').split('\n')[0] ?? '',
  )
  const linha = lerRegistro(raiz).find((l) => l.nome === ultima)
  return {
    base: ultima.replace(/\.sql$/, ''),
    lote: cabecalho?.[2] ?? linha?.lote ?? PRIMEIRA.lote,
    etapa: cabecalho?.[1] ?? linha?.etapa ?? PRIMEIRA.etapa,
    aplicadaEmProducao: Boolean(linha?.aplicada_em_producao),
  }
}

function diferentes(arquivos: Record<string, string>, raiz: string): string[] {
  return Object.entries(arquivos)
    .filter(([caminho, conteudo]) => {
      const noDisco = join(raiz, caminho)
      return !existsSync(noDisco) || readFileSync(noDisco, 'utf8') !== conteudo
    })
    .map(([caminho]) => caminho)
}

function opcao(nome: string): string | undefined {
  const i = process.argv.indexOf(nome)
  return i >= 0 ? process.argv[i + 1] : undefined
}

function falhar(texto: string): never {
  console.error(`erro: ${texto}`)
  process.exit(1)
}

function principal(): void {
  const conferir = process.argv.includes('--conferir')
  const fichas = lerFichasDeOrigem()
  const vigente = cargaVigente()

  if (process.argv.includes('--nova')) {
    const carimbo = opcao('--nova') ?? ''
    const lote = opcao('--lote') ?? ''
    const etapa = opcao('--etapa') ?? ''
    if (!/^\d{14}$/.test(carimbo) || !/^F\d+-\d+$/.test(lote) || !/^\d{3}$/.test(etapa)) {
      falhar('uso: npm run fichas:carga -- --nova <AAAAMMDDHHMMSS> --lote <FN-N> --etapa <NNN>')
    }
    const base = `${carimbo}_${SLUG}`
    if (base <= vigente.base) falhar(`a carga nova precisa de carimbo maior que o da última (${vigente.base})`)
    for (const [caminho, conteudo] of Object.entries(arquivosDaCarga(fichas, { base, lote, etapa }))) {
      writeFileSync(join(RAIZ, caminho), conteudo)
    }
    if (existsSync(join(RAIZ, `supabase/migrations/${vigente.base}.sql`))) {
      writeFileSync(
        join(RAIZ, `supabase/migrations/${vigente.base}.verify.sql`),
        verificacaoDeCargaSubstituida(vigente.base, base, fichas.length),
      )
    }
    console.log(`carga nova gravada: supabase/migrations/${base}.sql (${fichas.length} fichas). Rode: npm run db:registrar`)
    return
  }

  const arquivos = arquivosDaCarga(fichas, vigente)
  const defasados = diferentes(arquivos, RAIZ)
  if (conferir) {
    for (const caminho of defasados) console.error(`- ${caminho}: difere do que as fichas geram`)
    if (defasados.length > 0) {
      falhar(
        vigente.aplicadaEmProducao
          ? 'a carga das fichas está defasada e já foi aplicada em produção: crie uma carga nova com `npm run fichas:carga -- --nova <AAAAMMDDHHMMSS> --lote <FN-N> --etapa <NNN>`'
          : 'a carga das fichas está defasada: rode `npm run fichas:carga` e `npm run db:registrar`, e inclua os arquivos na PR',
      )
    }
    console.log(`${fichas.length} fichas; a carga ${vigente.base}.sql confere com docs/paineis/fichas/`)
    return
  }
  if (defasados.length > 0 && vigente.aplicadaEmProducao) {
    falhar(
      `${vigente.base}.sql já foi aplicada em produção e não muda. Crie uma carga nova: npm run fichas:carga -- --nova <AAAAMMDDHHMMSS> --lote <FN-N> --etapa <NNN>`,
    )
  }
  for (const [caminho, conteudo] of Object.entries(arquivos)) writeFileSync(join(RAIZ, caminho), conteudo)
  console.log(
    `${fichas.length} fichas; carga gravada em supabase/migrations/${vigente.base}.sql` +
      (defasados.length > 0 ? '. Rode: npm run db:registrar' : ' (sem mudança)'),
  )
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal()
