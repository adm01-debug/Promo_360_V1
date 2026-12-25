-- Verifica 20270112000000_livro_de_previsoes.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select count(*) from previsao.catalogo) = 20 then 'ok: 20 previsões no catálogo' else 'FALHOU: catálogo de previsões incompleto' end;
select case when (select count(*) from pg_trigger where tgname = 'so_linha_nova' and tgrelid in ('previsao.leitura'::regclass, 'previsao.acerto'::regclass) and tgenabled = 'O') = 2
            then 'ok: o livro recusa alterar e apagar' else 'FALHOU: falta o gatilho que protege o livro' end;
select case when not exists (select 1 from information_schema.role_table_grants where table_schema = 'previsao' and grantee in ('anon', 'authenticated', 'service_role') and privilege_type <> 'SELECT')
            then 'ok: ninguém escreve no livro por fora da função' else 'FALHOU: há papel com escrita direta no livro' end;
select case when pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%previsao.guardar_livro%'
             and pg_get_functiondef('ingestao.validar_carga(jsonb, text)'::regprocedure) like '%''previsoes'', ''acertos''%'
            then 'ok: a coleta lê os blocos previsoes e acertos' else 'FALHOU: a coleta não lê o livro' end;
select case when has_function_privilege('authenticated', 'api.previsoes(integer, text)', 'EXECUTE') and not has_function_privilege('anon', 'api.previsoes(integer, text)', 'EXECUTE')
             and has_function_privilege('authenticated', 'api.previsao_confianca()', 'EXECUTE') and not has_function_privilege('anon', 'api.previsao_confianca()', 'EXECUTE')
            then 'ok: só quem entrou lê as previsões' else 'FALHOU: acesso às leituras de previsão' end;
