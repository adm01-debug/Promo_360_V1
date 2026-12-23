-- Verifica 20261223190100_nucleo_estrutura.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 4 then 'ok: unidade, empresa_emissora, setor e cargo existem'
            else 'FALHOU: esperadas 4 tabelas, achadas ' || count(*) end
from pg_tables where schemaname = 'nucleo' and tablename in ('unidade','empresa_emissora','setor','cargo');

select case when bool_and(c.relrowsecurity) then 'ok: RLS ligada nas quatro'
            else 'FALHOU: tabela sem RLS' end
from pg_class c where c.oid in ('nucleo.unidade'::regclass,'nucleo.empresa_emissora'::regclass,'nucleo.setor'::regclass,'nucleo.cargo'::regclass);

select case when count(*) = 4 then 'ok: policy restritiva duas_etapas nas quatro'
            else 'FALHOU: policy duas_etapas em ' || count(*) || ' de 4 tabelas' end
from pg_policy p
where p.polname = 'duas_etapas' and not p.polpermissive
  and p.polrelid in ('nucleo.unidade'::regclass,'nucleo.empresa_emissora'::regclass,'nucleo.setor'::regclass,'nucleo.cargo'::regclass);

select case when not has_table_privilege('authenticated', 'nucleo.setor', 'INSERT,UPDATE,DELETE')
             and has_table_privilege('authenticated', 'nucleo.setor', 'SELECT')
             and not has_table_privilege('anon', 'nucleo.setor', 'SELECT')
            then 'ok: authenticated só lê nucleo.setor; anon nada'
            else 'FALHOU: privilégios de nucleo.setor fora do esperado' end;

select case when count(*) = 2 then 'ok: duas unidades (Rio Verde e São Paulo)'
            else 'FALHOU: esperadas 2 unidades, achadas ' || count(*) end
from nucleo.unidade where chave_origem in ('rio-verde','sao-paulo');
