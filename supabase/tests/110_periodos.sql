-- Lote F4-6: hoje, semana, mês, mês anterior, trimestre e ano (Q29).
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(18);
select teste.criar_personagens();
delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2020-01-01 08:00-03', 'em_implantacao');
update medida.indicador set fonte = 'simulador', tipo_agregacao = 'contagem', soma_no_periodo = true where codigo = 'P07.E.01';
update medida.indicador set fonte = 'simulador', tipo_agregacao = 'mediana' where codigo = 'P07.E.02';

select results_eq($$
  select p || ' ' || l.tipo || ' ' || l.inicio || ' ' || l.inicio_anterior || ' ' || l.fim_anterior
  from unnest(array['hoje','esta_semana','este_mes','mes_anterior','este_trimestre','este_ano']) with ordinality u(p, n),
       lateral medida.limites_do_periodo(u.p, date '2027-04-01') l order by n $$,
  array['hoje dia 2027-04-01 2027-03-31 2027-03-31', 'esta_semana semana 2027-03-29 2027-03-22 2027-03-28',
        'este_mes mes 2027-04-01 2027-03-01 2027-03-31', 'mes_anterior mes 2027-03-01 2027-02-01 2027-02-28',
        'este_trimestre trimestre 2027-04-01 2027-01-01 2027-03-31', 'este_ano ano 2027-01-01 2026-01-01 2026-12-31'],
  'limites dos seis períodos e do anterior');

create temp table h as select (clock_timestamp() at time zone 'America/Sao_Paulo')::date as d;
grant select on h to authenticated;
-- Todos os meses do ano até o corrente, 10 por mês; os mesmos meses para a mediana.
select medida.gravar_valor(c, medida.obter_recorte(), 'mes', m::date, (m + interval '1 month - 1 day')::date, 10, null, 'ordens', 'simulador', clock_timestamp())
from h, generate_series(date_trunc('year', h.d), date_trunc('month', h.d), interval '1 month') m, unnest(array['P07.E.01', 'P07.E.02']) c;
select medida.acumular('-infinity');

create function pg_temp.v(p_periodo text, p_codigo text default 'P07.E.01') returns text language sql as $$
  select coalesce(valor::text, '-') || ' ' || estado from api.indicadores(7, '{}', jsonb_build_object('periodo', p_periodo)) where codigo = p_codigo;
$$;
grant execute on function pg_temp.v(text, text) to authenticated;

select teste.entrar('leitor_com');
select is(pg_temp.v('este_mes'), '10 com_dado', 'este mês');
select is(pg_temp.v('este_trimestre'), (select (10 * ((extract(month from d)::int - 1) % 3 + 1)) || ' com_dado' from h), 'trimestre = soma dos meses');
select is(pg_temp.v('este_ano'), (select (10 * extract(month from d)::int) || ' com_dado' from h), 'ano = soma dos meses');
select is(pg_temp.v('hoje'), '- sem_dado', 'hoje sem entrega: sem dado, nunca zero');
select is(pg_temp.v('esta_semana'), '- sem_dado', 'semana sem entrega: sem dado');
select is(pg_temp.v('este_ano', 'P07.E.02'), '- sem_dado', 'mediana não se acumula');
select throws_ok($$ select * from api.indicadores(7, '{}', '{"periodo":"ontem"}') $$, '22023', null, 'período desconhecido é recusado');
select teste.sair();

-- Leitura instantânea não vira "mês anterior".
select medida.gravar_valor('P07.E.02', medida.obter_recorte(), 'agora', d, d, 5, null, 'min', 'simulador', clock_timestamp()) from h;
select teste.entrar('leitor_com');
select is((select valor::int from api.indicadores(7, '{}', '{"periodo":"este_ano"}') where codigo = 'P07.E.02'), 5, 'leitura de agora vale no período corrente');
select ok((select periodo_tipo is distinct from 'agora' from api.indicadores(7, '{}', '{"periodo":"mes_anterior"}') where codigo = 'P07.E.02'), 'e não no mês anterior');
select teste.sair();

-- Mês anterior fechado compara com o que veio antes dele, inteiro.
select medida.gravar_valor('P07.E.02', medida.obter_recorte(), 'mes', m::date, (m + interval '1 month - 1 day')::date, v, null, 'min', 'simulador', clock_timestamp())
from h, lateral (values (date_trunc('month', h.d) - interval '1 month', 20), (date_trunc('month', h.d) - interval '2 months', 25)) x (m, v);
select is((select (medida.comparar_periodo('P07.E.02', medida.obter_recorte(), 'mes_anterior') ->> 'estado') || ' ' ||
                  (medida.comparar_periodo('P07.E.02', medida.obter_recorte(), 'mes_anterior') ->> 'anterior')), 'comparado 25', 'mês anterior contra o retrasado');

-- Meta: soma só usa a meta do mesmo tamanho.
insert into config.meta (indicador_codigo, tipo, periodo, valor)
select 'P07.E.01', 'kpi', to_char(d, 'YYYY') || '-T' || to_char(d, 'Q'), 60 from h;
select is(medida.contra_meta('P07.E.01', medida.obter_recorte(), 'este_mes') ->> 'estado', 'sem_meta', 'meta do trimestre não mede o mês');
select is(medida.contra_meta('P07.E.01', medida.obter_recorte(), 'este_trimestre') ->> 'estado', 'com_meta', 'e mede o trimestre');
select is(medida.contra_meta('P07.E.01', medida.obter_recorte(), 'hoje') ->> 'estado', 'sem_meta', 'sem meta própria para hoje');

-- Fonte ligada no meio do ano: total parcial marcado.
update ingestao.fonte set ligada_em = clock_timestamp() where codigo = 'simulador';
select medida.acumular('-infinity');
select is((select estado from medida.valor_atual where indicador = 'P07.E.01' and periodo_tipo = 'ano'),
  (select case when d > date_trunc('year', d)::date then 'historico_em_formacao' else 'com_dado' end from h), 'ligada no meio do ano: histórico em formação');

-- Falta um mês exigido: sem dado, não soma parcial.
select medida.gravar_valor('P07.E.01', medida.obter_recorte(), 'mes', date_trunc('month', d)::date, (date_trunc('month', d) + interval '1 month - 1 day')::date,
       null, null, 'ordens', 'simulador', clock_timestamp()) from h;
select medida.acumular('-infinity');
select is((select coalesce(valor::text, '-') || ' ' || estado from medida.valor_atual where indicador = 'P07.E.01' and periodo_tipo = 'trimestre' and periodo_inicio = (select date_trunc('quarter', d)::date from h)),
  '- sem_dado', 'mês sem dado: o trimestre não vira soma parcial');

-- O que a fonte entrega de trimestre não é coberto.
select medida.gravar_valor('P07.E.01', medida.obter_recorte(), 'trimestre', date_trunc('quarter', d)::date, (date_trunc('quarter', d) + interval '3 months - 1 day')::date,
       99, null, 'ordens', 'simulador', clock_timestamp()) from h;
select medida.acumular('-infinity');
select is((select valor::int from medida.valor_atual where indicador = 'P07.E.01' and periodo_tipo = 'trimestre' and periodo_inicio = (select date_trunc('quarter', d)::date from h)), 99, 'o valor da fonte vale sobre o acumulado');
select is((select medida.recalcular() ->> 'resultado'), 'ok', 'a rodada agendada roda com os novos períodos');

select * from finish();
rollback;
