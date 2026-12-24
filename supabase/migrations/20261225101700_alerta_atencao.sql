-- Etapa 099 · lote F4-2 · alerta.atencao: a lista "Precisa da sua atenção".
-- Entra só o que é real e pede ação: ocorrência aberta, fora do silêncio, não suprimida, de gravidade
-- crítica ou de resumo. Um item por causa (com a contagem). "Visto" não tira o item: ele só sai quando a
-- condição cessa no sistema dono. Regra com o silêncio vencido sem decisão também vira item.
-- Os avisos herdados da seção 7.5 (entregas paradas, contas da semana, entregue sem faturamento) entram
-- como regras comuns do catálogo quando forem ligadas a um indicador.
-- Verificação: 20261225101700_alerta_atencao.verify.sql · Reversão: supabase/rollback/20261225101700_alerta_atencao.down.sql

create table alerta.atencao (
  id bigint generated always as identity primary key,
  causa text not null,
  titulo text not null,
  painel integer not null check (painel between 1 and 13),
  ocorrencias bigint[] not null default '{}',
  quantidade integer not null default 0,
  desde timestamptz not null,
  gravidade text not null check (gravidade in ('critico', 'resumo')),
  referencia_abrir text check (referencia_abrir ~ '^https://'),
  -- Ordem na lista (1 = primeiro). Acima de atencao.maximo_itens o item fica contado em "mais N".
  posicao integer,
  visto_em timestamptz,
  resolvido_em timestamptz,
  atualizado_em timestamptz not null default clock_timestamp()
);
comment on table alerta.atencao is 'Lista "Precisa da sua atenção": um item por causa, com as ocorrências, desde quando, gravidade e posição. Item visto continua na lista até a condição cessar.';
create unique index atencao_causa_aberta on alerta.atencao (causa) where resolvido_em is null;

alter table alerta.atencao enable row level security;
grant select on table alerta.atencao to authenticated;
grant select on table alerta.atencao to service_role;
create policy duas_etapas on alerta.atencao as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
-- A lista é da Visão geral; cada item também aparece no painel da área dele.
create policy leitura_por_painel on alerta.atencao for select to authenticated
  using (acesso.pode_ver_painel(1) or acesso.pode_ver_painel(painel));

-- Pendência que não nasce de regra do catálogo (ex.: o vigia dos avisos, etapa 104). Entra na lista como item.
create table alerta.pendencia (
  causa text primary key,
  titulo text not null,
  painel integer not null check (painel between 1 and 13),
  gravidade text not null default 'resumo' check (gravidade in ('critico', 'resumo')),
  desde timestamptz not null default clock_timestamp(),
  resolvida_em timestamptz
);
comment on table alerta.pendencia is 'Item de atenção que não vem de regra do catálogo: aberto e resolvido pelas rotinas do próprio painel (ex.: vigia dos avisos).';
alter table alerta.pendencia enable row level security;
grant select on table alerta.pendencia to authenticated;
grant select on table alerta.pendencia to service_role;
create policy duas_etapas on alerta.pendencia as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_por_painel on alerta.pendencia for select to authenticated
  using (acesso.pode_ver_painel(1) or acesso.pode_ver_painel(painel));

create or replace function alerta.montar_atencao() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := (clock_timestamp() at time zone 'America/Sao_Paulo')::date;
  v_n integer;
begin
  perform ingestao.exigir_rotina();
  create temporary table if not exists _atencao_candidatos (
    causa text primary key, titulo text, painel integer, ocorrencias bigint[], quantidade integer,
    desde timestamptz, gravidade text, referencia_abrir text
  ) on commit drop;
  truncate _atencao_candidatos;

  insert into _atencao_candidatos
  select o.causa, min(r.nome), min(o.painel), array_agg(o.id order by o.id), count(*)::integer, min(o.aberta_em),
         case when bool_or(o.gravidade = 'critico') then 'critico' else 'resumo' end,
         min(o.referencia_abrir)
  from alerta.ocorrencia o
  join alerta.regra r on r.codigo = o.regra
  where o.encerrada_em is null and o.estado in ('ativo', 'lido') and o.suprimida_por is null
    and o.gravidade in ('critico', 'resumo')
  group by o.causa;

  -- Silêncio vencido sem decisão: continua em silêncio e pede a decisão do dono.
  insert into _atencao_candidatos
  select 'silencio-vencido:' || f.regra, 'Decidir: liberar ou manter só no painel o alerta "' || r.nome || '"', r.painel, '{}', 0,
         f.fim_maximo::timestamptz, 'resumo', null
  from alerta.fase_silencio f join alerta.regra r on r.codigo = f.regra
  where f.estado = 'silencio' and f.fim_maximo is not null and f.fim_maximo < v_hoje
  on conflict (causa) do nothing;

  insert into _atencao_candidatos
  select p.causa, p.titulo, p.painel, '{}', 0, p.desde, p.gravidade, null from alerta.pendencia p where p.resolvida_em is null
  on conflict (causa) do nothing;

  update alerta.atencao a set resolvido_em = clock_timestamp(), posicao = null, atualizado_em = clock_timestamp()
  where a.resolvido_em is null and not exists (select 1 from _atencao_candidatos c where c.causa = a.causa);

  insert into alerta.atencao as a (causa, titulo, painel, ocorrencias, quantidade, desde, gravidade, referencia_abrir)
  select c.causa, c.titulo, c.painel, c.ocorrencias, c.quantidade, c.desde, c.gravidade, c.referencia_abrir from _atencao_candidatos c
  on conflict (causa) where resolvido_em is null do update set
    titulo = excluded.titulo, painel = excluded.painel, ocorrencias = excluded.ocorrencias, quantidade = excluded.quantidade,
    gravidade = excluded.gravidade, referencia_abrir = excluded.referencia_abrir, atualizado_em = clock_timestamp();

  -- Ordem: gravidade e idade (proposta inicial).
  update alerta.atencao a set posicao = o.posicao
  from (select id, row_number() over (order by (gravidade = 'critico') desc, desde, id)::integer as posicao
        from alerta.atencao where resolvido_em is null) o
  where o.id = a.id and a.posicao is distinct from o.posicao;

  select count(*) into v_n from alerta.atencao where resolvido_em is null;
  return v_n;
end;
$$;
comment on function alerta.montar_atencao() is 'Refaz a lista "Precisa da sua atenção": um item por causa, ordenado por gravidade e idade; resolve o item cuja condição cessou.';

-- "Visto" pelo dono: grava a hora e mantém o item na lista.
create function alerta.marcar_visto(p_item bigint) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if acesso.pode_ver_painel(1) is not true then
    raise exception 'sem acesso à lista de atenção' using errcode = '42501';
  end if;
  update alerta.atencao a set visto_em = coalesce(a.visto_em, clock_timestamp()) where a.id = p_item and a.resolvido_em is null;
end;
$$;
comment on function alerta.marcar_visto(bigint) is 'Marca um item da lista de atenção como visto. O item continua na lista até a condição cessar.';
revoke execute on function alerta.marcar_visto(bigint) from public;
grant execute on function alerta.marcar_visto(bigint) to authenticated;
