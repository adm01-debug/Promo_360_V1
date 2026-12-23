-- Etapa 039 · lote F2-1 · qual posto é de quem e quem cobre quem, lidos do DP (Q61).
-- Os quatro tipos de posto vêm do complemento 27b, seção 3. Efetivo mínimo não mora aqui: é decisão
-- do dono e fica em config.regra_posto (etapa 054).
-- Verificação: 20261223190300_nucleo_posto.verify.sql · Reversão: supabase/rollback/20261223190300_nucleo_posto.down.sql

create table nucleo.posto_ref (
  id uuid primary key default gen_random_uuid(),
  chave_origem text not null unique,
  nome_exibicao text not null,
  setor_id uuid references nucleo.setor (id),
  unidade_id uuid references nucleo.unidade (id),
  tipo text not null check (tipo in ('fixo_pc', 'fixo_bancada', 'circulante', 'externo')),
  critico boolean not null default false,
  -- Nulo é válido: em manuseio, triagem e expedição a bancada roda, e o dono do dia vem da tarefa (F5).
  titular_pessoa_id uuid references nucleo.pessoa_ref (id),
  vigente_de date not null default current_date,
  vigente_ate date,
  sistema_origem text not null,
  atualizado_na_origem_em timestamptz,
  recebido_em timestamptz not null default now(),
  check (vigente_ate is null or vigente_ate >= vigente_de)
);
comment on table nucleo.posto_ref is 'Postos de trabalho, lidos do DP: tipo, se é crítico e quem é o titular.';
create index posto_ref_setor_idx on nucleo.posto_ref (setor_id);
create index posto_ref_titular_idx on nucleo.posto_ref (titular_pessoa_id);

create table nucleo.cobertura_ref (
  id uuid primary key default gen_random_uuid(),
  posto_id uuid not null references nucleo.posto_ref (id),
  pessoa_coberta_id uuid references nucleo.pessoa_ref (id),
  pessoa_que_cobre_id uuid not null references nucleo.pessoa_ref (id),
  ordem smallint not null default 1 check (ordem >= 1),
  vigente_de date not null default current_date,
  vigente_ate date,
  sistema_origem text not null,
  recebido_em timestamptz not null default now(),
  check (vigente_ate is null or vigente_ate >= vigente_de)
);
comment on table nucleo.cobertura_ref is 'Quem cobre quem na ausência, por posto e por ordem. Lido do DP.';
create index cobertura_ref_posto_idx on nucleo.cobertura_ref (posto_id);
create index cobertura_ref_cobre_idx on nucleo.cobertura_ref (pessoa_que_cobre_id);

alter table nucleo.posto_ref enable row level security;
alter table nucleo.cobertura_ref enable row level security;

grant select on table nucleo.posto_ref to authenticated;
grant select on table nucleo.cobertura_ref to authenticated;
grant select, insert, update on table nucleo.posto_ref to service_role;
grant select, insert, update on table nucleo.cobertura_ref to service_role;

create policy duas_etapas on nucleo.posto_ref as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on nucleo.cobertura_ref as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
