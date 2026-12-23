-- Verifica 20261223191200_acesso_painel.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('acesso.permissao_painel') is not null then 'ok: acesso.permissao_painel existe'
            else 'FALHOU: acesso.permissao_painel não existe' end;

select case when exists (
         select 1 from pg_constraint
         where conrelid = 'acesso.permissao_painel'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%painel%1%13%')
            then 'ok: painel só de 1 a 13' else 'FALHOU: falta a restrição de 1 a 13' end;

select case when exists (
         select 1 from pg_trigger
         where tgrelid = 'acesso.permissao_painel'::regclass and tgname = 'validar_permissao_painel' and not tgisinternal)
            then 'ok: gatilho do painel 3 ligado' else 'FALHOU: falta o gatilho validar_permissao_painel' end;

select case when not has_table_privilege('authenticated', 'acesso.permissao_painel', 'INSERT,UPDATE,DELETE')
            then 'ok: authenticated não escreve em acesso.permissao_painel'
            else 'FALHOU: authenticated escreve em acesso.permissao_painel' end;

select case when has_function_privilege('authenticated', 'acesso.pode_ver_painel(integer)', 'EXECUTE')
             and not has_function_privilege('anon', 'acesso.pode_ver_painel(integer)', 'EXECUTE')
             and (select prosecdef and proconfig @> array['search_path=""'] from pg_proc where oid = 'acesso.pode_ver_painel(integer)'::regprocedure)
            then 'ok: acesso.pode_ver_painel é SECURITY DEFINER, search_path vazio, só para authenticated'
            else 'FALHOU: acesso.pode_ver_painel fora do padrão' end;

select case when count(*) = 3 then 'ok: três policies em acesso.permissao_painel (duas_etapas, proprias_linhas, leitura_master_dev)'
            else 'FALHOU: esperadas 3 policies, achadas ' || count(*) end
from pg_policy where polrelid = 'acesso.permissao_painel'::regclass;
