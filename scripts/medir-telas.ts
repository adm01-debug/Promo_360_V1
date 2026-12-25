/// <reference lib="dom" />
// Mede as telas num navegador de verdade e falha quando um limite do padrão é passado
// (docs/auditoria-design/PADRAO-ALVO.md, seção 9). Só mede: não grava imagem nem envia dado.
// Fora do `verificar` porque precisa de navegador; o Playwright vem da máquina, como em capturar-telas.ts:
//   npm run telas:medir        (ou PLAYWRIGHT_DIR=/caminho/para/node_modules/playwright npm run telas:medir)
import { existsSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { PAINEIS } from '../src/paineis/fichas'

interface Pagina {
  goto(url: string): Promise<unknown>
  waitForSelector(seletor: string, opcoes?: object): Promise<unknown>
  waitForTimeout(ms: number): Promise<void>
  click(seletor: string): Promise<void>
  evaluate<T>(funcao: (() => T) | string): Promise<T>
  close(): Promise<void>
}
interface Navegador {
  newContext(opcoes: object): Promise<{ newPage(): Promise<Pagina>; close(): Promise<void> }>
  close(): Promise<void>
}

const JANELAS = [
  [375, 812],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
] as const

function acharPlaywright(): string {
  if (process.env.PLAYWRIGHT_DIR) return process.env.PLAYWRIGHT_DIR
  const cache = join(homedir(), '.npm/_npx')
  const achado = (existsSync(cache) ? readdirSync(cache) : [])
    .map((pasta) => join(cache, pasta, 'node_modules/playwright'))
    .filter((caminho) => existsSync(join(caminho, 'package.json')))
    .sort()
    .at(-1)
  if (!achado) throw new Error('Playwright não encontrado. Rode `npx playwright --version` uma vez ou indique PLAYWRIGHT_DIR.')
  return achado
}

/** Roda dentro da página: só devolve medidas. */
function medir() {
  const caixa = (e: Element) => e.getBoundingClientRect()
  const visivel = (e: Element) => caixa(e).width > 1 && caixa(e).height > 1
  const cartoes = Array.from(document.querySelectorAll('[data-cartao-numero]')).slice(0, 5)
  const cortados = Array.from(document.querySelectorAll<HTMLElement>('body *')).filter((e) => {
    if (!visivel(e) || e.closest('.sr-only, [title], select, svg') || !e.textContent?.trim()) return false
    const estilo = getComputedStyle(e)
    const corta = estilo.textOverflow === 'ellipsis' || estilo.webkitLineClamp !== 'none'
    return corta && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)
  })
  return {
    sobraLateral: document.documentElement.scrollWidth - innerWidth,
    cartoes: cartoes.length,
    inteiros: cartoes.filter((e) => caixa(e).bottom <= innerHeight).length,
    segundaFileira: cartoes[2] ? Math.round(caixa(cartoes[2]).top) : null,
    valores: cartoes.flatMap((e) => Array.from(e.querySelectorAll('[data-valor]'))).map((e) => Math.round(caixa(e).bottom)),
    cortadosSemDica: cortados.map((e) => (e.textContent ?? '').trim().slice(0, 40)),
    alturasDoTopo: [
      ...new Set(Array.from(document.querySelectorAll('header.topo button, header.topo select, header.topo form')).filter(visivel).map((e) => Math.round(caixa(e).height))),
    ],
    menuRola: Array.from(document.querySelectorAll('nav[aria-label="Painéis"]')).some((e) => e.scrollHeight > e.clientHeight + 1),
  }
}
type Medidas = ReturnType<typeof medir>

function falhasDe(m: Medidas, largura: number, altura: number, exemplo: boolean): string[] {
  const falhas: string[] = []
  if (m.sobraLateral > 0) falhas.push(`rolagem lateral de ${m.sobraLateral} px`)
  if (largura < 768) return falhas
  if (m.cortadosSemDica.length > 0) falhas.push(`texto cortado sem dica: ${m.cortadosSemDica.slice(0, 3).join(' | ')}`)
  if (m.alturasDoTopo.some((h) => h !== 40)) falhas.push(`controles do topo com ${m.alturasDoTopo.join('/')} px`)
  if (m.cartoes === 0) return falhas
  // No modo de exemplo a faixa do pé ocupa parte da altura; o limite é do estado real.
  if (m.menuRola && !exemplo) falhas.push('o menu rola')
  if (exemplo) {
    if (m.valores.length < 5) falhas.push(`só ${m.valores.length} valores na tela`)
    if (altura === 768 && Math.max(...m.valores) > 724) falhas.push(`valor abaixo da dobra (${Math.max(...m.valores)} px)`)
  } else {
    if (altura === 768 && (m.segundaFileira ?? 0) > 470) falhas.push(`segunda fileira em ${m.segundaFileira} px`)
    if (altura >= 900 && m.inteiros < 5) falhas.push(`só ${m.inteiros} de 5 cartões inteiros na dobra`)
  }
  return falhas
}

async function principal(): Promise<void> {
  const { chromium } = createRequire(import.meta.url)(acharPlaywright()) as { chromium: { launch(): Promise<Navegador> } }
  const servidor = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), server: { port: 0 }, logLevel: 'error' })
  await servidor.listen()
  const base = servidor.resolvedUrls?.local[0]
  if (!base) throw new Error('o servidor de desenvolvimento não abriu')
  const navegador = await chromium.launch()
  let ruins = 0
  try {
    const rotas = [
      ...PAINEIS.flatMap((p) => [
        { nome: p.slug, url: `dev/casca/painel/${p.slug}`, espera: '[data-cartao-numero]', exemplo: false },
        { nome: `${p.slug} (exemplo)`, url: `dev/casca/painel/${p.slug}?como-master`, espera: '[data-cartao-numero]', exemplo: true },
      ]),
      { nome: 'entrar', url: 'entrar', espera: 'h1', exemplo: false },
    ]
    for (const [largura, altura] of JANELAS) {
      const contexto = await navegador.newContext({ viewport: { width: largura, height: altura } })
      for (const rota of rotas) {
        const pagina = await contexto.newPage()
        await pagina.goto(base + rota.url)
        await pagina.waitForSelector(rota.espera, { timeout: 20_000 })
        if (rota.exemplo) {
          await pagina.click('[data-chave-de-exemplo]')
          await pagina.waitForSelector('[data-valor]', { timeout: 20_000 })
        }
        await pagina.waitForTimeout(300)
        // O tsx embrulha as funções com `__name`, que não existe dentro da página.
        await pagina.evaluate('globalThis.__name = (f) => f')
        const falhas = falhasDe(await pagina.evaluate(medir), largura, altura, rota.exemplo)
        if (falhas.length > 0) ruins += 1
        console.log(`${largura}×${altura} ${rota.nome}: ${falhas.length === 0 ? 'ok' : falhas.join('; ')}`)
        await pagina.close()
      }
      await contexto.close()
    }
    console.log(`\n${JANELAS.length * rotas.length} telas medidas; ${ruins} fora do padrão`)
  } finally {
    await navegador.close()
    await servidor.close()
  }
  if (ruins > 0) process.exitCode = 1
}

await principal()
