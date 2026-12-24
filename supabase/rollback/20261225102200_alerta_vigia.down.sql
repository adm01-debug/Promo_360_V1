-- Desfaz 20261225102200_alerta_vigia.sql.
select cron.unschedule(jobname) from cron.job where jobname = 'vigia-avisos';
drop function if exists alerta.vigiar(timestamptz);
delete from alerta.entrega where tipo = 'vigia';
delete from alerta.pendencia where causa like 'vigia:%';
select set_config('p360.motivo', 'reversão da etapa 104', false);
delete from config.parametro where chave in ('motor.vigia_prazo_entrega_min', 'motor.vigia_resumo_tolerancia_min');
select set_config('p360.motivo', '', false);
