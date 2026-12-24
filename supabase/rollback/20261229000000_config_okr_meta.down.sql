-- Desfaz 20261229000000_config_okr_meta.sql. Perde metas de OKR cadastradas depois da carga.
-- A tela continua mostrando os OKRs (texto da ficha), sem meta numérica nem percentual.
drop function if exists api.okr_metas(integer);
drop table if exists config.okr_meta;
