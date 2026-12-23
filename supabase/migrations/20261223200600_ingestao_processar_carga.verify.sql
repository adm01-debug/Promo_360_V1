-- Verifica 20261223200600_ingestao_processar_carga.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select prosecdef and proconfig @> array['search_path=""'] from pg_proc
                  where oid = 'ingestao.processar_carga(bigint)'::regprocedure)
             and not has_function_privilege('authenticated', 'ingestao.processar_carga(bigint)', 'EXECUTE')
            then 'ok: ingestao.processar_carga dentro do padrão' else 'FALHOU: ingestao.processar_carga fora do padrão' end;

select case when count(*) = 0 then 'ok: toda coleta ok tem contagem de aceitos e recusados e a hora do dado'
            else 'FALHOU: ' || count(*) || ' coleta(s) ok sem contagem ou sem gerado_em' end
from ingestao.execucao_coleta
where resultado = 'ok' and (itens_aceitos is null or itens_rejeitados is null or gerado_em is null or sinal_de_vida is null);

select case when count(*) = 0 then 'ok: nenhuma coleta com erro deixou item aceito'
            else 'FALHOU: ' || count(*) || ' item(ns) aceito(s) de coleta que não terminou ok' end
from ingestao.item_aceito i join ingestao.execucao_coleta e on e.id = i.execucao_id
where e.resultado not in ('ok', 'pendente');
