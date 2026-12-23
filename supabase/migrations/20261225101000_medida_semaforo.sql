-- Etapa 093 · lote F4-1 · medida.estado_semaforo: a cor calculada de cada área, por empresa.
-- O número-chave de cada área é o da ficha 01 (bloco 5). A cor sai de config.calcular_cor (etapa 059):
-- sem dado, sem meta, fonte não ligada ou fonte muda → cinza. Nenhum caminho leva de "sem dado" a verde.
-- Amarelo que não volta ao verde vira vermelho no prazo de config.amarelo_venceu (5 dias úteis).
-- A tolerância do amarelo é a de config.parametro (semaforo.amarelo_tolerancia_pct): config.limite_alerta é
-- chaveada por regra de alerta e não tem onde guardar um limite por painel.
-- Verificação: 20261225101000_medida_semaforo.verify.sql · Reversão: supabase/rollback/20261225101000_medida_semaforo.down.sql

create table medida.numero_chave (
  painel integer primary key check (painel between 2 and 13),
  indicador text not null unique references medida.indicador (codigo)
);
comment on table medida.numero_chave is 'O número-chave de cada área (ficha 01, bloco 5): o indicador que decide a cor do semáforo do painel.';
alter table medida.numero_chave enable row level security;
grant select on table medida.numero_chave to authenticated;
grant select on table medida.numero_chave to service_role;
create policy duas_etapas on medida.numero_chave as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on medida.numero_chave for select to authenticated
  using (acesso.pode_ver_painel(painel) or acesso.pode_ver_painel(1));

insert into medida.numero_chave (painel, indicador)
select p, 'P01.F5.I' || lpad(p::text, 2, '0') from generate_series(2, 13) p
on conflict (painel) do nothing;

create table medida.estado_semaforo (
  painel integer not null check (painel between 2 and 13),
  empresa text not null default 'todas',
  cor config.cor not null,
  numero_chave text not null references medida.indicador (codigo),
  valor numeric,
  meta numeric,
  motivo text not null,
  desde timestamptz not null default clock_timestamp(),
  -- Quando a área entrou em amarelo sem voltar ao verde (base do envelhecimento).
  amarelo_desde timestamptz,
  atualizado_em timestamptz not null default clock_timestamp(),
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  primary key (painel, empresa)
);
comment on table medida.estado_semaforo is 'Cor calculada de cada área por empresa (ou todas), com o número-chave, o motivo, desde quando e a fonte. Cinza = sem dado confiável.';
alter table medida.estado_semaforo enable row level security;
grant select on table medida.estado_semaforo to authenticated;
grant select on table medida.estado_semaforo to service_role;
create policy duas_etapas on medida.estado_semaforo as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
-- A cor de uma área aparece no painel dela e na Visão geral (painel 1).
create policy leitura_por_painel on medida.estado_semaforo for select to authenticated
  using (acesso.pode_ver_painel(painel) or acesso.pode_ver_painel(1));

-- Alertas que pesam na cor do painel. Devolve (falso, falso) até o motor de alertas existir (etapa 095 troca).
create function medida.alertas_do_painel(p_painel integer, p_empresa text)
returns table (critico_aberto boolean, em_tratamento boolean)
language sql
stable
set search_path = ''
as $$
  select false, false;
$$;
comment on function medida.alertas_do_painel(integer, text) is 'Se o painel tem alerta crítico aberto e se tem alerta em tratamento pela área. A etapa 095 liga ao motor de alertas.';
revoke execute on function medida.alertas_do_painel(integer, text) from public;
grant execute on function medida.alertas_do_painel(integer, text) to service_role;

create function medida.calcular_semaforo(p_agora timestamptz default null) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_hoje date := (v_agora at time zone 'America/Sao_Paulo')::date;
  v_tol numeric := config.valor_numerico('semaforo.amarelo_tolerancia_pct');
  v_a record;
  v_val record;
  v_meta numeric;
  v_alerta record;
  v_tem_dado boolean;
  v_cor config.cor;
  v_motivo text;
  v_anterior medida.estado_semaforo;
  v_amarelo_desde timestamptz;
  v_n integer := 0;
