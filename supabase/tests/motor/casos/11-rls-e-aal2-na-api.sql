-- Caso 11 · RLS e segunda etapa (aal2) na api: sem as duas etapas nada sai; sem o painel, recusa.
-- Decisão que prova: Q8, Q14 e Q53 (acesso por painel; margem só para quem tem a liberação); espinha 3.1.
begin;
set local search_path = extensions, pg_catalog;
select plan(7);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '3 days', 'em_implantacao');
update medida.indicador set fonte = 'simulador', dado_sensivel = 'margem' where codigo = 'P07.E.01';
select medida.gravar_valor('P07.E.01', medida.obter_recorte(), 'mes', date_trunc('month', current_date)::date,
         (date_trunc('month', current_date) + interval '1 month - 1 day')::date, 33, null, i.unidade, 'simulador', clock_timestamp())
from medida.indicador i where i.codigo = 'P07.E.01';
insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte)
values ('A-P07-G0-01', medida.obter_recorte(), 7, 'empresa', 9, 5, 'critico', 'ativo', 'causa-ficticia', 'simulador');

select teste.entrar('aal1');
select is((select count(*)::integer from api.indicadores(7)) + (select count(*)::integer from api.entrada(7)) + (select count(*)::integer from api.alertas(7))
        + (select count(*)::integer from api.atencao()) + (select count(*)::integer from api.semaforo()), 0, 'só com a senha (aal1): 0 linhas nas cinco leituras');
select is((select count(*)::integer from alerta.ocorrencia) + (select count(*)::integer from medida.valor_atual) + (select count(*)::integer from alerta.sinal_critico), 0,
          'e 0 linhas direto nas tabelas do motor');
select teste.sair();
select teste.entrar('leitor_sem');
select throws_ok($$ select * from api.indicadores(7) $$, '42501', null, 'com as duas etapas e sem o painel 7: recusado');
select is((select count(*)::integer from alerta.ocorrencia) + (select count(*)::integer from alerta.sinal_critico), 0, 'a RLS não mostra o alerta nem o sinal do canal');
select teste.sair();
select teste.entrar('leitor_com');
select is((select estado || '/' || coalesce(valor::text, 'sem valor') from api.entrada(7) where codigo = 'P07.E.01'), 'sem_permissao/sem valor',
          'com o painel e sem a liberação de margem: o número sensível vem sem valor');
select is((select count(*)::integer from api.alertas(7)), 1, 'e o alerta do painel aparece');
select teste.sair();
select teste.entrar('inativo');
select throws_ok($$ select * from api.alertas(7) $$, '42501', null, 'conta desativada não lê nada, mesmo tendo tido o painel');
select teste.sair();

select * from finish();
rollback;
