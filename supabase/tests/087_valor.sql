-- Etapa 087: medida.valor_atual e medida.gravar_lote.
begin;
set local search_path = extensions, pg_catalog;
select plan(14);
select teste.criar_personagens();
-- A rotina saude-fontes do banco descartável pode ter deixado itens na fila: saem do caminho deste teste.
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '40 days', 'em_implantacao');

create function pg_temp.item(p_codigo text, p_valor numeric, p_gerado timestamptz, p_recorte jsonb default '{}', p_tipo text default 'agora')
returns void language sql as $$
  insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, n_amostra, gerado_em)
  values ('simulador', p_codigo, p_recorte,
          jsonb_build_object('tipo', p_tipo, 'inicio', to_char(now(), 'YYYY-MM-DD'), 'fim', to_char(now(), 'YYYY-MM-DD')),
          p_valor, 'ordens', 12, p_gerado);
$$;

select pg_temp.item('P07.F1.I01', 4, now() - interval '20 seconds');
select pg_temp.item('P07.E.01', 7, now() - interval '20 seconds');
select pg_temp.item('P07.F1.I02', null, now() - interval '20 seconds');
select is(medida.gravar_lote(), 3, 'lote de 3 itens grava 3 valores');
select is((select count(*)::integer from medida.valor_atual where fonte = 'simulador' and gerado_em is not null), 3, 'os 3 com fonte e hora');
select is((select count(*)::integer from ingestao.item_aceito where aplicado_em is null), 0, 'os itens saem da fila (aplicado_em)');
select is((select estado from medida.valor_atual where indicador = 'P07.F1.I02'), 'sem_dado', 'item com valor nulo fica sem_dado');
select is((select count(*)::integer from medida.valor_atual where valor = 0 and estado = 'sem_dado'), 0, 'nenhum zero marcado como sem dado');

select pg_temp.item('P07.F1.I01', 99, now() - interval '5 minutes');
select is(medida.gravar_lote(), 0, 'leitura mais velha que a já gravada não entra');
select is((select valor from medida.valor_atual where indicador = 'P07.F1.I01'), 4::numeric, 'e o valor vigente continua o mais novo');
select pg_temp.item('P07.F1.I01', 5, now());
select medida.gravar_lote();
select is((select valor::text || '/' || count(*) over () from medida.valor_atual where indicador = 'P07.F1.I01'), '5/1', 'leitura nova atualiza a mesma linha');

select pg_temp.item('P07.F1.I01', 1, now(), '{"setor": "setor-que-nao-existe"}');
select medida.gravar_lote();
select is((select recusa_motor from ingestao.item_aceito where recorte ->> 'setor' = 'setor-que-nao-existe'), 'chave_nao_casa',
          'item com setor fora do núcleo sai da fila marcado, sem virar valor');

select throws_ok($$ insert into medida.valor_atual (indicador, recorte_id, painel, nivel, periodo_tipo, periodo_inicio, periodo_fim, valor, gerado_em, estado)
                    select 'P07.F1.I03', id, 7, 'empresa', 'agora', current_date, current_date, 1, now(), 'com_dado' from medida.recorte limit 1 $$,
                 '23502', null, 'inserção sem fonte falha');
select throws_ok($$ select medida.gravar_valor('P07.F1.I03', (select min(id) from medida.recorte), 'agora', current_date, current_date, 1, null, null, 'simulador', null) $$,
                 '23502', null, 'valor sem hora (gerado_em) falha');

select teste.entrar('leitor_sem');
select is((select count(*)::integer from medida.valor_atual), 0, 'usuário sem o painel não lê o valor');
select throws_ok($$ select medida.gravar_lote() $$, '42501', null, 'sessão de usuário não executa o motor');
select teste.sair();
select teste.entrar('leitor_com');
select is((select count(*)::integer from medida.valor_atual), 3, 'usuário com o painel 7 lê os 3 valores');
select teste.sair();

select * from finish();
rollback;
