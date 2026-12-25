-- Etapas 227 a 234: leituras da administração e acertos na escrita.
begin;
set local search_path = extensions, pg_catalog;
select plan(36);
select teste.criar_personagens();

select teste.entrar('leitor_com');
select throws_ok($$ select * from api.administracao_parametros() $$, '42501', null, 'leitor não lê os parâmetros');
select throws_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', '45', 'x') $$, '42501', null, 'leitor não grava parâmetro');
select throws_ok($$ select api.decidir_silencio('A-P07-G0-03', 'liberada', 'x') $$, '42501', null, 'leitor não promove alerta');
select teste.sair();

select teste.entrar('master');
-- Parâmetros (227)
select lives_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', '45', 'reunião longa') $$, 'dono muda um parâmetro');
select results_eq(
  $$ select valor, valor_anterior, mudou_motivo from api.administracao_parametros() where chave = 'sessao.inatividade_min' $$,
  $$ values ('45'::jsonb, '30'::jsonb, 'reunião longa') $$, 'a leitura mostra o valor, o anterior e o motivo');
select isnt((select mudou_quem from api.administracao_parametros() where chave = 'sessao.inatividade_min'), null, 'e quem mudou');
select throws_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', '"trinta"', 'x') $$, '22023', null, 'texto em parâmetro numérico é recusado');
select throws_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', '-1', 'x') $$, '22023', null, 'número negativo é recusado');
select throws_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', 'null', 'x') $$, '22004', null, 'nulo em JSON é recusado');
select throws_ok($$ select api.admin_definir_parametro('resumo.hora', '"25:00"', 'x') $$, '22023', null, 'hora impossível é recusada');
select throws_ok($$ select api.admin_definir_parametro('periodo.padrao', '"sempre"', 'x') $$, '22023', null, 'período desconhecido é recusado');
select lives_ok($$ select api.admin_definir_parametro('periodo.padrao', '"esta_semana"', 'x') $$, 'período conhecido é aceito');
select lives_ok($$ select api.admin_definir_parametro('medida.amostra_minima_padrao', '5', 'x') $$, 'parâmetro ainda vazio aceita número');

-- Metas (228)
select is((select count(*) from api.administracao_metas(7, '2099-T1')), (select count(*) from api.administracao_metas(7, '2098-T1')), 'todo indicador do painel aparece, com ou sem meta');
select lives_ok($$ select api.admin_definir_meta('P07.F2.I03', 'kpi', '2099-T1', null, 10, 'primeira meta') $$, 'dono grava meta futura');
select is((select valor from api.administracao_metas(7, '2099-T1') where indicador_codigo = 'P07.F2.I03'), 10::numeric, 'a meta aparece na leitura');
select is((select valor from api.administracao_metas(7, '2099-T2') where indicador_codigo = 'P07.F2.I03'), null, 'e em outro trimestre continua em branco');
select throws_ok($$ select api.admin_definir_meta('P07.F2.I03', 'kpi', '2020-T1', null, 10, 'x') $$, '22023', null, 'período encerrado não muda');
select throws_ok($$ select api.administracao_definir_meta_okr(2, 'trecho que não existe', 1, '%', 'maior_melhor', 'x') $$, 'P0002', null, 'resultado-chave fora da ficha é recusado');
select lives_ok($$ select api.administracao_definir_meta_okr(2, 'conversão de orçamentos acima de 30% (meta já escrita pelo dono)', 35, '%', 'maior_melhor', 'subiu') $$, 'dono muda a meta de um OKR');
select results_eq($$ select meta, indicador_codigo from api.okr_metas(2) where trecho like 'conversão%' $$, $$ values (35::numeric, 'P02.E.03') $$, 'o painel lê a meta nova, ainda ligada ao indicador');
select lives_ok($$ select api.administracao_definir_meta_okr(2, 'conversão de orçamentos acima de 30% (meta já escrita pelo dono)', null, null, null, 'voltar') $$, 'meta de OKR volta a ficar em branco');
select is((select (valor_anterior ->> 'meta')::numeric from api.administracao_historico(1, 0, 'config.okr_meta')), 35::numeric, 'e o valor que valia fica no histórico');

-- Alertas (229)
select is((select sum(n) from (select (select count(*) from api.administracao_alertas(p)) n from generate_series(1, 13) p) t), 274::numeric, 'o dono vê as 274 regras');
select lives_ok($$ select api.decidir_silencio('A-P07-G0-03', 'liberada', 'acertou') $$, 'dono promove uma regra');
select is((select fase from api.administracao_alertas(7) where codigo = 'A-P07-G0-03'), 'liberada', 'a leitura mostra a fase nova');

-- Destinatários (230), posto (231) e chaves (233)
select is((select count(*) from api.administracao_destinatarios() where papel = 'ti' and not resolvido), 1::bigint, 'papel que não aponta para ninguém aparece como não resolvido');
select throws_ok(format($$ select api.admin_definir_regra_posto('{"setor_id": "%s", "zonas_validas": ["Banheiro 1"]}', 'x') $$,
  (select id from api.administracao_opcoes() where tipo = 'setor' limit 1)), '23514', null, 'zona de banheiro é recusada');
select is((select count(*) from api.administracao_chaves() where ligada), 0::bigint, 'todas as chaves nascem desligadas');

-- Histórico (234)
select is((select registro_nome from api.administracao_historico(1, 0, 'config.parametro') ), (select descricao from api.administracao_parametros() where chave = 'medida.amostra_minima_padrao'), 'o histórico diz o nome do que mudou, não o código');
select is((select registro_nome from api.administracao_historico(1, 0, 'acesso.permissao_painel', null, null, null)), 'Personagem Fictício coordenador', 'e o nome da pessoa na liberação de painel');
select is((select count(*) from api.administracao_historico(100, 0) where registro_nome is null), 0::bigint, 'nenhuma linha recente fica sem nome');
select is((select count(*) from api.administracao_historico(100, 0, 'config.parametro', null, current_date + 30, null)), 0::bigint, 'o filtro de data corta');
select is((select count(*) from api.administracao_historico(100, 0, 'config.parametro', teste.personagem('dev'))), 0::bigint, 'o filtro de pessoa corta');
select teste.sair();

select teste.entrar('dev');
select throws_ok($$ select * from api.administracao_metas(7, '2099-T1') $$, '42501', null, 'Q73: o desenvolvedor não lê metas');
select is((select count(*) from api.administracao_historico(100, 0, 'config.okr_meta')) + (select count(*) from api.admin_historico(100, 0, 'config.okr_meta')),
  0::bigint, 'Q73: nem o histórico das metas de OKR');
select teste.sair();

select * from finish();
rollback;
