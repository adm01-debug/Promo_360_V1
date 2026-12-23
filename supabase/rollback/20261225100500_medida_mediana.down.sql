-- Desfaz 20261225100500_medida_mediana.sql. Não perde dado; valores "histórico em formação" voltam a "com dado" na próxima leitura.
create or replace function medida.estado_do_valor(p_indicador text, p_valor numeric, p_n_amostra integer) returns text
language sql
stable
set search_path = ''
as $$
  select case when p_valor is null then 'sem_dado' else 'com_dado' end;
$$;
select set_config('p360.motivo', 'reversão da etapa 089', false);
delete from config.parametro where chave = 'medida.amostra_minima_padrao';
select set_config('p360.motivo', '', false);
alter table medida.indicador drop constraint if exists indicador_tempo_sem_media, drop column if exists amostra_minima;
drop function if exists medida.pior_quarto(numeric[]);
drop function if exists medida.pior_caso(numeric[], text);
drop function if exists medida.mediana(numeric[]);
