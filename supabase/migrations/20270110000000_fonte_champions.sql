-- Etapa 118 · lote F5-3 · liga a fonte `champions`: endereço da porta `indicadores-360`, cabeçalho da chave e rotina `coleta-champions`.
-- Verificação: 20270110000000_fonte_champions.verify.sql · Reversão: supabase/rollback/20270110000000_fonte_champions.down.sql
-- A porta do Champions já fala o contrato `indicadores-360.v1`; não há adaptador. A chave de leitura fica só no Vault
-- (`promo360_leitura_champions`); o cabeçalho público leva a chave publicável do projeto dele, exigida pela borda.
-- Até 05/01/2027, data de estreia declarada pelo Champions, a porta responde sem itens: a fonte fica viva e sem número.

-- Sem o segredo no Vault (banco descartável, instalação nova) nada muda: a fonte segue desligada.

update ingestao.fonte
   set url_porta = 'https://usyxfpqlsspldubptrdl.supabase.co/rest/v1/rpc/indicadores_360_champions',
       cabecalho_da_chave = 'X-Indicadores-Chave',
       prefixo_da_chave = '',
       cabecalhos_publicos = jsonb_build_object('apikey', 'sb_publishable_5lvZYipoPfIqXcAbNQhI9A_mwlA7Nx-'),
       estagio = 'em_implantacao',
       ligada_em = coalesce(ligada_em, now()),
       ativa = true,
       atualizado_em = now()
 where codigo = 'champions'
   and exists (select 1 from vault.secrets where name = 'promo360_leitura_champions');
