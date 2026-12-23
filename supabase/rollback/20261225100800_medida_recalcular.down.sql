-- Desfaz 20261225100800_medida_recalcular.sql. Perde o registro das rodadas; os valores ficam.
select cron.unschedule(jobname) from cron.job where jobname = 'recalculo-medidas';
create or replace function ingestao.rotinas_com_falha()
returns table (rotina text, motivo text, ultima_ok timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with rotinas as (
    select j.jobid, j.jobname::text as rotina, f.codigo as fonte, f.ligada_em
    from cron.job j
    left join ingestao.fonte f on 'coleta-' || f.codigo = j.jobname
    where j.jobname like 'coleta-%' or j.jobname in ('saude-fontes', 'limpeza-ingestao')
  ), ultimas as (
    select r.jobid,
           (select max(d.start_time) from cron.job_run_details d where d.jobid = r.jobid) as ultimo_inicio,
           (select max(d.end_time) from cron.job_run_details d where d.jobid = r.jobid and d.status = 'succeeded') as ultima_ok,
           (select count(*) from (
              select d.status from cron.job_run_details d
              where d.jobid = r.jobid and d.status in ('succeeded', 'failed')
              order by d.runid desc limit 2) u
            where u.status = 'failed') as falhas_nas_duas_ultimas
    from rotinas r
  )
  select r.rotina,
         case when u.falhas_nas_duas_ultimas >= 2 then 'duas_falhas_seguidas' else 'sem_execucao_em_3_min' end,
         u.ultima_ok
  from rotinas r join ultimas u using (jobid)
  where u.falhas_nas_duas_ultimas >= 2
     or (r.fonte is not null and r.ligada_em < clock_timestamp() - interval '3 minutes'
         and coalesce(u.ultimo_inicio, '-infinity') < clock_timestamp() - interval '3 minutes');
$$;
drop function if exists medida.recalcular(timestamptz);
drop function if exists medida.consolidar(timestamptz);
select set_config('p360.motivo', 'reversão da etapa 092', false);
delete from config.politica_retencao where objeto = 'medida.rodada';
delete from config.parametro where chave = 'medida.rodada_aviso_s';
select set_config('p360.motivo', '', false);
drop table if exists medida.rodada;
