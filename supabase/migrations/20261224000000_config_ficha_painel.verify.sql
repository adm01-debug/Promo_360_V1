-- Verifica 20261224000000_config_ficha_painel.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('config.ficha_painel') is not null
            then 'ok: config.ficha_painel existe' else 'FALHOU: config.ficha_painel não existe' end;

select case when (select relrowsecurity from pg_class where oid = 'config.ficha_painel'::regclass)
            then 'ok: RLS ligada em config.ficha_painel' else 'FALHOU: config.ficha_painel sem RLS' end;

select case when not has_table_privilege('anon', 'config.ficha_painel', 'SELECT')
             and not has_table_privilege('authenticated', 'config.ficha_painel', 'SELECT,INSERT,UPDATE,DELETE')
            then 'ok: anon e authenticated sem privilégio na tabela das fichas'
            else 'FALHOU: anon ou authenticated tem privilégio em config.ficha_painel' end;

select case when count(*) = 2 then 'ok: policies duas_etapas e leitura_de_quem_ve_o_painel'
            else 'FALHOU: esperadas 2 policies em config.ficha_painel, achadas ' || count(*) end
from pg_policy where polrelid = 'config.ficha_painel'::regclass
  and polname in ('duas_etapas', 'leitura_de_quem_ve_o_painel');

select case when count(*) = 1 then 'ok: gatilho de histórico em config.ficha_painel'
            else 'FALHOU: config.ficha_painel sem o gatilho de histórico' end
from pg_trigger where tgrelid = 'config.ficha_painel'::regclass and not tgisinternal
  and tgfoid = 'config.registrar_alteracao'::regproc;

select case when p.prosecdef and p.proconfig @> array['search_path=""']
            then 'ok: api.painel é SECURITY DEFINER com search_path vazio'
            else 'FALHOU: api.painel sem SECURITY DEFINER ou sem search_path vazio' end
from pg_proc p where p.oid = 'api.painel(integer)'::regprocedure;

select case when has_function_privilege('authenticated', 'api.painel(integer)', 'EXECUTE')
             and not has_function_privilege('anon', 'api.painel(integer)', 'EXECUTE')
            then 'ok: api.painel executável por authenticated e não por anon'
            else 'FALHOU: privilégio de execução de api.painel fora do esperado' end;
