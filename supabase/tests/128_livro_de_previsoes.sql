-- Etapas 216 e 218: o livro de previsões do Fator X entra pelo contrato, não é sobrescrito e só aparece para quem vê o painel.
begin;
set local search_path = extensions, pg_catalog;
select plan(27);
select teste.criar_personagens();

create function pg_temp.prev(p jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('codigo', 'PRV-01', 'horizonte', 'mes', 'data_previsao', current_date, 'alvo_fim', current_date + 10, 'valor', 100, 'unidade', 'BRL',
    'faixa_min', 80, 'faixa_max', 130, 'fato', 60, 'estimado', 40, 'selo', 'estimativa-simples', 'metodo', 'carteira ponderada') || p $$;
create function pg_temp.acerto(p jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('codigo', 'PRV-01', 'horizonte', 'mes', 'medido_em', current_date, 'degrau', 'm3', 'medicoes', 6, 'erro_pct', 9, 'vies_pct', 3,
    'faixa_dentro', 5, 'faixa_total', 6, 'ganho_sobre_simples', 0.8) || p $$;
create function pg_temp.receber(p_previsoes jsonb, p_acertos jsonb default null, p_fonte text default 'fatorx') returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint; v text; v_g text := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"');
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200, (jsonb_build_object('contrato_versao', '1.3', 'fonte', p_fonte,
    'gerado_em', v_g, 'sinal_de_vida', v_g, 'itens', '[]'::jsonb) || jsonb_strip_nulls(jsonb_build_object('previsoes', p_previsoes, 'acertos', p_acertos)))::text, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http) values (p_fonte, v_pedido, clock_timestamp(), 200) returning id into v_id;
  v := ingestao.processar_carga(v_id);
  return v || coalesce(' ' || (select string_agg(r.motivo || ':' || r.campo, ',' order by r.id) from ingestao.rejeitado r where r.execucao_id = v_id), '');
end $$;
create function pg_temp.ve(p_painel integer) returns text language sql as $$
  select coalesce(string_agg(codigo || '=' || situacao || coalesce(':' || valor, ''), ' '), '-') from api.previsoes(p_painel) $$;
grant execute on function pg_temp.ve(integer) to authenticated;

select teste.entrar('master');
select is((select count(*) from previsao.catalogo), 20::bigint, 'as 20 previsões aprovadas');
select is(pg_temp.ve(1), 'PRV-01=aguardando_implantacao PRV-10=aguardando_implantacao PRV-18=aguardando_implantacao', 'sem o Fator X ligado: aguardando, sem número');
select teste.sair();

select is(pg_temp.receber(jsonb_build_array(pg_temp.prev(jsonb_build_object('data_previsao', current_date - 1, 'valor', 90))), jsonb_build_array(pg_temp.acerto())), 'ok', 'a primeira leitura entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev())), 'ok', 'a do dia seguinte entra ao lado');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"valor":999}'))), 'ok', 'repetição do mesmo dia é aceita…');
select is((select string_agg(valor::text, ',' order by data_previsao) from previsao.leitura), '90,100', '…e não troca nem duplica o que já estava');
select throws_ok('update previsao.leitura set valor = 1', '55000', null, 'alterar é recusado');
select throws_ok('delete from previsao.leitura', '55000', null, 'apagar é recusado');
select throws_ok('delete from previsao.acerto', '55000', null, 'o acerto também não se apaga');

-- O que não serve é recusado sozinho, com o motivo.
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"codigo":"PRV-99"}'), pg_temp.prev('{"horizonte":"30d"}'))), 'ok codigo_desconhecido:previsoes', 'código que não existe: só ele fica de fora');
select is((select count(*) from previsao.leitura where horizonte = '30d'), 1::bigint, 'o vizinho certo entrou');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"horizonte":"60d","faixa_min":null,"faixa_max":null}'))), 'ok esquema_invalido:previsoes', 'estimativa sem faixa não entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"horizonte":"60d","selo":"baseada-em-fatos"}'))), 'ok esquema_invalido:previsoes', 'fato com faixa não entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"horizonte":"60d","valor":"100"}'))), 'ok esquema_invalido:previsoes', 'número como texto não entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"horizonte":"60d","valor":null}'))), 'ok esquema_invalido:previsoes', 'sem número e sem dizer quanto falta não entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"horizonte":"60d","vendedor":"x"}'))), 'ok dado_proibido:previsoes', 'campo fora do contrato não entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"horizonte":"60d","empresa":"nao-existe"}'))), 'ok chave_nao_casa:empresa', 'empresa fora do cadastro não entra');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"horizonte":"60d"}')), null, 'champions'), 'ok dado_proibido:previsoes', 'só o Fator X escreve no livro');
select is(pg_temp.receber(jsonb_build_array(pg_temp.prev('{"codigo":"PRV-10","valor":null,"faixa_min":null,"faixa_max":null,"meses_que_faltam":2}'))), 'ok', 'histórico em formação diz quanto falta');

select teste.entrar('master');
select is((select valor || ' · ' || valor_anterior || ' · ' || erro_pct from api.previsoes(1) where codigo = 'PRV-01' and horizonte = 'mes'), '100 · 90 · 9', 'a tela lê o último dia, o de antes e o acerto');
select is((select situacao || ' ' || meses_que_faltam from api.previsoes(4) where codigo = 'PRV-10'), 'historico_em_formacao 2', 'sem número: o estado e o que falta');
select is((select situacao || ' ' || pior_que_simples from api.previsao_confianca() where codigo = 'PRV-01'), 'pronto false', 'acerto com seis medições');
select teste.sair();
select is(pg_temp.receber(null, jsonb_build_array(pg_temp.acerto('{"codigo":"PRV-10","medicoes":2}'), pg_temp.acerto('{"codigo":"PRV-08","ganho_sobre_simples":1.2}'))), 'ok', 'acertos sem previsões também entram');
select teste.entrar('master');
select is((select string_agg(codigo || ' ' || situacao || ' ' || pior_que_simples, ', ') from api.previsao_confianca() where codigo in ('PRV-08', 'PRV-10')),
          'PRV-08 pronto true, PRV-10 historico_em_formacao false', 'pior que a conta simples aparece; duas medições ainda não valem');
select teste.sair();

-- leitor_sem não vê o painel 1; aal1 não passou pela segunda etapa.
select teste.entrar('leitor_sem');
select is(pg_temp.ve(1) || (select count(*) from previsao.leitura) || (select count(*) from api.previsao_confianca()), '-00', 'quem não vê o painel não vê a previsão, nem direto na tabela');
select teste.sair();
select teste.entrar('aal1');
select is(pg_temp.ve(1) || (select count(*) from previsao.leitura) || (select count(*) from previsao.catalogo), '-00', 'sem a segunda etapa: nada');
select teste.sair();
select is((select count(*) from cron.job where jobname like '%previs%'), 0::bigint, 'nenhuma rotina a mais: o livro vem na coleta do Fator X');
select * from finish();
rollback;
