-- Verifica 20261223192100_config_metas_limites.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 3 then 'ok: meta, limite_alerta e destinatario_aviso existem'
            else 'FALHOU: esperadas 3 tabelas, achadas ' || count(*) end
from pg_tables where schemaname = 'config' and tablename in ('meta', 'limite_alerta', 'destinatario_aviso');

select case when count(*) = 3 then 'ok: gatilho de histórico nas três tabelas'
            else 'FALHOU: gatilho de histórico em ' || count(*) || ' de 3 tabelas' end
from pg_trigger
where not tgisinternal and tgfoid = 'config.registrar_alteracao()'::regprocedure
  and tgrelid in ('config.meta'::regclass, 'config.limite_alerta'::regclass, 'config.destinatario_aviso'::regclass);

select case when exists (select 1 from pg_constraint where conrelid = 'config.destinatario_aviso'::regclass and conname = 'destinatario_imediato_so_whatsapp')
            then 'ok: aviso imediato só pelo WhatsApp (Q15)' else 'FALHOU: falta a restrição destinatario_imediato_so_whatsapp' end;

select case when exists (select 1 from pg_trigger where tgrelid = 'config.meta'::regclass and tgname = 'proteger_meta_do_champions' and not tgisinternal)
            then 'ok: meta do Champions protegida' else 'FALHOU: falta o gatilho proteger_meta_do_champions' end;

select case when (select attnotnull from pg_attribute where attrelid = 'config.meta'::regclass and attname = 'valor') = false
            then 'ok: meta aceita valor nulo ([SUA META])' else 'FALHOU: config.meta.valor não aceita nulo' end;

select case when not has_table_privilege('authenticated', 'config.meta', 'INSERT,UPDATE,DELETE')
             and not has_table_privilege('authenticated', 'config.limite_alerta', 'INSERT,UPDATE,DELETE')
             and not has_table_privilege('authenticated', 'config.destinatario_aviso', 'INSERT,UPDATE,DELETE')
            then 'ok: sem escrita direta de authenticated nas três'
            else 'FALHOU: authenticated com escrita direta em config' end;

select case when not exists (
         select 1 from information_schema.columns
         where table_schema = 'config' and table_name = 'destinatario_aviso' and column_name ~ '(telefone|email|whatsapp_numero)')
            then 'ok: destinatário sem telefone nem e-mail guardados' else 'FALHOU: coluna de contato em config.destinatario_aviso' end;
