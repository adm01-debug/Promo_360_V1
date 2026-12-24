-- Correções do motor: supressão e silêncio são revistos enquanto a ocorrência está aberta; leitura velha ou
-- de outro período não vale; a confirmação por tempo não atravessa buraco de dado.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(14);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from alerta.sinal_critico; delete from medida.serie_diaria; delete from medida.valor_atual; delete from medida.estado_semaforo;
update alerta.regra set indicador = null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
create temp table t as select medida.obter_recorte() as geral,
  medida.obter_recorte(p_setor => (select s.chave_origem from nucleo.setor s join nucleo.pessoa_ref p on p.setor_id = s.id where p.chave_dp = 'dp-ficticio-leitor_sem')) as setor;
select set_config('p360.motivo', 'teste das correções do motor', true);
create function pg_temp.ler(p_codigo text, p_recorte bigint, p_valor numeric, p_quando timestamptz, p_tipo text default 'agora',
                            p_ini date default null, p_fim date default null) returns void language sql as $$
  select medida.gravar_valor(p_codigo, p_recorte, p_tipo, coalesce(p_ini, (p_quando at time zone 'America/Sao_Paulo')::date),
                             coalesce(p_fim, (p_quando at time zone 'America/Sao_Paulo')::date), p_valor, 20, null, 'simulador', p_quando);
$$;
create function pg_temp.abertas(p_regra text) returns integer language sql as $$
  select count(*)::integer from alerta.ocorrencia where regra = p_regra and encerrada_em is null;
$$;

-- 1. Supressão revista: aberta fora da escala, o contexto cai no dia seguinte e o aviso sai.
update medida.indicador set unidade = 'min' where codigo = 'P12.F1.I01';
update alerta.regra set indicador = 'P12.F1.I01', tipo = 'limite_simples', comparacao = 'maior', nivel = 'setor', seguranca_fisica = true where codigo = 'A-P12-G3-01';
update config.limite_alerta set valor = 3 where regra_codigo = 'A-P12-G3-01' and nome_limite = 'limite principal';
update alerta.fase_silencio set estado = 'liberada' where regra = 'A-P12-G3-01';
select pg_temp.ler('P12.F1.I01', (select setor from t), 20, timestamptz '2027-01-04 20:00-03');
select alerta.avaliar(timestamptz '2027-01-04 20:01-03');
select is((select suprimida_por || ' · ' || (select count(*) from alerta.entrega) from alerta.ocorrencia where regra = 'A-P12-G3-01'),
          'fora_da_escala · 0', 'aberta fora da escala: suprimida e sem aviso');
