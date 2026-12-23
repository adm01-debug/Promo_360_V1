-- Desfaz 20261223192100_config_metas_limites.sql.
-- ATENÇÃO: apaga metas, limites e destinatários cadastrados pelo dono. Em produção, só com liberação dele.
drop table if exists config.destinatario_aviso;
drop table if exists config.limite_alerta;
drop table if exists config.meta;
drop function if exists config.proteger_meta_do_champions();
