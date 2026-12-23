-- Desfaz 20261223201200_ingestao_saude_rotina.sql. Para a rotina saude-fontes; nenhum dado é perdido.
select cron.unschedule(jobname) from cron.job where jobname = 'saude-fontes';
drop function if exists ingestao.rodar_saude();
drop function if exists ingestao.rotinas_com_falha();
