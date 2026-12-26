-- Etapas 143 a 203: os casos por trás de um número entram pela porta do dono e só aparecem para quem pode.
begin;
set local search_path = extensions, pg_catalog;
select plan(20);
select teste.criar_personagens();
delete from medida.caso;
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('dp', '1', 'indicadores-360.v1', current_date), ('zapp', '1', 'indicadores-360.v1', current_date),
  ('sentinela', '1', 'indicadores-360.v1', current_date) on conflict do nothing;
update medida.indicador set fonte = 'dp' where codigo = 'P10.F1.I02';
update medida.indicador set fonte = null where codigo in ('P09.F1.I04', 'P11.E.01');
insert into medida.opcao_dimensao (dimensao, chave, rotulo, fonte, gerado_em) values ('cliente', 'c-9', 'Cooperativa Nove', 'zapp', now()) on conflict do nothing;

create function pg_temp.receber(p_casos jsonb, p_fonte text default 'dp') returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint; v text; v_g text := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"');
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200,
    jsonb_build_object('contrato_versao', '1.5', 'fonte', p_fonte, 'gerado_em', v_g, 'sinal_de_vida', v_g, 'itens', '[]'::jsonb, 'casos', p_casos)::text, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http) values (p_fonte, v_pedido, clock_timestamp(), 200) returning id into v_id;
  v := ingestao.processar_carga(v_id);
  return v || coalesce(' ' || (select string_agg(r.motivo || ':' || r.campo, ',' order by r.id) from ingestao.rejeitado r where r.execucao_id = v_id), '');
end $$;
create function pg_temp.falta(p jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('codigo', 'P10.F1.I02', 'chave', 'f-1', 'quando', to_char((now() at time zone 'America/Sao_Paulo')::date, 'YYYY-MM-DD'), 'pessoa', 'dp-ficticio-leitor_com', 'tipo', 'atestado', 'valor', 1, 'unidade', 'dias') || p $$;
create function pg_temp.lista(p_painel integer, p_codigo text, p_recorte jsonb default '{}', p_periodo jsonb default null) returns text language sql as $$
  select coalesce(string_agg(coalesce(pessoa, '-') || '/' || coalesce(cliente, '-') || '/' || coalesce(tipo, '-'), ', ' order by quando desc, tipo), 'nada') from api.casos(p_painel, p_codigo, p_recorte, p_periodo) $$;
grant execute on function pg_temp.lista(integer, text, jsonb, jsonb) to authenticated;

select is(pg_temp.receber(jsonb_build_array(pg_temp.falta(), pg_temp.falta('{"chave":"f-2","pessoa":null,"tipo":"sem-pessoa"}'))), 'ok', 'os casos entram');
select is(pg_temp.receber(jsonb_build_array(pg_temp.falta())), 'ok', 'repetir não muda nada');
select is((select count(*) from medida.caso), 2::bigint, 'nem duplica');
select is(pg_temp.receber(jsonb_build_array(pg_temp.falta('{"chave":"f-3","telefone":"0"}'))), 'ok dado_proibido:casos', 'telefone não entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.falta('{"chave":"f-3","tipo":"a@b.com"}'))), 'ok esquema_invalido:casos', 'nem e-mail no tipo');
select is(pg_temp.receber(jsonb_build_array(pg_temp.falta('{"chave":"f-3","pessoa":"nao-existe"}'))), 'ok chave_nao_casa:casos.pessoa', 'pessoa fora do cadastro');
select is(pg_temp.receber(jsonb_build_array(pg_temp.falta('{"chave":"f-3","quando":"2027-01-05T10:00:00"}'))), 'ok esquema_invalido:casos', 'instante sem fuso');
select is(pg_temp.receber(jsonb_build_array(pg_temp.falta('{"chave":"f-3"}')), 'zapp'), 'ok dado_proibido:casos', 'número de outro dono');
select is(pg_temp.receber(jsonb_build_array(
  jsonb_build_object('codigo', 'P09.F1.I04', 'chave', 'l-1', 'quando', '2020-01-02T10:00:00-03:00', 'aberto', true, 'cliente', 'c-9', 'tipo', 'ligacao-perdida')), 'zapp'), 'ok', 'caso aberto antigo, com cliente');

select teste.entrar('master');
select is(pg_temp.lista(10, 'P10.F1.I02'), 'Personagem Fictício leitor_com/-/atestado, -/-/sem-pessoa', 'o dono vê quem, com o nome do cadastro');
select is(pg_temp.lista(9, 'P09.F1.I04'), '-/Cooperativa Nove/ligacao-perdida', 'o que segue aberto aparece neste mês, com o nome do cliente');
select is(pg_temp.lista(9, 'P09.F1.I04', '{}', '{"periodo":"mes_anterior"}'), 'nada', 'mas não no mês encerrado');
select is(pg_temp.lista(10, 'P10.F1.I02', '{"empresa":"outra"}'), 'nada', 'filtro que o caso não carrega: nada, nunca tudo');
select is((select count(*) from acesso.registro_acesso where alvo_pessoa_id is not null), 1::bigint, 'ver o nome fica registrado');
select throws_ok($$ select * from api.casos(10, 'P10.F1.I02', '{}', null, 0) $$, '22023', null, 'limite fora da faixa');
select teste.sair();

select is(pg_temp.receber(jsonb_build_array(pg_temp.falta('{"removido":true}'))), 'ok', 'o DP retira o caso');
select teste.entrar('master');
select is(pg_temp.lista(10, 'P10.F1.I02'), '-/-/sem-pessoa', 'e ele some da lista');
select teste.sair();

-- Sentinela por pessoa: sem a chave jurídica o nome não aparece nem para o dono.
select is(pg_temp.receber(jsonb_build_array(pg_temp.falta('{"codigo":"P11.E.01","chave":"s-1"}')), 'sentinela'), 'ok', 'caso do Sentinela entra');
select teste.entrar('master');
select is(pg_temp.lista(11, 'P11.E.01'), 'nada', 'chave desligada: não aparece');
select teste.sair();
select teste.entrar('leitor_sem');
select throws_ok($$ select * from api.casos(10, 'P10.F1.I02') $$, '42501', null, 'sem o painel: nada');
select teste.sair();
select * from finish();
rollback;
