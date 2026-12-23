-- Verifica 20261223200100_ingestao_fonte_contrato.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 18 then 'ok: 18 fontes cadastradas (17 sistemas donos e a interna)'
            else 'FALHOU: esperadas 18 fontes, achadas ' || count(*) end
from ingestao.fonte where tipo in ('externa', 'interna');

select case when count(*) = 0 then 'ok: nenhuma fonte ativa ainda marcada como aguardando implantação'
            else 'FALHOU: ' || count(*) || ' fonte(s) ativa(s) em estágio aguardando_implantacao' end
from ingestao.fonte where ativa and tipo <> 'interna' and estagio = 'aguardando_implantacao';

select case when (select count(*) from pg_class where oid in ('ingestao.fonte'::regclass, 'ingestao.contrato'::regclass) and relrowsecurity) = 2
            then 'ok: RLS ligada em ingestao.fonte e ingestao.contrato' else 'FALHOU: RLS desligada' end;

select case when count(*) = 0 then 'ok: nenhuma coluna de ingestao.fonte guarda valor de segredo'
            else 'FALHOU: coluna suspeita em ingestao.fonte' end
from information_schema.columns
where table_schema = 'ingestao' and table_name = 'fonte' and column_name ~ '(senha|token|secret|chave_valor|password)';

select case when count(*) = 4 then 'ok: Champions, Gifts, Design e Estoki em modo de transição (Q77)'
            else 'FALHOU: esperadas 4 fontes em transição, achadas ' || count(*) end
from ingestao.fonte where modo_assinatura = 'transicao' and codigo in ('champions', 'gifts', 'design', 'estoki');

select case when count(*) = 17 then 'ok: 17 fontes com o contrato versão 1'
            else 'FALHOU: esperados 17 contratos versão 1, achados ' || count(*) end
from ingestao.contrato where versao = '1';
