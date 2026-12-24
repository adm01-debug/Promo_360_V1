-- Caso 01 · sem dado não dispara e não fica verde.
-- Decisão que prova: espinha 2.5 ("sem dado" é estado, nunca zero) e Q51/Q55 (aguardando implantação).
begin;
set local search_path = extensions, pg_catalog;
select plan(4);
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
insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P01.F5.I07', 'kpi', '2027', 10);

-- Nenhuma leitura, e depois uma leitura com valor nulo.
select alerta.avaliar(timestamptz '2027-01-04 10:00-03');
select medida.calcular_semaforo(timestamptz '2027-01-04 10:00-03');
select is((select count(*)::integer from alerta.ocorrencia), 0, 'sem nenhuma leitura: 0 ocorrências');
select is((select cor::text from medida.estado_semaforo where painel = 7 and empresa = 'todas'), 'cinza', 'e o semáforo da área fica cinza, mesmo com meta cadastrada');
select pg_temp.ler('P07.F1.I01', null, timestamptz '2027-01-04 10:01-03');
select pg_temp.ler('P01.F5.I07', null, timestamptz '2027-01-04 10:01-03');
select alerta.avaliar(timestamptz '2027-01-04 10:02-03');
select medida.calcular_semaforo(timestamptz '2027-01-04 10:02-03');
select is((select count(*)::integer from alerta.ocorrencia), 0, 'leitura com valor nulo: 0 ocorrências (nulo não é zero)');
select is((select string_agg(distinct cor::text, ',') from medida.estado_semaforo), 'cinza', 'nenhuma área fica verde sem dado');

select * from finish();
rollback;
