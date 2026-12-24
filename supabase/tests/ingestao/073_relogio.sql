-- Etapa 073: fuso de São Paulo, relógio no futuro e dado atrasado.
begin;
set local search_path = extensions, pg_catalog;

select plan(10);
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

select is(ingestao.dia_sp(timestamptz '2027-01-06 02:30:00+00'), date '2027-01-05',
          'evento às 23:30 de São Paulo cai no dia 05, não no dia 06 de UTC');
select is(ingestao.dia_sp(timestamptz '2027-01-06 03:00:00+00'), date '2027-01-06', 'meia-noite de São Paulo vira o dia');

create function pg_temp.motivo(p_gerado text) returns text language sql as $$
  select coalesce((select v.motivo from ingestao.validar_carga(jsonb_build_object(
    'contrato_versao', '1', 'fonte', 'fast', 'gerado_em', p_gerado,
    'sinal_de_vida', to_char(now(), 'YYYY-MM-DD"T"HH24:MI:SSOF":00"'), 'itens', '[]'::jsonb), '1') v), 'aceito');
$$;
select is(pg_temp.motivo('2026-12-01T10:00:00'), 'esquema_invalido', 'instante sem fuso: esquema_invalido');
select is(pg_temp.motivo(to_char(now() + interval '5 minutes', 'YYYY-MM-DD"T"HH24:MI:SSOF":00"')), 'relogio_no_futuro',
          'gerado_em cinco minutos à frente: relogio_no_futuro');
select is(pg_temp.motivo(to_char(now() + interval '60 seconds', 'YYYY-MM-DD"T"HH24:MI:SSOF":00"')), 'aceito',
          'um minuto à frente cabe na tolerância de config.parametro');
select is(pg_temp.motivo('2026-12-01T10:00:00Z'), 'aceito', 'instante com fuso Z é aceito');

-- Item atrasado: o período (ontem) já fechou quando o item chega.
insert into medida.indicador (codigo, painel, familia, nome) values ('P07.F1.I01', 7, 'F1', 'indicador de teste')
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, gerado_em) values
  ('fast', 'P07.F1.I01', '{}', jsonb_build_object('tipo', 'dia', 'inicio', ingestao.dia_sp(now()) - 1, 'fim', ingestao.dia_sp(now()) - 1), 1, 'ordens', now()),
  ('fast', 'P07.F1.I01', '{}', jsonb_build_object('tipo', 'dia', 'inicio', ingestao.dia_sp(now()), 'fim', ingestao.dia_sp(now())), 2, 'ordens', now()),
  ('fast', 'P07.F1.I01', '{}', jsonb_build_object('tipo', 'agora', 'inicio', ingestao.dia_sp(now()) - 1, 'fim', ingestao.dia_sp(now()) - 1), 3, 'ordens', now());
select is((select string_agg(chegou_atrasado::text, ',' order by valor) from ingestao.item_aceito), 'true,false,false',
          'só o item de período já fechado é marcado como atrasado');
select is((select (periodo ->> 'fim')::date from ingestao.item_aceito where chegou_atrasado), ingestao.dia_sp(now()) - 1,
          'o item atrasado continua apontando só para o dia dele');

-- Desvio de relógio: mediana, não média (um caso extremo não puxa o número).
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, gerado_em)
select 'fast', 'ok', now(), now() - make_interval(secs => s) from unnest(array[1, 2, 3, 4, 600]) s;
select is(ingestao.desvio_relogio('fast'), 3.0::numeric, 'desvio de relógio é a mediana de respondida_em − gerado_em');

select is(
  (select count(*) from information_schema.columns where table_schema = 'ingestao' and data_type = 'timestamp without time zone'),
  0::bigint, 'nenhuma coluna timestamp sem fuso em ingestao');

select * from finish();
rollback;