begin
  perform ingestao.exigir_rotina();
  for v_a in
    select k.painel, k.indicador, i.sentido, i.fonte as fonte_do_catalogo, e.empresa
    from medida.numero_chave k
    join medida.indicador i on i.codigo = k.indicador
    cross join lateral (
      select 'todas' as empresa
      union
      select distinct r.empresa from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
      where v.indicador = k.indicador and r.nivel = 'empresa' and r.cliente is null and r.ramo is null and r.produto is null
    ) e
  loop
    -- Leitura mais recente do número-chave nesta empresa.
    select v.valor, v.estado, v.fonte, v.gerado_em, f.ativa, f.tipo, s.estado as saude
      into v_val
    from medida.valor_atual v
    join medida.recorte r on r.id = v.recorte_id
    join ingestao.fonte f on f.codigo = v.fonte
    left join ingestao.saude_fonte s on s.fonte = v.fonte
    where v.indicador = v_a.indicador and r.nivel = 'empresa' and r.empresa = v_a.empresa
      and r.cliente is null and r.ramo is null and r.produto is null
    order by v.gerado_em desc limit 1;

    select m.valor into v_meta from config.meta m
    where m.indicador_codigo = v_a.indicador
      and m.recorte = case when v_a.empresa = 'todas' then '{}'::jsonb else jsonb_build_object('empresa', v_a.empresa) end
      and m.periodo in (to_char(v_hoje, 'YYYY-MM'), to_char(v_hoje, 'YYYY') || '-T' || to_char(v_hoje, 'Q'), to_char(v_hoje, 'YYYY'))
    order by (m.periodo ~ '-[0-9]{2}$') desc, (m.periodo like '%-T%') desc limit 1;

    select a.* into v_alerta from medida.alertas_do_painel(v_a.painel, v_a.empresa) a;

    v_tem_dado := v_val.valor is not null and v_val.estado = 'com_dado'
                  and (v_val.ativa or v_val.tipo <> 'externa')
                  and coalesce(v_val.saude, '') not in ('muda', 'com_erro');
    v_cor := config.calcular_cor(v_tem_dado, v_val.valor, v_meta, v_a.sentido, v_tol, v_alerta.critico_aberto, v_alerta.em_tratamento);
    v_motivo := case
      when coalesce(v_alerta.critico_aberto, false) then 'alerta crítico aberto'
      when v_val.fonte is null then 'aguardando implantação: nenhuma leitura do número-chave'
      when v_val.valor is null or v_val.estado = 'sem_dado' then 'sem dado: a fonte não entregou o número-chave'
      when v_val.estado = 'historico_em_formacao' then 'histórico em formação: amostra abaixo do mínimo'
      when not (v_val.ativa or v_val.tipo <> 'externa') then 'fonte ainda não ligada'
      when coalesce(v_val.saude, '') in ('muda', 'com_erro') then 'fonte sem atualizar'
      when v_meta is null then 'sem meta cadastrada'
      when v_cor = 'verde' then 'número-chave dentro da meta'
      when v_cor = 'amarelo' and coalesce(v_alerta.em_tratamento, false) then 'dentro da meta, com alerta em tratamento pela área'
      when v_cor = 'amarelo' then 'fora da meta, dentro da tolerância'
      else 'número-chave além da tolerância' end;

    select s.* into v_anterior from medida.estado_semaforo s where s.painel = v_a.painel and s.empresa = v_a.empresa;
    -- Envelhecimento: amarelo que não voltou ao verde no prazo vira vermelho.
    v_amarelo_desde := case when v_cor = 'amarelo' then coalesce(v_anterior.amarelo_desde, v_agora) end;
    if v_cor = 'amarelo' and config.amarelo_venceu(v_amarelo_desde, v_agora) then
      v_cor := 'vermelho';
      v_motivo := 'amarelo há mais de ' || config.valor_numerico('semaforo.amarelo_vira_vermelho_dias_uteis')::integer || ' dias úteis';
    end if;

    insert into medida.estado_semaforo as s (painel, empresa, cor, numero_chave, valor, meta, motivo, desde, amarelo_desde, atualizado_em, fonte)
    values (v_a.painel, v_a.empresa, v_cor, v_a.indicador, v_val.valor, v_meta, v_motivo, v_agora, v_amarelo_desde, v_agora,
            coalesce(v_val.fonte, v_a.fonte_do_catalogo, 'promo360'))
    on conflict (painel, empresa) do update set
      cor = excluded.cor, numero_chave = excluded.numero_chave, valor = excluded.valor, meta = excluded.meta, motivo = excluded.motivo,
      desde = case when s.cor = excluded.cor then s.desde else excluded.desde end,
      amarelo_desde = excluded.amarelo_desde, atualizado_em = excluded.atualizado_em, fonte = excluded.fonte;
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
comment on function medida.calcular_semaforo(timestamptz) is
  'Calcula a cor de cada área por empresa a partir do número-chave, da meta e dos alertas. Sem dado nunca é verde; amarelo vencido vira vermelho.';
revoke execute on function medida.calcular_semaforo(timestamptz) from public;
grant execute on function medida.calcular_semaforo(timestamptz) to service_role;

-- A cor acompanha a rodada do motor; a rotina diária garante o envelhecimento mesmo sem dado novo (00h05 de São Paulo).
select cron.schedule('recalculo-medidas', '* * * * *', 'select medida.recalcular(); select medida.calcular_semaforo();');
select cron.schedule('semaforo-envelhecer', '5 3 * * *', 'select medida.calcular_semaforo();');
