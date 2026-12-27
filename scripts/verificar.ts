// Comando único de verificação (não há CI): roda os passos em ordem, para no primeiro erro e
// imprime a tabela passo × resultado × duração. A saída vai colada na PR.
// Ferramenta ausente é erro, com a instrução de instalação; nunca "pulado".
// Uso: npm run verificar
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

interface Passo {
  nome: string
  comando: string
  argumentos: string[]
  /** Ferramenta de fora do projeto que o passo exige, e como instalar. */
  exige?: { ferramenta: string; teste: string[]; instalar: string }
  /** Variáveis que o passo precisa ter no ambiente, além das que já estão. */
  ambiente?: Record<string, string>
}

/**
 * As `VITE_*` de `.env.example` (só a URL e a chave pública, as duas públicas por contrato).
 * Sem elas, `src/dados/cliente.ts` não chama `createClient`, o Rollup corta o supabase-js inteiro e
 * o `build` gera um pacote que não é o de produção — o `conferir-pacote` passaria a olhar outro.
 */
function ambienteDoExemplo(): Record<string, string> {
  const pares: Record<string, string> = {}
  for (const linha of readFileSync(new URL('../.env.example', import.meta.url), 'utf8').split('\n')) {
    const corte = linha.indexOf('=')
    if (linha.startsWith('VITE_') && corte > 0) pares[linha.slice(0, corte)] = linha.slice(corte + 1).trim()
  }
  if (Object.keys(pares).length === 0) throw new Error('.env.example não tem nenhuma VITE_*')
  return pares
}

const PASSOS: Passo[] = [
  { nome: 'typecheck', comando: 'npm', argumentos: ['run', '--silent', 'typecheck'] },
  { nome: 'lint', comando: 'npm', argumentos: ['run', '--silent', 'lint'] },
  { nome: 'test', comando: 'npm', argumentos: ['run', '--silent', 'test'] },
  { nome: 'conferir-contraste', comando: 'npx', argumentos: ['tsx', 'scripts/conferir-contraste.ts'] },
  { nome: 'design:conferir', comando: 'npm', argumentos: ['run', '--silent', 'design:conferir'] },
  { nome: 'build', comando: 'npm', argumentos: ['run', '--silent', 'build'], ambiente: ambienteDoExemplo() },
  { nome: 'conferir-pacote', comando: 'npx', argumentos: ['tsx', 'scripts/conferir-pacote.ts'] },
  {
    nome: 'gitleaks',
    comando: 'gitleaks',
    argumentos: ['detect', '--config', '.gitleaks.toml', '--redact', '--no-banner'],
    exige: {
      ferramenta: 'gitleaks',
      teste: ['version'],
      instalar:
        'baixe o binário em https://github.com/gitleaks/gitleaks/releases e ponha no PATH (por exemplo em ~/.local/bin)',
    },
  },
  {
    nome: 'verificar:migrations',
    comando: 'npm',
    argumentos: ['run', '--silent', 'verificar:migrations'],
    exige: {
      ferramenta: 'docker',
      teste: ['--version'],
      instalar: 'instale o Docker Engine (https://docs.docker.com/engine/install/) e inicie o serviço',
    },
  },
  { nome: 'fichas', comando: 'npx', argumentos: ['vitest', 'run', 'src/paineis/fichas.test.ts'] },
  { nome: 'catalogo:conferir', comando: 'npm', argumentos: ['run', '--silent', 'catalogo:conferir'] },
  { nome: 'fichas:conferir', comando: 'npm', argumentos: ['run', '--silent', 'fichas:conferir'] },
  { nome: 'conferir-progresso', comando: 'npx', argumentos: ['tsx', 'scripts/conferir-progresso.ts'] },
]

type Resultado = 'ok' | 'ERRO' | 'não rodou'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))

function ferramentaAusente(passo: Passo): boolean {
  if (!passo.exige) return false
  const teste = spawnSync(passo.exige.ferramenta, passo.exige.teste, { cwd: RAIZ, stdio: 'ignore' })
  return teste.error !== undefined
}

function rodar(passo: Passo): boolean {
  if (ferramentaAusente(passo) && passo.exige) {
    console.error(`erro: ferramenta "${passo.exige.ferramenta}" não encontrada. Para instalar: ${passo.exige.instalar}.`)
    return false
  }
  const feito = spawnSync(passo.comando, passo.argumentos, {
    cwd: RAIZ,
    stdio: 'inherit',
    env: passo.ambiente ? { ...process.env, ...passo.ambiente } : process.env,
  })
  if (feito.error) console.error(`erro: não foi possível rodar "${passo.comando}": ${feito.error.message}`)
  return feito.status === 0
}

const linhas: { nome: string; resultado: Resultado; duracao: string }[] = []
let falhou = false

for (const passo of PASSOS) {
  if (falhou) {
    linhas.push({ nome: passo.nome, resultado: 'não rodou', duracao: '—' })
    continue
  }
  console.log(`\n▶ ${passo.nome}`)
  const inicio = Date.now()
  const aprovado = rodar(passo)
  linhas.push({
    nome: passo.nome,
    resultado: aprovado ? 'ok' : 'ERRO',
    duracao: `${((Date.now() - inicio) / 1000).toFixed(1)} s`,
  })
  falhou = !aprovado
}

const largura = Math.max(...linhas.map((l) => l.nome.length), 'passo'.length)
console.log(`\n| ${'passo'.padEnd(largura)} | resultado | duração |`)
console.log(`|${'-'.repeat(largura + 2)}|-----------|---------|`)
for (const linha of linhas) {
  console.log(`| ${linha.nome.padEnd(largura)} | ${linha.resultado.padEnd(9)} | ${linha.duracao.padStart(7)} |`)
}

if (falhou) {
  console.error('\nverificar: REPROVADO (corrija o primeiro passo com ERRO e rode de novo)')
  process.exit(1)
}
console.log('\nverificar: todos os passos ok')
