-- Desfaz 20261225101200_carga_alerta_regras.sql: tira as regras e os limites carregados das fichas.
-- Limite que o dono já ajustou (estado diferente do carregado) também sai: anote os valores antes de reverter.
select set_config('p360.motivo', 'reversão da etapa 094', false);
delete from config.limite_alerta where nome_limite = 'limite principal' and fonte like 'ficha %(primeiro número do texto da regra)';
select set_config('p360.motivo', '', false);
delete from alerta.regra;
