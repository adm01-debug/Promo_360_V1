select case when count(*) = 1 then 'ok: resumo diário agendado para 10:00 UTC (07:00 de São Paulo), dias úteis'
            else 'FALHOU: rotina resumo-8h fora do horário' end
from cron.job where jobname = 'resumo-8h' and schedule = '0 10 * * 1-5';
