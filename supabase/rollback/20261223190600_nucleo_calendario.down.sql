-- Desfaz 20261223190600_nucleo_calendario.sql.
drop function if exists nucleo.horas_de_escala_entre(uuid, timestamptz, timestamptz);
drop function if exists nucleo.prazo_em_horas_uteis(timestamptz, numeric, uuid);
drop function if exists nucleo.horas_uteis_entre(timestamptz, timestamptz, uuid);
drop function if exists nucleo.somar_dias_uteis(date, integer, uuid);
drop function if exists nucleo.dias_uteis_entre(date, date, uuid);
drop function if exists nucleo.eh_dia_util(date, uuid);
drop function if exists nucleo.eh_feriado(date, uuid);
