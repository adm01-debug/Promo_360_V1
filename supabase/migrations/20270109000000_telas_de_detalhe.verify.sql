-- Verifica 20270109000000_telas_de_detalhe.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 3 then 'ok: as três funções existem, com search_path fixo' else 'FALHOU: ' || count(*) || ' de 3 funções' end
from pg_proc where oid in (to_regprocedure('acesso.ve_pessoa(uuid)'), to_regprocedure('api.ficha_colaborador(text,jsonb)'), to_regprocedure('api.linha_do_pedido(text)'))
  and prosecdef and proconfig is not null;

select case when has_function_privilege('authenticated', 'api.ficha_colaborador(text,jsonb)', 'execute')
             and has_function_privilege('authenticated', 'api.linha_do_pedido(text)', 'execute')
             and not has_function_privilege('anon', 'api.ficha_colaborador(text,jsonb)', 'execute')
             and not has_function_privilege('anon', 'api.linha_do_pedido(text)', 'execute')
            then 'ok: só quem entrou chama as telas de detalhe' else 'FALHOU: permissões das telas de detalhe' end;

select case when count(*) = 3 then 'ok: os números da linha do pedido estão no catálogo' else 'FALHOU: faltam números da linha do pedido' end
from medida.indicador where codigo in ('P06.F3.I02', 'P10.F12.I04', 'P10.F12.I05') and ativo;
