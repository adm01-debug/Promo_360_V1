-- Desfaz 20261225101400_alerta_segundo_sinal.sql. Perde o mapa de segundo sinal cadastrado.
create or replace function alerta.buscar_segundo_sinal(p_ocorrencia bigint) returns boolean
language sql security definer set search_path = '' as $$ select false; $$;
drop view if exists alerta.situacao_segundo_sinal;
drop table if exists alerta.regra_segundo_sinal;
