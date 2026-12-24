-- Etapa 097: supressão por contexto. Regra de teste: A-P12-G3-01 (posto ou setor descoberto) ligada a um
-- indicador em minutos, por pessoa. Segunda 04/01/2027; escala da pessoa 08h–18h com almoço 12h–13h.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(13);
select teste.criar_personagens();
delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;
insert into nucleo.feriado_ref (data, nome, ambito, sistema_origem) values (date '2027-01-01', 'Feriado nacional fictício', 'nacional', 'teste');
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
update medida.indicador set unidade = 'min' where codigo = 'P12.F1.I01';
update alerta.regra set indicador = 'P12.F1.I01', tipo = 'limite_simples', comparacao = 'maior', nivel = 'setor' where codigo = 'A-P12-G3-01';
select set_config('p360.motivo', 'teste da etapa 097', true);
update config.limite_alerta set valor = 3 where regra_codigo = 'A-P12-G3-01' and nome_limite = 'limite principal';

create temp table p as select id, chave_dp, setor_id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem';
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, vigente_de, sistema_origem)
select 'escala-097', 'pessoa', id, '{1,2,3,4,5}', '08:00', '18:00', '12:00', '13:00', date '2026-01-01', 'teste' from p;
create temp table t as select medida.obter_recorte(p_setor => (select s.chave_origem from nucleo.setor s join p on p.setor_id = s.id)) as setor_rec;
create function pg_temp.motivo(p_quando timestamptz, p_valor numeric default 20) returns text language sql as $$
  select alerta.contexto_suprime('A-P12-G3-01', (select id from medida.recorte where pessoa = 'dp-ficticio-leitor_sem'), p_quando, p_valor);
$$;
select medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem');

select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03', 4), 'saida_curta', 'saída de 4 minutos é ignorada (tolerância padrão de 5)');
select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03', 6), null, 'saída de 6 minutos segue para avaliação');
insert into config.regra_posto (setor_id, tolerancia_saida_curta_min, vigente_de) select setor_id, 8, date '2026-01-01' from p;
select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03', 6), 'saida_curta', 'tolerância lida de config.regra_posto (8 minutos no setor)');
insert into config.excecao_pessoa (pessoa_id, tolerancia_saida_curta_min, motivo, vigente_de) select id, 2, 'exceção fictícia de teste', date '2026-01-01' from p;
select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03', 4), null, 'exceção por pessoa aplicada (2 minutos): 4 minutos já segue');
select is(pg_temp.motivo(timestamptz '2027-01-04 12:30-03'), 'intervalo', 'almoço (intervalo da escala) não gera alerta');
select is(pg_temp.motivo(timestamptz '2027-01-04 20:00-03'), 'fora_da_escala', 'fora da escala não gera alerta');
select is(pg_temp.motivo(timestamptz '2027-01-09 10:00-03'), 'fora_da_escala', 'sábado, fora dos dias da escala');
select is(pg_temp.motivo(timestamptz '2027-01-01 10:00-03'), 'feriado', 'feriado não gera alerta');
select is(pg_temp.motivo(timestamptz '2027-01-04 08:10-03'), 'borda_da_escala', 'nada nos 15 primeiros minutos da escala');
select is(pg_temp.motivo(timestamptz '2027-01-04 17:50-03'), 'borda_da_escala', 'nem nos 15 últimos');
update nucleo.pessoa_ref set situacao = 'afastado' where chave_dp = 'dp-ficticio-leitor_sem';
select is(pg_temp.motivo(timestamptz '2027-01-04 10:00-03'), 'afastamento', 'pessoa afastada: só a situação é lida');
update nucleo.pessoa_ref set situacao = 'ativo' where chave_dp = 'dp-ficticio-leitor_sem';

-- No avaliador: a ocorrência suprimida fica gravada com o motivo e não pesa em lista nem em aviso.
select medida.gravar_valor('P12.F1.I01', (select setor_rec from t), 'agora', date '2027-01-04', date '2027-01-04', 20, 1, 'min', 'simulador', timestamptz '2027-01-04 20:00-03');
select alerta.avaliar(timestamptz '2027-01-04 20:01-03');
select is((select suprimida_por from alerta.ocorrencia where regra = 'A-P12-G3-01'), 'fora_da_escala', 'o avaliador grava suprimida_por na ocorrência');
select is((select string_agg(column_name, ',') from information_schema.columns where table_schema = 'alerta' and table_name = 'ocorrencia' and column_name like '%motivo%'),
          null, 'nenhuma coluna guarda motivo de afastamento');

select * from finish();
rollback;
