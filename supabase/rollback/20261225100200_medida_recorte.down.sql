-- Desfaz 20261225100200_medida_recorte.sql. Perde os recortes (regeráveis pela próxima leitura das fontes).
drop function if exists medida.obter_recorte(text, text, text, text, text, text, text);
drop table if exists medida.recorte;
drop function if exists medida.pode_ver_pessoa();
