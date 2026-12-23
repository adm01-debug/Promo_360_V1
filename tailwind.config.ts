import type { Config } from 'tailwindcss'

// Cores, raios e sombras vêm dos tokens em src/design/tokens.css (tema claro e escuro).
// Não use cor solta nas telas.
const token = (nome: string) => `rgb(var(--${nome}) / <alpha-value>)`

const CORES = [
  'fundo',
  'superficie',
  'relevo',
  'borda',
  'borda-controle',
  'texto',
  'suave',
  'lateral',
  'destaque',
  'sobre-destaque',
  'destaque-texto',
  'destaque-suave',
  'foco',
  'cinza-fundo',
  'cinza-texto',
  'ok-fundo',
  'ok-texto',
  'ambar-fundo',
  'ambar-texto',
  'critico-fundo',
  'critico-texto',
  'erro-fundo',
  'erro-texto',
] as const

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: Object.fromEntries(CORES.map((nome) => [nome, token(nome)])),
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'numero-grande': ['var(--texto-numero-grande)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        numero: ['var(--texto-numero)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        titulo: ['var(--texto-titulo)', { lineHeight: '1.35', letterSpacing: '-0.01em' }],
        corpo: ['var(--texto-corpo)', { lineHeight: '1.5' }],
        legenda: ['var(--texto-legenda)', { lineHeight: '1.4' }],
      },
      borderRadius: {
        cartao: 'var(--raio-cartao)',
        controle: 'var(--raio-controle)',
        pilula: 'var(--raio-pilula)',
      },
      boxShadow: {
        'sombra-1': 'var(--sombra-1)',
        'sombra-2': 'var(--sombra-2)',
        'sombra-3': 'var(--sombra-3)',
      },
      width: {
        trilho: 'var(--largura-trilho)',
        'trilho-recolhido': 'var(--largura-trilho-recolhido)',
      },
    },
  },
  plugins: [],
} satisfies Config
