-- Verifica 20261223191100_acesso_funcoes.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
-- Como no DP: o privilégio de execução é conferido papel a papel (has_function_privilege).
select case when has_function_privilege('authenticated', f, 'EXECUTE')
             and not has_function_privilege('anon', f, 'EXECUTE')
             and not has_function_privilege('service_role', f, 'EXECUTE')
            then 'ok: ' || f || ' executável só por authenticated'
            else 'FALHOU: privilégio de ' || f || ' fora do esperado' end
from unnest(array['acesso.usuario_ativo()', 'acesso.eh_master()', 'acesso.eh_dev()']) as f;

select case when count(*) = 3 then 'ok: as três são SECURITY DEFINER, estáveis e com search_path vazio'
            else 'FALHOU: função de perfil sem SECURITY DEFINER, sem stable ou sem search_path vazio' end
from pg_proc
where oid in ('acesso.usuario_ativo()'::regprocedure, 'acesso.eh_master()'::regprocedure, 'acesso.eh_dev()'::regprocedure)
  and prosecdef and provolatile = 's' and proconfig @> array['search_path=""'];

select case when count(*) = 9 then 'ok: leitura_usuario_ativo nas nove tabelas de nucleo'
            else 'FALHOU: leitura_usuario_ativo em ' || count(*) || ' de 9 tabelas de nucleo' end
from pg_policy p join pg_class c on c.oid = p.polrelid
where c.relnamespace = 'nucleo'::regnamespace and p.polname = 'leitura_usuario_ativo' and p.polpermissive and p.polcmd = 'r';

select case when exists (select 1 from pg_policy where polrelid = 'acesso.usuario'::regclass and polname = 'leitura_master_dev')
            then 'ok: master e dev leem a lista de usuários' else 'FALHOU: falta leitura_master_dev em acesso.usuario' end;
