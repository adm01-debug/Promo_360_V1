-- Desfaz 20261223190400_nucleo_escala.sql.
drop function if exists nucleo.escala_vigente(uuid, date);
drop function if exists nucleo.expediente_padrao();
drop table if exists nucleo.escala_ref;
