-- Caso 04 · segundo sinal da mesma fonte não sobe a gravidade.
-- Decisão que prova: Q26/Q27 e complemento 27a (indício de risco só vira crítico com segundo sinal de OUTRO sistema).
begin;
set local search_path = extensions, pg_catalog;
select plan(3);
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio) values
  ('simulador', 'Simulador A', 'teste', 'http://127.0.0.1:9/a', true, now() - interval '30 days', 'em_implantacao'),
  ('simuladorb', 'Simulador B', 'teste', 'http://127.0.0.1:9/b', true, now() - interval '30 days', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;
create function pg_temp.ler(p_codigo text, p_valor numeric, p_quando timestamptz, p_fonte text default 'simulador') returns void language sql as $$
  select medida.gravar_valor(p_codigo, (select recorte from t), 'agora', (p_quando at time zone 'America/Sao_Paulo')::date,
                             (p_quando at time zone 'America/Sao_Paulo')::date, p_valor, 20, null, p_fonte, p_quando);
$$;
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'segundo_sinal', quando_avisar = 'na_hora', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
update alerta.regra set indicador = 'P07.F1.I02', tipo = 'segundo_sinal', quando_avisar = 'na_hora', comparacao = 'maior' where codigo = 'A-P07-G0-02';
select set_config('p360.motivo', 'caso 04 do motor', true);
update config.limite_alerta set valor = 5 where regra_codigo in ('A-P07-G0-01', 'A-P07-G0-02') and nome_limite = 'limite principal';
insert into alerta.regra_segundo_sinal (regra, indicador, comparacao, limite) values
  ('A-P07-G0-01', 'P12.F1.I01', 'maior', 0), ('A-P07-G0-02', 'P12.F1.I02', 'maior', 0);

select pg_temp.ler('P07.F1.I01', 9, now());
select pg_temp.ler('P07.F1.I02', 9, now());
select pg_temp.ler('P12.F1.I01', 1, now(), 'simulador');    -- o segundo sinal veio da MESMA fonte
select pg_temp.ler('P12.F1.I02', 1, now(), 'simuladorb');   -- o segundo sinal veio de OUTRA fonte
select alerta.avaliar();
select is((select gravidade || '/' || segundo_sinal_estado from alerta.ocorrencia where regra = 'A-P07-G0-01'), 'resumo/nao_encontrado',
          'dois sinais da mesma fonte: continua resumo');
select is((select gravidade || '/' || segundo_sinal_estado || '/' || segundo_sinal_fonte from alerta.ocorrencia where regra = 'A-P07-G0-02'),
          'critico/confirmado/simuladorb', 'segundo sinal de outra fonte: sobe para crítico e guarda de onde veio');
select is((select count(*)::integer from alerta.ocorrencia where gravidade = 'critico'), 1, 'só uma das duas chegou a crítico');

select * from finish();
rollback;
