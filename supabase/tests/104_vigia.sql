-- Etapa 104: vigia dos avisos. Terça 05/01/2027; sexta 01/01/2027 é feriado (fictício, no espelho).
begin;
set local search_path = extensions, pg_catalog;
select plan(13);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente;
delete from alerta.ocorrencia; delete from alerta.resumo_enviado;
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into nucleo.feriado_ref (data, nome, ambito, sistema_origem) values (date '2027-01-01', 'Feriado nacional fictício', 'nacional', 'teste');
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
create function pg_temp.critico(p_regra text, p_aberta timestamptz, p_estado_entrega text) returns bigint language plpgsql as $$
declare v_id bigint;
begin
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, aberta_em, valor_observado, limite_usado, gravidade, estado, causa, fonte)
  select p_regra, medida.obter_recorte(), r.painel, 'empresa', p_aberta, 9, 5, 'critico', 'ativo', p_regra, 'simulador'
  from alerta.regra r where r.codigo = p_regra returning id into v_id;
  if p_estado_entrega is not null then
    insert into alerta.entrega (ocorrencia, destinatario, papel, canal, estado, criada_em)
    select v_id, u.pessoa_id, 'dono', 'whatsapp', p_estado_entrega, p_aberta from acesso.usuario u where u.perfil_codigo = 'master';
  end if;
  return v_id;
end $$;
-- O resumo de 05/01 foi enfileirado: fora do foco dos primeiros casos.
insert into alerta.resumo_enviado (dia, resultado, entregas) values (date '2027-01-05', 'enfileirado', 1);
insert into alerta.entrega (tipo, dia, destinatario, papel, canal, estado)
select 'resumo', date '2027-01-05', u.pessoa_id, 'dono', 'whatsapp', 'aguardando_porta' from acesso.usuario u where u.perfil_codigo = 'master';

select is((select schedule from cron.job where jobname = 'vigia-avisos'), '*/15 * * * *', 'rotina vigia-avisos a cada 15 minutos');

-- Só aguardando_porta: não conta como "não chegou a ninguém".
select pg_temp.critico('A-P07-G0-01', timestamptz '2027-01-05 09:00-03', 'aguardando_porta');
create temp table v1 as select alerta.vigiar(timestamptz '2027-01-05 10:00-03') as j;
select is((select (j ->> 'nao_chegou')::integer from v1), 0, 'aguardando_porta não conta como "não chegou a ninguém"');
select is((select (j ->> 'aguardando_porta')::integer from v1), 1, 'e é contado à parte');
select is((select count(*)::integer from alerta.pendencia where resolvida_em is null), 0, 'nenhuma pendência é aberta');

-- Todas as entregas falharam: aparece no indicador e na atenção, com aviso por outro canal.
select pg_temp.critico('A-P13-G0-02', timestamptz '2027-01-05 09:30-03', 'falhou');
create temp table v2 as select alerta.vigiar(timestamptz '2027-01-05 10:15-03') as j;
select is((select (j ->> 'nao_chegou')::integer from v2), 1, 'crítico com todas as entregas "falhou" conta 1');
select is((select valor::integer from ingestao.item_aceito where fonte = 'promo360' and codigo = 'P13.F2.I08' order by id desc limit 1), 1,
          'o número vai para o indicador P13.F2.I08 pela fila do motor');
select alerta.montar_atencao();
select is((select titulo || ' · ' || gravidade from alerta.atencao where causa = 'vigia:alerta_sem_entrega' and resolvido_em is null),
          'Alerta crítico que não chegou a ninguém · critico', 'e entra em "Precisa da sua atenção"');
select is((select canal || ' · ' || estado from alerta.entrega where tipo = 'vigia' and referencia = 'vigia:alerta_sem_entrega'),
          'email · pendente', 'o aviso do vigia sai por canal diferente do que falhou (falhou o WhatsApp, vai por e-mail)');

-- Sem nenhuma entrega depois do prazo também conta; dentro do prazo, não.
select pg_temp.critico('A-P13-G0-08', timestamptz '2027-01-05 10:10-03', null);
select is((select (alerta.vigiar(timestamptz '2027-01-05 10:20-03') ->> 'nao_chegou')::integer), 1, 'sem entrega há 10 minutos: ainda no prazo de 15');
select is((select (alerta.vigiar(timestamptz '2027-01-05 10:30-03') ->> 'nao_chegou')::integer), 2, 'sem entrega há 20 minutos: conta');

-- Resumo: não registrado até 08:15 em dia útil abre pendência; antes das 08:15 e em feriado, não.
delete from alerta.resumo_enviado; delete from alerta.entrega where tipo = 'resumo';
select is((select (alerta.vigiar(timestamptz '2027-01-06 08:10-03') ->> 'resumo_nao_enviado')::boolean), false, '08:10: ainda dentro da tolerância');
select is((select (alerta.vigiar(timestamptz '2027-01-06 08:20-03') ->> 'resumo_nao_enviado')::boolean), true, '08:20 de dia útil sem resumo: abre a pendência');
select is((select (alerta.vigiar(timestamptz '2027-01-01 09:00-03') ->> 'resumo_nao_enviado')::boolean), false, 'em feriado não abre');

select * from finish();
rollback;
