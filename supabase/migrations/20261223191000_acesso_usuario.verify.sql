-- Verifica 20261223191000_acesso_usuario.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 3 then 'ok: perfis master, dev e leitor'
            else 'FALHOU: esperados 3 perfis, achados ' || count(*) end
from acesso.perfil where codigo in ('master', 'dev', 'leitor');

select case when to_regclass('acesso.usuario_um_master') is not null then 'ok: índice de master único'
            else 'FALHOU: falta o índice usuario_um_master' end;

select case when exists (select 1 from pg_constraint where conrelid = 'acesso.usuario'::regclass and conname = 'usuario_leitor_tem_pessoa')
            then 'ok: leitor exige pessoa do DP' else 'FALHOU: falta a restrição usuario_leitor_tem_pessoa' end;

select case when not has_table_privilege('authenticated', 'acesso.usuario', 'INSERT,UPDATE,DELETE')
             and not has_table_privilege('anon', 'acesso.usuario', 'SELECT')
            then 'ok: authenticated não escreve em acesso.usuario; anon não lê'
            else 'FALHOU: privilégio indevido em acesso.usuario' end;

select case when bool_and(has_function_privilege('service_role', oid, 'EXECUTE')
                          and not has_function_privilege('authenticated', oid, 'EXECUTE')
                          and not has_function_privilege('anon', oid, 'EXECUTE'))
             and count(*) = 4
            then 'ok: as quatro funções de vínculo só executam para service_role'
            else 'FALHOU: privilégio das funções de vínculo fora do esperado' end
from pg_proc
where pronamespace = 'acesso'::regnamespace
  and proname in ('vincular_usuario', 'desativar_usuario', 'definir_master_inicial', 'definir_dev');

select case when count(*) = 2 then 'ok: policy duas_etapas em perfil e usuario'
            else 'FALHOU: duas_etapas em ' || count(*) || ' de 2 tabelas' end
from pg_policy
where polname = 'duas_etapas' and not polpermissive
  and polrelid in ('acesso.perfil'::regclass, 'acesso.usuario'::regclass);
