-- Verifica 20270113000000_termo_por_pessoa.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select relrowsecurity from pg_class where oid = 'nucleo.termo_ciencia_ref'::regclass) and not has_table_privilege('anon', 'nucleo.termo_ciencia_ref', 'SELECT')
            then 'ok: assinaturas protegidas' else 'FALHOU: assinaturas sem proteção' end;
select case when (select count(*) from pg_policies where schemaname = 'medida' and tablename in ('valor_atual', 'serie_diaria') and policyname = 'leitura_por_painel' and qual like '%pessoa_liberada(indicador, recorte_id)%') = 2
            then 'ok: número por pessoa exige o termo dela' else 'FALHOU: número por pessoa sem o termo' end;
select case when (select count(*) from (values ('api.comparar_pessoas(integer, text[], jsonb, jsonb)'), ('api.linha_do_dia(text, date)'), ('api.opcoes_filtro(integer, text, jsonb)'), ('alerta.avaliar(timestamptz)')) f(n)
                  where pg_get_functiondef(f.n::regprocedure) like '%acesso.termo_assinado%') = 4
            then 'ok: comparação, linha do dia, filtro e alerta exigem o termo' else 'FALHOU: há leitura por pessoa sem o termo' end;
select case when has_function_privilege('authenticated', 'api.termos_pendentes(text, text[])', 'EXECUTE') and not has_function_privilege('anon', 'api.termos_pendentes(text, text[])', 'EXECUTE')
             and has_function_privilege('authenticated', 'api.administracao_chaves()', 'EXECUTE') and not has_function_privilege('anon', 'api.administracao_chaves()', 'EXECUTE')
            then 'ok: só quem entrou consulta os termos' else 'FALHOU: acesso às leituras dos termos' end;
