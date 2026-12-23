# 0007 — Hospedagem da tela

- **Estado:** decidida
- **Data:** 2026-12-23
- **Quem decidiu:** dono (Q71, `docs/MELHORIAS-E-DECISOES.md`, seção 1; completa a Q69 e revê a Q17)
- **Etapas afetadas:** 010, 011, 246 (publicação)

## Contexto

A tela é um site estático (Vite): o `npm run build` gera a pasta `dist/` e alguém precisa servi-la. O dono tinha dito "GitHub" (Q69). O repositório é privado e a conta é pessoal.

Conferido na documentação oficial em 23/12/2026:

| O que | Onde está escrito | Endereço consultado |
|---|---|---|
| "If the account that owns the repository uses GitHub Free or GitHub Free for organizations, the repository must be public." | GitHub Docs, criar um site do GitHub Pages | https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site |
| "GitHub Pages sites are publicly available on the internet, even if the repository for the site is private" | mesmo endereço | idem |
| Cloudflare Pages, plano gratuito: 500 publicações por mês, 1 por vez, até 20.000 arquivos por site, 25 MiB por arquivo | Cloudflare Docs, limites do Pages | https://developers.cloudflare.com/pages/platform/limits/ |
| Envio direto da pasta pronta, sem ligação com o Git: `npx wrangler pages deploy <pasta>`. Projeto criado por envio direto não pode ser ligado ao Git depois | Cloudflare Docs, Direct Upload | https://developers.cloudflare.com/pages/get-started/direct-upload/ |
| "If Pages cannot find a static asset or a custom `404.html` for a request, it falls back to the root `index.html`." e "A top-level `404.html` disables the fallback" | Cloudflare Docs, como o Pages serve as páginas | https://developers.cloudflare.com/pages/configuration/serving-pages/ |

## Opções

| Opção | Custo mensal | O que exige | Risco |
|---|---|---|---|
| (a) GitHub Pages | plano pago da conta (GitHub Pro ou superior); valor **não conferido** nesta etapa | assinar o plano; publicar por Actions ou por branch | o site fica aberto a quem tiver o endereço, mesmo com o repositório privado |
| (b) Cloudflare Pages | US$ 0 (plano gratuito) | conta na Cloudflare; `dist/` enviado da máquina com `wrangler pages deploy`, sem minutos de Actions | site também é público por endereço; por isso o texto das fichas não pode estar no pacote (etapa 010). Termos de uso comercial do plano gratuito não verificados (`docs/CUSTO-MENSAL.md`) |
| (c) Tornar o repositório público | US$ 0 | — | **não recomendada:** expõe a especificação inteira (fichas, regras de alerta, plano) |

## Decisão

**Opção (b): Cloudflare, sem custo, com o código privado.** Decisão do dono em 23/12/2026, registrada como Q71.

## Consequência

- **Regra de rota única (pendência 7 do `AGENTS.md`):** a tela usa rotas do navegador, então abrir direto `/painel/gravacao` precisa entregar o `index.html`. No Cloudflare Pages isso é o comportamento padrão **desde que não exista um `404.html` na raiz do site**. Por isso **não há arquivo de regra a criar** (nem `public/_redirects`, nem `public/404.html`), e `scripts/conferir-pacote.ts` passa a falhar se aparecer um `dist/404.html`.
- Conferido na máquina: com `npm run preview`, `GET /painel/gravacao`, `/entrar` e `/administracao` devolvem 200 com o `index.html`.
- **O que a publicação exige no Supabase** (etapa 246): em Autenticação → configuração de endereços, o endereço do site (Site URL) passa a ser o endereço definitivo da tela, e a lista de endereços de retorno (Redirect URLs) ganha esse endereço. No ambiente de publicação entram só `VITE_SUPABASE_URL` e a chave pública.
- **Ordem obrigatória:** a etapa 010 (fichas fora do pacote público) precisa estar `feita` antes de qualquer publicação, porque o site é público por endereço.
- A Cloudflare hoje indica "Workers Static Assets" para sites estáticos novos; a escolha entre Pages e Workers é feita na etapa 246, com a documentação daquela data.
- **Nenhum serviço foi criado nesta etapa:** sem conta, projeto ou publicação. A publicação é a etapa 246 (F11).
