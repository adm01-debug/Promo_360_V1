-- Verifica 20261227000200_medida_dimensoes.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) >= 18 then 'ok: 18 dimensões de filtro cadastradas' else 'FALHOU: dimensões: ' || count(*) end from medida.dimensao;
select case when count(*) = 0 then 'ok: toda dimensão vale em algum painel' else 'FALHOU: dimensão sem painel: ' || count(*) end
from medida.dimensao d where not exists (select 1 from medida.dimensao_painel p where p.dimensao = d.codigo);
select case when to_regprocedure('medida.obter_recorte(text, text, text, text, text, text, text, jsonb)') is not null
            then 'ok: o recorte aceita as dimensões novas' else 'FALHOU: medida.obter_recorte sem as dimensões' end;
