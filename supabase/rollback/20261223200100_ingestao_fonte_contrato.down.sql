-- Desfaz 20261223200100_ingestao_fonte_contrato.sql. PERDE o cadastro das fontes (endereço, estágio,
-- data de estreia) e os contratos por fonte: só com cópia externa feita.
drop table if exists ingestao.contrato;
drop table if exists ingestao.fonte;
