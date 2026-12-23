-- Desfaz 20261223191100_acesso_funcoes.sql. Depois dela ninguém lê o núcleo pela API (volta ao estado da etapa 044).
drop policy if exists leitura_master_dev on acesso.usuario;
drop policy if exists leitura_usuario_ativo on nucleo.feriado_ref;
drop policy if exists leitura_usuario_ativo on nucleo.escala_ref;
drop policy if exists leitura_usuario_ativo on nucleo.cobertura_ref;
drop policy if exists leitura_usuario_ativo on nucleo.posto_ref;
drop policy if exists leitura_usuario_ativo on nucleo.pessoa_ref;
drop policy if exists leitura_usuario_ativo on nucleo.cargo;
drop policy if exists leitura_usuario_ativo on nucleo.setor;
drop policy if exists leitura_usuario_ativo on nucleo.empresa_emissora;
drop policy if exists leitura_usuario_ativo on nucleo.unidade;
drop function if exists acesso.eh_dev();
drop function if exists acesso.eh_master();
drop function if exists acesso.usuario_ativo();
