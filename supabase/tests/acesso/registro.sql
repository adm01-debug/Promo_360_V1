-- Etapa 048: registro de acesso (só acréscimo) e pedido de troca do autenticador.
begin;
set local search_path = extensions, pg_catalog;
select plan(15);

select teste.criar_personagens();

select teste.entrar('leitor_com');
select lives_ok($$ select api.registrar_acesso('painel_aberto', 7, null) $$, 'leitor registra painel_aberto');
select is((select count(*) from acesso.registro_acesso), 0::bigint, 'leitor lê 0 linhas de acesso.registro_acesso');
select throws_ok($$ update acesso.registro_acesso set tipo = 'saida' $$, '42501', null, 'update falha para authenticated');
select throws_ok($$ delete from acesso.registro_acesso $$, '42501', null, 'delete falha para authenticated');
select throws_ok($$ select api.registrar_acesso('tipo_inventado', null, null) $$, '23514', null, 'tipo fora da lista falha (23514)');
select teste.sair();

select results_eq(
  $$ select usuario_id, tipo, painel, nivel_aal from acesso.registro_acesso $$,
  format($$ values (%L::uuid, 'painel_aberto', 7, 'aal2') $$, teste.personagem('leitor_com')),
  'gravou 1 linha com o usuario_id da sessão');

select teste.entrar_como_servico();
select throws_ok($$ update acesso.registro_acesso set tipo = 'saida' $$, '42501', null, 'update falha para service_role');
select throws_ok($$ delete from acesso.registro_acesso $$, '42501', null, 'delete falha para service_role');
select teste.sair();
select throws_like($$ delete from acesso.registro_acesso $$, '%só de acréscimo%', 'nem o papel das migrations apaga: o gatilho recusa');

select teste.entrar('aal1');
select throws_ok($$ select api.registrar_acesso('painel_aberto', 7, null) $$, '42501', null, 'em aal1, tipo diferente de negado falha (42501)');
select lives_ok($$ select api.registrar_acesso('negado', 7, null) $$, 'em aal1, o tipo negado é aceito');
select lives_ok($$ select api.pedir_troca_autenticador() $$, 'em aal1, pedir_troca_autenticador() funciona');
select lives_ok($$ select api.pedir_troca_autenticador() $$, 'a segunda chamada não falha');
select teste.sair();
select is(
  (select count(*) from acesso.pedido_recuperacao where usuario_id = teste.personagem('aal1') and estado = 'aberto'),
  1::bigint, 'e não cria outro pedido: 1 pedido aberto');

select teste.entrar('master');
select is((select count(*) from acesso.registro_acesso), 2::bigint, 'master lê todas as linhas do registro');
select teste.sair();

select * from finish();
rollback;
