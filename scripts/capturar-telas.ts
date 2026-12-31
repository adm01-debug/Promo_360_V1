/// <reference lib="dom" />
// Captura as telas locais em 1440 × 900, no claro e no escuro, e percorre o roteiro de teclado
// num navegador de verdade (Chromium). Grava em docs/design/conferencia-visual/.
//
// O Playwright NÃO é dependência do projeto (etapa 032: nada de dependência nova). O script usa o
// que já estiver na máquina:
//   PLAYWRIGHT_DIR=/caminho/para/node_modules/playwright npx tsx scripts/capturar-telas.ts
// Sem a variável, procura no cache do npx (~/.npm/_npx/*/node_modules/playwright), que existe
// depois de um `npx playwright --version`. Os navegadores ficam em ~/.cache/ms-playwright.
//
// As telas vêm do servidor de desenvolvimento, que o próprio script sobe e derruba:
//   /entrar                 — entrada (sem conta; nada é enviado)
//   /dev/casca/painel/...   — prévia da casca sem login (só existe em desenvolvimento)
//   /dev/casca/dev/componentes — catálogo interno, pela prévia (a rota direta exige perfil de desenvolvedor)
//   /dev/casca/administracao/... — administração pela prévia; o banco é respondido por um dublê de rede
//                                    aqui dentro, então nenhum pedido sai do computador.
// Nenhuma delas mostra número da empresa.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const DESTINO = join(RAIZ, 'docs/design/conferencia-visual')
const TEMAS = ['claro', 'escuro'] as const
type Tema = (typeof TEMAS)[number]

interface Pagina {
  goto(url: string, opcoes?: object): Promise<unknown>
  screenshot(opcoes: { path: string; fullPage?: boolean }): Promise<unknown>
  waitForSelector(seletor: string, opcoes?: object): Promise<unknown>
  waitForTimeout(ms: number): Promise<void>
  evaluate<T>(funcao: () => T): Promise<T>
  keyboard: { press(tecla: string): Promise<void> }
  locator(seletor: string): { first(): { focus(): Promise<void>; click(): Promise<void> }; count(): Promise<number> }
  route(padrao: string, tratador: (rota: Rota) => Promise<void> | void): Promise<void>
  url(): string
  waitForFunction(funcao: () => boolean, argumento?: unknown, opcoes?: object): Promise<unknown>
  close(): Promise<void>
}
interface Rota {
  request(): { url(): string }
  continue(): Promise<void>
  fulfill(opcoes: { status: number; contentType?: string; body: string }): Promise<void>
}
interface Contexto {
  addInitScript(funcao: (tema: string) => void, tema: string): Promise<void>
  newPage(): Promise<Pagina>
  route(padrao: string, tratador: (rota: Rota) => Promise<void> | void): Promise<void>
  close(): Promise<void>
}
interface Navegador {
  newContext(opcoes: object): Promise<Contexto>
  close(): Promise<void>
}

function acharPlaywright(): string {
  const indicado = process.env.PLAYWRIGHT_DIR
  if (indicado) return indicado
  const cache = join(homedir(), '.npm/_npx')
  const achados = existsSync(cache)
    ? readdirSync(cache)
        .map((pasta) => join(cache, pasta, 'node_modules/playwright'))
        .filter((caminho) => existsSync(join(caminho, 'package.json')))
    : []
  const ultimo = achados.sort().at(-1)
  if (!ultimo) {
    throw new Error('Playwright não encontrado. Rode `npx playwright --version` uma vez ou indique PLAYWRIGHT_DIR.')
  }
  return ultimo
}

/**
 * Dublê do banco: nenhum pedido sai do computador. As telas da administração chamam RPCs em
 * /rest/v1/rpc/<nome>; aqui as respostas são fixas, no formato que cada uma espera.
 * `api.registrar_acesso` devolve nulo; as leituras devolvem lista; o resto devolve lista vazia.
 * O Supabase só é montado quando há endereço e chave — por isso as fictícias abaixo.
 */
