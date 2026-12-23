-- Guardas de catálogo: rodam em toda etapa de banco. Conferem o que nenhuma migration pode quebrar.
-- Roda com: npm run db:testar
begin;
set local search_path = extensions, pg_catalog;

select plan(12);

create temp table nossos on commit drop as
select oid, nspname::text as esquema from pg_namespace
where nspname in ('nucleo','acesso','config','ingestao','medida','alerta','previsao','cruzamento','api');

select is((select count(*) from nossos), 9::bigint, 'os nove esquemas da espinha existem');

select is(
  (select count(*) from pg_extension where extname in ('pg_cron','pg_net','supabase_vault')),
  3::bigint, 'pg_cron, pg_net e supabase_vault instaladas');

select is(
  (select coalesce(string_agg(esquema, ', ' order by esquema), '')
   from nossos where has_schema_privilege('anon', oid, 'USAGE')),
  '', 'anon sem USAGE em nenhum dos nove esquemas');

select is(
  (select coalesce(string_agg(n.esquema || '.' || c.relname, ', ' order by 1), '')
   from pg_class c join nossos n on n.oid = c.relnamespace
   where c.relkind in ('r','p') and not c.relrowsecurity),
  '', 'toda tabela dos nove esquemas tem RLS ligada');

-- Policy restritiva que chama acesso.exige_aal2(), valendo para todos os comandos e todos os papéis.
select is(
  (select coalesce(string_agg(n.esquema || '.' || c.relname, ', ' order by 1), '')
   from pg_class c join nossos n on n.oid = c.relnamespace
   where c.relkind in ('r','p')
     and not exists (
       select 1 from pg_policy p
       where p.polrelid = c.oid and not p.polpermissive and p.polcmd = '*' and p.polroles = '{0}'
         and pg_get_expr(p.polqual, p.polrelid) like '%acesso.exige_aal2()%'
         and pg_get_expr(p.polwithcheck, p.polrelid) like '%acesso.exige_aal2()%')),
  '', 'toda tabela tem a policy restritiva duas_etapas (acesso.exige_aal2)');

select is(
  (select coalesce(string_agg(n.esquema || '.' || p.proname, ', ' order by 1), '')
   from pg_proc p join nossos n on n.oid = p.pronamespace
   where not coalesce(p.proconfig @> array['search_path=""'], false)),
  '', 'toda função dos nove esquemas tem search_path vazio');

select is(
  (select coalesce(string_agg(n.esquema || '.' || p.proname, ', ' order by 1), '')
   from pg_proc p join nossos n on n.oid = p.pronamespace
   where has_function_privilege('anon', p.oid, 'EXECUTE')),
  '', 'nenhuma função executável por anon (nem por PUBLIC)');

select is(
  (select coalesce(string_agg(n.esquema || '.' || c.relname, ', ' order by 1), '')
   from pg_class c join nossos n on n.oid = c.relnamespace
   where c.relkind in ('r','p','v','m','S')
     and (has_table_privilege('anon', c.oid, 'SELECT') or has_any_column_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE')
          or (c.relkind <> 'S' and has_table_privilege('anon', c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE')))),
  '', 'anon sem privilégio em tabela, view ou sequência');

select is(
  (select coalesce(string_agg(n.esquema || '.' || c.relname, ', ' order by 1), '')
   from pg_class c join nossos n on n.oid = c.relnamespace
   where c.relkind = 'v' and not coalesce(c.reloptions @> array['security_invoker=true'], false)),
  '', 'toda view é security_invoker');

select is((select count(*) from pg_tables where schemaname = 'public'), 0::bigint, 'public sem tabela');

-- Etapa 038: o núcleo não guarda dado pessoal além do nome de exibição.
select is(
  (select count(*) from information_schema.columns
   where table_schema = 'nucleo' and column_name ~ '(cpf|email|telefone|salario|endereco|saude|nascimento)'),
  0::bigint, 'nenhuma coluna de dado pessoal em nucleo');

-- Etapa 051: toda tabela de config registra alteração (menos o próprio histórico, que é só acréscimo).
select is(
  (select coalesce(string_agg('config.' || c.relname, ', ' order by 1), '')
   from pg_class c
   where c.relnamespace = to_regnamespace('config') and c.relkind in ('r','p') and c.relname <> 'historico_alteracao'
     and not exists (
       select 1 from pg_trigger t
       where t.tgrelid = c.oid and not t.tgisinternal and t.tgfoid = to_regproc('config.registrar_alteracao'))),
  '', 'toda tabela de config tem o gatilho de histórico');

select * from finish();
rollback;
