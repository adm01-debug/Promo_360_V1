# Estrutura de pastas da tela

Segue a seção 3.5 da espinha. Pasta só nasce com arquivo real; as que ainda não existem estão na segunda tabela, com a etapa que as cria.

## O que existe hoje

| Pasta | O que guarda | Arquivos |
|---|---|---|
| `src/design/` | Tema e, a partir da Fase 1, os tokens e os componentes base. Desenho puro: **não importa `src/dados/`** | `tema.ts` |
| `src/dados/` | A única pasta que fala com o banco: cliente do Supabase e a fonte das fichas. **Só ela importa `@supabase/supabase-js`** | `cliente.ts`, `fonteDasFichas.ts` |
| `src/auth/` | Entrada em duas etapas, sessão, rota protegida e quem vê o quê | `Entrar.tsx`, `ProvedorDeAcesso.tsx`, `RotaProtegida.tsx`, `acesso.ts`, `contexto.ts`, `permissoes.ts` |
| `src/casca/` | Navegação, topo, filtros e marca | `Casca.tsx`, `Marca.tsx`, `filtros.ts` |
| `src/paineis/` | Formato e conferência das fichas, lista dos 13 painéis, registro endereço → página e a página genérica | `fichas.ts`, `registro.ts`, `PaginaPainel.tsx`, `estado.ts` |
| `src/administracao/` | Área de administração | `Administracao.tsx` |
| `scripts/` | Verificação, catálogo, banco descartável e ganchos | `verificar.ts`, `verificar-migrations.ts`, `gerar-catalogo.ts`, `conferir-pacote.ts`, `conferir-progresso.ts`, `db/subir.sh`, `guarda-main.sh`, `ganchos/pre-push` |

Movidos nesta etapa, com histórico preservado (`git mv`):

| De | Para |
|---|---|
| `src/lib/supabase.ts` | `src/dados/cliente.ts` |
| `src/lib/tema.ts` | `src/design/tema.ts` |
| `src/paginas/Administracao.tsx` | `src/administracao/Administracao.tsx` |
| `src/paginas/Entrar.tsx` | `src/auth/Entrar.tsx` |

`src/lib/` e `src/paginas/` deixaram de existir.

## O que ainda vai nascer

| Pasta | O que vai guardar | Etapa que cria |
|---|---|---|
| `src/paineis/<nn-nome>/` | A tela própria de cada painel (entrada e detalhe) | a partir da 142 (`01-visao-geral`), uma por painel nas Fases 6 e 7 |
| `src/pessoas/` | Ficha do colaborador, linha do dia, comparação | 207 |
| `src/previsoes/` | Cartão padrão de previsão | 217 |
| `src/alertas/` | Telas de alerta | **sem etapa no plano que entregue arquivo nesta pasta** (só a espinha a cita); nasce com o primeiro arquivo real, e a etapa que o criar registra aqui |

## Registro dos painéis

`src/paineis/registro.ts` liga cada endereço de `PAINEIS` à página que o desenha. Hoje os 13 apontam para `PaginaPainel` (a genérica, desenhada pela ficha). Quando um painel ganha a pasta `src/paineis/<nn-nome>/`, a etapa troca a linha dele no registro; a rota `painel/:slug` em `src/App.tsx` não muda.

## Fronteiras (conferidas pelo `npm run lint`)

Regra `no-restricted-imports` no `eslint.config.js`:

1. Só `src/dados/` importa `@supabase/supabase-js`. Quem precisa de um tipo dele importa de `src/dados/cliente.ts`.
2. `src/design/` não importa `src/dados/`.
