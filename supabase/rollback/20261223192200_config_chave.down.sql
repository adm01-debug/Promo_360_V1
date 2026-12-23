-- Desfaz 20261223192200_config_chave.sql.
-- ATENÇÃO: apaga o estado das chaves jurídicas e a referência dos pareceres. Sem a tabela,
-- config.chave_ligada deixa de existir e tudo o que depende dela para de funcionar (fechado).
drop function if exists config.chave_ligada(text);
drop table if exists config.chave;
