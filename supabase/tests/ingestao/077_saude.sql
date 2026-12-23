-- Etapa 077: viva × com movimento × muda × com erro × aguardando implantação.
begin;
set local search_path = extensions, pg_catalog;

select plan(13);
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

insert into medida.indicador (codigo, painel, familia, nome) values ('P07.F1.I01', 7, 'F1', 'indicador de teste')
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio) values
  ('simulador', 'Viva sem movimento', 'teste', 'http://127.0.0.1:9/a', true, now() - interval '2 hours', 'em_implantacao'),
  ('simulador2', 'Viva com movimento', 'teste', 'http://127.0.0.1:9/b', true, now() - interval '2 hours', 'em_uso'),
  ('simulador3', 'Muda', 'teste', 'http://127.0.0.1:9/c', true, now() - interval '2 hours', 'em_uso'),
  ('simulador4', 'Com erro', 'teste', 'http://127.0.0.1:9/d', true, now() - interval '2 hours', 'em_implantacao'),
  ('simulador5', 'Recém-ligada', 'teste', 'http://127.0.0.1:9/e', true, now() - interval '1 minute', 'em_implantacao');

-- simulador: carga vazia com sinal de vida há 1 minuto.
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, gerado_em, sinal_de_vida, itens_aceitos, itens_rejeitados)
values ('simulador', 'ok', now() - interval '1 minute', now() - interval '61 seconds', now() - interval '1 minute', 0, 0);
-- simulador2: sinal de vida e um item novo.
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, gerado_em, sinal_de_vida, itens_aceitos, itens_rejeitados)
values ('simulador2', 'ok', now() - interval '1 minute', now() - interval '63 seconds', now() - interval '1 minute', 1, 0);
insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, gerado_em)
values ('simulador2', 'P07.F1.I01', '{}', '{"tipo": "agora"}', 1, 'ordens', now() - interval '63 seconds');
-- simulador3: último sinal de vida há 16 minutos, sem falha registrada.
insert into ingestao.execucao_coleta (fonte, resultado, disparada_em, respondida_em, gerado_em, sinal_de_vida, itens_aceitos, itens_rejeitados)
values ('simulador3', 'ok', now() - interval '16 minutes', now() - interval '16 minutes', now() - interval '16 minutes', now() - interval '16 minutes', 0, 0);
-- simulador4: uma coleta ok e depois duas falhas seguidas.
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, gerado_em, sinal_de_vida, itens_aceitos, itens_rejeitados)
values ('simulador4', 'ok', now() - interval '3 minutes', now() - interval '3 minutes', now() - interval '3 minutes', 0, 0);
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, status_http, erro) values
  ('simulador4', 'erro_http', now() - interval '2 minutes', 500, 'HTTP 500'),
  ('simulador4', 'tempo_esgotado', now() - interval '1 minute', null, 'tempo limite de 10000 ms esgotado');

select is(ingestao.atualizar_saude('simulador'), 'viva_sem_movimento', 'sinal de vida com carga vazia: viva_sem_movimento');
select is(ingestao.atualizar_saude('simulador2'), 'viva_com_movimento', 'sinal de vida e item novo: viva_com_movimento');
select is(ingestao.atualizar_saude('simulador3'), 'muda', 'sem sinal de vida há 16 minutos: muda');
select is(ingestao.atualizar_saude('simulador4'), 'com_erro', 'duas falhas seguidas: com_erro');
select is(ingestao.atualizar_saude('simulador5'), 'viva_sem_movimento', 'ligada há 1 minuto e ainda sem resposta: não é muda');
select is(ingestao.atualizar_saude('fast'), 'aguardando_implantacao', 'fonte desligada: aguardando_implantacao');
select is((select falhas_seguidas from ingestao.saude_fonte where fonte = 'simulador4'), 2, 'as falhas seguidas ficam contadas');
select is((select idade_mediana_dia_s from ingestao.saude_fonte where fonte = 'simulador2'), 3.0::numeric, 'idade do dado de hoje: mediana em segundos');
select is((select count(*) from ingestao.saude_fonte where estado = 'viva_com_movimento' and ultimo_movimento is null), 0::bigint,
          'nenhum estado verde sem movimento registrado');

-- Uma falha só não derruba a fonte; fonte desligada com falhas continua cinza.
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, status_http, erro) values ('simulador', 'erro_http', now(), 500, 'HTTP 500');
select is(ingestao.atualizar_saude('simulador'), 'viva_sem_movimento', 'uma falha isolada não vira com_erro');
update ingestao.fonte set ativa = false where codigo = 'simulador4';
select is(ingestao.atualizar_saude('simulador4'), 'aguardando_implantacao', 'fonte desligada com falhas fica cinza, não com_erro');

-- Quem lê: só quem tem o painel 13 (Sistemas), com as duas etapas.
select teste.criar_personagens();
select teste.entrar('leitor_sem');
select is((select count(*) from ingestao.saude_fonte), 0::bigint, 'usuário sem o painel 13 lê 0 linhas');
select teste.sair();
select teste.entrar('master');
select cmp_ok((select count(*) from ingestao.saude_fonte), '>=', 23::bigint, 'master lê a saúde de todas as fontes');
select teste.sair();

select * from finish();
rollback;
