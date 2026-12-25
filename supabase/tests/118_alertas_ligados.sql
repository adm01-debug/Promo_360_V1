-- Alertas ligados a indicadores (20261230000000_alertas_ligados): cada uma das 40 regras dispara e não dispara, pela ligação
-- do catálogo (nada é religado aqui), e nenhuma avisa: todas nascem em silêncio e a de pessoa segue atrás da chave.
-- Segunda 04/01/2027, 10h de São Paulo (horário útil).
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(16);
delete from alerta.atencao; delete from alerta.condicao_pendente; delete from alerta.ocorrencia; delete from alerta.entrega;
delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');

-- (regra, indicador que a migration ligou, valor que dispara, valor que não dispara)
create temp table caso (regra text primary key, indicador text, dispara numeric, nao_dispara numeric);
insert into caso values
  ('A-P01-G0-04', 'P13.F2.I06', 6, 5),
  ('A-P03-G0-07', 'P03.F4.I05', 69, 70),
  ('A-P04-G0-03', 'P04.F1.I03', 14, 15),
  ('A-P04-G0-12', 'P04.F2.I03', 3.1, 3),
  ('A-P04-G0-18', 'P04.F6.I07', 1, 0),
  ('A-P05-G0-04', 'P05.F3.I04', 1, 0),
  ('A-P07-G0-04', 'P07.E.05', 1, 0),
  ('A-P07-G0-09', 'P07.F2.I06', 1, 0),
  ('A-P07-G0-10', 'P07.F6.I02', 1, 0),
  ('A-P08-G0-07', 'P08.E.01', 1, 0),
  ('A-P08-G0-08', 'P08.F2.I02', 1, 0),
  ('A-P09-G0-05', 'P09.E.04', 1, 0),
  ('A-P09-G0-07', 'P09.E.06', 1, 0),
  ('A-P10-G0-09', 'P10.F13.I03', 1, 0),
  ('A-P10-G0-10', 'P10.F1.I05', 1, 0),
  ('A-P10-G0-20', 'P10.F8.I01', 1, 0),
  ('A-P10-G0-21', 'P10.F8.I02', 1, 0),
  ('A-P10-G0-23', 'P10.F8.I04', 1, 0),
  ('A-P10-G0-24', 'P10.F10.I01', 1, 0),
  ('A-P10-G0-25', 'P10.F10.I04', 1, 0),
  ('A-P10-G0-27', 'P10.F12.I02', 1, 0),
  ('A-P10-G0-28', 'P10.F12.I05', 1, 0),
  ('A-P10-G0-29', 'P10.F12.I06', 1, 0),
  ('A-P10-G0-30', 'P10.F13.I01', 1, 0),
  ('A-P10-G0-31', 'P10.F13.I04', 1, 0),
  ('A-P10-G0-32', 'P10.F13.I05', 1, 0),
  ('A-P11-G3-01', 'P11.F6.I02', 1, 0),
  ('A-P11-G3-03', 'P11.F1.I02', 1, 0),
  ('A-P11-G4-05', 'P11.F3.I07', 1, 0),
  ('A-P11-G4-06', 'P11.F2.I06', 1, 0),
  ('A-P12-G4-01', 'P12.E.03', 1, 0),
  ('A-P12-G5-01', 'P12.F14.I02', 1, 0),
  ('A-P12-G7-02', 'P10.F7.I02', 1, 0),
  ('A-P12-G7-03', 'P10.F7.I01', 1, 0),
  ('A-P12-G8-07', 'P12.F6.I06', 21, 20),
  ('A-P12-G9-02', 'P12.F4.I01', 89, 90),
  ('A-P13-G0-03', 'P13.F5.I01', 1, 0),
  ('A-P13-G0-09', 'P13.F2.I07', 1, 0),
  ('A-P13-G0-14', 'P13.F2.I05', 1, 0),
  ('A-P13-G0-16', 'P13.F6.I04', 1, 0);
-- Só as 40 desta migration são avaliadas (as 4 antigas saem de cena).
update alerta.regra set indicador = null where codigo not in (select regra from caso);

select is((select count(*)::integer from caso c join alerta.regra r on r.codigo = c.regra and r.indicador = c.indicador), 40,
          'as 40 regras apontam para o indicador esperado');

insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-teste-117', 'Personagem Fictício 117', 'teste');
create temp table t as
  select medida.obter_recorte() as recorte, medida.obter_recorte(p_pessoa => 'dp-teste-117') as pessoa;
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
create function pg_temp.abertas(p_tipo text) returns text language sql as $$
  select string_agg(c.regra, ',' order by c.regra) from caso c join alerta.regra r on r.codigo = c.regra
  where r.tipo = p_tipo and r.nivel <> 'pessoa'
    and exists (select 1 from alerta.ocorrencia o where o.regra = c.regra and o.encerrada_em is null);
$$;
create function pg_temp.todas(p_tipo text) returns text language sql as $$
  select string_agg(c.regra, ',' order by c.regra) from caso c join alerta.regra r on r.codigo = c.regra
  where r.tipo = p_tipo and r.nivel <> 'pessoa';
$$;
select is((select string_agg(distinct r.tipo, ',' order by r.tipo) from caso c join alerta.regra r on r.codigo = c.regra),
          'horario,limite_simples,repeticao,segundo_sinal,zona', 'há regra ligada dos cinco tipos');

-- Não dispara: zero casos, ou o número exatamente no limite.
select pg_temp.ler(true, timestamptz '2027-01-04 10:00-03');
select pg_temp.avaliar(timestamptz '2027-01-04 10:00-03', 16);
select is((select string_agg(regra, ',') from alerta.ocorrencia), null, 'sem caso e no limite, nenhuma das 40 abre');

-- Dispara.
select pg_temp.ler(false, timestamptz '2027-01-04 10:20-03');
select alerta.avaliar(timestamptz '2027-01-04 10:20-03');
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P12-G4-01'), 0, 'efetivo abaixo do mínimo espera os 15 minutos da regra');
select pg_temp.avaliar(timestamptz '2027-01-04 10:21-03', 15);
select is(pg_temp.abertas('limite_simples'), pg_temp.todas('limite_simples'), 'limite_simples: todas abrem');
select is(pg_temp.abertas('horario'), pg_temp.todas('horario'), 'horario: todas abrem no expediente');
select is(pg_temp.abertas('repeticao'), pg_temp.todas('repeticao'), 'repeticao por contagem: abre sem depender de dias na série');
select is(pg_temp.abertas('segundo_sinal'), pg_temp.todas('segundo_sinal'), 'segundo_sinal: todas abrem');
select is(pg_temp.abertas('zona'), pg_temp.todas('zona'), 'zona: abre depois da confirmação');
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P12-G5-01'), 0, 'regra de pessoa não roda com a chave jurídica desligada');

-- Nada sai: tudo em silêncio, fila de avisos vazia.
select is((select string_agg(distinct estado, ',') from alerta.ocorrencia), 'silencio', 'toda ocorrência nasce em silêncio');
select is((select count(*)::integer from alerta.entrega), 0, 'nenhum aviso entra na fila');

-- Volta ao normal encerra.
select pg_temp.ler(true, timestamptz '2027-01-04 10:40-03');
select alerta.avaliar(timestamptz '2027-01-04 10:40-03');
select is((select count(*)::integer from alerta.ocorrencia where encerrada_em is null), 0, 'sem casos e no limite, todas encerram');

-- Regra de horário fora do expediente não abre.
select pg_temp.ler(false, timestamptz '2027-01-04 22:00-03');
select alerta.avaliar(timestamptz '2027-01-04 22:00-03');
select is((select count(*)::integer from alerta.ocorrencia o join alerta.regra r on r.codigo = o.regra
           where r.tipo = 'horario' and o.encerrada_em is null), 0, 'horario: fora do expediente não abre');

-- Com a chave ligada (só neste teste), a regra de pessoa abre, ainda em silêncio.
select set_config('p360.motivo', 'teste 117', true);
update config.chave set ligada = true, parecer_referencia = 'teste', parecer_data = date '2027-01-01', parecer_autor = 'teste',
  termo_ciencia_referencia = 'teste', termo_ciencia_data = date '2027-01-01' where codigo = 'tempo_fora_por_pessoa';
insert into nucleo.termo_ciencia_ref (pessoa_id, versao, assinado_em, sistema_origem) select id, 'teste', date '2026-01-01', 'teste' from nucleo.pessoa_ref;
select alerta.avaliar(timestamptz '2027-01-04 22:01-03');
select is((select estado from alerta.ocorrencia where regra = 'A-P12-G5-01' and encerrada_em is null), 'silencio', 'pessoa: com a chave, abre em silêncio');
select is((select count(*)::integer from alerta.entrega), 0, 'e continua sem aviso na fila');

select * from finish();
rollback;
