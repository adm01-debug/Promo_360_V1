-- Verifica 20261228000600_api_estado_da_fonte.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select count(*) from pg_proc where oid in ('api.indicadores(integer,jsonb,jsonb)'::regprocedure, 'api.entrada(integer,jsonb,jsonb)'::regprocedure) and 'fonte_estado' = any (proargnames) and 'valido_ate' = any (proargnames)) = 2
            then 'ok: api.indicadores e api.entrada informam fonte_estado e valido_ate' else 'FALHOU: a api não informa o estado da fonte' end;
select case when has_function_privilege('authenticated', 'api.entrada(integer,jsonb,jsonb)', 'execute') and not has_function_privilege('anon', 'api.indicadores(integer,jsonb,jsonb)', 'execute')
            then 'ok: só a sessão autenticada chama' else 'FALHOU: permissão da api errada' end;
