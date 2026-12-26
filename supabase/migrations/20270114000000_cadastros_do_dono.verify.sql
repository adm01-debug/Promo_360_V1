-- Verifica 20270114000000_cadastros_do_dono.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select count(*) from unnest(array['empresas', 'unidades', 'setores', 'cargos', 'pessoas', 'postos', 'coberturas', 'escalas', 'feriados', 'termos']) b
                  where nucleo.campos_do_cadastro(b) is not null) = 10 and nucleo.campos_do_cadastro('salarios') is null
            then 'ok: os dez cadastros, e só eles' else 'FALHOU: lista de cadastros diferente' end;
select case when pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%nucleo.guardar_cadastros%'
             and pg_get_functiondef('ingestao.processar_carga(bigint)'::regprocedure) like '%previsao.guardar_livro%'
             and pg_get_functiondef('ingestao.validar_carga(jsonb, text)'::regprocedure) like '%''cadastros''%'
            then 'ok: a coleta lê os cadastros e segue lendo o livro' else 'FALHOU: a coleta não lê os cadastros' end;
select case when not has_function_privilege('authenticated', 'nucleo.guardar_cadastros(text, bigint, jsonb, timestamptz)', 'EXECUTE')
             and not has_function_privilege('anon', 'nucleo.guardar_cadastros(text, bigint, jsonb, timestamptz)', 'EXECUTE')
            then 'ok: ninguém grava cadastro por fora da coleta' else 'FALHOU: cadastro gravável por fora' end;
