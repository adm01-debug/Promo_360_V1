-- Etapa 247 · lote F11-1: registro de erro de tela sem dado pessoal e P13.F1.I05.
begin;
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(25);
select teste.criar_personagens();

delete from alerta.ocorrencia;
delete from medida.valor_atual;
delete from ingestao.item_aceito;
delete from ingestao.ultimo_aplicado;
delete from ingestao.rejeitado;
delete from ingestao.execucao_coleta;
delete from ingestao.erro_da_tela;

select teste.entrar('master');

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
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/Pessoa/ABC', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'rota fora do formato é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(now() + interval '10 minutes', '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'horário no futuro é recusado');
select throws_ok($$ select api.registrar_erro_da_tela(now() - interval '8 days', '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'horário antigo demais é recusado');
select throws_ok($$ select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'falha', 'teste-1', 0) $$, '22023', null, 'contagem zero é recusada');

-- Vazio/sem dado: limpa e confere que rodar_saude grava zero legítimo.
select teste.sair();
delete from ingestao.erro_da_tela;
select teste.entrar('master');
select teste.sair();
select ingestao.rodar_saude();
select teste.entrar('master');
select teste.sair();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 0::numeric, 'sem erros grava zero');
select is((select estado || ' ' || unidade from medida.valor_atual where indicador = 'P13.F1.I05'), 'com_dado erros', 'zero legítimo chega ao painel');

-- Abaixo de 80: soma só os erros das últimas 24 horas.
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 79);
select teste.sair();
select ingestao.rodar_saude();
select teste.entrar('master');
select teste.sair();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 79::numeric, 'soma os erros das últimas 24 horas');

-- 80 erros: soma até 80.
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select teste.sair();
select ingestao.rodar_saude();
select teste.entrar('master');
select teste.sair();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 80::numeric, 'soma até 80 erros');

-- 81 erros: chega ao painel.
select api.registrar_erro_da_tela(now(), '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select teste.sair();
select ingestao.rodar_saude();
select teste.entrar('master');
select teste.sair();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 81::numeric, 'soma os erros das últimas 24 horas até 81');
select is((select estado || ' ' || valor::text from medida.valor_atual where indicador = 'P13.F1.I05'), 'com_dado 81', 'valor chega ao painel');
-- Limite por minuto: 200 registros novos na mesma janela de um minuto são aceitos; o 201º é recusado.
select teste.sair();
delete from ingestao.erro_da_tela;
select teste.entrar('master');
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
