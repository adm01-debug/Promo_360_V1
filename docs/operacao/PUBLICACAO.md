# Publicação da tela e estado da produção

## Onde está

- **Tela:** `https://promo-360.adm01.workers.dev` (Cloudflare, site estático, sem custo; Q71). Publicada pela primeira vez em 23/12/2026, por ordem do dono.
- **Banco:** projeto Supabase `kpekxndkmnrpectktpbz`.

## Como publicar a tela de novo

Na raiz do repositório, com Node 22 e o `wrangler` já autenticado na máquina:

```
VITE_SUPABASE_URL=https://kpekxndkmnrpectktpbz.supabase.co \
VITE_SUPABASE_PUBLISHABLE_KEY=<chave pública, a do .env.example> \
npm run build && npx tsx scripts/conferir-pacote.ts && npx wrangler deploy
```

- Só a URL e a chave pública entram no pacote. Nenhum segredo.
- `wrangler.jsonc` entrega o `index.html` para qualquer caminho (a tela usa rotas do navegador). Não criar `dist/404.html`.
- O comando antigo `wrangler pages deploy` não serve mais: o Pages passou a ser parte do Workers.
- Conferir depois: `/`, `/entrar` e `/painel/gravacao` respondem 200.

## O que foi aplicado em produção em 23/12/2026 (liberado pelo dono no chat)

- **Lotes F2-1, F2-2 e F2-3:** as 21 migrations de `supabase/migrations/`, em ordem, com a verificação de cada uma. Antes: Postgres 17.12, nenhuma tabela, nenhuma migration. Depois: 24 tabelas, todas com RLS; 2 unidades; 8 chaves jurídicas, nenhuma ligada; 62 parâmetros; nada em `public`.
- **Caminho usado:** API de gestão do Supabase (`/database/migrations`), porque o MCP oficial da sessão não enxerga este projeto. As versões gravadas no histórico do projeto são as do momento da aplicação, não as do nome do arquivo; os nomes batem.
- **API:** esquemas expostos = só `api`.
- **Autenticação:** cadastro público desligado; autenticador (TOTP) ligado; endereço do site = o da tela publicada; redirecionamentos permitidos: `/entrar` e `/entrar/definir-senha`.
- **Etapa 007 (troca das credenciais expostas em 23/12):** o dono decidiu não trocar. A trava que ela impunha à aplicação em produção foi retirada por decisão dele.

## Não verificado

- Entrada de ponta a ponta com usuário real (depende do fluxo de definir senha e do convite do dono).
- Cópia de segurança externa do banco (etapa 008): ainda não existe.
