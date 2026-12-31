-- Etapa 247 · lote F11-1 · rotina parada no horário vira falha: resumo-8h e vigia-avisos entram em "Rotina automática com falha"
-- Verificação: 20270122000000_rotinas_no_horario.verify.sql · Reversão: supabase/rollback/20270122000000_rotinas_no_horario.down.sql
-- ingestao.rotinas_com_falha() ganha um terceiro motivo, 'nao_rodou_no_horario', para as duas rotinas
-- de horário fixo: o resumo das 7h (dias úteis, tolerância motor.vigia_resumo_tolerancia_min depois de
-- resumo.hora) e o vigia-avisos (a cada 15 min, tolerância motor.vigia_prazo_entrega_min).
-- Só acusa quem já rodou alguma vez (há histórico no cron.job_run_details) e cujo agendamento ainda
-- é o esperado; rotina nova ou com grade alterada não gera alarme falso. Os dois motivos anteriores
-- (duas_falhas_seguidas e sem_execucao_em_3_min) não mudam. A base de tempo (p_agora) fica exposta
-- numa sobrecarga para o teste; nenhum papel de tela a executa.

create or replace function ingestao.rotinas_com_falha(p_agora timestamptz)
returns table (rotina text, motivo text, ultima_ok timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with rotinas as (
    select j.jobid, j.jobname::text as rotina, f.codigo as fonte, f.ligada_em, j.schedule as grade
    from cron.job j
    left join ingestao.fonte f on 'coleta-' || f.codigo = j.jobname
  ), horas as (
    select (select (p.valor #>> '{}')::time from config.parametro p where p.chave = 'resumo.hora') as hora_resumo,
           coalesce((select config.valor_numerico('motor.vigia_resumo_tolerancia_min')), 15) as tol_resumo,
           coalesce((select config.valor_numerico('motor.vigia_prazo_entrega_min')), 15) as tol_vigia
  ), ultimas as (
    select r.jobid, r.rotina, r.fonte, r.ligada_em, r.grade,
           (select max(d.start_time) from cron.job_run_details d where d.jobid = r.jobid) as ultimo_inicio,
           (select max(d.end_time) from cron.job_run_details d where d.jobid = r.jobid and d.status = 'succeeded') as ultima_ok,
           (select count(*) from (
              select d.status from cron.job_run_details d
              where d.jobid = r.jobid and d.status in ('succeeded', 'failed')
              order by d.runid desc limit 2) u
            where u.status = 'failed') as falhas_nas_duas_ultimas
    from rotinas r
  ), avaliadas as (
    select u.*,
           case
             when u.rotina = 'resumo-8h' and u.grade = '0 10 * * 1-5' then (
               select max(d.data_hora)
               from (
                 select ((u.ultimo_inicio at time zone 'America/Sao_Paulo')::date - g.dia) + h.hora_resumo as data_hora
                 from generate_series(0, 10) g(dia)
               ) d
               where nucleo.eh_dia_util(d.data_hora::date, null)
                 and (d.data_hora at time zone 'America/Sao_Paulo') + make_interval(mins => h.tol_resumo::integer) <= p_agora
             )
             when u.rotina = 'vigia-avisos' and u.grade = '*/15 * * * *' then
               u.ultimo_inicio + interval '15 minutes' + make_interval(mins => h.tol_vigia::integer)
           end as prazo
    from ultimas u cross join horas h
  )
  select a.rotina,
         case when a.falhas_nas_duas_ultimas >= 2 then 'duas_falhas_seguidas'
              when a.fonte is not null then 'sem_execucao_em_3_min'
              else 'nao_rodou_no_horario' end,
         a.ultima_ok
  from avaliadas a
  where a.falhas_nas_duas_ultimas >= 2
     or (a.fonte is not null and a.ligada_em < p_agora - interval '3 minutes'
         and coalesce(a.ultimo_inicio, '-infinity') < p_agora - interval '3 minutes')
     or (a.ultimo_inicio is not null and a.prazo is not null
         and a.prazo <= p_agora
         and coalesce(a.ultima_ok, '-infinity') < a.prazo);
$$;
revoke execute on function ingestao.rotinas_com_falha(timestamptz) from public;

create or replace function ingestao.rotinas_com_falha()
returns table (rotina text, motivo text, ultima_ok timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select r.rotina, r.motivo, r.ultima_ok from ingestao.rotinas_com_falha(clock_timestamp()) r;
$$;
revoke execute on function ingestao.rotinas_com_falha() from public;

comment on function ingestao.rotinas_com_falha() is
  'Rotinas agendadas do Promo 360 com falha: duas falhas seguidas, coleta sem execução nos últimos 3 minutos ou rotina de horário fixo (resumo-8h, vigia-avisos) que não rodou no horário esperado; com a última vez que funcionaram.';
comment on function ingestao.rotinas_com_falha(timestamptz) is
  'Mesma lista de ingestao.rotinas_com_falha(), medida em p_agora; exposta para teste.';
