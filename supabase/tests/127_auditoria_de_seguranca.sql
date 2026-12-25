-- Etapa 239: regras de segurança que valem para todo objeto do banco, inclusive os que ainda vão nascer.
-- Objeto novo que quebre uma delas reprova aqui, com o nome dele na mensagem.
begin;
set local search_path = extensions, pg_catalog;
select plan(9);
create temp view objeto as
  select c.oid, n.nspname || '.' || c.relname as nome, c.relkind, c.relrowsecurity, c.reloptions
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('nucleo', 'acesso', 'config', 'ingestao', 'medida', 'alerta', 'api') and c.relkind in ('r', 'p', 'v', 'm');
create temp view funcao as
  select p.oid, n.nspname as esquema, n.nspname || '.' || p.proname as nome, p.prosecdef, array_to_string(p.proconfig, ',') as ajustes
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('nucleo', 'acesso', 'config', 'ingestao', 'medida', 'alerta', 'api');
create function pg_temp.nomes(p_consulta text) returns text language plpgsql as $$
declare v text; begin execute 'select coalesce(string_agg(nome, '', '' order by nome), ''nenhum'') from (' || p_consulta || ') x' into v; return v; end $$;

select is(pg_temp.nomes('select nome from objeto where relkind in (''r'', ''p'') and not relrowsecurity'), 'nenhum', 'toda tabela tem controle por linha');
select is(pg_temp.nomes('select nome from objeto o where relkind in (''r'', ''p'') and not exists (select 1 from pg_policy p
  where p.polrelid = o.oid and not p.polpermissive and p.polcmd = ''*'' and pg_get_expr(p.polqual, p.polrelid) like ''%exige_aal2%'')'), 'nenhum', 'toda tabela exige as duas etapas');
select is(pg_temp.nomes('select nome from objeto where has_table_privilege(''anon'', oid, ''select, insert, update, delete, truncate'')'), 'nenhum', 'quem não entrou não toca em tabela nem visão');
select is(pg_temp.nomes('select nome from objeto where has_table_privilege(''authenticated'', oid, ''insert, update, delete, truncate'')'), 'nenhum', 'quem entrou só grava por função');
select is(pg_temp.nomes('select nome from objeto where relkind = ''v'' and coalesce(array_to_string(reloptions, '',''), '''') not like ''%security_invoker=true%'''), 'nenhum', 'toda visão respeita quem consulta');
select is(pg_temp.nomes('select nome from funcao where prosecdef and coalesce(ajustes, '''') not like ''%search_path=%'''), 'nenhum', 'toda função privilegiada tem search_path fixo');
select is(pg_temp.nomes('select nome from funcao where esquema = ''api'' and has_function_privilege(''anon'', oid, ''execute'')'), 'nenhum', 'quem não entrou não chama a porta da tela');

-- Quem entrou só com a senha (sem o segundo fator) é recusado ou não recebe nada em toda leitura sem argumento obrigatório.
select teste.criar_personagens();
select teste.entrar('aal1');
create function pg_temp.vaza() returns text language plpgsql as $$
declare v_f record; v_n bigint; v_lista text := '';
begin
  for v_f in select p.oid::regproc::text as nome from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'api' and p.pronargs = p.pronargdefaults and p.provolatile = 's' and has_function_privilege('authenticated', p.oid, 'execute') order by 1 loop
    begin
      execute format('select count(*) from %s() x where to_jsonb(x) not in (''null'', ''[]'', ''{}'')', v_f.nome) into v_n;
      if v_n > 0 then v_lista := v_lista || v_f.nome || ' '; end if;
    exception when insufficient_privilege then null;
    end;
  end loop;
  return coalesce(nullif(trim(v_lista), ''), 'nenhuma');
end $$;
select is(pg_temp.vaza(), 'nenhuma', 'sem o segundo fator nenhuma leitura devolve dado');
select throws_ok($$ select api.decidir_silencio('A-P13-G0-15', 'liberar', 'teste') $$, '42501', null, 'sem o segundo fator ninguém tira alerta do silêncio');

select * from finish();
rollback;
