import type { Config } from 'tailwindcss'

// As cores vêm dos tokens em src/index.css (tema claro e escuro). Não use cor solta nas telas.
const token = (nome: string) => `rgb(var(--${nome}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fundo: token('fundo'),
        superficie: token('superficie'),
        relevo: token('relevo'),
        borda: token('borda'),
        texto: token('texto'),
        suave: token('suave'),
        destaque: token('destaque'),
        'sobre-destaque': token('sobre-destaque'),
        'cinza-fundo': token('cinza-fundo'),
        'cinza-texto': token('cinza-texto'),
        'ambar-fundo': token('ambar-fundo'),
        'ambar-texto': token('ambar-texto'),
        'erro-fundo': token('erro-fundo'),
        'erro-texto': token('erro-texto'),
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        cartao: '20px',
      },
    },
  },
  plugins: [],
} satisfies Config
