-- Verifica 20261223190500_nucleo_feriado.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('nucleo.feriado_ref') is not null then 'ok: nucleo.feriado_ref existe'
            else 'FALHOU: nucleo.feriado_ref não existe' end;

select case when exists (
         select 1 from pg_constraint
         where conrelid = 'nucleo.feriado_ref'::regclass and conname = 'feriado_ref_data_unidade_unica')
            then 'ok: um feriado por data e unidade' else 'FALHOU: falta a unicidade por data e unidade' end;

select case when not exists (select 1 from nucleo.feriado_ref where sistema_origem = 'promo360')
            then 'ok: nenhum feriado digitado pelo Promo 360'
            else 'FALHOU: há feriado com origem promo360 (a fonte é o DP)' end;

select case when c.relrowsecurity and exists (
         select 1 from pg_policy p where p.polrelid = c.oid and p.polname = 'duas_etapas' and not p.polpermissive)
            then 'ok: RLS e policy duas_etapas em nucleo.feriado_ref'
            else 'FALHOU: nucleo.feriado_ref sem RLS ou sem duas_etapas' end
from pg_class c where c.oid = 'nucleo.feriado_ref'::regclass;

select case when exists (
         select 1 from pg_proc where oid = 'nucleo.feriados_carregados()'::regprocedure and proconfig @> array['search_path=""'])
            then 'ok: nucleo.feriados_carregados() com search_path vazio'
            else 'FALHOU: nucleo.feriados_carregados() sem search_path vazio' end;
