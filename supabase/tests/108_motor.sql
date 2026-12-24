-- Etapa 108 · roteiro do motor inteiro, de ponta a ponta, no banco descartável e sem rede:
-- carga da porta indicadores-360 → item aceito → medida.valor_atual → semáforo → alerta → fila de aviso →
-- o que a tela lê em api. Os casos de regra, um por decisão, estão em supabase/tests/motor/casos/; o mesmo
-- caminho com rede de verdade (pg_net → simulador) está em supabase/tests/motor/108_simulador.sh.
-- Usa o mapa real do catálogo: A-P07-G0-01 lê P07.E.01 (maior ou igual ao limite 1); o número-chave da
-- Gravação é P01.F5.I07. Valores sem sentido de negócio.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(22);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega;
delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update ingestao.item_aceito set aplicado_em = now(), serie_reaberta_em = now() where aplicado_em is null or chegou_atrasado;
update alerta.regra set indicador = null where codigo <> 'A-P07-G0-01';   -- só a regra da Gravação é avaliada aqui
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '3 days', 'em_implantacao');
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('simulador', '1', 'indicadores-360.v1', current_date);
update medida.indicador set fonte = 'simulador' where codigo in ('P07.E.01', 'P07.E.02', 'P01.F5.I07');
insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P01.F5.I07', 'kpi', to_char(current_date, 'YYYY'), 10);
create temp table chamadas as select count(*) as n from net.http_request_queue;

-- 1. A carga que a porta devolveria, no formato do contrato (3 itens; um ainda sem valor).
create function pg_temp.instante(p_ha interval) returns text language sql as $$
  select to_char(now() - p_ha, 'YYYY-MM-DD"T"HH24:MI:SSOF":00"');
$$;
create function pg_temp.item(p_codigo text, p_valor numeric, p_unidade text) returns jsonb language sql as $$
  select jsonb_build_object('codigo', p_codigo,
    'recorte', '{"empresa": null, "setor": null, "pessoa": null, "cliente": null, "ramo": null, "produto": null}'::jsonb,
    'periodo', jsonb_build_object('tipo', 'agora', 'inicio', to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD'), 'fim', to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD')),
    'valor', p_valor, 'unidade', p_unidade, 'referencia_abrir', 'https://simulador.invalid/abrir');
$$;
create function pg_temp.processar(p_corpo text) returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint;
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200, p_corpo, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http)
  values ('simulador', v_pedido, clock_timestamp(), 200) returning id into v_id;
  return ingestao.processar_carga(v_id);
end $$;
select is(pg_temp.processar(jsonb_build_object('contrato_versao', '1', 'fonte', 'simulador', 'gerado_em', pg_temp.instante('5 seconds'),
            'sinal_de_vida', pg_temp.instante('6 seconds'),
            'itens', jsonb_build_array(pg_temp.item('P07.E.01', 12, i1.unidade), pg_temp.item('P01.F5.I07', 30, i2.unidade), pg_temp.item('P07.F1.I01', null, i3.unidade)))::text),
          'ok', '1. carga da porta: coleta ok')
from medida.indicador i1, medida.indicador i2, medida.indicador i3 where i1.codigo = 'P07.E.01' and i2.codigo = 'P01.F5.I07' and i3.codigo = 'P07.F1.I01';

-- 2. Item aceito.
select is((select itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where fonte = 'simulador'), '3+0', '2. os 3 itens foram aceitos, nenhum recusado');
select is((select count(*)::integer from ingestao.item_aceito where fonte = 'simulador' and aplicado_em is null), 3, '   e estão na fila do motor');

-- 3. Medida.
select is((medida.recalcular() ->> 'resultado'), 'ok', '3. medida.recalcular aplica a fila');
select is((select valor::text || ' · ' || estado || ' · ' || fonte from medida.valor_atual a join medida.recorte r on r.id = a.recorte_id
           where a.indicador = 'P07.E.01' and r.nivel = 'empresa' and r.empresa = 'todas'), '12 · com_dado · simulador', '   medida.valor_atual: P07.E.01 = 12, com fonte');
