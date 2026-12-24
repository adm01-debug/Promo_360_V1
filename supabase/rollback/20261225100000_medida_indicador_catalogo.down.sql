-- Desfaz 20261225100000_medida_indicador_catalogo.sql. Perde sentido, fonte e agregação dos indicadores
-- (regeráveis: docs/paineis/catalogo/atributos.json + npm run catalogo:gerar).
alter table config.meta drop constraint if exists meta_indicador_do_catalogo;
drop index if exists medida.indicador_painel;
alter table medida.indicador
  drop column if exists serie_por_pessoa,
  drop column if exists tipo_agregacao,
  drop column if exists fonte,
  drop column if exists sentido;
