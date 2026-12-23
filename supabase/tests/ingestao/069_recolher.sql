-- Etapa 069: ingestao.recolher_respostas fecha cada coleta pendente com o desfecho certo.
-- As respostas do pg_net são simuladas na própria tabela do pg_net, dentro da transação.
begin;
set local search_path = extensions, pg_catalog;

select plan(13);
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio, tempo_limite_ms)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao', 1000);

-- Uma coleta pendente e, se houver status ou erro, a resposta do pg_net para ela.
create function pg_temp.coleta(p_rotulo text, p_status integer, p_corpo text, p_estourou boolean, p_erro text, p_ha interval default '1 second')
returns void language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq');
begin
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, disparada_em, contrato_versao)
  values ('simulador', v_pedido, clock_timestamp() - p_ha, p_rotulo);
  if p_status is not null or p_estourou or p_erro is not null then
    insert into net._http_response (id, status_code, content, timed_out, error_msg)
    values (v_pedido, p_status, p_corpo, p_estourou, p_erro);
  end if;
end $$;
create function pg_temp.desfecho(p_rotulo text) returns text language sql as $$
  select resultado || coalesce(' ' || status_http, '') from ingestao.execucao_coleta where contrato_versao = p_rotulo;
$$;

select pg_temp.coleta('boa', 200, '{"contrato_versao": "1"}', false, null);
select pg_temp.coleta('erro500', 500, repeat('corpo do erro que nao pode ser guardado ', 20), false, null);
select pg_temp.coleta('estouro', null, null, true, 'Timeout of 1000 ms reached');
select pg_temp.coleta('silencio', null, null, false, 'Server returned nothing (no headers, no data)');
select pg_temp.coleta('perdida', null, null, false, null, '3 seconds');
select pg_temp.coleta('recente', null, null, false, null, '500 milliseconds');
select pg_temp.coleta('recusada', 401, '{"erro": "chave_invalida"}', false, null);

select is(ingestao.recolher_respostas(), 5, 'cinco coletas fechadas com erro; a boa e a recente seguem pendentes');

select is(pg_temp.desfecho('boa'), 'pendente 200', '200: segue pendente, já respondida, à espera da validação');
select is(pg_temp.desfecho('erro500'), 'erro_http 500', '500: erro_http');
select is(pg_temp.desfecho('estouro'), 'tempo_esgotado', 'estouro do tempo limite: tempo_esgotado');
select is(pg_temp.desfecho('silencio'), 'sem_resposta', 'conexão derrubada sem resposta: sem_resposta');
select is(pg_temp.desfecho('perdida'), 'sem_resposta', 'sem linha do pg_net depois de 2 × o tempo limite: sem_resposta');
select is(pg_temp.desfecho('recente'), 'pendente', 'sem linha do pg_net e ainda dentro do prazo: continua pendente');
select is(pg_temp.desfecho('recusada'), 'erro_http 401', '401: erro_http');
select isnt((select credencial_recusada_em from ingestao.fonte where codigo = 'simulador'), null,
            '401 marca a fonte para o alerta de credencial');

select is(
  (select count(*) from ingestao.execucao_coleta e join ingestao.fonte f on f.codigo = e.fonte
   where e.resultado = 'pendente' and e.respondida_em is null
     and e.disparada_em < clock_timestamp() - make_interval(secs => 2 * f.tempo_limite_ms / 1000.0)),
  0::bigint, 'nenhuma coleta fica pendente além de 2 × o tempo limite');
select is((select count(*) from ingestao.item_aceito), 0::bigint, 'resposta com erro não cria item aceito');
select is(
  (select string_agg(erro, ' | ' order by id) from ingestao.execucao_coleta where erro is not null),
  'HTTP 500 | tempo limite de 1000 ms esgotado | Server returned nothing (no headers, no data) | sem resposta do pg_net em 2 × o tempo limite | HTTP 401',
  'a coluna erro é curta e não traz o corpo da resposta');
select is((select max(char_length(erro)) <= 200 from ingestao.execucao_coleta), true, 'erro com no máximo 200 caracteres');

select * from finish();
rollback;
