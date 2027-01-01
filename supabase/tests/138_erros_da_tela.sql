-- Etapa 247 · lote F11-1: registro de erro de tela sem dado pessoal e P13.F1.I05.
begin;
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(41);
select teste.criar_personagens();

delete from alerta.ocorrencia;
delete from medida.valor_atual;
delete from ingestao.item_aceito;
delete from ingestao.ultimo_aplicado;
delete from ingestao.rejeitado;
delete from ingestao.execucao_coleta;
-- Contexto: o grupo guarda a hora do recebimento (hora cheia). Para o teste não depender da virada de hora real, usa-se um horário fixo no passado recente.
select set_config('teste.agora', to_char(date_trunc('hour', now()) - interval '3 hours', 'YYYY-MM-DD"T"HH24:MI:SS'), false);
delete from ingestao.erro_da_tela;

select teste.entrar('master');

-- Normal: grava sem dado pessoal e devolve contagem 1.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 1, 'gravou um erro');
select is((select rota || ' ' || contagem from ingestao.erro_da_tela), '/painel/13 1', 'rota e contagem iniciais');

-- Repetido: o mesmo erro agrupa, sem enxurrada.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 1, 'mesmo erro continua um registro');
select is((select contagem from ingestao.erro_da_tela), 3, 'contagem somou as repetições');

-- Outro erro e outra rota viram registros distintos.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/7', 'promessa_rejeitada', 'RangeError: fora', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 2, 'rota diferente cria registro próprio');

-- Rejeições: PII, segredo, tipo, rota e janela.
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'falha de a@b.com', 'teste-1', 1) $$, '22023', null, 'mensagem com @ é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'cpf 12345678901', 'teste-1', 1) $$, '22023', null, 'mensagem com CPF é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'Bearer token xyz', 'teste-1', 1) $$, '22023', null, 'mensagem com token é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/Pessoa/ABC', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'rota fora do formato é recusada');
select throws_ok($$ select api.registrar_erro_da_tela(date_trunc('hour', now()) + interval '2 hours', '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'horário no futuro é recusado');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz - interval '8 days', '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '22023', null, 'horário antigo demais é recusado');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'falha', 'teste-1', 0) $$, '22023', null, 'contagem zero é recusada');

-- Vazio/sem dado: limpa e confere que rodar_saude grava zero legítimo.
select teste.sair();
delete from ingestao.erro_da_tela;
select ingestao.rodar_saude();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 0::numeric, 'sem erros grava zero');
select is((select estado || ' ' || unidade from medida.valor_atual where indicador = 'P13.F1.I05'), 'com_dado erros', 'zero legítimo chega ao painel');

-- Abaixo de 80: soma só os erros das últimas 24 horas.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 79);
select teste.sair();
select ingestao.rodar_saude();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 79::numeric, 'soma os erros das últimas 24 horas');

-- 80 erros: soma até 80.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select teste.sair();
select ingestao.rodar_saude();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 80::numeric, 'soma os erros das últimas 24 horas até 80');

-- 81 erros: chega ao painel.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'TypeError: falha', 'teste-1', 1);
select teste.sair();
select ingestao.rodar_saude();
select medida.recalcular();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 81::numeric, 'soma os erros das últimas 24 horas até 81');
select is((select estado || ' ' || valor::text from medida.valor_atual where indicador = 'P13.F1.I05'), 'com_dado 81', 'valor chega ao painel');
-- >>> consertos #105: hora cheia, sem teto e janela de 24 h
-- Hora cheia: o grupo guarda a hora do recebimento; as repetições do mesmo erro seguem no mesmo grupo.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/7', 'promessa_rejeitada', 'RangeError: fora', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 2, 'erros diferentes viram grupos distintos');
select is((select count(*)::integer from ingestao.erro_da_tela where hora = date_trunc('hour', now())), 2, 'cada grupo guarda a hora cheia do recebimento');
select is((select count(*)::integer from ingestao.erro_da_tela where hora <> date_trunc('hour', ultima_vez_em)), 0, 'hora do grupo é a hora cheia');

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
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'erro 201', 'teste-1', 1) $$, '54000', null, 'o 201º em um minuto é recusado');

