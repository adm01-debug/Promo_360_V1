-- Caso 10 · alerta crítico sem destinatário aparece no vigia e na lista de atenção.
-- Decisão que prova: Q28 (indicador "alerta que não chegou a ninguém"), Q63 (quem recebe vem do cadastro) e
-- MELHORIAS 7.5 (lição do legado: alerta sem dono).
begin;
set local search_path = extensions, pg_catalog;
select plan(5);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '3 days', 'em_implantacao');
-- O dono (master) ainda não tem pessoa do DP ligada à conta: ninguém para receber.
create function pg_temp.critico(p_regra text) returns bigint language sql as $$
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte)
  select p_regra, medida.obter_recorte(), r.painel, 'empresa', 9, 5, 'critico', 'ativo', p_regra, 'simulador'
  from alerta.regra r where r.codigo = p_regra returning id;
$$;
select alerta.enfileirar(pg_temp.critico('A-P07-G0-01'));

select is((select estado || '/' || coalesce(papel, 'sem papel') from alerta.entrega where tipo = 'alerta'), 'sem_destinatario/dono',
          'sem pessoa cadastrada para o papel, a entrega nasce "sem destinatário"');
create temp table v as select alerta.vigiar() as j;
select is((select (j ->> 'nao_chegou')::integer from v), 1, 'o vigia conta 1 alerta que não chegou a ninguém');
select is((select valor::integer from ingestao.item_aceito where fonte = 'promo360' and codigo = 'P13.F2.I08' order by id desc limit 1), 1,
          'o número vai para o indicador P13.F2.I08 do painel Sistemas');
select alerta.montar_atencao();
select is((select count(*)::integer from alerta.atencao where causa = 'vigia:alerta_sem_entrega' and resolvido_em is null and gravidade = 'critico'), 1,
          'e vira item crítico em "Precisa da sua atenção"');
-- Porta do Zapp ainda não existe: "aguardando_porta" não é contado como não entregue.
delete from alerta.entrega; delete from alerta.pendencia;
insert into alerta.entrega (ocorrencia, destinatario, papel, canal, estado)
select o.id, (select id from nucleo.pessoa_ref limit 1), 'dono', 'whatsapp', 'aguardando_porta' from alerta.ocorrencia o;
select is((select (alerta.vigiar() ->> 'nao_chegou') || '/' || (alerta.vigiar() ->> 'aguardando_porta')), '0/1',
          'aviso esperando a porta de envio é contado à parte');

select * from finish();
rollback;
