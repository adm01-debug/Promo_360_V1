-- Trilhas da linha do dia por função (Q29): o dono marca, a leitura devolve, valor estranho é recusado.
begin;
set local search_path = extensions, pg_catalog;
select plan(6);
select teste.criar_personagens();
create temp table alvo on commit drop as select null::uuid id where false;
grant select, insert on alvo to authenticated;

select teste.entrar('master');
insert into alvo select id from api.administracao_opcoes() where tipo = 'setor' order by id limit 1;
select lives_ok(format($$ select api.admin_definir_regra_posto('{"setor_id": "%s", "trilhas": ["jornada", "computador"]}', 'primeira') $$,
  (select id from alvo)), 'o dono marca as trilhas');
select is((select trilhas from api.administracao_regras_posto() where setor_id = (select id from alvo)), array['jornada', 'computador'], 'a leitura devolve as marcadas');
select throws_ok(format($$ select api.admin_definir_regra_posto('{"setor_id": "%s", "trilhas": ["banheiro"]}', 'x') $$,
  (select id from alvo)), '23514', null, 'trilha que não existe é recusada');
select lives_ok(format($$ select api.admin_definir_regra_posto('{"id": "%s", "setor_id": "%s"}', 'limpar') $$,
  (select id from api.administracao_regras_posto() where setor_id = (select id from alvo)),
  (select id from alvo)), 'regravar sem trilhas');
select is((select trilhas from api.administracao_regras_posto() where setor_id = (select id from alvo)), '{}'::text[], 'volta a "não definido"');
select teste.sair();

select teste.entrar('leitor_com');
select throws_ok($$ select * from api.administracao_regras_posto() $$, '42501', null, 'leitor continua sem ler as regras');
select teste.sair();
select * from finish();
rollback;
