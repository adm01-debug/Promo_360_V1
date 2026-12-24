-- Verifica 20270101000100_motor_chave_desconhecida.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regprocedure('medida.chave_desconhecida(jsonb)') is not null
            then 'ok: o motor sabe qual chave falta' else 'FALHOU: medida.chave_desconhecida não existe' end;
select case when pg_get_functiondef('medida.gravar_lote(jsonb,integer)'::regprocedure) like '%motor:chave:%'
            then 'ok: item recusado pelo motor vira aviso na atenção' else 'FALHOU: gravar_lote sem o aviso' end;
