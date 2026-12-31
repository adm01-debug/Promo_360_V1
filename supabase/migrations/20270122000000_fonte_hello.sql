-- Etapa 131 · lote F5-3 · liga a fonte `hello`: endereço da porta `indicadores-360`, cabeçalho da chave e rotina `coleta-hello`.
-- Verificação: 20270122000000_fonte_hello.verify.sql · Reversão: supabase/rollback/20270122000000_fonte_hello.down.sql
-- A porta do Hello já fala o contrato `indicadores-360.v1`; não há adaptador. A chave de leitura fica só no Vault
-- (`promo360_leitura_hello`); o cabeçalho público leva a chave anônima do projeto dele, exigida pela borda. Ela é pública
-- (papel `anon`, vai no pacote da tela do Hello): por isso a exceção do gitleaks é só naquela linha.
-- Até 05/01/2027, data de estreia declarada pelo Hello, a porta responde sem itens: a fonte fica viva e sem número.

-- Sem o segredo no Vault (banco descartável, instalação nova) nada muda: a fonte segue desligada.

update ingestao.fonte
   set url_porta = 'https://cfmlmcdyjuotqobjapng.supabase.co/rest/v1/rpc/indicadores_360_hello',
       cabecalho_da_chave = 'X-Indicadores-Chave',
       prefixo_da_chave = '',
       cabecalhos_publicos = jsonb_build_object('apikey', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmbWxtY2R5anVvdHFvYmphcG5nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5MDk0MTQsImV4cCI6MjEwMDQ4NTQxNH0.3vn9Pm5G3kKPKJrDAjUVgh5gXhYgawgKiM3bFstFEAk'), -- gitleaks:allow
       estagio = 'em_implantacao',
       ligada_em = coalesce(ligada_em, now()),
       ativa = true,
       atualizado_em = now()
 where codigo = 'hello'
   and exists (select 1 from vault.secrets where name = 'promo360_leitura_hello');
