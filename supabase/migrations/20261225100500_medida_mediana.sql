-- Etapa 089 · lote F4-1 · mediana, pior caso e pior quarto; amostra mínima; média proibida para tempo.
-- Todo tempo sai em mediana e pior caso (Q15). Mediana entregue pronta pelo dono não é recalculada:
-- guarda-se o valor e o n_amostra. Abaixo da amostra mínima o valor sai "histórico em formação".
-- Verificação: 20261225100500_medida_mediana.verify.sql · Reversão: supabase/rollback/20261225100500_medida_mediana.down.sql

create function medida.mediana(p_valores numeric[]) returns numeric
language sql
immutable
set search_path = ''
as $$
  select percentile_cont(0.5) within group (order by v)::numeric from unnest(p_valores) v where v is not null;
$$;
comment on function medida.mediana(numeric[]) is 'Mediana dos valores não nulos; lista vazia devolve nulo.';

create function medida.pior_caso(p_valores numeric[], p_sentido text) returns numeric
language sql
immutable
set search_path = ''
as $$
  select case p_sentido when 'maior_melhor' then min(v) when 'menor_melhor' then max(v) end
  from unnest(p_valores) v where v is not null;
$$;
comment on function medida.pior_caso(numeric[], text) is 'Pior caso conforme o sentido: o maior quando menor é melhor (tempo), o menor quando maior é melhor (margem). Sentido neutro devolve nulo.';

create function medida.pior_quarto(p_valores numeric[]) returns numeric
language sql
immutable
set search_path = ''
as $$
  select percentile_cont(0.75) within group (order by v)::numeric from unnest(p_valores) v where v is not null;
$$;
comment on function medida.pior_quarto(numeric[]) is 'Percentil 75: o limite a partir do qual está o quarto mais lento (relógio do orçamento).';

revoke execute on function medida.mediana(numeric[]), medida.pior_caso(numeric[], text), medida.pior_quarto(numeric[]) from public;
grant execute on function medida.mediana(numeric[]), medida.pior_caso(numeric[], text), medida.pior_quarto(numeric[]) to authenticated, service_role;

alter table medida.indicador
  add column amostra_minima integer check (amostra_minima >= 1),
  add constraint indicador_tempo_sem_media check (
    tipo_agregacao <> 'media' or unidade is null
    or unidade not in ('s', 'min', 'h', 'horas', 'horas_uteis', 'dias', 'dias_uteis'));
comment on column medida.indicador.amostra_minima is 'Amostra mínima deste indicador. Nulo = usa o parâmetro medida.amostra_minima_padrao.';

select set_config('p360.motivo', 'carga inicial: amostra mínima padrão do motor de medidas (etapa 089)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('medida.amostra_minima_padrao', 'null'::jsonb, 'casos',
   'Quantos casos um número precisa ter para deixar de sair como "histórico em formação". Vazio = sem mínimo.',
   'a confirmar com o dono (etapa 089)', 'a_confirmar', true)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

create or replace function medida.estado_do_valor(p_indicador text, p_valor numeric, p_n_amostra integer) returns text
language sql
stable
set search_path = ''
as $$
  select case
    when p_valor is null then 'sem_dado'
    when p_n_amostra is not null
         and p_n_amostra < coalesce((select i.amostra_minima from medida.indicador i where i.codigo = p_indicador),
                                    config.valor_numerico('medida.amostra_minima_padrao')::integer)
      then 'historico_em_formacao'
    else 'com_dado' end;
$$;
