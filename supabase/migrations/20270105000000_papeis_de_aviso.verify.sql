-- Verifica 20270105000000_papeis_de_aviso.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: RLS ligada em config.papel_setor' else 'FALHOU: config.papel_setor sem RLS' end
from pg_class where oid = 'config.papel_setor'::regclass;

select case when has_function_privilege('anon', p.oid, 'EXECUTE') or has_function_privilege('authenticated', p.oid, 'EXECUTE')
            then 'FALHOU: alerta.pessoa_do_papel aberta' else 'ok: alerta.pessoa_do_papel fechada' end
from pg_proc p where p.oid = 'alerta.pessoa_do_papel(text,uuid)'::regprocedure;

select case when count(*) = 3 then 'ok: as três rotinas usam a mesma conta de papel para pessoa'
            else 'FALHOU: só ' || count(*) || ' das 3 rotinas usam alerta.pessoa_do_papel' end
from pg_proc where oid in ('alerta.destinatarios(bigint)'::regprocedure, 'alerta.preparar_resumo(timestamptz)'::regprocedure,
                           'alerta.enviar_listas_presenca(timestamptz)'::regprocedure)
  and prosrc like '%alerta.pessoa_do_papel(%';

select case when count(*) = 2 then 'ok: leitura e gravação dos papéis só para authenticated'
            else 'FALHOU: privilégio fora do esperado nos papéis' end
from pg_proc where oid in ('api.administracao_papeis()'::regprocedure, 'api.administracao_definir_papel(text,uuid,text)'::regprocedure)
  and has_function_privilege('authenticated', oid, 'EXECUTE') and not has_function_privilege('anon', oid, 'EXECUTE')
  and prosecdef and proconfig @> array['search_path=""'];
