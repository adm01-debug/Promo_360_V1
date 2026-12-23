import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

const SO_EM_DADOS = {
  name: '@supabase/supabase-js',
  message: 'Só src/dados/ importa o supabase-js. Use src/dados/cliente.ts.',
}

const SO_NO_DESIGN = {
  name: 'lucide-react',
  message: 'Só src/design/ importa a biblioteca de ícones. Use src/design/Icone.tsx.',
}

const SEM_DADOS_NO_DESIGN = { group: ['**/dados', '**/dados/**'], message: 'src/design/ não importa src/dados/.' }

const SO_NO_CATALOGO = {
  group: ['**/demonstracoes', '**/demonstracoes.*'],
  message: 'Os valores de demonstração só são importados dentro de src/design/catalogo/.',
}

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'docs', 'supabase/functions/_shared/promo-tarefas'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['error', { allowConstantExport: true }],
    },
  },
  // Fronteiras das pastas (docs/plano/ESTRUTURA.md):
  //   - só src/dados/ fala com o supabase-js;
  //   - só src/design/ importa a biblioteca de ícones;
  //   - src/design/ é desenho puro: não conhece o banco nem a camada de dados;
  //   - os valores de demonstração do catálogo só são importados dentro de src/design/catalogo/.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/dados/**', 'src/design/**'],
    rules: {
      'no-restricted-imports': ['error', { paths: [SO_EM_DADOS, SO_NO_DESIGN], patterns: [SO_NO_CATALOGO] }],
    },
  },
  {
    files: ['src/dados/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { paths: [SO_NO_DESIGN], patterns: [SO_NO_CATALOGO] }],
    },
  },
  {
    files: ['src/design/**/*.{ts,tsx}'],
    ignores: ['src/design/catalogo/**'],
    rules: {
      'no-restricted-imports': ['error', { paths: [SO_EM_DADOS], patterns: [SEM_DADOS_NO_DESIGN, SO_NO_CATALOGO] }],
    },
  },
  {
    files: ['src/design/catalogo/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { paths: [SO_EM_DADOS], patterns: [SEM_DADOS_NO_DESIGN] }],
    },
  },
)
