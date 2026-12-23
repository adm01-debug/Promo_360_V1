-- Verifica 20261223200000_ingestao_validar_carga.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select relrowsecurity from pg_class where oid = to_regclass('medida.indicador'))
            then 'ok: medida.indicador existe com RLS' else 'FALHOU: medida.indicador sem RLS ou ausente' end;

select case when (select prosecdef and proconfig @> array['search_path=""'] from pg_proc
                  where oid = 'ingestao.validar_carga(jsonb,text)'::regprocedure)
            then 'ok: ingestao.validar_carga é SECURITY DEFINER com search_path vazio'
            else 'FALHOU: ingestao.validar_carga fora do padrão' end;

select case when not has_function_privilege('authenticated', 'ingestao.validar_carga(jsonb,text)', 'EXECUTE')
             and not has_function_privilege('anon', 'ingestao.validar_carga(jsonb,text)', 'EXECUTE')
            then 'ok: authenticated e anon sem EXECUTE em ingestao.validar_carga'
            else 'FALHOU: usuário comum executa ingestao.validar_carga' end;

select case when config.valor_numerico('ingestao.relogio_futuro_tolerancia_s') is not null
            then 'ok: tolerância de relógio em config.parametro'
            else 'FALHOU: parâmetro ingestao.relogio_futuro_tolerancia_s ausente' end;

select case when (select motivo from ingestao.validar_carga('{"cpf": "x"}'::jsonb, '1')) = 'dado_proibido'
            then 'ok: campo fora do contrato é dado_proibido' else 'FALHOU: campo fora do contrato não foi recusado' end;
