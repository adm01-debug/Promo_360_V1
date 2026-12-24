-- Verifica 20261228000100_fila_validade.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when pg_get_functiondef('alerta.proximo_lote(integer)'::regprocedure) like '%expirar_fila%'
            then 'ok: o lote expira o que venceu' else 'FALHOU: o lote não expira' end;
select case when pg_get_functiondef('alerta.proximo_lote(integer)'::regprocedure) like '%proxima_tentativa_em = clock_timestamp()%'
            then 'ok: o envio em andamento é carimbado' else 'FALHOU: envio em andamento sem carimbo' end;
select case when (select valor #>> '{}' from config.parametro where chave = 'resumo.hora') = '07:00'
            then 'ok: resumo.hora é 07:00' else 'FALHOU: resumo.hora diverge da rotina' end;
select case when pg_get_functiondef('alerta.despachar_fila()'::regprocedure) like '%reenfileirar_sem_canal%'
            then 'ok: aviso sem canal volta à fila quando o canal existe' else 'FALHOU: aviso sem canal se perde' end;
