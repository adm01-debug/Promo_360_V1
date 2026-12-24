-- Etapa 087 · lote F4-1 · duas fontes no mesmo número e recorte: vale a fonte dona do catálogo; a outra fica registrada.
-- Verificação: 20270101000000_medida_fonte_dona.verify.sql · Reversão: supabase/rollback/20270101000000_medida_fonte_dona.down.sql

create table medida.valor_preterido (
  indicador text not null references medida.indicador (codigo),
  recorte_id bigint not null references medida.recorte (id),
  periodo_tipo text not null check (periodo_tipo in ('agora', 'dia', 'semana', 'mes', 'trimestre', 'ano')),
  -- No 'agora' é sempre 0001-01-01: há um só por indicador, recorte e fonte.
  periodo_inicio date not null,
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  valor numeric,
  unidade text,
  n_amostra integer,
  gerado_em timestamptz not null,
  fonte_em_uso text not null,
  registrado_em timestamptz not null default clock_timestamp(),
  primary key (indicador, recorte_id, periodo_tipo, periodo_inicio, fonte)
);
comment on table medida.valor_preterido is 'Leitura que não vale porque outra fonte já alimenta o mesmo número e recorte. Só a última de cada fonte; não entra em cálculo, alerta nem tela.';
alter table medida.valor_preterido enable row level security;
grant select on table medida.valor_preterido to authenticated, service_role;
create policy duas_etapas on medida.valor_preterido as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master on medida.valor_preterido for select to authenticated using (acesso.eh_master());

