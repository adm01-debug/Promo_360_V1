-- Reverte 20270116000000_abertura_do_numero.sql.
drop function api.abertura(integer, text, text, jsonb, jsonb, integer);
drop function api.dimensoes_do_numero(integer, text);
drop function api.serie(integer, text, jsonb, integer);
drop function medida.chave_na_dimensao(medida.recorte, text);
drop function medida.lista_de_pessoas_liberada(medida.indicador);
drop function medida.conferir_abertura(integer, text);
