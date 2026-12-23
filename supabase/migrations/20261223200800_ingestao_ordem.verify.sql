-- Verifica 20261223200800_ingestao_ordem.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select relrowsecurity from pg_class where oid = to_regclass('ingestao.ultimo_aplicado'))
            then 'ok: ingestao.ultimo_aplicado existe com RLS' else 'FALHOU: ingestao.ultimo_aplicado sem RLS ou ausente' end;

select case when exists (select 1 from pg_constraint where conrelid = 'ingestao.ultimo_aplicado'::regclass and contype = 'p')
            then 'ok: chave única por chave de idempotência' else 'FALHOU: ingestao.ultimo_aplicado sem chave primária' end;

select case when (select prosrc like '%ultimo_aplicado%' from pg_proc
                  where oid = 'ingestao.deve_aplicar(text,text,jsonb,jsonb,timestamptz)'::regprocedure)
            then 'ok: ingestao.deve_aplicar desempata por gerado_em' else 'FALHOU: ingestao.deve_aplicar ainda é o mínimo da etapa 070' end;

select case when count(*) = 0 then 'ok: nenhum item na fila mais velho que o já aceito para a mesma chave'
            else 'FALHOU: ' || count(*) || ' item(ns) na fila mais novo(s) que o registrado em ultimo_aplicado' end
from ingestao.item_aceito i
join ingestao.ultimo_aplicado u
  on u.chave = md5(i.fonte || '|' || i.codigo || '|' || i.recorte::text || '|' || i.periodo::text)::uuid
where i.gerado_em > u.gerado_em;
