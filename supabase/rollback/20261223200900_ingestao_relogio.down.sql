-- Desfaz 20261223200900_ingestao_relogio.sql. Perde a marca chegou_atrasado dos itens ainda na fila.
drop trigger if exists marcar_atraso on ingestao.item_aceito;
drop function if exists ingestao.marcar_atraso();
alter table ingestao.item_aceito drop column if exists chegou_atrasado;
drop function if exists ingestao.desvio_relogio(text);
drop function if exists ingestao.dia_sp(timestamptz);