select alerta.avaliar(timestamptz '2027-01-05 10:00-03');
select is((select suprimida_por from alerta.ocorrencia where regra = 'A-P12-G3-01'), 'fora_da_escala', 'leitura de ontem não derruba a supressão de manhã');
select pg_temp.ler('P12.F1.I01', (select setor from t), 20, timestamptz '2027-01-05 10:00-03');
select alerta.avaliar(timestamptz '2027-01-05 10:01-03');
select is((select coalesce(suprimida_por, 'nenhuma') from alerta.ocorrencia where regra = 'A-P12-G3-01'), 'nenhuma', 'a supressão cai quando o contexto muda');
select ok((select count(*) from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P12-G3-01') > 0,
          'e o aviso entra na fila');
select is((select count(*)::integer from alerta.sinal_critico), 1, 'e o sinal do canal em tempo real sai');
-- Alerta já válido não passa a ser suprimido depois.
select pg_temp.ler('P12.F1.I01', (select setor from t), 20, timestamptz '2027-01-05 20:00-03');
select alerta.avaliar(timestamptz '2027-01-05 20:01-03');
select is((select coalesce(suprimida_por, 'nenhuma') from alerta.ocorrencia where regra = 'A-P12-G3-01'), 'nenhuma', 'alerta que já valia não some por contexto');

-- 2. Liberar a regra em silêncio ativa a ocorrência aberta.
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'limite_simples', comparacao = 'maior', confirmacao_min = null, quando_avisar = 'na_hora' where codigo = 'A-P07-G0-01';
update config.limite_alerta set valor = 5 where regra_codigo = 'A-P07-G0-01' and nome_limite = 'limite principal';
update alerta.fase_silencio set estado = 'silencio' where regra = 'A-P07-G0-01';
select pg_temp.ler('P07.F1.I01', (select geral from t), 9, timestamptz '2027-01-05 10:00-03');
select alerta.avaliar(timestamptz '2027-01-05 10:01-03');
update alerta.fase_silencio set estado = 'liberada' where regra = 'A-P07-G0-01';
select alerta.avaliar(timestamptz '2027-01-05 10:02-03');
select is((select estado || ' · ' || (select count(*) from alerta.entrega e where e.ocorrencia = o.id) from alerta.ocorrencia o where regra = 'A-P07-G0-01'),
          'ativo · 1', 'liberada: a ocorrência aberta fica ativa e entra na fila');

-- 3. Valor velho ou de outro período não dispara nem pinta.
update alerta.regra set indicador = 'P07.F1.I02', tipo = 'limite_simples', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-02';
update config.limite_alerta set valor = 5 where regra_codigo = 'A-P07-G0-02' and nome_limite = 'limite principal';
select pg_temp.ler('P07.F1.I02', (select geral from t), 9, timestamptz '2027-01-02 10:00-03');
select alerta.avaliar(timestamptz '2027-01-05 10:00-03');
select is(pg_temp.abertas('A-P07-G0-02'), 0, 'leitura de três dias atrás não abre alerta');
select pg_temp.ler('P07.F1.I02', (select geral from t), 9, timestamptz '2027-01-05 09:00-03', 'mes', date '2026-12-01', date '2026-12-31');
delete from medida.valor_atual where indicador = 'P07.F1.I02' and periodo_tipo = 'agora';
select alerta.avaliar(timestamptz '2027-01-05 10:00-03');
select is(pg_temp.abertas('A-P07-G0-02'), 0, 'leitura do mês passado, mesmo recém-gerada, não abre alerta');

delete from alerta.ocorrencia;   -- alerta crítico aberto pintaria de vermelho por si
update medida.indicador set sentido = 'maior_melhor' where codigo = 'P01.F5.I07';
insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P01.F5.I07', 'kpi', '2027-01', 10);
select pg_temp.ler('P01.F5.I07', (select geral from t), 50, timestamptz '2027-01-02 10:00-03');
select medida.calcular_semaforo(timestamptz '2027-01-05 10:00-03');
select is((select cor::text || ' · ' || motivo from medida.estado_semaforo where painel = 7 and empresa = 'todas'),
          'cinza · sem dado: a última leitura do número-chave venceu', 'semáforo não pinta com leitura vencida');
select pg_temp.ler('P01.F5.I07', (select geral from t), 50, timestamptz '2027-01-05 09:30-03');
select medida.calcular_semaforo(timestamptz '2027-01-05 10:00-03');
select is((select valor::integer from medida.estado_semaforo where painel = 7 and empresa = 'todas'), 50, 'leitura recente volta a valer');

-- 15. Confirmação de 30 minutos não atravessa buraco de dado.
update alerta.regra set indicador = 'P07.F1.I06', tipo = 'limite_simples', comparacao = 'maior', confirmacao_min = 30 where codigo = 'A-P07-G0-06';
update config.limite_alerta set valor = 5 where regra_codigo = 'A-P07-G0-06' and nome_limite = 'limite principal';
select pg_temp.ler('P07.F1.I06', (select geral from t), 9, timestamptz '2027-01-05 10:00-03');
select alerta.avaliar(timestamptz '2027-01-05 10:00-03');
select pg_temp.ler('P07.F1.I06', (select geral from t), null, timestamptz '2027-01-05 10:05-03');
select alerta.avaliar(timestamptz '2027-01-05 10:05-03');
select pg_temp.ler('P07.F1.I06', (select geral from t), 9, timestamptz '2027-01-05 10:40-03');
select alerta.avaliar(timestamptz '2027-01-05 10:40-03');
select is(pg_temp.abertas('A-P07-G0-06'), 0, 'buraco de dado zera a contagem da confirmação');
select alerta.avaliar(timestamptz '2027-01-05 11:30-03');
select is(pg_temp.abertas('A-P07-G0-06'), 0, 'intervalo sem nenhuma avaliação também zera');
select alerta.avaliar(timestamptz '2027-01-05 11:30-03' + make_interval(mins => n)) from generate_series(1, 30) n;
select is(pg_temp.abertas('A-P07-G0-06'), 1, 'condição mantida por 30 minutos seguidos abre');

select * from finish();
rollback;
