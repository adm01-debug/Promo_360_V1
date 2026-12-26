-- Verifica 20270119000000_canal_anonimo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns where table_schema = 'medida' and table_name = 'aviso_anonimo') = 'mes,desfecho,quantidade,gerado_em'
             and not has_table_privilege('authenticated', 'medida.aviso_anonimo', 'SELECT') then 'ok: nenhuma coluna identifica quem avisou' else 'FALHOU: colunas ou acesso do canal' end;
select case when has_function_privilege('authenticated', 'api.canal_anonimo(integer)', 'EXECUTE') and not has_function_privilege('anon', 'api.canal_anonimo(integer)', 'EXECUTE')
             and not has_function_privilege('authenticated', 'medida.guardar_avisos(text, bigint, jsonb, timestamptz)', 'EXECUTE')
            then 'ok: só quem entrou lê e ninguém grava por fora' else 'FALHOU: acesso ao canal' end;
select case when pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%medida.guardar_avisos%'
             and pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%ingestao.guardar_enderecos%'
             and pg_get_functiondef('ingestao.validar_carga(jsonb, text)'::regprocedure) like '%medida.sem_identidade%'
             and pg_get_functiondef('medida.guardar_casos(text, bigint, jsonb, timestamptz)'::regprocedure) like '%medida.sem_identidade%'
            then 'ok: a coleta lê o canal e recusa detalhe dele' else 'FALHOU: a coleta não protege o canal' end;
