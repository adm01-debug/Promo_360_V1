-- Verifica 20261223200400_ingestao_coletar.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select prosecdef and proconfig @> array['search_path=""'] from pg_proc
                  where oid = 'ingestao.coletar(text)'::regprocedure)
             and not has_function_privilege('authenticated', 'ingestao.coletar(text)', 'EXECUTE')
             and not has_function_privilege('service_role', 'ingestao.coletar(text)', 'EXECUTE')
            then 'ok: ingestao.coletar dentro do padrão e fechada aos papéis da API'
            else 'FALHOU: ingestao.coletar fora do padrão' end;

select case when to_regprocedure('net.http_get(text,jsonb,jsonb,integer)') is not null
            then 'ok: net.http_get com a assinatura esperada (pg_net ' || (select extversion from pg_extension where extname = 'pg_net') || ')'
            else 'FALHOU: net.http_get(text,jsonb,jsonb,integer) não existe nesta versão do pg_net' end;

select case when count(*) = 0 then 'ok: nenhuma coleta registrada guarda cabeçalho de autorização'
            else 'FALHOU: ' || count(*) || ' coleta(s) com texto de autorização no erro' end
from ingestao.execucao_coleta where erro ~* '(bearer|authorization)';
