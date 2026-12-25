-- Decisões do dono de 24/12 (20261231000000_alertas_decisoes_do_dono): cada uma das 12 regras dispara e não dispara,
-- pela ligação do catálogo; as 8 pendentes seguem desligadas; nada avisa (silêncio) e a de pessoa segue atrás da chave.
-- Segunda 04/01/2027, 10h de São Paulo.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(13);
delete from alerta.atencao; delete from alerta.condicao_pendente; delete from alerta.ocorrencia; delete from alerta.entrega;
delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');

-- (regra, indicador que a migration ligou, valor que dispara, valor que não dispara)
create temp table caso (regra text primary key, indicador text, dispara numeric, nao_dispara numeric);
insert into caso values
  ('A-P03-G0-09', 'P03.F5.I06', 1, 0),
  ('A-P04-G0-07', 'P04.F3.I04', 1, 0),
  ('A-P06-G0-07', 'P06.E.04', 1, 0),
  ('A-P06-G0-11', 'P06.F5.I01', 86, 85),
  ('A-P07-G0-08', 'P07.F2.I01', 94, 95),
  ('A-P08-G0-09', 'P08.E.06', 1, 0),
  ('A-P09-G0-03', 'P09.F4.I04', 1, 0),
  ('A-P10-G0-16', 'P10.F3.I06', 1, 0),
  ('A-P11-G1-09', 'P13.F5.I04', 1, 0),
  ('A-P11-G1-16', 'P11.F7.I04', 1, 0),
  ('A-P12-G5-03', 'P12.F14.I03', 3, 2),
  ('A-P13-G0-11', 'P13.F5.I02', 15, 14);
update alerta.regra set indicador = null where codigo not in (select regra from caso)
  and codigo not in ('A-P01-G0-02', 'A-P04-G0-01', 'A-P03-G0-11', 'A-P10-G0-22', 'A-P12-G7-09', 'A-P13-G0-01', 'A-P13-G0-04', 'A-P13-G0-05');

select is((select count(*)::integer from caso c join alerta.regra r on r.codigo = c.regra and r.indicador = c.indicador), 12,
          'as 12 regras apontam para o indicador esperado');
select is((select count(*)::integer from alerta.regra where indicador is null and codigo in
           ('A-P01-G0-02', 'A-P04-G0-01', 'A-P03-G0-11', 'A-P10-G0-22', 'A-P12-G7-09', 'A-P13-G0-01', 'A-P13-G0-04', 'A-P13-G0-05')), 8,
          'as 8 que esperam número seguem desligadas');

insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-teste-119', 'Personagem Fictício 119', 'teste');
create temp table t as
  select medida.obter_recorte() as recorte, medida.obter_recorte(p_pessoa => 'dp-teste-119') as pessoa;
-- Grava a leitura do indicador no período que a regra lê (agora, semana ou mês).
create function pg_temp.ler(p_nao boolean, p_quando timestamptz) returns bigint language sql as $$
  select count(medida.gravar_valor(x.indicador,
           case when x.nivel = 'pessoa' then (select pessoa from t) else (select recorte from t) end,
           x.periodo,
           case x.periodo when 'agora' then date '2027-01-04' else date_trunc(case x.periodo when 'mes' then 'month' else 'week' end, date '2027-01-04')::date end,
           case x.periodo when 'mes' then date '2027-01-31' when 'semana' then date '2027-01-10' else date '2027-01-04' end,
           x.valor, 20, null, 'simulador', p_quando))
  from (select distinct c.indicador, r.nivel, coalesce(r.periodo_tipo, 'agora') as periodo,
               case when p_nao then c.nao_dispara else c.dispara end as valor
        from caso c join alerta.regra r on r.codigo = c.regra) x;
$$;
create function pg_temp.avaliar(p_de timestamptz, p_minutos integer) returns bigint language sql as $$
  select count(alerta.avaliar(p_de + make_interval(mins => n))) from generate_series(0, p_minutos) n;
$$;
create function pg_temp.abertas() returns text language sql as $$
  select string_agg(o.regra, ',' order by o.regra) from alerta.ocorrencia o where o.encerrada_em is null;
$$;

-- Não dispara: zero casos, ou o número exatamente no limite.
select pg_temp.ler(true, timestamptz '2027-01-04 10:00-03');
select alerta.avaliar(timestamptz '2027-01-04 10:00-03');
select is(pg_temp.abertas(), null, 'sem caso e no limite, nenhuma das 12 abre');

-- Dispara.
select pg_temp.ler(false, timestamptz '2027-01-04 10:20-03');
select alerta.avaliar(timestamptz '2027-01-04 10:20-03');
select is(pg_temp.abertas(), (select string_agg(regra, ',' order by regra) from caso where regra <> 'A-P12-G5-03'),
          'as 11 sem chave jurídica abrem; a de pessoa não roda');
select is((select gravidade from alerta.ocorrencia where regra = 'A-P11-G1-09'), 'critico', 'conta de desligado: tratada como confirmada, na hora');
select is((select gravidade from alerta.ocorrencia where regra = 'A-P11-G1-16'), 'resumo', 'pedido sem rastro: só no resumo diário');
select is((select gravidade from alerta.ocorrencia where regra = 'A-P06-G0-07'), 'resumo', 'material parado: só no resumo diário');

-- Nada sai.
select is((select string_agg(distinct estado, ',') from alerta.ocorrencia), 'silencio', 'toda ocorrência nasce em silêncio');
select is((select count(*)::integer from alerta.entrega), 0, 'nenhum aviso entra na fila');

-- Volta ao normal encerra.
select pg_temp.ler(true, timestamptz '2027-01-04 10:40-03');
select alerta.avaliar(timestamptz '2027-01-04 10:40-03');
select is(pg_temp.abertas(), null, 'sem casos e no limite, todas encerram');

-- Com a chave ligada (só neste teste), 2 dias não abre e 3 dias abre, em silêncio.
select set_config('p360.motivo', 'teste 119', true);
update config.chave set ligada = true, parecer_referencia = 'teste', parecer_data = date '2027-01-01', parecer_autor = 'teste',
  termo_ciencia_referencia = 'teste', termo_ciencia_data = date '2027-01-01' where codigo = 'tempo_fora_por_pessoa';
insert into nucleo.termo_ciencia_ref (pessoa_id, versao, assinado_em, sistema_origem) select id, 'teste', date '2026-01-01', 'teste' from nucleo.pessoa_ref;
select alerta.avaliar(timestamptz '2027-01-04 10:41-03');
select is(pg_temp.abertas(), null, 'pessoa: com 2 dias de ausência longa não abre');
select pg_temp.ler(false, timestamptz '2027-01-04 10:50-03');
select alerta.avaliar(timestamptz '2027-01-04 10:50-03');
select is((select estado from alerta.ocorrencia where regra = 'A-P12-G5-03' and encerrada_em is null), 'silencio', 'pessoa: com 3 dias, abre em silêncio');
select is((select count(*)::integer from alerta.entrega), 0, 'e continua sem aviso na fila');

select * from finish();
rollback;