const DUBLE_DO_BANCO: Record<string, unknown> = {
  admin_pedidos_recuperacao: [
    {
      id: 1,
      usuario_id: '00000000-0000-0000-0000-000000000001',
      nome_exibicao: 'Ana Ribeiro',
      pedido_em: '2026-12-30T09:12:00-03:00',
      estado: 'aberto',
      atendido_por: null,
      atendido_em: null,
    },
    {
      id: 2,
      usuario_id: '00000000-0000-0000-0000-000000000002',
      nome_exibicao: 'Bruno Salles',
      pedido_em: '2026-12-29T15:40:00-03:00',
      estado: 'atendido',
      atendido_por: null,
      atendido_em: '2026-12-29T17:05:00-03:00',
    },
    {
      id: 3,
      usuario_id: '00000000-0000-0000-0000-000000000003',
      nome_exibicao: 'Carla Nunes',
      pedido_em: '2026-12-27T11:03:00-03:00',
      estado: 'recusado',
      atendido_por: null,
      atendido_em: null,
    },
  ],
  registrar_acesso: null,
}

function respostaDoDuble(url: string): unknown {
  const nome = url.split('/rpc/')[1]?.split('?')[0] ?? ''
  if (!nome) return []
  if (nome in DUBLE_DO_BANCO) return DUBLE_DO_BANCO[nome]
  return []
}

async function dublarBanco(contexto: Contexto): Promise<void> {
  await contexto.route('**/rest/v1/rpc/**', async (rota) => {
    await rota.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(respostaDoDuble(rota.request().url())) })
  })
}

/**
 * Telas capturadas na janela de 1440 × 900. `espera` é o seletor que prova que a tela montou.
 * `exemplo`: abre a prévia como o perfil master (`?como-master`), liga a chave "ver com dados de
 * exemplo" e espera os valores de demonstração chegarem. A faixa de aviso aparece em toda imagem.
 * `recolhido`: recolhe a barra lateral antes da captura.
 * `semAcesso`: prova que a guarda barrou de verdade — o endereço não pode ter virado /entrar (regra
 * 9339: teste que cai na tela de login mede o login e passa).
 */
const TELAS: { nome: string; endereco: string; espera: string; inteira?: boolean; exemplo?: boolean; recolhido?: boolean; semAcesso?: boolean }[] = [
  { nome: 'entrada', endereco: '/entrar', espera: '#raiz > *' },
  { nome: 'visao-geral', endereco: '/dev/casca/painel/visao-geral', espera: '[data-painel="1"]' },
  { nome: 'visao-geral-inteira', endereco: '/dev/casca/painel/visao-geral', espera: '[data-painel="1"]', inteira: true },
  { nome: 'gravacao', endereco: '/dev/casca/painel/gravacao', espera: '[data-painel="7"]' },
  { nome: 'sistemas', endereco: '/dev/casca/painel/sistemas', espera: '[data-painel="13"]' },
  { nome: 'gaveta-aberta', endereco: '/dev/casca/painel/gravacao?detalhe=P07.E.01', espera: '[role="dialog"]' },
  { nome: 'definir-senha', endereco: '/entrar/definir-senha', espera: '#raiz > *' },
  { nome: 'comercial', endereco: '/dev/casca/painel/comercial', espera: '[data-painel="2"]' },
  { nome: 'gravacao-inteira', endereco: '/dev/casca/painel/gravacao', espera: '[data-painel="7"]', inteira: true },
  { nome: 'exemplo-visao-geral', endereco: '/dev/casca/painel/visao-geral?como-master', espera: '[data-painel="1"]', exemplo: true },
  { nome: 'exemplo-visao-geral-inteira', endereco: '/dev/casca/painel/visao-geral?como-master', espera: '[data-painel="1"]', exemplo: true, inteira: true },
  { nome: 'exemplo-gravacao', endereco: '/dev/casca/painel/gravacao?como-master', espera: '[data-painel="7"]', exemplo: true },
  { nome: 'exemplo-gravacao-inteira', endereco: '/dev/casca/painel/gravacao?como-master', espera: '[data-painel="7"]', exemplo: true, inteira: true },
  { nome: 'catalogo', endereco: '/dev/casca/dev/componentes', espera: '[data-catalogo]' },
  { nome: 'catalogo-inteiro', endereco: '/dev/casca/dev/componentes', espera: '[data-catalogo]', inteira: true },
  // Etapa 050: o menu de um leitor e o estado de quem não tem o painel liberado (claro e escuro).
  { nome: 'menu-leitor', endereco: '/dev/casca/painel/comercial?como-leitor', espera: '[data-painel="2"]' },
  // Etapa 058: a administracao entra na previa; o banco responde pelo duble de rede.
  { nome: 'administracao-recuperacao', endereco: '/dev/casca/administracao/recuperacao?como-master', espera: '[role="region"][aria-label="Pedidos de troca do autenticador"]', inteira: true },
  { nome: 'sem-permissao', endereco: '/dev/casca/painel/comercial?sem-permissao', espera: '[data-vazio="sem-permissao"]', semAcesso: true },
  // Por último: a barra recolhida fica guardada no navegador e valeria para as telas seguintes.
  { nome: 'trilho-recolhido', endereco: '/dev/casca/painel/visao-geral', espera: '[data-painel="1"]', recolhido: true },
  { nome: 'exemplo-trilho-recolhido', endereco: '/dev/casca/painel/gravacao?como-master', espera: '[data-painel="7"]', exemplo: true, recolhido: true },
]

