-- Verifica 20261225101500_alerta_supressao.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 1 then 'ok: parâmetro motor.borda_escala_min cadastrado'
            else 'FALHOU: falta o parâmetro motor.borda_escala_min' end
from config.parametro where chave = 'motor.borda_escala_min';

select case when prosrc like '%regra_posto_vigente%' and prosrc not like '%motivo_excecao%'
            then 'ok: alerta.contexto_suprime lê a tolerância de config.regra_posto e não lê motivo de afastamento'
            else 'FALHOU: alerta.contexto_suprime não é a versão da etapa 097' end
from pg_proc where oid = 'alerta.contexto_suprime(text, bigint, timestamptz, numeric)'::regprocedure;

select case when count(*) = 0 then 'ok: alerta.ocorrencia não guarda motivo de afastamento'
            else 'FALHOU: coluna de motivo em alerta.ocorrencia' end
from information_schema.columns where table_schema = 'alerta' and table_name = 'ocorrencia' and column_name like '%motivo%';
