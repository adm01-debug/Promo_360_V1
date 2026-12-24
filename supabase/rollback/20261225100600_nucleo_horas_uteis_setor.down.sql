-- Desfaz 20261225100600_nucleo_horas_uteis_setor.sql. Não perde dado.
drop function if exists nucleo.horas_uteis_do_setor(timestamptz, timestamptz, uuid);
