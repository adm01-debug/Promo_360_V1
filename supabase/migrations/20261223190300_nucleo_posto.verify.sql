-- Verifica 20261223190300_nucleo_posto.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('nucleo.posto_ref') is not null and to_regclass('nucleo.cobertura_ref') is not null
            then 'ok: posto_ref e cobertura_ref existem' else 'FALHOU: falta posto_ref ou cobertura_ref' end;

select case when exists (
         select 1 from pg_constraint
         where conrelid = 'nucleo.posto_ref'::regclass and contype = 'c'
           and pg_get_constraintdef(oid) like '%fixo_pc%fixo_bancada%circulante%externo%')
            then 'ok: os quatro tipos de posto do complemento 27b'
            else 'FALHOU: restrição de tipo de posto ausente ou diferente' end;

select case when (select attnotnull from pg_attribute where attrelid = 'nucleo.posto_ref'::regclass and attname = 'titular_pessoa_id') = false
            then 'ok: posto aceita ficar sem titular' else 'FALHOU: titular_pessoa_id não aceita nulo' end;

select case when count(*) = 2 then 'ok: RLS e policy duas_etapas nas duas tabelas'
            else 'FALHOU: duas_etapas em ' || count(*) || ' de 2 tabelas' end
from pg_policy p join pg_class c on c.oid = p.polrelid
where p.polname = 'duas_etapas' and not p.polpermissive and c.relrowsecurity
  and c.oid in ('nucleo.posto_ref'::regclass, 'nucleo.cobertura_ref'::regclass);
