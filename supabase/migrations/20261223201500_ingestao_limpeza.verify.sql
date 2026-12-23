-- Verifica 20261223201500_ingestao_limpeza.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select schedule from cron.job where jobname = 'limpeza-ingestao') = '40 6 * * *'
             and (select count(*) from cron.job where jobname = 'limpeza-ingestao') = 1
            then 'ok: rotina limpeza-ingestao agendada uma vez por dia (06:40 UTC, 03:40 de São Paulo)'
            else 'FALHOU: rotina limpeza-ingestao ausente, repetida ou com outra agenda' end;

select case when count(*) = 10 then 'ok: os 10 prazos que a limpeza usa estão em config.politica_retencao: '
                 || string_agg(objeto || '=' || manter_dias, ', ' order by objeto)
            else 'FALHOU: faltam prazos em config.politica_retencao (achados: ' || count(*) || ' de 10)' end
from config.politica_retencao
where objeto in ('ingestao.item_aceito', 'ingestao.execucao_coleta', 'ingestao.rejeitado', 'ingestao.evento_recebido',
                 'ingestao.evento_recebido_corpo', 'ingestao.coleta_diaria', 'ingestao.uso_diario', 'ingestao.ultimo_aplicado',
                 'net._http_response', 'cron.job_run_details');

select case when (select prosrc !~ 'make_interval\(days => [0-9]' and prosrc !~ 'interval ''[0-9]+ days?'''
                  from pg_proc where oid = 'ingestao.limpar()'::regprocedure)
            then 'ok: ingestao.limpar sem prazo fixo no código' else 'FALHOU: ingestao.limpar com prazo fixo no código' end;

select case when (select rowsecurity from pg_tables where schemaname = 'ingestao' and tablename = 'coleta_diaria')
             and not has_function_privilege('authenticated', 'ingestao.limpar()', 'EXECUTE')
            then 'ok: ingestao.coleta_diaria com RLS; limpar fechada aos papéis da API'
            else 'FALHOU: coleta_diaria sem RLS ou limpar aberta' end;
