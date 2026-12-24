-- Etapa 091: comparação com o período anterior e com a meta. "Hoje" fixado em 15/02/2027 (segunda).
begin;
set local search_path = extensions, pg_catalog;
select plan(11);
select teste.criar_personagens();
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2027-02-05 10:00 America/Sao_Paulo', 'em_implantacao');
create temp table t (recorte bigint);
insert into t select medida.obter_recorte();
grant select on t to authenticated;
-- P01.F5.I07 (pedidos na gravação com prazo em risco): menor é melhor.
select medida.gravar_valor('P01.F5.I07', (select recorte from t), 'mes', date '2027-02-01', date '2027-02-28', 40, 30, 'pedidos', 'simulador', now());

select is(medida.periodo_padrao(), 'este_mes', 'período padrão lido de config.parametro');
select is(medida.comparar_periodo('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'estado', 'historico_em_formacao',
          'fonte ligada há 10 dias: "mês anterior" ainda é histórico em formação');
select is(medida.comparar_periodo('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'comparacao_disponivel_em', '2027-04-01',
          'e a resposta diz quando a comparação passa a existir (primeiro mês inteiro: março)');

update ingestao.fonte set ligada_em = timestamptz '2026-12-01 08:00 America/Sao_Paulo' where codigo = 'simulador';
select is(medida.comparar_periodo('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'estado', 'sem_dado_anterior',
          'período anterior inteiro mas sem ponto na série: sem dado anterior, nunca zero');
insert into medida.serie_diaria (indicador, recorte_id, periodo_tipo, dia, painel, nivel, valor, fonte, gerado_em)
select 'P01.F5.I07', recorte, 'mes', d.dia, 1, 'empresa', d.valor, 'simulador', d.dia + time '12:00'
from t, (values (date '2027-01-15', 50), (date '2027-01-29', 100)) d (dia, valor);
select is(medida.comparar_periodo('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'anterior', '50',
          'mês em curso compara com o mesmo número de dias úteis do mês anterior (11 dias úteis = 15/01)');
select is(medida.comparar_periodo('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'direcao', 'melhor',
          'indicador "menor é melhor" que caiu (50 → 40) devolve "melhor"');

select is(medida.contra_meta('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'estado', 'sem_meta', 'sem meta cadastrada: sem meta');
insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P01.F5.I07', 'kpi', '2027-02', null);
select is(medida.contra_meta('P01.F5.I07', (select recorte from t), null, date '2027-02-15'),
          '{"estado": "sem_meta", "periodo": "este_mes"}'::jsonb, 'meta em branco ([SUA META]) devolve "sem meta" e nenhum percentual');
update config.meta set valor = 30 where indicador_codigo = 'P01.F5.I07' and periodo = '2027-02';
select is(medida.contra_meta('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'situacao', 'fora', 'com meta 30 e valor 40 (menor é melhor): fora da meta');
select is(medida.contra_meta('P01.F5.I07', (select recorte from t), null, date '2027-02-15') ->> 'percentual_da_meta', '133.3', 'com o percentual da meta');

select teste.entrar('leitor_sem');
select throws_ok($$ select medida.comparar_periodo('P01.F5.I07', (select recorte from t), null, date '2027-02-15') $$, '42501', null,
                 'sem o painel do indicador a comparação é recusada');
select teste.sair();

select * from finish();
rollback;
