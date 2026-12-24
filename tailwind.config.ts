import type { Config } from 'tailwindcss'

// Cores, raios e sombras vêm dos tokens em src/design/tokens.css (tema claro e escuro).
// Não use cor solta nas telas.
const token = (nome: string) => `rgb(var(--${nome}) / <alpha-value>)`

const CORES = [
  'pagina',
  'fundo',
  'superficie',
  'relevo',
  'realce',
  'borda',
  'borda-controle',
  'texto',
  'texto-secundario',
  'sutil',
  'suave',
  'lateral',
  'campo',
  'ativo-base',
  'destaque',
  'sobre-destaque',
  'destaque-texto',
  'destaque-forte',
  'destaque-brilho',
  'destaque-profundo',
  'destaque-medio',
  'destaque-lima',
  'destaque-verde',
  'destaque-suave',
  'ambar',
  'foco',
  'serie-1',
  'serie-2',
  'serie-3',
  'serie-4',
  'serie-5',
  'serie-6',
  'trilha',
  'trilha-fraca',
  'bolha',
  'bolha-texto',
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
        cabecalho: ['var(--texto-pagina)', { lineHeight: '1.25' }],
        'numero-grande': ['var(--texto-numero-grande)', { lineHeight: '1' }],
        numero: ['var(--texto-numero)', { lineHeight: '1' }],
        titulo: ['var(--texto-titulo)', { lineHeight: '1.35' }],
        subtitulo: ['var(--texto-subtitulo)', { lineHeight: '1.4' }],
        corpo: ['var(--texto-corpo)', { lineHeight: '1.5' }],
        rotulo: ['var(--texto-rotulo)', { lineHeight: '1.3' }],
        legenda: ['var(--texto-legenda)', { lineHeight: '1.4' }],
      },
      borderRadius: {
        cartao: 'var(--raio-cartao)',
        painel: 'var(--raio-painel)',
        controle: 'var(--raio-controle)',
        item: 'var(--raio-item)',
        bolha: 'var(--raio-bolha)',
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
