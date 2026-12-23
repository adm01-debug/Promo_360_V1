-- Etapa 040: escala por setor, cargo e pessoa, e a regra "escala não cadastrada".
begin;
set local search_path = extensions, pg_catalog;
select plan(9);

insert into nucleo.setor (id, chave_origem, nome_exibicao, sistema_origem)
values ('5e700000-0000-0000-0000-000000000002', 'setor-escala', 'Setor da Escala', 'teste');
insert into nucleo.pessoa_ref (id, chave_dp, nome_exibicao, setor_id, sistema_origem)
values ('9e550000-0000-0000-0000-000000000002', 'dp-escala-1', 'Pessoa Fictícia Escala', '5e700000-0000-0000-0000-000000000002', 'teste');

-- 2027-01-04 é segunda-feira.
select results_eq(
  $$ select hora_inicio, hora_fim, escala_nao_cadastrada, origem
     from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-01-04') $$,
  $$ values (time '08:00', time '18:00', true, 'padrao') $$,
  'pessoa sem escala: 08:00, 18:00, escala_nao_cadastrada = true');

select results_eq(
  $$ select dia_de_trabalho from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-01-03') $$,
  $$ values (false) $$, 'no padrão, domingo não é dia de trabalho');

insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, vigente_de, sistema_origem)
values ('esc-setor', 'setor', '5e700000-0000-0000-0000-000000000002', '{1,2,3,4,5}', '07:00', '16:00', '2026-01-01', 'teste');
select results_eq(
  $$ select origem, hora_inicio, escala_nao_cadastrada
     from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-01-04') $$,
  $$ values ('setor', time '07:00', false) $$, 'com escala só do setor, origem = setor');

insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, vigente_de, vigente_ate, sistema_origem)
values ('esc-pessoa', 'pessoa', '9e550000-0000-0000-0000-000000000002', '{1,2,3,4,5,6}', '06:00', '14:00', '10:00', '11:00', '2026-06-01', '2027-06-30', 'teste');
select results_eq(
  $$ select origem, hora_inicio, hora_fim
     from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-01-04') $$,
  $$ values ('pessoa', time '06:00', time '14:00') $$, 'com escala da pessoa, origem = pessoa');

select results_eq(
  $$ select origem, dia_de_trabalho from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-01-03') $$,
  $$ values ('pessoa', false) $$, 'escala existe mas não inclui o domingo: folga, não "escala não cadastrada"');

-- Vigência da pessoa terminou: volta a valer a do setor.
select results_eq(
  $$ select origem from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-07-01') $$,
  $$ values ('setor') $$, 'escala da pessoa vencida: vale a do setor');

-- Vigências sobrepostas no mesmo nível: vale a de vigente_de mais recente.
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, vigente_de, sistema_origem)
values ('esc-setor-nova', 'setor', '5e700000-0000-0000-0000-000000000002', '{1,2,3,4,5}', '09:00', '19:00', '2027-07-01', 'teste');
select results_eq(
  $$ select hora_inicio from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-07-05') $$,
  $$ values (time '09:00') $$, 'vigências sobrepostas: vale a de vigente_de mais recente');

-- Todas as escalas com vigente_ate no passado: volta o padrão.
update nucleo.escala_ref set vigente_ate = date '2026-12-31' where alvo_id in ('5e700000-0000-0000-0000-000000000002', '9e550000-0000-0000-0000-000000000002') and vigente_de < date '2026-12-31';
update nucleo.escala_ref set vigente_ate = vigente_de where chave_origem = 'esc-setor-nova';
select results_eq(
  $$ select origem, escala_nao_cadastrada from nucleo.escala_vigente('9e550000-0000-0000-0000-000000000002', date '2027-08-02') $$,
  $$ values ('padrao', true) $$, 'escala com vigente_ate no passado volta a devolver origem = padrao');

select throws_ok($$
  insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, vigente_de, sistema_origem)
  values ('esc-ruim', 'empresa', gen_random_uuid(), '{1}', '08:00', '18:00', '2027-01-01', 'teste')
$$, '23514', null, 'alvo_tipo fora de setor, cargo e pessoa falha (23514)');

select * from finish();
rollback;
