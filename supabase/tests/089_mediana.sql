-- Etapa 089: mediana, pior caso, pior quarto, amostra mínima e a proibição de média para tempo.
begin;
set local search_path = extensions, pg_catalog;
select plan(10);
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');

select is(medida.mediana(array[10, 12, 11, 13, 900]::numeric[]), 12::numeric, 'um caso extremo não desloca a mediana');
select is(medida.pior_caso(array[10, 12, 11, 13, 900]::numeric[], 'menor_melhor'), 900::numeric, 'pior caso de tempo é o extremo (o maior)');
select is(medida.pior_caso(array[10, 12, 11, 13, 900]::numeric[], 'maior_melhor'), 10::numeric, 'pior caso de margem é o menor');
select is(medida.pior_quarto(array[1, 2, 3, 4, 5]::numeric[]), 4::numeric, 'pior quarto é o percentil 75');
select is(medida.mediana('{}'::numeric[]), null, 'lista vazia não vira zero');

select is(medida.estado_do_valor('P01.F5.I09', 7, 2), 'com_dado', 'sem amostra mínima cadastrada o valor sai com dado');
select set_config('p360.motivo', 'teste da etapa 089', true);
update config.parametro set valor = '5'::jsonb where chave = 'medida.amostra_minima_padrao';
select is(medida.estado_do_valor('P01.F5.I09', 7, 2), 'historico_em_formacao', 'amostra abaixo do mínimo do parâmetro: histórico em formação');
update medida.indicador set amostra_minima = 2 where codigo = 'P01.F5.I09';
select is(medida.estado_do_valor('P01.F5.I09', 7, 2), 'com_dado', 'o mínimo do próprio indicador vale antes do parâmetro');

insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, n_amostra, gerado_em)
values ('simulador', 'P01.F5.I05', '{}', jsonb_build_object('tipo', 'agora', 'inicio', to_char(now(), 'YYYY-MM-DD'), 'fim', to_char(now(), 'YYYY-MM-DD')), 3.5, 'dias', 1, now());
select medida.gravar_lote();
select is((select estado || '/' || valor || '/' || n_amostra from medida.valor_atual where indicador = 'P01.F5.I05'), 'historico_em_formacao/3.5/1',
          'mediana entregue pela fonte é guardada como veio, com o n_amostra à vista');

select throws_ok($$ update medida.indicador set tipo_agregacao = 'media' where codigo = 'P01.F5.I09' $$, '23514', null,
                 'indicador de tempo com média falha');

select * from finish();
rollback;
