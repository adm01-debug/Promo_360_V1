-- Etapa 088 · lote F4-1 · medida.serie_diaria: um ponto por dia (dia de São Paulo) de cada indicador.
-- Sem carga do passado (Q55): nada antes de ingestao.fonte.ligada_em. Dia sem dado não ganha linha.
-- Nível pessoa só para indicador marcado serie_por_pessoa (limite de tamanho do banco).
-- Verificação: 20261225100400_medida_serie_diaria.verify.sql · Reversão: supabase/rollback/20261225100400_medida_serie_diaria.down.sql

create table medida.serie_diaria (
  indicador text not null references medida.indicador (codigo),
  recorte_id bigint not null references medida.recorte (id),
  periodo_tipo text not null check (periodo_tipo in ('agora', 'dia', 'semana', 'mes')),
  dia date not null,
  painel integer not null,
  nivel text not null check (nivel in ('empresa', 'departamento', 'pessoa')),
  dado_sensivel text,
  valor numeric not null,
  n_amostra integer,
  -- Fonte removida leva junto o que ela entregou (mesma regra de ingestao.item_aceito).
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  gerado_em timestamptz not null,
  -- Nulo enquanto o dia está em curso; preenchido quando o dia de São Paulo vira.
  fechado_em timestamptz,
  reaberto_em timestamptz,
  primary key (indicador, recorte_id, periodo_tipo, dia)
);
comment on table medida.serie_diaria is 'Um ponto por dia de São Paulo de cada indicador e recorte. Buraco é buraco: dia sem dado não tem linha. Nada antes de a fonte ser ligada.';
create index serie_diaria_painel_dia on medida.serie_diaria (painel, dia);

alter table medida.serie_diaria enable row level security;
grant select on table medida.serie_diaria to authenticated;
grant select on table medida.serie_diaria to service_role;
create policy duas_etapas on medida.serie_diaria as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_por_painel on medida.serie_diaria for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or medida.pode_ver_pessoa())
         and (dado_sensivel is null or acesso.pode_ver_dado_sensivel(dado_sensivel)));

alter table ingestao.item_aceito add column serie_reaberta_em timestamptz;
comment on column ingestao.item_aceito.serie_reaberta_em is 'Quando o motor reabriu o dia da série por causa deste item atrasado (chegou_atrasado).';

-- Dia de São Paulo a que um valor vigente pertence: o próprio dia do período 'dia'; para os demais, o dia da leitura.
create function medida.dia_do_valor(p_tipo text, p_inicio date, p_gerado_em timestamptz) returns date
language sql
immutable
set search_path = ''
as $$
  select case when p_tipo = 'dia' then p_inicio else (p_gerado_em at time zone 'America/Sao_Paulo')::date end;
$$;
comment on function medida.dia_do_valor(text, date, timestamptz) is 'Dia de São Paulo a que o valor pertence na série diária.';
revoke execute on function medida.dia_do_valor(text, date, timestamptz) from public;
grant execute on function medida.dia_do_valor(text, date, timestamptz) to service_role;

-- Copia para a série o valor do dia dado. Roda quantas vezes for preciso: o dia em curso é atualizado
-- a cada rodada e ganha fechado_em quando vira. Devolve quantos pontos gravou.
create function medida.fechar_dia(p_dia date default null) returns integer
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
  select v.indicador, v.recorte_id, v.periodo_tipo, v_dia, v.painel, v.nivel, v.dado_sensivel, v.valor, v.n_amostra, v.fonte, v.gerado_em,
         case when v_dia < v_hoje then clock_timestamp() end
  from medida.valor_atual v
  join medida.indicador i on i.codigo = v.indicador
  join ingestao.fonte f on f.codigo = v.fonte
  where v.valor is not null
    and medida.dia_do_valor(v.periodo_tipo, v.periodo_inicio, v.gerado_em) = v_dia
    and (v.nivel <> 'pessoa' or i.serie_por_pessoa)
    and f.ligada_em is not null and v_dia >= (f.ligada_em at time zone 'America/Sao_Paulo')::date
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
comment on function medida.fechar_dia(date) is 'Grava na série o ponto do dia (padrão: ontem em São Paulo) a partir de medida.valor_atual. Dia sem dado não ganha linha; nada antes de ligada_em.';
revoke execute on function medida.fechar_dia(date) from public;
grant execute on function medida.fechar_dia(date) to service_role;

-- Item que chegou depois de o período fechar reabre só o dia dele e marca reaberto_em.
create function medida.reabrir_atrasados() returns integer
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
        and r.unidade is null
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
comment on function medida.reabrir_atrasados() is 'Reabre na série diária só o dia do item que chegou atrasado e grava reaberto_em.';
revoke execute on function medida.reabrir_atrasados() from public;
grant execute on function medida.reabrir_atrasados() to service_role;
