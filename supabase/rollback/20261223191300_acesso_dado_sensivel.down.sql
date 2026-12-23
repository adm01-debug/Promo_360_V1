-- Desfaz 20261223191300_acesso_dado_sensivel.sql.
-- ATENÇÃO: apaga as liberações de dado sensível feitas pelo dono. Em produção, só com liberação dele.
drop function if exists api.minhas_permissoes();
drop function if exists acesso.pode_ver_dado_sensivel(text);
drop table if exists acesso.permissao_dado_sensivel;
drop function if exists acesso.validar_permissao_dado_sensivel();
