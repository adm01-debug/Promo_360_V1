-- Etapa 083: sai o que passou do prazo; fica o que ainda serve.
begin;
set local search_path = extensions, pg_catalog;

select plan(16);

-- O padrão é guardar tudo (100 anos). Aqui o prazo curto é recolocado, só nesta transação, para provar a rotina.
update config.politica_retencao p set manter_dias = v.dias
  from (values ('ingestao.item_aceito', 2), ('ingestao.execucao_coleta', 14), ('ingestao.rejeitado', 30),
               ('ingestao.evento_recebido_corpo', 30), ('ingestao.evento_recebido', 90), ('ingestao.ultimo_aplicado', 35),
               ('ingestao.coleta_diaria', 400), ('ingestao.uso_diario', 400), ('medida.rodada', 30)) as v(objeto, dias)
 where p.objeto = v.objeto;
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

select is((select schedule from cron.job where jobname = 'limpeza-ingestao'), '40 6 * * *', 'limpeza-ingestao roda uma vez por dia');

insert into medida.indicador (codigo, painel, familia, nome) values ('P07.F1.I01', 7, 'F1', 'indicador de teste')
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
update ingestao.fonte set tipos_aceitos = array['gravacao.concluida'] where codigo = 'fast';

-- Fila: um aplicado há 3 dias (sai), um aplicado há 1 dia (fica), um nunca aplicado e bem velho (fica).
insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, gerado_em, recebido_em, aplicado_em) values
  ('fast', 'P07.F1.I01', '{}', '{"tipo": "agora"}', 1, 'ordens', now() - interval '3 days', now() - interval '3 days', now() - interval '3 days'),
  ('fast', 'P07.F1.I01', '{}', '{"tipo": "agora"}', 2, 'ordens', now() - interval '1 day', now() - interval '1 day', now() - interval '1 day'),
  ('fast', 'P07.F1.I01', '{}', '{"tipo": "agora"}', 3, 'ordens', now() - interval '40 days', now() - interval '40 days', null);
-- Coletas: três de 20 dias atrás (saem, viram resumo), uma de ontem (fica).
insert into ingestao.execucao_coleta (fonte, disparada_em, respondida_em, gerado_em, resultado, itens_aceitos, itens_rejeitados, duracao_ms) values
  ('fast', now() - interval '20 days', now() - interval '20 days' + interval '2 seconds', now() - interval '20 days', 'ok', 4, 1, 200),
  ('fast', now() - interval '20 days', now() - interval '20 days' + interval '4 seconds', now() - interval '20 days', 'ok', 6, 0, 400),
  ('fast', now() - interval '20 days', now() - interval '20 days', null, 'erro_http', null, null, 300),
  ('fast', now() - interval '1 day', now() - interval '1 day', now() - interval '1 day', 'ok', 1, 0, 100);
-- Recusados: 40 dias (sai) e 5 dias (fica).
insert into ingestao.rejeitado (fonte, execucao_id, motivo, recebido_em) values
  ('fast', 1, 'codigo_desconhecido', now() - interval '40 days'), ('fast', 2, 'codigo_desconhecido', now() - interval '5 days');
-- Avisos: processado há 40 dias (perde o corpo, fica a linha), não processado há 40 dias (fica inteiro), processado há 100 dias (sai).
insert into ingestao.evento_recebido (evento_id, fonte, tipo, versao, ocorrido_em, recebido_em, processado_em, resultado, corpo) values
  ('00000000-0000-4000-8000-000000000b01', 'fast', 'gravacao.concluida', '1', now() - interval '40 days', now() - interval '40 days', now() - interval '40 days', 'processado', '{"dados": {"pecas": 1}}'),
  ('00000000-0000-4000-8000-000000000b02', 'fast', 'gravacao.concluida', '1', now() - interval '40 days', now() - interval '40 days', null, 'recebido', '{"dados": {"pecas": 2}}'),
  ('00000000-0000-4000-8000-000000000b03', 'fast', 'gravacao.concluida', '1', now() - interval '100 days', now() - interval '100 days', now() - interval '100 days', 'processado', null);
-- Respostas do pg_net: uma de 3 dias (sai) e uma de agora (fica).
insert into net._http_response (id, status_code, content, timed_out, created) values
  (nextval('net.http_request_queue_id_seq'), 200, '{}', false, now() - interval '3 days'),
  (nextval('net.http_request_queue_id_seq'), 200, '{}', false, now());

create temp table limpeza on commit drop as select ingestao.limpar() as saida;

select is((select saida ->> 'ingestao.item_aceito' from limpeza), '1', 'fila: sai só o item aplicado além do prazo');
select is((select string_agg(valor::text, ',' order by valor) from ingestao.item_aceito), '2,3', 'item aplicado recente e item nunca aplicado ficam');
select is((select saida ->> 'ingestao.execucao_coleta' from limpeza), '3', 'coletas além do prazo saem');
select is((select coletas || ' · ' || coletas_ok || ' · ' || itens_aceitos || ' · ' || itens_rejeitados || ' · ' || duracao_mediana_ms || ' · ' || idade_mediana_s || ' · ' || idade_pior_s
           from ingestao.coleta_diaria where fonte = 'fast'),
          '3 · 2 · 10 · 1 · 300 · 3.0 · 4.0', 'antes de sair, as coletas viram resumo por dia e fonte');
select is((select count(*) from ingestao.execucao_coleta), 1::bigint, 'a coleta de ontem fica');
select is((select saida ->> 'ingestao.rejeitado' from limpeza), '1', 'recusado além do prazo sai');
select is((select saida ->> 'ingestao.evento_recebido_corpo' from limpeza) || ' · ' || (select saida ->> 'ingestao.evento_recebido' from limpeza),
          '1 · 1', 'aviso processado: o corpo sai aos 30 dias e a linha aos 90');
select is((select (corpo is null)::text from ingestao.evento_recebido where evento_id = '00000000-0000-4000-8000-000000000b01'), 'true',
          'o aviso processado ficou sem corpo');
select is((select (corpo is not null)::text from ingestao.evento_recebido where evento_id = '00000000-0000-4000-8000-000000000b02'), 'true',
          'aviso ainda não processado fica inteiro, mesmo velho');
select is(ingestao.registrar_evento('00000000-0000-4000-8000-000000000b01', 'fast', 'gravacao.concluida', '1', now(), null, '{}'), 'repetido',
          'evento_id antigo continua barrando repetição depois da limpeza');
select is((select saida ->> 'net._http_response' from limpeza), '1', 'resposta antiga do pg_net sai');
select is((select linhas_removidas from ingestao.uso_diario where dia = ingestao.dia_sp(now())), (select saida from limpeza),
          'o resultado da limpeza fica gravado em ingestao.uso_diario');

-- Os prazos vêm de config.politica_retencao: mudou lá, muda o que sai.
select set_config('p360.motivo', 'teste do prazo', true);
update config.politica_retencao set manter_dias = 1 where objeto = 'ingestao.rejeitado';
select is((ingestao.limpar() ->> 'ingestao.rejeitado'), '1', 'prazo reduzido na configuração: o recusado de 5 dias sai');
delete from config.politica_retencao where objeto = 'ingestao.item_aceito';
select throws_ok($$select ingestao.limpar()$$, 'P0001', null, 'sem prazo cadastrado a limpeza falha: nada é apagado por palpite');

select teste.criar_personagens();
select teste.entrar('master');
select throws_ok($$select ingestao.limpar()$$, '42501', null, 'sessão de usuário não roda a limpeza');
select teste.sair();

select * from finish();
rollback;
