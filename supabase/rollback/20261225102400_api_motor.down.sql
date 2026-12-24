-- Desfaz 20261225102400_api_motor.sql. A tela deixa de ler o motor; nenhum dado medido se perde.
alter publication supabase_realtime drop table alerta.sinal_critico;
drop trigger if exists sinal_do_critico on alerta.ocorrencia;
drop function if exists alerta.sinalizar_critico();
select set_config('p360.motivo', 'reversão da etapa 106', false);
delete from config.politica_retencao where objeto = 'alerta.sinal_critico';
select set_config('p360.motivo', '', false);
drop table if exists alerta.sinal_critico;
drop function if exists api.decidir_silencio(text, text, text);
drop function if exists api.marcar_atencao_vista(bigint);
drop function if exists api.situacao_do_motor();
drop function if exists api.semaforo();
drop function if exists api.atencao();
drop function if exists api.alertas(integer);
drop function if exists api.entrada(integer);
drop function if exists api.indicadores(integer, jsonb, jsonb);
drop function if exists acesso.registrar_leitura_sensivel(integer, uuid);
drop function if exists medida.ler_painel(integer, bigint, text, boolean);
