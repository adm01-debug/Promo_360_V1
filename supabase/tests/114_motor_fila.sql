-- Correções da fila de avisos: validade, ocorrência encerrada, envio em andamento, terceiro destinatário,
-- hora do resumo e o que o vigia conta.
begin;
set local search_path = extensions, pg_catalog;
select plan(18);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values
  ('dp-ficticio-master', 'Personagem Fictício master', 'teste'), ('dp-ficticio-sub2', 'Substituto Fictício 2', 'teste'), ('dp-ficticio-sub3', 'Substituto Fictício 3', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
create temp table rec as select medida.obter_recorte() as geral;
create function pg_temp.abrir(p_regra text, p_aberta timestamptz default now()) returns bigint language sql as $$
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, aberta_em, valor_observado, limite_usado, gravidade, estado, causa, fonte)
  select p_regra, (select geral from rec), r.painel, 'empresa', p_aberta, 9, 5, 'critico', 'ativo', p_regra, 'simulador'
  from alerta.regra r where r.codigo = p_regra returning id;
$$;
create function pg_temp.fila(p_ocorrencia bigint, p_criada timestamptz, p_ordem integer default 1) returns void language sql as $$
  insert into alerta.entrega (ocorrencia, destinatario, papel, canal, estado, ordem, criada_em, proxima_tentativa_em)
  select p_ocorrencia, u.pessoa_id, 'dono', 'whatsapp', 'pendente', p_ordem, p_criada, p_criada from acesso.usuario u where u.perfil_codigo = 'master';
$$;

-- 4. Validade por idade e ocorrência encerrada.
create temp table oc as select pg_temp.abrir('A-P07-G0-01') as velha, pg_temp.abrir('A-P07-G0-02') as encerrada;
select pg_temp.fila((select velha from oc), now() - interval '3 days');
select pg_temp.fila((select encerrada from oc), now() - interval '1 minute');
update alerta.ocorrencia set encerrada_em = now() where id = (select encerrada from oc);
insert into alerta.entrega (tipo, dia, destinatario, papel, canal, estado, criada_em, proxima_tentativa_em)
select 'resumo', current_date - 2, u.pessoa_id, 'dono', 'email', 'pendente', now() - interval '2 days', now() - interval '2 days'
from acesso.usuario u where u.perfil_codigo = 'master';
select is(jsonb_array_length(alerta.proximo_lote(10)), 0, 'aviso velho e de ocorrência encerrada não entram no lote');
select is((select string_agg(estado, ',' order by id) from alerta.entrega), 'expirado,expirado,expirado', 'ficam expirados, com registro');

-- Risco físico ou furto que já passou ainda avisa.
delete from alerta.entrega; delete from alerta.ocorrencia;
select pg_temp.fila(pg_temp.abrir('A-P11-G1-01'), now() - interval '1 minute');
update alerta.ocorrencia set encerrada_em = now();
select is(jsonb_array_length(alerta.proximo_lote(10)), 1, 'furto encerrado antes do envio ainda é avisado');

-- 8. Envio em andamento não volta à fila antes de 5 minutos.
delete from alerta.entrega; delete from alerta.ocorrencia;
select pg_temp.fila(pg_temp.abrir('A-P07-G0-03'), now() - interval '10 minutes');
select is(jsonb_array_length(alerta.proximo_lote(10)), 1, 'aviso vencido entra no lote');
select alerta.despachar_fila();
select is((select estado from alerta.entrega), 'enviando', 'continua enviando: a edge acabou de receber');
select is(jsonb_array_length(alerta.proximo_lote(10)), 0, 'e não sai em duplicidade');
update alerta.entrega set proxima_tentativa_em = now() - interval '6 minutes';
select alerta.despachar_fila();
select isnt((select estado from alerta.entrega), 'enviando', 'depois de 5 minutos sem resposta, volta à fila');
select alerta.registrar_envio((select id from alerta.entrega), 'entregue');
select alerta.registrar_envio((select id from alerta.entrega), 'falhou', 'resposta atrasada');
select is((select estado from alerta.entrega), 'entregue', 'falha atrasada não reabre um aviso entregue');

