-- Etapa 091 · lote F4-6 · os períodos da tela (Q29): hoje, esta_semana, este_mes, mes_anterior, este_trimestre e
-- este_ano, no dia de São Paulo, com o período anterior equivalente e a meta do período. A fonte pode entregar
-- trimestre e ano; o que ela não entregar o motor acumula dos meses, só do que se soma no tempo. Falta mês = sem
-- dado (nunca zero); fonte ligada no meio do período = histórico em formação.
-- Verificação: 20261227000100_medida_periodos.verify.sql · Reversão: supabase/rollback/20261227000100_medida_periodos.down.sql

alter table medida.valor_atual drop constraint valor_atual_periodo_tipo_check,
  add constraint valor_atual_periodo_tipo_check check (periodo_tipo in ('agora', 'dia', 'semana', 'mes', 'trimestre', 'ano'));
alter table medida.serie_diaria drop constraint serie_diaria_periodo_tipo_check,
  add constraint serie_diaria_periodo_tipo_check check (periodo_tipo in ('agora', 'dia', 'semana', 'mes', 'trimestre', 'ano'));
-- Só acumula o que de fato se soma no tempo. Foto do momento (ordens em risco, conversas aguardando, alertas
-- abertos, sistemas fora do ar) contaria a mesma coisa várias vezes. A marca é por indicador: a carga do catálogo
-- não a altera. 'soma' no catálogo não basta, porque também serve para somar departamentos.
alter table medida.indicador add column soma_no_periodo boolean not null default false;
comment on column medida.indicador.soma_no_periodo is 'Trimestre e ano são a soma dos meses (acontecimentos, não foto do momento).';
update medida.indicador set soma_no_periodo = true where codigo = 'P13.F2.I08';

create index valor_atual_mes on medida.valor_atual (indicador, recorte_id, periodo_inicio) where periodo_tipo = 'mes';

-- Trimestre e ano a partir dos meses, só para indicador somável. Exige todos os meses desde que a fonte foi ligada
-- (ou desde o início do período) até o mês corrente; faltou um, o acumulado vira "sem dado".
create function medida.acumular(p_desde timestamptz) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mes_atual date := date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo')::date;
  v_g record;
  v_s record;
  v_fim date;
  v_primeiro date;
  v_ultimo date;
  v_completo boolean;
  v_n integer := 0;
begin
  perform ingestao.exigir_rotina();
  for v_g in
    select distinct v.indicador, v.recorte_id, t.tipo, t.inicio, t.duracao
    from medida.valor_atual v
    join medida.indicador i on i.codigo = v.indicador and i.soma_no_periodo
    cross join lateral (values ('trimestre', date_trunc('quarter', v.periodo_inicio)::date, interval '3 months'),
                               ('ano', date_trunc('year', v.periodo_inicio)::date, interval '1 year')) t (tipo, inicio, duracao)
    where v.periodo_tipo = 'mes' and v.atualizado_em >= p_desde
  loop
    v_fim := (v_g.inicio + v_g.duracao)::date - 1;
    v_ultimo := least(date_trunc('month', v_fim)::date, v_mes_atual);
    select sum(m.valor) as valor, sum(m.n_amostra)::integer as n, max(m.gerado_em) as gerado_em, min(m.periodo_inicio) as primeiro,
           case when count(distinct m.fonte) = 1 then min(m.fonte) else 'promo360' end as fonte, min(m.unidade) as unidade,
           max((f.ligada_em at time zone 'America/Sao_Paulo')::date) as ligada,
           array_agg(distinct m.periodo_inicio) filter (where m.valor is not null) as meses
      into v_s
    from medida.valor_atual m join ingestao.fonte f on f.codigo = m.fonte
    where m.indicador = v_g.indicador and m.recorte_id = v_g.recorte_id and m.periodo_tipo = 'mes'
      and m.periodo_inicio between v_g.inicio and v_fim;
    v_primeiro := greatest(v_g.inicio, coalesce(date_trunc('month', v_s.ligada)::date, date_trunc('month', v_s.primeiro)::date));
    select coalesce(bool_and(d::date = any (coalesce(v_s.meses, '{}'))), false) into v_completo
    from generate_series(v_primeiro, v_ultimo, interval '1 month') d;
    if medida.gravar_valor(v_g.indicador, v_g.recorte_id, v_g.tipo, v_g.inicio, v_fim, case when v_completo then v_s.valor end,
         v_s.n, v_s.unidade, v_s.fonte, v_s.gerado_em, null, 'consolidado') then
      v_n := v_n + 1;
      -- Faltam os meses de antes de a fonte ser ligada: o total é parcial e sai marcado.
      update medida.valor_atual a set estado = 'historico_em_formacao'
      where a.indicador = v_g.indicador and a.recorte_id = v_g.recorte_id and a.periodo_tipo = v_g.tipo and a.periodo_inicio = v_g.inicio
        and a.origem = 'consolidado' and a.valor is not null and v_s.ligada > v_g.inicio;
    end if;
  end loop;
  return v_n;
