-- Etapa 098: fase de silêncio.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(11);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;
-- A rotina do banco já pode ter marcado o começo (há teste que liga uma fonte e confirma a transação), e ele
-- só é marcado uma vez: sem zerar aqui, o prazo não vence e o item de atenção não nasce.
update alerta.fase_silencio set inicio = null, fim_minimo = null, fim_maximo = null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '40 days', 'em_implantacao');
create temp table t as select medida.obter_recorte() as recorte;
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'limite_simples', quando_avisar = 'na_hora', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
update alerta.regra set indicador = 'P12.F1.I01', tipo = 'limite_simples', comparacao = 'maior_igual' where codigo = 'A-P12-G9-01';
select set_config('p360.motivo', 'teste da etapa 098', true);
update config.limite_alerta set valor = 5 where regra_codigo = 'A-P07-G0-01' and nome_limite = 'limite principal';
insert into config.limite_alerta (regra_codigo, nome_limite, valor, fonte) values ('A-P12-G9-01', 'limite principal', 1, 'teste');

select is((select string_agg(r.nome, ' · ' order by r.codigo) from alerta.regra r where r.seguranca_fisica),
          'Máquina de gravação em uso sem operador · Acionamento de pânico', 'as 2 regras de segurança física, pelos nomes');
select is((select count(*)::integer from alerta.fase_silencio where estado = 'liberada'), 2, 'só elas nascem liberadas');
select is((select count(*)::integer from alerta.fase_silencio where estado = 'silencio'), 272, 'as outras 272 nascem em silêncio');

select medida.gravar_valor('P07.F1.I01', (select recorte from t), 'agora', current_date, current_date, 9, 5, null, 'simulador', now());
select medida.gravar_valor('P12.F1.I01', (select recorte from t), 'agora', current_date, current_date, 1, 1, null, 'simulador', now());
select alerta.atualizar_silencio();
select alerta.avaliar();
select is((select estado || '/' || gravidade from alerta.ocorrencia where regra = 'A-P07-G0-01'), 'silencio/critico', 'ocorrência de regra em silêncio nasce no estado silêncio');
select is((select count(*)::integer from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P07-G0-01'), 0,
          'e não cria linha em alerta.entrega');
select is((select count(*)::integer from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P12-G9-01'), 1,
          'a regra de segurança física avisa desde o primeiro dia');
select is((select (fim_minimo - inicio) || '/' || (fim_maximo - inicio) from alerta.fase_silencio where regra = 'A-P07-G0-01'), '14/28',
          'prazos de 2 e 4 semanas a partir do dia em que a fonte foi ligada');

-- Fonte ligada há 40 dias: o prazo máximo venceu. Continua em silêncio e vira item de atenção.
select is((select estado from alerta.fase_silencio where regra = 'A-P07-G0-01'), 'silencio', 'regra vencida sem decisão segue em silêncio');
select is((select count(*)::integer from alerta.atencao where causa = 'silencio-vencido:A-P07-G0-01' and resolvido_em is null), 1,
          'e gera item em "Precisa da sua atenção"');

select teste.entrar('coordenador');
select throws_ok($$ select alerta.decidir_silencio('A-P07-G0-01', 'liberada', 'tentativa de quem não é master') $$, '42501', null,
                 'liberação por usuário que não é master falha');
select teste.sair();
select teste.entrar('master');
select alerta.decidir_silencio('A-P07-G0-01', 'liberada', 'liberada no teste da etapa 098');
select teste.sair();
select is((select f.estado || '/' || (select count(*) from config.historico_alteracao h where h.tabela = 'alerta.fase_silencio' and h.registro = 'A-P07-G0-01' and h.motivo = 'liberada no teste da etapa 098')
           from alerta.fase_silencio f where f.regra = 'A-P07-G0-01'), 'liberada/1', 'o master libera, e a decisão fica no histórico com o motivo');

select * from finish();
rollback;
