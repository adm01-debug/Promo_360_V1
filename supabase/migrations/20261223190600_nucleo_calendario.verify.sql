-- Verifica 20261223190600_nucleo_calendario.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 7 then 'ok: as sete funções de calendário existem, com search_path vazio'
            else 'FALHOU: esperadas 7 funções de calendário com search_path vazio, achadas ' || count(*) end
from pg_proc
where pronamespace = 'nucleo'::regnamespace and proconfig @> array['search_path=""']
  and proname in ('eh_feriado','eh_dia_util','dias_uteis_entre','somar_dias_uteis','horas_uteis_entre','prazo_em_horas_uteis','horas_de_escala_entre');

select case when bool_and(has_function_privilege('authenticated', oid, 'EXECUTE') and has_function_privilege('service_role', oid, 'EXECUTE') and not has_function_privilege('anon', oid, 'EXECUTE'))
            then 'ok: executáveis por authenticated e service_role, não por anon'
            else 'FALHOU: privilégio de função de calendário fora do esperado' end
from pg_proc
where pronamespace = 'nucleo'::regnamespace
  and proname in ('eh_feriado','eh_dia_util','dias_uteis_entre','somar_dias_uteis','horas_uteis_entre','prazo_em_horas_uteis','horas_de_escala_entre');

-- Sábado nunca é dia útil, com ou sem feriado carregado (2027-01-02 é sábado).
select case when not nucleo.eh_dia_util(date '2027-01-02', null) then 'ok: sábado não é dia útil'
            else 'FALHOU: sábado contou como dia útil' end;

-- 18h em ponto já está fora: uma hora útil pedida às 18h de uma sexta vence às 9h do próximo dia útil.
select case when (nucleo.prazo_em_horas_uteis(timestamptz '2027-01-08 18:00 America/Sao_Paulo', 1, null) at time zone 'America/Sao_Paulo')::time = time '09:00'
            then 'ok: prazo iniciado às 18h conta da próxima abertura'
            else 'FALHOU: prazo iniciado às 18h não caiu às 9h do próximo dia útil' end;
