-- Verifica 20261223200300_ingestao_registros.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 3 then 'ok: RLS ligada em execucao_coleta, rejeitado e item_aceito'
            else 'FALHOU: esperadas 3 tabelas com RLS, achadas ' || count(*) end
from pg_tables where schemaname = 'ingestao' and tablename in ('execucao_coleta', 'rejeitado', 'item_aceito') and rowsecurity;

select case when count(*) = 0 then 'ok: ingestao.rejeitado sem coluna de carga livre (json ou texto sem limite)'
            else 'FALHOU: ingestao.rejeitado tem coluna de carga livre' end
from information_schema.columns c
where c.table_schema = 'ingestao' and c.table_name = 'rejeitado'
  and (c.data_type in ('json', 'jsonb')
       or (c.data_type = 'text' and not exists (
             select 1 from pg_constraint k
             where k.conrelid = 'ingestao.rejeitado'::regclass and k.contype = 'c'
               and pg_get_constraintdef(k.oid) like '%' || c.column_name || '%')
           and c.column_name <> 'fonte'));

select case when to_regclass('ingestao.item_aceito_pendente') is not null
            then 'ok: índice parcial da fila pendente existe' else 'FALHOU: índice item_aceito_pendente ausente' end;

select case when count(*) = 0 then 'ok: nenhuma coluna timestamp sem fuso em ingestao'
            else 'FALHOU: ' || count(*) || ' coluna(s) timestamp sem fuso em ingestao' end
from information_schema.columns where table_schema = 'ingestao' and data_type = 'timestamp without time zone';
