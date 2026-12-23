-- Verifica 20261223200200_ingestao_chave_da_fonte.sql. Só lê; não mostra valor de segredo.
select case when (select prosecdef and proconfig @> array['search_path=""'] from pg_proc
                  where oid = 'ingestao.chave_da_fonte(text)'::regprocedure)
            then 'ok: ingestao.chave_da_fonte é SECURITY DEFINER com search_path vazio'
            else 'FALHOU: ingestao.chave_da_fonte fora do padrão' end;

select case when not has_function_privilege('anon', 'ingestao.chave_da_fonte(text)', 'EXECUTE')
             and not has_function_privilege('authenticated', 'ingestao.chave_da_fonte(text)', 'EXECUTE')
             and not has_function_privilege('service_role', 'ingestao.chave_da_fonte(text)', 'EXECUTE')
            then 'ok: anon, authenticated e service_role sem EXECUTE em ingestao.chave_da_fonte'
            else 'FALHOU: papel da API executa ingestao.chave_da_fonte' end;

select case when to_regclass('vault.decrypted_secrets') is not null
            then 'ok: view vault.decrypted_secrets disponível' else 'FALHOU: vault.decrypted_secrets não existe nesta versão do Vault' end;

select case when count(*) = 0 then 'ok: nenhum segredo promo360_leitura_* fora das fontes cadastradas'
            else 'FALHOU: ' || count(*) || ' segredo(s) promo360_leitura_* sem fonte' end
from vault.secrets s
where s.name like 'promo360\_leitura\_%'
  and not exists (select 1 from ingestao.fonte f where f.nome_segredo_vault = s.name);
