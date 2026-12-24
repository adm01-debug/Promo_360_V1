-- Verifica 20261227000100_medida_periodos.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 6 then 'ok: os seis períodos da tela têm limites' else 'FALHOU: períodos com limites: ' || count(*) end
from unnest(array['hoje', 'esta_semana', 'este_mes', 'mes_anterior', 'este_trimestre', 'este_ano']) p, lateral medida.limites_do_periodo(p) l;
select case when to_regprocedure('medida.acumular(timestamptz)') is not null and not has_function_privilege('authenticated', 'medida.acumular(timestamptz)', 'execute')
            then 'ok: o acumulado de trimestre e ano é só da rotina' else 'FALHOU: medida.acumular ausente ou liberada' end;
select case when bool_or(codigo = 'P13.F2.I08' and soma_no_periodo) and not bool_or(soma_no_periodo and codigo in ('P07.E.01', 'P07.F1.I01', 'P09.E.01', 'P13.F2.I01'))
            then 'ok: foto do momento não é acumulada' else 'FALHOU: marca soma_no_periodo errada' end
from medida.indicador;