select is((select count(*)::integer from medida.valor_atual where indicador = 'P07.F1.I01' and valor is not null), 0, '   o item sem valor não virou zero');

-- 4. Semáforo: número-chave 30 contra a meta 10 (menor é melhor).
select medida.calcular_semaforo();
select is((select cor::text || ' · ' || valor::text || ' · ' || meta::text from medida.estado_semaforo where painel = 7 and empresa = 'todas'), 'vermelho · 30 · 10',
          '4. semáforo da Gravação: vermelho (30 contra a meta 10)');
select is((select count(*)::integer from medida.estado_semaforo where painel <> 7 and cor <> 'cinza'), 0, '   as áreas sem dado continuam cinza');

-- 5. Alerta. Primeiro em silêncio (Q67); depois o dono libera a regra e ela passa a avisar.
select alerta.atualizar_silencio();
select alerta.avaliar();
select is((select estado || '/' || gravidade || '/' || valor_observado::text || '/' || limite_usado::text from alerta.ocorrencia where regra = 'A-P07-G0-01'),
          'silencio/critico/12/1', '5. alerta: 12 contra o limite 1 abre a ocorrência, em silêncio');
select is((select count(*)::integer from alerta.entrega), 0, '   em silêncio, nenhuma linha na fila de avisos');
select teste.entrar('master');
select api.decidir_silencio('A-P07-G0-01', 'liberada', 'liberada no roteiro da etapa 108');
select teste.sair();
update alerta.ocorrencia set encerrada_em = now() where regra = 'A-P07-G0-01';   -- a ocorrência medida em silêncio fica na história
select alerta.avaliar();
select is((select estado || '/' || gravidade from alerta.ocorrencia where regra = 'A-P07-G0-01' and encerrada_em is null), 'ativo/critico',
          '   regra liberada pelo dono: a nova ocorrência nasce ativa');

-- 6. Fila de aviso e despacho. A porta de envio do Zapp não existe: fica "sem canal", só no painel.
select is((select tipo || '/' || papel || '/' || canal || '/' || estado from alerta.entrega), 'alerta/dono/whatsapp/pendente', '6. fila de aviso: 1 entrega para o dono, por WhatsApp');
select is((select count(*)::integer || ' · painel ' || min(painel) from alerta.sinal_critico), '1 · painel 7', '   e 1 sinal no canal em tempo real');
select is(alerta.despachar_fila() ->> 'resultado', 'sem_canal', '   despacho sem a porta do Zapp: sem_canal');
select is((select estado || ' · ' || erro from alerta.entrega), 'aguardando_porta · sem canal: porta de envio aguardando implantação', '   a entrega fica aguardando_porta');
select is((select count(*) from net.http_request_queue), (select n from chamadas), '   nenhuma chamada de rede foi feita em todo o roteiro');
select alerta.montar_atencao();
select is((select (alerta.vigiar() ->> 'nao_chegou') || '/' || (alerta.vigiar() ->> 'aguardando_porta')), '0/1', '   vigia: 0 "não chegou a ninguém", 1 aguardando a porta');

-- 7. O que a tela lê em api.
select teste.entrar('master');
select is((select valor::text || ' · ' || estado || ' · ' || fonte || ' · ' || referencia_abrir from api.entrada(7) where codigo = 'P07.E.01'),
          '12 · com_dado · simulador · https://simulador.invalid/abrir', '7. api.entrada(7): o valor, a fonte e o link de abrir');
select is((select estado from api.entrada(7) where codigo = 'P07.E.02'), 'sem_dado', '   o número sem leitura sai "sem dado"');
select is((select regra || '/' || gravidade || '/' || em_silencio::text from api.alertas(7)), 'A-P07-G0-01/critico/false', '   api.alertas(7): o alerta ativo');
select is((select count(*)::integer || ' · ' || min(gravidade) from api.atencao()), '1 · critico', '   api.atencao(): 1 item crítico');
select is((select cor from api.semaforo() where painel = 7 and empresa = 'todas'), 'vermelho', '   api.semaforo(): Gravação em vermelho');
select teste.sair();

select * from finish();
rollback;
