-- Etapa 068: ingestao.coletar dispara um GET do pg_net e registra a coleta pendente, sem guardar a chave.
-- (A chamada de verdade contra o simulador está em 069_coleta_simulador.sh; aqui a transação é desfeita
-- antes de o pg_net enviar qualquer coisa.)
begin;
set local search_path = extensions, pg_catalog;

select plan(12);

insert into ingestao.fonte (codigo, nome, tipo, url_porta, nome_segredo_vault, ativa, ligada_em, estagio) values
  ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/boa/indicadores-360', 'promo360_leitura_simulador', true, now(), 'em_implantacao'),
  ('simuladorsemchave', 'Simulador sem chave', 'teste', 'http://127.0.0.1:9/boa/indicadores-360', 'promo360_leitura_simuladorsemchave', true, now(), 'em_implantacao');
select vault.create_secret('valor-ficticio-do-teste-068', 'promo360_leitura_simulador', 'segredo de teste');

create temp table antes on commit drop as select count(*) as pedidos from net.http_request_queue;

-- Fonte inativa ou sem endereço: nada acontece.
select is(ingestao.coletar('fast'), null, 'fonte inativa: coletar devolve nulo');
select is(ingestao.coletar('promo360'), null, 'fonte interna nunca é coletada');
select is((select count(*) from ingestao.execucao_coleta), 0::bigint, 'fonte inativa: 0 linhas de coleta');
select is((select count(*) from net.http_request_queue), (select pedidos from antes), 'fonte inativa: 0 requisições');

-- Fonte ativa: uma chamada, uma linha pendente com o número do pedido do pg_net.
select isnt(ingestao.coletar('simulador'), null, 'fonte ativa: coletar devolve o id da coleta');
select is(
  (select count(*) from ingestao.execucao_coleta where fonte = 'simulador' and resultado = 'pendente' and pedido_net_id is not null),
  1::bigint, 'uma chamada gera uma linha pendente com pedido_net_id');
select is(
  (select method::text || ' ' || (headers ->> 'Authorization' = 'Bearer valor-ficticio-do-teste-068')::text
   from net.http_request_queue q
   where q.id = (select pedido_net_id from ingestao.execucao_coleta where fonte = 'simulador')),
  'GET true', 'o pedido é um GET com a chave do Vault no cabeçalho de autorização');

-- Segunda chamada com coleta pendente não dispara.
select is(ingestao.coletar('simulador'), null, 'coleta pendente segura a segunda chamada');
select is((select count(*) from net.http_request_queue), (select pedidos + 1 from antes), 'só uma requisição na fila do pg_net');

-- A chave nunca entra no registro da coleta.
select is(
  (select count(*) from ingestao.execucao_coleta e where e::text like '%valor-ficticio-do-teste-068%'),
  0::bigint, 'ingestao.execucao_coleta não contém a chave');

-- Sem chave no Vault: não chama e registra erro (nunca "ok").
create temp table sem_chave on commit drop as select ingestao.coletar('simuladorsemchave') as id;
select is(
  (select resultado || ' · ' || erro from ingestao.execucao_coleta where id = (select id from sem_chave)),
  'erro_http · chave de leitura ausente no Vault (promo360_leitura_simuladorsemchave)',
  'fonte sem chave gravada: coleta registrada como erro, sem requisição');

select teste.criar_personagens();
select teste.entrar('dev');
select throws_ok($$select ingestao.coletar('simulador')$$, '42501', null, 'sessão de usuário não dispara coleta');
select teste.sair();

select * from finish();
rollback;
