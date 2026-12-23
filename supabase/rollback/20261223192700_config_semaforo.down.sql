-- Desfaz 20261223192700_config_semaforo.sql.
select set_config('p360.motivo', 'reversão da etapa 059', false);
delete from config.parametro
 where chave in ('semaforo.amarelo_vira_vermelho_dias_uteis', 'semaforo.amarelo_tolerancia_pct',
                 'semaforo.permanencia_minima_dia_min', 'semaforo.permanencia_minima_mes_dias');
select set_config('p360.motivo', '', false);
drop function if exists config.amarelo_venceu(timestamptz, timestamptz);
drop function if exists config.valor_numerico(text);
drop function if exists config.calcular_cor(boolean, numeric, numeric, text, numeric, boolean, boolean);
drop type if exists config.cor;
