-- Etapa 214 (Q62, Q88): o canal anônimo chega só como contagem, e nada que leve a quem avisou entra.
begin;
set local search_path = extensions, pg_catalog;
select plan(14);
select teste.criar_personagens();
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('dp', '1', 'indicadores-360.v1', current_date), ('zapp', '1', 'indicadores-360.v1', current_date) on conflict do nothing;
update medida.indicador set fonte = 'dp', unidade = 'avisos' where codigo = 'P10.F3.I08';
create function pg_temp.receber(p_avisos jsonb, p_fonte text default 'dp', p_itens jsonb default '[]', p_casos jsonb default null) returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint; v text; v_g text := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"');
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200,
    (jsonb_build_object('contrato_versao', '1.7', 'fonte', p_fonte, 'gerado_em', v_g, 'sinal_de_vida', v_g, 'itens', p_itens)
     || jsonb_strip_nulls(jsonb_build_object('avisos_anonimos', p_avisos, 'casos', p_casos)))::text, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http) values (p_fonte, v_pedido, clock_timestamp(), 200) returning id into v_id;
  v := ingestao.processar_carga(v_id);
  return v || coalesce(' ' || (select string_agg(r.motivo || coalesce(':' || r.campo, ''), ',' order by r.id) from ingestao.rejeitado r where r.execucao_id = v_id), '');
end $$;
create function pg_temp.item(p_recorte jsonb) returns jsonb language sql as $$
  select jsonb_build_array(jsonb_build_object('codigo', 'P10.F3.I08', 'periodo', jsonb_build_object('tipo', 'mes', 'inicio', current_date, 'fim', current_date),
    'recorte', '{"empresa":null,"setor":null,"pessoa":null,"cliente":null,"ramo":null,"produto":null}'::jsonb || p_recorte, 'valor', 3, 'unidade', 'avisos')) $$;
create function pg_temp.ve(p_painel integer) returns text language sql as $$
  select coalesce(string_agg(desfecho || '=' || quantidade, ',' order by mes desc, desfecho), 'nada') from api.canal_anonimo(p_painel) $$;
grant execute on function pg_temp.ve(integer) to authenticated;
create temp table m as select to_char(clock_timestamp() at time zone 'America/Sao_Paulo', 'YYYY-MM') as mes;

select is(pg_temp.receber(jsonb_build_array(jsonb_build_object('mes', mes, 'desfecho', 'procedente', 'quantidade', 2), jsonb_build_object('mes', mes, 'desfecho', 'em_apuracao', 'quantidade', 1))), 'ok', 'a contagem entra') from m;
select is(pg_temp.receber(jsonb_build_array(jsonb_build_object('mes', mes, 'desfecho', 'procedente', 'quantidade', 4))), 'ok', 'o mês é retrato: atualiza') from m;
select is(pg_temp.receber(jsonb_build_array(jsonb_build_object('mes', mes, 'desfecho', 'procedente', 'quantidade', 1, 'texto', 'x'))), 'ok dado_proibido:avisos_anonimos', 'texto do aviso não entra') from m;
select is(pg_temp.receber(jsonb_build_array(jsonb_build_object('mes', mes, 'desfecho', 'procedente', 'quantidade', 1, 'setor', 'x'))), 'ok dado_proibido:avisos_anonimos', 'nem o setor') from m;
select is(pg_temp.receber(jsonb_build_array(jsonb_build_object('mes', '2027-13', 'desfecho', 'procedente', 'quantidade', 1))), 'ok esquema_invalido:avisos_anonimos', 'mês inválido');
select is(pg_temp.receber(jsonb_build_array(jsonb_build_object('mes', mes, 'desfecho', 'fofoca', 'quantidade', 1))), 'ok esquema_invalido:avisos_anonimos', 'desfecho fora da lista') from m;
select is(pg_temp.receber(jsonb_build_array(jsonb_build_object('mes', mes, 'desfecho', 'procedente', 'quantidade', 9)), 'zapp'), 'ok dado_proibido:avisos_anonimos', 'só o DP') from m;
select is(pg_temp.receber(null, 'dp', pg_temp.item('{}')), 'ok', 'o número total do canal entra como os outros');
select is(pg_temp.receber(null, 'dp', pg_temp.item('{"pessoa":"dp-ficticio-leitor_com"}')), 'ok dado_proibido', 'por pessoa é recusado');
select is(pg_temp.receber(null, 'dp', '[]', jsonb_build_array(jsonb_build_object('codigo', 'P10.F3.I08', 'chave', 'a1', 'quando', current_date::text))), 'ok dado_proibido:casos', 'aviso um por um também');
select teste.entrar('master');
select is(pg_temp.ve(10), 'em_apuracao=1,procedente=4', 'o dono vê mês e desfecho');
select teste.sair();
select teste.entrar('leitor_sem');
select throws_ok($$ select * from api.canal_anonimo(10) $$, '42501', null, 'sem o painel: nada');
select teste.sair();
select teste.entrar('aal1');
select throws_ok($$ select * from api.canal_anonimo(10) $$, '42501', null, 'sem as duas etapas: nada');
select teste.sair();
select teste.entrar('master');
select throws_ok($$ select * from api.canal_anonimo(1) $$, '42501', null, 'o canal só existe nos painéis 10, 11 e 12');
select teste.sair();
select * from finish();
rollback;
