-- Etapas 041 e 042: feriados (espelho do DP) e a régua de dias úteis e de horas úteis.
-- Os casos de hora útil repetem os do kit de tarefas (docs/dias-uteis.md): mesma régua, mesmo resultado.
-- Janeiro de 2027: dia 4 é segunda, dia 8 é sexta, dia 11 é segunda.
begin;
set local search_path = extensions, pg_catalog;
select plan(24);

-- 041
select is((select count(*) from nucleo.feriado_ref), 0::bigint, '041: nenhum feriado logo após a migration');
select is(nucleo.feriados_carregados(), false, '041: feriados_carregados() é falso com a tabela vazia');

-- 042 sem feriado
select is(
  nucleo.horas_uteis_entre(timestamptz '2027-01-08 17:00 America/Sao_Paulo', timestamptz '2027-01-11 09:00 America/Sao_Paulo', null),
  2::numeric, 'sexta 17h até segunda 9h = 2 horas úteis');
select is(
  nucleo.prazo_em_horas_uteis(timestamptz '2027-01-08 16:00 America/Sao_Paulo', 8, null),
  timestamptz '2027-01-11 14:00 America/Sao_Paulo', '8 horas úteis a partir de sexta 16h vencem segunda 14h');
select is(
  nucleo.prazo_em_horas_uteis(timestamptz '2027-01-08 16:30 America/Sao_Paulo', 4, null),
  timestamptz '2027-01-11 10:30 America/Sao_Paulo', 'caso do kit: 4 horas úteis depois de sexta 16h30 = segunda 10h30');
select is(
  nucleo.prazo_em_horas_uteis(timestamptz '2027-01-09 12:00 America/Sao_Paulo', 1, null),
  timestamptz '2027-01-11 09:00 America/Sao_Paulo', 'começar no sábado conta da abertura de segunda');
select is(
  nucleo.prazo_em_horas_uteis(timestamptz '2027-01-08 18:00 America/Sao_Paulo', 1, null),
  timestamptz '2027-01-11 09:00 America/Sao_Paulo', '18h em ponto já está fora do expediente');
select is(
  nucleo.prazo_em_horas_uteis(timestamptz '2027-01-09 12:00 America/Sao_Paulo', 0, null),
  timestamptz '2027-01-09 12:00 America/Sao_Paulo', 'zero hora devolve o próprio instante, sem ajustar');
select is(nucleo.dias_uteis_entre(date '2027-01-04', date '2027-01-11', null), 5, 'segunda à segunda seguinte = 5 dias úteis');
select is(nucleo.somar_dias_uteis(date '2027-01-08', 1, null), date '2027-01-11', 'sexta + 1 dia útil = segunda');
select is(nucleo.somar_dias_uteis(date '2027-01-09', 0, null), date '2027-01-09', 'somar 0 devolve a própria data');
select is(nucleo.somar_dias_uteis(date '2027-01-11', -1, null), date '2027-01-08', 'segunda − 1 dia útil = sexta');
-- 23h de terça em São Paulo já é quarta em UTC: tem de contar na terça local (fora do expediente).
select is(
  nucleo.horas_uteis_entre(timestamptz '2027-01-05 17:00 America/Sao_Paulo', timestamptz '2027-01-05 23:00 America/Sao_Paulo', null),
  1::numeric, 'instante às 23h de São Paulo conta no dia local correto');
select is(
  nucleo.prazo_em_horas_uteis(timestamptz '2027-01-05 23:00 America/Sao_Paulo', 1, null),
  timestamptz '2027-01-06 09:00 America/Sao_Paulo', 'prazo iniciado às 23h locais vence às 9h do dia seguinte local');

-- Feriados de teste: um municipal de Rio Verde na quarta 06/01 e um nacional na segunda 11/01.
insert into nucleo.feriado_ref (data, nome, ambito, unidade_id, sistema_origem)
values (date '2027-01-06', 'Feriado municipal de teste', 'municipal', (select id from nucleo.unidade where chave_origem = 'rio-verde'), 'teste'),
       (date '2027-01-11', 'Feriado nacional de teste', 'nacional', null, 'teste');

select is(nucleo.feriados_carregados(), true, '041: feriados_carregados() é verdadeiro após uma linha');
select throws_ok($$
  insert into nucleo.feriado_ref (data, nome, ambito, unidade_id, sistema_origem)
  values (date '2027-01-06', 'Repetido', 'municipal', (select id from nucleo.unidade where chave_origem = 'rio-verde'), 'teste')
$$, '23505', null, '041: dois feriados na mesma data e unidade falham (23505)');
select throws_ok($$
  insert into nucleo.feriado_ref (data, nome, ambito, sistema_origem) values (date '2027-01-11', 'Repetido', 'nacional', 'teste')
$$, '23505', null, '041: dois feriados gerais na mesma data falham (23505)');
select lives_ok($$
  insert into nucleo.feriado_ref (data, nome, ambito, unidade_id, sistema_origem)
  values (date '2027-01-06', 'Outro município', 'municipal', (select id from nucleo.unidade where chave_origem = 'sao-paulo'), 'teste')
$$, '041: mesma data em unidades diferentes é aceita');
update nucleo.feriado_ref set removido_em = now() where nome = 'Outro município';

select is(
  nucleo.prazo_em_horas_uteis(timestamptz '2027-01-08 16:00 America/Sao_Paulo', 8, null),
  timestamptz '2027-01-12 14:00 America/Sao_Paulo', 'com feriado na segunda, o prazo de 8 horas úteis cai na terça 14h');
select is(nucleo.dias_uteis_entre(date '2027-01-04', date '2027-01-11', null), 3, 'calendário da empresa: os dois feriados saem da conta');
select is(
  nucleo.dias_uteis_entre(date '2027-01-01', date '2027-01-08', (select id from nucleo.unidade where chave_origem = 'sao-paulo')),
  5, 'feriado municipal de Rio Verde não vale para São Paulo; o removido também não conta');
select is(
  nucleo.dias_uteis_entre(date '2027-01-01', date '2027-01-08', (select id from nucleo.unidade where chave_origem = 'rio-verde')),
  4, 'com um feriado no meio da semana, 4 dias úteis em Rio Verde');

-- horas_de_escala_entre: escala de teste 06h–14h, com intervalo das 10h às 11h.
insert into nucleo.pessoa_ref (id, chave_dp, nome_exibicao, sistema_origem)
values ('9e550000-0000-0000-0000-000000000003', 'dp-cal-1', 'Pessoa Fictícia Calendário', 'teste');
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, vigente_de, sistema_origem)
values ('esc-cal', 'pessoa', '9e550000-0000-0000-0000-000000000003', '{1,2,3,4,5}', '06:00', '14:00', '10:00', '11:00', '2026-01-01', 'teste');
select is(
  nucleo.horas_de_escala_entre('9e550000-0000-0000-0000-000000000003', timestamptz '2027-01-05 13:00 America/Sao_Paulo', timestamptz '2027-01-05 15:00 America/Sao_Paulo'),
  1::numeric, 'escala 06h–14h: de 13h a 15h conta 1 hora');
select is(
  nucleo.horas_de_escala_entre('9e550000-0000-0000-0000-000000000003', timestamptz '2027-01-05 09:00 America/Sao_Paulo', timestamptz '2027-01-05 12:00 America/Sao_Paulo'),
  2::numeric, 'o intervalo das 10h às 11h é descontado');

select * from finish();
rollback;
