-- Verifica 20261223192400_api_admin.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 18 then 'ok: as 18 RPCs api.admin_* existem'
            else 'FALHOU: esperadas 18 RPCs api.admin_*, achadas ' || count(*) end
from pg_proc where pronamespace = 'api'::regnamespace and proname like 'admin\_%';

select case when count(*) = 0 then 'ok: todas SECURITY DEFINER com search_path vazio'
            else 'FALHOU: fora do padrão: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'api'::regnamespace and proname like 'admin\_%'
  and not (prosecdef and coalesce(proconfig @> array['search_path=""'], false));

-- Padrão do DP: a prova de autorização está no corpo, e é a primeira instrução.
select case when count(*) = 0 then 'ok: a primeira instrução de cada RPC é a prova de autorização'
            else 'FALHOU: sem prova de autorização no início: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'api'::regnamespace and proname like 'admin\_%'
  and prosrc !~ '^\s*(declare.*?)?begin\s+if not \(?acesso\.eh_master\(\)';

select case when count(*) = 0 then 'ok: executáveis só por authenticated (nem anon, nem service_role)'
            else 'FALHOU: privilégio fora do esperado em: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'api'::regnamespace and proname like 'admin\_%'
  and (not has_function_privilege('authenticated', oid, 'EXECUTE')
       or has_function_privilege('anon', oid, 'EXECUTE') or has_function_privilege('service_role', oid, 'EXECUTE'));

select case when count(*) = 0 then 'ok: toda RPC de escrita recebe p_motivo'
            else 'FALHOU: escrita sem p_motivo: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'api'::regnamespace and proname like 'admin\_%'
  and proname not in ('admin_usuarios', 'admin_historico', 'admin_registro_acesso', 'admin_pedidos_recuperacao')
  and not ('p_motivo' = any (proargnames));

select case when count(*) = 0 then 'ok: nenhuma RPC cria ou remove pessoa (Q52)'
            else 'FALHOU: RPC mexe em pessoa: ' || string_agg(proname, ', ') end
from pg_proc
where pronamespace = 'api'::regnamespace and proname like 'admin\_%'
  and prosrc ~* '(insert into|delete from|update)\s+(nucleo\.pessoa_ref|auth\.users)';
