-- Etapa 139 (Q68, Q57): o endereço da fila e do quadro de tarefas vem do dono e só aceita https.
begin;
set local search_path = extensions, pg_catalog;
select plan(9);
select teste.criar_personagens();
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('zapp', '1', 'indicadores-360.v1', current_date) on conflict do nothing;
create function pg_temp.receber(p_enderecos jsonb, p_atraso interval default '0') returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint; v text; v_g text := to_char((clock_timestamp() - p_atraso) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"');
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200,
    jsonb_build_object('contrato_versao', '1.6', 'fonte', 'zapp', 'gerado_em', v_g, 'sinal_de_vida', v_g, 'itens', '[]'::jsonb, 'enderecos', p_enderecos)::text, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http) values ('zapp', v_pedido, clock_timestamp(), 200) returning id into v_id;
  v := ingestao.processar_carga(v_id);
  return v || coalesce(' ' || (select string_agg(r.motivo || ':' || r.campo, ',') from ingestao.rejeitado r where r.execucao_id = v_id), '');
end $$;
create function pg_temp.ve() returns text language sql as $$
  select coalesce(string_agg(fonte || ' ' || coalesce(url_fila, '-') || ' ' || coalesce(url_tarefas, '-'), ';'), 'nada') from api.enderecos_das_fontes() $$;
grant execute on function pg_temp.ve() to authenticated;

select is(pg_temp.receber('{"fila":"https://zapp.exemplo/fila","tarefas":"https://zapp.exemplo/tarefas"}'), 'ok', 'os endereços entram');
select is(pg_temp.receber('{"fila":"javascript:alert(1)"}'), 'ok esquema_invalido:enderecos', 'só https');
select is(pg_temp.receber('{"painel":"https://zapp.exemplo/x"}'), 'ok esquema_invalido:enderecos', 'endereço que não existe no contrato');
select is(pg_temp.receber('{"fila":"https://zapp.exemplo/velha"}', interval '1 hour'), 'ok', 'leitura atrasada');
select teste.entrar('master');
select is(pg_temp.ve(), 'zapp https://zapp.exemplo/fila https://zapp.exemplo/tarefas', 'vale o mais novo e o que foi recusado não mexeu');
select teste.sair();
select is(pg_temp.receber('{"tarefas":"https://zapp.exemplo/tarefas"}'), 'ok', 'o dono tirou a fila');
select teste.entrar('leitor_com');
select is(pg_temp.ve(), 'zapp - https://zapp.exemplo/tarefas', 'quem entrou lê o que sobrou');
select teste.sair();
select teste.entrar('aal1');
select is(pg_temp.ve(), 'nada', 'sem as duas etapas: nada');
select teste.sair();
select teste.entrar('inativo');
select is(pg_temp.ve(), 'nada', 'usuário inativo: nada');
select teste.sair();
select * from finish();
rollback;
