-- Verifica 20261223201200_ingestao_saude_rotina.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select schedule from cron.job where jobname = 'saude-fontes') = '*/5 * * * *'
            then 'ok: rotina saude-fontes agendada a cada 5 minutos' else 'FALHOU: rotina saude-fontes ausente ou com outra agenda' end;

select case when (select count(*) from cron.job where jobname = 'saude-fontes') = 1
            then 'ok: uma única rotina saude-fontes' else 'FALHOU: rotina saude-fontes repetida ou ausente' end;

select case when count(*) = 0 then 'ok: todo item da fonte interna usa código que existe em medida.indicador (0 órfãos)'
            else 'FALHOU: ' || count(*) || ' item(ns) da fonte promo360 com código fora do catálogo' end
from ingestao.item_aceito i left join medida.indicador m on m.codigo = i.codigo
where i.fonte = 'promo360' and m.codigo is null;

select case when not has_function_privilege('authenticated', 'ingestao.rodar_saude()', 'EXECUTE')
             and not has_function_privilege('authenticated', 'ingestao.rotinas_com_falha()', 'EXECUTE')
            then 'ok: rodar_saude e rotinas_com_falha fechadas aos papéis da API' else 'FALHOU: função da saúde aberta a authenticated' end;
