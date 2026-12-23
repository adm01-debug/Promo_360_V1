-- Desfaz 20261223201000_ingestao_evento.sql. PERDE os avisos recebidos e ainda não processados.
drop function if exists api.registrar_evento(uuid, text, text, text, timestamptz, text, jsonb, text);
drop index if exists ingestao.rejeitado_evento;
drop function if exists ingestao.registrar_evento(uuid, text, text, text, timestamptz, text, jsonb);
drop function if exists ingestao.campo_proibido(jsonb);
drop table if exists ingestao.evento_recebido;
