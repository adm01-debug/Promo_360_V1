-- Etapa 040 · lote F2-1 · escala (turno por setor, cargo e pessoa, com vigência), lida do DP (Q60).
-- O painel não tem cadastro próprio de horário e não cria regra de jornada (Q37 a Q39).
-- Sem escala cadastrada vale o expediente padrão, e a resposta avisa: `escala_nao_cadastrada = true`.
-- Verificação: 20261223190400_nucleo_escala.verify.sql · Reversão: supabase/rollback/20261223190400_nucleo_escala.down.sql

create table nucleo.escala_ref (
  id uuid primary key default gen_random_uuid(),
  chave_origem text not null unique,
  alvo_tipo text not null check (alvo_tipo in ('setor', 'cargo', 'pessoa')),
  -- Id do setor, do cargo ou da pessoa, conforme alvo_tipo (por isso sem chave estrangeira).
  alvo_id uuid not null,
  -- Dias da semana no padrão ISO: 1 = segunda … 7 = domingo.
  dias_semana smallint[] not null check (dias_semana <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[] and cardinality(dias_semana) > 0),
  hora_inicio time not null,
  hora_fim time not null,
  intervalo_inicio time,
  intervalo_fim time,
  vigente_de date not null,
  vigente_ate date,
  sistema_origem text not null,
  atualizado_na_origem_em timestamptz,
  recebido_em timestamptz not null default now(),
  check (vigente_ate is null or vigente_ate >= vigente_de),
  check ((intervalo_inicio is null) = (intervalo_fim is null))
);
comment on table nucleo.escala_ref is 'Turnos por setor, cargo e pessoa, com vigência e intervalo. Lidos do DP.';
create index escala_ref_alvo_idx on nucleo.escala_ref (alvo_tipo, alvo_id, vigente_de);

alter table nucleo.escala_ref enable row level security;

grant select on table nucleo.escala_ref to authenticated;
grant select, insert, update on table nucleo.escala_ref to service_role;

create policy duas_etapas on nucleo.escala_ref as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());

-- O expediente da régua única do manual (seção 7.1): 08h às 18h, segunda a sexta, fuso de São Paulo.
create function nucleo.expediente_padrao()
returns table (hora_inicio time, hora_fim time, dias_semana smallint[], fuso text)
language sql
immutable
set search_path = ''
as $$
  select time '08:00', time '18:00', array[1, 2, 3, 4, 5]::smallint[], 'America/Sao_Paulo'::text;
$$;
comment on function nucleo.expediente_padrao() is 'Expediente padrão da régua única: 08h–18h, segunda a sexta, America/Sao_Paulo.';

-- Qual escala vale para a pessoa no dia. Precedência: pessoa, depois cargo, depois setor; no mesmo
-- nível vale a de `vigente_de` mais recente. Roda com o privilégio de quem chama (a RLS decide).
-- `dia_de_trabalho = false` quando a escala existe mas não inclui aquele dia da semana (folga).
create function nucleo.escala_vigente(p_pessoa uuid, p_dia date)
returns table (
  hora_inicio time,
  hora_fim time,
  intervalo_inicio time,
  intervalo_fim time,
  dias_semana smallint[],
  dia_de_trabalho boolean,
  origem text,
  escala_nao_cadastrada boolean
)
language sql
stable
set search_path = ''
as $$
  with pessoa as (
    select p.id, p.cargo_id, p.setor_id from nucleo.pessoa_ref p where p.id = p_pessoa
  ),
  candidatas as (
    select e.*, case e.alvo_tipo when 'pessoa' then 1 when 'cargo' then 2 else 3 end as nivel
    from nucleo.escala_ref e
    join pessoa p
      on (e.alvo_tipo = 'pessoa' and e.alvo_id = p.id)
      or (e.alvo_tipo = 'cargo' and e.alvo_id = p.cargo_id)
      or (e.alvo_tipo = 'setor' and e.alvo_id = p.setor_id)
    where e.vigente_de <= p_dia and (e.vigente_ate is null or e.vigente_ate >= p_dia)
  ),
  escolhida as (
    select c.*, (extract(isodow from p_dia)::smallint = any (c.dias_semana)) as trabalha
    from candidatas c
    order by c.nivel, c.vigente_de desc, (extract(isodow from p_dia)::smallint = any (c.dias_semana)) desc, c.recebido_em desc
    limit 1
  )
  select e.hora_inicio, e.hora_fim, e.intervalo_inicio, e.intervalo_fim, e.dias_semana, e.trabalha,
         e.alvo_tipo, false
  from escolhida e
  union all
  select x.hora_inicio, x.hora_fim, null::time, null::time, x.dias_semana,
         extract(isodow from p_dia)::smallint = any (x.dias_semana), 'padrao'::text, true
  from nucleo.expediente_padrao() x
  where not exists (select 1 from escolhida);
$$;
comment on function nucleo.escala_vigente(uuid, date) is
  'Escala que vale para a pessoa no dia (pessoa > cargo > setor). Sem escala: 08h–18h com origem padrao e escala_nao_cadastrada = true.';

revoke execute on function nucleo.expediente_padrao() from public;
revoke execute on function nucleo.escala_vigente(uuid, date) from public;
grant execute on function nucleo.expediente_padrao() to authenticated, service_role;
grant execute on function nucleo.escala_vigente(uuid, date) to authenticated, service_role;
