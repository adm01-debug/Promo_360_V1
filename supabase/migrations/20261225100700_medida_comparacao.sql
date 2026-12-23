-- Etapa 091 · lote F4-1 · comparação com o período anterior e com a meta; "histórico em formação".
-- Período padrão vem de config.parametro (periodo.padrao). A comparação só existe quando o período anterior
-- está inteiro depois de a fonte ser ligada (Q55); antes disso a resposta traz a data em que passa a existir.
-- Meta em branco ([SUA META]) devolve "sem meta", nunca percentual.
-- Verificação: 20261225100700_medida_comparacao.verify.sql · Reversão: supabase/rollback/20261225100700_medida_comparacao.down.sql

-- Quem lê as funções de medida: a rotina, ou a sessão que pode ver o painel do indicador (senão 42501).
create function medida.exigir_leitura(p_indicador text) returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if coalesce(nullif(current_setting('role', true), ''), 'none') not in ('anon', 'authenticated')
     and coalesce((select auth.jwt() ->> 'role'), 'service_role') = 'service_role' then
    return;
  end if;
  if not exists (
    select 1 from medida.indicador i
    where i.codigo = p_indicador and acesso.pode_ver_painel(i.painel)
      and (i.dado_sensivel is null or acesso.pode_ver_dado_sensivel(i.dado_sensivel))
  ) then
    raise exception 'sem acesso a este indicador' using errcode = '42501';
  end if;
end;
$$;
comment on function medida.exigir_leitura(text) is 'Primeira instrução das funções de leitura de medida: a rotina passa; sessão de usuário só com o painel (e o dado sensível) do indicador liberado.';
revoke execute on function medida.exigir_leitura(text) from public;
grant execute on function medida.exigir_leitura(text) to authenticated, service_role;

create function medida.periodo_padrao() returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.valor #>> '{}' from config.parametro p where p.chave = 'periodo.padrao'), 'este_mes');
$$;
comment on function medida.periodo_padrao() is 'Período padrão do painel, lido de config.parametro (periodo.padrao).';
revoke execute on function medida.periodo_padrao() from public;
grant execute on function medida.periodo_padrao() to authenticated, service_role;

-- Limites do período pedido e do anterior, no dia de São Paulo. p_hoje existe para o teste fixar a data.
create function medida.limites_do_periodo(p_periodo text, p_hoje date default null)
returns table (tipo text, inicio date, inicio_anterior date, fim_anterior date)
language sql
stable
set search_path = ''
as $$
  with h as (select coalesce(p_hoje, (clock_timestamp() at time zone 'America/Sao_Paulo')::date) as hoje)
  select t.tipo, t.inicio, t.inicio_anterior, (t.inicio - 1) as fim_anterior
  from h, lateral (
    select 'mes' as tipo, date_trunc('month', h.hoje)::date as inicio, (date_trunc('month', h.hoje) - interval '1 month')::date as inicio_anterior
    where p_periodo = 'este_mes'
    union all
    select 'semana', date_trunc('week', h.hoje)::date, (date_trunc('week', h.hoje) - interval '7 days')::date where p_periodo = 'esta_semana'
    union all
    select 'dia', h.hoje, h.hoje - 1 where p_periodo = 'hoje'
  ) t;
$$;
comment on function medida.limites_do_periodo(text, date) is 'Tipo de período, início e limites do período anterior para este_mes, esta_semana e hoje.';
revoke execute on function medida.limites_do_periodo(text, date) from public;
grant execute on function medida.limites_do_periodo(text, date) to authenticated, service_role;

create function medida.comparar_periodo(p_indicador text, p_recorte bigint, p_periodo text default null, p_hoje date default null) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_periodo text := coalesce(p_periodo, medida.periodo_padrao());
  v_hoje date := coalesce(p_hoje, (clock_timestamp() at time zone 'America/Sao_Paulo')::date);
  v_lim record;
  v_ind medida.indicador;
  v_atual medida.valor_atual;
  v_ligada date;
  v_alvo date;
  v_dias integer;
  v_anterior numeric;
  v_direcao text;
