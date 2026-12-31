import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

/** Commit publicado, lido do proprio Git local: o rodape da tela mostra este identificador (etapa 246). */
function commitPublicado(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return '' // fora de um repositorio, o rodape mostra so a data
  }
}

const versaoPublicada = [commitPublicado(), new Date().toISOString().slice(0, 10)].filter(Boolean).join(' · ')

export default defineConfig({
  plugins: [react()],
  define: { __VERSAO_PUBLICADA__: JSON.stringify(versaoPublicada) },
  test: {
    environment: 'jsdom',
    // Com a máquina cheia (vários chats verificando juntos) os testes de tela passam dos 5 s sem estarem errados.
    testTimeout: 20_000,
    setupFiles: ['./scripts/preparar-testes.ts'],
    // `_shared/promo-tarefas` fica de fora de propósito: é cópia vendor e os testes dela
    // são do Deno (`jsr:@std/assert`), que o Vitest não roda. Ver docs/plano/ESTRUTURA.md.
    include: [
      'src/**/*.test.{ts,tsx}',
      'scripts/**/*.test.ts',
      'supabase/functions/{receber-aviso,enviar-aviso,resumo-diario}/**/*.test.ts',
      'supabase/functions/_shared/promo360/**/*.test.ts',
    ],
  },
})
