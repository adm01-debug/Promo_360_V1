-- Verifica 20261225101200_carga_alerta_regras.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
-- GERADO por `npm run catalogo:gerar`.
select case when count(*) = 274 then 'ok: 274 regras de alerta no catálogo'
            else 'FALHOU: esperadas 274 regras em alerta.regra, achadas ' || count(*) end
from alerta.regra;

select case when count(*) = 227 then 'ok: 227 regras com número têm o limite principal em config.limite_alerta'
            else 'FALHOU: esperadas 227 regras com limite principal, achadas ' || count(*) end
from alerta.regra r where exists (select 1 from config.limite_alerta l where l.regra_codigo = r.codigo and l.nome_limite = 'limite principal');

select case when count(*) = 2 then 'ok: 2 regras de segurança física'
            else 'FALHOU: esperadas 2 regras de segurança física, achadas ' || count(*) end
from alerta.regra where seguranca_fisica;
