-- Verifica 20261229000000_config_okr_meta.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('config.okr_meta') is not null
            then 'ok: config.okr_meta existe' else 'FALHOU: config.okr_meta não existe' end;

select case when (select relrowsecurity from pg_class where oid = 'config.okr_meta'::regclass)
            then 'ok: RLS ligada em config.okr_meta' else 'FALHOU: config.okr_meta sem RLS' end;

select case when not has_table_privilege('anon', 'config.okr_meta', 'SELECT')
             and not has_table_privilege('authenticated', 'config.okr_meta', 'SELECT,INSERT,UPDATE,DELETE')
            then 'ok: anon e authenticated sem privilégio em config.okr_meta'
            else 'FALHOU: anon ou authenticated tem privilégio em config.okr_meta' end;

select case when count(*) = 2 then 'ok: policies duas_etapas e leitura_de_quem_ve_o_painel'
            else 'FALHOU: esperadas 2 policies em config.okr_meta, achadas ' || count(*) end
from pg_policy where polrelid = 'config.okr_meta'::regclass
  and polname in ('duas_etapas', 'leitura_de_quem_ve_o_painel');

select case when p.prosecdef and p.proconfig @> array['search_path=""']
             and has_function_privilege('authenticated', p.oid, 'EXECUTE')
             and not has_function_privilege('anon', p.oid, 'EXECUTE')
            then 'ok: api.okr_metas é SECURITY DEFINER, só para authenticated'
            else 'FALHOU: api.okr_metas fora do padrão' end
from pg_proc p where p.oid = 'api.okr_metas(integer)'::regprocedure;

select case when count(*) = 0 then 'ok: toda meta de OKR aponta um resultado-chave que está na ficha'
            else 'FALHOU: meta de OKR sem o trecho na ficha: painel ' || string_agg(m.painel::text, ', ' order by m.painel) end
from config.okr_meta m
where not exists (
  select 1 from config.ficha_painel f, jsonb_array_elements_text(f.conteudo -> 'okrs') o
  where f.painel = m.painel and position(m.trecho in o) > 0);
