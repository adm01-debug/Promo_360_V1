-- Desfaz 20261223191200_acesso_painel.sql.
-- ATENÇÃO: apaga as liberações de painel feitas pelo dono. Em produção, só com liberação dele.
drop function if exists acesso.pode_ver_painel(integer);
drop table if exists acesso.permissao_painel;
drop function if exists acesso.validar_permissao_painel();
