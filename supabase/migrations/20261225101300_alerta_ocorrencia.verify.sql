-- Verifica 20261225101300_alerta_ocorrencia.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: rotina avaliar-alertas agendada a cada minuto'
            else 'FALHOU: rotina avaliar-alertas ausente ou fora de 1 minuto' end
from cron.job where jobname = 'avaliar-alertas' and schedule = '* * * * *';

select case when count(*) = 2 then 'ok: alerta.ocorrencia e alerta.condicao_pendente com RLS'
            else 'FALHOU: tabela de ocorrências sem RLS' end
from pg_class where oid in ('alerta.ocorrencia'::regclass, 'alerta.condicao_pendente'::regclass) and relrowsecurity;

select case when count(*) = 0 then 'ok: nenhuma coluna de alerta.ocorrencia guarda motivo de afastamento ou dado de contato'
            else 'FALHOU: coluna indevida em alerta.ocorrencia: ' || string_agg(column_name, ', ') end
from information_schema.columns
where table_schema = 'alerta' and table_name = 'ocorrencia' and column_name ~ '(motivo|telefone|email|nome|cpf)';

select case when not has_function_privilege('authenticated', 'alerta.avaliar(timestamptz)', 'execute')
            then 'ok: alerta.avaliar fechada para sessão de usuário'
            else 'FALHOU: authenticated executa alerta.avaliar' end;
