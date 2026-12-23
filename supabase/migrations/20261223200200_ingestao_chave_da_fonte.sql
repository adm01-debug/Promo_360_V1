-- Etapa 066 · lote F3-1 · a chave de leitura de cada porta mora só no Vault, com o nome
-- promo360_leitura_<fonte>, e só a rotina de coleta a lê. Esta migration NÃO grava chave nenhuma:
-- quem grava é o dono ou o desenvolvedor, pelo procedimento docs/operacao/chaves-das-fontes.md.
-- Verificação: 20261223200200_ingestao_chave_da_fonte.verify.sql · Reversão: supabase/rollback/20261223200200_ingestao_chave_da_fonte.down.sql

create function ingestao.chave_da_fonte(p_fonte text) returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_nome text;
  v_valor text;
begin
  perform ingestao.exigir_rotina();
  select f.nome_segredo_vault into v_nome from ingestao.fonte f where f.codigo = p_fonte;
  if v_nome is null then
    return null;
  end if;
  -- vault.decrypted_secrets: view do supabase_vault 0.3 com o segredo decifrado na leitura.
  select s.decrypted_secret into v_valor from vault.decrypted_secrets s where s.name = v_nome;
  return v_valor;
end;
$$;
comment on function ingestao.chave_da_fonte(text) is
  'Chave de leitura da porta da fonte, lida do Vault pelo nome promo360_leitura_<fonte>. Só a rotina de coleta executa; nunca gravar o retorno em tabela ou registro.';

-- Ninguém além do dono da função (o papel que roda as rotinas agendadas) executa.
revoke execute on function ingestao.chave_da_fonte(text) from public;
