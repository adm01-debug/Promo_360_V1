-- Etapa 105: desfecho lido da fonte e medição de cada regra.
begin;
set local search_path = extensions, pg_catalog;
select plan(11);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');

-- 10 ocorrências da mesma regra em janeiro/2027, abertas de hora em hora.
insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, aberta_em, encerrada_em, valor_observado, limite_usado, gravidade, estado, causa, fonte)
select 'A-P07-G0-01', medida.obter_recorte(), 7, 'empresa', timestamptz '2027-01-05 08:00-03' + make_interval(hours => n),
       timestamptz '2027-01-05 08:10-03' + make_interval(hours => n), 9, 5, 'critico', 'ativo',
       'causa-ficticia-' || n, 'simulador'
from generate_series(1, 10) n;

select is((select estado from alerta.qualidade_regra where regra = 'A-P07-G0-01'), 'desfecho_aguardando_implantacao',
          'sem nenhum desfecho lido: "desfecho aguardando implantação"');

-- 4 desfechos lidos: amostra pequena.
select alerta.registrar_desfecho('simulador', 'causa-ficticia-' || n, case when n <= 3 then 'descartado' else 'confirmado' end,
         timestamptz '2027-01-05 08:00-03' + make_interval(hours => n, mins => 30 * n),
         timestamptz '2027-01-05 08:00-03' + make_interval(hours => n, mins => 5 * n), n = 4)
from generate_series(1, 4) n;
select is((select estado || ' · ' || coalesce(taxa_alarme_falso_pct::text, 'sem taxa') from alerta.qualidade_regra where regra = 'A-P07-G0-01'),
          'historico_em_formacao · sem taxa', 'amostra pequena (4 com desfecho) devolve "histórico em formação", sem taxa');

-- Os 10 com desfecho, 3 descartados: 30%.
select alerta.registrar_desfecho('simulador', 'causa-ficticia-' || n, case when n in (5, 6) then 'erro_de_processo' when n = 7 then 'inconclusivo' else 'confirmado' end,
         timestamptz '2027-01-05 08:00-03' + make_interval(hours => n, mins => 30 * n),
         timestamptz '2027-01-05 08:00-03' + make_interval(hours => n, mins => 5 * n))
from generate_series(5, 10) n;
select is((select taxa_alarme_falso_pct from alerta.qualidade_regra where regra = 'A-P07-G0-01'), 30.0, '10 ocorrências com 3 descartadas dão taxa de 30%');
select is((select disparos || '/' || com_desfecho || '/' || descartados || '/' || confirmados || '/' || erros_de_processo || '/' || inconclusivos || '/' || sem_desfecho
           from alerta.qualidade_regra where regra = 'A-P07-G0-01'), '10/10/3/4/2/1/0', 'contagem por desfecho: 10 disparos, 3 descartados, 4 confirmados, 2 erros de processo, 1 inconclusivo');
select is((select min_ate_olhar_mediana || ' · ' || min_ate_olhar_pior_caso from alerta.qualidade_regra where regra = 'A-P07-G0-01'), '27.5 · 50.0',
          'tempo até olhar: mediana 27,5 min e pior caso 50 min');
select is((select min_ate_concluir_mediana || ' · ' || min_ate_concluir_pior_caso from alerta.qualidade_regra where regra = 'A-P07-G0-01'), '165.0 · 300.0',
          'tempo até concluir: mediana 165 min e pior caso 300 min');
select is((select estado from alerta.ocorrencia where causa = 'causa-ficticia-4'), 'desfecho', 'a ocorrência com desfecho lido muda de estado');
select is((select prova_preservada from alerta.ocorrencia where causa = 'causa-ficticia-4'), true, '"prova preservada" vem do sistema dono');
select is(alerta.registrar_desfecho('simulador', 'causa-inexistente', 'confirmado', now()), null, 'desfecho de causa desconhecida não grava nada');

-- Ninguém digita desfecho aqui.
select teste.entrar('master');
select throws_ok($$ select alerta.registrar_desfecho('simulador', 'causa-ficticia-1', 'confirmado', now()) $$, '42501', null, 'nem o master grava desfecho pela sessão');
select throws_ok($$ update alerta.ocorrencia set desfecho = 'confirmado' $$, '42501', null, 'nem por UPDATE direto');
select teste.sair();

select * from finish();
rollback;