create function medida.guardar_preterido(
  p_indicador text, p_recorte bigint, p_tipo text, p_inicio date, p_fonte text, p_valor numeric,
  p_n_amostra integer, p_unidade text, p_gerado_em timestamptz, p_em_uso text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ind medida.indicador;
begin
  perform ingestao.exigir_rotina();
  insert into medida.valor_preterido as p (indicador, recorte_id, periodo_tipo, periodo_inicio, fonte, valor, unidade, n_amostra, gerado_em, fonte_em_uso)
  values (p_indicador, p_recorte, p_tipo, case when p_tipo = 'agora' then date '0001-01-01' else p_inicio end, p_fonte,
          p_valor, p_unidade, p_n_amostra, p_gerado_em, p_em_uso)
  on conflict (indicador, recorte_id, periodo_tipo, periodo_inicio, fonte) do update set
    valor = excluded.valor, unidade = excluded.unidade, n_amostra = excluded.n_amostra, gerado_em = excluded.gerado_em,
    fonte_em_uso = excluded.fonte_em_uso, registrado_em = clock_timestamp()
  where p.gerado_em <= excluded.gerado_em;

  -- Sem fonte dona no catálogo a escolha é provisória: avisa em "Precisa da sua atenção".
  select i.* into v_ind from medida.indicador i where i.codigo = p_indicador;
  if v_ind.fonte is null then
    insert into alerta.pendencia as a (causa, titulo, painel, gravidade, desde)
    values ('motor:duas_fontes:' || p_indicador,
            format('Duas fontes mandam o mesmo número %s (%s): vale uma só até definir a dona', p_indicador, v_ind.nome),
            v_ind.painel, 'resumo', clock_timestamp())
    on conflict (causa) do update set resolvida_em = null,
      desde = case when a.resolvida_em is not null then excluded.desde else a.desde end;
  end if;
end;
$$;
comment on function medida.guardar_preterido(text, bigint, text, date, text, numeric, integer, text, timestamptz, text) is
  'Guarda a leitura que perdeu para outra fonte no mesmo número e recorte; sem fonte dona no catálogo, abre a pendência.';
revoke execute on function medida.guardar_preterido(text, bigint, text, date, text, numeric, integer, text, timestamptz, text) from public;
grant execute on function medida.guardar_preterido(text, bigint, text, date, text, numeric, integer, text, timestamptz, text) to service_role;

create or replace function medida.gravar_valor(
  p_indicador text, p_recorte bigint, p_tipo text, p_inicio date, p_fim date, p_valor numeric,
  p_n_amostra integer, p_unidade text, p_fonte text, p_gerado_em timestamptz,
  p_referencia text default null, p_origem text default 'fonte'
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ind medida.indicador;
  v_nivel text;
  v_atual medida.valor_atual;
  v_estado text;
  v_disputa boolean := false;
  v_validade integer;
begin
  perform ingestao.exigir_rotina();
  if p_fonte is null or p_gerado_em is null then
    raise exception 'não existe valor sem fonte e sem hora' using errcode = '23502';
  end if;
  select i.* into strict v_ind from medida.indicador i where i.codigo = p_indicador;
  select r.nivel into strict v_nivel from medida.recorte r where r.id = p_recorte;
  v_estado := medida.estado_do_valor(p_indicador, p_valor, p_n_amostra);

  select v.* into v_atual from medida.valor_atual v
  where v.indicador = p_indicador and v.recorte_id = p_recorte and v.periodo_tipo = p_tipo
    and (p_tipo = 'agora' or v.periodo_inicio = p_inicio)
  for update;

  if not found then
    insert into medida.valor_atual (indicador, recorte_id, painel, nivel, dado_sensivel, periodo_tipo, periodo_inicio,
      periodo_fim, valor, unidade, n_amostra, fonte, gerado_em, estado, referencia_abrir, origem)
    values (p_indicador, p_recorte, v_ind.painel, v_nivel, v_ind.dado_sensivel, p_tipo, p_inicio, p_fim, p_valor,
      coalesce(p_unidade, v_ind.unidade), p_n_amostra, p_fonte, p_gerado_em, v_estado, p_referencia, p_origem);
    return true;
  end if;
  if v_atual.origem = 'fonte' and p_origem = 'consolidado' then
    return false;
  end if;
  -- Duas fontes no mesmo número e recorte: uma só vale. A fonte dona do catálogo vence, mesmo com leitura mais
  -- antiga; sem dona entre as duas, fica quem já estava até a leitura dela vencer. A outra é guardada à parte.
  v_disputa := v_atual.origem = 'fonte' and p_origem = 'fonte' and v_atual.fonte <> p_fonte;
  if v_disputa and p_fonte is distinct from v_ind.fonte then
    v_validade := config.valor_numerico('motor.idade_maxima_leitura_min')::integer;
    if v_atual.fonte is not distinct from v_ind.fonte or p_gerado_em <= v_atual.gerado_em + make_interval(mins => v_validade) then
      perform medida.guardar_preterido(p_indicador, p_recorte, p_tipo, p_inicio, p_fonte, p_valor, p_n_amostra,
        coalesce(p_unidade, v_ind.unidade), p_gerado_em, v_atual.fonte);
      return false;
    end if;
  end if;
  if v_disputa then
    perform medida.guardar_preterido(p_indicador, p_recorte, p_tipo, p_inicio, v_atual.fonte, v_atual.valor, v_atual.n_amostra,
      v_atual.unidade, v_atual.gerado_em, p_fonte);
  elsif v_atual.gerado_em > p_gerado_em then
    return false;
  end if;
  update medida.valor_atual v set
    periodo_inicio = p_inicio, periodo_fim = p_fim, valor = p_valor, unidade = coalesce(p_unidade, v_ind.unidade),
    n_amostra = p_n_amostra, fonte = p_fonte, gerado_em = p_gerado_em, atualizado_em = clock_timestamp(),
    estado = v_estado, referencia_abrir = p_referencia, origem = p_origem,
    painel = v_ind.painel, dado_sensivel = v_ind.dado_sensivel
  where v.id = v_atual.id;
  return true;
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
  where (s.gerado_em <= excluded.gerado_em or s.fonte <> excluded.fonte)
    and (s.valor, s.n_amostra, s.gerado_em, s.fechado_em is null) is distinct from (excluded.valor, excluded.n_amostra, excluded.gerado_em, excluded.fechado_em is null);
  get diagnostics v_n = row_count;
  -- Dia que virou e não recebeu leitura nova depois: só carimba o fechamento.
  update medida.serie_diaria s set fechado_em = clock_timestamp()
  where s.dia = v_dia and v_dia < v_hoje and s.fechado_em is null;
  return v_n;
end;
$$;

create or replace function medida.reabrir_atrasados() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item record;
  v_n integer := 0;
  v_dia date;
begin
  perform ingestao.exigir_rotina();
  for v_item in
    select a.id, a.codigo, a.periodo, a.valor, a.n_amostra, a.fonte, a.gerado_em, a.recorte
    from ingestao.item_aceito a
    where a.chegou_atrasado and a.aplicado_em is not null and a.recusa_motor is null and a.serie_reaberta_em is null
    order by a.id
    for update skip locked
  loop
    v_dia := ingestao.dia_do_periodo(v_item.periodo ->> 'fim');
    if v_item.valor is not null and v_dia is not null then
      insert into medida.serie_diaria as s (indicador, recorte_id, periodo_tipo, dia, painel, nivel, dado_sensivel, valor, n_amostra, fonte, gerado_em, fechado_em, reaberto_em)
      select v_item.codigo, r.id, v_item.periodo ->> 'tipo', v_dia, i.painel, r.nivel, i.dado_sensivel, v_item.valor, v_item.n_amostra,
             v_item.fonte, v_item.gerado_em, clock_timestamp(), clock_timestamp()
      from medida.indicador i
      join ingestao.fonte f on f.codigo = v_item.fonte
      join medida.recorte r on r.empresa = coalesce(v_item.recorte ->> 'empresa', 'todas')
        and r.unidade is not distinct from (v_item.recorte ->> 'unidade') and r.extras = medida.extras_de(v_item.recorte)
        and r.setor is not distinct from (v_item.recorte ->> 'setor') and r.pessoa is not distinct from (v_item.recorte ->> 'pessoa')
        and r.cliente is not distinct from (v_item.recorte ->> 'cliente') and r.ramo is not distinct from (v_item.recorte ->> 'ramo')
        and r.produto is not distinct from (v_item.recorte ->> 'produto')
      where i.codigo = v_item.codigo
        and (r.nivel <> 'pessoa' or i.serie_por_pessoa)
        and f.ligada_em is not null and v_dia >= (f.ligada_em at time zone 'America/Sao_Paulo')::date
      on conflict (indicador, recorte_id, periodo_tipo, dia) do update set
        valor = excluded.valor, n_amostra = excluded.n_amostra, fonte = excluded.fonte, gerado_em = excluded.gerado_em,
        reaberto_em = excluded.reaberto_em, fechado_em = excluded.fechado_em
      -- Item atrasado nunca troca a fonte do ponto, salvo se for da fonte dona do número.
      where (s.fonte = excluded.fonte and s.gerado_em <= excluded.gerado_em)
         or (s.fonte <> excluded.fonte and excluded.fonte = (select d.fonte from medida.indicador d where d.codigo = excluded.indicador));
      if found then v_n := v_n + 1; end if;
    end if;
    update ingestao.item_aceito a set serie_reaberta_em = clock_timestamp() where a.id = v_item.id;
  end loop;
  return v_n;
end;
$$;