end;
$$;
comment on function medida.acumular(timestamptz) is
  'Acumula trimestre e ano dos meses (só indicador com soma_no_periodo), sem cobrir o que a fonte entregou. Mês faltando = sem dado.';
revoke execute on function medida.acumular(timestamptz) from public;
grant execute on function medida.acumular(timestamptz) to service_role;

create or replace function medida.consolidar(p_desde timestamptz) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_g record;
  v_n integer := 0;
begin
  perform ingestao.exigir_rotina();

  -- 1. Subida de nível: pessoa → departamento (setor da pessoa no núcleo).
  for v_g in
    select v.indicador, v.periodo_tipo, min(v.periodo_inicio) as inicio, max(v.periodo_fim) as fim, r.empresa, s.chave_origem as setor,
           r.cliente, r.ramo, r.produto, sum(v.valor) as valor, sum(v.n_amostra)::integer as n,
           min(v.gerado_em) as gerado_em, case when count(distinct v.fonte) = 1 then min(v.fonte) else 'promo360' end as fonte,
           min(v.unidade) as unidade
    from medida.valor_atual v
    join medida.indicador i on i.codigo = v.indicador and i.tipo_agregacao in ('soma', 'contagem')
    join medida.recorte r on r.id = v.recorte_id and r.nivel = 'pessoa'
    join nucleo.pessoa_ref p on p.chave_dp = r.pessoa
    join nucleo.setor s on s.id = p.setor_id
    where v.valor is not null and (v.periodo_tipo not in ('trimestre', 'ano') or v.origem = 'fonte')
    group by v.indicador, v.periodo_tipo, case when v.periodo_tipo = 'agora' then null else v.periodo_inicio end,
             r.empresa, s.chave_origem, r.cliente, r.ramo, r.produto
    having max(v.atualizado_em) >= p_desde
  loop
    if medida.gravar_valor(v_g.indicador, medida.obter_recorte(v_g.empresa, v_g.setor, null, v_g.cliente, v_g.ramo, v_g.produto),
         v_g.periodo_tipo, v_g.inicio, v_g.fim, v_g.valor, v_g.n, v_g.unidade, v_g.fonte, v_g.gerado_em, null, 'consolidado') then
      v_n := v_n + 1;
    end if;
  end loop;

  -- 2. Subida de nível: departamento → empresa.
  for v_g in
    select v.indicador, v.periodo_tipo, min(v.periodo_inicio) as inicio, max(v.periodo_fim) as fim, r.empresa,
           r.cliente, r.ramo, r.produto, sum(v.valor) as valor, sum(v.n_amostra)::integer as n,
           min(v.gerado_em) as gerado_em, case when count(distinct v.fonte) = 1 then min(v.fonte) else 'promo360' end as fonte,
           min(v.unidade) as unidade
    from medida.valor_atual v
    join medida.indicador i on i.codigo = v.indicador and i.tipo_agregacao in ('soma', 'contagem')
    join medida.recorte r on r.id = v.recorte_id and r.nivel = 'departamento'
    where v.valor is not null and (v.periodo_tipo not in ('trimestre', 'ano') or v.origem = 'fonte')
    group by v.indicador, v.periodo_tipo, case when v.periodo_tipo = 'agora' then null else v.periodo_inicio end,
             r.empresa, r.cliente, r.ramo, r.produto
    having max(v.atualizado_em) >= p_desde
  loop
    if medida.gravar_valor(v_g.indicador, medida.obter_recorte(v_g.empresa, null, null, v_g.cliente, v_g.ramo, v_g.produto),
         v_g.periodo_tipo, v_g.inicio, v_g.fim, v_g.valor, v_g.n, v_g.unidade, v_g.fonte, v_g.gerado_em, null, 'consolidado') then
      v_n := v_n + 1;
    end if;
  end loop;

  -- 3. Consolidado "todas as empresas", em cada nível.
  for v_g in
    select v.indicador, v.periodo_tipo, min(v.periodo_inicio) as inicio, max(v.periodo_fim) as fim, r.setor, r.pessoa,
           r.cliente, r.ramo, r.produto, sum(v.valor) as valor, sum(v.n_amostra)::integer as n,
           min(v.gerado_em) as gerado_em, case when count(distinct v.fonte) = 1 then min(v.fonte) else 'promo360' end as fonte,
           min(v.unidade) as unidade
    from medida.valor_atual v
    join medida.indicador i on i.codigo = v.indicador and i.tipo_agregacao in ('soma', 'contagem')
    join medida.recorte r on r.id = v.recorte_id and r.empresa <> 'todas'
    where v.valor is not null and (v.periodo_tipo not in ('trimestre', 'ano') or v.origem = 'fonte')
    group by v.indicador, v.periodo_tipo, case when v.periodo_tipo = 'agora' then null else v.periodo_inicio end,
             r.setor, r.pessoa, r.cliente, r.ramo, r.produto
    having max(v.atualizado_em) >= p_desde
  loop
    if medida.gravar_valor(v_g.indicador, medida.obter_recorte(null, v_g.setor, v_g.pessoa, v_g.cliente, v_g.ramo, v_g.produto),
         v_g.periodo_tipo, v_g.inicio, v_g.fim, v_g.valor, v_g.n, v_g.unidade, v_g.fonte, v_g.gerado_em, null, 'consolidado') then
      v_n := v_n + 1;
    end if;
  end loop;
  return v_n;
