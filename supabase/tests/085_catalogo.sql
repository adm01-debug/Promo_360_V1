-- Etapa 085: o catálogo de indicadores carregado das fichas, com os atributos de medição.
begin;
set local search_path = extensions, pg_catalog;
select plan(11);
select teste.criar_personagens();

select is((select count(*)::integer from medida.indicador), 719, '642 indicadores + 77 números de entrada no catálogo');
select is((select count(*)::integer from medida.indicador where na_entrada), 77, '77 números de entrada marcados');
select is((select count(*)::integer from medida.indicador where tipo_agregacao = 'media'
             and unidade in ('s', 'min', 'h', 'horas', 'horas_uteis', 'dias', 'dias_uteis')), 0,
          'nenhum indicador de tempo usa média');
select is((select sentido || '/' || unidade || '/' || fonte from medida.indicador where codigo = 'P01.F5.I09'),
          'menor_melhor/min/zapp', 'atributo declarado em atributos.json chega ao banco');
select is((select sentido from medida.indicador where codigo = 'P01.E.01'), 'neutro', 'sem atributo declarado o sentido é neutro');
select throws_ok($$ update medida.indicador set sentido = 'tanto_faz' where codigo = 'P01.E.01' $$, '23514', null, 'sentido fora da lista falha');
select throws_ok($$ insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P99.F1.I01', 'kpi', '2027-T1', 1) $$,
                 null, null, 'meta com código fora do catálogo falha');

select teste.entrar('leitor_com');
select is((select count(*)::integer || '/' || count(*) filter (where painel = 7)::integer from medida.indicador), '47/47',
          'leitor com o painel 7 só enxerga os indicadores do painel 7');
select teste.sair();
select teste.entrar('leitor_sem');
select is((select count(*)::integer from medida.indicador), 0, 'leitor sem painel não enxerga o catálogo');
select teste.sair();
select teste.entrar('master');
select is((select count(*)::integer from medida.indicador), 719, 'master enxerga o catálogo inteiro');
select throws_ok($$ update medida.indicador set nome = 'x' where codigo = 'P01.E.01' $$, '42501', null, 'ninguém altera o catálogo pela sessão');
select teste.sair();

select * from finish();
rollback;
