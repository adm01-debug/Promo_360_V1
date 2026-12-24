-- Verifica 20261225101900_alerta_despacho.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: rotina enviar-avisos agendada a cada minuto'
            else 'FALHOU: rotina enviar-avisos ausente' end
from cron.job where jobname = 'enviar-avisos' and schedule = '* * * * *';

select case when count(*) = 5 then 'ok: 5 modelos de aviso, nenhum com marcador de nome de pessoa'
            else 'FALHOU: modelos de aviso fora do esperado, achados ' || count(*) end
from alerta.modelo_aviso where texto !~* '\{(nome|pessoa|colaborador)\}';

select case when (select valor from config.parametro where chave = 'motor.enviar_aviso_url') = 'null'::jsonb
            then 'ok: porta de envio sem endereço (aguardando implantação): nada é chamado'
            else 'ok: porta de envio com endereço cadastrado' end;

select case when not has_function_privilege('authenticated', 'api.proximo_lote_de_avisos(integer)', 'execute')
             and not has_function_privilege('anon', 'api.registrar_envio_de_aviso(bigint, text, text)', 'execute')
            then 'ok: a porta da edge enviar-aviso é só do papel de serviço'
            else 'FALHOU: porta da edge enviar-aviso aberta para sessão de usuário' end;
