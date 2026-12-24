-- Verifica 20261228000500_consumidor_de_avisos.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when exists (select 1 from cron.job where jobname = 'processar-avisos-recebidos')
            then 'ok: rotina consumidora agendada' else 'FALHOU: avisos recebidos sem consumidor' end;
select case when pg_get_functiondef('ingestao.registrar_evento(uuid,text,text,text,timestamp with time zone,text,jsonb)'::regprocedure) like '%{dados,nome}%'
            then 'ok: o nome do feriado não recusa o aviso' else 'FALHOU: feriado recusado como dado pessoal' end;
