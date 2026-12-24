-- Etapa 092 · lote F4-1 · medida.recalcular e a rotina recalculo-medidas (a cada minuto).
-- Ordem: aplica o que chegou (gravar_lote) → consolidado "todas as empresas" → subida de nível
-- (pessoa → departamento → empresa) → série diária. Só soma o que é somável (soma e contagem): mediana,
-- percentual e pior caso nunca são somados; o consolidado deles vem do item "todas" que a própria fonte entrega,
-- porque o painel não guarda os casos brutos para recalcular.
-- A marca d'água (o que mudou desde a última rodada) fica em medida.rodada, que também é o registro de
-- duração: gravá-la em config.parametro geraria uma linha de histórico por minuto.
-- Verificação: 20261225100800_medida_recalcular.verify.sql · Reversão: supabase/rollback/20261225100800_medida_recalcular.down.sql

create table medida.rodada (
  id bigint generated always as identity primary key,
  rotina text not null,
  iniciada_em timestamptz not null,
  terminada_em timestamptz not null default clock_timestamp(),
  duracao_ms integer not null,
  resultado text not null check (resultado in ('ok', 'ocupada')),
  itens integer not null default 0,
  -- Rodada que passou do limite de medida.rodada_aviso_s: vira aviso no painel 13.
  lenta boolean not null default false,
  detalhe jsonb not null default '{}'::jsonb
);
comment on table medida.rodada is 'Uma linha por rodada do motor: duração, itens aplicados e se passou do limite. A última rodada ok é a marca d''água do recálculo.';
create index rodada_rotina_iniciada on medida.rodada (rotina, iniciada_em desc);

alter table medida.rodada enable row level security;
grant select on table medida.rodada to authenticated;
grant select on table medida.rodada to service_role;
create policy duas_etapas on medida.rodada as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_do_painel_sistemas on medida.rodada for select to authenticated
  using (acesso.pode_ver_painel(13));

select set_config('p360.motivo', 'carga inicial: limite de duração da rodada do motor (etapa 092)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('medida.rodada_aviso_s', '50'::jsonb, 's',
   'Duração da rodada do motor de medidas a partir da qual ela é marcada como lenta e aparece no painel 13.',
   'plano, etapa 092', 'proposta_inicial', false)
on conflict (chave) do nothing;
insert into config.politica_retencao (objeto, manter_dias, fonte, estado) values
  ('medida.rodada', 30, 'plano, etapa 092', 'proposta_inicial')
on conflict (objeto) do nothing;
select set_config('p360.motivo', '', false);

-- Consolida o que é somável. Devolve quantos valores consolidados gravou.
create function medida.consolidar(p_desde timestamptz) returns integer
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
    where v.valor is not null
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
    where v.valor is not null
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
    where v.valor is not null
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
comment on function medida.consolidar(timestamptz) is
  'Sobe de nível e consolida "todas as empresas" só para indicador somável (soma, contagem). Nunca cobre valor entregue pela fonte.';
revoke execute on function medida.consolidar(timestamptz) from public;
grant execute on function medida.consolidar(timestamptz) to service_role;

create function medida.recalcular(p_desde timestamptz default null) returns jsonb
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
          jsonb_build_object('consolidados', v_consolidados, 'pontos_na_serie', v_serie));
  return jsonb_build_object('resultado', 'ok', 'gravados', v_gravados, 'consolidados', v_consolidados,
                            'pontos_na_serie', v_serie, 'duracao_ms', v_ms, 'lenta', v_lenta);
end;
$$;
comment on function medida.recalcular(timestamptz) is
  'Rodada do motor de medidas: aplica os itens pendentes, consolida o que é somável e mantém a série diária. Uma por vez (trava); registra a duração em medida.rodada.';
revoke execute on function medida.recalcular(timestamptz) from public;
grant execute on function medida.recalcular(timestamptz) to service_role;

-- O painel 13 passa a vigiar toda rotina agendada do Promo 360 (antes: só as da ingestão).
create or replace function ingestao.rotinas_com_falha()
returns table (rotina text, motivo text, ultima_ok timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with rotinas as (
    select j.jobid, j.jobname::text as rotina, f.codigo as fonte, f.ligada_em
    from cron.job j
    left join ingestao.fonte f on 'coleta-' || f.codigo = j.jobname
  ), ultimas as (
    select r.jobid,
           (select max(d.start_time) from cron.job_run_details d where d.jobid = r.jobid) as ultimo_inicio,
           (select max(d.end_time) from cron.job_run_details d where d.jobid = r.jobid and d.status = 'succeeded') as ultima_ok,
           (select count(*) from (
              select d.status from cron.job_run_details d
              where d.jobid = r.jobid and d.status in ('succeeded', 'failed')
              order by d.runid desc limit 2) u
            where u.status = 'failed') as falhas_nas_duas_ultimas
    from rotinas r
  )
  select r.rotina,
         case when u.falhas_nas_duas_ultimas >= 2 then 'duas_falhas_seguidas' else 'sem_execucao_em_3_min' end,
         u.ultima_ok
  from rotinas r join ultimas u using (jobid)
  where u.falhas_nas_duas_ultimas >= 2
     or (r.fonte is not null and r.ligada_em < clock_timestamp() - interval '3 minutes'
         and coalesce(u.ultimo_inicio, '-infinity') < clock_timestamp() - interval '3 minutes');
$$;

select cron.schedule('recalculo-medidas', '* * * * *', 'select medida.recalcular();');
