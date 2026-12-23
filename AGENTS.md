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

## Verificação antes da PR

Não há CI: o comando único é `npm run verificar`, e a saída (a tabela passo × resultado × duração) vai colada na PR.

- Passos, em ordem, parando no primeiro erro: `typecheck`, `lint`, `test`, `conferir-contraste` (contraste dos pares de cor de `src/design/tokens.css` nos dois temas), `build`, `conferir-pacote` (nenhum texto de ficha em `dist/`), `gitleaks detect --config .gitleaks.toml`, `verificar:migrations`, verificação das fichas, `catalogo:conferir` e `conferir-progresso`.
- `verificar:migrations` confere cada arquivo de `supabase/migrations/`: nome `AAAAMMDDHHMMSS_slug.sql`; toda tabela com `enable row level security`, `grant` e `create policy` no mesmo arquivo; toda função `security definer` com `set search_path = ''`; nenhum objeto em `public`. Depois aplica tudo do zero no banco descartável (`scripts/db/subir.sh`) e roda `supabase/tests/`.
- Ferramenta ausente (gitleaks, Docker) é **erro**, com a instrução de instalação. Passo nunca é "pulado".
- Ambiente local e banco descartável: `docs/plano/AMBIENTE.md`.

## Regras deste sistema

- **As fichas são a especificação vigente**: `docs/paineis/fichas/NN.json`. A tela de cada painel é desenhada a partir da ficha. `src/paineis/fichas.ts` guarda o formato e a conferência; quem entrega a ficha à tela é `src/dados/fonteDasFichas.ts` (`obterFicha(n)`): em desenvolvimento lê `docs/`; no pacote de produção o texto das fichas **não entra** e o painel mostra "aguardando implantação" até o banco servir a ficha (`api.painel(n)`). Mudou o painel → mude a ficha; o teste confere as 13.
- **Código de indicador e de alerta vem do catálogo gerado**, nunca escrito à mão: indicador `Pnn.Fx.Iyy`, número de entrada `Pnn.E.yy`, alerta `A-Pnn-Gg-yy` (`G0` = lista `alertas`). Mudou a ficha → `npm run catalogo:gerar` e os arquivos gerados entram na mesma PR. `docs/paineis/catalogo/codigos.json` é a trava: código atribuído nunca muda nem é reaproveitado; item retirado fica `aposentado`. Renomear um item aposenta o código antigo e cria outro.
- **Sem mock, sem número inventado, sem dado de negócio fixo no código.** Onde não há dado, a tela mostra "sem dado" em cinza. Cinza nunca vira verde.
- Cada número mostra de onde veio e a hora da atualização. Indicador ganha dado real em PR própria, lendo do sistema dono.
- **Nenhuma informação sai do sistema**: não crie exportar, baixar, copiar tudo ou imprimir.
- O painel não cria usuário: a pessoa nasce no Departamento Pessoal; aqui o dono só define o que cada uma vê. Todos entram com confirmação em duas etapas.
- **Sem workflow em `.github/`** enquanto o dono não aprovar (repositório privado, custo zero). Rode `npm run verificar` na máquina antes da PR e cole a saída.
- Cores só pelos tokens de `src/index.css`. Destaque em preto/neutro; a cor da marca fica só no logotipo.

## Pendências abertas (registradas aqui, não espalhadas no código)

Cada pendência tem a etapa do `docs/plano/PLANO.md` que a resolve; o andamento fica em `docs/plano/PROGRESSO.md`.

1. **Quem vê qual painel** — `src/auth/permissoes.ts`. O banco ainda não tem tabela de perfis e permissões: hoje todo usuário que entrou com as duas etapas vê os 13 painéis e a administração. Falta a migration (com RLS) e trocar as duas funções desse arquivo: liberação por usuário (Q8, Q14, Q52), Rentabilidade só para o dono e o Coordenador Comercial (Q53), administração só para o dono e o desenvolvedor (Q50). A regra precisa valer no banco, não só na tela. **Resolve:** etapas 046 e 047 (banco) e 050 (tela lê as permissões do banco).
2. **Duas etapas no banco** — a tela exige a segunda etapa, mas toda tabela futura precisa exigir o mesmo na RLS (`aal2`), senão a exigência é só visual. **Resolve:** etapas 035 e 045.
3. **Empresas emissoras** — `src/casca/filtros.ts`. O seletor só oferece "Todas as empresas": a lista das três emissoras (Q54) ainda não tem fonte. **Resolve:** etapas 037 (tabela), 121 (carga pelo Finance) e 028 (seletor no topo).
4. **Fichas dentro do pacote da tela** — o texto das fichas (definições e regras de alerta) não vai mais no pacote público (`scripts/conferir-pacote.ts` confere). Falta o dono confirmar a escolha (`docs/decisoes/0006-fichas-fora-do-pacote.md`) e o banco passar a servir a ficha a quem entrou. **Resolve:** etapa 010 (decisão) e as etapas de painel da F6 e da F7 (`api.painel(n)`).
5. **Perda do autenticador** — não há tela de recuperação; hoje a troca é feita pelo dono ou pelo desenvolvedor no console do Supabase. **Resolve:** etapas 048 e 058.
6. **Logotipo oficial** — a marca na tela é provisória e neutra (`src/casca/Marca.tsx`). **Resolve:** etapa 016.
7. **Hospedagem** — decidida pelo dono (Q71): Cloudflare, sem custo (`docs/decisoes/0007-hospedagem.md`). A regra "toda rota abre o `index.html`" é o padrão do Cloudflare Pages enquanto não houver `404.html` na raiz do pacote (`scripts/conferir-pacote.ts` confere). Falta publicar. **Resolve:** etapa 246, só depois da pendência 4.
