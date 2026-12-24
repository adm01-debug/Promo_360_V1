-- Verifica 20261225100300_medida_valor_atual.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: medida.valor_atual com RLS' else 'FALHOU: medida.valor_atual sem RLS' end
from pg_class where oid = 'medida.valor_atual'::regclass;

select case when count(*) = 3 then 'ok: fonte, gerado_em e estado são obrigatórios em medida.valor_atual'
            else 'FALHOU: fonte, gerado_em ou estado aceitam nulo' end
from information_schema.columns
where table_schema = 'medida' and table_name = 'valor_atual' and column_name in ('fonte', 'gerado_em', 'estado') and is_nullable = 'NO';

select case when count(*) = 0 then 'ok: nenhum valor zero marcado como sem dado'
            else 'FALHOU: ' || count(*) || ' valores zero com estado sem_dado' end
from medida.valor_atual where valor = 0 and estado = 'sem_dado';

select case when not has_function_privilege('authenticated', 'medida.gravar_lote(jsonb, integer)', 'execute')
            then 'ok: medida.gravar_lote fechada para sessão de usuário'
            else 'FALHOU: authenticated executa medida.gravar_lote' end;
