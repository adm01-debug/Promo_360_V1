-- Verifica 20261225102300_alerta_desfecho.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 4 then 'ok: alerta.ocorrencia com olhado_em, desfecho, desfecho_em e prova_preservada'
            else 'FALHOU: colunas do desfecho incompletas em alerta.ocorrencia' end
from information_schema.columns
where table_schema = 'alerta' and table_name = 'ocorrencia' and column_name in ('olhado_em', 'desfecho', 'desfecho_em', 'prova_preservada');

select case when pg_get_constraintdef(oid) ~ 'confirmado' and pg_get_constraintdef(oid) ~ 'erro_de_processo'
             and pg_get_constraintdef(oid) ~ 'descartado' and pg_get_constraintdef(oid) ~ 'inconclusivo'
            then 'ok: desfecho aceita só confirmado, erro_de_processo, descartado e inconclusivo'
            else 'FALHOU: valores do desfecho fora do plano' end
from pg_constraint where conrelid = 'alerta.ocorrencia'::regclass and contype = 'c' and pg_get_constraintdef(oid) ~ 'desfecho = ANY';

select case when not has_function_privilege('authenticated', 'alerta.registrar_desfecho(text, text, text, timestamptz, timestamptz, boolean)', 'execute')
            then 'ok: sessão de usuário não grava desfecho' else 'FALHOU: sessão de usuário pode gravar desfecho' end;

select case when pg_get_viewdef('alerta.qualidade_regra'::regclass) !~* '\mavg\M'
            then 'ok: alerta.qualidade_regra mede tempo em mediana e pior caso, sem média'
            else 'FALHOU: alerta.qualidade_regra usa média' end;
