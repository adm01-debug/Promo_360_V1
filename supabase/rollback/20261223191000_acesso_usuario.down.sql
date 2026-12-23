-- Desfaz 20261223191000_acesso_usuario.sql.
-- ATENÇÃO: apaga a lista de quem entra no painel (perfis e vínculos). As contas de entrada em
-- auth.users não são tocadas. Em produção, só com liberação do dono.
drop function if exists acesso.definir_dev(uuid);
drop function if exists acesso.definir_master_inicial(uuid);
drop function if exists acesso.desativar_usuario(text, text);
drop function if exists acesso.vincular_usuario(uuid, text);
drop table if exists acesso.usuario;
drop table if exists acesso.perfil;
