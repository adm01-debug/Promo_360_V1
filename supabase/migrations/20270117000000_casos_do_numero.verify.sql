-- Verifica 20270117000000_casos_do_numero.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select relrowsecurity from pg_class where oid = 'medida.caso'::regclass) and not has_table_privilege('authenticated', 'medida.caso', 'SELECT')
             and not has_table_privilege('anon', 'medida.caso', 'SELECT') then 'ok: casos só pela função' else 'FALHOU: tabela de casos aberta' end;
select case when has_function_privilege('authenticated', 'api.casos(integer, text, jsonb, jsonb, integer)', 'EXECUTE')
             and not has_function_privilege('anon', 'api.casos(integer, text, jsonb, jsonb, integer)', 'EXECUTE')
             and not has_function_privilege('authenticated', 'medida.guardar_casos(text, bigint, jsonb, timestamptz)', 'EXECUTE')
            then 'ok: só quem entrou lê e ninguém grava por fora' else 'FALHOU: acesso aos casos' end;
select case when pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%medida.guardar_casos%'
             and pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%nucleo.guardar_cadastros%'
             and pg_get_functiondef('ingestao.validar_carga(jsonb, text)'::regprocedure) like '%''casos''%'
            then 'ok: a coleta lê os casos e segue lendo os cadastros' else 'FALHOU: a coleta não lê os casos' end;
