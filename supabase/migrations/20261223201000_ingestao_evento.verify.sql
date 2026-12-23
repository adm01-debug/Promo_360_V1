-- Verifica 20261223201000_ingestao_evento.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select rowsecurity from pg_tables where schemaname = 'ingestao' and tablename = 'evento_recebido')
            then 'ok: ingestao.evento_recebido com RLS ligada' else 'FALHOU: ingestao.evento_recebido sem RLS ou ausente' end;

select case when not has_function_privilege('authenticated', 'ingestao.registrar_evento(uuid,text,text,text,timestamptz,text,jsonb)', 'EXECUTE')
             and not has_function_privilege('authenticated', 'api.registrar_evento(uuid,text,text,text,timestamptz,text,jsonb,text)', 'EXECUTE')
             and not has_function_privilege('anon', 'api.registrar_evento(uuid,text,text,text,timestamptz,text,jsonb,text)', 'EXECUTE')
             and has_function_privilege('service_role', 'api.registrar_evento(uuid,text,text,text,timestamptz,text,jsonb,text)', 'EXECUTE')
            then 'ok: registrar_evento fechada para authenticated e anon; só a chave de serviço executa a porta em api'
            else 'FALHOU: privilégios de registrar_evento fora do esperado' end;

select case when count(*) = 0 then 'ok: nenhum aviso guardado de tipo fora da lista da fonte, de contato.* ou de fornecedor.chave_pix.*'
            else 'FALHOU: ' || count(*) || ' aviso(s) guardado(s) de tipo não aceito' end
from ingestao.evento_recebido e join ingestao.fonte f on f.codigo = e.fonte
where e.tipo like 'contato.%' or e.tipo like 'fornecedor.chave_pix.%' or not (e.tipo = any (f.tipos_aceitos));

select case when count(*) = 0 then 'ok: nenhuma fonte com curinga na lista de tipos'
            else 'FALHOU: fonte com curinga em tipos_aceitos' end
from ingestao.fonte where exists (select 1 from unnest(tipos_aceitos) t where t like '%*%');

select case when count(*) = 0 then 'ok: nenhum corpo guardado com campo de dado pessoal'
            else 'FALHOU: ' || count(*) || ' aviso(s) com campo de dado pessoal no corpo' end
from ingestao.evento_recebido where ingestao.campo_proibido(corpo) is not null;
