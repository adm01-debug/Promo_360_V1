-- Caso 07 · as duas regras de segurança física avisam desde o primeiro dia, sem fase de silêncio.
-- Decisão que prova: Q67 (exceção: máquina de gravação em uso sem operador e acionamento de pânico).
begin;
set local search_path = extensions, pg_catalog;
select plan(4);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');   -- ligada hoje: primeiro dia
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
create temp table t as select medida.obter_recorte() as recorte;
update alerta.regra set indicador = 'P12.F1.I01', tipo = 'limite_simples', comparacao = 'maior_igual' where codigo = 'A-P12-G9-01';
update alerta.regra set indicador = 'P07.F1.I01', tipo = 'limite_simples', quando_avisar = 'na_hora', comparacao = 'maior', confirmacao_min = null where codigo = 'A-P07-G0-01';
select set_config('p360.motivo', 'caso 07 do motor', true);
insert into config.limite_alerta (regra_codigo, nome_limite, valor, fonte) values ('A-P12-G9-01', 'limite principal', 1, 'teste')
on conflict do nothing;
update config.limite_alerta set valor = 5 where regra_codigo = 'A-P07-G0-01' and nome_limite = 'limite principal';
select medida.gravar_valor('P12.F1.I01', (select recorte from t), 'agora', current_date, current_date, 1, 1, null, 'simulador', now());
select medida.gravar_valor('P07.F1.I01', (select recorte from t), 'agora', current_date, current_date, 9, 20, null, 'simulador', now());
select alerta.atualizar_silencio();
select alerta.avaliar();

select is((select string_agg(nome, ' · ' order by codigo) from alerta.regra where seguranca_fisica),
          'Máquina de gravação em uso sem operador · Acionamento de pânico', 'as duas regras de segurança física, pelo nome');
select is((select estado from alerta.ocorrencia where regra = 'A-P12-G9-01'), 'ativo', 'acionamento de pânico no primeiro dia: ocorrência ativa, não em silêncio');
select is((select count(*)::integer from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P12-G9-01'), 1,
          'e o aviso entra na fila no mesmo instante');
select is((select count(*)::integer from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P07-G0-01'), 0,
          'a regra comum, no mesmo dia, não avisa ninguém');

select * from finish();
rollback;