-- 17. Substituto de ordem 3.
delete from alerta.entrega; delete from alerta.ocorrencia;
insert into config.destinatario_aviso (regra_codigo, pessoa_id, canal, modo, ordem, escalona_apos_min)
select 'A-P11-G1-01', id, 'whatsapp', 'imediato', case chave_dp when 'dp-ficticio-sub2' then 2 when 'dp-ficticio-sub3' then 3 else 1 end,
       case when chave_dp <> 'dp-ficticio-master' then 10 end
from nucleo.pessoa_ref where chave_dp in ('dp-ficticio-master', 'dp-ficticio-sub2', 'dp-ficticio-sub3');
create temp table furto as select pg_temp.abrir('A-P11-G1-01') as id;
select pg_temp.fila((select id from furto), now() - interval '25 minutes');
select is(alerta.escalar(), 1, 'sem leitura: chama o substituto de ordem 2');
select is(alerta.escalar(), 0, 'o de ordem 3 espera o prazo contado da ordem 2');
update alerta.entrega set criada_em = now() - interval '11 minutes' where ordem = 2;
select alerta.escalar();
select is((select string_agg(ordem::text, ',' order by ordem) from alerta.entrega), '1,2,3', 'e depois o de ordem 3 é avisado');

-- 14. Resumo às 07:00: parâmetro, rotina e vigia concordam.
select is((select p.valor #>> '{}' from config.parametro p where p.chave = 'resumo.hora'), '07:00', 'resumo.hora é 07:00');

-- Vigia: aviso que só agora pôde sair não conta como "não chegou" antes do prazo.
delete from alerta.entrega; delete from alerta.ocorrencia;
select pg_temp.fila(pg_temp.abrir('A-P07-G0-04', now() - interval '2 days'), now() - interval '1 minute');
select is((alerta.vigiar() ->> 'nao_chegou')::integer, 0, 'o prazo do vigia conta de quando o aviso entrou na fila');

-- Vencido por falta de canal: volta uma vez quando o canal passa a existir.
delete from alerta.entrega; delete from alerta.ocorrencia;
create temp table sc as select pg_temp.abrir('A-P07-G0-01') as aberta, pg_temp.abrir('A-P07-G0-02') as suprimida, pg_temp.abrir('A-P07-G0-03') as encerrada;
select pg_temp.fila((select aberta from sc), now() - interval '5 hours');
select pg_temp.fila((select suprimida from sc), now() - interval '5 hours');
select pg_temp.fila((select encerrada from sc), now() - interval '5 hours');
update alerta.entrega set estado = 'aguardando_porta';
select alerta.expirar_fila();
update alerta.ocorrencia set suprimida_por = 'feriado' where id = (select suprimida from sc);
update alerta.ocorrencia set encerrada_em = now() where id = (select encerrada from sc);
select is(alerta.reenfileirar_sem_canal(), 0, 'sem entrega confirmada no canal, nada volta');
insert into alerta.entrega (tipo, dia, destinatario, papel, canal, estado, entregue_em)
select 'resumo', current_date, u.pessoa_id, 'dono', 'whatsapp', 'entregue', now() from acesso.usuario u where u.perfil_codigo = 'master';
select is(alerta.reenfileirar_sem_canal(), 1, 'canal existe: volta só o aviso da ocorrência que continua valendo');
select is((select ocorrencia from alerta.entrega where estado = 'pendente'), (select aberta from sc), 'a aberta e não suprimida');
select is(jsonb_array_length(alerta.proximo_lote(10)), 1, 'e sai no lote');
update alerta.entrega set estado = 'expirado', erro = 'sem canal: teste' where ocorrencia = (select aberta from sc);
select is(alerta.reenfileirar_sem_canal(), 0, 'um só reenvio por ocorrência e destinatário');

select * from finish();
rollback;
