-- Verifica 20261225100600_nucleo_horas_uteis_setor.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: nucleo.horas_uteis_do_setor existe com search_path vazio'
            else 'FALHOU: nucleo.horas_uteis_do_setor ausente ou sem search_path vazio' end
from pg_proc where oid = 'nucleo.horas_uteis_do_setor(timestamptz, timestamptz, uuid)'::regprocedure
  and proconfig @> array['search_path=""'];

select case when not has_function_privilege('anon', 'nucleo.horas_uteis_do_setor(timestamptz, timestamptz, uuid)', 'execute')
            then 'ok: anon não executa nucleo.horas_uteis_do_setor'
            else 'FALHOU: anon executa nucleo.horas_uteis_do_setor' end;
