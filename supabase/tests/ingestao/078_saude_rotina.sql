-- Etapa 078: a rotina saude-fontes recalcula tudo, grava os números do painel 13 e não cria código.
-- (As três rodadas seguidas de verdade no pg_cron estão em docs/validacao/idade-do-dado.md.)
begin;
set local search_path = extensions, pg_catalog;

select plan(11);
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

select is((select schedule from cron.job where jobname = 'saude-fontes'), '*/5 * * * *', 'saude-fontes roda a cada 5 minutos');
select is((select command from cron.job where jobname = 'saude-fontes'), 'select ingestao.rodar_saude();', 'e chama ingestao.rodar_saude');

insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio) values
  ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/a', true, now() - interval '1 hour', 'em_implantacao');
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, gerado_em, sinal_de_vida, itens_aceitos, itens_rejeitados)
values ('simulador', 'ok', now() - interval '30 seconds', now() - interval '31 seconds', now() - interval '30 seconds', 0, 0);

-- O catálogo já vem carregado (etapa 085): os quatro códigos da saúde saem daqui para provar que,
-- sem o código no catálogo, a rotina roda e não grava item nenhum.
delete from medida.serie_diaria where indicador in ('P13.F1.I05', 'P13.F2.I01', 'P13.F2.I03', 'P13.F2.I04', 'P13.F2.I06', 'P13.F2.I07', 'P13.F2.I08', 'P13.F2.I09', 'P13.F4.I06');
delete from medida.valor_atual where indicador in ('P13.F1.I05', 'P13.F2.I01', 'P13.F2.I03', 'P13.F2.I04', 'P13.F2.I06', 'P13.F2.I07', 'P13.F2.I08', 'P13.F2.I09', 'P13.F4.I06');
-- As regras de alerta que leem estes códigos (F4, etapa 094) soltam o indicador antes: o teste é da rotina de saúde.
update alerta.regra set indicador = null where indicador in ('P13.F1.I05', 'P13.F2.I01', 'P13.F2.I03', 'P13.F2.I04', 'P13.F2.I06', 'P13.F2.I07', 'P13.F4.I06');
delete from medida.indicador where codigo in ('P13.F1.I05', 'P13.F2.I01', 'P13.F2.I03', 'P13.F2.I04', 'P13.F2.I06', 'P13.F2.I07', 'P13.F4.I06');
select is(ingestao.rodar_saude(), (select count(*)::integer from ingestao.fonte), 'rodar_saude passa por todas as fontes');
select is((select count(*) from ingestao.item_aceito where fonte = 'promo360'), 0::bigint, 'sem o código no catálogo, nenhum item é inventado');
select is((select estado from ingestao.saude_fonte where fonte = 'simulador'), 'viva_sem_movimento', 'fonte coletando: viva');

-- A coleta para: duas falhas depois, o estado muda (em até 2 rodadas da rotina).
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, erro) values ('simulador', 'sem_resposta', now(), 'Could not connect to server');
select ingestao.rodar_saude();
select is((select estado from ingestao.saude_fonte where fonte = 'simulador'), 'viva_sem_movimento', '1ª rodada depois da 1ª falha: ainda viva');
insert into ingestao.execucao_coleta (fonte, resultado, respondida_em, erro) values ('simulador', 'sem_resposta', now(), 'Could not connect to server');
select ingestao.rodar_saude();
select is((select estado from ingestao.saude_fonte where fonte = 'simulador'), 'com_erro', '2ª rodada, com a coleta parada: com_erro');

-- Com o catálogo carregado: grava os números do painel 13 como itens da fonte interna.
insert into medida.indicador (codigo, painel, familia, nome) values
  ('P13.F2.I01', 13, 'F2', 'Ligações paradas'), ('P13.F2.I03', 13, 'F2', 'Idade do dado mais antigo não entregue'),
  ('P13.F2.I07', 13, 'F2', 'Rotinas automáticas com falha')
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
select ingestao.rodar_saude();
select is((select string_agg(codigo, ', ' order by codigo) from ingestao.item_aceito where fonte = 'promo360'),
          'P13.F2.I01, P13.F2.I03, P13.F2.I07', 'grava só os códigos que existem no catálogo');
select is((select valor from ingestao.item_aceito where fonte = 'promo360' and codigo = 'P13.F2.I01'), 1::numeric,
          'ligações paradas = 1 (a fonte de teste com erro)');
select is(
  (select count(*) from ingestao.item_aceito i left join medida.indicador m on m.codigo = i.codigo where i.fonte = 'promo360' and m.codigo is null),
  0::bigint, 'códigos gravados × medida.indicador: 0 órfãos');

-- Rotina de coleta parada: fonte ligada há 1 hora cuja rotina nunca rodou.
select is((select rotina_parada from ingestao.saude_fonte where fonte = 'simulador'), true,
          'coleta-<fonte> sem execução em 3 minutos fica marcada como rotina parada');

select * from finish();
rollback;