end;
$$;

create or replace function medida.recalcular(p_desde timestamptz default null) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inicio timestamptz := clock_timestamp();
  v_desde timestamptz;
  v_ultima timestamptz;
  v_hoje date := (clock_timestamp() at time zone 'America/Sao_Paulo')::date;
  v_gravados integer;
  v_consolidados integer;
  v_acumulados integer;
  v_serie integer := 0;
  v_ms integer;
  v_lenta boolean;
begin
  perform ingestao.exigir_rotina();
  -- Uma rodada por vez: a segunda sai sem fazer nada.
  if not pg_try_advisory_xact_lock(hashtextextended('medida.recalcular', 0)) then
    insert into medida.rodada (rotina, iniciada_em, duracao_ms, resultado) values ('recalculo-medidas', v_inicio, 0, 'ocupada');
    return jsonb_build_object('resultado', 'ocupada');
  end if;
  select max(r.iniciada_em) into v_ultima from medida.rodada r where r.rotina = 'recalculo-medidas' and r.resultado = 'ok';
  v_desde := coalesce(p_desde, v_ultima, '-infinity'::timestamptz);

  v_gravados := medida.gravar_lote();
  v_consolidados := medida.consolidar(v_desde);
  -- Na virada do mês, os acumulados são refeitos (o mês novo passa a ser exigido).
  v_acumulados := medida.acumular(case when v_ultima is null or date_trunc('month', v_ultima at time zone 'America/Sao_Paulo') < date_trunc('month', v_hoje::timestamp)
                                       then '-infinity'::timestamptz else v_desde end);
  -- Virada do dia de São Paulo: fecha os dias que ficaram para trás desde a última rodada (no máximo 7).
  if v_ultima is not null and (v_ultima at time zone 'America/Sao_Paulo')::date < v_hoje then
    select coalesce(sum(medida.fechar_dia(d::date)), 0) into v_serie
    from generate_series(greatest((v_ultima at time zone 'America/Sao_Paulo')::date, v_hoje - 7), v_hoje - 1, interval '1 day') d;
  end if;
  v_serie := v_serie + medida.fechar_dia(v_hoje) + medida.reabrir_atrasados();

  -- O registro das rodadas guarda só o prazo cadastrado em config.politica_retencao.
  delete from medida.rodada r where r.iniciada_em < v_inicio - make_interval(days => ingestao.prazo_de_retencao('medida.rodada'));

  v_ms := (extract(epoch from clock_timestamp() - v_inicio) * 1000)::integer;
  v_lenta := v_ms > coalesce(config.valor_numerico('medida.rodada_aviso_s'), 50) * 1000;
  insert into medida.rodada (rotina, iniciada_em, duracao_ms, resultado, itens, lenta, detalhe)
  values ('recalculo-medidas', v_inicio, v_ms, 'ok', v_gravados, v_lenta,
          jsonb_build_object('consolidados', v_consolidados, 'acumulados', v_acumulados, 'pontos_na_serie', v_serie));
  return jsonb_build_object('resultado', 'ok', 'gravados', v_gravados, 'consolidados', v_consolidados, 'acumulados', v_acumulados,
                            'pontos_na_serie', v_serie, 'duracao_ms', v_ms, 'lenta', v_lenta);
