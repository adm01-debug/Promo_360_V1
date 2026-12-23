-- Verifica 20261225100900_ingestao_transporte.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 3 then 'ok: ingestao.fonte tem cabecalho_da_chave, prefixo_da_chave e cabecalhos_publicos'
            else 'FALHOU: faltam colunas de transporte em ingestao.fonte' end
from information_schema.columns
where table_schema = 'ingestao' and table_name = 'fonte' and column_name in ('cabecalho_da_chave', 'prefixo_da_chave', 'cabecalhos_publicos');

select case when count(*) = 0 then 'ok: toda fonte existente continua no transporte padrão (Authorization: Bearer)'
            else 'FALHOU: ' || count(*) || ' fontes fora do padrão logo após a migration' end
from ingestao.fonte where tipo <> 'teste' and (cabecalho_da_chave <> 'Authorization' or cabecalhos_publicos <> '{}'::jsonb);

select case when not ingestao.cabecalhos_publicos_validos('{"apikey": "sb_secret_abc"}'::jsonb, 'X-Indicadores-Chave')
             and not ingestao.cabecalhos_publicos_validos('{"apikey": "sbp_abc"}'::jsonb, 'X-Indicadores-Chave')
             and ingestao.cabecalhos_publicos_validos('{"apikey": "sb_publishable_abc"}'::jsonb, 'X-Indicadores-Chave')
            then 'ok: cabeçalho público recusa valor com cara de segredo e aceita chave publicável'
            else 'FALHOU: a checagem de cabeçalhos públicos não separa segredo de valor público' end;

select case when count(*) = 0 then 'ok: nenhuma fonte foi ligada por esta migration'
            else 'FALHOU: ' || count(*) || ' fontes externas ativas' end
from ingestao.fonte where tipo = 'externa' and ativa;
