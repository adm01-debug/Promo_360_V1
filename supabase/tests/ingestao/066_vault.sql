-- Etapa 066: a chave de leitura sai do Vault só para a rotina de coleta.
begin;
set local search_path = extensions, pg_catalog;

select plan(7);

-- Segredo de teste, criado e desfeito dentro desta transação.
select vault.create_secret('valor-ficticio-do-teste-066', 'promo360_leitura_fast', 'segredo de teste');

select is(ingestao.chave_da_fonte('fast'), 'valor-ficticio-do-teste-066', 'a rotina (dona da função) lê a chave pelo nome da fonte');
select is(ingestao.chave_da_fonte('dp'), null, 'fonte sem segredo gravado devolve nulo');
select is(ingestao.chave_da_fonte('promo360'), null, 'fonte interna não tem chave');
select is(ingestao.chave_da_fonte('nao-existe'), null, 'fonte desconhecida devolve nulo');

select teste.criar_personagens();
select teste.entrar('master');
select throws_ok($$select ingestao.chave_da_fonte('fast')$$, '42501', null, 'authenticated (até o master) recebe erro de permissão');
select teste.sair();
select teste.entrar_como_servico();
select throws_ok($$select ingestao.chave_da_fonte('fast')$$, '42501', null, 'service_role não executa: só a rotina agendada');
select teste.sair();

select is(
  (select count(*) from information_schema.columns
   where table_schema = 'ingestao' and column_name ~ '(senha|token|secret|password|chave_valor)'),
  0::bigint, 'nenhuma coluna de ingestao guarda valor de segredo');

select * from finish();
rollback;
