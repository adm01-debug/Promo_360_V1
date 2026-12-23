-- Verifica 20261223201400_ingestao_uso.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select rowsecurity from pg_tables where schemaname = 'ingestao' and tablename = 'uso_diario')
            then 'ok: ingestao.uso_diario com RLS ligada' else 'FALHOU: ingestao.uso_diario sem RLS ou ausente' end;

select case when config.valor_numerico('edge.teto_chamadas_mes') > 0
            then 'ok: teto de chamadas de edge em config.parametro (' || config.valor_numerico('edge.teto_chamadas_mes') || ' por mês)'
            else 'FALHOU: teto de chamadas de edge ausente em config.parametro' end;

select case when (select valor from config.limite_alerta where regra_codigo = 'A-P13-G0-15'
                  and nome_limite = 'chamadas de edge: percentual do teto do mês') between 1 and 100
            then 'ok: limite de aviso em config.limite_alerta (regra A-P13-G0-15)'
            else 'FALHOU: limite de aviso ausente em config.limite_alerta' end;

select case when (select prosrc !~ '500000' and prosrc ~ 'config\.limite_alerta' and prosrc ~ 'edge\.teto_chamadas_mes'
                  from pg_proc where oid = 'ingestao.registrar_uso(date)'::regprocedure)
            then 'ok: registrar_uso lê teto e limite da configuração, sem número fixo'
            else 'FALHOU: registrar_uso com número fixo ou sem ler a configuração' end;

select case when count(*) = 0 then 'ok: nenhum dia com projeção acima do limite sem estar marcado'
            else 'FALHOU: ' || count(*) || ' dia(s) com a marca de limite errada' end
from ingestao.uso_diario u
where u.acima_do_limite is distinct from (u.projecao_mes >= config.valor_numerico('edge.teto_chamadas_mes')
  * (select valor from config.limite_alerta where regra_codigo = 'A-P13-G0-15' and nome_limite = 'chamadas de edge: percentual do teto do mês') / 100);
