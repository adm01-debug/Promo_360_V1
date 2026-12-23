# Modelo de migration

Toda mudança de banco nasce como três arquivos, na mesma PR. Regras completas: `docs/banco/CONVENCOES.md`.

| Arquivo | Onde | O que é |
|---|---|---|
| `AAAAMMDDHHMMSS_nome.sql` | `supabase/migrations/` | a mudança |
| `AAAAMMDDHHMMSS_nome.verify.sql` | `supabase/migrations/` | o irmão de verificação: só lê; cada linha devolve `ok: …` ou `FALHOU: motivo` |
| `AAAAMMDDHHMMSS_nome.down.sql` | `supabase/rollback/` | a reversão |

## A migration

```sql
-- Etapa NNN · lote FN-N · o que muda e por quê, em uma frase.
-- Verificação: AAAAMMDDHHMMSS_nome.verify.sql · Reversão: supabase/rollback/AAAAMMDDHHMMSS_nome.down.sql

create table esquema.tabela (
  id uuid primary key default gen_random_uuid()
  -- colunas
);
comment on table esquema.tabela is 'Para que serve, em português.';

alter table esquema.tabela enable row level security;

grant select on table esquema.tabela to authenticated;
grant select, insert, update, delete on table esquema.tabela to service_role;

-- Toda tabela: a policy restritiva das duas etapas e pelo menos uma permissiva com a regra de negócio.
create policy duas_etapas on esquema.tabela as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_de_quem_pode on esquema.tabela for select to authenticated
  using (acesso.usuario_ativo());
```

## O irmão de verificação

```sql
-- Verifica AAAAMMDDHHMMSS_nome.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('esquema.tabela') is not null
            then 'ok: esquema.tabela existe' else 'FALHOU: esquema.tabela não existe' end;
```

## A reversão

```sql
-- Desfaz AAAAMMDDHHMMSS_nome.sql. Diga aqui se algum dado é perdido ao reverter.
drop table if exists esquema.tabela;
```

## Antes de abrir a PR

```
npm run db:registrar          # grava nome, md5, lote e etapa em REGISTRO.json
npm run db:subir && npm run db:aplicar -- --ida-volta && npm run db:testar
npm run db:tipos              # só se mexeu no esquema api
npm run db:matriz             # só se mexeu em supabase/tests/rls/matriz.sql
npm run db:derrubar
```
