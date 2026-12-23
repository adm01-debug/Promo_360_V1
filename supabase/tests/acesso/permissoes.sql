-- Etapas 046 e 047: permissão por painel, dado sensível e api.minhas_permissoes().
begin;
set local search_path = extensions, pg_catalog;
select plan(27);

select teste.criar_personagens();

-- 046: gatilho e restrições (como o papel das migrations; a escrita real é pelas RPCs api.admin_*).
select throws_like(
  format($$ insert into acesso.permissao_painel (usuario_id, painel) values (%L, 3) $$, teste.personagem('leitor_com')),
  '%painel 3 (Rentabilidade)%', '046: linha do painel 3 para leitor sem a marca falha com a mensagem do gatilho');
select throws_like(
  format($$ insert into acesso.permissao_painel (usuario_id, painel) values (%L, 3) $$, teste.personagem('dev')),
  '%painel 3 (Rentabilidade)%', '046/Q73: linha do painel 3 para o dev falha');
select throws_ok(
  format($$ insert into acesso.permissao_painel (usuario_id, painel) values (%L, 14) $$, teste.personagem('leitor_com')),
  '23514', null, '046: painel = 14 falha (23514)');

-- 047: gatilho do dado sensível.
select throws_like(
  format($$ insert into acesso.permissao_dado_sensivel (usuario_id, tipo) values (%L, 'margem') $$, teste.personagem('leitor_com')),
  '%margem só para o dono e o Coordenador Comercial%', '047: margem para leitor sem a marca falha');
select throws_like(
  format($$ insert into acesso.permissao_dado_sensivel (usuario_id, tipo) values (%L, 'salario') $$, teste.personagem('dev')),
  '%desenvolvedor não recebe dado sensível%', '047: qualquer tipo para o dev falha');
select throws_ok(
  format($$ insert into acesso.permissao_dado_sensivel (usuario_id, tipo) values (%L, 'religiao') $$, teste.personagem('leitor_com')),
  '23514', null, '047: tipo fora da lista falha (23514)');

select teste.entrar('leitor_com');
select is(acesso.pode_ver_painel(7), true, '046: leitor com linha do painel 7 vê o 7');
select is(acesso.pode_ver_painel(2), false, '046: e não vê o 2');
select is(acesso.pode_ver_painel(99), false, '046: painel fora de 1 a 13 devolve falso');
select throws_ok(
  $$ insert into acesso.permissao_painel (usuario_id, painel) values ((select auth.uid()), 2) $$,
  '42501', null, '046: insert como authenticated falha (42501)');
select is((select count(*) from acesso.permissao_painel), 1::bigint, '046: leitor lê só as próprias liberações');
select is(acesso.pode_ver_dado_sensivel('salario'), false, '047: leitor sem liberação não vê salário');
select is(acesso.pode_ver_dado_sensivel('qualquer_coisa'), false, '047: tipo desconhecido devolve falso');
select results_eq(
  $$ select perfil, paineis, dados_sensiveis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values ('leitor', array[7], '{}'::text[], false, true) $$,
  '047: minhas_permissoes() do leitor do painel 7 = {7}, sem administrar');
select teste.sair();

select teste.entrar('aal1');
select is((select count(*) from api.minhas_permissoes()), 0::bigint, '047: em sessão aal1, minhas_permissoes() não devolve linha');
select is(acesso.pode_ver_painel(7), false, '046: em aal1 nem o painel liberado é visto');
select teste.sair();

select teste.entrar('coordenador');
select is(acesso.pode_ver_painel(3), true, '046: Coordenador Comercial com linha do painel 3 vê o 3');
select is(acesso.pode_ver_dado_sensivel('margem'), true, '047: e vê margem');
select is(acesso.pode_ver_dado_sensivel('salario'), false, '047: mas não vê salário');
select teste.sair();
update acesso.usuario set eh_coordenador_comercial = false where id = teste.personagem('coordenador');
select teste.entrar('coordenador');
select is(acesso.pode_ver_painel(3), false, '046: ao desmarcar a marca, deixa de ver o 3 sem apagar a linha');
select is(acesso.pode_ver_dado_sensivel('margem'), false, '047: e deixa de ver margem');
select teste.sair();
select is(
  (select count(*) from acesso.permissao_painel where usuario_id = teste.personagem('coordenador') and painel = 3),
  1::bigint, '046: a linha do painel 3 continua no lugar');

select teste.entrar('dev');
select is(acesso.pode_ver_painel(13), true, '046: dev vê o painel 13 (Sistemas)');
select is(acesso.pode_ver_painel(3), false, '046: dev não vê o painel 3');
select results_eq(
  $$ select perfil, paineis, dados_sensiveis, pode_administrar from api.minhas_permissoes() $$,
  $$ values ('dev', array[13], '{}'::text[], true) $$,
  '047/Q73: dev = painel 13, nenhum dado sensível, administra');
select teste.sair();

select teste.entrar('master');
select results_eq(
  $$ select perfil, cardinality(paineis), cardinality(dados_sensiveis), pode_administrar from api.minhas_permissoes() $$,
  $$ values ('master', 13, 4, true) $$,
  '047: master = 13 painéis, os quatro dados sensíveis, administra');
select teste.sair();

select teste.entrar('inativo');
select results_eq(
  $$ select paineis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values ('{}'::integer[], false, false) $$,
  '047: conta desativada recebe a própria linha com ativo = false e nada liberado');
select teste.sair();

select * from finish();
rollback;
