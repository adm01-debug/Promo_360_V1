-- Etapa 093: medida.estado_semaforo. Janeiro de 2027: dia 4 é segunda, 8 é sexta, 11 é segunda.
begin;
set local search_path = extensions, pg_catalog;
select plan(16);
select teste.criar_personagens();
delete from medida.estado_semaforo;
delete from medida.serie_diaria;
delete from medida.valor_atual;
insert into nucleo.feriado_ref (data, nome, ambito, sistema_origem) values (date '2026-12-25', 'Feriado nacional fictício', 'nacional', 'teste');
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;
create function pg_temp.ler(p_valor numeric, p_quando timestamptz, p_codigo text default 'P01.F5.I07') returns void language sql as $$
  select medida.gravar_valor(p_codigo, (select recorte from t), 'agora', p_quando::date, p_quando::date, p_valor, 20, null, 'simulador', p_quando);
$$;
create function pg_temp.cor(p_painel integer) returns text language sql as $$
  select cor::text from medida.estado_semaforo where painel = p_painel and empresa = 'todas';
$$;

-- Sem dado, em todos os casos de entrada, a área fica cinza.
select is(medida.calcular_semaforo(timestamptz '2027-01-04 09:00-03'), 12, 'uma linha por área (12) no consolidado');
select is((select count(*)::integer from medida.estado_semaforo where cor = 'cinza'), 12, 'sem nenhuma leitura, as 12 áreas ficam cinza');
select pg_temp.ler(null, timestamptz '2027-01-04 09:00-03');
select medida.calcular_semaforo(timestamptz '2027-01-04 09:01-03');
select is(pg_temp.cor(7), 'cinza', 'leitura com valor nulo: cinza');
select pg_temp.ler(8, timestamptz '2027-01-04 09:02-03');
select medida.calcular_semaforo(timestamptz '2027-01-04 09:03-03');
select is(pg_temp.cor(7) || ' · ' || (select motivo from medida.estado_semaforo where painel = 7), 'cinza · sem meta cadastrada', 'valor sem meta: cinza, nunca verde');

-- Meta 10 (menor é melhor), tolerância 10%.
insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P01.F5.I07', 'kpi', '2027', 10), ('P01.F5.I07', 'kpi', '2026', 10);
select medida.calcular_semaforo(timestamptz '2027-01-04 09:04-03');
select is(pg_temp.cor(7), 'verde', 'valor 8 com meta 10 (menor é melhor): verde');
select pg_temp.ler(30, timestamptz '2027-01-04 09:05-03');
select medida.calcular_semaforo(timestamptz '2027-01-04 09:06-03');
select is(pg_temp.cor(7), 'vermelho', 'valor 30: além da tolerância, vermelho');
select pg_temp.ler(10.5, timestamptz '2027-01-04 10:00-03');
select medida.calcular_semaforo(timestamptz '2027-01-04 10:00-03');
select is(pg_temp.cor(7), 'amarelo', 'valor 10,5: fora da meta dentro da tolerância, amarelo (segunda, 04/01)');

-- Envelhecimento: sexta (5º dia em amarelo) ainda não; segunda seguinte (6º dia útil) vira vermelho.
-- Fim de semana sem leitura: cinza, mas a contagem do amarelo não zera.
select medida.calcular_semaforo(timestamptz '2027-01-06 10:00-03');
select is(pg_temp.cor(7) || '/' || ((select amarelo_desde from medida.estado_semaforo where painel = 7) is not null)::text, 'cinza/true',
          'leitura vencida: cinza, sem perder desde quando está amarelo');
select pg_temp.ler(10.5, timestamptz '2027-01-08 09:00-03');
select medida.calcular_semaforo(timestamptz '2027-01-08 10:00-03');
select is(pg_temp.cor(7), 'amarelo', 'no 5º dia útil em amarelo continua amarelo');
select pg_temp.ler(10.5, timestamptz '2027-01-11 09:00-03');
select medida.calcular_semaforo(timestamptz '2027-01-11 10:00-03');
select is(pg_temp.cor(7) || ' · ' || (select motivo from medida.estado_semaforo where painel = 7), 'vermelho · amarelo há mais de 5 dias úteis',
          'no 6º dia útil vira vermelho, com o motivo');
select pg_temp.ler(8, timestamptz '2027-01-11 11:00-03');
select medida.calcular_semaforo(timestamptz '2027-01-11 11:00-03');
select is(pg_temp.cor(7) || '/' || ((select amarelo_desde from medida.estado_semaforo where painel = 7) is null)::text, 'verde/true',
          'voltou à meta: verde, e a contagem do amarelo zera');

-- Feriado no meio não conta: amarelo desde segunda 21/12/2026; sexta 25/12 é feriado.
delete from medida.estado_semaforo where painel = 7;
select pg_temp.ler(10.5, timestamptz '2027-01-11 12:00-03');
select medida.calcular_semaforo(timestamptz '2026-12-21 10:00-03');
select medida.calcular_semaforo(timestamptz '2026-12-28 10:00-03');
select is(pg_temp.cor(7), 'amarelo', 'com feriado na sexta, a segunda seguinte ainda é o 5º dia útil: amarelo');
select medida.calcular_semaforo(timestamptz '2026-12-29 10:00-03');
select is(pg_temp.cor(7), 'vermelho', 'e a terça é o 6º: vermelho');

select is((select count(*)::integer from medida.estado_semaforo where fonte is null or atualizado_em is null), 0, 'toda linha tem fonte e atualizado_em');
select teste.entrar('leitor_sem');
select is((select count(*)::integer from medida.estado_semaforo), 0, 'usuário sem painel não lê o semáforo');
select teste.sair();
select teste.entrar('leitor_com');
select is((select string_agg(painel::text, ',') from medida.estado_semaforo), '7', 'usuário com o painel 7 lê só a cor do painel 7');
select teste.sair();

select * from finish();
rollback;
