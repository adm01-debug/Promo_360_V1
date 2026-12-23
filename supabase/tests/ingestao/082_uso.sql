-- Etapa 082: contagem diária de chamadas de edge e do pg_net, e a projeção do mês contra o teto.
begin;
set local search_path = extensions, pg_catalog;

select plan(12);

update ingestao.fonte set tipos_aceitos = array['gravacao.concluida'] where codigo = 'fast';

-- 100 avisos de teste no dia 10 de um mês de 31 dias (meio-dia de São Paulo).
select ingestao.registrar_evento(('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid, 'fast', 'gravacao.concluida', '1', now(), null, '{}')
from generate_series(1, 100) n;
update ingestao.evento_recebido set recebido_em = timestamptz '2027-01-10 12:00:00-03';
insert into ingestao.execucao_coleta (fonte, pedido_net_id, disparada_em, resultado)
select 'fast', 900000 + n, timestamptz '2027-01-10 08:00:00-03' + make_interval(mins => n), 'ok' from generate_series(1, 30) n;
-- Coleta sem requisição (faltou a chave) não conta como pg_net.
insert into ingestao.execucao_coleta (fonte, disparada_em, resultado, erro) values ('fast', timestamptz '2027-01-10 09:00:00-03', 'erro_http', 'chave de leitura ausente');

select is(ingestao.registrar_uso(date '2027-01-10'), 310::bigint, 'projeção: 100 chamadas ÷ 10 dias corridos × 31 dias = 310');
select is((select chamadas_receber_aviso from ingestao.uso_diario where dia = date '2027-01-10'), 100,
          '100 eventos de teste geram chamadas_edge = 100 para receber-aviso');
select is((select requisicoes_pg_net from ingestao.uso_diario where dia = date '2027-01-10'), 30, 'pg_net: uma por coleta disparada');
select is((select chamadas_edge_no_mes || ' · ' || projecao_mes || ' · ' || pct_do_teto || ' · ' || acima_do_limite
           from ingestao.uso_diario where dia = date '2027-01-10'), '100 · 310 · 0.1 · false', 'acumulado, projeção, % do teto e marca de limite');

-- Repetição e aviso recusado também são chamadas; rodar de novo não soma em dobro.
select ingestao.registrar_evento('00000000-0000-4000-8000-000000000001', 'fast', 'gravacao.concluida', '1', now(), null, '{}');
select ingestao.registrar_evento('00000000-0000-4000-8000-00000000ffff', 'fast', 'tipo.fora_da_lista', '1', now(), null, '{}');
update ingestao.rejeitado set recebido_em = timestamptz '2027-01-10 13:00:00-03';
select ingestao.registrar_uso(date '2027-01-10');
select ingestao.registrar_uso(date '2027-01-10');
select is((select chamadas_receber_aviso from ingestao.uso_diario where dia = date '2027-01-10'), 102, 'repetição e recusado contam; recontar não duplica');

-- Dia seguinte sem chamadas: o acumulado do mês continua e a projeção cai.
select is(ingestao.registrar_uso(date '2027-01-11'), 287::bigint, 'dia 11: 102 ÷ 11 × 31 = 287');

-- O limite vem de config.limite_alerta e o teto de config.parametro: mudou lá, muda a marca.
select set_config('p360.motivo', 'teste do limite', true);
update config.parametro set valor = '300'::jsonb where chave = 'edge.teto_chamadas_mes';
select ingestao.registrar_uso(date '2027-01-11');
select is((select acima_do_limite from ingestao.uso_diario where dia = date '2027-01-11'), true, 'projeção 287 com teto 300 e limite 80%: acima do limite');
update config.limite_alerta set valor = 99 where regra_codigo = 'A-P13-G0-15' and nome_limite = 'chamadas de edge: percentual do teto do mês';
select ingestao.registrar_uso(date '2027-01-11');
select is((select acima_do_limite from ingestao.uso_diario where dia = date '2027-01-11'), false, 'limite subido para 99%: deixa de estar acima');

select is((select rowsecurity from pg_tables where schemaname = 'ingestao' and tablename = 'uso_diario'), true, 'RLS ligada em uso_diario');
select teste.criar_personagens();
select teste.entrar('leitor_sem');
select is((select count(*) from ingestao.uso_diario), 0::bigint, 'sem o painel 13: 0 linhas');
select throws_ok($$select ingestao.registrar_uso()$$, '42501', null, 'sessão de usuário não registra uso');
select teste.sair();
select teste.entrar('master');
select is((select count(*) from ingestao.uso_diario), 2::bigint, 'master (vê o painel 13) lê os dois dias');
select teste.sair();

select * from finish();
rollback;
