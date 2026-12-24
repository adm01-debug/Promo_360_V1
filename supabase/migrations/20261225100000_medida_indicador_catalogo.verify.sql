-- Verifica 20261225100000_medida_indicador_catalogo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 4 then 'ok: medida.indicador tem sentido, fonte, tipo_agregacao e serie_por_pessoa'
            else 'FALHOU: faltam colunas em medida.indicador, achadas ' || count(*) end
from information_schema.columns
where table_schema = 'medida' and table_name = 'indicador'
  and column_name in ('sentido', 'fonte', 'tipo_agregacao', 'serie_por_pessoa');

select case when count(*) = 1 then 'ok: config.meta só aceita código do catálogo'
            else 'FALHOU: config.meta sem a chave estrangeira para medida.indicador' end
from pg_constraint where conname = 'meta_indicador_do_catalogo';

select case when relrowsecurity then 'ok: medida.indicador continua com RLS' else 'FALHOU: medida.indicador sem RLS' end
from pg_class where oid = 'medida.indicador'::regclass;
