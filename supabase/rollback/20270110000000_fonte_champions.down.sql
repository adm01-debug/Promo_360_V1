-- Desfaz 20270110000000_fonte_champions.sql. Desliga a fonte `champions` (a rotina `coleta-champions` sai pelo gatilho da agenda). Não apaga o que já foi coletado.
update ingestao.fonte
   set ativa = false,
       estagio = 'aguardando_implantacao',
       url_porta = null,
       cabecalho_da_chave = 'Authorization',
       prefixo_da_chave = 'Bearer ',
       cabecalhos_publicos = '{}'::jsonb,
       ligada_em = null,
       atualizado_em = now()
 where codigo = 'champions';
