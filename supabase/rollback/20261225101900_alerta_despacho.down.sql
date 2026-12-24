-- Desfaz 20261225101900_alerta_despacho.sql. Não perde a fila; os avisos param de ser despachados.
select cron.unschedule(jobname) from cron.job where jobname = 'enviar-avisos';
drop function if exists api.registrar_envio_de_aviso(bigint, text, text);
drop function if exists api.proximo_lote_de_avisos(integer);
drop function if exists alerta.despachar_fila();
drop function if exists alerta.escalar();
drop function if exists alerta.registrar_envio(bigint, text, text);
drop function if exists alerta.proximo_lote(integer);
select set_config('p360.motivo', 'reversão da etapa 101', false);
delete from config.parametro where chave in ('motor.enviar_aviso_url', 'motor.aviso_tentativas', 'motor.link_do_painel');
select set_config('p360.motivo', '', false);
drop table if exists alerta.modelo_aviso;
