-- Desfaz 20261223200700_ingestao_agenda.sql. Remove as rotinas coleta-<fonte> (a coleta para); nenhum dado é perdido.
select cron.unschedule(jobname) from cron.job where jobname like 'coleta-%';
drop trigger if exists reagendar_coletas on ingestao.fonte;
drop function if exists ingestao.reagendar_ao_mudar_fonte();
drop function if exists ingestao.agendar_coletas();
drop function if exists ingestao.aguardar_coleta(text);
drop function if exists ingestao.rodar_coleta(text);
