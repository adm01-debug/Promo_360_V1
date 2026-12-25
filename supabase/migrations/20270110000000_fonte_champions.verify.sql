-- Verifica 20270110000000_fonte_champions.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when not exists (select 1 from vault.secrets where name = 'promo360_leitura_champions')
            then case when (select not ativa from ingestao.fonte where codigo = 'champions') then 'ok: sem o segredo no Vault a fonte champions segue desligada' else 'FALHOU: fonte champions ligada sem segredo no Vault' end
            when (select ativa and estagio = 'em_implantacao' and ligada_em is not null from ingestao.fonte where codigo = 'champions')
            then 'ok: fonte champions ligada, em implantação, com data de estreia' else 'FALHOU: fonte champions não está ligada' end;
select case when (select not ativa or url_porta = 'https://usyxfpqlsspldubptrdl.supabase.co/rest/v1/rpc/indicadores_360_champions' from ingestao.fonte where codigo = 'champions')
            then 'ok: endereço é a porta indicadores-360 do Champions (ou desligada)' else 'FALHOU: endereço da porta do Champions diferente do combinado' end;
select case when (select not ativa or (cabecalho_da_chave = 'X-Indicadores-Chave' and prefixo_da_chave = '' and cabecalhos_publicos ? 'apikey') from ingestao.fonte where codigo = 'champions')
            then 'ok: chave vai em X-Indicadores-Chave e a chave pública do Champions em apikey' else 'FALHOU: cabeçalhos da fonte champions' end;
select case when (select count(*) from cron.job where jobname = 'coleta-champions' and active) = (select count(*) from ingestao.fonte where codigo = 'champions' and ativa)
            then 'ok: rotina coleta-champions acompanha a fonte' else 'FALHOU: rotina coleta-champions não acompanha a fonte' end;
