-- Verifica 20261223191400_acesso_registro.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('acesso.registro_acesso') is not null and to_regclass('acesso.pedido_recuperacao') is not null
            then 'ok: registro_acesso e pedido_recuperacao existem' else 'FALHOU: falta registro_acesso ou pedido_recuperacao' end;

select case when count(*) = 2 then 'ok: gatilhos de só acréscimo em acesso.registro_acesso (linha e truncate)'
            else 'FALHOU: esperados 2 gatilhos de só acréscimo, achados ' || count(*) end
from pg_trigger
where tgrelid = 'acesso.registro_acesso'::regclass and not tgisinternal and tgfoid = 'acesso.recusar_alteracao()'::regprocedure;

select case when not has_table_privilege('authenticated', 'acesso.registro_acesso', 'INSERT,UPDATE,DELETE,TRUNCATE')
             and not has_table_privilege('service_role', 'acesso.registro_acesso', 'UPDATE,DELETE,TRUNCATE')
            then 'ok: nenhum papel da API altera ou apaga o registro de acesso'
            else 'FALHOU: papel da API com escrita direta em acesso.registro_acesso' end;

select case when to_regclass('acesso.pedido_recuperacao_um_aberto') is not null then 'ok: um pedido aberto por usuário'
            else 'FALHOU: falta o índice pedido_recuperacao_um_aberto' end;

select case when bool_and(prosecdef and proconfig @> array['search_path=""']
                          and has_function_privilege('authenticated', oid, 'EXECUTE')
                          and not has_function_privilege('anon', oid, 'EXECUTE')) and count(*) = 2
            then 'ok: api.registrar_acesso e api.pedir_troca_autenticador dentro do padrão'
            else 'FALHOU: RPC de registro fora do padrão' end
from pg_proc
where oid in ('api.registrar_acesso(text, integer, uuid)'::regprocedure, 'api.pedir_troca_autenticador()'::regprocedure);

select case when count(*) = 2 then 'ok: só dono e desenvolvedor leem (leitura_master_dev nas duas tabelas)'
            else 'FALHOU: leitura_master_dev em ' || count(*) || ' de 2 tabelas' end
from pg_policy
where polname = 'leitura_master_dev' and polrelid in ('acesso.registro_acesso'::regclass, 'acesso.pedido_recuperacao'::regclass);
