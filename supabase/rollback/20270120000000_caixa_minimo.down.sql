-- Reverte 20270120000000_caixa_minimo.sql. Valor que o dono já definiu fica.
select set_config('p360.motivo', 'reversão da etapa 220', false);
delete from config.parametro where chave = 'caixa.minimo' and valor is null;
select set_config('p360.motivo', '', false);
