-- Verifica 20270122000000_rotinas_no_horario.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when pg_get_functiondef('ingestao.rotinas_com_falha(timestamptz)'::regprocedure) like '%nao_rodou_no_horario%'
            then 'ok: motivo nao_rodou_no_horario publicado' else 'FALHOU: motivo nao_rodou_no_horario ausente' end;
select case when pg_get_functiondef('ingestao.rotinas_com_falha(timestamptz)'::regprocedure) like '%duas_falhas_seguidas%'
            and pg_get_functiondef('ingestao.rotinas_com_falha(timestamptz)'::regprocedure) like '%sem_execucao_em_3_min%'
            then 'ok: motivos antigos preservados' else 'FALHOU: motivo antigo sumiu' end;
select case when pg_get_functiondef('ingestao.rotinas_com_falha(timestamptz)'::regprocedure) like '%resumo.hora%'
            and pg_get_functiondef('ingestao.rotinas_com_falha(timestamptz)'::regprocedure) like '%America/Sao_Paulo%'
            then 'ok: regra do resumo usa resumo.hora em São Paulo' else 'FALHOU: regra do resumo incompleta' end;
select case when pg_get_functiondef('ingestao.rotinas_com_falha(timestamptz)'::regprocedure) like '%ultimo_inicio is not null%'
            then 'ok: só acusa rotina com histórico' else 'FALHOU: acusaria rotina sem histórico' end;
select case when pg_get_functiondef('ingestao.rotinas_com_falha()'::regprocedure) like '%rotinas_com_falha(clock_timestamp())%'
            then 'ok: rotina sem argumento delega para agora' else 'FALHOU: rotina sem argumento não delega' end;
select case when obj_description('ingestao.rotinas_com_falha()'::regprocedure, 'pg_proc') like '%horário%'
            then 'ok: comentário atualizado' else 'FALHOU: comentário antigo' end;
select case when not has_function_privilege('authenticated', 'ingestao.rotinas_com_falha()', 'EXECUTE')
            and not has_function_privilege('authenticated', 'ingestao.rotinas_com_falha(timestamptz)', 'EXECUTE')
            and not has_function_privilege('anon', 'ingestao.rotinas_com_falha(timestamptz)', 'EXECUTE')
            then 'ok: tela não executa rotinas_com_falha' else 'FALHOU: privilégio de execução aberto' end;
