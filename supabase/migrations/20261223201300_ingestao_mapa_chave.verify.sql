-- Verifica 20261223201300_ingestao_mapa_chave.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select rowsecurity from pg_tables where schemaname = 'ingestao' and tablename = 'mapa_chave')
            then 'ok: ingestao.mapa_chave com RLS ligada' else 'FALHOU: ingestao.mapa_chave sem RLS ou ausente' end;

select case when count(*) = 0 then 'ok: ingestao.mapa_chave sem coluna de nome, CPF ou e-mail'
            else 'FALHOU: coluna de dado pessoal em ingestao.mapa_chave: ' || string_agg(column_name, ', ') end
from information_schema.columns
where table_schema = 'ingestao' and table_name = 'mapa_chave' and column_name ~ '(nome|cpf|email|telefone)';

select case when (select string_agg(column_name, ', ' order by ordinal_position) from information_schema.columns
                  where table_schema = 'ingestao' and table_name = 'mapa_chave')
                 = 'tipo, fonte, chave_na_fonte, chave_mestra, origem, valido_desde'
            then 'ok: colunas de mapa_chave: tipo, fonte, chave_na_fonte, chave_mestra, origem, valido_desde'
            else 'FALHOU: colunas de mapa_chave fora do esperado' end;

select case when (select prosrc like '%resolver_chave%' from pg_proc where oid = 'ingestao.recorte_resolvido(text,jsonb)'::regprocedure)
             and not has_function_privilege('authenticated', 'ingestao.resolver_chave(text,text,text)', 'EXECUTE')
            then 'ok: recorte_resolvido resolve as chaves pelo mapa; resolver_chave fechada aos papéis da API'
            else 'FALHOU: recorte_resolvido ainda é o mínimo da etapa 070 ou resolver_chave está aberta' end;