begin
  perform medida.exigir_leitura(p_indicador);
  select l.* into v_lim from medida.limites_do_periodo(v_periodo, v_hoje) l;
  if not found then
    raise exception 'período desconhecido: %', v_periodo using errcode = '22023';
  end if;
  select i.* into strict v_ind from medida.indicador i where i.codigo = p_indicador;

  select v.* into v_atual from medida.valor_atual v
  where v.indicador = p_indicador and v.recorte_id = p_recorte and v.periodo_tipo = v_lim.tipo and v.periodo_inicio = v_lim.inicio;
  if not found or v_atual.valor is null then
    return jsonb_build_object('estado', 'sem_dado', 'periodo', v_periodo);
  end if;

  -- O período anterior tem de estar inteiro depois de a fonte ser ligada.
  select (f.ligada_em at time zone 'America/Sao_Paulo')::date into v_ligada from ingestao.fonte f where f.codigo = v_atual.fonte;
  if v_ligada is null or v_ligada > v_lim.inicio_anterior then
    return jsonb_build_object('estado', 'historico_em_formacao', 'periodo', v_periodo, 'atual', v_atual.valor,
      'comparacao_disponivel_em', case v_lim.tipo
        when 'mes' then (date_trunc('month', coalesce(v_ligada, v_hoje) - 1) + interval '2 months')::date
        when 'semana' then (date_trunc('week', coalesce(v_ligada, v_hoje) - 1) + interval '14 days')::date
        else coalesce(v_ligada, v_hoje) + 1 end);
  end if;

  -- Mês e semana em curso comparam com o mesmo número de dias úteis do período anterior.
  if v_lim.tipo = 'dia' then
    v_alvo := v_lim.fim_anterior;
  else
    v_dias := greatest(nucleo.dias_uteis_entre(v_lim.inicio - 1, v_hoje, null), 1);
    v_alvo := least(nucleo.somar_dias_uteis(v_lim.inicio_anterior - 1, v_dias, null), v_lim.fim_anterior);
  end if;
  select s.valor into v_anterior from medida.serie_diaria s
  where s.indicador = p_indicador and s.recorte_id = p_recorte and s.periodo_tipo = v_lim.tipo
    and s.dia between v_lim.inicio_anterior and v_alvo
  order by s.dia desc limit 1;
  if v_anterior is null then
    return jsonb_build_object('estado', 'sem_dado_anterior', 'periodo', v_periodo, 'atual', v_atual.valor, 'comparado_ate', v_alvo);
  end if;

  v_direcao := case
    when v_atual.valor = v_anterior then 'igual'
    when v_ind.sentido = 'neutro' then 'sem_direcao'
    when (v_atual.valor > v_anterior) = (v_ind.sentido = 'maior_melhor') then 'melhor'
    else 'pior' end;
  return jsonb_build_object('estado', 'comparado', 'periodo', v_periodo, 'atual', v_atual.valor, 'anterior', v_anterior,
    'comparado_ate', v_alvo, 'variacao', v_atual.valor - v_anterior,
    'variacao_pct', case when v_anterior <> 0 then round((v_atual.valor - v_anterior) / abs(v_anterior) * 100, 1) end,
    'direcao', v_direcao);
end;
$$;
comment on function medida.comparar_periodo(text, bigint, text, date) is
  'Compara o valor do período com o anterior (mesmo número de dias úteis). Sem o período anterior inteiro depois de ligada_em devolve historico_em_formacao e a data em que a comparação passa a existir.';
revoke execute on function medida.comparar_periodo(text, bigint, text, date) from public;
grant execute on function medida.comparar_periodo(text, bigint, text, date) to authenticated, service_role;

create function medida.contra_meta(p_indicador text, p_recorte bigint, p_periodo text default null, p_hoje date default null) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_periodo text := coalesce(p_periodo, medida.periodo_padrao());
  v_hoje date := coalesce(p_hoje, (clock_timestamp() at time zone 'America/Sao_Paulo')::date);
  v_lim record;
  v_ind medida.indicador;
  v_atual numeric;
  v_meta numeric;
  v_origem text;
  v_recorte jsonb;
begin
  perform medida.exigir_leitura(p_indicador);
  select l.* into v_lim from medida.limites_do_periodo(v_periodo, v_hoje) l;
  if not found then
    raise exception 'período desconhecido: %', v_periodo using errcode = '22023';
  end if;
  select i.* into strict v_ind from medida.indicador i where i.codigo = p_indicador;
  select jsonb_strip_nulls(jsonb_build_object('empresa', nullif(r.empresa, 'todas'), 'setor', r.setor, 'pessoa', r.pessoa,
           'cliente', r.cliente, 'ramo', r.ramo, 'produto', r.produto))
    into v_recorte from medida.recorte r where r.id = p_recorte;

  -- A meta mais específica do período: mês, depois trimestre, depois ano.
  select m.valor, m.origem into v_meta, v_origem from config.meta m
  where m.indicador_codigo = p_indicador and m.recorte = coalesce(v_recorte, '{}'::jsonb)
    and m.periodo in (to_char(v_hoje, 'YYYY-MM'), to_char(v_hoje, 'YYYY') || '-T' || to_char(v_hoje, 'Q'), to_char(v_hoje, 'YYYY'))
  order by (m.periodo ~ '-[0-9]{2}$') desc, (m.periodo like '%-T%') desc limit 1;
  if v_meta is null then
    return jsonb_build_object('estado', 'sem_meta', 'periodo', v_periodo);
  end if;

  select v.valor into v_atual from medida.valor_atual v
  where v.indicador = p_indicador and v.recorte_id = p_recorte and v.periodo_tipo = v_lim.tipo and v.periodo_inicio = v_lim.inicio;
  if v_atual is null then
    return jsonb_build_object('estado', 'sem_dado', 'periodo', v_periodo, 'meta', v_meta, 'origem_da_meta', v_origem);
  end if;
  return jsonb_build_object('estado', 'com_meta', 'periodo', v_periodo, 'meta', v_meta, 'origem_da_meta', v_origem, 'atual', v_atual,
    'diferenca', v_atual - v_meta,
    'percentual_da_meta', case when v_meta <> 0 then round(v_atual / v_meta * 100, 1) end,
    'situacao', case
      when v_ind.sentido = 'neutro' then 'sem_direcao'
      when v_atual = v_meta or (v_atual > v_meta) = (v_ind.sentido = 'maior_melhor') then 'dentro'
      else 'fora' end);
end;
$$;
comment on function medida.contra_meta(text, bigint, text, date) is
  'Compara o valor do período com a meta de config.meta (mês, trimestre ou ano). Meta em branco devolve sem_meta, nunca percentual.';
revoke execute on function medida.contra_meta(text, bigint, text, date) from public;
grant execute on function medida.contra_meta(text, bigint, text, date) to authenticated, service_role;
