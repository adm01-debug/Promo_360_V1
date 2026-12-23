#!/usr/bin/env node
// Simulador local de fonte (etapa 080). Faz o papel de um sistema dono, SÓ na própria máquina:
//   - responde a porta `indicadores-360` em vários modos (boa, vazia, erro500, lenta, silencio,
//     fora_de_ordem, repetida, versao_desconhecida) e com as cargas dos casos de contrato (etapa 081);
//   - envia avisos assinados (HMAC do kit de eventos) para a `receber-aviso` local.
// Sem dependência: só a biblioteca padrão do Node. Nada daqui entra em supabase/migrations/.
// Uso: npm run simulador            (sobe a porta)
//      npm run simulador -- aviso --url http://127.0.0.1:8789 --tipo gravacao.concluida [--sem-carimbo] [--repetir 3]
import { createHmac, randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = fileURLToPath(new URL('../..', import.meta.url))
const CASOS = join(RAIZ, 'supabase/tests/contrato/casos')

export const MODOS = ['boa', 'vazia', 'erro500', 'lenta', 'silencio', 'fora_de_ordem', 'repetida', 'versao_desconhecida']

const LOCAIS = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

/** Trava de produção: qualquer endereço do Supabase que não seja a própria máquina impede a subida. */
export function conferirAmbiente(ambiente = process.env) {
  for (const nome of ['SUPABASE_URL', 'VITE_SUPABASE_URL', 'SIM_SUPABASE_URL']) {
    const valor = ambiente[nome]
    if (!valor) continue
    let maquina
    try {
      maquina = new URL(valor).hostname
    } catch {
      return `trava do simulador: ${nome} não é um endereço válido.`
    }
    if (!LOCAIS.has(maquina)) {
      return `trava do simulador: ${nome} aponta para ${maquina}, que não é localhost nem 127.0.0.1. O simulador só existe para o banco descartável; nunca roda contra o projeto oficial.`
    }
  }
  return null
}

/** Só sobe em endereço da própria máquina ou de rede privada (a rede do contêiner descartável). */
export function enderecoPermitido(host) {
  return LOCAIS.has(host) || /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(host)
}

const doisDigitos = (n) => String(n).padStart(2, '0')

/** Instante com o fuso de São Paulo escrito (-03:00), como o contrato pede. */
export function instanteSp(data = new Date()) {
  const sp = new Date(data.getTime() - 3 * 3600_000)
  return `${sp.getUTCFullYear()}-${doisDigitos(sp.getUTCMonth() + 1)}-${doisDigitos(sp.getUTCDate())}T${doisDigitos(sp.getUTCHours())}:${doisDigitos(sp.getUTCMinutes())}:${doisDigitos(sp.getUTCSeconds())}-03:00`
}
export const diaSp = (data = new Date()) => instanteSp(data).slice(0, 10)

const UNIDADE_EM_MS = { s: 1000, min: 60_000, h: 3600_000, d: 86_400_000 }

/** Troca "@agora", "@agora-30s", "@agora+10min", "@hoje" e "@hoje-2d" pelos instantes de verdade. */
export function resolverMarcadores(texto, agora = new Date()) {
  return texto.replace(/@(agora|hoje)(?:([+-])(\d+)(s|min|h|d))?/g, (_tudo, base, sinal, quanto, unidade) => {
    const deslocamento = quanto ? (sinal === '-' ? -1 : 1) * Number(quanto) * UNIDADE_EM_MS[unidade] : 0
    const quando = new Date(agora.getTime() + deslocamento)
    return base === 'agora' ? instanteSp(quando) : diaSp(quando)
  })
}

const RECORTE_VAZIO = { empresa: null, setor: null, pessoa: null, cliente: null, ramo: null, produto: null }

/** Carga válida com códigos reais do catálogo e valores sem sentido de negócio (segundo do relógio). */
export function cargaBoa(agora = new Date(), fonte = 'simulador') {
  const dia = diaSp(agora)
  return {
    contrato_versao: '1',
    fonte,
    gerado_em: instanteSp(agora),
    sinal_de_vida: instanteSp(agora),
    itens: [
      {
        codigo: 'P07.F1.I01',
        recorte: { ...RECORTE_VAZIO, setor: 'setor-de-teste' },
        periodo: { tipo: 'dia', inicio: dia, fim: dia },
        valor: agora.getUTCSeconds(),
        unidade: 'ordens',
        n_amostra: 1,
        referencia_abrir: 'https://simulador.invalid/ordens',
      },
      {
        codigo: 'P07.E.01',
        recorte: RECORTE_VAZIO,
        periodo: { tipo: 'agora', inicio: dia, fim: dia },
        valor: agora.getUTCMinutes(),
        unidade: 'ordens',
      },
    ],
  }
}

export function criarSimulador({ chave, chavePublica = 'chave-publica-do-simulador', atrasoMs = 15_000, fonte = 'simulador', inicio = new Date() } = {}) {
  let chamadasForaDeOrdem = 0
  const contagem = {}
  const responder = (res, status, corpo) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(corpo))
  }
  return createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://simulador.local')
    const partes = url.pathname.split('/').filter(Boolean)
    if (url.pathname === '/saude') return responder(res, 200, { ok: true, contagem })
    if (req.method !== 'GET' || partes.at(-1) !== 'indicadores-360') return responder(res, 404, { erro: 'nao_encontrado' })
    // Porta atrás de um gateway que já usa Authorization (caso Supabase): `apikey` e `Authorization` levam a
    // chave PÚBLICA do projeto dono; a chave de leitura do Promo 360 vem em X-Indicadores-Chave.
    if (partes[0] === 'gateway') {
      if (req.headers.apikey !== chavePublica || req.headers.authorization !== `Bearer ${chavePublica}`)
        return responder(res, 401, { erro: 'gateway_recusou' })
      if (chave && req.headers['x-indicadores-chave'] !== chave) return responder(res, 401, { erro: 'chave_invalida' })
      contagem.gateway = (contagem.gateway ?? 0) + 1
      // /gateway/<fonte>/indicadores-360 responde em nome da fonte do caminho.
      return responder(res, 200, cargaBoa(new Date(), partes.length === 3 ? partes[1].replace(/[^a-z0-9]/g, '') : fonte))
    }
    if (chave && req.headers.authorization !== `Bearer ${chave}`) return responder(res, 401, { erro: 'chave_invalida' })

    const modo = partes.length === 1 ? 'boa' : partes[0]
    contagem[modo] = (contagem[modo] ?? 0) + 1
    const agora = new Date()
    if (modo === 'caso' && partes.length === 3) {
      const arquivo = join(CASOS, `${partes[1].replace(/[^a-z0-9-]/g, '')}.json`)
      if (!existsSync(arquivo)) return responder(res, 404, { erro: 'caso_desconhecido' })
      const caso = JSON.parse(resolverMarcadores(readFileSync(arquivo, 'utf8'), agora))
      return responder(res, 200, caso.cargas[0])
    }
    switch (modo) {
      case 'boa':
        return responder(res, 200, cargaBoa(agora, fonte))
      case 'vazia':
        return responder(res, 200, { ...cargaBoa(agora, fonte), itens: [] })
      case 'erro500':
        return responder(res, 500, { erro: 'falha_interna_simulada' })
      case 'lenta':
        return void setTimeout(() => responder(res, 200, cargaBoa(new Date(), fonte)), atrasoMs)
      case 'silencio':
        return void req.socket.destroy()
      case 'fora_de_ordem': {
        // Chamada ímpar: carga de agora. Chamada par: carga de um minuto atrás (chega depois da mais nova).
        chamadasForaDeOrdem++
        const quando = chamadasForaDeOrdem % 2 === 1 ? agora : new Date(agora.getTime() - 60_000)
        return responder(res, 200, cargaBoa(quando, fonte))
      }
      case 'repetida':
        return responder(res, 200, cargaBoa(inicio, fonte))
      case 'versao_desconhecida':
        return responder(res, 200, { ...cargaBoa(agora, fonte), contrato_versao: '9' })
      default:
        return responder(res, 404, { erro: 'modo_desconhecido', modos: MODOS })
    }
  })
}

