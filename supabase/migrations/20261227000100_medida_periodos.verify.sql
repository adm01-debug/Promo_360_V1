-- Verifica 20261227000100_medida_periodos.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 6 then 'ok: os seis períodos da tela têm limites' else 'FALHOU: períodos com limites: ' || count(*) end
from unnest(array['hoje', 'esta_semana', 'este_mes', 'mes_anterior', 'este_trimestre', 'este_ano']) p, lateral medida.limites_do_periodo(p) l;
select case when to_regprocedure('medida.acumular(timestamptz)') is not null and not has_function_privilege('authenticated', 'medida.acumular(timestamptz)', 'execute')
            then 'ok: o acumulado de trimestre e ano é só da rotina' else 'FALHOU: medida.acumular ausente ou liberada' end;
