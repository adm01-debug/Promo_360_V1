-- Verifica 20261223190400_nucleo_escala.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when to_regclass('nucleo.escala_ref') is not null then 'ok: nucleo.escala_ref existe'
            else 'FALHOU: nucleo.escala_ref não existe' end;

select case when hora_inicio = time '08:00' and hora_fim = time '18:00' and dias_semana = array[1,2,3,4,5]::smallint[] and fuso = 'America/Sao_Paulo'
            then 'ok: expediente padrão 08h–18h, segunda a sexta, São Paulo'
            else 'FALHOU: expediente padrão diferente da régua do manual' end
from nucleo.expediente_padrao();

select case when hora_inicio = time '08:00' and hora_fim = time '18:00' and escala_nao_cadastrada and origem = 'padrao'
            then 'ok: pessoa sem escala recebe o padrão, marcado como escala não cadastrada'
            else 'FALHOU: escala_vigente sem escala não devolve o padrão marcado' end
from nucleo.escala_vigente('00000000-0000-0000-0000-000000000000', date '2027-01-04');

select case when count(*) = 2 then 'ok: as duas funções com search_path vazio'
            else 'FALHOU: função de escala sem search_path vazio' end
from pg_proc
where oid in ('nucleo.expediente_padrao()'::regprocedure, 'nucleo.escala_vigente(uuid, date)'::regprocedure)
  and proconfig @> array['search_path=""'];

select case when not has_function_privilege('anon', 'nucleo.escala_vigente(uuid, date)', 'EXECUTE')
             and has_function_privilege('authenticated', 'nucleo.escala_vigente(uuid, date)', 'EXECUTE')
            then 'ok: escala_vigente executável por authenticated e não por anon'
            else 'FALHOU: privilégio de escala_vigente fora do esperado' end;
