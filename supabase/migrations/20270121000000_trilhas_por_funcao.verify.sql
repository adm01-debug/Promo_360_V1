-- Verifica 20270121000000_trilhas_por_funcao.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when exists (select 1 from information_schema.columns where table_schema = 'config' and table_name = 'regra_posto' and column_name = 'trilhas')
            then 'ok: a regra guarda as trilhas' else 'FALHOU: coluna trilhas' end;
select case when pg_get_functiondef('api.admin_definir_regra_posto(jsonb, text)'::regprocedure) like '%trilhas%'
             and pg_get_function_result('api.administracao_regras_posto()'::regprocedure) like '%trilhas text[]%'
            then 'ok: a administração grava e lê as trilhas' else 'FALHOU: gravação ou leitura sem as trilhas' end;
select case when has_function_privilege('authenticated', 'api.administracao_regras_posto()', 'EXECUTE')
             and not has_function_privilege('anon', 'api.administracao_regras_posto()', 'EXECUTE')
            then 'ok: só quem entrou consulta as regras' else 'FALHOU: acesso à leitura das regras' end;
