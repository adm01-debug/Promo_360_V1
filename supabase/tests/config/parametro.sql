-- Etapas 051, 056 e 057: parâmetros, histórico de alteração e as cargas iniciais.
begin;
set local search_path = extensions, pg_catalog;
select plan(26);

select teste.criar_personagens();

-- 051
select throws_ok(
  $$ insert into config.parametro (chave, valor, descricao) values ('teste.sem_fonte', '1', 'sem fonte') $$,
  '23502', null, '051: insert em config.parametro sem fonte falha (23502)');
insert into config.parametro (chave, valor, descricao, fonte, visivel_na_tela)
values ('teste.oculto', '1', 'Parâmetro de teste, oculto', 'teste', false),
       ('teste.visivel', '2', 'Parâmetro de teste, visível', 'teste', true);

select teste.entrar('master');
select lives_ok($$ select api.admin_definir_parametro('teste.oculto', '9', 'ajuste de teste') $$, '051: master altera um parâmetro pela RPC');
select teste.sair();
select results_eq(
  $$ select operacao, valor_anterior ->> 'valor', valor_novo ->> 'valor', autor_id, autor_perfil, motivo
     from config.historico_alteracao where tabela = 'config.parametro' and registro = 'teste.oculto' and operacao = 'UPDATE' $$,
  format($$ values ('UPDATE', '1', '9', %L::uuid, 'master', 'ajuste de teste') $$, teste.personagem('master')),
  '051: o update grava 1 linha no histórico com valor anterior, valor novo, autor e motivo');

select teste.entrar('leitor_com');
select is((select count(*) from api.parametros where chave like 'teste.%'), 1::bigint, '051: leitor lê em api.parametros só as linhas visíveis');
select is((select count(*) from config.historico_alteracao), 0::bigint, '051: leitor lê 0 linhas do histórico');
select throws_ok($$ update config.parametro set valor = '5' $$, '42501', null, '051: update direto em config.parametro como authenticated falha');
select throws_ok($$ update config.historico_alteracao set motivo = 'x' $$, '42501', null, '051: update no histórico falha para authenticated');
select throws_ok($$ delete from config.historico_alteracao $$, '42501', null, '051: delete no histórico falha para authenticated');
select teste.sair();
select teste.entrar_como_servico();
select throws_ok($$ update config.historico_alteracao set motivo = 'x' $$, '42501', null, '051: update no histórico falha para service_role');
select throws_ok($$ delete from config.historico_alteracao $$, '42501', null, '051: delete no histórico falha para service_role');
select teste.sair();
select throws_like($$ delete from config.historico_alteracao $$, '%só de acréscimo%', '051: nem o papel das migrations apaga o histórico');

-- 056
select is((select valor from config.parametro where chave = 'sistemas.fora_do_ar_min'), '5'::jsonb, '056: sistemas.fora_do_ar_min = 5');
select is((select valor from config.parametro where chave = 'logistica.entrega_em_risco_dias'), '2'::jsonb, '056: logistica.entrega_em_risco_dias = 2');
select is(
  (select array_agg(valor order by chave) from config.parametro where chave in ('comunicacao.cliente_sem_resposta_min', 'comunicacao.cliente_sem_resposta_grave_min')),
  array['30'::jsonb, '15'::jsonb], '056/Q82: cliente sem resposta avisa com 15 min e marca grave com 30');
select is((select count(*) from config.parametro where fonte is null or fonte = ''), 0::bigint, '056: nenhum parâmetro sem fonte');
select is((select count(*) from config.destinatario_aviso where grupo = 'posto_critico_descoberto'), 3::bigint, '056: três destinatários de posto_critico_descoberto');
update config.parametro set valor = '9' where chave = 'sistemas.fora_do_ar_min';
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela)
values ('sistemas.fora_do_ar_min', '5', 'min', 'Sistema fora do ar há mais de quantos minutos vira alerta.', 'Q29/Q30', 'vigente', false)
on conflict (chave) do nothing;
select is((select valor from config.parametro where chave = 'sistemas.fora_do_ar_min'), '9'::jsonb, '056: reaplicar a carga não sobrescreve o valor alterado');

-- 057
select is(
  (select array_agg(valor order by chave) from config.parametro where chave in ('financeiro.inadimplencia_dias', 'gravacao.perda_max_pct', 'prazo.credito_h_util')),
  array['15'::jsonb, '2'::jsonb, '2'::jsonb], '057: inadimplência 15 (não 30), perda 2 (não 3), crédito 2 (não 4)');
select is((select count(*) from config.parametro where fonte = 'DD-159'), 7::bigint, '057: as sete linhas da DD-159');
select cmp_ok((select count(*) from config.parametro where estado = 'a_confirmar'), '>=', 1::bigint, '057: há pelo menos 1 parâmetro a confirmar (lista na PR)');
select is((select count(*) from config.parametro where chave like 'ponto.%'), 0::bigint, '057/Q83: nenhuma chave de tolerância de ponto');
select is((select count(*) from config.parametro where valor is null and estado <> 'a_confirmar'), 0::bigint, 'nenhum parâmetro vigente sem valor');
-- Os parâmetros da ingestão (F3: chaves ingestao.* e edge.*) são contados nos testes de supabase/tests/ingestao/;
-- os do motor (F4: chaves medida.* e motor.*), nos testes das etapas 085 a 108.
select is((select count(*) from config.parametro where chave !~ '^(teste|ingestao|edge|medida|motor|caixa)\.'), 62::bigint, 'ao todo, 62 parâmetros carregados na F2 (28 + 27 + 4 + 3)');
select is((select valor from config.parametro where chave = 'caixa.minimo'), null::jsonb, '220: o caixa mínimo nasce em branco, para o dono definir');
select is((select count(*) from config.parametro where chave ~ '^(ingestao|edge)\.'), 6::bigint, 'mais 6 da ingestão (F3 e a releitura completa)');
select is(
  (select count(*) from config.historico_alteracao where tabela = 'config.parametro' and operacao = 'UPDATE' and registro = 'sistemas.fora_do_ar_min'),
  1::bigint, 'alteração fora da RPC (papel das migrations) também fica no histórico');

select * from finish();
rollback;
