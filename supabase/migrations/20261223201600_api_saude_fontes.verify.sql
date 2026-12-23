-- Verifica 20261223201600_api_saude_fontes.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select reloptions @> array['security_invoker=true'] from pg_class where oid = to_regclass('api.saude_fontes'))
            then 'ok: api.saude_fontes roda com a permissão de quem consulta (security_invoker)'
            else 'FALHOU: api.saude_fontes ausente ou sem security_invoker' end;

select case when has_table_privilege('authenticated', 'api.saude_fontes', 'SELECT')
             and not has_table_privilege('anon', 'api.saude_fontes', 'SELECT')
             and not has_table_privilege('authenticated', 'api.saude_fontes', 'INSERT,UPDATE,DELETE')
            then 'ok: api.saude_fontes só leitura para authenticated; nada para anon'
            else 'FALHOU: privilégios de api.saude_fontes fora do esperado' end;

select case when (select count(*) from api.saude_fontes) = (select count(*) from ingestao.fonte)
            then 'ok: uma linha por fonte (' || (select count(*) from api.saude_fontes) || ')'
            else 'FALHOU: api.saude_fontes não tem uma linha por fonte' end;
