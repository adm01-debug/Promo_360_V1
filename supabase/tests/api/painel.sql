-- Etapa 010: api.painel(n) entrega a ficha do painel só a quem está ativo, com as duas etapas e com
-- o painel liberado. Ninguém lê config.ficha_painel direto.
begin;
set local search_path = extensions, pg_catalog;
select plan(24);

select teste.criar_personagens();

select is((select count(*) from config.ficha_painel), 13::bigint, 'as 13 fichas estão carregadas');
select is(
  (select string_agg(conteudo ->> 'nome', ' · ' order by painel) from config.ficha_painel),
  'Visão geral · Comercial · Rentabilidade · Financeiro · Compras · Estoque · Gravação · Logística · Comunicação · Pessoas · Sentinela · Visão · Sistemas',
  'cada linha guarda a ficha do painel do seu número, na ordem da navegação');
select is(
  (select count(*) from config.historico_alteracao
   where tabela = 'config.ficha_painel' and operacao = 'INSERT' and motivo like 'carga das fichas de painel%'),
  13::bigint, 'a carga ficou no histórico, com o motivo');

select ok(not has_function_privilege('anon', 'api.painel(integer)', 'EXECUTE'), 'anon não executa api.painel');
select ok(not has_table_privilege('authenticated', 'config.ficha_painel', 'SELECT'), 'authenticated não lê a tabela das fichas');

select teste.entrar('sem_sessao');
select throws_ok($$ select api.painel(7) $$, '42501', null, 'sem sessão: 42501');
select teste.sair();

select teste.entrar('aal1');
select throws_ok($$ select api.painel(7) $$, '42501', 'sem acesso a este painel', 'só com a senha (sem a segunda etapa), mesmo com o painel liberado: 42501');
select teste.sair();

select teste.entrar_como(teste.personagem('master'), 'aal1');
select throws_ok($$ select api.painel(1) $$, '42501', 'sem acesso a este painel', 'o dono sem a segunda etapa: 42501');
select teste.sair();

select teste.entrar('leitor_sem');
select throws_ok($$ select api.painel(7) $$, '42501', 'sem acesso a este painel', 'leitor sem painel liberado: 42501');
select teste.sair();

select teste.entrar('leitor_com');
select is((select api.painel(7) ->> 'nome'), 'Gravação', 'leitor com o painel 7 liberado recebe a ficha da Gravação');
select throws_ok($$ select api.painel(8) $$, '42501', 'sem acesso a este painel', 'o mesmo leitor não recebe a ficha de outro painel');
select throws_ok($$ select 1 from config.ficha_painel $$, '42501', null, 'e não lê a tabela direto');
select teste.sair();

select teste.entrar('inativo');
select throws_ok($$ select api.painel(7) $$, '42501', 'sem acesso a este painel', 'conta desativada, mesmo com o painel liberado: 42501');
select teste.sair();

select teste.entrar('coordenador');
select is((select api.painel(3) ->> 'nome'), 'Rentabilidade', 'o Coordenador Comercial recebe a ficha do painel 3');
select teste.sair();

select teste.entrar('dev');
select is((select api.painel(13) ->> 'nome'), 'Sistemas', 'o desenvolvedor recebe a ficha do painel 13');
select throws_ok($$ select api.painel(3) $$, '42501', 'sem acesso a este painel', 'o desenvolvedor nunca recebe a do painel 3 (Q73)');
select teste.sair();

-- O dono recebe as 13, e o que recebe é exatamente o que está guardado.
create temp table lido (painel integer, conteudo jsonb) on commit drop;
grant select, insert on lido to public;
select teste.entrar('master');
select lives_ok($$ insert into lido select n, api.painel(n) from generate_series(1, 13) n $$, 'o dono recebe as 13 fichas');
select throws_ok($$ select api.painel(0) $$, '42501', 'sem acesso a este painel', 'painel 0 não existe: mesma resposta de quem não tem acesso');
select throws_ok($$ select api.painel(14) $$, '42501', 'sem acesso a este painel', 'painel 14 não existe: mesma resposta');
select throws_ok($$ select api.painel(null) $$, '42501', 'sem acesso a este painel', 'número nulo: 42501');
select throws_ok($$ select 1 from config.ficha_painel $$, '42501', null, 'nem o dono lê a tabela direto');
select teste.sair();
select is(
  (select count(*) from lido l join config.ficha_painel f on f.painel = l.painel and f.conteudo = l.conteudo),
  13::bigint, 'o que api.painel devolve é o conteúdo guardado, nos 13 painéis');

-- Ficha ainda não carregada: quem pode ver recebe "não encontrada" (P0002), nunca uma ficha vazia.
select set_config('p360.motivo', 'teste: ficha ausente', true);
delete from config.ficha_painel where painel = 7;
select teste.entrar('master');
select throws_ok($$ select api.painel(7) $$, 'P0002', null, 'ficha não carregada: P0002 para quem pode ver');
select teste.sair();
select teste.entrar('leitor_sem');
select throws_ok($$ select api.painel(7) $$, '42501', 'sem acesso a este painel', 'e 42501 para quem não pode: a resposta não revela se a ficha existe');
select teste.sair();

select * from finish();
rollback;
