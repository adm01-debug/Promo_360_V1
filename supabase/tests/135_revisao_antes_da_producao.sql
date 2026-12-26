-- Achados da revisão independente antes de aplicar em produção: cada um vira teste.
begin;
set local search_path = extensions, pg_catalog;
select plan(17);
select teste.criar_personagens();
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('dp', '1', 'indicadores-360.v1', current_date), ('fatorx', '1', 'indicadores-360.v1', current_date) on conflict do nothing;
create function pg_temp.receber(p_fonte text, p_blocos jsonb) returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint; v text; v_g text := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"');
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200,
    (jsonb_build_object('contrato_versao', '1.7', 'fonte', p_fonte, 'gerado_em', v_g, 'sinal_de_vida', v_g, 'itens', '[]'::jsonb) || p_blocos)::text, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http) values (p_fonte, v_pedido, clock_timestamp(), 200) returning id into v_id;
  v := ingestao.processar_carga(v_id);
  return v || coalesce(' ' || (select string_agg(r.motivo || coalesce(':' || r.campo, ''), ',' order by r.id) from ingestao.rejeitado r where r.execucao_id = v_id), '');
end $$;
create function pg_temp.prev(p jsonb) returns jsonb language sql as $$
  select jsonb_build_object('previsoes', jsonb_build_array(jsonb_build_object('codigo', 'PRV-01', 'horizonte', 'mes', 'data_previsao', current_date, 'alvo_fim', current_date + 10, 'valor', 1,
    'unidade', 'BRL', 'faixa_min', 0, 'faixa_max', 2, 'selo', 'estimativa-simples', 'metodo', 'm') || p)) $$;

-- 1. Código enorme no livro (estourava o índice e abortava a coleta de todos).
select is(pg_temp.receber('fatorx', pg_temp.prev(jsonb_build_object('codigo', (select string_agg(md5(i::text), '') from generate_series(1, 300) i)))), 'ok esquema_invalido:previsoes', 'código gigante é recusado sozinho');
-- 4. Datas impossíveis ficariam para sempre como as mais novas.
select is(pg_temp.receber('fatorx', pg_temp.prev('{"data_previsao":"infinity","alvo_fim":"infinity"}')), 'ok esquema_invalido:previsoes', 'data infinita');
select is(pg_temp.receber('fatorx', pg_temp.prev('{"data_previsao":"2207-01-01","alvo_fim":"2207-02-01"}')), 'ok esquema_invalido:previsoes', 'ano digitado errado');
select is(pg_temp.receber('fatorx', pg_temp.prev('{"alvo_fim":"infinity"}')), 'ok esquema_invalido:previsoes', 'alvo sem fim');
select is(pg_temp.receber('fatorx', '{"acertos":[{"codigo":"PRV-01","horizonte":"mes","medido_em":"2207-01-01","degrau":"m3","medicoes":3}]}'), 'ok esquema_invalido:acertos', 'acerto medido no futuro');
select is(pg_temp.receber('fatorx', pg_temp.prev('{}')), 'ok', 'a previsão certa segue entrando');

-- 2. Registro recusado não muda chefe nem setor pai.
select is(pg_temp.receber('dp', '{"cadastros":{"setores":[{"chave":"s1","nome":"Um"},{"chave":"s2","nome":"Dois"}],"pessoas":[{"chave":"c1","nome":"Um"},{"chave":"c2","nome":"Dois","chefe":"c1"},{"chave":"c9","nome":"Nove"}]}}'), 'ok', 'cadastro inicial');
select is(pg_temp.receber('dp', '{"cadastros":{"pessoas":[{"chave":"c2","nome":"Dois","setor":"nao-existe","chefe":"c9"}]}}'), 'ok chave_nao_casa:cadastros.pessoas.setor', 'registro recusado');
select is((select g.chave_dp from nucleo.pessoa_ref p join nucleo.pessoa_ref g on g.id = p.chefe_pessoa_id where p.chave_dp = 'c2'), 'c1', 'o chefe continua o mesmo');
select is(pg_temp.receber('dp', '{"cadastros":{"pessoas":[{"chave":"c2","nome":"Dois","situacao":"outra"}]}}'), 'ok esquema_invalido:cadastros.pessoas', 'recusado por situação inválida');
select is((select g.chave_dp from nucleo.pessoa_ref p join nucleo.pessoa_ref g on g.id = p.chefe_pessoa_id where p.chave_dp = 'c2'), 'c1', 'e sem chefe na linha recusada, o chefe não é apagado');

-- 3. O tipo do caso não leva dado pessoal.
update medida.indicador set fonte = 'dp' where codigo = 'P10.F1.I02';
select is((select count(*) from unnest(array['123.456.789-09', '(64) 99999-1234', 'Maria Souza - CID F32', 'cid-f32', 'a@b.com']) t(tipo)
           where pg_temp.receber('dp', jsonb_build_object('casos', jsonb_build_array(jsonb_build_object('codigo', 'P10.F1.I02', 'chave', 'k1', 'quando', current_date::text, 'tipo', t.tipo)))) = 'ok esquema_invalido:casos'), 5::bigint,
          'CPF, telefone, nome, código de doença e e-mail são recusados');
select is(pg_temp.receber('dp', jsonb_build_object('casos', jsonb_build_array(jsonb_build_object('codigo', 'P10.F1.I02', 'chave', 'nome@empresa', 'quando', current_date::text)))), 'ok esquema_invalido:casos', 'nem na chave do caso');

-- Proteção geral: um erro que ninguém previu fica na própria leitura.
create function pg_temp.quebra() returns trigger language plpgsql as $$ begin raise exception 'falha de propósito com dado %', new.chave; end $$;
create trigger quebra before insert on medida.caso for each row execute function pg_temp.quebra();
select is(pg_temp.receber('dp', jsonb_build_object('casos', jsonb_build_array(jsonb_build_object('codigo', 'P10.F1.I02', 'chave', 'k2', 'quando', current_date::text)),
  'cadastros', '{"pessoas":[{"chave":"c7","nome":"Sete"}]}'::jsonb)), 'contrato_invalido esquema_invalido:falha_interna', 'erro inesperado vira leitura recusada, sem abortar');
select is((select count(*) from nucleo.pessoa_ref where chave_dp = 'c7'), 0::bigint, 'e nada dessa leitura fica pela metade');
select is((select erro from ingestao.execucao_coleta order by id desc limit 1), 'falha ao processar (P0001)', 'o registro guarda só o código do erro');
drop trigger quebra on medida.caso;
select is(pg_temp.receber('fatorx', pg_temp.prev('{"horizonte":"30d"}')), 'ok', 'a leitura seguinte, de outro sistema, entra normalmente');
select * from finish();
rollback;
