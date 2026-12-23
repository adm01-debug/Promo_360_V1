# Ambiente local

Como subir a tela e testar migration e RLS na própria máquina, **sem encostar em produção**.

## Tela

```
nvm use                      # Node 22 (arquivo .nvmrc)
npm ci
cp .env.example .env.local   # só a URL e a chave pública (VITE_* é público)
npm run dev
```

`node -v` precisa começar com `v22`. Em máquina com outro Node na frente do `PATH`, use `nvm use` antes de qualquer comando.

## Banco descartável

Postgres local em contêiner, com dados em memória. Serve para aplicar as migrations do zero e rodar os testes de banco. Não guarda nada: ao derrubar, some.

| Comando | O que faz |
|---|---|
| `npm run db:subir` | cria o contêiner `promo360-descartavel` (Postgres do Supabase em `127.0.0.1:54329`) e o `promo360-descartavel-rest` (PostgREST em `127.0.0.1:54330`, expondo só o esquema `api`) |
| `npm run db:aplicar` | aplica, em ordem de nome, as migrations de `supabase/migrations/` que ainda faltam e roda os irmãos `.verify.sql`; falha se alguma linha devolver `FALHOU` |
| `npm run db:aplicar -- --ida-volta` | em banco recém-criado: aplica, verifica, reverte tudo por `supabase/rollback/`, confere que não sobrou objeto, reaplica e verifica |
| `npm run db:testar` | roda `supabase/tests/**/*.sql` (pgTAP) e `**/*.sh`; falha com `not ok`, erro de SQL ou arquivo sem plano. Aceita arquivos: `npm run db:testar -- supabase/tests/rls/matriz.sql` |
| `npm run db:conferir` | sem banco: nome, cabeçalho, irmão de verificação, reversão e md5 de cada migration contra `supabase/migrations/REGISTRO.json` |
| `npm run db:registrar` | grava no registro as migrations novas ou ainda não aplicadas em produção |
| `npm run db:tipos` / `db:tipos:conferir` | gera `src/dados/banco.tipos.ts` do esquema `api` do banco local / reprova se estiver diferente |
| `npm run db:matriz` / `db:matriz:conferir` | gera `docs/banco/MATRIZ-DE-ACESSO.md` de `supabase/tests/rls/matriz.sql` / reprova se estiver diferente |
| `npm run db:derrubar` | remove os dois contêineres (só os do harness) |

Os nomes antigos continuam valendo (`scripts/db/subir.sh subir | aplicar | testar | derrubar`). `npm run verificar` faz o ciclo inteiro sozinho.

- **Trava:** os scripts recusam `DB_HOST`/`PGHOST` diferente de `localhost` e qualquer `DATABASE_URL`, `DB_URL`, `SUPABASE_DB_URL` ou `PGSERVICE`. Produção nunca recebe migration por aqui (`docs/plano/APLICACAO-EM-PRODUCAO.md`).
- **Dois bancos ao mesmo tempo** (dois agentes na mesma máquina): `PROMO360_PG_NOME`, `PROMO360_PG_PORTA` e `PROMO360_REST_PORTA` mudam nome e portas.
- **Harness:** `supabase/tests/harness/` (compose e preparo), `supabase/tests/_apoio/` (esquema `teste`: `teste.entrar_como(uuid, 'aal1'|'aal2')`, `teste.entrar('<personagem>')`, `teste.sair()`). O esquema `teste` e o `auth.jwt()` de apoio existem só no banco descartável, nunca em migration.
- **Imagem:** `supabase/postgres:17.12.0.012` (Postgres 17.12). Troca pontual: variável `PROMO360_PG_IMAGEM`.
- **Versão do projeto oficial: NÃO VERIFICADO.** As etapas 003 e 033 foram executadas sem nenhum acesso ao banco oficial. O projeto foi criado em 23/12/2026 e os projetos novos do Supabase nascem em Postgres 17; a conferência por consulta somente leitura (`select version()`) é o passo 2 do "Antes" de `docs/plano/APLICACAO-EM-PRODUCAO.md`, feito no lote F2-1.
- **Papéis e extensões:** a imagem traz `anon`, `authenticated` e `service_role` e tem `pg_cron`, `pg_net` e `pgtap` disponíveis; `supabase/tests/000_ambiente.sql` confere.
- **Senha:** gerada na hora, só dentro do contêiner; não existe em arquivo. Os comandos rodam por `docker exec`, como o papel `postgres` (o mesmo que aplica migration no Supabase); o preparo do harness roda como `supabase_admin`.
- **Docker real:** nesta máquina há um atalho em `~/.local/bin/docker` que troca `docker run --name` por um banco num serviço compartilhado. O script pede o Docker de verdade com `SKIP_DOCKER_SHIM=1`, o desvio que o próprio atalho documenta. Para olhar o contêiner à mão: `SKIP_DOCKER_SHIM=1 docker ps --filter name=promo360-descartavel`.

