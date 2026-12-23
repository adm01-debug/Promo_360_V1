-- Verifica 20261223201100_ingestao_saude.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select rowsecurity from pg_tables where schemaname = 'ingestao' and tablename = 'saude_fonte')
            then 'ok: ingestao.saude_fonte com RLS ligada' else 'FALHOU: ingestao.saude_fonte sem RLS ou ausente' end;

select case when (select count(*) from ingestao.fonte f where not exists (select 1 from ingestao.saude_fonte s where s.fonte = f.codigo)) = 0
            then 'ok: toda fonte tem linha de saúde (' || (select count(*) from ingestao.saude_fonte) || ')'
            else 'FALHOU: fonte sem linha de saúde' end;

select case when count(*) = 0 then 'ok: nenhuma fonte desligada está muda ou com erro (fonte desligada é cinza)'
            else 'FALHOU: ' || count(*) || ' fonte(s) desligada(s) como muda ou com erro' end
from ingestao.saude_fonte s join ingestao.fonte f on f.codigo = s.fonte
where (not f.ativa or f.estagio = 'aguardando_implantacao') and s.estado <> 'aguardando_implantacao';

select case when count(*) = 0 then 'ok: nenhuma fonte "viva com movimento" sem movimento registrado'
            else 'FALHOU: ' || count(*) || ' fonte(s) verde(s) sem movimento' end
from ingestao.saude_fonte where estado = 'viva_com_movimento' and ultimo_movimento is null;

select case when (select count(*) from config.parametro where chave in
                  ('ingestao.fonte_muda_apos_min', 'ingestao.falhas_seguidas_para_erro', 'ingestao.movimento_janela_h')) = 3
            then 'ok: os três limites da saúde estão em config.parametro' else 'FALHOU: limite da saúde ausente em config.parametro' end;
