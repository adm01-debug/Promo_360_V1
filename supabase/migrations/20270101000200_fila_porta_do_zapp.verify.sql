-- Verifica 20270101000200_fila_porta_do_zapp.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when exists (select 1 from information_schema.columns where table_schema = 'alerta' and table_name = 'entrega' and column_name = 'duplicado_em')
            then 'ok: a fila guarda o primeiro duplicado' else 'FALHOU: coluna duplicado_em não existe' end;
select case when pg_get_functiondef('alerta.registrar_envio(bigint,text,text)'::regprocedure) like '%duplicado_em%'
            then 'ok: registrar_envio trata o duplicado' else 'FALHOU: registrar_envio sem o duplicado' end;
select case when pg_get_functiondef('alerta.proximo_lote(integer)'::regprocedure) like '%modelo_texto%'
            then 'ok: o lote leva o texto do modelo' else 'FALHOU: proximo_lote sem o texto' end;
