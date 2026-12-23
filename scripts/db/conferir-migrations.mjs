#!/usr/bin/env node
// Confere, sem banco e sem rede, o que toda migration tem de ter (docs/banco/CONVENCOES.md):
//   nome AAAAMMDDHHMMSS_nome.sql · cabeçalho com etapa e lote · irmão .verify.sql que só lê ·
//   reversão em supabase/rollback/ · linha em REGISTRO.json com o mesmo md5.
// Migration já aplicada em produção (campo `aplicada_em_producao` preenchido) nunca muda: correção
// é migration nova.
// Uso: node scripts/db/conferir-migrations.mjs            confere
//      node scripts/db/conferir-migrations.mjs --registrar  grava no registro as novas e as ainda não aplicadas
//      --pasta <migrations> --reversoes <rollback>        outras pastas (usado pelo teste)
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = fileURLToPath(new URL('../..', import.meta.url))
const argumentos = process.argv.slice(2)
const opcao = (nome, padrao) => {
  const i = argumentos.indexOf(nome)
  return resolve(RAIZ, i >= 0 ? (argumentos[i + 1] ?? '') : padrao)
}
const PASTA = opcao('--pasta', 'supabase/migrations')
const REVERSOES = opcao('--reversoes', 'supabase/rollback')
const REGISTRO = join(PASTA, 'REGISTRO.json')
const registrar = argumentos.includes('--registrar')

const NOME = /^\d{14}_[a-z0-9]+(_[a-z0-9]+)*\.sql$/
const CABECALHO = /^-- Etapa (\d{3}) · lote (F\d+-\d+) · /
const ESCRITA = /^\s*(insert|update|delete|drop|alter|create|truncate|grant|revoke|comment|do|call)\b/im

const md5 = (caminho) => createHash('md5').update(readFileSync(caminho)).digest('hex')
const semComentario = (sql) => sql.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--[^\n]*/g, ' ')

const problemas = []
const problema = (arquivo, texto) => problemas.push(`- ${arquivo}: ${texto}`)

const todos = readdirSync(PASTA).sort()
const migrations = todos.filter((n) => n.endsWith('.sql') && !n.endsWith('.verify.sql'))
const irmaos = todos.filter((n) => n.endsWith('.verify.sql'))

let registro = []
if (existsSync(REGISTRO)) {
  try {
    registro = JSON.parse(readFileSync(REGISTRO, 'utf8')).migrations ?? []
  } catch (erro) {
    problema('REGISTRO.json', `não é JSON válido (${erro.message})`)
  }
} else if (!registrar) {
  problema('REGISTRO.json', 'não existe; rode com --registrar')
}
const noRegistro = new Map(registro.map((linha) => [linha.nome, linha]))

const novoRegistro = []
for (const nome of migrations) {
  const caminho = join(PASTA, nome)
  const base = nome.replace(/\.sql$/, '')
  if (!NOME.test(nome)) problema(nome, 'nome fora do padrão AAAAMMDDHHMMSS_nome.sql')

  const cabecalho = CABECALHO.exec(readFileSync(caminho, 'utf8').split('\n')[0] ?? '')
  if (!cabecalho) problema(nome, 'primeira linha sem "-- Etapa NNN · lote FN-N · o que faz"')

  const irmao = join(PASTA, `${base}.verify.sql`)
  if (!existsSync(irmao)) {
    problema(nome, `sem o irmão ${base}.verify.sql`)
  } else {
    const texto = semComentario(readFileSync(irmao, 'utf8'))
    if (ESCRITA.test(texto)) problema(`${base}.verify.sql`, 'o irmão de verificação só lê (achado comando de escrita)')
    if (!/FALHOU: /.test(texto) || !/'ok: /.test(texto)) {
      problema(`${base}.verify.sql`, 'cada linha devolve "ok: …" ou "FALHOU: motivo"')
    }
  }
  if (!existsSync(join(REVERSOES, `${base}.down.sql`))) problema(nome, `sem a reversão ${base}.down.sql`)

  const atual = md5(caminho)
  const linha = noRegistro.get(nome)
  if (registrar) {
    if (linha?.aplicada_em_producao && linha.md5 !== atual) {
      problema(nome, 'já aplicada em produção e o arquivo mudou; a correção é uma migration nova')
      novoRegistro.push(linha)
    } else {
      novoRegistro.push({
        nome,
        md5: atual,
        lote: cabecalho?.[2] ?? null,
        etapa: cabecalho?.[1] ?? null,
        aplicada_em_producao: linha?.aplicada_em_producao ?? null,
      })
    }
  } else if (!linha) {
    problema(nome, 'fora do REGISTRO.json; rode com --registrar')
  } else {
    if (linha.md5 !== atual) {
      problema(
        nome,
        linha.aplicada_em_producao
          ? 'já aplicada em produção e o arquivo mudou; a correção é uma migration nova'
          : 'md5 diferente do REGISTRO.json; rode com --registrar',
      )
    }
    if (cabecalho && (linha.lote !== cabecalho[2] || linha.etapa !== cabecalho[1])) {
      problema(nome, 'lote ou etapa do cabeçalho diferente do REGISTRO.json')
    }
  }
}

for (const irmao of irmaos) {
  if (!migrations.includes(irmao.replace(/\.verify\.sql$/, '.sql'))) problema(irmao, 'irmão de verificação sem migration')
}
if (existsSync(REVERSOES)) {
  for (const volta of readdirSync(REVERSOES).filter((n) => n.endsWith('.down.sql'))) {
    if (!migrations.includes(volta.replace(/\.down\.sql$/, '.sql'))) problema(volta, 'reversão sem migration')
  }
}
for (const linha of registro) {
  if (!migrations.includes(linha.nome)) problema(linha.nome, 'está no REGISTRO.json e o arquivo não existe')
}

if (registrar && problemas.length === 0) {
  writeFileSync(REGISTRO, `${JSON.stringify({ migrations: novoRegistro }, null, 2)}\n`)
  console.log(`registro gravado: ${novoRegistro.length} migrations`)
}
for (const linha of problemas) console.error(linha)
console.log(`conferência das migrations: ${migrations.length} migrations, ${problemas.length} problemas`)
process.exit(problemas.length > 0 ? 1 : 0)
