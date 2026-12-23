// Confere as migrations de supabase/migrations/ em duas passadas:
//   1. estática: nome do arquivo, RLS + GRANT + policy por tabela, search_path das funções
//      SECURITY DEFINER e nenhum objeto no esquema public; irmão de verificação, reversão e
//      registro (scripts/db/conferir-migrations.mjs); matriz de acesso em dia;
//   2. de verdade: no banco descartável, aplica do zero, reverte, reaplica, roda os testes de banco
//      e confere os tipos gerados da tela.
// Os irmãos `*.verify.sql` não são migrations: só leem, e rodam depois de aplicar.
// Uso: npm run verificar:migrations [-- --pasta <pasta>] [-- --so-estatico]
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const NOME_VALIDO = /^\d{14}_[a-z0-9]+(_[a-z0-9]+)*\.sql$/

const OBJETOS_COM_ESQUEMA = 'table|view|materialized\\s+view|function|procedure|type|sequence|domain'

/** Tira comentários e troca o corpo entre cifrões por um marcador, para o `;` do corpo não cortar o comando. */
export function limparSql(sql: string): string {
  return sql
    .replace(/(\$[A-Za-z_]*\$)[\s\S]*?\1/g, "'corpo'")
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ')
}

const semAspas = (nome: string) => nome.replace(/"/g, '').toLowerCase()
const paraRegex = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Devolve os problemas de uma migration; lista vazia = em ordem. */
export function conferirMigration(nomeDoArquivo: string, sql: string): string[] {
  const problemas: string[] = []
  if (!NOME_VALIDO.test(nomeDoArquivo)) {
    problemas.push('nome fora do padrão AAAAMMDDHHMMSS_slug.sql (14 dígitos, minúsculas, números e "_")')
  }

  const limpo = limparSql(sql)
  const comandos = limpo
    .split(';')
    .map((c) => c.replace(/\s+/g, ' ').trim())
    .filter((c) => c !== '')

  const criacao = new RegExp(
    `^create\\s+(?:or\\s+replace\\s+)?(?:temp(?:orary)?\\s+|unlogged\\s+)?(${OBJETOS_COM_ESQUEMA})\\s+(?:if\\s+not\\s+exists\\s+)?([\\w".]+)`,
    'i',
  )

  const tabelas: string[] = []
  for (const comando of comandos) {
    const achado = criacao.exec(comando)
    if (achado) {
      const tipo = (achado[1] ?? '').toLowerCase().replace(/\s+/g, ' ')
      const nome = semAspas(achado[2] ?? '')
      if (!nome.includes('.')) {
        problemas.push(`${tipo} "${nome}" sem esquema: cairia em public; escreva esquema.nome`)
      } else if (nome.startsWith('public.')) {
        problemas.push(`${tipo} "${nome}" no esquema public: use um esquema da espinha`)
      }
      if (tipo === 'table') tabelas.push(nome)
    }
    if (/\bsecurity\s+definer\b/i.test(comando) && !/\bset\s+search_path\s*(=|to)\s*''/i.test(comando)) {
      const alvo = achado ? semAspas(achado[2] ?? '') : comando.slice(0, 60)
      problemas.push(`"${alvo}" é SECURITY DEFINER sem \`set search_path = ''\``)
    }
  }

  const texto = comandos.join(' ; ')
  for (const tabela of tabelas) {
    const t = paraRegex(tabela)
    if (!new RegExp(`alter\\s+table\\s+(?:only\\s+)?${t}\\s+enable\\s+row\\s+level\\s+security`, 'i').test(texto)) {
      problemas.push(`tabela "${tabela}" sem \`enable row level security\` no mesmo arquivo`)
    }
    if (!new RegExp(`\\bgrant\\s+[^;]*\\son\\s+(?:table\\s+)?[^;]*\\b${t}\\b`, 'i').test(texto)) {
      problemas.push(`tabela "${tabela}" sem \`grant\` no mesmo arquivo`)
    }
    if (!new RegExp(`create\\s+policy\\s+[^;]*\\son\\s+${t}\\b`, 'i').test(texto)) {
      problemas.push(`tabela "${tabela}" sem \`create policy\` no mesmo arquivo`)
    }
  }
  return problemas
}

export interface ProblemaDeArquivo {
  arquivo: string
  problema: string
}

/** Passada estática sobre todos os .sql de uma pasta, em ordem de nome. */
export function conferirPasta(pasta: string): { arquivos: number; problemas: ProblemaDeArquivo[] } {
  const arquivos = readdirSync(pasta)
    .filter((nome) => nome.endsWith('.sql') && !nome.endsWith('.verify.sql'))
    .sort()
  const problemas: ProblemaDeArquivo[] = []
  for (const arquivo of arquivos) {
    for (const problema of conferirMigration(arquivo, readFileSync(join(pasta, arquivo), 'utf8'))) {
      problemas.push({ arquivo, problema })
    }
  }
  return { arquivos: arquivos.length, problemas }
}

const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const BANCO = join(RAIZ, 'scripts/db/subir.sh')

function banco(comando: string, pasta: string, ...opcoes: string[]): boolean {
  const feito = spawnSync(BANCO, [comando, ...opcoes], {
    stdio: 'inherit',
    env: { ...process.env, PROMO360_MIGRATIONS: pasta },
  })
  if (feito.error) console.error(`erro: não foi possível rodar ${BANCO}: ${feito.error.message}`)
  return feito.status === 0
}

function rodar(comando: string, argumentos: string[]): boolean {
  const feito = spawnSync(comando, argumentos, { cwd: RAIZ, stdio: 'inherit' })
  if (feito.error) console.error(`erro: não foi possível rodar ${comando}: ${feito.error.message}`)
  return feito.status === 0
}

function principal(): void {
  const argumentos = process.argv.slice(2)
  const indiceDaPasta = argumentos.indexOf('--pasta')
  const pasta = resolve(RAIZ, indiceDaPasta >= 0 ? (argumentos[indiceDaPasta + 1] ?? '') : 'supabase/migrations')
  const soEstatico = argumentos.includes('--so-estatico')

  const { arquivos, problemas } = conferirPasta(pasta)
  for (const { arquivo, problema } of problemas) console.error(`- ${arquivo}: ${problema}`)
  console.log(`conferência estática: ${arquivos} migrations, ${problemas.length} problemas`)
  if (problemas.length > 0) process.exit(1)

  // Irmão de verificação, reversão, registro e matriz de acesso: só para as migrations de verdade.
  const pastaOficial = pasta === resolve(RAIZ, 'supabase/migrations')
  if (pastaOficial) {
    const emOrdem =
      rodar('node', ['scripts/db/conferir-migrations.mjs']) && rodar('node', ['scripts/db/matriz.mjs', '--conferir'])
    if (!emOrdem) process.exit(1)
  }
  if (soEstatico) return

  // O banco descartável nasce do zero a cada conferência: o que sobrou de outra rodada sai antes.
  let aprovado = banco('derrubar', pasta) && banco('subir', pasta)
  if (aprovado) aprovado = banco('aplicar', pasta, ...(pastaOficial ? ['--ida-volta'] : [])) && banco('testar', pasta)
  if (aprovado && pastaOficial) aprovado = rodar(join(RAIZ, 'scripts/db/tipos.sh'), ['--conferir'])
  const removido = banco('derrubar', pasta)
  if (!aprovado || !removido) {
    console.error('erro: as migrations não passaram no banco descartável')
    process.exit(1)
  }
  console.log('ok: migrations aplicadas do zero e testes de banco aprovados')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal()
