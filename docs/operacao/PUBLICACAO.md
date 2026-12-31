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
- Conferir depois: `/`, `/entrar` e `/painel/gravacao` respondem 200, e o nome do arquivo `assets/index-….js` na página é o do `dist/`. Logo depois do envio a borda ainda pode entregar a página anterior por alguns segundos.
- Aba que já estava aberta procura arquivos da versão anterior; `src/versaoNova.ts` recarrega a página uma vez quando isso acontece.

## O que foi aplicado em produção em 23/12/2026 (liberado pelo dono no chat)

- **Lotes F2-1, F2-2 e F2-3:** as 21 migrations de `supabase/migrations/`, em ordem, com a verificação de cada uma. Antes: Postgres 17.12, nenhuma tabela, nenhuma migration. Depois: 24 tabelas, todas com RLS; 2 unidades; 8 chaves jurídicas, nenhuma ligada; 62 parâmetros; nada em `public`.
- **Caminho usado:** API de gestão do Supabase (`/database/migrations`), porque o MCP oficial da sessão não enxerga este projeto. As versões gravadas no histórico do projeto são as do momento da aplicação, não as do nome do arquivo; os nomes batem.
- **API:** esquemas expostos = só `api`.
- **Autenticação:** cadastro público desligado; autenticador (TOTP) ligado; endereço do site = o da tela publicada; redirecionamentos permitidos: `/entrar` e `/entrar/definir-senha`.
- **Etapa 007 (troca das credenciais expostas em 23/12):** o dono decidiu não trocar. A trava que ela impunha à aplicação em produção foi retirada por decisão dele.

## O que mais foi aplicado em 23/12/2026 (liberado pelo dono no chat)

- **Lote F2-4 (fichas dos painéis pelo banco):** `20261224000000_config_ficha_painel` e `20261224000100_carga_fichas_painel`, nessa ordem, com a verificação de cada uma. Depois: 13 fichas em `config.ficha_painel`; `api.painel(p_painel)` recusa quem não entrou (401 pela API pública, conferido). Tela republicada em seguida.
- O dono entrou com senha e autenticador em 23/12 (usuário master único). O convite enviado antes a outro endereço foi cancelado.
- **Lotes F3-1, F3-2 e F3-3 (entrada de dados):** as 17 migrations `2026122320*`, em ordem, com a verificação de cada uma. Depois: 40 migrations no projeto; 11 tabelas em `ingestao`, todas com RLS; 18 fontes em `aguardando_implantacao`; rotinas `saude-fontes` e `limpeza-ingestao` ativas; nenhuma rotina de coleta ligada. Informado pelo agente coordenador; este registro não foi conferido no banco por quem o escreveu.
- **Edge `receber-aviso`:** publicada, sem segredos de produtor configurados: responde 405 a GET e 401 `assinatura_invalida` a POST sem assinatura.
- **Registro em dia:** `supabase/migrations/REGISTRO.json` (`aplicada_em_producao` = 2026-12-23 nas 40 migrations), `docs/plano/APLICACAO-EM-PRODUCAO.md` e a tabela de lotes do `PROGRESSO.md` foram atualizados na PR da F4.

## Motor de indicadores (F4), aplicado em 23/12/2026 (liberado pelo dono no chat)

