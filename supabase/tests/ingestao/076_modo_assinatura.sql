-- Etapa 076: o modo de assinatura é por fonte. Em estrito, aviso assinado sem carimbo de hora é
-- recusado; em transição (Q77) passa, até a data de fim.
begin;
set local search_path = extensions, pg_catalog;

select plan(9);

select is(
  (select string_agg(codigo, ', ' order by codigo) from ingestao.fonte where modo_assinatura = 'transicao'),
  'champions, design, estoki, gifts', 'só as quatro fontes da Q77 estão em transição; as demais, estrito');

update ingestao.fonte set tipos_aceitos = array['gravacao.concluida'] where codigo = 'fast';
update ingestao.fonte set tipos_aceitos = array['pedido.cancelado'] where codigo = 'champions';

select teste.entrar_como_servico();
select is(api.registrar_evento('00000000-0000-4000-8000-000000000a01', 'fast', 'gravacao.concluida', '1', now(), null, '{}', 'corpo'),
          'assinatura_recusada', 'fonte em estrito recusa aviso assinado sem carimbo de hora');
select is(api.registrar_evento('00000000-0000-4000-8000-000000000a01', 'fast', 'gravacao.concluida', '1', now(), null, '{}', 'kit'),
          'novo', 'a mesma fonte aceita o aviso com carimbo');
select is(api.registrar_evento('00000000-0000-4000-8000-000000000a02', 'champions', 'pedido.cancelado', '1', now(), null, '{}', 'corpo'),
          'novo', 'fonte em transição aceita aviso sem carimbo');
select is(api.registrar_evento('00000000-0000-4000-8000-000000000a02', 'champions', 'pedido.cancelado', '1', now(), null, '{}', 'corpo'),
          'repetido', 'reenvio do mesmo aviso em transição não conta duas vezes');
select teste.sair();

update ingestao.fonte set transicao_ate = ingestao.dia_sp(now()) - 1 where codigo = 'champions';
select teste.entrar_como_servico();
select is(api.registrar_evento('00000000-0000-4000-8000-000000000a03', 'champions', 'pedido.cancelado', '1', now(), null, '{}', 'corpo'),
          'assinatura_recusada', 'passada a data de fim da transição, volta a recusar');
select teste.sair();
select is((select count(*) from ingestao.evento_recebido), 2::bigint, 'os recusados pela assinatura não foram gravados');

-- A porta é só da chave de serviço.
select teste.criar_personagens();
select teste.entrar('master');
select throws_ok(
  $$select api.registrar_evento('00000000-0000-4000-8000-000000000a04', 'fast', 'gravacao.concluida', '1', now())$$,
  '42501', null, 'master não registra aviso');
select teste.sair();
select teste.entrar('sem_sessao');
select throws_ok(
  $$select api.registrar_evento('00000000-0000-4000-8000-000000000a04', 'fast', 'gravacao.concluida', '1', now())$$,
  '42501', null, 'sem sessão não registra aviso');
select teste.sair();

select * from finish();
rollback;
