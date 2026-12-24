-- Verifica 20261228000200_resumo_periodo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when pg_get_functiondef('alerta.numero_do_resumo(text,text,timestamp with time zone)'::regprocedure) like '%s.periodos%'
            then 'ok: cada número do resumo tem período definido' else 'FALHOU: o resumo mistura períodos' end;
