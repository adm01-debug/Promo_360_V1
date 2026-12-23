-- Etapa 084: a tela lê a saúde das fontes só por api.saude_fontes, e só quem vê o painel 13.
begin;
set local search_path = extensions, pg_catalog;

select plan(8);

select teste.criar_personagens();
select teste.entrar('sem_sessao');
select throws_ok($$select 1 from api.saude_fontes$$, '42501', null, 'sem sessão: negado');
select teste.sair();
select teste.entrar('leitor_sem');
select is((select count(*) from api.saude_fontes), 0::bigint, 'usuário sem o painel 13 lê 0 linhas');
select teste.sair();
select teste.entrar('leitor_com');
select is((select count(*) from api.saude_fontes), 0::bigint, 'usuário só com o painel 7 lê 0 linhas');
select teste.sair();
select teste.entrar('aal1');
select is((select count(*) from api.saude_fontes), 0::bigint, 'sem a segunda etapa: 0 linhas');
select teste.sair();
select teste.entrar('master');
select is((select count(*) from api.saude_fontes), (select count(*) from ingestao.fonte), 'master lê uma linha por fonte');
select is((select count(*) from api.saude_fontes where estado <> 'aguardando_implantacao'), 0::bigint,
          'com todas as fontes desligadas, todas estão em "aguardando implantação" (cinza)');
select is((select nome || ' · ' || estagio from api.saude_fontes where fonte = 'fast'),
          (select nome || ' · ' || estagio from ingestao.fonte where codigo = 'fast'), 'a view traz o nome e o estágio da fonte');
select throws_ok($$update api.saude_fontes set estado = 'viva_com_movimento'$$, '42501', null, 'a view é só leitura');
select teste.sair();

select * from finish();
rollback;
