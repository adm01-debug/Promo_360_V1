-- Desfaz 20261225100400_medida_serie_diaria.sql. PERDE o histórico diário guardado (não há como regerar o passado: Q55).
drop function if exists medida.reabrir_atrasados();
drop function if exists medida.fechar_dia(date);
drop function if exists medida.dia_do_valor(text, date, timestamptz);
alter table ingestao.item_aceito drop column if exists serie_reaberta_em;
drop table if exists medida.serie_diaria;
