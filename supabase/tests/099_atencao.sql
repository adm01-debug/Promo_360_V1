-- Etapa 099: a lista "Precisa da sua atenção".
begin;
set local search_path = extensions, pg_catalog;
select plan(10);
select teste.criar_personagens();
-- alerta.pendencia: o vigia (cron do banco descartável) pode ter criado uma antes deste teste.
delete from alerta.pendencia; delete from alerta.atencao; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
insert into nucleo.empresa_emissora (chave_origem, nome_exibicao, sistema_origem) values ('empresa-a', 'A', 'teste'), ('empresa-b', 'B', 'teste'), ('empresa-c', 'C', 'teste');
create temp table rec (n integer, recorte bigint);
insert into rec values (1, medida.obter_recorte());
insert into rec values (2, medida.obter_recorte(p_empresa => 'empresa-a'));
insert into rec values (3, medida.obter_recorte(p_empresa => 'empresa-b'));
insert into rec values (4, medida.obter_recorte(p_empresa => 'empresa-c'));

create function pg_temp.abrir(p_regra text, p_recorte integer, p_gravidade text default 'resumo', p_estado text default 'ativo', p_min integer default 0) returns void language sql as $$
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, aberta_em, valor_observado, limite_usado, gravidade, estado, causa, fonte)
  select p_regra, (select recorte from rec where n = p_recorte), r.painel, 'empresa', now() - make_interval(mins => p_min), 9, 5, p_gravidade, p_estado, p_regra, 'simulador'
  from alerta.regra r where r.codigo = p_regra;
$$;

-- 12 ocorrências de 9 causas: a regra 01 com 4 recortes; as regras 02 a 09 com 1 cada.
select pg_temp.abrir('A-P07-G0-01', n, 'resumo', 'ativo', 50) from generate_series(1, 4) n;
select pg_temp.abrir('A-P07-G0-0' || n, 1, case when n = 9 then 'critico' else 'resumo' end, 'ativo', 40 - n) from generate_series(2, 9) n;
select is(alerta.montar_atencao(), 9, '12 ocorrências de 9 causas viram 9 itens');
select is((select count(*)::integer from alerta.atencao where resolvido_em is null and posicao <= config.valor_numerico('atencao.maximo_itens')), 7, '7 itens visíveis');
select is((select count(*)::integer from alerta.atencao where resolvido_em is null and posicao > config.valor_numerico('atencao.maximo_itens')), 2, 'e "mais 2" contados');
select is((select quantidade from alerta.atencao where causa = 'A-P07-G0-01'), 4, 'ocorrências da mesma causa viram 1 item com a contagem');
select is((select causa from alerta.atencao where posicao = 1), 'A-P07-G0-09', 'o crítico vem primeiro');

-- Silêncio, suprimida e gravidade "painel" não entram.
select pg_temp.abrir('A-P07-G0-10', 1, 'critico', 'silencio');
select pg_temp.abrir('A-P07-G0-11', 1, 'painel', 'ativo');
update alerta.ocorrencia set suprimida_por = 'intervalo' where regra = 'A-P07-G0-08';
select alerta.montar_atencao();
select is((select count(*)::integer from alerta.atencao where causa in ('A-P07-G0-10', 'A-P07-G0-11') and resolvido_em is null), 0,
          'ocorrência em silêncio ou só de painel não entra');
select is((select (resolvido_em is not null)::text from alerta.atencao where causa = 'A-P07-G0-08'), 'true', 'ocorrência suprimida sai da lista');

-- Visto mantém; condição que cessa resolve.
select teste.entrar('master');
select alerta.marcar_visto((select id from alerta.atencao where causa = 'A-P07-G0-09'));
select teste.sair();
select alerta.montar_atencao();
select is((select (visto_em is not null)::text || '/' || (resolvido_em is null)::text from alerta.atencao where causa = 'A-P07-G0-09'), 'true/true',
          'marcar como visto mantém o item na lista');
update alerta.ocorrencia set encerrada_em = now(), estado = 'desfecho' where regra = 'A-P07-G0-09';
select alerta.montar_atencao();
select is((select (resolvido_em is not null)::text from alerta.atencao where causa = 'A-P07-G0-09'), 'true', 'o item só sai quando a condição cessa');

select teste.entrar('leitor_sem');
select throws_ok($$ select alerta.marcar_visto(1) $$, '42501', null, 'quem não vê a Visão geral não marca item');
select teste.sair();

select * from finish();
rollback;
