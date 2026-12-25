-- Desfaz 20270115000000_fonte_fast.sql. Desliga a fonte `fast` (a rotina `coleta-fast` sai pelo gatilho da agenda). Não apaga o que já foi coletado.
update ingestao.fonte
   set ativa = false,
       estagio = 'aguardando_implantacao',
       url_porta = null,
       cabecalho_da_chave = 'Authorization',
       prefixo_da_chave = 'Bearer ',
       cabecalhos_publicos = '{}'::jsonb,
       ligada_em = null,
       atualizado_em = now()
 where codigo = 'fast';
