-- Verifica 20261223192300_config_regra_posto.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('config.regra_posto') is not null and to_regclass('config.excecao_pessoa') is not null
            then 'ok: regra_posto e excecao_pessoa existem' else 'FALHOU: falta regra_posto ou excecao_pessoa' end;

select case when count(*) = 2 then 'ok: gatilho da chave pessoa_onde_esteve nas duas tabelas'
            else 'FALHOU: gatilho exigir_chave_onde_esteve em ' || count(*) || ' de 2 tabelas' end
from pg_trigger
where not tgisinternal and tgfoid = 'config.exigir_chave_onde_esteve()'::regprocedure
  and tgrelid in ('config.regra_posto'::regclass, 'config.excecao_pessoa'::regclass);

select case when count(*) = 2 then 'ok: gatilho de histórico nas duas tabelas'
            else 'FALHOU: gatilho de histórico em ' || count(*) || ' de 2 tabelas' end
from pg_trigger
where not tgisinternal and tgfoid = 'config.registrar_alteracao()'::regprocedure
  and tgrelid in ('config.regra_posto'::regclass, 'config.excecao_pessoa'::regclass);

select case when count(*) = 0 then 'ok: nenhuma regra com banheiro ou vestiário como zona válida'
            else 'FALHOU: regra com banheiro ou vestiário como zona válida' end
from config.regra_posto where lower(array_to_string(zonas_validas, ' ')) ~ '(banheiro|vesti[aá]rio|sanit[aá]rio)';

select case when not exists (
         select 1 from information_schema.columns
         where table_schema = 'config' and table_name in ('regra_posto', 'excecao_pessoa') and column_name ~ 'advert')
            then 'ok: sem campo de advertência automática' else 'FALHOU: há coluna de advertência na regra de posto' end;

select case when (select not prosecdef and proconfig @> array['search_path=""'] from pg_proc where oid = 'config.regra_posto_vigente(uuid, date)'::regprocedure)
             and not has_function_privilege('anon', 'config.regra_posto_vigente(uuid, date)', 'EXECUTE')
            then 'ok: config.regra_posto_vigente dentro do padrão' else 'FALHOU: config.regra_posto_vigente fora do padrão' end;
