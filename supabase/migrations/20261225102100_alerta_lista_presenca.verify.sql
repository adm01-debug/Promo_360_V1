-- Verifica 20261225102100_alerta_lista_presenca.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: rotina lista-presenca a cada 5 minutos'
            else 'FALHOU: rotina lista-presenca ausente ou em outro intervalo' end
from cron.job where jobname = 'lista-presenca' and schedule = '*/5 * * * *';

select case when relrowsecurity then 'ok: alerta.lista_presenca_enviada com RLS' else 'FALHOU: alerta.lista_presenca_enviada sem RLS' end
from pg_class where oid = 'alerta.lista_presenca_enviada'::regclass;

select case when count(*) = 0 then 'ok: a lista de presença não guarda motivo de afastamento nem nome de pessoa'
            else 'FALHOU: coluna indevida em alerta.lista_presenca_enviada: ' || string_agg(column_name, ', ') end
from information_schema.columns
where table_schema = 'alerta' and table_name = 'lista_presenca_enviada' and column_name ~* '(atestado|cid|doenca|medic|nome|pessoa)';

select case when not has_function_privilege('authenticated', 'alerta.enviar_listas_presenca(timestamptz)', 'execute')
            then 'ok: só a rotina envia a lista de presença' else 'FALHOU: sessão de usuário executa a rotina da lista' end;
