-- Confere o ambiente do banco descartável: papéis do Supabase e extensões que o plano usa.
-- Roda com: scripts/db/subir.sh testar
begin;

create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog;

select plan(6);

select has_role('anon', 'existe o papel anon');
select has_role('authenticated', 'existe o papel authenticated');
select has_role('service_role', 'existe o papel service_role');

select ok(
  exists (select 1 from pg_catalog.pg_available_extensions where name = 'pg_cron'),
  'extensão pg_cron disponível'
);
select ok(
  exists (select 1 from pg_catalog.pg_available_extensions where name = 'pg_net'),
  'extensão pg_net disponível'
);
select ok(
  exists (select 1 from pg_catalog.pg_available_extensions where name = 'pgtap'),
  'extensão pgtap disponível'
);

select * from finish();

rollback;
