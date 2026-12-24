-- Verifica 20261225101400_alerta_segundo_sinal.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: alerta.regra_segundo_sinal com RLS' else 'FALHOU: alerta.regra_segundo_sinal sem RLS' end
from pg_class where oid = 'alerta.regra_segundo_sinal'::regclass;

select 'ok: fichas 11 e 12 — ' || count(*) filter (where situacao = 'nao_precisa') || ' regras não precisam de segundo sinal, '
       || count(*) filter (where situacao = 'mapeado') || ' mapeadas, ' || count(*) filter (where situacao = 'a_mapear') || ' a mapear (texto da ficha sem indicador ligado)'
from alerta.situacao_segundo_sinal where painel in (11, 12);

select case when count(*) = 0 then 'ok: toda regra das fichas 11 e 12 tem situação de segundo sinal definida'
            else 'FALHOU: regra sem situação de segundo sinal' end
from alerta.situacao_segundo_sinal where painel in (11, 12) and situacao is null;
