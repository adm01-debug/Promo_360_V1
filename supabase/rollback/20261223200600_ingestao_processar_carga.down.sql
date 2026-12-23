-- Desfaz 20261223200600_ingestao_processar_carga.sql. Nenhum dado é perdido.
drop function if exists ingestao.processar_carga(bigint);
drop function if exists ingestao.aceitar_item(text, bigint, jsonb, timestamptz);
drop function if exists ingestao.recorte_resolvido(text, jsonb);
drop function if exists ingestao.deve_aplicar(text, text, jsonb, jsonb, timestamptz);
drop function if exists ingestao.json_ou_nulo(text);
