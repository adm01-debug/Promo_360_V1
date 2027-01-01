-- Etapa 247 · lote E094: registro de erro de tela sem dado pessoal e P13.F1.I05.
begin;
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(28);
select teste.criar_personagens();

select teste.entrar('master');
delete from alerta.ocorrencia;
delete from medida.valor_atual;
delete from ingestao.item_aceito;
delete from ingestao.ultimo_aplicado;
delete from ingestao.rejeitado;
delete from ingestao.execucao_coleta;
delete from ingestao.erro_da_tela;

-- Normal: grava sem dado pessoal e devolve contagem 1.
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 1, 'gravou um erro');
select is((select rota || ' ' || contagem from ingestao.erro_da_tela), '/painel/13 1', 'rota e contagem iniciais');

-- Repetido: o mesmo erro agrupa, sem enxurrada.
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 1, 'mesmo erro continua um registro');
select is((select contagem from ingestao.erro_da_tela), 3, 'contagem somou as repetições');

-- Outro erro e outra rota viram registros distintos.
select api.registrar_erro_da_tela(now(), '/painel/7', 'promessa_rejeitada', 'RangeError: fora', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 2, 'rota diferente cria registro próprio');

-- Rejeições: PII, segredo, tipo, rota e janela.
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'falha de a@b.com', 'teste-1', 1) $$, '22023', null, 'mensagem com @ é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'cpf 12345678901', 'teste-1', 1) $$, '22023', null, 'mensagem com CPF é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'Bearer token xyz', 'teste-1', 1) $$, '22023', null, 'mensagem com token é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/pessoa/abc', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'rota fora do formato é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(now() + interval '10 minutes', '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'horário no futuro é recusado');
select throws_ok($$ select api.registrar_erro_da_tela(now() - interval '8 days', '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'horário antigo demais é recusado');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'falha', 'teste-1', 0) $$, '22023', null, 'contagem zero é recusada');

-- Vazio/sem dado: limpa e confere que rodar_saude grava zero legítimo.
delete from ingestao.erro_da_tela;
select ingestao.rodar_saude();
select medida.recalcular();
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 0::numeric, 'sem erros grava zero');
select is((select estado || ' ' || unidade from medida.valor_atual where indicador = 'P13.F1.I05'), 'com_dado erros', 'zero legítimo chega ao painel');

-- Alerta fora do limite não abre.
select alerta.avaliar();
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P13-G0-17'), 0, 'sem erros o alerta não abre');

-- Erro no limite não abre (abaixo de 80).
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 79);
select ingestao.rodar_saude();
select medida.recalcular();
select alerta.avaliar();
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 79::numeric, 'soma os erros das últimas 24 horas');
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P13-G0-17'), 0, '79 erros ainda não abrem o alerta');

-- Exatamente no limite (80) ainda não abre, pois a comparação é estrita (>).
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select ingestao.rodar_saude();
select medida.recalcular();
select alerta.avaliar();
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 80::numeric, 'soma até 80 erros');
select is((select count(*)::integer from alerta.ocorrencia where regra = 'A-P13-G0-17'), 0, 'no limite 80 ainda não abre');

-- Acima do limite (81) abre em silêncio e não entrega aviso.
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select ingestao.rodar_saude();
select medida.recalcular();
select alerta.avaliar();
select is((select estado from alerta.ocorrencia where regra = 'A-P13-G0-17' and encerrada_em is null), 'silencio', '81 erros abrem o alerta em silêncio');
select is((select count(*)::integer from alerta.entrega where ocorrencia in (select id from alerta.ocorrencia where regra = 'A-P13-G0-17')), 0, 'e não manda aviso');

-- Limite por minuto: 200 registros novos na mesma janela de um minuto são aceitos; o 201º é recusado.
delete from ingestao.erro_da_tela;
do $$
declare v_i integer;
begin
  for v_i in 1..200 loop
    perform api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'erro ' || v_i, 'teste-1', 1);
  end loop;
end $$;
select is((select count(*)::integer from ingestao.erro_da_tela), 200, '200 registros por minuto são aceitos');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'erro 201', 'teste-1', 1) $$, '54000', null, 'o 201º em um minuto é recusado');

-- Sem permissão: outros perfis não chamam a RPC nem leem a tabela.
select teste.sair();
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '42501', null, 'anônimo não registra');
select teste.entrar('leitor_sem');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '42501', null, 'sem painel não registra');
select is((select count(*)::integer from ingestao.erro_da_tela), 0, 'sem painel não lê nenhum registro');
select teste.sair();
select teste.entrar('aal1');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '42501', null, 'sem as duas etapas não registra');
select is((select count(*)::integer from ingestao.erro_da_tela), 0, 'sem as duas etapas não lê nenhum registro');
select teste.sair();

select * from finish();
rollback;