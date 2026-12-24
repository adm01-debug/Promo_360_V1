-- Desfaz 20261225100100_carga_catalogo_indicadores.sql: tira do catálogo o que nenhuma leitura usou.
-- Código já citado por item recebido, meta ou valor fica (apagar quebraria o histórico).
delete from medida.indicador i
where not exists (select 1 from ingestao.item_aceito a where a.codigo = i.codigo)
  and not exists (select 1 from config.meta m where m.indicador_codigo = i.codigo);
