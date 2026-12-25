-- Etapa 118: a etapa da jornada do pedido entra pelo contrato, com a carga no formato da porta do Champions.
begin;
set local search_path = extensions, pg_catalog;
select plan(12);
select teste.criar_personagens();
delete from ingestao.item_aceito; delete from ingestao.ultimo_aplicado; delete from ingestao.rejeitado; delete from medida.serie_diaria; delete from medida.valor_atual;

create function pg_temp.item(p_codigo text, p_recorte jsonb, p_valor numeric, p_unidade text, p_link text default 'https://dono.exemplo/pedidos') returns jsonb language sql as $$
  select jsonb_build_object('codigo', p_codigo, 'periodo', jsonb_build_object('tipo', 'agora', 'inicio', current_date, 'fim', current_date),
    'recorte', '{"empresa":null,"setor":null,"pessoa":null,"cliente":null,"ramo":null,"produto":null}'::jsonb || p_recorte,
    'valor', p_valor, 'unidade', p_unidade, 'n_amostra', 3, 'referencia_abrir', p_link);
$$;
create function pg_temp.receber(p_itens jsonb, p_gerado text default to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')) returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint; v text;
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200, jsonb_build_object(
    'contrato_versao', '1', 'fonte', 'champions', 'gerado_em', p_gerado, 'sinal_de_vida', p_gerado, 'data_de_estreia', '2027-01-05', 'itens', p_itens,
    'dimensoes', '[{"dimensao":"etapa","chave":"confirmed","rotulo":"Formalizado"}]'::jsonb)::text, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http) values ('champions', v_pedido, clock_timestamp(), 200) returning id into v_id;
  v := ingestao.processar_carga(v_id);
  return v || ' ' || (select itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where id = v_id);
end $$;

-- Como a porta do Champions está hoje (main de 24/12/2026).
select is(pg_temp.receber(jsonb_build_array(pg_temp.item('P01.F4.I02', '{}', 5, 'pedidos')), to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SSOF')),
          'contrato_invalido 0+1', 'hora com +00 sem minutos: a leitura inteira é recusada');
select is(pg_temp.receber(jsonb_build_array(pg_temp.item('P01.F4.I02', '{}', 5, 'pedidos', '/pedidos'))), 'ok 0+1', 'link sem endereço: o item é recusado');
select is(pg_temp.receber(jsonb_build_array(pg_temp.item('P01.F4.I02', '{"setor":"confirmed"}', 5, 'pedidos'))), 'ok 1+0', 'etapa em setor passa pelo contrato…');
select medida.gravar_lote();
select is((select recusa_motor from ingestao.item_aceito where recorte ->> 'setor' = 'confirmed'), 'chave_nao_casa', '…mas o motor recusa: não é departamento');

-- Como tem de ficar.
select is(pg_temp.receber(jsonb_build_array(
    pg_temp.item('P01.F4.I02', '{}', 8, 'pedidos'), pg_temp.item('P01.F4.I02', '{"etapa":"confirmed"}', 5, 'pedidos'),
    pg_temp.item('P01.F4.I02', '{"etapa":"shipped"}', 3, 'pedidos'), pg_temp.item('P01.F4.I03', '{"etapa":"confirmed"}', 1500.5, 'BRL'))), 'ok 4+0', 'com etapa: tudo aceito');
select is(medida.gravar_lote(), 4, 'e tudo gravado');
create function pg_temp.v(p_codigo text, p_recorte jsonb) returns text language sql as $$
  select coalesce(valor::text, '-') from api.indicadores(1, p_recorte) where codigo = p_codigo $$;
grant execute on function pg_temp.v(text, jsonb) to authenticated;
select teste.entrar('master');
select is(pg_temp.v('P01.F4.I02', '{}'), '8', 'sem filtro: o total, sem somar as etapas');
select is(pg_temp.v('P01.F4.I02', '{"etapa":"confirmed"}') || ' · ' || pg_temp.v('P01.F4.I03', '{"etapa":"confirmed"}'), '5 · 1500.5', 'filtro por etapa');
select is(pg_temp.v('P01.F4.I02', '{"etapa":"outra"}'), '-', 'etapa sem número: nada, nunca o total');
select is((select string_agg(chave || '=' || rotulo, ',') from api.opcoes_filtro(1, 'etapa')), 'confirmed=Formalizado', 'o filtro mostra o nome que o dono mandou');
select is((select dono from api.dimensoes(1) where dimensao = 'etapa'), 'champions', 'a tela sabe de quem espera');
select is((select count(*) from api.dimensoes(7) where dimensao = 'etapa'), 0::bigint, 'fora do painel 1 o filtro não aparece');
select teste.sair();
select * from finish();
rollback;
