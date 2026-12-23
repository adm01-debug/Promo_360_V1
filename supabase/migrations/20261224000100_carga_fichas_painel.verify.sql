-- Verifica 20261224000100_carga_fichas_painel.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
-- GERADO por `npm run fichas:carga`.
select case when count(*) = 13 then 'ok: 13 fichas de painel carregadas'
            else 'FALHOU: esperadas 13 fichas em config.ficha_painel, achadas ' || count(*) end
from config.ficha_painel;

select case when count(*) = 0 then 'ok: cada ficha tem o md5 do arquivo de origem desta carga'
            else 'FALHOU: ficha ausente ou com md5 diferente do arquivo de origem: painel ' || string_agg(e.painel::text, ', ' order by e.painel) end
from (values (1, '2627ae48720d5c18a8e44e1cde524a40'), (2, 'fa33def5027a9beb8f29df68ac854bd7'), (3, '96db7465bba8b182f9efaee5a95cd1b4'), (4, '8ab98245084405f3545ba6d0ebe1c580'), (5, '26b935c00ebaf38cc0b9a20d2ce93919'), (6, '1e3e44f2a0cdc946a3abe12120a2f719'), (7, '0d0a750be0e556a15136dd899d63f905'), (8, '9c293862b4e0eeee221eea28ad978d6c'), (9, 'f931671a5607ffc21ce13e46433a3692'), (10, '64c9acc47bb0df5087edd42f3bc4950b'), (11, 'ea67777bf7ab2aa560ed107081261545'), (12, 'de82f9475f839239e401d23ea08238a8'), (13, 'bbd9a919ebdc4e407a7a546865c860c8')) as e (painel, md5)
left join config.ficha_painel f on f.painel = e.painel and f.md5_origem = e.md5
where f.painel is null;

select case when count(*) = 0 then 'ok: toda ficha traz pergunta, números de entrada e famílias'
            else 'FALHOU: ficha sem pergunta, entrada ou famílias: painel ' || string_agg(painel::text, ', ' order by painel) end
from config.ficha_painel
where coalesce(conteudo ->> 'pergunta', '') = ''
   or jsonb_typeof(conteudo -> 'entrada') is distinct from 'array'
   or jsonb_typeof(conteudo -> 'familias') is distinct from 'array';
