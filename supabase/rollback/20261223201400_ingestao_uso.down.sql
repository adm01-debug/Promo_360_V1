-- Desfaz 20261223201400_ingestao_uso.sql. PERDE o histórico diário de uso (recontável só enquanto as
-- tabelas de passagem guardarem os dias).
drop function if exists ingestao.registrar_uso(date);
drop table if exists ingestao.uso_diario;
select set_config('p360.motivo', 'reversão da etapa 082', false);
delete from config.limite_alerta where regra_codigo = 'A-P13-G0-15' and nome_limite = 'chamadas de edge: percentual do teto do mês';
delete from config.parametro where chave = 'edge.teto_chamadas_mes';
select set_config('p360.motivo', '', false);
