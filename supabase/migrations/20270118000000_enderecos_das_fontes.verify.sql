-- Verifica 20270118000000_enderecos_das_fontes.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select count(*) from information_schema.columns where table_schema = 'ingestao' and table_name = 'fonte' and column_name in ('url_fila', 'url_tarefas', 'enderecos_em')) = 3
            then 'ok: os endereços têm onde ficar' else 'FALHOU: colunas dos endereços' end;
select case when has_function_privilege('authenticated', 'api.enderecos_das_fontes()', 'EXECUTE') and not has_function_privilege('anon', 'api.enderecos_das_fontes()', 'EXECUTE')
             and not has_function_privilege('authenticated', 'ingestao.guardar_enderecos(text, bigint, jsonb, timestamptz)', 'EXECUTE')
            then 'ok: só quem entrou lê e ninguém grava por fora' else 'FALHOU: acesso aos endereços' end;
select case when pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%ingestao.guardar_enderecos%'
             and pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%medida.guardar_casos%'
             and pg_get_functiondef('ingestao.validar_carga(jsonb, text)'::regprocedure) like '%''enderecos''%'
            then 'ok: a coleta lê os endereços e segue lendo os casos' else 'FALHOU: a coleta não lê os endereços' end;
