// @vitest-environment node
// Cabeçalhos de proteção do site publicado (public/_headers, lido pelo Cloudflare Workers).
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const arquivo = new URL('../public/_headers', import.meta.url)

function cabecalhos(): Map<string, string> {
  const texto = existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : ''
  return new Map(
    texto
      .split('\n')
      .filter((linha) => /^\s+\S+:/.test(linha))
      .map((linha) => [linha.slice(0, linha.indexOf(':')).trim().toLowerCase(), linha.slice(linha.indexOf(':') + 1).trim()]),
  )
}

const diretivas = () =>
  new Map(
    (cabecalhos().get('content-security-policy') ?? '')
      .split(';')
      .map((d) => d.trim().split(/\s+/))
      .map(([nome, ...fontes]) => [nome, fontes.join(' ')]),
  )

describe('cabeçalhos de proteção', () => {
  it('a política só libera o que a tela usa', () => {
    const banco = /^VITE_SUPABASE_URL=https:\/\/(\S+)/m.exec(readFileSync(new URL('../.env.example', import.meta.url), 'utf8'))?.[1]
    expect(Object.fromEntries(diretivas())).toEqual({
      'default-src': "'none'",
      'script-src': "'self'",
      'style-src': "'self'",
      'font-src': "'self'",
      // data: é o QR do autenticador, que o servidor de acesso devolve como SVG embutido.
      'img-src': "'self' data:",
      'connect-src': `https://${banco} wss://${banco}`,
      'base-uri': "'none'",
      'form-action': "'self'",
      'frame-ancestors': "'none'",
    })
  })

  it('não deixa emoldurar, adivinhar tipo nem vazar o endereço', () => {
    const todos = cabecalhos()
    expect(todos.get('x-frame-options')).toBe('DENY')
    expect(todos.get('x-content-type-options')).toBe('nosniff')
    expect(todos.get('referrer-policy')).toBe('no-referrer')
    expect(todos.get('permissions-policy')).toContain('camera=()')
    // O endereço também responde em http://: isto faz o navegador usar só https depois da primeira visita.
    expect(todos.get('strict-transport-security')).toBe('max-age=31536000')
  })
})
