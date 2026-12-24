-- Verifica 20261225102000_alerta_resumo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: rotina resumo-8h às 11:00 UTC (08:00 de São Paulo), segunda a sexta'
            else 'FALHOU: rotina resumo-8h ausente ou em outro horário' end
from cron.job where jobname = 'resumo-8h' and schedule in ('0 11 * * 1-5', '0 10 * * 1-5'); -- o horário vigente é o da F4-5

select case when current_setting('cron.timezone', true) in ('GMT', 'UTC', 'Etc/UTC') or current_setting('cron.timezone', true) is null
            then 'ok: o pg_cron agenda em UTC (cron.timezone = ' || coalesce(current_setting('cron.timezone', true), 'padrão GMT') || ')'
            else 'FALHOU: cron.timezone = ' || current_setting('cron.timezone', true) || '; a agenda do resumo pressupõe UTC' end;

select case when prosrc !~* '(mensagens|contatos ativos|execu[cç][oõ]es de automa)' or prosrc ~* 'Q80 tirou'
            then 'ok: o resumo não traz mensagens, contatos ativos nem execuções de automação (Q80)'
            else 'FALHOU: número retirado pela Q80 presente em alerta.dados_do_resumo' end
from pg_proc where oid = 'alerta.dados_do_resumo(timestamptz)'::regprocedure;

select case when relrowsecurity then 'ok: alerta.resumo_enviado com RLS' else 'FALHOU: alerta.resumo_enviado sem RLS' end
from pg_class where oid = 'alerta.resumo_enviado'::regclass;
