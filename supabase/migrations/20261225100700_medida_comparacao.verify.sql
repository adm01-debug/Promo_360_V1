-- Verifica 20261225100700_medida_comparacao.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when medida.periodo_padrao() = (select valor #>> '{}' from config.parametro where chave = 'periodo.padrao')
            then 'ok: período padrão lido de config.parametro (' || medida.periodo_padrao() || ')'
            else 'FALHOU: medida.periodo_padrao() não bate com config.parametro' end;

select case when count(*) = 4 then 'ok: funções de comparação com search_path vazio'
            else 'FALHOU: função de comparação ausente ou sem search_path vazio, achadas ' || count(*) end
from pg_proc where pronamespace = 'medida'::regnamespace
  and proname in ('comparar_periodo', 'contra_meta', 'exigir_leitura', 'limites_do_periodo') and proconfig @> array['search_path=""'];

select case when not has_function_privilege('anon', 'medida.comparar_periodo(text, bigint, text, date)', 'execute')
             and not has_function_privilege('anon', 'medida.contra_meta(text, bigint, text, date)', 'execute')
            then 'ok: anon não executa comparar_periodo nem contra_meta'
            else 'FALHOU: anon executa função de comparação' end;
