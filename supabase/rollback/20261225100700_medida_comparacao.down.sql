-- Desfaz 20261225100700_medida_comparacao.sql. Não perde dado.
drop function if exists medida.contra_meta(text, bigint, text, date);
drop function if exists medida.comparar_periodo(text, bigint, text, date);
drop function if exists medida.limites_do_periodo(text, date);
drop function if exists medida.periodo_padrao();
drop function if exists medida.exigir_leitura(text);
