-- Desfaz 20261225102000_alerta_resumo.sql. Perde o registro dos resumos já enfileirados.
select cron.unschedule(jobname) from cron.job where jobname = 'resumo-8h';
drop function if exists api.dados_do_resumo();
drop function if exists alerta.preparar_resumo(timestamptz);
drop function if exists alerta.dados_do_resumo(timestamptz);
drop function if exists alerta.numero_do_resumo(text, text, timestamptz);
delete from alerta.entrega where tipo = 'resumo';
drop table if exists alerta.resumo_enviado;
