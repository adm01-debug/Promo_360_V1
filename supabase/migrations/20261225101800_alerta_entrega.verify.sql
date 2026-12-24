-- Verifica 20261225101800_alerta_entrega.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: alerta.entrega com RLS' else 'FALHOU: alerta.entrega sem RLS' end
from pg_class where oid = 'alerta.entrega'::regclass;

select case when count(*) = 0 then 'ok: alerta.entrega não tem coluna de telefone, e-mail ou nome'
            else 'FALHOU: coluna de contato em alerta.entrega: ' || string_agg(column_name, ', ') end
from information_schema.columns
where table_schema = 'alerta' and table_name = 'entrega' and column_name ~ '(telefone|fone|celular|email|e_mail|nome|numero)';

select case when prosrc like '%sem_destinatario%' then 'ok: alerta.enfileirar é a versão da etapa 100'
            else 'FALHOU: alerta.enfileirar ainda é o mínimo da etapa 095' end
from pg_proc where oid = 'alerta.enfileirar(bigint)'::regprocedure;
