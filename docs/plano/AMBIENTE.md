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
| `scripts/db/subir.sh subir` | cria o contêiner `promo360-descartavel` em `127.0.0.1:54329` |
| `scripts/db/subir.sh aplicar` | roda, em ordem de nome, cada arquivo de `supabase/migrations/` com `psql -v ON_ERROR_STOP=1` |
| `scripts/db/subir.sh testar` | roda `supabase/tests/*.sql` com pgTAP; falha se houver `not ok`, erro de SQL ou arquivo sem plano |
| `scripts/db/subir.sh derrubar` | remove o contêiner |

- **Imagem:** `supabase/postgres:17.12.0.012` (Postgres 17.12). Troca pontual: variável `PROMO360_PG_IMAGEM`.
- **Versão do projeto oficial: NÃO VERIFICADO.** A etapa 003 foi executada sem nenhum acesso ao banco oficial. O projeto foi criado em 23/12/2026 e os projetos novos do Supabase nascem em Postgres 17; a etapa 033 confere por consulta somente leitura (`select version()`) e fixa a mesma versão maior.
- **Papéis e extensões:** a imagem traz `anon`, `authenticated` e `service_role` e tem `pg_cron`, `pg_net` e `pgtap` disponíveis; `supabase/tests/000_ambiente.sql` confere.
- **Senha:** gerada na hora, só dentro do contêiner; não existe em arquivo. Os comandos rodam por `docker exec`, como o papel `postgres` (o mesmo que aplica migration no Supabase).
- **Docker real:** nesta máquina há um atalho em `~/.local/bin/docker` que troca `docker run --name` por um banco num serviço compartilhado. O script pede o Docker de verdade com `SKIP_DOCKER_SHIM=1`, o desvio que o próprio atalho documenta. Para olhar o contêiner à mão: `SKIP_DOCKER_SHIM=1 docker ps --filter name=promo360-descartavel`.
- O harness completo (compose, `teste.entrar_como`, comandos `npm run db:*`, pasta `supabase/tests/harness/`) nasce na etapa 033; aqui está só o mínimo.

## Supabase CLI: só local

Permitido, sempre contra a máquina: `supabase start`, `supabase stop`, `supabase functions serve`, `supabase migration new`.

**Lista proibida** (falam com o projeto oficial ou apagam banco):

- `supabase link`
- `supabase login`
- `supabase db push`
- `supabase db reset` contra banco remoto (`--linked` ou `--db-url`)
- qualquer SQL direto no projeto oficial; produção é só leitura para diagnóstico, e DDL só chega lá por migration em PR, com liberação do dono

Segredo nenhum entra em script, `.env.example`, commit ou PR.
