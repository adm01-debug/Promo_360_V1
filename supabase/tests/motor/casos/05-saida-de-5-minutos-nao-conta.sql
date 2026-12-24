-- Caso 05 · saída de até 5 minutos não conta.
-- Decisão que prova: Q43 (regras do tempo fora: ignora saídas de até 5 minutos; desconta almoço).
begin;
set local search_path = extensions, pg_catalog;
select plan(5);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
update medida.indicador set unidade = 'min' where codigo = 'P12.F1.I01';
update alerta.regra set indicador = 'P12.F1.I01', tipo = 'limite_simples', comparacao = 'maior', nivel = 'setor' where codigo = 'A-P12-G3-01';
select set_config('p360.motivo', 'caso 05 do motor', true);
update config.limite_alerta set valor = 3 where regra_codigo = 'A-P12-G3-01' and nome_limite = 'limite principal';
create temp table p as select id, chave_dp, setor_id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem';
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, vigente_de, sistema_origem)
select 'escala-caso-05', 'pessoa', id, '{1,2,3,4,5}'::smallint[], time '08:00', time '18:00', time '12:00', time '13:00', date '2026-01-01', 'teste' from p;
select medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem');
create function pg_temp.motivo(p_quando timestamptz, p_valor numeric) returns text language sql as $$
  select alerta.contexto_suprime('A-P12-G3-01', (select id from medida.recorte where pessoa = 'dp-ficticio-leitor_sem'), p_quando, p_valor);
$$;

select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03', 5), 'saida_curta', 'saída de 5 minutos é ignorada');
select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03', 4), 'saida_curta', 'saída de 4 minutos também');
select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03', 6), null, 'saída de 6 minutos segue para avaliação');
select is(pg_temp.motivo(timestamptz '2027-01-04 12:30-03', 40), 'intervalo', 'almoço (intervalo da escala) não gera alerta');
select is((select valor #>> '{}' from config.parametro where chave = 'posto.saida_curta_ignorada_min'), '5', 'a tolerância de 5 minutos vem de config.parametro, não do código');

select * from finish();
rollback;
