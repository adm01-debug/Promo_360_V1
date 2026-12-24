-- Etapa 072: repetição não conta duas vezes e item mais velho não sobrescreve o mais novo.
begin;
set local search_path = extensions, pg_catalog;

select plan(11);
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

insert into medida.indicador (codigo, painel, familia, nome) values ('P07.F1.I01', 7, 'F1', 'indicador de teste')
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('simulador', '1', 'indicadores-360.v1', current_date);

-- Uma leitura com um item de valor dado, gerada há p_ha: devolve "aceitos+recusados".
create function pg_temp.leitura(p_valor numeric, p_ha interval) returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint;
begin
  insert into net._http_response (id, status_code, timed_out, content) values (v_pedido, 200, false, jsonb_build_object(
    'contrato_versao', '1', 'fonte', 'simulador',
    'gerado_em', to_char(date_trunc('second', now()) - p_ha, 'YYYY-MM-DD"T"HH24:MI:SSOF":00"'),
    'sinal_de_vida', to_char(date_trunc('second', now()), 'YYYY-MM-DD"T"HH24:MI:SSOF":00"'),
    'itens', jsonb_build_array(jsonb_build_object(
      'codigo', 'P07.F1.I01', 'recorte', '{"setor": "setor-de-teste"}'::jsonb,
      'periodo', '{"tipo": "dia", "inicio": "2026-12-01", "fim": "2026-12-01"}'::jsonb,
      'valor', p_valor, 'unidade', 'ordens')))::text);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http)
  values ('simulador', v_pedido, clock_timestamp(), 200) returning id into v_id;
  perform ingestao.processar_carga(v_id);
  return (select itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where id = v_id);
end $$;

-- A mesma carga três vezes: uma aplicação.
select is(pg_temp.leitura(10, '2 minutes'), '1+0', 'primeira entrega: aceita');
select is(pg_temp.leitura(10, '2 minutes'), '1+0', 'segunda entrega igual: cumpre o contrato, sem recusa');
select is(pg_temp.leitura(10, '2 minutes'), '1+0', 'terceira entrega igual: idem');
select is((select count(*) from ingestao.item_aceito), 1::bigint, 'mesma carga enviada 3 vezes gera 1 item na fila');
select is((select count(*) from ingestao.rejeitado), 0::bigint, 'repetição é ignorada em silêncio: nenhum recusado');

-- Fora de ordem: chega t2 (mais novo) e depois t1 (mais velho).
select is(pg_temp.leitura(22, '30 seconds'), '1+0', 't2 (mais novo) entra');
select is(pg_temp.leitura(11, '1 minute'), '0+1', 't1 (mais velho) chega depois e é recusado');
select is((select valor from ingestao.item_aceito order by gerado_em desc limit 1), 22::numeric, 'o valor que vale é o de t2');
select is((select motivo from ingestao.rejeitado), 'mais_velho_que_aplicado', 't1 recusado com o motivo mais_velho_que_aplicado');

select is((select count(*) from ingestao.ultimo_aplicado), 1::bigint, 'uma linha por chave de idempotência');
select throws_ok(
  $$insert into ingestao.ultimo_aplicado (chave, fonte, gerado_em) select chave, fonte, now() from ingestao.ultimo_aplicado$$,
  '23505', null, 'duplicar a chave de idempotência falha');

select * from finish();
rollback;
