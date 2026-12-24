-- Verifica 20261228000500_consumidor_de_avisos.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when exists (select 1 from cron.job where jobname = 'processar-avisos-recebidos')
            then 'ok: rotina consumidora agendada' else 'FALHOU: avisos recebidos sem consumidor' end;
