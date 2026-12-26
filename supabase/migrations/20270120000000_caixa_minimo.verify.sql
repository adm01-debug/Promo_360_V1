-- Verifica 20270120000000_caixa_minimo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when exists (select 1 from config.parametro where chave = 'caixa.minimo' and visivel_na_tela and unidade = 'R$')
            then 'ok: o caixa mínimo existe e a tela lê' else 'FALHOU: parâmetro caixa.minimo' end;
