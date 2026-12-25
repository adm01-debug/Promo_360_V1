-- Etapa 201: os números do painel Sistemas que o próprio Promo 360 mede, da rotina até o alerta.
begin;
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(7);
delete from alerta.ocorrencia; delete from medida.valor_atual; delete from ingestao.item_aceito; delete from ingestao.ultimo_aplicado;
delete from ingestao.rejeitado; delete from ingestao.execucao_coleta;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-01-01 08:00-03', 'em_implantacao');

create temp table coleta (nome text primary key, id bigint);
with n as (insert into ingestao.execucao_coleta (fonte, respondida_em, resultado, desde) values ('simulador', now(), 'ok', null) returning id) insert into coleta select 'completa', id from n;
with n as (insert into ingestao.execucao_coleta (fonte, respondida_em, resultado, desde) values ('simulador', now(), 'ok', now()) returning id) insert into coleta select 'parcial', id from n;
insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo)
select 'simulador', c.id, 1, 'P02.F3.I01', 'chave_nao_casa' from coleta c;
insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo)
select 'simulador', c.id, 2, 'P02.F3.I01', 'mais_velho_que_aplicado' from coleta c;
select is(ingestao.recusas_pendentes(), 1::numeric, 'o mesmo item recusado em duas leituras conta uma vez; leitura velha não conta');
insert into ingestao.execucao_coleta (fonte, respondida_em, resultado, desde) values ('simulador', now(), 'ok', null);
select is(ingestao.recusas_pendentes(), 0::numeric, 'leitura completa sem recusa zera a conta');

select ingestao.rodar_saude();
select is((select valor from ingestao.item_aceito where codigo = 'P13.F4.I06' order by id desc limit 1),
          round(100.0 * pg_database_size(current_database()) / 1048576 / 500, 1), 'tamanho do banco sobre 500 MB, em percentual');
select medida.recalcular();
select is((select estado || ' ' || unidade from medida.valor_atual where indicador = 'P13.F4.I06'), 'com_dado pct', 'chega ao painel com a unidade');
select alerta.avaliar();
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P13-G0-15'), 0, 'longe do limite: não abre');

-- O limite menor faz o mesmo banco passar de 80%.
select set_config('p360.motivo', 'teste 126', true);
update config.parametro set valor = to_jsonb(ceil(pg_database_size(current_database()) / 1048576.0 / 0.9)) where chave = 'banco.teto_mb';
select ingestao.aceitar_item('promo360', null, jsonb_build_object('codigo', 'P13.F4.I06', 'recorte', '{}'::jsonb,
  'periodo', jsonb_build_object('tipo', 'agora', 'inicio', ingestao.dia_sp(clock_timestamp()), 'fim', ingestao.dia_sp(clock_timestamp())),
  'valor', 90, 'unidade', 'pct'), date_trunc('second', clock_timestamp()) + interval '1 second');
select medida.recalcular();
select alerta.avaliar();
select is((select estado from alerta.ocorrencia where regra = 'A-P13-G0-15' and encerrada_em is null), 'silencio', 'acima de 80%: abre em silêncio');
select is((select count(*)::integer from alerta.entrega where ocorrencia in (select id from alerta.ocorrencia where regra = 'A-P13-G0-15')), 0, 'e não manda aviso');

select * from finish();
rollback;
