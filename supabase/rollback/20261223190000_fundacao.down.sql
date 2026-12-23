-- Desfaz 20261223190000_fundacao.sql.
-- Só roda depois de desfeitas todas as migrations seguintes: `drop schema` sem CASCADE falha se
-- sobrar objeto, de propósito.
drop function if exists acesso.exige_aal2();

drop schema if exists api;
drop schema if exists cruzamento;
drop schema if exists previsao;
drop schema if exists alerta;
drop schema if exists medida;
drop schema if exists ingestao;
drop schema if exists config;
drop schema if exists acesso;
drop schema if exists nucleo;

-- O acesso de anon e authenticated ao esquema public volta ao padrão do Supabase.
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;

-- As extensões ficam: não há como saber, daqui, se já existiam antes da migration (o Vault vem
-- ligado nos projetos novos). Remover pg_cron ou pg_net é decisão manual, fora da reversão.
