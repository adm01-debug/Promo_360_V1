-- Verifica 20261228000300_lista_presenca_meia_noite.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when pg_get_functiondef('alerta.enviar_listas_presenca(timestamp with time zone)'::regprocedure) like '%v_local >= x.dia + x.inicio%'
            then 'ok: a janela da lista usa data e hora' else 'FALHOU: a janela da lista dá a volta no relógio' end;
