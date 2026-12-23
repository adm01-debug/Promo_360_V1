-- Verifica 20261223190200_nucleo_pessoa.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('nucleo.pessoa_ref') is not null then 'ok: nucleo.pessoa_ref existe'
            else 'FALHOU: nucleo.pessoa_ref não existe' end;

select case when exists (
         select 1 from pg_constraint
         where conrelid = 'nucleo.pessoa_ref'::regclass and contype = 'u'
           and pg_get_constraintdef(oid) = 'UNIQUE (chave_dp)')
            then 'ok: chave_dp é única' else 'FALHOU: chave_dp sem unicidade' end;

select case when count(*) = 0 then 'ok: nenhuma coluna de dado pessoal em nucleo'
            else 'FALHOU: coluna de dado pessoal em nucleo: ' || string_agg(table_name || '.' || column_name, ', ') end
from information_schema.columns
where table_schema = 'nucleo' and column_name ~ '(cpf|email|telefone|salario|endereco|saude|nascimento)';

select case when c.relrowsecurity and exists (
         select 1 from pg_policy p where p.polrelid = c.oid and p.polname = 'duas_etapas' and not p.polpermissive)
            then 'ok: RLS e policy duas_etapas em nucleo.pessoa_ref'
            else 'FALHOU: nucleo.pessoa_ref sem RLS ou sem duas_etapas' end
from pg_class c where c.oid = 'nucleo.pessoa_ref'::regclass;

select case when not has_table_privilege('authenticated', 'nucleo.pessoa_ref', 'INSERT,UPDATE,DELETE')
             and not has_table_privilege('service_role', 'nucleo.pessoa_ref', 'DELETE')
            then 'ok: ninguém da API apaga em nucleo.pessoa_ref; authenticated não escreve'
            else 'FALHOU: privilégio de escrita indevido em nucleo.pessoa_ref' end;
