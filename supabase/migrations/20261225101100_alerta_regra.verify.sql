-- Verifica 20261225101100_alerta_regra.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: alerta.regra com RLS' else 'FALHOU: alerta.regra sem RLS' end
from pg_class where oid = 'alerta.regra'::regclass;

select case when count(*) = 2 then 'ok: tipo e quando_avisar são obrigatórios'
            else 'FALHOU: tipo ou quando_avisar aceitam nulo' end
from information_schema.columns
where table_schema = 'alerta' and table_name = 'regra' and column_name in ('tipo', 'quando_avisar') and is_nullable = 'NO';

select case when count(*) = 1 then 'ok: regra de nível pessoa exige chave jurídica'
            else 'FALHOU: falta a restrição regra_pessoa_atras_de_chave' end
from pg_constraint where conname = 'regra_pessoa_atras_de_chave';
