-- Etapa 106: a superfície de leitura do motor (api) e o canal em tempo real do crítico.
begin;
set local search_path = extensions, pg_catalog;
select plan(28);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-01-01 08:00-03', 'em_implantacao');
-- Três números do painel 7 lidos do simulador; um deles sensível (margem).
update medida.indicador set fonte = 'simulador' where codigo in ('P07.E.01', 'P07.E.02', 'P07.E.03');
update medida.indicador set dado_sensivel = 'margem' where codigo = 'P07.E.03';
insert into acesso.permissao_painel (usuario_id, painel, liberado_por) values (teste.personagem('coordenador'), 7, teste.personagem('master'));
create temp table hoje as select (clock_timestamp() at time zone 'America/Sao_Paulo')::date as d;
grant select on hoje to authenticated;
select medida.gravar_valor('P07.E.01', medida.obter_recorte(), 'mes', date_trunc('month', d)::date, (date_trunc('month', d) + interval '1 month - 1 day')::date,
                           12, null, i.unidade, 'simulador', clock_timestamp(), 'https://sistema.invalid/abrir')
from hoje, medida.indicador i where i.codigo = 'P07.E.01';
select medida.gravar_valor('P07.E.03', medida.obter_recorte(), 'mes', date_trunc('month', d)::date, (date_trunc('month', d) + interval '1 month - 1 day')::date,
                           33, null, i.unidade, 'simulador', clock_timestamp())
from hoje, medida.indicador i where i.codigo = 'P07.E.03';
insert into medida.estado_semaforo (painel, empresa, cor, numero_chave, motivo, desde, fonte) values
  (7, 'todas', 'cinza', 'P01.F5.I07', 'sem meta cadastrada', now(), 'promo360'), (3, 'todas', 'cinza', 'P01.F5.I03', 'sem meta cadastrada', now(), 'promo360');
create function pg_temp.abrir(p_regra text, p_recorte bigint, p_gravidade text, p_estado text, p_suprimida text default null) returns bigint language sql as $$
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte, suprimida_por)
  select p_regra, p_recorte, 7, c.nivel, 9, 5, p_gravidade, p_estado, p_regra || ':' || p_recorte, 'simulador', p_suprimida
  from medida.recorte c where c.id = p_recorte returning id;
