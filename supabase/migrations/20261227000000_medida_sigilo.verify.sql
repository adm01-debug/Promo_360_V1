-- Verifica 20261227000000_medida_sigilo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 15 then 'ok: 15 indicadores marcados como salario' else 'FALHOU: indicadores de salario sem marca: esperado 15, achado ' || count(*) end
from medida.indicador where codigo in ('P02.F6.I06', 'P03.F2.I06', 'P04.F4.I01', 'P04.F4.I05', 'P04.F6.I02', 'P04.F8.I02', 'P07.F6.I05', 'P10.F2.I02', 'P10.F2.I03', 'P10.F2.I05', 'P10.F3.I06', 'P10.F4.I01', 'P10.F4.I02', 'P10.E.03', 'P10.E.06') and 'salario' = any (sigilo);
select case when count(*) = 3 then 'ok: 3 indicadores marcados como advertencia' else 'FALHOU: indicadores de advertencia sem marca: esperado 3, achado ' || count(*) end
from medida.indicador where codigo in ('P10.F4.I01', 'P10.F4.I02', 'P10.F4.I03') and 'advertencia' = any (sigilo);
select case when count(*) = 16 then 'ok: 16 indicadores marcados como motivo_medico' else 'FALHOU: indicadores de motivo_medico sem marca: esperado 16, achado ' || count(*) end
from medida.indicador where codigo in ('P01.F5.I10', 'P01.F7.I06', 'P10.F1.I01', 'P10.F1.I02', 'P10.F1.I03', 'P10.F1.I06', 'P10.F1.I07', 'P10.F3.I02', 'P10.F4.I01', 'P10.F4.I02', 'P10.F13.I02', 'P10.F13.I03', 'P10.E.01', 'P10.E.02', 'P10.E.03', 'P12.F13.I04') and 'motivo_medico' = any (sigilo);
select case when count(*) = 1 then 'ok: 1 indicadores marcados como margem' else 'FALHOU: indicadores de margem sem marca: esperado 1, achado ' || count(*) end
from medida.indicador where codigo in ('P10.F2.I04') and 'margem' = any (sigilo);
select case when count(*) = 0 then 'ok: valor vigente e série levam a marca do indicador' else 'FALHOU: linhas sem a marca: ' || count(*) end
from (select v.indicador, v.sigilo from medida.valor_atual v union all select s.indicador, s.sigilo from medida.serie_diaria s) x
join medida.indicador i on i.codigo = x.indicador where x.sigilo is distinct from i.sigilo;
select case when count(*) = 5 then 'ok: as policies de leitura cobram o sigilo' else 'FALHOU: policies sem sigilo, achadas ' || count(*) end
from pg_policies where (schemaname, tablename) in (('medida', 'valor_atual'), ('medida', 'serie_diaria'), ('medida', 'estado_semaforo'), ('alerta', 'ocorrencia'), ('alerta', 'atencao'))
  and policyname = 'leitura_por_painel' and (qual like '%pode_ver_sigilo%' or qual like '%pode_ver_indicador%' or qual like '%regra_visivel%');
