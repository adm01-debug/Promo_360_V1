# Promo 360 — instruções para agentes

Regras gerais do dono (onde trabalhar, git, banco, segurança, postura): `~/REGRAS-DOS-AGENTES.md`. Leia antes de tudo. Este arquivo só traz o que é próprio deste sistema.

## Antes de cada etapa

Toda etapa do `docs/plano/PLANO.md` começa e termina pelo `docs/plano/PROCEDIMENTO-DO-EXECUTOR.md`: ler as regras, apresentar-se no mural, conferir as PRs abertas, trabalhar em worktree própria e fechar a linha da etapa no quadro de progresso.

## O que é

Painel de gestão da diretoria. Sistema separado, que **só lê** indicadores dos sistemas donos e não grava em nenhum deles. Uso no computador, tema claro e escuro.

## Banco oficial

- Supabase, plano gratuito. Projeto ref `kpekxndkmnrpectktpbz` — `https://kpekxndkmnrpectktpbz.supabase.co`.
- Criado em 23/12/2026, vazio (0 tabelas em `public`). Confira qual projeto respondeu antes de rodar qualquer SQL.
- DDL (tabela, RLS, grant, cron) só nasce como migration em `supabase/migrations/`, dentro de PR, e só vai ao banco com liberação do dono. Nada de `supabase db push`, `db reset`, `link` ou SQL direto.
- No código entram só a URL e a chave pública, por `VITE_*` (`.env.example`). Senha do banco, token `sbp_` e `service_role` nunca entram no repositório.
- Entrada sem cadastro público: a pessoa chega por convite ou por "Esqueci a senha / primeiro acesso", define a senha em `/entrar/definir-senha` (o endereço precisa estar nas "Redirect URLs" do projeto; quem já tem autenticador informa o código antes de trocar a senha) e segue para o autenticador em `/entrar`.

## Stack e comandos

Vite + React + TypeScript (strict) + Tailwind + React Router + `@supabase/supabase-js`. Gerenciador: npm. Pastas e fronteiras: `docs/plano/ESTRUTURA.md` (só `src/dados/` importa o supabase-js, por `src/dados/cliente.ts`; `src/design/` não importa `src/dados/`; o `lint` confere). Gráficos (Recharts) só entram quando houver dado real para desenhar.

| Comando | O que faz |
|---|---|
| `npm run dev` | sobe a tela local (copie `.env.example` para `.env.local`) |
| `npm run build` | gera o pacote em `dist/` |
| `npm run typecheck` | confere os tipos |
| `npm run lint` | ESLint sem avisos |
| `npm run test` | testes unitários (Vitest) |
| `npm run verificar` | **verificação completa antes de toda PR** (ver abaixo) |
| `npm run verificar:migrations` | confere as migrations: regras estáticas e aplicação do zero no banco descartável |
| `npm run catalogo:gerar` | regenera o catálogo de códigos (`docs/paineis/catalogo/`) e as cargas (`supabase/carga/`) a partir das fichas |
| `npm run catalogo:conferir` | falha se o catálogo no repositório diferir do que as fichas geram |
| `npm run fichas:carga` | regenera a migration de carga das fichas (`config.ficha_painel`, lida pela tela por `api.painel(n)`) a partir de `docs/paineis/fichas/` |
| `npm run fichas:conferir` | falha se a carga das fichas estiver defasada em relação aos arquivos |

## Verificação antes da PR

Não há CI: o comando único é `npm run verificar`, e a saída (a tabela passo × resultado × duração) vai colada na PR.

- Passos, em ordem, parando no primeiro erro: `typecheck`, `lint`, `test`, `conferir-contraste` (contraste dos pares de cor de `src/design/tokens.css` nos dois temas), `design:conferir` (nenhum tamanho, espaço, raio, camada ou cor solta nas telas), `build`, `conferir-pacote` (nenhum texto de ficha em `dist/`), `gitleaks detect --config .gitleaks.toml`, `verificar:migrations`, verificação das fichas, `catalogo:conferir`, `fichas:conferir` e `conferir-progresso`.
- `verificar:migrations` confere cada arquivo de `supabase/migrations/`: nome `AAAAMMDDHHMMSS_slug.sql`; toda tabela com `enable row level security`, `grant` e `create policy` no mesmo arquivo; toda função `security definer` com `set search_path = ''`; nenhum objeto em `public`. Depois aplica tudo do zero no banco descartável (`scripts/db/subir.sh`) e roda `supabase/tests/`. Cada migration tem o irmão `.verify.sql`, a reversão em `supabase/rollback/` e a linha em `supabase/migrations/REGISTRO.json` (`npm run db:conferir`); a passada no banco aplica, reverte, reaplica, roda os testes e confere os tipos de `api` e a matriz de acesso. Convenções: `docs/banco/CONVENCOES.md`; como vai à produção: `docs/plano/APLICACAO-EM-PRODUCAO.md`.
