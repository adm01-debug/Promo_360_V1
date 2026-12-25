-- Verifica 20270111000000_sistemas_medicao_propria.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select count(*) from medida.indicador where codigo in ('P13.F2.I04', 'P13.F4.I06') and fonte = 'promo360' and unidade is not null) = 2
            then 'ok: os dois números têm fonte e unidade' else 'FALHOU: P13.F2.I04 ou P13.F4.I06 sem fonte promo360' end;
select case when (select indicador = 'P13.F4.I06' and comparacao = 'maior' from alerta.regra where codigo = 'A-P13-G0-15')
            then 'ok: banco perto do limite vigia o tamanho do banco' else 'FALHOU: A-P13-G0-15 sem número' end;
select case when (select (valor #>> '{}')::numeric > 0 from config.parametro where chave = 'banco.teto_mb')
            then 'ok: limite do banco em config.parametro' else 'FALHOU: banco.teto_mb ausente' end;
select case when position('P13.F4.I06' in pg_get_functiondef('ingestao.rodar_saude()'::regprocedure)) > 0
            then 'ok: a rotina saude-fontes grava os dois números' else 'FALHOU: rotina antiga' end;
