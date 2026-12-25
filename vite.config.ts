import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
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
