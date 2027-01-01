import { registrarErroDaTela } from '../dados/registrarErroDaTela'
import { VERSAO_PUBLICADA } from '../versaoPublicada'

const LIMITE_MENSAGEM = 200
const LIMITE_CONTAGEM = 1000
const MAX_FALHAS_SEGUIDAS = 5
const JANELA_MS = 10_000
const TRECHOS_SENSIVEIS = [
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  /\b[0-9]{3}\.?[0-9]{3}\.?[0-9]{3}-?[0-9]{2}\b/g,
  /(bearer|authorization|cookie|senha|password|token|secret)(\s*[:=]\s*|\s+)(bearer\s+)?\S*/gi,
  /\b(cpf)\b/gi,
  /[0-9]{9,}/g,
]
const ROTAS_SIMPLES = new Set(['/', '/guia', '/outra'])

export function normalizarRota(caminho: string): string {
  const base: string = caminho || '/'
  const semConsulta: string = base.split('?')[0] ?? ''
  const limpo: string = semConsulta.split('#')[0] ?? ''
  const partes: string[] = limpo.split('/').filter(Boolean)
  const primeiro: string = partes[0] ?? ''
  const segundo: string = partes[1] ?? ''
  if (primeiro === 'entrar') return '/entrar'
  if (primeiro === 'painel' && partes.length === 2 && /^[a-z0-9-]{1,30}$/.test(segundo)) return `/painel/${segundo}`
  if (primeiro === 'painel') return '/painel'
  if (primeiro === 'pessoa') return '/pessoa'
  if (primeiro === 'pedido') return '/pedido'
  if (primeiro === 'previsoes' && segundo === 'confianca' && partes.length === 2) return '/previsoes/confianca'
  if (primeiro === 'administracao') return '/administracao'
  if (ROTAS_SIMPLES.has(limpo)) return limpo
  return '/outra'
}

export function limparMensagem(bruta: string): string {
  let texto = String(bruta ?? '').split(/[\r\n]+/)[0] ?? ''
  texto = texto.trim()
  if (!texto) return 'erro sem detalhe'
  for (const padrao of TRECHOS_SENSIVEIS) texto = texto.replace(padrao, '[omitido]')
  texto = texto.replace(/[<>]/g, '')
  texto = texto.replace(/\s+/g, ' ').trim()
  if (!texto) return 'erro sem detalhe'
  return texto.slice(0, LIMITE_MENSAGEM)
}

export type Relato = { ocorrido_em: string; rota: string; tipo: string; mensagem: string; versao: string; contagem: number }
export type Enviador = (relato: Relato) => Promise<void>
type Opcoes = { enviar?: Enviador; agora?: () => number; janelaMs?: number; maxFalhasSeguidas?: number; versao?: string; rotaAtual?: () => string }

const pendentes = new Map<string, { relato: Relato; temporizador: ReturnType<typeof setTimeout> }>()
let falhasSeguidas = 0
let instalado = false

export function capturarErroDaTela(bruto: { tipo: string; mensagem: string; rota?: string }, opcoes: Opcoes = {}): void {
  const enviar = opcoes.enviar ?? registrarErroDaTela
  const agora = opcoes.agora ?? (() => Date.now())
  const versao = opcoes.versao ?? VERSAO_PUBLICADA
  const rota = normalizarRota(opcoes.rotaAtual ? opcoes.rotaAtual() : (bruto.rota ?? '/'))
  const mensagem = limparMensagem(bruto.mensagem)
  const tipo = bruto.tipo.replace(/[^A-Za-z0-9_]/g, '_').slice(0, 40) || 'erro_js'
  const chave = `${tipo}|${rota}|${mensagem}|${versao}`
  const existente = pendentes.get(chave)
  if (existente) {
    existente.relato.contagem = Math.min(existente.relato.contagem + 1, LIMITE_CONTAGEM)
    return
  }
  if (falhasSeguidas >= (opcoes.maxFalhasSeguidas ?? MAX_FALHAS_SEGUIDAS)) return
  const relato: Relato = { ocorrido_em: new Date(agora()).toISOString(), rota, tipo, mensagem, versao, contagem: 1 }
  const janela = opcoes.janelaMs ?? JANELA_MS
  const temporizador = setTimeout(() => {
    pendentes.delete(chave)
    void Promise.resolve(enviar(relato)).then(() => { falhasSeguidas = 0 }).catch(() => {
      falhasSeguidas += 1
      console.error('erro da tela não gravado: envio falhou')
    })
  }, janela)
  pendentes.set(chave, { relato, temporizador })
}

export function instalarCapturador(opcoes: Opcoes = {}): void {
  if (instalado) return
  instalado = true
  window.addEventListener('error', (evento) => {
    const erro = evento.error instanceof Error ? evento.error : null
    const detalhe = erro ? `${erro.name}: ${erro.message}` : String(evento.message ?? 'erro')
    capturarErroDaTela({ tipo: 'erro_js', mensagem: detalhe }, opcoes)
  })
  window.addEventListener('unhandledrejection', (evento) => {
    const motivo: unknown = evento.reason
    const detalhe = motivo instanceof Error ? `${motivo.name}: ${motivo.message}` : String(motivo ?? 'promessa')
    capturarErroDaTela({ tipo: 'promessa_rejeitada', mensagem: detalhe }, opcoes)
  })
}

export function __reiniciarParaTeste(): void {
  for (const p of pendentes.values()) clearTimeout(p.temporizador)
  pendentes.clear()
  falhasSeguidas = 0
  instalado = false
}