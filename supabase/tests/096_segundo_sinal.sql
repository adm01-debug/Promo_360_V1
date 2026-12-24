-- Etapa 096: segundo sinal de outro sistema e gravidade.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(9);
delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio) values
  ('simulador', 'Simulador A', 'teste', 'http://127.0.0.1:9/a', true, now() - interval '30 days', 'em_implantacao'),
  ('simuladorb', 'Simulador B', 'teste', 'http://127.0.0.1:9/b', true, now() - interval '30 days', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;
create function pg_temp.ler(p_codigo text, p_valor numeric, p_fonte text, p_quando timestamptz default now()) returns void language sql as $$
  select medida.gravar_valor(p_codigo, (select recorte from t), 'agora', current_date, current_date, p_valor, 20, null, p_fonte, p_quando);
$$;
-- Três regras de segundo sinal: uma "na hora" (resumo → crítico) e duas para os casos que não sobem.
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'segundo_sinal', quando_avisar = 'na_hora', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
update alerta.regra set indicador = 'P07.F1.I02', tipo = 'segundo_sinal', quando_avisar = 'na_hora', comparacao = 'maior' where codigo = 'A-P07-G0-02';
update alerta.regra set indicador = 'P07.F1.I03', tipo = 'segundo_sinal', quando_avisar = 'na_hora', comparacao = 'maior' where codigo = 'A-P07-G0-03';
update alerta.regra set indicador = 'P07.F1.I04', tipo = 'segundo_sinal', quando_avisar = 'na_hora', comparacao = 'maior' where codigo = 'A-P07-G0-04';
select set_config('p360.motivo', 'teste da etapa 096', true);
update config.limite_alerta set valor = 5 where regra_codigo in ('A-P07-G0-01', 'A-P07-G0-02', 'A-P07-G0-03', 'A-P07-G0-04') and nome_limite = 'limite principal';
insert into alerta.regra_segundo_sinal (regra, indicador, comparacao, limite) values
  ('A-P07-G0-01', 'P12.F1.I01', 'maior', 0), ('A-P07-G0-02', 'P12.F1.I02', 'maior', 0), ('A-P07-G0-03', 'P12.F1.I03', 'maior', 0);

select pg_temp.ler(c, 9, 'simulador') from unnest(array['P07.F1.I01', 'P07.F1.I02', 'P07.F1.I03', 'P07.F1.I04']) c;
select pg_temp.ler('P12.F1.I01', 1, 'simuladorb');                              -- outra fonte, agora
select pg_temp.ler('P12.F1.I02', 1, 'simulador');                               -- a mesma fonte
select pg_temp.ler('P12.F1.I03', 1, 'simuladorb', now() - interval '30 hours'); -- outra fonte, fora da janela
select alerta.avaliar();

select is((select gravidade || '/' || segundo_sinal_estado || '/' || segundo_sinal_fonte || '/' || segundo_sinal_codigo from alerta.ocorrencia where regra = 'A-P07-G0-01'),
          'critico/confirmado/simuladorb/P12.F1.I01', 'segundo sinal de outra fonte sobe a ocorrência para crítico');
select is((select gravidade || '/' || segundo_sinal_estado from alerta.ocorrencia where regra = 'A-P07-G0-02'), 'resumo/nao_encontrado',
          'dois sinais da mesma fonte não sobem');
select is((select gravidade || '/' || segundo_sinal_estado from alerta.ocorrencia where regra = 'A-P07-G0-03'), 'resumo/nao_encontrado',
          'sinal fora da janela de 24 horas não conta');
select is((select gravidade || '/' || segundo_sinal_estado from alerta.ocorrencia where regra = 'A-P07-G0-04'), 'resumo/nao_mapeado',
          'regra sem indicador de segundo sinal cadastrado não sobe e fica marcada');

-- Fonte do segundo sinal ainda não ligada: aguardando implantação, nunca crítico.
delete from alerta.ocorrencia where regra = 'A-P07-G0-02';
delete from medida.valor_atual where indicador = 'P12.F1.I02';
update medida.indicador set fonte = 'visao' where codigo = 'P12.F1.I02';
select alerta.avaliar();
select is((select gravidade || '/' || segundo_sinal_estado from alerta.ocorrencia where regra = 'A-P07-G0-02'), 'resumo/aguardando_implantacao',
          'fonte do segundo sinal não ligada: "aguardando implantação", sem chegar a crítico');

-- O sinal que chega depois confirma a ocorrência já aberta.
select pg_temp.ler('P12.F1.I03', 2, 'simuladorb');
select alerta.avaliar();
select is((select gravidade from alerta.ocorrencia where regra = 'A-P07-G0-03'), 'critico', 'sinal que chega depois, dentro da janela, confirma a ocorrência aberta');

select is((select count(*)::integer from alerta.situacao_segundo_sinal where painel in (11, 12)), 109, 'as 109 regras das fichas 11 e 12 têm situação de segundo sinal');
select is((select count(*)::integer from alerta.situacao_segundo_sinal where painel in (11, 12) and situacao is null), 0, 'nenhuma sem situação');
select is((select string_agg(situacao || '=' || n, ', ' order by situacao) from (select situacao, count(*) n from alerta.situacao_segundo_sinal where painel in (11, 12) group by 1) x),
          'a_mapear=68, nao_precisa=41', 'hoje: 41 não precisam (A-P11-G1-09 e G1-16 entre elas, Q107/Q108) e 68 esperam o indicador que confirma');

select * from finish();
rollback;