async function capturar(navegador: Navegador, base: string, tema: Tema, falhas: string[]): Promise<string[]> {
  const contexto = await navegador.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: tema === 'escuro' ? 'dark' : 'light',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    reducedMotion: 'reduce',
  })
  await contexto.addInitScript((escolhido) => {
    localStorage.setItem('promo360.tema', escolhido)
  }, tema)
  await dublarBanco(contexto)
  {
    // Primeira visita a uma rota faz o Vite compilar o módulo dela na hora; sem aquecer, a
    // compilação cai dentro da espera da própria tela e ela estoura por tempo.
    const aquecimento = await contexto.newPage()
    try {
      for (const endereco of ['/entrar', '/entrar/definir-senha']) {
        await aquecimento.goto(base + endereco, { waitUntil: 'networkidle' })
        await aquecimento.waitForFunction(() => Boolean(document.querySelector('#raiz')), undefined, {
          timeout: 30_000,
        })
      }
    } finally {
      await aquecimento.close()
    }
  }
  const gravadas: string[] = []
  for (const tela of TELAS) {
    const pagina = await contexto.newPage()
    await pagina.goto(base + tela.endereco, { waitUntil: 'networkidle' })
    // Servidor que acorda devolve o índice e deixa a montagem para os módulos; sem esta espera a
    // rota ainda não existe e o goto termina antes de o app montar.
    await pagina.waitForFunction(() => Boolean(document.querySelector('#raiz')), undefined, { timeout: 30_000 })
    // Regra 9339: tela que devia abrir e caiu em /entrar está medindo o login, não a tela.
    const caminhoAberto = new URL(pagina.url()).pathname
    if (caminhoAberto.endsWith('/entrar') && !tela.endereco.includes('/entrar')) {
      falhas.push(`${tela.nome}: caiu em ${caminhoAberto} em vez de ${tela.endereco}`)
    }
    try {
      await pagina.waitForSelector(tela.espera, { timeout: 15_000 })
    } catch (erro) {
      falhas.push(`${tela.nome} (${tema}): não montou em ${caminhoAberto} — ${(erro as Error).message.split('\n')[0]}`)
      await pagina.close()
      continue
    }
    if (tela.semAcesso) {
      const caminho = new URL(pagina.url()).pathname
      if (caminho !== tela.endereco.split('?')[0]) {
        throw new Error(`"${tela.nome}" devia ficar em ${tela.endereco} e a guarda mandou para ${caminho}.`)
      }
    }
    if (tela.exemplo) {
      await pagina.locator('[data-chave-de-exemplo]').first().click()
      await pagina.waitForSelector('[data-faixa-de-exemplo]', { timeout: 5000 })
      await pagina.waitForSelector('[data-cartao-numero] [data-valor]', { timeout: 15_000 })
    }
    if (tela.recolhido) {
      const recolher = pagina.locator('button[aria-label="Recolher a barra lateral"]')
      if ((await recolher.count()) > 0) await recolher.first().click()
      await pagina.waitForSelector('button[aria-label="Abrir a barra lateral"]', { timeout: 5000 })
    }
    await pagina.evaluate(() => document.fonts.ready.then(() => undefined))
    await pagina.waitForTimeout(tela.recolhido ? 400 : 150)
    const arquivo = `${tela.nome}-${tema}.png`
    await pagina.screenshot({ path: join(DESTINO, arquivo), fullPage: tela.inteira === true })
    gravadas.push(arquivo)
    await pagina.close()
  }
  await contexto.close()
  return gravadas
}

