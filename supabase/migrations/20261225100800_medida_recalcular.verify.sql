-- Verifica 20261225100800_medida_recalcular.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: rotina recalculo-medidas agendada a cada minuto'
            else 'FALHOU: rotina recalculo-medidas ausente ou fora de 1 minuto' end
from cron.job where jobname = 'recalculo-medidas' and schedule = '* * * * *' and command like 'select medida.recalcular();%';

select case when relrowsecurity then 'ok: medida.rodada com RLS' else 'FALHOU: medida.rodada sem RLS' end
from pg_class where oid = 'medida.rodada'::regclass;

select case when not has_function_privilege('authenticated', 'medida.recalcular(timestamptz)', 'execute')
             and not has_function_privilege('authenticated', 'medida.consolidar(timestamptz)', 'execute')
            then 'ok: recalcular e consolidar fechadas para sessão de usuário'
            else 'FALHOU: authenticated executa o motor de medidas' end;

select case when count(*) = 2 then 'ok: limite de duração e prazo de guarda das rodadas cadastrados'
            else 'FALHOU: falta medida.rodada_aviso_s ou o prazo de medida.rodada' end
from (select 1 from config.parametro where chave = 'medida.rodada_aviso_s'
      union all select 1 from config.politica_retencao where objeto = 'medida.rodada') x;
