-- Etapa 070: ingestao.processar_carga separa aceitos de recusados e fecha a coleta.
begin;
set local search_path = extensions, pg_catalog;

select plan(16);
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

insert into medida.indicador (codigo, painel, familia, nome, unidade) values
  ('P07.F1.I01', 7, 'F1', 'indicador de teste', 'ordens'), ('P07.E.01', 7, 'E', 'entrada de teste', null)
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('simulador', '1', 'indicadores-360.v1', current_date);

create function pg_temp.instante(p_ha interval) returns text language sql as $$
  select to_char(now() - p_ha, 'YYYY-MM-DD"T"HH24:MI:SSOF":00"');
$$;
create function pg_temp.item(p_troca jsonb default '{}') returns jsonb language sql as $$
  select '{"codigo": "P07.F1.I01",
           "recorte": {"empresa": null, "setor": "setor-de-teste", "pessoa": null, "cliente": null, "ramo": null, "produto": null},
           "periodo": {"tipo": "dia", "inicio": "2026-12-01", "fim": "2026-12-01"},
           "valor": 1, "unidade": "ordens"}'::jsonb || p_troca;
$$;
-- Resposta 200 já recolhida, com o corpo dado: devolve o desfecho de processar_carga.
create function pg_temp.processar(p_rotulo text, p_corpo text) returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint;
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200, p_corpo, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http, erro)
  values ('simulador', v_pedido, clock_timestamp(), 200, p_rotulo) returning id into v_id;
  return ingestao.processar_carga(v_id);
end $$;
create function pg_temp.carga(p_itens jsonb, p_troca jsonb default '{}') returns text language sql as $$
  select (jsonb_build_object('contrato_versao', '1', 'fonte', 'simulador', 'gerado_em', pg_temp.instante('5 seconds'),
                             'sinal_de_vida', pg_temp.instante('6 seconds'), 'itens', p_itens) || p_troca)::text;
$$;
create function pg_temp.contagem(p_rotulo text) returns text language sql as $$
  select resultado || ' ' || itens_aceitos || '+' || itens_rejeitados
  from ingestao.execucao_coleta where erro = p_rotulo or (erro like 'leitura recusada%' and id = (select max(id) from ingestao.execucao_coleta));
$$;

-- Carga mista: dois bons, um código desconhecido, um com cpf.
select is(pg_temp.processar('mista', pg_temp.carga(jsonb_build_array(
            pg_temp.item(), pg_temp.item('{"codigo": "P07.E.01", "valor": null}'),
            pg_temp.item('{"codigo": "P99.F1.I01"}'), pg_temp.item('{"cpf": "00000000000"}')))),
          'ok', 'carga mista: a coleta fecha ok');
select is((select itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where erro = 'mista'), '2+2',
          'carga mista: 2 aceitos e 2 recusados');
select is((select count(*) from ingestao.item_aceito), 2::bigint, 'os dois aceitos estão na fila do motor');
select is((select valor from ingestao.item_aceito where codigo = 'P07.E.01'), null, 'valor nulo entra nulo: não vira zero');
select is((select string_agg(motivo || ':' || codigo, ', ' order by indice) from ingestao.rejeitado),
          'codigo_desconhecido:P99.F1.I01, dado_proibido:P07.F1.I01', 'cada recusado com o motivo e o código, sem a carga');
select isnt((select gerado_em from ingestao.execucao_coleta where erro = 'mista'), null, 'a coleta guarda o gerado_em da carga');
select is((select count(*) from net._http_response), 0::bigint, 'o corpo da resposta sai do banco depois de processado');

-- Carga vazia com sinal de vida: válida.
select is(pg_temp.processar('vazia', pg_temp.carga('[]')), 'ok', 'carga vazia com sinal de vida: coleta ok');
select is((select itens_aceitos || '+' || itens_rejeitados || ' ' || (sinal_de_vida is not null)::text
           from ingestao.execucao_coleta where erro = 'vazia'), '0+0 true', 'carga vazia: 0 itens e o sinal de vida gravado');

-- Versão que a fonte não tem vigente: nada é aceito.
select is(pg_temp.processar('versao', pg_temp.carga(jsonb_build_array(pg_temp.item()), '{"contrato_versao": "9"}')),
          'contrato_invalido', 'versão desconhecida: contrato_invalido');
select is((select itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where contrato_versao = '9'), '0+1',
          'versão desconhecida: 0 aceitos; o item da carga conta como recusado');

select is(pg_temp.processar('nao-json', '<html>fora do ar</html>'), 'contrato_invalido', 'resposta que não é JSON: contrato_invalido');
select is(pg_temp.processar('outra-fonte', pg_temp.carga(jsonb_build_array(pg_temp.item()), '{"fonte": "fast"}')),
          'contrato_invalido', 'carga que diz ser de outra fonte: contrato_invalido');
select is(pg_temp.processar('sem-gerado', (pg_temp.carga(jsonb_build_array(pg_temp.item()))::jsonb - 'gerado_em')::text),
          'contrato_invalido', 'carga sem gerado_em: contrato_invalido');
select is((select count(*) from ingestao.item_aceito), 2::bigint, 'nenhuma leitura recusada deixou item na fila');

select teste.criar_personagens();
select teste.entrar('master');
select throws_ok($$select ingestao.processar_carga(1)$$, '42501', null, 'sessão de usuário não processa carga');
select teste.sair();

select * from finish();
rollback;
