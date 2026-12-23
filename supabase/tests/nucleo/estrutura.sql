-- Etapas 037, 038 e 039: referências do núcleo (estrutura, pessoa, posto e cobertura).
begin;
set local search_path = extensions, pg_catalog;
select plan(17);

-- 037: só `unidade` nasce com linhas.
select is((select count(*) from nucleo.unidade), 2::bigint, 'nucleo.unidade nasce com 2 linhas');
select is(
  (select count(*) from nucleo.empresa_emissora) + (select count(*) from nucleo.setor) + (select count(*) from nucleo.cargo),
  0::bigint, 'empresa_emissora, setor e cargo nascem vazias');

-- A ingestão (service_role) escreve.
select teste.entrar_como_servico();
select lives_ok($$
  insert into nucleo.setor (id, chave_origem, nome_exibicao, sistema_origem)
  values ('5e700000-0000-0000-0000-000000000001', 'setor-teste', 'Setor de Teste', 'teste')
$$, 'service_role insere em nucleo.setor');
select lives_ok($$
  insert into nucleo.pessoa_ref (id, chave_dp, nome_exibicao, setor_id, sistema_origem)
  values ('9e550000-0000-0000-0000-000000000001', 'dp-teste-1', 'Pessoa Fictícia Um', '5e700000-0000-0000-0000-000000000001', 'teste')
$$, 'service_role insere em nucleo.pessoa_ref');
select throws_ok($$
  insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-teste-1', 'Outra Fictícia', 'teste')
$$, '23505', null, '038: segunda linha com a mesma chave_dp falha (23505)');
select throws_ok($$ delete from nucleo.pessoa_ref $$, '42501', null, '038: nem a ingestão apaga colaborador');

-- 039: posto e cobertura.
select throws_ok($$
  insert into nucleo.posto_ref (chave_origem, nome_exibicao, tipo, sistema_origem) values ('posto-x', 'Posto X', 'outro', 'teste')
$$, '23514', null, '039: tipo de posto fora da lista falha (23514)');
select lives_ok($$
  insert into nucleo.posto_ref (id, chave_origem, nome_exibicao, tipo, sistema_origem)
  values ('b0570000-0000-0000-0000-000000000001', 'posto-bancada', 'Bancada Fictícia', 'fixo_bancada', 'teste')
$$, '039: posto sem titular é aceito');
select throws_ok($$
  insert into nucleo.cobertura_ref (posto_id, pessoa_que_cobre_id, sistema_origem)
  values ('b0570000-0000-0000-0000-000000000001', '9e550000-0000-0000-0000-00000000dead', 'teste')
$$, '23503', null, '039: cobertura com pessoa inexistente falha (23503)');
select lives_ok($$
  insert into nucleo.cobertura_ref (posto_id, pessoa_que_cobre_id, sistema_origem)
  values ('b0570000-0000-0000-0000-000000000001', '9e550000-0000-0000-0000-000000000001', 'teste')
$$, '039: cobertura com pessoa existente é aceita');
select teste.sair();

-- Sessão com as duas etapas, mas de quem não é usuário do painel: lê 0 linhas.
select teste.entrar_como(teste.criar_usuario('forasteira'), 'aal2');
select is((select count(*) from nucleo.setor), 0::bigint, '037: sessão aal2 de quem não é usuário lê 0 linhas de setor');
select is((select count(*) from nucleo.pessoa_ref), 0::bigint, '038: e 0 linhas de pessoa_ref');
select is(
  (select count(*) from nucleo.posto_ref) + (select count(*) from nucleo.cobertura_ref),
  0::bigint, '039: e 0 linhas de posto_ref e cobertura_ref');
select throws_ok($$
  insert into nucleo.setor (chave_origem, nome_exibicao, sistema_origem) values ('x', 'X', 'teste')
$$, '42501', null, '037: insert em nucleo.setor como authenticated falha (42501)');
select throws_ok($$ delete from nucleo.pessoa_ref $$, '42501', null, '038: delete em nucleo.pessoa_ref como authenticated falha (42501)');
select throws_ok($$ update nucleo.posto_ref set critico = true $$, '42501', null, '039: update em nucleo.posto_ref como authenticated falha (42501)');
select teste.sair();

-- Quem não entrou não alcança nem o esquema.
select teste.entrar_como(null, null);
select throws_ok($$ select count(*) from nucleo.unidade $$, '42501', null, 'sem sessão não lê nucleo.unidade (42501)');
select teste.sair();

select * from finish();
rollback;
