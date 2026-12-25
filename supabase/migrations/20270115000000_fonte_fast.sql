-- Etapa 111 · lote F5-1 · liga a fonte `fast`: endereço da porta `indicadores-360` do Fast, cabeçalho da chave e rotina `coleta-fast`.
-- Verificação: 20270115000000_fonte_fast.verify.sql · Reversão: supabase/rollback/20270115000000_fonte_fast.down.sql
-- A porta do Fast já fala o contrato `indicadores-360.v1`; não há adaptador. A chave de leitura fica só no Vault
-- (`promo360_leitura_fast`); o cabeçalho público leva a chave pública do projeto do Fast, exigida pela borda dele.
-- Data de estreia (Q55): o momento da aplicação. Nada anterior é lido.

-- Sem o segredo no Vault (banco descartável, instalação nova) nada muda: a fonte segue desligada.

update ingestao.fonte
   set url_porta = 'https://uoujzvpecohinketylud.supabase.co/functions/v1/erp-api/porta/indicadores-360',
       cabecalho_da_chave = 'x-api-key',
       prefixo_da_chave = '',
       cabecalhos_publicos = jsonb_build_object('Authorization', 'Bearer sb_publishable_7ZJOUH8Tjsgl2PEWO_7ueQ_9T9L2nCM'),
       estagio = 'em_implantacao',
       ligada_em = coalesce(ligada_em, now()),
       ativa = true,
       atualizado_em = now()
 where codigo = 'fast'
   and exists (select 1 from vault.secrets where name = 'promo360_leitura_fast');
