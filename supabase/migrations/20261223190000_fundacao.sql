-- Etapa 035 · lote F2-1 · fundação do banco do Promo 360.
-- Cria as três extensões, os nove esquemas da espinha, os privilégios mínimos e a função que toda
-- policy chama para exigir a confirmação em duas etapas (Q14).
-- Verificação: 20261223190000_fundacao.verify.sql · Reversão: supabase/rollback/20261223190000_fundacao.down.sql

-- Extensões. `pg_cron` e `pg_net` fazem a coleta direto do Postgres (plano gratuito: não gasta
-- chamada de edge function); o Vault guarda as chaves de leitura das fontes.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
create extension if not exists supabase_vault with schema vault;

-- Os nove esquemas. Só `api` fica exposto na API (supabase/config.toml e ajuste no projeto oficial).
create schema if not exists nucleo;
create schema if not exists acesso;
create schema if not exists config;
create schema if not exists ingestao;
create schema if not exists medida;
create schema if not exists alerta;
create schema if not exists previsao;
create schema if not exists cruzamento;
create schema if not exists api;

comment on schema nucleo is 'Referências lidas do DP e do Finance (pessoa, setor, posto, empresa). Nunca editadas aqui.';
comment on schema acesso is 'Quem vê o quê: perfis, permissões por painel e por dado sensível, registro de acesso.';
comment on schema config is 'Área de administração: parâmetros, metas, limites, destinatários, regras de posto, chaves jurídicas e histórico.';
comment on schema ingestao is 'Entrada de dados dos sistemas donos e saúde das ligações (F3).';
comment on schema medida is 'Números dos painéis: indicador, valor atual, série (F4).';
comment on schema alerta is 'Regras, ocorrências e entregas de alerta (F4).';
comment on schema previsao is 'Espelho do livro de previsões do Fator X (F8).';
comment on schema cruzamento is 'Linha do dia e linha do pedido (F7).';
comment on schema api is 'Única superfície exposta à tela: views security_invoker e RPCs.';

-- Nada do Promo 360 mora em `public`, e a API não tem o que fazer lá. Saem os privilégios que o
-- Supabase dá a `anon` e `authenticated` no esquema e, para o caso de um objeto nascer lá por
-- engano, os que eles ganhariam sozinhos (privilégios padrão do papel que aplica as migrations).
-- O USAGE que o Postgres dá a PUBLIC nesse esquema fica: tirá-lo atingiria os papéis internos do Supabase.
revoke all on schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

-- `anon` (quem não entrou) não recebe nada. `authenticated` e `service_role` recebem só USAGE:
-- as views security_invoker de `api` leem as tabelas com o privilégio de quem chama, e a RLS decide.
grant usage on schema nucleo, acesso, config, ingestao, medida, alerta, previsao, cruzamento, api
  to authenticated, service_role;

-- A exigência de duas etapas dentro do banco. Toda tabela ganha uma policy restritiva que chama
-- esta função; assim a segunda etapa vale na RLS, não só na tela.
create function acesso.exige_aal2() returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false);
$$;

comment on function acesso.exige_aal2() is
  'Verdadeiro só quando a sessão passou pela segunda etapa (aal2). Chamada pela policy restritiva duas_etapas de toda tabela.';

-- Toda função nasce executável por PUBLIC no Postgres. Neste banco cada função tira esse padrão
-- e diz quem pode chamar (a guarda de catálogo confere).
revoke execute on function acesso.exige_aal2() from public;
grant execute on function acesso.exige_aal2() to authenticated, service_role;
