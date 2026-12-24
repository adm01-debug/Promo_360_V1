-- Caso 02 · fonte muda não encerra ocorrência.
-- Decisão que prova: espinha 2.5 (silêncio não é saúde) e MELHORIAS 7.5 (lição do legado: alerta que some sozinho).
begin;
set local search_path = extensions, pg_catalog;
select plan(3);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;
create function pg_temp.ler(p_codigo text, p_valor numeric, p_quando timestamptz, p_fonte text default 'simulador') returns void language sql as $$
  select medida.gravar_valor(p_codigo, (select recorte from t), 'agora', (p_quando at time zone 'America/Sao_Paulo')::date,
                             (p_quando at time zone 'America/Sao_Paulo')::date, p_valor, 20, null, p_fonte, p_quando);
$$;
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'limite_simples', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
select set_config('p360.motivo', 'caso 02 do motor', true);
update config.limite_alerta set valor = 5 where regra_codigo = 'A-P07-G0-01' and nome_limite = 'limite principal';

select pg_temp.ler('P07.F1.I01', 9, timestamptz '2027-01-04 10:00-03');
select alerta.avaliar(timestamptz '2027-01-04 10:01-03');
select is((select count(*)::integer from alerta.ocorrencia where encerrada_em is null), 1, 'valor 9 contra limite 5 abre a ocorrência');
-- A fonte fica muda por 6 horas: nenhuma leitura nova chega.
select alerta.avaliar(timestamptz '2027-01-04 10:01-03' + make_interval(hours => n)) from generate_series(1, 6) n;
select is((select count(*)::integer from alerta.ocorrencia where encerrada_em is null), 1, '6 horas sem leitura nova: a ocorrência continua aberta');
-- A leitura que chega sem valor também não encerra.
select pg_temp.ler('P07.F1.I01', null, timestamptz '2027-01-04 16:30-03');
select alerta.avaliar(timestamptz '2027-01-04 16:31-03');
select is((select count(*)::integer from alerta.ocorrencia where encerrada_em is null), 1, 'leitura sem valor também não encerra');

select * from finish();
rollback;
