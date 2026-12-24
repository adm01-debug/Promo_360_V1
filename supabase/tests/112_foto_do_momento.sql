-- Lote F4-6: acumulado de trimestre ou ano nunca é lido como o número de agora, e foto do momento não se soma.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(9);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '400 days', 'em_implantacao');
update medida.indicador set fonte = 'simulador' where codigo in ('P07.E.01', 'P07.F1.I01');
update alerta.regra set indicador = 'P07.E.01', tipo = 'limite_simples', quando_avisar = 'na_hora', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
select set_config('p360.motivo', 'teste da etapa 106', true);
update config.limite_alerta set valor = 5 where regra_codigo = 'A-P07-G0-01' and nome_limite = 'limite principal';
create temp table t as select medida.obter_recorte() as r, (clock_timestamp() at time zone 'America/Sao_Paulo')::date as d;

-- Três meses com 4 cada: foto do momento, não vira 12.
select medida.gravar_valor('P07.E.01', t.r, 'mes', m::date, (m + interval '1 month - 1 day')::date, 4, 40, 'ordens', 'simulador', now() - interval '1 minute')
from t, generate_series(date_trunc('quarter', t.d), date_trunc('month', t.d), interval '1 month') m;
select medida.acumular('-infinity');
select is((select count(*)::integer from medida.valor_atual where indicador = 'P07.E.01' and periodo_tipo in ('trimestre', 'ano')), 0, 'contagem de foto não é acumulada');
select is((select count(*)::integer from medida.indicador where soma_no_periodo), 1, 'só um indicador do catálogo se soma no período');

-- Agora vale 4; um trimestre e um ano mais novos (entregues pela fonte) não podem virar o valor atual.
select medida.gravar_valor('P07.E.01', t.r, 'agora', t.d, t.d, 4, 40, 'ordens', 'simulador', now() - interval '30 seconds') from t;
select medida.gravar_valor('P07.E.01', t.r, p, date_trunc(q, t.d)::date, t.d, 12, 40, 'ordens', 'simulador', now()) from t, (values ('trimestre', 'quarter'), ('ano', 'year')) x (p, q);
select alerta.avaliar();
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P07-G0-01'), 0, 'sem alerta falso: o observado é 4, abaixo do limite 5');
select is((select valor::integer from (select (alerta.numero_do_resumo('x', 'P07.E.01', now()) ->> 'valor')::numeric as valor) n), 4, 'resumo lê o número de agora');

select medida.gravar_valor('P07.E.01', t.r, 'agora', t.d, t.d, 9, 40, 'ordens', 'simulador', now()) from t;
select alerta.avaliar();
select is((select valor_observado::integer from alerta.ocorrencia where regra = 'A-P07-G0-01'), 9, 'o alerta continua disparando pelo valor atual');

-- Semáforo do painel 7: meta 5, agora 4, acumulado 12.
create temp table k as select indicador from medida.numero_chave where painel = 7;
update medida.indicador set fonte = 'simulador' where codigo = (select indicador from k);
delete from medida.valor_atual; delete from alerta.atencao; delete from alerta.ocorrencia; delete from medida.estado_semaforo;
insert into config.meta (indicador_codigo, tipo, periodo, valor) select indicador, 'kpi', to_char(t.d, 'YYYY'), 5 from k, t;
select medida.gravar_valor(k.indicador, t.r, 'agora', t.d, t.d, 4, 40, null, 'simulador', now() - interval '1 minute') from k, t;
select medida.gravar_valor(k.indicador, t.r, p, date_trunc(q, t.d)::date, t.d, 12, 40, null, 'simulador', now())
from k, t, (values ('trimestre', 'quarter'), ('ano', 'year')) x (p, q);
select medida.calcular_semaforo();
select is((select valor::integer from medida.estado_semaforo where painel = 7 and empresa = 'todas'), 4, 'semáforo usa o valor atual, não o acumulado');
select isnt((select cor from medida.estado_semaforo where painel = 7 and empresa = 'todas'), 'vermelho', 'e não fica vermelho por causa do acumulado');

-- Comparação: presença, tempo ativo e ligações ficam de fora.
select is((select count(*)::integer from medida.indicador where not fora_da_comparacao
           and (codigo ~ '^P10\.(F7|F8)\.' or codigo in ('P10.F9.I04', 'P10.F9.I05', 'P09.E.03', 'P09.F1.I05'))), 0, 'presença, tempo ativo e ligações perdidas não se comparam');
select ok((select not fora_da_comparacao from medida.indicador where codigo = 'P10.F5.I01'), 'entrega de tarefas continua comparável');

select * from finish();
rollback;
