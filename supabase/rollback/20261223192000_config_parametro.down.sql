-- Desfaz 20261223192000_config_parametro.sql.
-- ATENÇÃO: apaga os parâmetros e TODO o histórico de alterações (auditoria, guarda de 5 anos).
-- Em produção, só com liberação do dono e cópia externa conferida antes.
drop view if exists api.parametros;
drop trigger if exists registrar_alteracao on acesso.permissao_dado_sensivel;
drop trigger if exists registrar_alteracao on acesso.permissao_painel;
drop trigger if exists registrar_alteracao on acesso.usuario;
drop table if exists config.historico_alteracao;
drop table if exists config.parametro;
drop function if exists config.carimbar_atualizacao();
drop function if exists config.registrar_alteracao();
