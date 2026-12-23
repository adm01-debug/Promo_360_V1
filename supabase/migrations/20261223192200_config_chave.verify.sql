-- Verifica 20261223192200_config_chave.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 8 then 'ok: as oito chaves jurídicas da espinha existem'
            else 'FALHOU: esperadas 8 chaves, achadas ' || count(*) end
from config.chave
where codigo in ('pessoa_onde_esteve', 'reconhecimento_facial', 'tempo_fora_por_pessoa', 'sentinela_tela_e_teclas',
                 'resumo_ia_ligacoes', 'linha_do_dia_individual', 'comparacao_entre_pessoas', 'sentinela_por_pessoa');

-- Chave ligada só é aceita com parecer e termo (a restrição garante); aqui se confere que nenhuma
-- está ligada sem os dois. Logo após a migration, nenhuma está ligada.
select case when count(*) = 0 then 'ok: nenhuma chave ligada sem parecer e termo de ciência'
            else 'FALHOU: ' || count(*) || ' chave(s) ligada(s) sem parecer ou termo' end
from config.chave
where ligada and (parecer_referencia is null or parecer_data is null or termo_ciencia_referencia is null or termo_ciencia_data is null);

select case when exists (select 1 from pg_constraint where conrelid = 'config.chave'::regclass and conname = 'chave_ligada_exige_parecer_e_termo')
            then 'ok: restrição de parecer e termo presente' else 'FALHOU: falta chave_ligada_exige_parecer_e_termo' end;

select case when not config.chave_ligada('codigo_que_nao_existe') then 'ok: chave desconhecida devolve falso'
            else 'FALHOU: chave desconhecida devolveu verdadeiro' end;

select case when not has_table_privilege('authenticated', 'config.chave', 'INSERT,UPDATE,DELETE')
            then 'ok: authenticated não escreve em config.chave' else 'FALHOU: authenticated escreve em config.chave' end;

select case when exists (select 1 from pg_trigger where tgrelid = 'config.chave'::regclass and not tgisinternal and tgfoid = 'config.registrar_alteracao()'::regprocedure)
            then 'ok: gatilho de histórico em config.chave' else 'FALHOU: config.chave sem gatilho de histórico' end;
