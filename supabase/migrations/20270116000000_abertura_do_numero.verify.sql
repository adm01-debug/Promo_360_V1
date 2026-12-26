-- Verifica 20270116000000_abertura_do_numero.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select count(*) from (values ('api.serie(integer, text, jsonb, integer)'), ('api.dimensoes_do_numero(integer, text)'), ('api.abertura(integer, text, text, jsonb, jsonb, integer)')) f(n)
                  where has_function_privilege('authenticated', f.n, 'EXECUTE') and not has_function_privilege('anon', f.n, 'EXECUTE')) = 3
            then 'ok: só quem entrou abre um número' else 'FALHOU: acesso às três leituras' end;
select case when pg_get_functiondef('api.abertura(integer, text, text, jsonb, jsonb, integer)'::regprocedure) like '%lista_de_pessoas_liberada%'
             and pg_get_functiondef('api.abertura(integer, text, text, jsonb, jsonb, integer)'::regprocedure) like '%termo_assinado%'
             and pg_get_functiondef('medida.lista_de_pessoas_liberada(medida.indicador)'::regprocedure) like '%comparacao_entre_pessoas%'
            then 'ok: lista por pessoa atrás da chave e do termo' else 'FALHOU: lista por pessoa sem trava' end;
select case when not has_function_privilege('authenticated', 'medida.conferir_abertura(integer, text)', 'EXECUTE')
             and not has_function_privilege('authenticated', 'medida.lista_de_pessoas_liberada(medida.indicador)', 'EXECUTE')
             and not has_function_privilege('authenticated', 'medida.chave_na_dimensao(medida.recorte, text)', 'EXECUTE')
            then 'ok: apoios fechados' else 'FALHOU: apoio aberto' end;
