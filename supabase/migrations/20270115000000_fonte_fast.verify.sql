-- Verifica 20270115000000_fonte_fast.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when not exists (select 1 from vault.secrets where name = 'promo360_leitura_fast')
            then case when (select not ativa from ingestao.fonte where codigo = 'fast') then 'ok: sem o segredo no Vault a fonte fast segue desligada' else 'FALHOU: fonte fast ligada sem segredo no Vault' end
            when (select ativa and estagio = 'em_implantacao' and ligada_em is not null from ingestao.fonte where codigo = 'fast')
            then 'ok: fonte fast ligada, em implantação, com data de estreia' else 'FALHOU: fonte fast não está ligada' end;
select case when (select url_porta is null or url_porta = 'https://uoujzvpecohinketylud.supabase.co/functions/v1/erp-api/porta/indicadores-360' from ingestao.fonte where codigo = 'fast')
            then 'ok: endereço é a porta indicadores-360 do Fast (ou vazio, se desligada)' else 'FALHOU: endereço da porta do Fast diferente do combinado' end;
select case when (select not ativa or (cabecalho_da_chave = 'x-api-key' and prefixo_da_chave = '' and cabecalhos_publicos ? 'Authorization') from ingestao.fonte where codigo = 'fast')
            then 'ok: chave vai em x-api-key e a chave pública do Fast em Authorization' else 'FALHOU: cabeçalhos da fonte fast' end;
select case when (select count(*) from cron.job where jobname = 'coleta-fast' and active) = (select count(*) from ingestao.fonte where codigo = 'fast' and ativa)
            then 'ok: rotina coleta-fast acompanha a fonte' else 'FALHOU: rotina coleta-fast não acompanha a fonte' end;
