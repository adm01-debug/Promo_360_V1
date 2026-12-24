-- Verifica 20261225100400_medida_serie_diaria.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when relrowsecurity then 'ok: medida.serie_diaria com RLS' else 'FALHOU: medida.serie_diaria sem RLS' end
from pg_class where oid = 'medida.serie_diaria'::regclass;

select case when count(*) = 0 then 'ok: nenhuma linha da série anterior a ligada_em da fonte'
            else 'FALHOU: ' || count(*) || ' linhas da série antes de a fonte ser ligada' end
from medida.serie_diaria s join ingestao.fonte f on f.codigo = s.fonte
where f.ligada_em is null or s.dia < (f.ligada_em at time zone 'America/Sao_Paulo')::date;

select case when not has_function_privilege('authenticated', 'medida.fechar_dia(date)', 'execute')
             and not has_function_privilege('authenticated', 'medida.reabrir_atrasados()', 'execute')
            then 'ok: fechar_dia e reabrir_atrasados fechadas para sessão de usuário'
            else 'FALHOU: authenticated executa rotina da série diária' end;
