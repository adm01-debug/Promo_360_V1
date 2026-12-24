-- Desfaz 20270101000000_medida_fonte_dona.sql. Perde as leituras preteridas guardadas (não usadas em cálculo).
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
  if v_atual.gerado_em > p_gerado_em or (v_atual.origem = 'fonte' and p_origem = 'consolidado') then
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
  where s.gerado_em <= excluded.gerado_em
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
      where s.gerado_em <= excluded.gerado_em;
      if found then v_n := v_n + 1; end if;
    end if;
    update ingestao.item_aceito a set serie_reaberta_em = clock_timestamp() where a.id = v_item.id;
  end loop;
  return v_n;
end;
$$;

delete from alerta.pendencia where causa like 'motor:duas_fontes:%';
drop function medida.guardar_preterido(text, bigint, text, date, text, numeric, integer, text, timestamptz, text);
drop table medida.valor_preterido;
