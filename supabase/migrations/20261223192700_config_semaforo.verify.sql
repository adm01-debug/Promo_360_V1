-- Verifica 20261223192700_config_semaforo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select array_agg(enumlabel::text order by enumsortorder) from pg_enum where enumtypid = 'config.cor'::regtype)
                 = array['verde', 'amarelo', 'vermelho', 'cinza']
            then 'ok: tipo config.cor com as quatro cores' else 'FALHOU: tipo config.cor ausente ou diferente' end;

select case when config.calcular_cor(false, null, 10, 'maior_melhor', 10, false, false) = 'cinza'
            then 'ok: sem dado é cinza' else 'FALHOU: sem dado não devolveu cinza' end;

-- Varredura: nenhuma combinação sem dado devolve verde.
select case when count(*) = 0 then 'ok: nenhuma combinação sem dado devolve verde'
            else 'FALHOU: ' || count(*) || ' combinação(ões) sem dado devolvem verde' end
from unnest(array[null, 0, 5, 10, 20]::numeric[]) v,
     unnest(array[null, 0, 10]::numeric[]) m,
     unnest(array['maior_melhor', 'menor_melhor', null]) s,
     unnest(array[null, 0, 10]::numeric[]) t,
     unnest(array[true, false]) c,
     unnest(array[true, false]) a
where config.calcular_cor(false, v, m, s, t, c, a) = 'verde';

select case when config.calcular_cor(true, 12, 10, 'maior_melhor', 10, true, false) = 'vermelho'
            then 'ok: crítico aberto é vermelho mesmo dentro da meta' else 'FALHOU: crítico aberto não devolveu vermelho' end;

select case when count(*) = 4 then 'ok: os quatro parâmetros do semáforo existem, com fonte'
            else 'FALHOU: esperados 4 parâmetros do semáforo com fonte, achados ' || count(*) end
from config.parametro
where chave in ('semaforo.amarelo_vira_vermelho_dias_uteis', 'semaforo.amarelo_tolerancia_pct',
                'semaforo.permanencia_minima_dia_min', 'semaforo.permanencia_minima_mes_dias')
  and btrim(fonte) <> '';

select case when count(*) = 3 then 'ok: as três funções com search_path vazio'
            else 'FALHOU: função do semáforo sem search_path vazio' end
from pg_proc
where pronamespace = 'config'::regnamespace and proname in ('calcular_cor', 'valor_numerico', 'amarelo_venceu')
  and proconfig @> array['search_path=""'];