interface Passo {
  passo: string
  ok: boolean
  /** O passo não pôde ser conferido nesta máquina; `visto` diz o motivo. */
  naoVerificado?: boolean
  visto: string
}

const focoAtual = () => {
  const e = document.activeElement
  if (!e) return ''
  return `${e.tagName.toLowerCase()}:${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 60)}`
}

/** Roteiro só com teclado (etapa 029), na prévia da casca: trocar de painel, gaveta, tema, sair. */
async function roteiroDeTeclado(navegador: Navegador, base: string): Promise<Passo[]> {
  const contexto = await navegador.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' })
  await contexto.addInitScript((escolhido) => {
    if (!sessionStorage.getItem('roteiro')) {
      localStorage.setItem('promo360.tema', escolhido)
      sessionStorage.setItem('roteiro', '1')
    }
  }, 'claro')
  const pagina = await contexto.newPage()
  const passos: Passo[] = []
  const anotar = (passo: string, ok: boolean, visto: string) => passos.push({ passo, ok, visto })

  await pagina.goto(`${base}/dev/casca/painel/visao-geral`, { waitUntil: 'networkidle' })
  await pagina.waitForSelector('[data-painel="1"]')

  // 2. Trocar de painel: Tab até a barra lateral, seta para baixo, Enter.
  let alcancou = false
  for (let i = 0; i < 40 && !alcancou; i++) {
    await pagina.keyboard.press('Tab')
    alcancou = await pagina.evaluate(() => document.activeElement?.closest('nav[aria-label="Painéis"]') !== null)
  }
  anotar('Tab alcança a barra lateral', alcancou, await pagina.evaluate(focoAtual))
  const antes = await pagina.evaluate(focoAtual)
  await pagina.keyboard.press('ArrowDown')
  const depois = await pagina.evaluate(focoAtual)
  anotar('seta para baixo vai ao painel seguinte', antes !== depois, `${antes} → ${depois}`)
  await pagina.keyboard.press('Enter')
  await pagina.waitForTimeout(400)
  const trocou = !pagina.url().includes('visao-geral') && pagina.url().includes('/painel/')
  anotar('Enter abre o painel', trocou, pagina.url().replace(base, ''))
  await pagina.waitForSelector('[data-painel]')

  // 3. Abrir a gaveta: foco no primeiro cartão de número, Enter.
  await pagina.locator('[data-cartao-numero] button').first().focus()
  const cartao = await pagina.evaluate(focoAtual)
  await pagina.keyboard.press('Enter')
  await pagina.waitForSelector('[role="dialog"]', { timeout: 5000 })
  anotar('Enter no cartão abre a gaveta', pagina.url().includes('detalhe='), pagina.url().replace(base, ''))
  const dentro = await pagina.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null)
  anotar('o foco entra na gaveta', dentro, await pagina.evaluate(focoAtual))
  let preso = true
  for (let i = 0; i < 8; i++) {
    await pagina.keyboard.press('Tab')
    preso = preso && (await pagina.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null))
  }
  anotar('Tab não sai da gaveta', preso, await pagina.evaluate(focoAtual))

  // 4. Fechar a gaveta: Esc; o foco volta ao cartão.
  await pagina.keyboard.press('Escape')
  await pagina.waitForTimeout(300)
  const fechou = (await pagina.locator('[role="dialog"]').count()) === 0
  const voltou = await pagina.evaluate(focoAtual)
  anotar('Esc fecha a gaveta e o foco volta ao cartão', fechou && voltou === cartao, voltou)

  // 5. Trocar o tema: foco no botão, Espaço.
  await pagina.locator('button[aria-pressed]:has-text("Tema escuro"), button[aria-label="Tema escuro"]').first().focus()
  await pagina.keyboard.press('Space')
  await pagina.waitForTimeout(200)
  const tema = await pagina.evaluate(() => document.documentElement.dataset.tema ?? '')
  anotar('Espaço no botão de tema troca para o escuro', tema === 'escuro', `data-tema="${tema}"`)
  await pagina.goto(pagina.url(), { waitUntil: 'networkidle' })
  const guardado = await pagina.evaluate(() => document.documentElement.dataset.tema ?? '')
  anotar('o tema sobrevive a recarregar', guardado === 'escuro', `data-tema="${guardado}"`)

  // 6. Sair: o botão é alcançado por Tab (sair de verdade exige sessão real).
  let sair = false
  for (let i = 0; i < 60 && !sair; i++) {
    await pagina.keyboard.press('Tab')
    sair = (await pagina.evaluate(focoAtual)).startsWith('button:Sair')
  }
  anotar('Tab alcança "Sair"', sair, await pagina.evaluate(focoAtual))

  // 1. Entrar: e-mail, senha e botão alcançados por Tab (entrar de verdade exige conta real).
  await pagina.goto(`${base}/entrar`, { waitUntil: 'networkidle' })
  if ((await pagina.locator('form').count()) === 0) {
    // Sem o endereço e a chave pública do banco, a entrada mostra só o aviso de ambiente não configurado.
    passos.push({
      passo: 'na entrada, Tab alcança os campos e o botão',
      ok: true,
      naoVerificado: true,
      visto: 'NÃO VERIFICADO: sem ambiente configurado a tela de entrada não mostra o formulário',
    })
  } else {
    const vistos: string[] = []
    for (let i = 0; i < 6; i++) {
      await pagina.keyboard.press('Tab')
      vistos.push(await pagina.evaluate(() => document.activeElement?.tagName.toLowerCase() ?? ''))
    }
    anotar('na entrada, Tab alcança os campos e o botão', vistos.includes('input') && vistos.includes('button'), vistos.join(' → '))
  }

  await contexto.close()
  return passos
}

