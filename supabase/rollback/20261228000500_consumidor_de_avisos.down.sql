-- Desfaz 20261228000500_consumidor_de_avisos.sql.
select cron.unschedule('processar-avisos-recebidos');
drop function ingestao.processar_eventos();
delete from alerta.pendencia where causa = 'avisos:sem_tratamento';
