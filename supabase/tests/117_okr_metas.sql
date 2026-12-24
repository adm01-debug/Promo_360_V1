-- Etapa 228: metas dos OKRs por api.okr_metas, com a regra de acesso do painel.
begin;
set local search_path = extensions, pg_catalog;
select plan(10);
select teste.criar_personagens();
insert into acesso.permissao_painel (usuario_id, painel, liberado_por) values (teste.personagem('coordenador'), 4, teste.personagem('master'))
on conflict do nothing;

select teste.entrar('sem_sessao');
select throws_ok($$ select * from api.okr_metas(2) $$, '42501', null, 'anon não executa api.okr_metas');
select throws_ok($$ select * from config.okr_meta $$, '42501', null, 'anon não lê a tabela');
select teste.sair();

select teste.entrar('aal1');
select throws_ok($$ select * from api.okr_metas(7) $$, '42501', null, 'sem a segunda etapa não lê, nem o painel liberado');
select teste.sair();

select teste.entrar('leitor_com');
select throws_ok($$ select * from api.okr_metas(2) $$, '42501', null, 'quem não tem o painel 2 não lê as metas dele');
select is((select count(*)::integer from api.okr_metas(7)), 0, 'painel liberado e sem meta escrita: 0 linhas');
select throws_ok($$ select * from config.okr_meta $$, '42501', null, 'logado não lê a tabela direto');
select teste.sair();

select teste.entrar('inativo');
select throws_ok($$ select * from api.okr_metas(7) $$, '42501', null, 'conta desativada não lê');
select teste.sair();

select teste.entrar('coordenador');
select is((select string_agg(indicador_codigo || '=' || meta || unidade, ',' order by indicador_codigo) from api.okr_metas(2)),
          'P02.E.02=8h,P02.E.03=30%', 'quem tem o painel 2 lê as duas metas escritas');
select is((select count(*)::integer from api.okr_metas(4)), 1, 'e a do painel 4');
select teste.sair();

select teste.entrar('master');
select is((select count(*)::integer from api.okr_metas(2)) + (select count(*)::integer from api.okr_metas(4)), 3, 'o dono lê as três');
select teste.sair();

select * from finish();
rollback;
