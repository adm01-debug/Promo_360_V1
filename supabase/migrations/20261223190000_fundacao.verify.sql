-- Verifica 20261223190000_fundacao.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 9 then 'ok: nove esquemas da espinha'
            else 'FALHOU: esperados 9 esquemas, achados ' || count(*) end
from pg_namespace
where nspname in ('nucleo','acesso','config','ingestao','medida','alerta','previsao','cruzamento','api');

select case when count(*) = 3 then 'ok: pg_cron, pg_net e supabase_vault instaladas'
            else 'FALHOU: esperadas 3 extensões, achadas ' || count(*) end
from pg_extension where extname in ('pg_cron','pg_net','supabase_vault');

select case when not bool_or(has_schema_privilege('anon', nspname, 'USAGE'))
            then 'ok: anon sem USAGE nos nove esquemas'
            else 'FALHOU: anon tem USAGE em ' || string_agg(nspname, ', ') filter (where has_schema_privilege('anon', nspname, 'USAGE')) end
from pg_namespace
where nspname in ('nucleo','acesso','config','ingestao','medida','alerta','previsao','cruzamento','api');

select case when bool_and(has_schema_privilege('authenticated', nspname, 'USAGE') and not has_schema_privilege('authenticated', nspname, 'CREATE'))
            then 'ok: authenticated só com USAGE nos nove esquemas'
            else 'FALHOU: authenticated sem USAGE ou com CREATE em algum dos nove esquemas' end
from pg_namespace
where nspname in ('nucleo','acesso','config','ingestao','medida','alerta','previsao','cruzamento','api');

select case when count(*) = 0 then 'ok: anon e authenticated sem privilégio próprio no esquema public'
            else 'FALHOU: anon ou authenticated ainda tem privilégio próprio no esquema public' end
from pg_namespace n, lateral aclexplode(n.nspacl) a
where n.nspname = 'public' and a.grantee in ('anon'::regrole, 'authenticated'::regrole);

select case when count(*) = 0 then 'ok: objeto novo em public não nasce liberado a anon nem a authenticated'
            else 'FALHOU: privilégio padrão em public ainda libera anon ou authenticated' end
from pg_default_acl d, lateral aclexplode(d.defaclacl) a
where d.defaclnamespace = 'public'::regnamespace and d.defaclrole = current_user::regrole
  and a.grantee in ('anon'::regrole, 'authenticated'::regrole);

select case when count(*) = 0 then 'ok: public sem tabela'
            else 'FALHOU: ' || count(*) || ' tabela(s) em public' end
from pg_tables where schemaname = 'public';

select case when has_function_privilege('authenticated', 'acesso.exige_aal2()', 'EXECUTE')
             and not has_function_privilege('anon', 'acesso.exige_aal2()', 'EXECUTE')
            then 'ok: acesso.exige_aal2() executável por authenticated e não por anon'
            else 'FALHOU: privilégio de acesso.exige_aal2() fora do esperado' end;

select case when exists (
         select 1 from pg_proc p
         where p.oid = 'acesso.exige_aal2()'::regprocedure and p.proconfig @> array['search_path=""'])
            then 'ok: acesso.exige_aal2() com search_path vazio'
            else 'FALHOU: acesso.exige_aal2() sem search_path vazio' end;
