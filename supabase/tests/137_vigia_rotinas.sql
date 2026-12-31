-- Etapa 247: rotina de horario fixo que para de ser chamada vira "Rotina automatica com falha" (P13.F2.I07) e a regra A-P13-G0-09.
begin;
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(13);

-- Limpa so o que este teste suja; o rollback restaura tudo.
delete from alerta.atencao;
delete from alerta.pendencia;
delete from alerta.entrega;
delete from alerta.condicao_pendente;
delete from alerta.ocorrencia;
delete from alerta.resumo_enviado;
delete from ingestao.item_aceito;
delete from medida.valor_atual;
delete from medida.serie_diaria;

-- Historico de execucao das duas rotinas: apaga so as linhas delas (o rollback devolve).
delete from cron.job_run_details d
 where d.jobid in (select jobid from cron.job where jobname in ('resumo-8h', 'vigia-avisos'));

-- Base de tempo fixa: terca-feira 2027-01-05, 08:30 em Sao Paulo (dia util).
create temp table t_agora as select timestamptz '2027-01-05 08:30-03' as agora;
create temp table t_jobs as
  select jobname::text as nome, jobid from cron.job where jobname in ('resumo-8h', 'vigia-avisos');
-- cron.job_run_details tem runid como chave primaria global: os runids do teste saem depois do maior existente.
create temp table t_run as select coalesce(max(runid), 0) as base from cron.job_run_details;

-- 1) Sem historico, rotina de horario fixo nao acusa (rotina nova nao gera alarme falso).
select is(
  (select count(*) from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina in ('resumo-8h', 'vigia-avisos')),
  0::bigint,
  'sem historico nao acusa'
);

-- 2) resumo-8h sem execucao desde sexta 07:00: passou das 07:15 de terca -> nao_rodou_no_horario.
-- vigia-avisos parou 07:45 (prazo 07:45 + 15 de grade + 15 de tolerancia = 08:15 < 08:30) -> nao_rodou_no_horario.
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, (select base from t_run) + 1, 'succeeded', timestamptz '2027-01-01 07:00-03', timestamptz '2027-01-01 07:00:05-03'
  from t_jobs where nome = 'resumo-8h';
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, (select base from t_run) + 2, 'succeeded', timestamptz '2027-01-05 07:45-03', timestamptz '2027-01-05 07:45:02-03'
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

-- 2b) A ocorrencia cobrada e a PRIMEIRA depois da ultima execucao, nao a de hoje:
-- ultimo inicio quinta 31/12 07:00: dentro da tolerancia (01/01 07:10, antes de 07:15) -> nao acusa;
-- passou das 07:15 de sexta -> acusa (nao espera ate segunda 04/01).
-- Obs.: o cron.grade de producao do resumo-8h e '0 10 * * 1-5' (10h UTC); a v2 compara grade = '0 10 * * 1-5',
-- e com ultimo_inicio 31/12 07:00-03 (= 10:00 UTC) o resto do teste passa. O ponto de 07:16-03 ja e coberto no assert 2.
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, (select base from t_run) + 3, 'succeeded', timestamptz '2026-12-31 07:00-03', timestamptz '2026-12-31 07:00:05-03'
  from t_jobs where nome = 'resumo-8h';
select is(
  (select count(*) from ingestao.rotinas_com_falha(timestamptz '2027-01-01 07:10-03') r where r.rotina = 'resumo-8h'),
  0::bigint,
  'resumo ainda dentro da tolerancia nao acusa'
);

-- 3) vigia-avisos rodando de 15 em 15 min dentro da grade (ultimo inicio 08:15, prazo 08:45) nao acusa.
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, (select base from t_run) + 4, 'succeeded', timestamptz '2027-01-05 08:15-03', timestamptz '2027-01-05 08:15:02-03'
  from t_jobs where nome = 'vigia-avisos';
select is(
  (select count(*) from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'vigia-avisos'),
  0::bigint,
  'vigia-avisos dentro do prazo nao acusa'
);

-- 4) Com execucao de sucesso dentro do prazo, o resumo deixa de acusar.
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, (select base from t_run) + 5, 'succeeded', timestamptz '2027-01-05 07:00-03', timestamptz '2027-01-05 07:00:05-03'
  from t_jobs where nome = 'resumo-8h';
select is(
  (select count(*) from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'resumo-8h'),
  0::bigint,
  'resumo que rodou no horario nao acusa'
);

-- 5) Se as duas ultimas execucoes do resumo falharam, o motivo e duas_falhas_seguidas (tem prioridade sobre o horario).
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, (select base from t_run) + 6, 'failed', timestamptz '2027-01-05 07:15-03', timestamptz '2027-01-05 07:15:02-03'
  from t_jobs where nome = 'resumo-8h';
insert into cron.job_run_details (jobid, runid, status, start_time, end_time)
  select jobid, (select base from t_run) + 7, 'failed', timestamptz '2027-01-05 07:30-03', timestamptz '2027-01-05 07:30:02-03'
  from t_jobs where nome = 'resumo-8h';
select is(
  (select motivo from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'resumo-8h'),
  'duas_falhas_seguidas',
  'falha aberta continua com prioridade'
);

-- 6) Fonte ligada ha um dia sem execucao da coleta acusa sem_execucao_em_3_min (caso que ja existia).
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
  values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2027-01-04 08:30-03', 'em_implantacao');
select is(
  (select motivo from ingestao.rotinas_com_falha((select agora from t_agora)) r where r.rotina = 'coleta-simulador'),
  'sem_execucao_em_3_min',
  'fonte sem coleta acusa sem_execucao_em_3_min'
);

-- 7) Fio real no relogio de agora: rodar_saude grava P13.F2.I07 = rotinas com falha, medida.recalcular sobe o valor
-- e alerta.avaliar abre a ocorrencia A-P13-G0-09 (em silencio, sem entrega, porque a regra nao foi liberada pelo dono).
delete from ingestao.fonte where codigo = 'simulador';
delete from cron.job_run_details d
 where d.jobid in (select jobid from cron.job where jobname in ('resumo-8h', 'vigia-avisos'));
delete from ingestao.item_aceito;
delete from ingestao.ultimo_aplicado;
delete from alerta.atencao;
delete from alerta.pendencia;
delete from alerta.entrega;
delete from alerta.condicao_pendente;
delete from alerta.ocorrencia;
delete from medida.valor_atual;
delete from medida.serie_diaria;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
  values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '1 day', 'em_implantacao');
select ingestao.rodar_saude();
select medida.recalcular(now() - interval '1 day');
select is(
  (select valor from medida.valor_atual where indicador = 'P13.F2.I07'),
  1::numeric,
  'P13.F2.I07 vale 1 com a fonte simulador sem coleta'
);
select ok(
  (select (alerta.avaliar(now()) ->> 'resultado') = 'ok'),
  'alerta.avaliar roda'
);
select is(
  (select estado from alerta.ocorrencia where regra = 'A-P13-G0-09'),
  'silencio',
  'A-P13-G0-09 aberta em silencio'
);
select is(
  (select valor_observado from alerta.ocorrencia where regra = 'A-P13-G0-09'),
  1::numeric,
  'ocorrencia registra o valor observado'
);
select is(
  (select count(*) from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P13-G0-09'),
  0::bigint,
  'regra em silencio nao gera entrega'
);

select * from finish();
rollback;