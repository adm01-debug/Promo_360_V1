-- Verifica 20261225100100_carga_catalogo_indicadores.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
-- GERADO por `npm run catalogo:gerar`.
select case when count(*) = 0 then 'ok: 719 códigos no catálogo, a contagem de cada painel confere com as fichas'
            else 'FALHOU: contagem diferente das fichas nos painéis ' || string_agg(e.painel::text, ', ' order by e.painel) end
from (values (1, 64), (2, 47), (3, 46), (4, 57), (5, 21), (6, 44), (7, 47), (8, 46), (9, 44), (10, 94), (11, 56), (12, 103), (13, 50)) as e (painel, n)
left join (select painel, count(*) as n from medida.indicador group by painel) c on c.painel = e.painel and c.n = e.n
where c.painel is null;

select case when count(*) = 77 then 'ok: 77 números de entrada marcados'
            else 'FALHOU: esperados 77 números de entrada ativos, achados ' || count(*) end
from medida.indicador where na_entrada and ativo;

select case when count(*) >= 19 then 'ok: 19 códigos com unidade declarada; os demais aguardam a ficha dizer a unidade'
            else 'FALHOU: esperados ao menos 19 códigos com unidade, achados ' || count(*) end
from medida.indicador where unidade is not null;
