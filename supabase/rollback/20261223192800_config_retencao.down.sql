-- Desfaz 20261223192800_config_retencao.sql. Nenhum dado de negócio é apagado (a tabela só guarda regra).
drop function if exists config.uso_do_banco();
select set_config('p360.motivo', 'reversão da etapa 060', false);
delete from config.parametro where chave in ('banco.teto_mb', 'banco.aviso_amarelo_pct', 'banco.aviso_vermelho_pct');
select set_config('p360.motivo', '', false);
drop table if exists config.politica_retencao;
