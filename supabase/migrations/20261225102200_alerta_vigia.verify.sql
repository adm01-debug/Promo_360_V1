-- Verifica 20261225102200_alerta_vigia.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: rotina vigia-avisos a cada 15 minutos'
            else 'FALHOU: rotina vigia-avisos ausente ou em outro intervalo' end
from cron.job where jobname = 'vigia-avisos' and schedule = '*/15 * * * *';

select case when count(*) = 2 then 'ok: os dois números do vigia estão no catálogo, com fonte promo360'
            else 'FALHOU: P13.F2.I08 e P13.F2.I09 ausentes ou sem fonte promo360' end
from medida.indicador where codigo in ('P13.F2.I08', 'P13.F2.I09') and fonte = 'promo360';

select case when count(*) = 2 then 'ok: prazos do vigia em config.parametro'
            else 'FALHOU: parâmetros do vigia ausentes' end
from config.parametro where chave in ('motor.vigia_prazo_entrega_min', 'motor.vigia_resumo_tolerancia_min');
