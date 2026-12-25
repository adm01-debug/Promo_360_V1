-- Verifica 20270106000000_dimensao_etapa.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when exists (select 1 from medida.dimensao d join medida.dimensao_painel p on p.dimensao = d.codigo
                         where d.codigo = 'etapa' and d.dono = 'champions' and p.painel = 1)
            then 'ok: etapa é filtro do painel 1' else 'FALHOU: dimensão etapa ausente' end;

select case when medida.extras_validas('{"etapa":"x"}') and medida.extras_de('{"etapa":"x"}') = '{"etapa":"x"}'
            then 'ok: o recorte aceita etapa' else 'FALHOU: o recorte não aceita etapa' end;

select case when count(*) = 4 then 'ok: contrato, chaves, opções e filtro conhecem etapa'
            else 'FALHOU: só ' || count(*) || ' das 4 funções conhecem etapa' end
from pg_proc where oid in ('ingestao.validar_carga(jsonb,text)'::regprocedure, 'ingestao.recorte_resolvido(text,jsonb)'::regprocedure,
                           'ingestao.guardar_dimensoes(text,bigint,jsonb,timestamptz)'::regprocedure, 'medida.achar_recorte(jsonb)'::regprocedure)
  and prosrc like '%''etapa''%';