-- Sem teto: a contagem do grupo soma o total real, mesmo acima de 1000.
select teste.sair();
delete from ingestao.erro_da_tela;
select teste.entrar('master');
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'enxurrada', 'teste-1', 1000);
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'enxurrada', 'teste-1', 1);
select is((select count(*)::integer from ingestao.erro_da_tela), 1, 'acima de 1000 o grupo continua um registro');
select is((select contagem from ingestao.erro_da_tela), 1001, 'contagem do grupo não tem teto');
select teste.sair();
select ingestao.rodar_saude();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 1001::numeric, 'soma das últimas 24 h passa de 1000');

-- Mais de 24 h: grupo com hora antiga não entra na soma.
select teste.sair();
update ingestao.erro_da_tela set hora = now() - interval '25 hours', ultima_vez_em = now() - interval '25 hours';
select ingestao.rodar_saude();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 0::numeric, 'grupo com mais de 24 h fica fora da soma');
-- Vazio.
select teste.sair();
delete from ingestao.erro_da_tela;
select ingestao.rodar_saude();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 0::numeric, 'sem erros volta a somar zero');

-- Hora atual e hora antiga juntas: soma só a atual.
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'agora', 'teste-1', 7);
select teste.sair();
insert into ingestao.erro_da_tela (recebido_em, ocorrido_em, rota, tipo, mensagem, versao, contagem, ultima_vez_em, hora)
values (now() - interval '30 hours', now() - interval '30 hours', '/painel/13', 'erro_js', 'antigo', 'teste-1', 500, now() - interval '30 hours', date_trunc('hour', now() - interval '30 hours'));
select ingestao.rodar_saude();
select teste.entrar('master');
select is((select valor from ingestao.item_aceito where codigo = 'P13.F1.I05' order by id desc limit 1), 7::numeric, 'soma só o grupo dentro das últimas 24 h');
select teste.sair();

-- O grupo enche dentro da mesma hora e a contagem continua subindo.
select teste.entrar('master');
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'agora', 'teste-1', 1000);
select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'agora', 'teste-1', 1);
select is((select contagem from ingestao.erro_da_tela where mensagem = 'agora'), 1008, 'contagem do grupo soma além de 1000');
select is((select count(*)::integer from ingestao.erro_da_tela where mensagem = 'agora'), 1, 'mesmo grupo na mesma hora');
select is((select contagem from ingestao.erro_da_tela where mensagem = 'antigo'), 500, 'grupo antigo não muda');
select is((select count(*)::integer from ingestao.erro_da_tela where hora <> date_trunc('hour', hora)), 0, 'hora sempre é hora cheia');
select teste.sair();
select throws_like($$ insert into ingestao.erro_da_tela (recebido_em, ocorrido_em, rota, tipo, mensagem, versao, contagem, ultima_vez_em, hora) values (now(), now(), '/painel/13', 'erro_js', 'zero', 'teste-1', 0, now(), date_trunc('hour', now())) $$, '%contagem%', 'contagem zero é recusada pela tabela');
select teste.entrar('master');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'limite', 'teste-1', 1001) $$, '22023', null, 'contagem acima de 1000 na chamada é recusada');
select is((select count(*)::integer from ingestao.erro_da_tela where mensagem = 'limite'), 0, 'chamada recusada não grava nada');
-- <<< consertos #105
-- Sem permissão: outros perfis não chamam a RPC nem leem a tabela.
select teste.sair();
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '42501', null, 'anônimo não registra');
select teste.entrar('leitor_sem');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '42501', null, 'sem painel não registra');
select is((select count(*)::integer from ingestao.erro_da_tela), 0, 'sem painel não lê nenhum registro');
select teste.sair();
select teste.entrar('aal1');
select throws_ok($$ select api.registrar_erro_da_tela(current_setting('teste.agora')::timestamptz, '/painel/13', 'erro_js', 'falha', 'teste-1', 1) $$, '42501', null, 'sem as duas etapas não registra');
select is((select count(*)::integer from ingestao.erro_da_tela), 0, 'sem as duas etapas não lê nenhum registro');
select teste.sair();

select * from finish();
rollback;
