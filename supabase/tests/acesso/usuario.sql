-- Etapas 044 e 045: perfil, usuário e a segunda etapa valendo dentro da RLS.
begin;
set local search_path = extensions, pg_catalog;
select plan(21);

select teste.criar_personagens();

-- 044
select throws_like(
  $$ select acesso.definir_master_inicial(teste.criar_usuario('segunda-dona')) $$,
  '%já existe master%', '044: segunda chamada de definir_master_inicial falha com "já existe master"');
select throws_ok(
  $$ select acesso.vincular_usuario(teste.criar_usuario('sem-cadastro'), 'dp-que-nao-existe') $$,
  'P0002', null, '044: vincular_usuario com chave_dp inexistente falha');
select throws_ok(
  $$ insert into acesso.usuario (id, perfil_codigo, origem) values (teste.criar_usuario('leitor-solto'), 'leitor', 'teste') $$,
  '23514', null, '044: leitor sem pessoa_id falha (23514)');
select is(
  (select pessoa_id is null from acesso.usuario where id = teste.personagem('master')),
  true, '044/Q76: master entra sem vínculo com colaborador do DP');

select teste.entrar('leitor_com');
select throws_ok(
  $$ insert into acesso.usuario (id, perfil_codigo, origem) values (gen_random_uuid(), 'master', 'teste') $$,
  '42501', null, '044: insert em acesso.usuario como authenticated falha (42501)');
select throws_ok(
  $$ update acesso.usuario set perfil_codigo = 'master' $$,
  '42501', null, '044: update em acesso.usuario como authenticated falha (42501)');
select throws_ok(
  $$ select acesso.definir_dev((select auth.uid())) $$,
  '42501', null, '044: authenticated não executa definir_dev');
select is((select count(*) from acesso.usuario), 1::bigint, '044: leitor em aal2 lê só a própria linha');
select is((select count(*) from nucleo.setor), 1::bigint, '045: leitor ativo em aal2 lê nucleo.setor');
select is(acesso.usuario_ativo(), true, '045: usuario_ativo() verdadeiro para leitor ativo em aal2');
select is(acesso.eh_master() or acesso.eh_dev(), false, '045: leitor não é master nem dev');
select teste.sair();

select teste.entrar('aal1');
select is((select count(*) from nucleo.setor), 0::bigint, '045: o mesmo leitor em aal1 lê 0 linhas de nucleo.setor');
select is((select count(*) from acesso.usuario), 0::bigint, '045: em aal1 não lê nem a própria linha');
select teste.sair();

select teste.entrar_como(teste.personagem('master'), 'aal1');
select is(acesso.eh_master(), false, '045: master em sessão aal1: eh_master() = false');
select teste.sair();
select teste.entrar('master');
select is(acesso.eh_master(), true, '045: master em aal2: eh_master() = true');
select is((select count(*) from acesso.usuario), 6::bigint, '045: master lê todos os usuários');
select teste.sair();

select teste.entrar('dev');
select is(acesso.eh_dev(), true, '045: dev em aal2: eh_dev() = true');
select is((select count(*) from acesso.usuario), 6::bigint, '045: dev lê todos os usuários (administração)');
select teste.sair();

select teste.entrar('inativo');
select is(acesso.usuario_ativo(), false, '045: usuário com ativo = false em aal2: usuario_ativo() = false');
select is((select count(*) from nucleo.setor), 0::bigint, '045: e lê 0 linhas de nucleo.setor');
select teste.sair();

select is(has_function_privilege('anon', 'acesso.eh_master()', 'EXECUTE'), false, '045: anon não executa acesso.eh_master()');

select * from finish();
rollback;
