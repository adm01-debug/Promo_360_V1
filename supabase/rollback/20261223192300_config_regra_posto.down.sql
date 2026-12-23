-- Desfaz 20261223192300_config_regra_posto.sql.
-- ATENÇÃO: apaga as regras do tempo fora e as exceções cadastradas pelo dono. Em produção, só com liberação dele.
drop function if exists config.regra_posto_vigente(uuid, date);
drop table if exists config.excecao_pessoa;
drop table if exists config.regra_posto;
drop function if exists config.exigir_chave_onde_esteve();
