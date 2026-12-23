-- Verifica 20261225101000_medida_semaforo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 12 then 'ok: 12 áreas com número-chave (painéis 2 a 13)'
            else 'FALHOU: esperados 12 números-chave, achados ' || count(*) end
from medida.numero_chave;

select case when count(*) = 2 then 'ok: medida.estado_semaforo e medida.numero_chave com RLS'
            else 'FALHOU: tabela do semáforo sem RLS' end
from pg_class where oid in ('medida.estado_semaforo'::regclass, 'medida.numero_chave'::regclass) and relrowsecurity;

select case when count(*) = 0 then 'ok: toda linha do semáforo tem fonte e atualizado_em; nenhuma área sem dado está verde'
            else 'FALHOU: ' || count(*) || ' linhas do semáforo sem fonte, sem hora ou verdes sem valor' end
from medida.estado_semaforo where fonte is null or atualizado_em is null or (cor = 'verde' and valor is null);

select case when count(*) = 1 then 'ok: rotina semaforo-envelhecer agendada (diária)'
            else 'FALHOU: rotina semaforo-envelhecer ausente' end
from cron.job where jobname = 'semaforo-envelhecer' and command = 'select medida.calcular_semaforo();';