async function principal(): Promise<void> {
  mkdirSync(DESTINO, { recursive: true })
  const require = createRequire(import.meta.url)
  const { chromium } = require(acharPlaywright()) as { chromium: { launch(): Promise<Navegador> } }

  // O Supabase só é montado com endereço e chave. As fictícias fazem o cliente existir e mandar os
  // pedidos para /rest/v1, onde dublarBanco() responde. Se o ambiente real já trouxe as duas, ele vence.
  process.env.VITE_SUPABASE_URL ??= 'https://previa.invalid'
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??= 'chave-de-previa'
  const servidor = await createServer({ root: RAIZ, logLevel: 'error', server: { port: 5199, strictPort: false, host: '127.0.0.1' } })
  await servidor.listen()
  const endereco = servidor.resolvedUrls?.local[0]
  if (!endereco) throw new Error('o servidor de desenvolvimento não informou o endereço')
  const base = endereco.replace(/\/$/, '')

  const navegador = await chromium.launch()
  try {
    const falhasDaCaptura: string[] = []
    let gravadasNoTotal = 0
    for (const tema of TEMAS) {
      const gravadas = await capturar(navegador, base, tema, falhasDaCaptura)
      gravadasNoTotal += gravadas.length
      console.log(`${tema}: ${gravadas.length} imagens`)
    }
    for (const falha of falhasDaCaptura) console.log(`FALHA ${falha}`)
    const passos = await roteiroDeTeclado(navegador, base)
    writeFileSync(join(DESTINO, 'teclado.json'), `${JSON.stringify(passos, null, 2)}\n`)
    for (const p of passos) console.log(`${p.naoVerificado ? 'n/v  ' : p.ok ? 'ok   ' : 'FALHA'} ${p.passo} — ${p.visto}`)
    const faltando = TELAS.length * TEMAS.length - gravadasNoTotal
    if (faltando > 0) falhasDaCaptura.push(`${faltando} de ${TELAS.length * TEMAS.length} telas não foram capturadas`)
    const reprovadosNoTeclado = passos.filter((p) => !p.ok).length
    const falhas = reprovadosNoTeclado + falhasDaCaptura.length
    console.log(`${gravadasNoTotal} de ${TELAS.length * TEMAS.length} imagens em docs/design/conferencia-visual/; roteiro de teclado: ${reprovadosNoTeclado} falhas; total: ${falhas}`)
    if (falhas > 0) process.exitCode = 1
  } finally {
    await navegador.close()
    await servidor.close()
  }
}

void principal().catch((falha: unknown) => {
  console.error(falha instanceof Error ? falha.message : falha)
  process.exit(1)
})
