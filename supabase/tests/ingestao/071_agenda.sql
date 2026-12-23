-- Etapa 071: a agenda do pg_cron acompanha as fontes ativas, sem duplicar.
-- (O teste de 10 minutos com duas fontes de verdade está em docs/validacao/idade-do-dado.md.)
begin;
set local search_path = extensions, pg_catalog;

select plan(11);

select is((select count(*) from cron.job where jobname like 'coleta-%'), 0::bigint, 'sem fonte ativa não há rotina de coleta');

insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio, deslocamento_s) values
  ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/a', true, now(), 'em_implantacao', 0),
  ('simulador2', 'Simulador local 2', 'teste', 'http://127.0.0.1:9/b', true, now(), 'em_implantacao', 5),
  ('simulador3', 'Simulador desligado', 'teste', 'http://127.0.0.1:9/c', false, null, 'aguardando_implantacao', 10);

select is((select string_agg(jobname, ', ' order by jobname) from cron.job where jobname like 'coleta-%'),
          'coleta-simulador, coleta-simulador2', 'as rotinas são as das fontes ativas');
select is((select distinct schedule from cron.job where jobname like 'coleta-%'), '* * * * *', 'toda rotina de coleta roda a cada minuto');
select is((select command from cron.job where jobname = 'coleta-simulador'),
          $$begin; select ingestao.rodar_coleta('simulador'); commit; select ingestao.aguardar_coleta('simulador');$$,
          'a rotina recolhe, valida, dispara, confirma e espera a resposta');

select is(ingestao.agendar_coletas(), 2, 'agendar de novo devolve as mesmas 2 fontes');
select is(ingestao.agendar_coletas(), 2, 'e mais uma vez');
select is((select count(*) from cron.job where jobname like 'coleta-%'), 2::bigint, 'rodar agendar_coletas várias vezes não duplica rotina');

update ingestao.fonte set ativa = false where codigo = 'simulador2';
select is((select string_agg(jobname, ', ') from cron.job where jobname like 'coleta-%'), 'coleta-simulador',
          'fonte desativada some da agenda na mesma hora');

update ingestao.fonte set intervalo_s = 300 where codigo = 'simulador';
select is((select schedule from cron.job where jobname = 'coleta-simulador'), '*/5 * * * *', 'intervalo maior muda a agenda da fonte');

delete from ingestao.fonte where codigo = 'simulador';
select is((select count(*) from cron.job where jobname like 'coleta-%'), 0::bigint, 'fonte removida leva a rotina junto');

select is((select count(*) from cron.job where jobname = 'coleta-promo360'), 0::bigint, 'a fonte interna nunca tem rotina de coleta');

select * from finish();
rollback;
