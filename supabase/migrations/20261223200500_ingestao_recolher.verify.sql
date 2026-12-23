-- Verifica 20261223200500_ingestao_recolher.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select prosecdef and proconfig @> array['search_path=""'] from pg_proc
                  where oid = 'ingestao.recolher_respostas()'::regprocedure)
             and not has_function_privilege('authenticated', 'ingestao.recolher_respostas()', 'EXECUTE')
            then 'ok: ingestao.recolher_respostas dentro do padrão' else 'FALHOU: ingestao.recolher_respostas fora do padrão' end;

select case when (select count(*) from information_schema.columns
                  where table_schema = 'net' and table_name = '_http_response'
                    and column_name in ('id', 'status_code', 'content', 'timed_out', 'error_msg')) = 5
            then 'ok: net._http_response com as colunas esperadas' else 'FALHOU: net._http_response mudou de formato nesta versão do pg_net' end;

select case when count(*) = 0 then 'ok: nenhuma coleta pendente além de 2 × o tempo limite (mais a folga de uma rodada)'
            else 'FALHOU: ' || count(*) || ' coleta(s) pendente(s) há tempo demais' end
from ingestao.execucao_coleta e join ingestao.fonte f on f.codigo = e.fonte
where e.resultado = 'pendente'
  and e.disparada_em < now() - make_interval(secs => 2 * f.tempo_limite_ms / 1000.0 + 120);
