-- Verifica 20261223192000_config_parametro.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('config.parametro') is not null and to_regclass('config.historico_alteracao') is not null
            then 'ok: parametro e historico_alteracao existem' else 'FALHOU: falta parametro ou historico_alteracao' end;

select case when (select attnotnull from pg_attribute where attrelid = 'config.parametro'::regclass and attname = 'fonte')
            then 'ok: fonte é obrigatória em config.parametro' else 'FALHOU: fonte aceita nulo' end;

select case when count(*) = 4 then 'ok: gatilho de histórico em parametro, usuario, permissao_painel e permissao_dado_sensivel'
            else 'FALHOU: gatilho de histórico em ' || count(*) || ' de 4 tabelas' end
from pg_trigger
where not tgisinternal and tgfoid = 'config.registrar_alteracao()'::regprocedure
  and tgrelid in ('config.parametro'::regclass, 'acesso.usuario'::regclass, 'acesso.permissao_painel'::regclass, 'acesso.permissao_dado_sensivel'::regclass);

select case when count(*) = 2 then 'ok: histórico só de acréscimo (gatilhos de linha e de truncate)'
            else 'FALHOU: esperados 2 gatilhos de só acréscimo no histórico, achados ' || count(*) end
from pg_trigger
where tgrelid = 'config.historico_alteracao'::regclass and not tgisinternal and tgfoid = 'acesso.recusar_alteracao()'::regprocedure;

select case when not has_table_privilege('authenticated', 'config.parametro', 'INSERT,UPDATE,DELETE')
             and not has_table_privilege('authenticated', 'config.historico_alteracao', 'INSERT,UPDATE,DELETE')
             and not has_table_privilege('service_role', 'config.historico_alteracao', 'INSERT,UPDATE,DELETE')
            then 'ok: sem escrita direta em parametro e no histórico'
            else 'FALHOU: escrita direta indevida em config' end;

select case when (select reloptions @> array['security_invoker=true'] from pg_class where oid = 'api.parametros'::regclass)
             and has_table_privilege('authenticated', 'api.parametros', 'SELECT')
             and not has_table_privilege('anon', 'api.parametros', 'SELECT')
            then 'ok: api.parametros é security_invoker, lida só por authenticated'
            else 'FALHOU: api.parametros fora do padrão' end;
