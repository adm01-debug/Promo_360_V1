-- Desfaz 20261225101600_alerta_fase_silencio.sql. PERDE as decisões de liberação já tomadas (o histórico fica em config.historico_alteracao).
select cron.schedule('avaliar-alertas', '* * * * *', 'select alerta.avaliar();');
drop function if exists alerta.decidir_silencio(text, text, text);
drop function if exists alerta.atualizar_silencio();
create or replace function alerta.em_silencio(p_regra text) returns boolean
language sql stable security definer set search_path = '' as $$ select false; $$;
drop table if exists alerta.fase_silencio;
