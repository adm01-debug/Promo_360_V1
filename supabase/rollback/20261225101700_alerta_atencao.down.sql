-- Desfaz 20261225101700_alerta_atencao.sql. Perde a lista e as marcas de "visto" (a lista é remontada das ocorrências).
drop function if exists alerta.marcar_visto(bigint);
create or replace function alerta.montar_atencao() returns integer
language sql security definer set search_path = '' as $$ select 0; $$;
drop table if exists alerta.pendencia;
drop table if exists alerta.atencao;
