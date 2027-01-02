-- Verifica 20270124000000_troca_autenticador_um_atendimento.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select prosrc like '%pg_advisory_xact_lock%' and prosrc like '%já foi atendido%'
                    from pg_proc where oid = 'api.admin_registrar_troca_autenticador(uuid,text)'::regprocedure)
            then 'ok: um atendimento por pedido' else 'FALHOU: o atendimento ainda pode ser repetido' end;
select case when (select prosecdef and proconfig @> array['search_path=""']
                    from pg_proc where oid = 'api.admin_registrar_troca_autenticador(uuid,text)'::regprocedure)
             and has_function_privilege('authenticated', 'api.admin_registrar_troca_autenticador(uuid,text)', 'execute')
             and not has_function_privilege('anon', 'api.admin_registrar_troca_autenticador(uuid,text)', 'execute')
            then 'ok: search_path vazio e execução só para quem entrou' else 'FALHOU: search_path ou permissão de execução' end;
