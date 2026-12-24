-- Etapa 102 · lote F4-5 · resumo diário passa a sair às 7h de São Paulo (decisão do dono em 24/12/2026).
-- O pg_cron roda em UTC e o Brasil não tem horário de verão: 10:00 UTC. O nome da rotina (resumo-8h) e o
-- modo `resumo_8h` são identificadores e continuam os mesmos.
-- Verificação: 20261226000000_resumo_as_7h.verify.sql · Reversão: supabase/rollback/20261226000000_resumo_as_7h.down.sql
select cron.schedule('resumo-8h', '0 10 * * 1-5', 'select alerta.preparar_resumo();');
comment on table alerta.resumo_enviado is 'Um registro por dia do resumo diário (7h de São Paulo): enfileirado (com quantas entregas) ou não enviado, com o motivo.';
