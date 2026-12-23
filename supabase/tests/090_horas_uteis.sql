-- Etapa 090: horas úteis pela escala do setor, com as marcas de escala não cadastrada e de calendário
-- incompleto. Os casos do kit (docs/dias-uteis.md) da régua padrão estão em nucleo/calendario.sql (etapa 042).
-- Janeiro de 2027: dia 4 é segunda, dia 8 é sexta, dia 11 é segunda.
begin;
set local search_path = extensions, pg_catalog;
select plan(9);

insert into nucleo.unidade (id, chave_origem, nome_exibicao, sistema_origem) values
  ('aaaaaaaa-0090-4000-8000-000000000001', 'unidade-090-a', 'Unidade A', 'teste'),
  ('aaaaaaaa-0090-4000-8000-000000000002', 'unidade-090-b', 'Unidade B', 'teste');
insert into nucleo.setor (id, chave_origem, nome_exibicao, unidade_id, sistema_origem) values
  ('bbbbbbbb-0090-4000-8000-000000000001', 'setor-090-sem-escala', 'Setor sem escala', 'aaaaaaaa-0090-4000-8000-000000000001', 'teste'),
  ('bbbbbbbb-0090-4000-8000-000000000002', 'setor-090-com-escala', 'Setor com escala', 'aaaaaaaa-0090-4000-8000-000000000001', 'teste'),
  ('bbbbbbbb-0090-4000-8000-000000000003', 'setor-090-outra-unidade', 'Setor da unidade B', 'aaaaaaaa-0090-4000-8000-000000000002', 'teste');
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, vigente_de, sistema_origem)
values ('escala-090', 'setor', 'bbbbbbbb-0090-4000-8000-000000000002', '{1,2,3,4,5}', '09:00', '17:00', '12:00', '13:00', date '2026-01-01', 'teste');

-- Espelho de feriados vazio: marca, sem número.
select is((select horas is null and calendario_incompleto
           from nucleo.horas_uteis_do_setor(timestamptz '2027-01-04 08:00 America/Sao_Paulo', timestamptz '2027-01-04 18:00 America/Sao_Paulo', 'bbbbbbbb-0090-4000-8000-000000000001')),
          true, 'calendário vazio devolve a marca calendario_incompleto e nenhum número');

insert into nucleo.feriado_ref (data, nome, ambito, sistema_origem) values (date '2027-01-01', 'Feriado nacional fictício', 'nacional', 'teste');
insert into nucleo.feriado_ref (data, nome, ambito, unidade_id, sistema_origem)
values (date '2027-01-06', 'Feriado municipal fictício', 'municipal', 'aaaaaaaa-0090-4000-8000-000000000001', 'teste');

select is((select round(horas, 2)::float8::text || '/' || escala_nao_cadastrada::text
           from nucleo.horas_uteis_do_setor(timestamptz '2027-01-08 17:00 America/Sao_Paulo', timestamptz '2027-01-11 09:00 America/Sao_Paulo', 'bbbbbbbb-0090-4000-8000-000000000001')),
          '2/true', 'setor sem escala: régua padrão (sexta 17h a segunda 9h = 2 h) marcada "escala não cadastrada"');
select is((select round(horas, 2)::float8::text || '/' || escala_nao_cadastrada::text
           from nucleo.horas_uteis_do_setor(timestamptz '2027-01-04 08:00 America/Sao_Paulo', timestamptz '2027-01-04 18:00 America/Sao_Paulo', 'bbbbbbbb-0090-4000-8000-000000000002')),
          '7/false', 'setor com escala 9h–17h e almoço de 1 h: um dia inteiro = 7 h, sem a marca');
select is((select horas from nucleo.horas_uteis_do_setor(timestamptz '2027-01-04 11:00 America/Sao_Paulo', timestamptz '2027-01-04 14:00 America/Sao_Paulo', 'bbbbbbbb-0090-4000-8000-000000000002')),
          2::numeric, 'o intervalo da escala não conta (11h a 14h = 2 h)');
select is((select horas from nucleo.horas_uteis_do_setor(timestamptz '2027-01-08 16:00 America/Sao_Paulo', timestamptz '2027-01-11 10:00 America/Sao_Paulo', 'bbbbbbbb-0090-4000-8000-000000000002')),
          2::numeric, 'fim de semana fica fora da escala (sexta 16h a segunda 10h = 2 h)');
select is((select horas from nucleo.horas_uteis_do_setor(timestamptz '2027-01-06 08:00 America/Sao_Paulo', timestamptz '2027-01-06 18:00 America/Sao_Paulo', 'bbbbbbbb-0090-4000-8000-000000000002')),
          0::numeric, 'feriado municipal da unidade do setor zera o dia');
select is((select horas from nucleo.horas_uteis_do_setor(timestamptz '2027-01-06 08:00 America/Sao_Paulo', timestamptz '2027-01-06 18:00 America/Sao_Paulo', 'bbbbbbbb-0090-4000-8000-000000000003')),
          10::numeric, 'o mesmo feriado municipal não vale para o setor de outra unidade');
select is(nucleo.eh_dia_util(date '2027-01-06', 'aaaaaaaa-0090-4000-8000-000000000001') or not nucleo.eh_dia_util(date '2027-01-06', 'aaaaaaaa-0090-4000-8000-000000000002'),
          false, 'nucleo.eh_dia_util: feriado municipal vale só para a unidade dele');
select is(nucleo.somar_dias_uteis(date '2027-01-05', 1, 'aaaaaaaa-0090-4000-8000-000000000001'), date '2027-01-07',
          'nucleo.somar_dias_uteis pula o feriado da unidade');

select * from finish();
rollback;
