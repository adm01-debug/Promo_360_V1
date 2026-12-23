-- Verifica 20261223200700_ingestao_agenda.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when coalesce((select string_agg(jobname, ', ' order by jobname) from cron.job where jobname like 'coleta-%'), '')
               = coalesce((select string_agg('coleta-' || codigo, ', ' order by 'coleta-' || codigo) from ingestao.fonte
                           where ativa and tipo <> 'interna' and url_porta is not null), '')
            then 'ok: as rotinas coleta-<fonte> são exatamente as das fontes ativas ('
                 || (select count(*) from cron.job where jobname like 'coleta-%') || ')'
            else 'FALHOU: a agenda de coletas difere das fontes ativas' end;

select case when count(*) = 0 then 'ok: nenhuma rotina de coleta repetida' else 'FALHOU: rotina de coleta repetida' end
from (select jobname from cron.job where jobname like 'coleta-%' group by jobname having count(*) > 1) r;

select case when exists (select 1 from pg_trigger where tgrelid = 'ingestao.fonte'::regclass and tgname = 'reagendar_coletas' and not tgisinternal)
            then 'ok: gatilho que refaz a agenda ao mudar uma fonte' else 'FALHOU: gatilho reagendar_coletas ausente' end;

select case when (select extversion from pg_extension where extname = 'pg_cron') is not null
            then 'ok: pg_cron ' || (select extversion from pg_extension where extname = 'pg_cron')
            else 'FALHOU: pg_cron não instalado' end;