/** Cabeçalhos e corpo de um aviso assinado como o kit assina: HMAC-SHA256 de `${carimbo}.${corpo}`. */
export function montarAviso({ segredo, tipo, semCarimbo = false, eventoId = randomUUID(), agora = new Date() }) {
  const corpo = JSON.stringify({
    evento_id: eventoId,
    tipo,
    versao: 1,
    ocorrido_em: instanteSp(agora),
    correlacao_id: randomUUID(),
    ids: {},
    dados: { origem: 'simulador' },
  })
  const carimbo = String(Math.floor(agora.getTime() / 1000))
  const assinado = semCarimbo ? corpo : `${carimbo}.${corpo}`
  const cabecalhos = {
    'content-type': 'application/json',
    'x-webhook-signature': `sha256=${createHmac('sha256', segredo).update(assinado).digest('hex')}`,
  }
  if (!semCarimbo) cabecalhos['x-timestamp'] = carimbo
  return { corpo, cabecalhos, eventoId }
}

function opcao(argumentos, nome, padrao = null) {
  const i = argumentos.indexOf(`--${nome}`)
  return i >= 0 ? (argumentos[i + 1] ?? padrao) : padrao
}

async function enviarAvisos(argumentos) {
  const url = opcao(argumentos, 'url', 'http://127.0.0.1:8789')
  if (!LOCAIS.has(new URL(url).hostname)) {
    console.error(`trava do simulador: ${url} não é local. Aviso de teste só vai para a receber-aviso da própria máquina.`)
    process.exit(1)
  }
  const segredo = process.env.SIM_HMAC
  if (!segredo) {
    console.error('defina SIM_HMAC com o segredo local de teste (o mesmo dado à receber-aviso local).')
    process.exit(1)
  }
  const repetir = Number(opcao(argumentos, 'repetir', '1'))
  const aviso = montarAviso({
    segredo,
    tipo: opcao(argumentos, 'tipo', 'gravacao.concluida'),
    semCarimbo: argumentos.includes('--sem-carimbo'),
  })
  for (let n = 1; n <= repetir; n++) {
    const resposta = await fetch(url, { method: 'POST', headers: aviso.cabecalhos, body: aviso.corpo })
    console.log(`envio ${n}: ${resposta.status} ${await resposta.text()}`)
  }
}

function principal() {
  const trava = conferirAmbiente()
  if (trava) {
    console.error(trava)
    process.exit(1)
  }
  const argumentos = process.argv.slice(2)
  if (argumentos[0] === 'aviso') return void enviarAvisos(argumentos.slice(1))

  const host = process.env.SIM_HOST ?? '127.0.0.1'
  const porta = Number(process.env.SIM_PORTA ?? 8787)
  if (!enderecoPermitido(host)) {
    console.error(`trava do simulador: SIM_HOST=${host} não é da própria máquina nem de rede privada.`)
    process.exit(1)
  }
  const servidor = criarSimulador({
    chave: process.env.SIM_CHAVE ?? null,
    atrasoMs: Number(process.env.SIM_ATRASO_MS ?? 15_000),
    fonte: process.env.SIM_FONTE ?? 'simulador',
  })
  servidor.listen(porta, host, () => {
    console.log(`simulador de fonte em http://${host}:${porta}/<modo>/indicadores-360`)
    console.log(`modos: ${MODOS.join(', ')}, caso/<nome>. Ctrl+C para parar.`)
  })
  for (const sinal of ['SIGINT', 'SIGTERM']) process.on(sinal, () => servidor.close(() => process.exit(0)))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) principal()
