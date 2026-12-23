-- Verifica 20261223191300_acesso_dado_sensivel.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('acesso.permissao_dado_sensivel') is not null then 'ok: acesso.permissao_dado_sensivel existe'
            else 'FALHOU: acesso.permissao_dado_sensivel não existe' end;

select case when exists (
         select 1 from pg_constraint
         where conrelid = 'acesso.permissao_dado_sensivel'::regclass and contype = 'c'
           and pg_get_constraintdef(oid) like '%salario%advertencia%motivo_medico%margem%')
            then 'ok: os quatro tipos de dado sensível' else 'FALHOU: restrição de tipo ausente ou diferente' end;

select case when exists (
         select 1 from pg_trigger
         where tgrelid = 'acesso.permissao_dado_sensivel'::regclass and tgname = 'validar_permissao_dado_sensivel' and not tgisinternal)
            then 'ok: gatilho de dev e de margem ligado' else 'FALHOU: falta o gatilho validar_permissao_dado_sensivel' end;

select case when not has_table_privilege('authenticated', 'acesso.permissao_dado_sensivel', 'INSERT,UPDATE,DELETE')
            then 'ok: authenticated não escreve em acesso.permissao_dado_sensivel'
            else 'FALHOU: authenticated escreve em acesso.permissao_dado_sensivel' end;

select case when has_function_privilege('authenticated', 'api.minhas_permissoes()', 'EXECUTE')
             and not has_function_privilege('anon', 'api.minhas_permissoes()', 'EXECUTE')
             and (select not prosecdef and proconfig @> array['search_path=""'] from pg_proc where oid = 'api.minhas_permissoes()'::regprocedure)
            then 'ok: api.minhas_permissoes() é security invoker, search_path vazio, só para authenticated'
            else 'FALHOU: api.minhas_permissoes() fora do padrão' end;

select case when (select prosecdef and proconfig @> array['search_path=""'] from pg_proc where oid = 'acesso.pode_ver_dado_sensivel(text)'::regprocedure)
             and not has_function_privilege('anon', 'acesso.pode_ver_dado_sensivel(text)', 'EXECUTE')
            then 'ok: acesso.pode_ver_dado_sensivel dentro do padrão' else 'FALHOU: acesso.pode_ver_dado_sensivel fora do padrão' end;
