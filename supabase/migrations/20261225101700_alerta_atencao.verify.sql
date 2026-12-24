-- Verifica 20261225101700_alerta_atencao.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: alerta.atencao com RLS' else 'FALHOU: alerta.atencao sem RLS' end
from pg_class where oid = 'alerta.atencao'::regclass;

select case when count(*) = 0 then 'ok: nenhum item aberto repetido para a mesma causa'
            else 'FALHOU: causa com mais de um item aberto' end
from (select causa from alerta.atencao where resolvido_em is null group by causa having count(*) > 1) x;

select case when prosrc like '%_atencao_candidatos%' then 'ok: alerta.montar_atencao é a versão da etapa 099'
            else 'FALHOU: alerta.montar_atencao ainda é o mínimo da etapa 095' end
from pg_proc where oid = 'alerta.montar_atencao()'::regprocedure;
