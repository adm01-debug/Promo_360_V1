-- Verifica 20261223200900_ingestao_relogio.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when ingestao.dia_sp(timestamptz '2027-01-06 02:30:00+00') = date '2027-01-05'
            then 'ok: 23:30 de São Paulo cai no dia de São Paulo, não no dia UTC'
            else 'FALHOU: ingestao.dia_sp não usa o fuso de São Paulo' end;

select case when count(*) = 0 then 'ok: nenhuma coluna timestamp sem fuso em ingestao'
            else 'FALHOU: ' || count(*) || ' coluna(s) timestamp sem fuso em ingestao' end
from information_schema.columns where table_schema = 'ingestao' and data_type = 'timestamp without time zone';

select case when exists (select 1 from information_schema.columns
                         where table_schema = 'ingestao' and table_name = 'item_aceito' and column_name = 'chegou_atrasado')
             and exists (select 1 from pg_trigger where tgrelid = 'ingestao.item_aceito'::regclass and tgname = 'marcar_atraso')
            then 'ok: item_aceito.chegou_atrasado com o gatilho que marca o atraso'
            else 'FALHOU: coluna ou gatilho de atraso ausente' end;

select case when (select motivo from ingestao.validar_carga(
                    '{"contrato_versao": "1", "fonte": "x", "gerado_em": "2026-01-01T10:00:00", "sinal_de_vida": "2026-01-01T10:00:00-03:00", "itens": []}'::jsonb, '1'))
                 = 'esquema_invalido'
            then 'ok: instante sem fuso é recusado' else 'FALHOU: instante sem fuso foi aceito' end;
