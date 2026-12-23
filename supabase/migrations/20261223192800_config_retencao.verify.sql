-- Verifica 20261223192800_config_retencao.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 7 then 'ok: sete objetos com política de retenção, todos com fonte'
            else 'FALHOU: esperados 7 objetos com fonte, achados ' || count(*) end
from config.politica_retencao
where objeto in ('medida.serie_diaria', 'ingestao.execucao_coleta', 'ingestao.evento_recebido', 'ingestao.rejeitado',
                 'alerta.entrega', 'acesso.registro_acesso', 'config.historico_alteracao')
  and btrim(fonte) <> '';

select case when count(*) = 2 then 'ok: registro de acesso e histórico guardados por pelo menos 5 anos'
            else 'FALHOU: auditoria com menos de 5 anos de guarda' end
from config.politica_retencao
where objeto in ('acesso.registro_acesso', 'config.historico_alteracao') and manter_dias >= 1825;

select case when count(*) = 3 then 'ok: banco.teto_mb e os dois percentuais de aviso existem'
            else 'FALHOU: esperados 3 parâmetros banco.*, achados ' || count(*) end
from config.parametro where chave in ('banco.teto_mb', 'banco.aviso_amarelo_pct', 'banco.aviso_vermelho_pct');

select case when exists (select 1 from pg_trigger where tgrelid = 'config.politica_retencao'::regclass and not tgisinternal and tgfoid = 'config.registrar_alteracao()'::regprocedure)
            then 'ok: gatilho de histórico em config.politica_retencao' else 'FALHOU: config.politica_retencao sem gatilho de histórico' end;

select case when (select prosecdef and proconfig @> array['search_path=""'] from pg_proc where oid = 'config.uso_do_banco()'::regprocedure)
             and not has_function_privilege('anon', 'config.uso_do_banco()', 'EXECUTE')
            then 'ok: config.uso_do_banco() dentro do padrão' else 'FALHOU: config.uso_do_banco() fora do padrão' end;

-- Uso atual do banco contra o teto do plano gratuito (o projeto oficial tem 500 MB).
select case when pg_database_size(current_database()) < 500 * 1024 * 1024::bigint * 0.85
            then 'ok: banco em ' || pg_size_pretty(pg_database_size(current_database())) || ', abaixo de 85% de 500 MB'
            else 'FALHOU: banco em ' || pg_size_pretty(pg_database_size(current_database())) || ', acima de 85% de 500 MB' end;
