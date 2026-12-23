-- Etapa 086: medida.recorte e medida.obter_recorte.
begin;
set local search_path = extensions, pg_catalog;
select plan(10);
select teste.criar_personagens();
insert into nucleo.empresa_emissora (chave_origem, nome_exibicao, sistema_origem) values ('empresa-a', 'Empresa A', 'teste'), ('empresa-b', 'Empresa B', 'teste');
insert into nucleo.setor (chave_origem, nome_exibicao, sistema_origem) values ('setor-086', 'Setor Fictício', 'teste');

select is(medida.obter_recorte(p_empresa => 'empresa-a', p_setor => 'setor-086'),
          medida.obter_recorte(p_empresa => 'empresa-a', p_setor => 'setor-086'),
          'o mesmo recorte pedido duas vezes devolve o mesmo identificador');
select is((select count(*)::integer from medida.recorte where setor = 'setor-086'), 1, 'e existe uma linha só');
select isnt(medida.obter_recorte(), medida.obter_recorte(p_empresa => 'empresa-a'), '"todas" e uma empresa são recortes distintos');
select isnt(medida.obter_recorte(p_empresa => 'empresa-a'), medida.obter_recorte(p_empresa => 'empresa-b'), 'cada empresa tem o seu recorte');
select medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem');
select is((select nivel from medida.recorte where pessoa = 'dp-ficticio-leitor_sem'), 'pessoa', 'recorte com pessoa é do nível pessoa');
select throws_ok($$ select medida.obter_recorte(p_pessoa => 'dp-que-nao-existe') $$, '23503', null, 'pessoa inexistente no núcleo é recusada');
select throws_ok($$ select medida.obter_recorte(p_setor => 'setor-que-nao-existe') $$, '23503', null, 'setor inexistente é recusado');
select throws_ok($$ select medida.obter_recorte(p_empresa => 'empresa-que-nao-existe') $$, '23503', null, 'empresa inexistente é recusada');

select teste.entrar('coordenador');
select is((select count(*)::integer from medida.recorte where nivel = 'pessoa'), 0, 'leitor sem dado sensível de pessoa não lê recorte do nível pessoa');
select teste.sair();
select teste.entrar('master');
select is((select count(*)::integer from medida.recorte where nivel = 'pessoa'), 1, 'master lê o recorte do nível pessoa');
select teste.sair();

select * from finish();
rollback;
