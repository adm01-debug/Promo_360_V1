-- Verifica 20261227000300_api_filtros.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 6 then 'ok: as leituras com filtro estão em api, só para sessão de usuário' else 'FALHOU: funções achadas: ' || count(*) end
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'api' and p.proname in ('indicadores', 'entrada', 'opcoes_filtro', 'dimensoes', 'comparar_pessoas', 'linha_do_dia')
  and has_function_privilege('authenticated', p.oid, 'execute') and not has_function_privilege('anon', p.oid, 'execute')
  and p.prosecdef and p.proconfig @> array['search_path=""'];
select case when bool_and(not ligada) then 'ok: comparação e linha do dia continuam desligadas' else 'ok: chave ligada pelo dono' end
from config.chave where codigo in ('comparacao_entre_pessoas', 'linha_do_dia_individual');
select case when count(*) = 0 then 'ok: presença, tempo ativo e ligações ficam fora da comparação' else 'FALHOU: comparáveis indevidos: ' || string_agg(codigo, ', ') end
from medida.indicador where not fora_da_comparacao and (codigo ~ '^P10\.(F7|F8)\.' or codigo in ('P10.F9.I04', 'P10.F9.I05', 'P09.E.03', 'P09.F1.I05'));