end;
$$;

create or replace function medida.limites_do_periodo(p_periodo text, p_hoje date default null)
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
    union all
    select 'mes', (date_trunc('month', h.hoje) - interval '1 month')::date, (date_trunc('month', h.hoje) - interval '2 months')::date
    where p_periodo = 'mes_anterior'
    union all
    select 'trimestre', date_trunc('quarter', h.hoje)::date, (date_trunc('quarter', h.hoje) - interval '3 months')::date
    where p_periodo = 'este_trimestre'
    union all
    select 'ano', date_trunc('year', h.hoje)::date, (date_trunc('year', h.hoje) - interval '1 year')::date where p_periodo = 'este_ano'
  ) t;
$$;

create or replace function medida.comparar_periodo(p_indicador text, p_recorte bigint, p_periodo text default null, p_hoje date default null) returns jsonb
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
      'comparacao_disponivel_em', case
        when v_periodo = 'mes_anterior' then (date_trunc('month', coalesce(v_ligada, v_hoje) - 1) + interval '3 months')::date
        when v_lim.tipo = 'mes' then (date_trunc('month', coalesce(v_ligada, v_hoje) - 1) + interval '2 months')::date
        when v_lim.tipo = 'semana' then (date_trunc('week', coalesce(v_ligada, v_hoje) - 1) + interval '14 days')::date
        when v_lim.tipo = 'trimestre' then (date_trunc('quarter', coalesce(v_ligada, v_hoje) - 1) + interval '6 months')::date
        when v_lim.tipo = 'ano' then (date_trunc('year', coalesce(v_ligada, v_hoje) - 1) + interval '2 years')::date
        else coalesce(v_ligada, v_hoje) + 1 end);
  end if;

  -- Período fechado compara inteiro com o anterior inteiro.
  if v_periodo = 'mes_anterior' then
    v_alvo := v_lim.fim_anterior;
    select a.valor into v_anterior from medida.valor_atual a
    where a.indicador = p_indicador and a.recorte_id = p_recorte and a.periodo_tipo = v_lim.tipo and a.periodo_inicio = v_lim.inicio_anterior;
  else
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
  end if;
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

create or replace function medida.contra_meta(p_indicador text, p_recorte bigint, p_periodo text default null, p_hoje date default null) returns jsonb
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

  -- A meta mais específica que cobre o período. Soma e contagem só aceitam a meta do mesmo tamanho (meta do
  -- trimestre não mede um mês); hoje e semana não têm meta própria para eles.
  select m.valor, m.origem into v_meta, v_origem from config.meta m
  where m.indicador_codigo = p_indicador and m.recorte = coalesce(v_recorte, '{}'::jsonb)
    and m.periodo = any (case
      when v_ind.tipo_agregacao in ('soma', 'contagem') then array[case v_lim.tipo
             when 'mes' then to_char(v_lim.inicio, 'YYYY-MM')
             when 'trimestre' then to_char(v_lim.inicio, 'YYYY') || '-T' || to_char(v_lim.inicio, 'Q')
             when 'ano' then to_char(v_lim.inicio, 'YYYY') end]
      when v_lim.tipo = 'trimestre' then array[to_char(v_lim.inicio, 'YYYY') || '-T' || to_char(v_lim.inicio, 'Q'), to_char(v_lim.inicio, 'YYYY')]
      when v_lim.tipo = 'ano' then array[to_char(v_lim.inicio, 'YYYY')]
      when v_lim.tipo = 'mes' then array[to_char(v_lim.inicio, 'YYYY-MM'), to_char(v_lim.inicio, 'YYYY') || '-T' || to_char(v_lim.inicio, 'Q'), to_char(v_lim.inicio, 'YYYY')]
      else array[to_char(v_hoje, 'YYYY-MM'), to_char(v_hoje, 'YYYY') || '-T' || to_char(v_hoje, 'Q'), to_char(v_hoje, 'YYYY')] end)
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

create or replace function medida.ler_painel(p_painel integer, p_recorte bigint, p_periodo text, p_so_entrada boolean)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tipo text := (select l.tipo from medida.limites_do_periodo(p_periodo) l);
  v_agora timestamptz := clock_timestamp();
  v_i medida.indicador;
  v_v medida.valor_atual;
  v_pode boolean;
  v_ligada boolean;
