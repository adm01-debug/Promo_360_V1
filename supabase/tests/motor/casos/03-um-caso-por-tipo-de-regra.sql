-- Caso 03 · um caso por tipo de regra (limite simples, horário, zona, repetição e segundo sinal).
-- Decisão que prova: etapa 094 (os 5 tipos lidos das fichas) e etapa 095 (o avaliador). Segunda 04/01/2027.
begin;
set local search_path = extensions, pg_catalog;
select plan(6);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;
create function pg_temp.ler(p_codigo text, p_valor numeric, p_quando timestamptz, p_fonte text default 'simulador') returns void language sql as $$
  select medida.gravar_valor(p_codigo, (select recorte from t), 'agora', (p_quando at time zone 'America/Sao_Paulo')::date,
                             (p_quando at time zone 'America/Sao_Paulo')::date, p_valor, 20, null, p_fonte, p_quando);
$$;
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'limite_simples', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
update alerta.regra set indicador = 'P07.F1.I02', tipo = 'horario', comparacao = 'maior' where codigo = 'A-P07-G0-02';
update alerta.regra set indicador = 'P07.F1.I03', tipo = 'zona', comparacao = 'maior' where codigo = 'A-P07-G0-03';
update alerta.regra set indicador = 'P07.F1.I04', tipo = 'repeticao', comparacao = 'maior_igual' where codigo = 'A-P07-G0-04';
update alerta.regra set indicador = 'P07.F1.I05', tipo = 'segundo_sinal', comparacao = 'maior' where codigo = 'A-P07-G0-05';
select set_config('p360.motivo', 'caso 03 do motor', true);
update config.limite_alerta set valor = 5 where regra_codigo in ('A-P07-G0-01', 'A-P07-G0-02', 'A-P07-G0-03', 'A-P07-G0-05') and nome_limite = 'limite principal';
update config.limite_alerta set valor = 3 where regra_codigo = 'A-P07-G0-04' and nome_limite = 'limite principal';
create function pg_temp.abertas(p_regra text) returns integer language sql as $$
  select count(*)::integer from alerta.ocorrencia where regra = p_regra and encerrada_em is null;
$$;

select pg_temp.ler(c, 9, timestamptz '2027-01-04 10:00-03') from unnest(array['P07.F1.I01', 'P07.F1.I02', 'P07.F1.I03', 'P07.F1.I05']) c;
insert into medida.serie_diaria (indicador, recorte_id, periodo_tipo, dia, painel, nivel, valor, fonte, gerado_em)
select 'P07.F1.I04', recorte, 'agora', d, 7, 'empresa', 1, 'simulador', d + time '12:00' from t, unnest(array[date '2026-12-28', date '2026-12-30', date '2027-01-04']) d;
select pg_temp.ler('P07.F1.I04', 1, timestamptz '2027-01-04 10:00-03');
select alerta.avaliar(timestamptz '2027-01-04 10:01-03');
select is(pg_temp.abertas('A-P07-G0-01'), 1, 'limite simples: 9 contra 5 abre');
select is(pg_temp.abertas('A-P07-G0-02'), 1, 'horário: dentro do expediente abre');
select is(pg_temp.abertas('A-P07-G0-03'), 1, 'zona: abre pelo recorte que a fonte mandou');
select is(pg_temp.abertas('A-P07-G0-04'), 1, 'repetição: 3 dias com ocorrência na janela abre');
select is(pg_temp.abertas('A-P07-G0-05'), 1, 'segundo sinal: o primeiro sinal abre, sem subir de gravidade');
-- Às 22h a regra de horário não é avaliada: não abre de novo nem encerra.
select pg_temp.ler('P07.F1.I02', 1, timestamptz '2027-01-04 22:00-03');
select alerta.avaliar(timestamptz '2027-01-04 22:01-03');
select is(pg_temp.abertas('A-P07-G0-02'), 1, 'horário: fora do expediente a regra não é avaliada');

select * from finish();
rollback;
