-- Verifica 20261225100200_medida_recorte.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: medida.recorte com RLS' else 'FALHOU: medida.recorte sem RLS' end
from pg_class where oid = 'medida.recorte'::regclass;

select case when count(*) = 2 then 'ok: medida.recorte com as policies duas_etapas e leitura'
            else 'FALHOU: policies de medida.recorte, achadas ' || count(*) end
from pg_policies where schemaname = 'medida' and tablename = 'recorte' and policyname in ('duas_etapas', 'leitura');

select case when not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                             where n.nspname = 'medida' and p.proname = 'obter_recorte' and has_function_privilege('authenticated', p.oid, 'execute'))
             and not has_function_privilege('anon', 'medida.pode_ver_pessoa()', 'execute')
            then 'ok: obter_recorte fechada para sessão de usuário; pode_ver_pessoa fechada para anon'
            else 'FALHOU: permissão de execução aberta demais em medida.obter_recorte ou medida.pode_ver_pessoa' end;
