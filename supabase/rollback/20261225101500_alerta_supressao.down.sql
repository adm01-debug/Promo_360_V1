-- Desfaz 20261225101500_alerta_supressao.sql. Não perde dado; as ausências voltam a abrir alerta sem olhar o contexto.
create or replace function alerta.contexto_suprime(p_regra text, p_recorte bigint, p_instante timestamptz, p_valor numeric default null) returns text
language sql stable security definer set search_path = '' as $$ select null::text; $$;
select set_config('p360.motivo', 'reversão da etapa 097', false);
delete from config.parametro where chave = 'motor.borda_escala_min';
select set_config('p360.motivo', '', false);
