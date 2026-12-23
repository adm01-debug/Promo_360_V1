-- Desfaz 20261225101000_medida_semaforo.sql. Perde a cor vigente e a data de entrada no amarelo (recalculadas na próxima rodada, com o envelhecimento recomeçando).
select cron.unschedule(jobname) from cron.job where jobname = 'semaforo-envelhecer';
select cron.schedule('recalculo-medidas', '* * * * *', 'select medida.recalcular();');
drop function if exists medida.calcular_semaforo(timestamptz);
drop function if exists medida.alertas_do_painel(integer, text);
drop table if exists medida.estado_semaforo;
drop table if exists medida.numero_chave;
