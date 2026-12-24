-- Verifica 20261228000400_coleta_pede_recusado.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when pg_get_functiondef('ingestao.coletar(text)'::regprocedure) like '%releitura_completa_min%'
            then 'ok: a coleta pede de novo o que foi recusado' else 'FALHOU: item recusado nunca é pedido de novo' end;
