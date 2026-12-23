-- Desfaz 20261223200000_ingestao_validar_carga.sql. Perde o catálogo de medida.indicador se a etapa 085
-- já o tiver carregado (a carga é regerável: supabase/carga/medida_indicador.sql).
drop function if exists ingestao.validar_carga(jsonb, text);
drop function if exists ingestao.dia_do_periodo(text);
drop function if exists ingestao.instante(text);
drop function if exists ingestao.exigir_rotina();
select set_config('p360.motivo', 'reversão da etapa 064', false);
delete from config.parametro where chave = 'ingestao.relogio_futuro_tolerancia_s';
select set_config('p360.motivo', '', false);
drop table if exists medida.indicador;
