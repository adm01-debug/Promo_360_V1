-- Desfaz 20261225100300_medida_valor_atual.sql. Perde os valores vigentes (as fontes os reenviam na próxima leitura).
drop function if exists medida.gravar_lote(jsonb, integer);
drop function if exists medida.gravar_valor(text, bigint, text, date, date, numeric, integer, text, text, timestamptz, text, text);
drop function if exists medida.estado_do_valor(text, numeric, integer);
drop table if exists medida.valor_atual;
alter table ingestao.item_aceito drop column if exists recusa_motor;
alter table medida.indicador drop column if exists dado_sensivel;