begin
  if v_tipo is null then
    raise exception 'período desconhecido: %', p_periodo using errcode = '22023';
  end if;
  for v_i in
    select i.* from medida.indicador i
    where i.painel = p_painel and i.ativo and (not p_so_entrada or i.na_entrada) order by i.codigo
  loop
    v_pode := medida.pode_ver_sigilo(v_i.sigilo);
    v_v := null;
    if v_pode and p_recorte is not null then
      -- O valor do período pedido; indicador de leitura instantânea ("agora") vale para qualquer período.
      select a.* into v_v from medida.valor_atual a
      where a.indicador = v_i.codigo and a.recorte_id = p_recorte and (a.periodo_tipo = v_tipo or (a.periodo_tipo = 'agora' and p_periodo <> 'mes_anterior'))
        and (a.periodo_tipo = 'agora' or a.periodo_inicio = (select l.inicio from medida.limites_do_periodo(p_periodo) l))
      order by (a.periodo_tipo = v_tipo) desc, a.gerado_em desc limit 1;
    end if;
    select exists (select 1 from ingestao.fonte f where f.codigo = v_i.fonte and f.ligada_em is not null) into v_ligada;

    codigo := v_i.codigo; nome := v_i.nome; familia := v_i.familia; na_entrada := v_i.na_entrada;
    unidade := coalesce(v_v.unidade, v_i.unidade); sentido := v_i.sentido;
    valor := v_v.valor; n_amostra := v_v.n_amostra;
    periodo_tipo := v_v.periodo_tipo; periodo_inicio := v_v.periodo_inicio; periodo_fim := v_v.periodo_fim;
    comparacao := null; meta := null;
    if v_v.id is not null and v_v.periodo_tipo = v_tipo then
      comparacao := medida.comparar_periodo(v_i.codigo, p_recorte, p_periodo);
      meta := medida.contra_meta(v_i.codigo, p_recorte, p_periodo);
    end if;
    estado := case
      when not v_pode then 'sem_permissao'
      when v_v.id is not null and v_v.valor is not null then v_v.estado
      when v_ligada then 'sem_dado'
      else 'aguardando_implantacao' end;
    -- Fonte e hora nunca vazias: sem leitura, vale a fonte do catálogo e a hora em que o estado foi apurado.
    fonte := coalesce(v_v.fonte, v_i.fonte, 'a_definir');
    gerado_em := coalesce(v_v.gerado_em, v_agora);
    referencia_abrir := v_v.referencia_abrir;
    return next;
  end loop;
end;
$$;

create or replace function medida.fechar_dia(p_dia date default null) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := (clock_timestamp() at time zone 'America/Sao_Paulo')::date;
  v_dia date := coalesce(p_dia, v_hoje - 1);
  v_n integer;
begin
  perform ingestao.exigir_rotina();
  insert into medida.serie_diaria as s (indicador, recorte_id, periodo_tipo, dia, painel, nivel, dado_sensivel, valor, n_amostra, fonte, gerado_em, fechado_em)
  select distinct on (v.indicador, v.recorte_id, v.periodo_tipo) v.indicador, v.recorte_id, v.periodo_tipo, v_dia, v.painel, v.nivel, v.dado_sensivel, v.valor, v.n_amostra, v.fonte, v.gerado_em,
         case when v_dia < v_hoje then clock_timestamp() end
  from medida.valor_atual v
  join medida.indicador i on i.codigo = v.indicador
  join ingestao.fonte f on f.codigo = v.fonte
  where v.valor is not null
    and medida.dia_do_valor(v.periodo_tipo, v.periodo_inicio, v.gerado_em) = v_dia
    and (v.nivel <> 'pessoa' or i.serie_por_pessoa)
    and f.ligada_em is not null and v_dia >= (f.ligada_em at time zone 'America/Sao_Paulo')::date
  order by v.indicador, v.recorte_id, v.periodo_tipo, v.periodo_inicio desc
  on conflict (indicador, recorte_id, periodo_tipo, dia) do update set
    valor = excluded.valor, n_amostra = excluded.n_amostra, fonte = excluded.fonte, gerado_em = excluded.gerado_em,
    fechado_em = coalesce(s.fechado_em, excluded.fechado_em)
  where s.gerado_em <= excluded.gerado_em
    and (s.valor, s.n_amostra, s.gerado_em, s.fechado_em is null) is distinct from (excluded.valor, excluded.n_amostra, excluded.gerado_em, excluded.fechado_em is null);
  get diagnostics v_n = row_count;
  -- Dia que virou e não recebeu leitura nova depois: só carimba o fechamento.
  update medida.serie_diaria s set fechado_em = clock_timestamp()
  where s.dia = v_dia and v_dia < v_hoje and s.fechado_em is null;
  return v_n;
end;
$$;
