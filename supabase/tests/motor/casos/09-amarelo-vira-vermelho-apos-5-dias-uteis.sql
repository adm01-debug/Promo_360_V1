-- Caso 09 · área em amarelo por mais de 5 dias úteis vira vermelho.
-- Decisão que prova: etapa 093 e Q8 (semáforo das áreas: amarelo que ninguém resolve não fica amarelo para sempre).
-- Janeiro de 2027: dia 4 é segunda, 8 é sexta, 11 é segunda.
begin;
set local search_path = extensions, pg_catalog;
select plan(4);
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;
create function pg_temp.cor() returns text language sql as $$
  select cor::text || ' · ' || motivo from medida.estado_semaforo where painel = 7 and empresa = 'todas';
$$;
insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P01.F5.I07', 'kpi', '2027', 10);
-- Meta 10 (menor é melhor), tolerância de 10%: 10,5 é amarelo.
-- A fonte manda a leitura todo dia: leitura vencida não pinta (motor.idade_maxima_leitura_min).
create function pg_temp.ler(p_dia date) returns void language sql as $$
  select medida.gravar_valor('P01.F5.I07', (select recorte from t), 'agora', p_dia, p_dia, 10.5, 20, null, 'simulador', (p_dia + time '09:00') at time zone 'America/Sao_Paulo');
$$;
select pg_temp.ler(date '2027-01-04');

select medida.calcular_semaforo(timestamptz '2027-01-04 10:00-03');
select ok(pg_temp.cor() like 'amarelo%', 'segunda 04/01: fora da meta dentro da tolerância, amarelo');
select pg_temp.ler(date '2027-01-08');
select medida.calcular_semaforo(timestamptz '2027-01-08 10:00-03');
select ok(pg_temp.cor() like 'amarelo%', 'sexta 08/01 (5º dia útil em amarelo): continua amarelo');
select pg_temp.ler(date '2027-01-09');
select medida.calcular_semaforo(timestamptz '2027-01-09 10:00-03');
select ok(pg_temp.cor() like 'amarelo%', 'sábado não conta como dia útil: continua amarelo');
select pg_temp.ler(date '2027-01-11');
select medida.calcular_semaforo(timestamptz '2027-01-11 10:00-03');
select is(pg_temp.cor(), 'vermelho · amarelo há mais de 5 dias úteis', 'segunda 11/01 (6º dia útil): vermelho, com o motivo');

select * from finish();
rollback;
