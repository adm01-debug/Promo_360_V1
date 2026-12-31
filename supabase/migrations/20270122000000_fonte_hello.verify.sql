-- Verifica 20270122000000_fonte_hello.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when not exists (select 1 from vault.secrets where name = 'promo360_leitura_hello')
            then case when (select not ativa from ingestao.fonte where codigo = 'hello') then 'ok: sem o segredo no Vault a fonte hello segue desligada' else 'FALHOU: fonte hello ligada sem segredo no Vault' end
            when (select ativa and estagio = 'em_implantacao' and ligada_em is not null from ingestao.fonte where codigo = 'hello')
            then 'ok: fonte hello ligada, em implantação, com data de estreia' else 'FALHOU: fonte hello não está ligada' end;
select case when (select not ativa or url_porta = 'https://cfmlmcdyjuotqobjapng.supabase.co/rest/v1/rpc/indicadores_360_hello' from ingestao.fonte where codigo = 'hello')
            then 'ok: endereço é a porta indicadores-360 do Hello (ou desligada)' else 'FALHOU: endereço da porta do Hello diferente do combinado' end;
select case when (select not ativa or (cabecalho_da_chave = 'X-Indicadores-Chave' and prefixo_da_chave = '' and cabecalhos_publicos ? 'apikey') from ingestao.fonte where codigo = 'hello')
            then 'ok: chave vai em X-Indicadores-Chave e a chave pública do Hello em apikey' else 'FALHOU: cabeçalhos da fonte hello' end;
select case when (select count(*) from cron.job where jobname = 'coleta-hello' and active) = (select count(*) from ingestao.fonte where codigo = 'hello' and ativa)
            then 'ok: rotina coleta-hello acompanha a fonte' else 'FALHOU: rotina coleta-hello não acompanha a fonte' end;
