-- Etapa 095: alerta.ocorrencia e alerta.avaliar. Um caso por tipo de regra, em regras de teste ligadas a
-- indicadores reais do catálogo. Segunda 04/01/2027 10h (São Paulo) é horário útil; 22h não é.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(15);
select teste.criar_personagens();
delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste teste são avaliadas
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;

-- Cinco regras, uma por tipo, todas com limite principal 5.
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'limite_simples', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
update alerta.regra set indicador = 'P07.F1.I02', tipo = 'horario', comparacao = 'maior' where codigo = 'A-P07-G0-02';
update alerta.regra set indicador = 'P07.F1.I03', tipo = 'zona', comparacao = 'maior' where codigo = 'A-P07-G0-03';
update alerta.regra set indicador = 'P07.F1.I04', tipo = 'repeticao', comparacao = 'maior_igual' where codigo = 'A-P07-G0-04';
update alerta.regra set indicador = 'P07.F1.I05', tipo = 'segundo_sinal', comparacao = 'maior' where codigo = 'A-P07-G0-05';
update alerta.regra set indicador = 'P07.F1.I06', tipo = 'limite_simples', comparacao = 'maior', confirmacao_min = 30 where codigo = 'A-P07-G0-06';
select set_config('p360.motivo', 'teste da etapa 095', true);
update config.limite_alerta set valor = 5 where regra_codigo in ('A-P07-G0-01', 'A-P07-G0-02', 'A-P07-G0-03', 'A-P07-G0-05', 'A-P07-G0-06') and nome_limite = 'limite principal';
update config.limite_alerta set valor = 3 where regra_codigo = 'A-P07-G0-04' and nome_limite = 'limite principal';

create function pg_temp.ler(p_codigo text, p_valor numeric, p_quando timestamptz) returns void language sql as $$
  select medida.gravar_valor(p_codigo, (select recorte from t), 'agora', (p_quando at time zone 'America/Sao_Paulo')::date,
                             (p_quando at time zone 'America/Sao_Paulo')::date, p_valor, 20, null, 'simulador', p_quando);
$$;
create function pg_temp.abertas(p_regra text) returns integer language sql as $$
  select count(*)::integer from alerta.ocorrencia where regra = p_regra and encerrada_em is null;
$$;

select is((select schedule from cron.job where jobname = 'avaliar-alertas'), '* * * * *', 'rotina avaliar-alertas a cada minuto');

-- Sem dado: nada abre.
select pg_temp.ler('P07.F1.I01', null, timestamptz '2027-01-04 09:59-03');
select alerta.avaliar(timestamptz '2027-01-04 10:00-03');
select is((select count(*)::integer from alerta.ocorrencia), 0, 'indicador sem dado abre 0 ocorrências');

-- Um caso por tipo.
select pg_temp.ler(c, 9, timestamptz '2027-01-04 10:00-03') from unnest(array['P07.F1.I01', 'P07.F1.I02', 'P07.F1.I03', 'P07.F1.I05', 'P07.F1.I06']) c;
insert into medida.serie_diaria (indicador, recorte_id, periodo_tipo, dia, painel, nivel, valor, fonte, gerado_em)
select 'P07.F1.I04', recorte, 'agora', d, 7, 'empresa', 1, 'simulador', d + time '12:00' from t, unnest(array[date '2026-12-28', date '2026-12-30', date '2027-01-04']) d;
select pg_temp.ler('P07.F1.I04', 1, timestamptz '2027-01-04 10:00-03');
select alerta.avaliar(timestamptz '2027-01-04 10:01-03');
select is(pg_temp.abertas('A-P07-G0-01'), 1, 'limite_simples: valor 9 contra limite 5 abre a ocorrência');
select is((select valor_observado::text || '/' || limite_usado::text || '/' || fonte from alerta.ocorrencia where regra = 'A-P07-G0-01'), '9/5/simulador',
          'com valor observado, limite usado e fonte');
select is(pg_temp.abertas('A-P07-G0-02'), 1, 'horario: dentro do expediente abre');
select is(pg_temp.abertas('A-P07-G0-03'), 1, 'zona: abre pelo recorte que a fonte mandou');
select is(pg_temp.abertas('A-P07-G0-04'), 1, 'repeticao: 3 dias com ocorrência em 10 abre');
select is(pg_temp.abertas('A-P07-G0-05'), 1, 'segundo_sinal: o primeiro sinal abre (sem subir de gravidade)');
select is(pg_temp.abertas('A-P07-G0-06'), 0, 'regra com confirmação de 30 minutos ainda não abre');
-- A rotina roda a cada minuto: um buraco maior que motor.confirmacao_lacuna_max_min zera a contagem.
select alerta.avaliar(timestamptz '2027-01-04 10:01-03' + make_interval(mins => n)) from generate_series(1, 31) n;
select is(pg_temp.abertas('A-P07-G0-06'), 1, 'depois de 30 minutos com a condição mantida, abre');

-- Mesma condição por 10 rodadas: continua 1 ocorrência.
select alerta.avaliar(timestamptz '2027-01-04 10:32-03' + make_interval(mins => n)) from generate_series(1, 10) n;
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P07-G0-01'), 1, 'mesma condição por 10 rodadas mantém 1 ocorrência');

-- Fora do expediente a regra de horário não é avaliada; valor nulo não encerra; valor normal encerra.
select pg_temp.ler('P07.F1.I02', 1, timestamptz '2027-01-04 22:00-03');
select pg_temp.ler('P07.F1.I03', null, timestamptz '2027-01-04 22:00-03');
select pg_temp.ler('P07.F1.I01', 2, timestamptz '2027-01-04 22:00-03');
select alerta.avaliar(timestamptz '2027-01-04 22:01-03');
select is(pg_temp.abertas('A-P07-G0-02'), 1, 'fora do expediente a regra de horário não abre nem encerra');
select is(pg_temp.abertas('A-P07-G0-03'), 1, 'indicador que ficou sem dado não encerra a ocorrência');
select is((select (encerrada_em is not null)::text from alerta.ocorrencia where regra = 'A-P07-G0-01'), 'true',
          'valor de volta ao normal encerra a ocorrência');

select teste.entrar('leitor_sem');
select is((select count(*)::integer from alerta.ocorrencia), 0, 'usuário sem o painel não lê ocorrência');
select teste.sair();

select * from finish();
rollback;
