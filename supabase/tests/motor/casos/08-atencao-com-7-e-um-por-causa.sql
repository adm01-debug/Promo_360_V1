-- Caso 08 · "Precisa da sua atenção" mostra no máximo 7 itens, um por causa, e conta o resto em "mais N".
-- Decisão que prova: Q8/Q14 (a Visão geral cabe em uma tela; a lista não vira fila de chamados).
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
insert into nucleo.empresa_emissora (chave_origem, nome_exibicao, sistema_origem) values ('empresa-a', 'A', 'teste'), ('empresa-b', 'B', 'teste'), ('empresa-c', 'C', 'teste');
create temp table rec (n integer, recorte bigint);
insert into rec values (1, medida.obter_recorte()), (2, medida.obter_recorte(p_empresa => 'empresa-a')),
                       (3, medida.obter_recorte(p_empresa => 'empresa-b')), (4, medida.obter_recorte(p_empresa => 'empresa-c'));
create function pg_temp.abrir(p_regra text, p_recorte integer, p_gravidade text, p_min integer) returns void language sql as $$
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, aberta_em, valor_observado, limite_usado, gravidade, estado, causa, fonte)
  select p_regra, (select recorte from rec where n = p_recorte), r.painel, 'empresa', now() - make_interval(mins => p_min), 9, 5, p_gravidade, 'ativo', p_regra, 'simulador'
  from alerta.regra r where r.codigo = p_regra;
$$;
-- 12 ocorrências de 9 causas: a regra 01 em 4 recortes; as regras 02 a 09 com 1 cada (a 09 crítica).
select pg_temp.abrir('A-P07-G0-01', n, 'resumo', 50) from generate_series(1, 4) n;
select pg_temp.abrir('A-P07-G0-0' || n, 1, case when n = 9 then 'critico' else 'resumo' end, 40 - n) from generate_series(2, 9) n;

select is(alerta.montar_atencao(), 9, '12 ocorrências de 9 causas viram 9 itens (um por causa)');
select is((select quantidade from alerta.atencao where causa = 'A-P07-G0-01'), 4, 'as 4 ocorrências da mesma causa são 1 item com a contagem');
select teste.entrar('master');
select is((select count(*)::integer from api.atencao()), 7, 'a tela recebe 7 itens');
select is((select min(mais) from api.atencao()), 2, 'e "mais 2"');
select is((select titulo from api.atencao() where posicao = 1), (select nome from alerta.regra where codigo = 'A-P07-G0-09'), 'o crítico vem primeiro');
select teste.sair();

select * from finish();
rollback;
