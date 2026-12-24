-- Verifica 20270101000000_medida_fonte_dona.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select relrowsecurity from pg_class where oid = 'medida.valor_preterido'::regclass)
            then 'ok: leitura preterida tem tabela com RLS' else 'FALHOU: valor_preterido sem RLS' end;
select case when pg_get_functiondef('medida.gravar_valor(text,bigint,text,date,date,numeric,integer,text,text,timestamptz,text,text)'::regprocedure) like '%guardar_preterido%'
            then 'ok: gravar_valor respeita a fonte dona' else 'FALHOU: gravar_valor sem a regra da fonte dona' end;
select case when pg_get_functiondef('medida.fechar_dia(date)'::regprocedure) like '%s.fonte <> excluded.fonte%'
            then 'ok: a série acompanha a troca de fonte' else 'FALHOU: fechar_dia sem a troca de fonte' end;
select case when pg_get_functiondef('medida.reabrir_atrasados()'::regprocedure) like '%d.codigo = excluded.indicador%'
            then 'ok: item atrasado não troca a fonte da série' else 'FALHOU: reabrir_atrasados sem a regra' end;
