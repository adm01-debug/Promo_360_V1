-- Verifica 20270102000000_administracao_leituras.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) >= 12 then 'ok: as 12 funções api.administracao_* existem'
            else 'FALHOU: esperadas ao menos 12 funções api.administracao_*, achadas ' || count(*) end
from pg_proc where pronamespace = 'api'::regnamespace and proname like 'administracao\_%';

select case when count(*) = 0 then 'ok: todas SECURITY DEFINER, search_path vazio e prova de autorização na primeira instrução'
            else 'FALHOU: fora do padrão: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'api'::regnamespace and proname like 'administracao\_%'
  and not (prosecdef and coalesce(proconfig @> array['search_path=""'], false)
           and prosrc ~ '^\s*begin\s+if not \(?acesso\.eh_master\(\)');

select case when count(*) = 0 then 'ok: executáveis só por authenticated (nem anon, nem service_role)'
            else 'FALHOU: privilégio fora do esperado em: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'api'::regnamespace and proname like 'administracao\_%'
  and (not has_function_privilege('authenticated', oid, 'EXECUTE')
       or has_function_privilege('anon', oid, 'EXECUTE') or has_function_privilege('service_role', oid, 'EXECUTE'));

select case when count(*) = 0 then 'ok: funções de apoio fechadas para anon e authenticated'
            else 'FALHOU: função de apoio aberta: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'config'::regnamespace and proname in ('ultima_alteracao', 'fim_do_periodo')
  and (has_function_privilege('anon', oid, 'EXECUTE') or has_function_privilege('authenticated', oid, 'EXECUTE'));

select case when prosrc like '%tem outro tipo%' then 'ok: parâmetro só aceita valor do mesmo tipo'
            else 'FALHOU: api.admin_definir_parametro sem a conferência de tipo' end
from pg_proc where oid = 'api.admin_definir_parametro(text,jsonb,text)'::regprocedure;

select case when prosrc like '%config.okr_meta%' then 'ok: histórico de meta de OKR fechado ao desenvolvedor'
            else 'FALHOU: api.admin_historico mostra meta de OKR ao desenvolvedor' end
from pg_proc where oid = 'api.admin_historico(integer,integer,text)'::regprocedure;
