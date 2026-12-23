-- Etapa 074: aviso guardado uma única vez; tipo fora da lista e dado pessoal não entram.
begin;
set local search_path = extensions, pg_catalog;

select plan(17);

update ingestao.fonte set tipos_aceitos = array['pedido.aprovado', 'pedido.cancelado'] where codigo = 'champions';
update ingestao.fonte set tipos_aceitos = array['gravacao.concluida'] where codigo = 'fast';

create function pg_temp.registrar(p_id uuid, p_tipo text, p_corpo jsonb default '{"ids": {"pedido_id": "p-1"}, "dados": {"valor": 10}}')
returns text language sql as $$
  select ingestao.registrar_evento(p_id, 'champions', p_tipo, '1', now(), 'corr-1', p_corpo);
$$;

-- O mesmo evento cinco vezes: uma linha, quatro repetidos.
select is(pg_temp.registrar('00000000-0000-4000-8000-000000000001', 'pedido.aprovado'), 'novo', 'primeira entrega: novo');
select is(
  (select string_agg(pg_temp.registrar('00000000-0000-4000-8000-000000000001', 'pedido.aprovado'), ',') from generate_series(1, 4)),
  'repetido,repetido,repetido,repetido', 'as quatro entregas seguintes: repetido');
select is((select count(*) from ingestao.evento_recebido), 1::bigint, 'mesmo evento_id enviado 5 vezes gera 1 linha');
select is((select repeticoes from ingestao.evento_recebido), 4, 'a linha conta as 4 repetições');

-- Tipo fora da lista: sem corpo guardado, com rejeitado.
select is(pg_temp.registrar('00000000-0000-4000-8000-000000000002', 'pedido.faturado'), 'tipo_nao_aceito', 'tipo fora da lista: tipo_nao_aceito');
select is(pg_temp.registrar('00000000-0000-4000-8000-000000000002', 'pedido.faturado'), 'tipo_nao_aceito', 'a repetição dele também');
select is((select count(*) from ingestao.evento_recebido where evento_id = '00000000-0000-4000-8000-000000000002'), 0::bigint,
          'tipo fora da lista não grava o aviso nem o corpo');
select is((select string_agg(motivo || ':' || campo, ',') from ingestao.rejeitado where evento_id = '00000000-0000-4000-8000-000000000002'),
          'tipo_nao_aceito:pedido.faturado', 'tipo fora da lista gera um rejeitado (uma linha, mesmo repetido)');

-- contato.* e fornecedor.chave_pix.* nunca entram, mesmo se alguém puser na lista.
update ingestao.fonte set tipos_aceitos = tipos_aceitos || array['contato.criado', 'fornecedor.chave_pix.alterada'] where codigo = 'champions';
select is(pg_temp.registrar('00000000-0000-4000-8000-000000000003', 'contato.criado'), 'tipo_nao_aceito', 'contato.* nunca é guardado');
select is(pg_temp.registrar('00000000-0000-4000-8000-000000000004', 'fornecedor.chave_pix.alterada'), 'tipo_nao_aceito',
          'fornecedor.chave_pix.* nunca é guardado');

-- Corpo com campo de dado pessoal, em qualquer nível.
select is(pg_temp.registrar('00000000-0000-4000-8000-000000000005', 'pedido.aprovado', '{"dados": {"cliente": {"cpf": "00000000000"}}}'),
          'dado_proibido', 'corpo com cpf: dado_proibido');
select is((select count(*) from ingestao.evento_recebido), 1::bigint, 'nenhum dos recusados virou linha de aviso');

-- Lista sem curinga.
select throws_ok($$update ingestao.fonte set tipos_aceitos = array['pedido.*'] where codigo = 'fast'$$, '23514', null,
                 'curinga na lista de tipos é recusado pelo banco');

-- Quem executa e quem lê.
select is(has_function_privilege('authenticated', 'ingestao.registrar_evento(uuid,text,text,text,timestamptz,text,jsonb)', 'EXECUTE'),
          false, 'authenticated sem EXECUTE em ingestao.registrar_evento');
select is((select rowsecurity from pg_tables where schemaname = 'ingestao' and tablename = 'evento_recebido'), true, 'RLS ligada em evento_recebido');

select teste.criar_personagens();
select teste.entrar('coordenador');
select is((select count(*) from ingestao.evento_recebido), 0::bigint, 'coordenador não lê avisos recebidos');
select teste.sair();
select teste.entrar('dev');
select is((select count(*) from ingestao.evento_recebido), 1::bigint, 'dev com as duas etapas lê');
select teste.sair();

select * from finish();
rollback;