## Entrada de dados (Fase 3): simulador e medição

Tudo roda contra o banco descartável. Nenhuma chamada sai para sistema da casa.

| Comando | O que faz |
|---|---|
| `npm run simulador` | sobe o simulador de fonte (`ferramentas/simulador-fonte/`, com LEIAME próprio): responde a porta `indicadores-360` nos modos boa, vazia, lenta, erro 500, inválida, fora de ordem, repetida e silêncio, e serve os casos de contrato |
| `ferramentas/simulador-fonte/medir.sh [minutos]` | liga duas fontes de teste no banco descartável, deixa as rotinas do `pg_cron` coletarem de verdade pelo `pg_net` e imprime coletas, disparos no mesmo segundo, idade do dado e saúde. Ao terminar, remove o que criou. Resultado guardado em `docs/validacao/idade-do-dado.md` |
| `npm run db:testar -- supabase/tests/contrato/081_contrato.sh` | roda os casos de contrato (`supabase/tests/contrato/casos/*.json`) por `ingestao.processar_carga`; os mesmos arquivos são conferidos contra o esquema JSON em `src/dados/contrato.test.ts` |

- **Edge function `receber-aviso`:** o código fica em `supabase/functions/receber-aviso/` e **não é publicado por aqui**. O teste local roda o handler no Node (`index.test.ts`, dentro do `npm run test`) e contra o PostgREST do banco descartável (`supabase/tests/ingestao/075_receber_aviso.sh`).
- **Cópia do kit de eventos:** `supabase/functions/_shared/promo-tarefas/` vem do repositório do kit por `vendor-sync` e não se edita à mão. O arquivo `.promo-tarefas.lock` que o `vendor-sync` grava fica só na máquina (está no `.gitignore`): com ele, `node scripts/check-promo-tarefas.mjs` confere que a cópia não foi alterada.
- **Simulador e contêiner:** o `pg_net` roda dentro do contêiner, então o simulador escuta no endereço da máquina na rede do contêiner (os scripts descobrem sozinhos com `docker inspect`).

## Supabase CLI: só local

Permitido, sempre contra a máquina: `supabase start`, `supabase stop`, `supabase functions serve`, `supabase migration new` e `supabase gen types typescript --schema api --remote=<endereço do banco local>` (é o que `npm run db:tipos` roda; no CLI 3 a opção `--remote` é só o nome de "banco por endereço" e o script só passa `127.0.0.1`). O CLI é dependência de desenvolvimento do projeto (`supabase`, em `package.json`).

**Lista proibida** (falam com o projeto oficial ou apagam banco):

- `supabase link`
- `supabase login`
- `supabase db push`
- `supabase db reset` contra banco remoto (`--linked` ou `--db-url`)
- qualquer SQL direto no projeto oficial; produção é só leitura para diagnóstico, e DDL só chega lá por migration em PR, com liberação do dono

Segredo nenhum entra em script, `.env.example`, commit ou PR.