$$;
create temp table oc as
select pg_temp.abrir('A-P07-G0-01', medida.obter_recorte(), 'resumo', 'ativo') as resumo,
       pg_temp.abrir('A-P07-G0-02', medida.obter_recorte(), 'resumo', 'silencio') as silencio,
       pg_temp.abrir('A-P07-G0-03', medida.obter_recorte(), 'resumo', 'ativo', 'feriado') as suprimida,
       pg_temp.abrir('A-P07-G0-04', medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem'), 'resumo', 'ativo') as pessoa;
grant select on oc to authenticated;
select alerta.montar_atencao();

-- 1. Sem a segunda etapa: 0 linhas nas cinco.
select teste.entrar('aal1');
select is((select count(*)::integer from api.indicadores(7)) + (select count(*)::integer from api.entrada(7)) + (select count(*)::integer from api.alertas(7))
        + (select count(*)::integer from api.atencao()) + (select count(*)::integer from api.semaforo()), 0, 'sem aal2, as cinco leituras devolvem 0 linhas');
select teste.sair();

-- 2. Painel não liberado.
select teste.entrar('leitor_com');
select throws_ok($$ select * from api.indicadores(3, '{}'::jsonb, null) $$, '42501', null, 'quem não tem o painel 3 não lê api.indicadores(3, …)');
select throws_ok($$ select * from api.entrada(3) $$, '42501', null, 'nem api.entrada(3)');
select throws_ok($$ select * from api.alertas(3) $$, '42501', null, 'nem api.alertas(3)');
select throws_ok($$ select * from api.atencao() $$, '42501', null, 'a lista de atenção é de quem vê a Visão geral');

-- 3. O que a tela lê do painel liberado.
select ok((select count(*) from api.indicadores(7)) > 3, 'api.indicadores(7) devolve os indicadores do painel');
select is((select valor || ' · ' || estado || ' · ' || fonte || ' · ' || (comparacao ->> 'estado') || ' · ' || (meta ->> 'estado') || ' · ' || referencia_abrir
           from api.indicadores(7) where codigo = 'P07.E.01'),
          '12 · com_dado · simulador · sem_dado_anterior · sem_meta · https://sistema.invalid/abrir',
          'número com leitura: valor, estado, fonte, comparação, meta e o link de abrir');
select is((select estado || ' · ' || coalesce(valor::text, 'sem valor') from api.indicadores(7) where codigo = 'P07.E.02'), 'sem_dado · sem valor',
          'fonte ligada e sem leitura: "sem dado", nunca zero');
select is((select count(distinct estado)::integer from api.indicadores(7) where codigo not in ('P07.E.01', 'P07.E.02', 'P07.E.03', 'P07.F6.I05')
           and fonte not in ('simulador', 'promo360')), 1, 'fonte ainda não ligada: um só estado…');
select is((select min(estado) from api.indicadores(7) where codigo not in ('P07.E.01', 'P07.E.02', 'P07.E.03', 'P07.F6.I05') and fonte not in ('simulador', 'promo360')),
          'aguardando_implantacao', '…"aguardando implantação"');
select is((select estado || ' · ' || coalesce(valor::text, 'sem valor') from api.indicadores(7) where codigo = 'P07.E.03'), 'sem_permissao · sem valor',
          'dado sensível sem a permissão: sem valor, estado "sem permissão"');
select is((select count(*)::integer from api.indicadores(7) where fonte is null or gerado_em is null)
        + (select count(*)::integer from api.entrada(7) where fonte is null or gerado_em is null)
        + (select count(*)::integer from api.alertas(7) where fonte is null or atualizada_em is null)
        + (select count(*)::integer from api.semaforo() where fonte is null or atualizado_em is null), 0, 'toda linha tem fonte e hora (0 nulos)');
select is((select string_agg(codigo, ',' order by codigo) from api.entrada(7) where estado in ('com_dado', 'sem_permissao')), 'P07.E.01,P07.E.03',
          'api.entrada(7) traz só os números de entrada');
select throws_ok($$ select * from api.indicadores(7, '{"pessoa":"dp-ficticio-leitor_sem"}'::jsonb) $$, '42501', null, 'detalhe por pessoa exige a permissão de dado pessoal');

-- 4. Alertas: suprimido não sai, silêncio sai marcado, alerta por pessoa só para o dono.
select is((select string_agg(regra || case when em_silencio then '(silêncio)' else '' end, ',' order by regra) from api.alertas(7)),
          'A-P07-G0-01,A-P07-G0-02(silêncio)', 'api.alertas omite a suprimida e a de pessoa, e marca a que está em silêncio');
select is((select string_agg(painel::text, ',') from api.semaforo()), '7', 'api.semaforo: só as cores dos painéis que a pessoa tem');
select teste.sair();

-- 5. Dado sensível com a permissão: valor aparece e a leitura fica registrada (uma vez).
select teste.entrar('coordenador');
select is((select valor::integer from api.indicadores(7) where codigo = 'P07.E.03'), 33, 'com a permissão de margem, o valor aparece');
select count(*) from api.indicadores(7);
select teste.sair();
select is((select count(*)::integer from acesso.registro_acesso where usuario_id = teste.personagem('coordenador') and tipo = 'painel_aberto' and painel = 7), 1,
          'a leitura do dado sensível fica em acesso.registro_acesso, uma vez (não a cada consulta)');

-- 6. O dono: alerta por pessoa, lista de atenção, ações.
select teste.entrar('master');
select is((select count(*)::integer from api.alertas(7)), 3, 'o dono vê também o alerta por pessoa');
select is((select count(*)::integer from api.alertas(7) where nome ~* 'fict[ií]cio'), 0, 'e a linha não traz nome de pessoa');
select is((select count(*)::integer || ' · mais ' || min(mais) from api.atencao()), '2 · mais 0', 'api.atencao devolve os itens e o "mais N"');
select api.marcar_atencao_vista((select id from api.atencao() order by posicao limit 1));
select is((select count(*)::integer from api.atencao() where visto_em is not null), 1, 'item marcado como visto continua na lista');
select teste.sair();
select teste.entrar('leitor_com');
select throws_ok($$ select api.decidir_silencio('A-P07-G0-02', 'liberar', 'teste') $$, '42501', null, 'só o dono decide o silêncio');
select teste.sair();

select teste.entrar('leitor_sem');
-- A conta de fontes ligadas é provada na 111 (fonte fast), onde ela muda. Aqui só se prova que a leitura responde.
select is((select (avaliado_em is null or avaliado_em <= now())::text from api.situacao_do_motor()), 'true',
          'api.situacao_do_motor diz quando os alertas foram avaliados');
select teste.sair();

-- 7. Canal em tempo real: só o crítico, com carga mínima, e a RLS vale.
select is((select count(*)::integer from alerta.sinal_critico), 0, 'ocorrência não crítica não é publicada no canal');
select pg_temp.abrir('A-P07-G0-05', medida.obter_recorte(), 'critico', 'ativo');
select is((select count(*)::integer || ' · painel ' || min(painel) from alerta.sinal_critico), '1 · painel 7', 'a crítica gera um sinal com identificador e painel');
select is((select string_agg(schemaname || '.' || tablename, ',') from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'alerta'),
          'alerta.sinal_critico', 'no canal só entra alerta.sinal_critico; alerta.ocorrencia não');
select teste.entrar('leitor_sem');
create temp table visto_sem as select count(*)::integer as n from alerta.sinal_critico;
select teste.sair();
select teste.entrar('leitor_com');
create temp table visto_com as select count(*)::integer as n from alerta.sinal_critico;
select teste.sair();
select is((select n from visto_sem) || '/' || (select n from visto_com), '0/1', 'quem não tem o painel não recebe o sinal; quem tem, recebe');

select * from finish();
rollback;
