-- Desfaz 20261223200300_ingestao_registros.sql. PERDE o registro das coletas, os recusados e os itens
-- aceitos ainda não aplicados (dado de passagem: a fonte reenvia na leitura seguinte).
drop table if exists ingestao.item_aceito;
drop table if exists ingestao.rejeitado;
drop table if exists ingestao.execucao_coleta;
