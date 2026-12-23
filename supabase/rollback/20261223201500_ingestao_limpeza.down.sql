-- Desfaz 20261223201500_ingestao_limpeza.sql. Para a rotina de limpeza e PERDE o resumo diário das coletas.
-- O que a limpeza já removeu não volta.
select cron.unschedule(jobname) from cron.job where jobname = 'limpeza-ingestao';
drop function if exists ingestao.limpar();
drop function if exists ingestao.prazo_de_retencao(text);
drop table if exists ingestao.coleta_diaria;
select set_config('p360.motivo', 'reversão da etapa 083', false);
delete from config.politica_retencao where objeto in
  ('ingestao.item_aceito', 'ingestao.evento_recebido_corpo', 'ingestao.coleta_diaria', 'ingestao.uso_diario',
   'ingestao.ultimo_aplicado', 'net._http_response', 'cron.job_run_details');
select set_config('p360.motivo', '', false);
