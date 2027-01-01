-- Verifica 20270123000000_erros_da_tela.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('ingestao.erro_da_tela') is not null then 'ok: ingestao.erro_da_tela existe' else 'FALHOU: tabela de erro de tela não existe' end;
select case when (select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns where table_schema = 'ingestao' and table_name = 'erro_da_tela') = 'id,recebido_em,ocorrido_em,rota,tipo,mensagem,versao,contagem,ultima_vez_em'
             and not has_table_privilege('anon', 'ingestao.erro_da_tela', 'SELECT') and not has_table_privilege('anon', 'ingestao.erro_da_tela', 'INSERT')
             and not has_table_privilege('authenticated', 'ingestao.erro_da_tela', 'INSERT')
             and has_table_privilege('authenticated', 'ingestao.erro_da_tela', 'SELECT')
            then 'ok: colunas e acesso da tabela de erro de tela' else 'FALHOU: colunas ou acesso da tabela de erro de tela' end;
select case when (select relrowsecurity from pg_class where oid = 'ingestao.erro_da_tela'::regclass)
             and (select count(*) from pg_policies where schemaname = 'ingestao' and tablename = 'erro_da_tela') = 2
            then 'ok: RLS ligada com política restritiva e de leitura' else 'FALHOU: RLS da tabela de erro de tela' end;
select case when has_function_privilege('authenticated', 'api.registrar_erro_da_tela(timestamptz,text,text,text,text,integer)', 'EXECUTE')
             and not has_function_privilege('anon', 'api.registrar_erro_da_tela(timestamptz,text,text,text,text,integer)', 'EXECUTE')
            then 'ok: só quem entrou registra erro, anônimo não' else 'FALHOU: acesso à RPC de erro de tela' end;
select case when (select fonte = 'promo360' and unidade = 'erros' and sentido = 'menor_melhor' and tipo_agregacao = 'ultimo_valor' from medida.indicador where codigo = 'P13.F1.I05')
            then 'ok: P13.F1.I05 com fonte promo360' else 'FALHOU: indicador P13.F1.I05 sem fonte' end;
select case when position('P13.F1.I05' in pg_get_functiondef('ingestao.rodar_saude()'::regprocedure)) > 0
             and position('erro_da_tela' in pg_get_functiondef('ingestao.rodar_saude()'::regprocedure)) > 0
            then 'ok: rodar_saude grava P13.F1.I05 a partir dos erros de tela' else 'FALHOU: rodar_saude não calcula P13.F1.I05' end;
select case when (select indicador = 'P13.F1.I05' and ativa from alerta.regra where codigo = 'A-P13-G0-17')
             and (select valor > 0 from config.limite_alerta where regra_codigo = 'A-P13-G0-17' and nome_limite = 'limite principal')
            then 'ok: regra de erro de tela ligada com limite' else 'FALHOU: regra A-P13-G0-17 ou limite ausente' end;
select case when exists (select 1 from pg_constraint where conname = 'erro_da_tela_sem_dado_pessoal' and conrelid = 'ingestao.erro_da_tela'::regclass)
             and exists (select 1 from pg_constraint where conname = 'erro_da_tela_agrupado' and conrelid = 'ingestao.erro_da_tela'::regclass)
            then 'ok: banco recusa dado pessoal e agrupa repetido' else 'FALHOU: restrições da tabela de erro de tela' end;