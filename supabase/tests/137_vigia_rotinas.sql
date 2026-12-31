-- Etapa 247: rotina de horario fixo que para de ser chamada vira "Rotina automatica com falha" (P13.F2.I07) e a regra A-P13-G0-09.
begin;
set local search_path = extensions, pg_catalog;
select plan(8);

select pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
select pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));

-- Limpa so o que este teste suja; o rollback restaura tudo.
delete from alerta.atencao;
delete from alerta.pendencia;
delete from alerta.entrega;
delete from alerta.condicao_pendente;
delete from alerta.ocorrencia;
delete from alerta.resumo_enviado;
delete from ingestao.item_aceito;
delete from ingestao.ultimo_aplicado;
delete from medida.valor_atual;
delete from medida.serie_diaria;

-- Historico de execucao das duas rotinas: apaga so as linhas delas (o rollback devolve).
delete from cron.job_run_details d
 where d.jobid in (select jobid from cron.job where jobname in ('resumo-8h', 'vigia-avisos'));

-- Base de tempo fixa: terca-feira 2027-01-05, 08:30 em Sao Paulo (dia util).
-- A ultima execucao das duas foi dois dias antes, e o historico delas esta vazio no meio.
create temp table t_agora as select timestamptz '2027-01-05 08:30-03' as agora;
create temp table t_jobs as
  select jobname::text as nome, jobid from cron.job where jobname in ('resumo-8h', 'vigia-avisos');

-- 1) Sem historico, rotina de horario fixo nao acusa (rotina nova nao gera alarme falso).
select is(
  (select count(*) from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina in ('resumo-8h', 'vigia-avisos')),
  0::bigint,
  'sem historico nao acusa'
);

-- 2) resumo-8h sem execucao desde sexta 07:00: passou das 07:15 de terca -> nao_rodou_no_horario.
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, 900001, 'succeeded', timestamptz '2027-01-01 07:00-03', timestamptz '2027-01-01 07:00:05-03'
  from t_jobs where nome = 'resumo-8h';
-- vigia-avisos parou 08:00 (30 min antes de agora, acima de 15 + 15).
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, 900001, 'succeeded', timestamptz '2027-01-05 08:00-03', timestamptz '2027-01-05 08:00:02-03'
  from t_jobs where nome = 'vigia-avisos';

select is(
  (select motivo from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'resumo-8h'),
  'nao_rodou_no_horario',
  'resumo-8h parado acusa nao_rodou_no_horario'
);
select is(
  (select motivo from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'vigia-avisos'),
  'nao_rodou_no_horario',
  'vigia-avisos parado acusa nao_rodou_no_horario'
);

-- 3) A regra ligada: o numero P13.F2.I07 sobe com o total de rotinas com falha e a regra A-P13-G0-09 dispara.
update ingestao.saude_fonte set rotina_parada = false;
select ingestao.rodar_saude();
select is(
  (select count(*) from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina in ('resumo-8h', 'vigia-avisos') and r.motivo = 'nao_rodou_no_horario'),
  2::bigint,
  'as duas rotinas de horario entram na lista'
);
select ok(
  (select (select valor_num from medida.valor_atual where indicador = 'P13.F2.I07') is not null
     and (select valor_num from medida.valor_atual where indicador = 'P13.F2.I07') >= 2),
  'P13.F2.I07 conta as rotinas com falha'
);

-- 4) Com execucao de sucesso dentro do prazo, a rotina deixa de acusar.
-- (Os casos de tempo sao medidos com p_agora; aqui so o resumo recebe um sucesso recente.)
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, 900002, 'succeeded', timestamptz '2027-01-05 07:00-03', timestamptz '2027-01-05 07:00:05-03'
  from t_jobs where nome = 'resumo-8h';
select is(
  (select count(*) from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'resumo-8h'),
  0::bigint,
  'resumo que rodou no horario nao acusa'
);

-- 5) Porem, se a ultima execucao do resumo e recente mas falhou duas vezes, continua sendo duas_falhas_seguidas.
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, 900003, 'failed', timestamptz '2027-01-05 07:15-03', timestamptz '2027-01-05 07:15:02-03'
  from t_jobs where nome = 'resumo-8h';
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, 900004, 'failed', timestamptz '2027-01-05 07:30-03', timestamptz '2027-01-05 07:30:02-03'
  from t_jobs where nome = 'resumo-8h';
select is(
  (select motivo from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'resumo-8h'),
  'duas_falhas_seguidas',
  'falha aberta continua com prioridade'
);

select * from finish();
rollback;
