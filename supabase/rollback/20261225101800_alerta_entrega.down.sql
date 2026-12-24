-- Desfaz 20261225101800_alerta_entrega.sql. PERDE a fila e o histórico de entregas.
create or replace function alerta.enfileirar(p_ocorrencia bigint) returns integer
language sql security definer set search_path = '' as $$ select 0; $$;
drop function if exists alerta.destinatarios(bigint);
drop table if exists alerta.entrega;