- **Migrations:** 25, lotes F4-1 a F4-4, com o md5 conferido e a verificação de cada uma. Conferido no banco depois: 65 migrations, 719 indicadores, 274 regras, 55 tabelas e nenhuma sem RLS, nada em `public`, 9 rotinas ativas, nenhuma fonte ligada, nenhum aviso enviado.
- **Tela:** republicada com o motor (PR #24). Sem login, `api.semaforo` responde 401.
- **Edge functions `enviar-aviso` e `resumo-diario`:** código e teste em `supabase/functions/`; **não publicadas** (faltam a porta do Zapp e o aval do dono ao texto do resumo). Segredos que elas leem (só os nomes): `ENVIAR_AVISO_CHAVE`, `ZAPP_ALERTAS_URL`, `ZAPP_ALERTAS_SEGREDO`, `RESUMO_DIARIO_CHAVE`; no Vault do banco, `promo360_edge_enviar_aviso`.
- **Porta de envio do Zapp:** existe no repositório do Zapp (`external-send-message`; contrato em `docs/integracoes/canal-mensagens-zapp.md` de lá) e a `enviar-aviso` fala esse contrato. `ZAPP_ALERTAS_URL` é o endereço dela e `ZAPP_ALERTAS_SEGREDO` é a chave do projeto do Promo 360 (cabeçalho `x-cron-secret`). Falta o dono: cadastrar o projeto e gerar a chave no Zapp, gravar os segredos e publicar. Até lá todo aviso fica só no painel (`aguardando_porta`, "sem canal"). Não verificado: chamada real à porta e telefone dos destinatários no espelho do Zapp.
- **E-mail:** a porta só manda WhatsApp. Aviso do canal e-mail não é entregue a ela e fica "sem canal"; o envio por e-mail ainda não existe. **Conferido no código do Zapp em 29/12/2026** (`Zapp_Web_V2`, `origin/main` em `38e3e5e08bf`): `supabase/functions/external-send-message/index.ts` grava `channel: "whatsapp"` fixo (linhas 978 e 1066) e envia pelo `evoFetch`/Evolution; não há ramo de e-mail, e a busca por `resend|smtp|sendgrid|mailgun|sendEmail` não acha nada no arquivo. No mesmo repositório existe `supabase/functions/send-email`, mas ele é o convite de membro do Zapp: remetente e texto fixos no servidor, `.strict()` recusando `to`/`subject`/`html` livres, e exige JWT de admin/supervisor — **não serve como canal de aviso**. Portanto o canal e-mail do Promo 360 continua **aguardando sistema dono** (Zapp), não é defeito deste repositório.
- **Decisão a confirmar pelo dono:** o texto enviado não leva valores (o resumo vai só como aviso com o link do painel), porque a porta copia a mensagem para a caixa de atendimento do Zapp. Mandar os números por WhatsApp exige o aval do dono.

## Administração, papéis de aviso e etapa do pedido, 25/12/2026 (liberado pelo dono no chat)

- **Migrations:** 3 (`docs/plano/APLICACAO-EM-PRODUCAO.md`). Tela republicada a partir da main; as rotas respondem 200 e, sem login, a API responde 401.

## Endereço definitivo conferido em 29/12/2026 (etapa 246)

Conferido de fora, com `curl`, contra o endereço publicado:

| Caminho | Resultado |
| --- | --- |
| `/` | HTTP/2 200, `content-length: 452` |
| `/entrar` | HTTP/2 200 |
| `/painel/7` | HTTP/2 200 |

Cabeçalhos que vieram em `/`: `strict-transport-security: max-age=31536000`,
`content-security-policy` com `default-src 'none'`, `connect-src` limitado a
`https://kpekxndkmnrpectktpbz.supabase.co` e ao `wss://` do mesmo projeto,
`base-uri 'none'`, `form-action 'self'` e `frame-ancestors 'none'`,
`referrer-policy: no-referrer`, `x-content-type-options: nosniff`,
`x-frame-options: DENY`, `permissions-policy` negando câmera, microfone,
localização, pagamento e USB, e `server: cloudflare`.

**Pendência 7 do `AGENTS.md` (regra de rota única): fechada.** É a etapa 011.
O caminho escolhido foi a opção (b) do plano — a hospedagem devolve o
`index.html` para qualquer caminho — e não a cópia `dist/404.html`. Quem
garante isso é o `wrangler.jsonc` (`assets.not_found_handling:
"single-page-application"`); por isso `dist/404.html` não pode existir, e
`scripts/conferir-pacote.ts` reprova a publicação se ele aparecer. Os três
endereços acima respondendo 200 são a prova de que a regra vale em produção,
inclusive em caminho fundo como `/painel/7`.

## Versão publicada aparece no rodapé (etapa 246)

O rodapé da casca mostra `versao <commit> · <data>`. A informação é colada no
pacote pelo `vite.config.ts` (`define.__VERSAO_PUBLICADA__`, lido de
`git rev-parse --short HEAD` no momento do build) e saiu do `src/versaoPublicada.ts`.
Sem `git` na hora do build, o valor vira `desenvolvimento` — se o rodapé mostrar
isso em produção, a publicação saiu errada.

Conferir depois de publicar:

```
curl -s https://promo-360.adm01.workers.dev/assets/index-<hash>.js | grep -o 'versao [a-f0-9]\{7\}'
git -C <repositório> rev-parse --short origin/main
```

Os dois valores têm de bater. O `data-versao` do elemento no DOM tem o mesmo
texto, o que dá para ver em qualquer navegador com o inspetor. Quando a aba
estreita está recolhida, o texto continua no DOM com `sr-only`, para leitor de
tela e para conferência — não sumir.

## Não verificado

- Entrada de ponta a ponta com usuário real (depende do fluxo de definir senha e do convite do dono).
- Cópia de segurança externa do banco (etapa 008): ainda não existe.
