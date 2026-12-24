-- Desfaz 20261225102100_alerta_lista_presenca.sql. Perde o registro das listas já enfileiradas.
select cron.unschedule(jobname) from cron.job where jobname = 'lista-presenca';
drop function if exists alerta.enviar_listas_presenca(timestamptz);
drop function if exists alerta.montar_lista_presenca(uuid, date, uuid);
delete from alerta.entrega where tipo = 'lista_presenca';
drop table if exists alerta.lista_presenca_enviada;
