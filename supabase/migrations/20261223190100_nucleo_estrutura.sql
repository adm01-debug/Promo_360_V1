-- Etapa 037 · lote F2-1 · referências de estrutura: unidade, empresa emissora, setor e cargo.
-- São lidas do DP e do Finance (dono único do dado); o Promo 360 nunca as edita. A escrita é só da
-- ingestão (service_role, F3 e F5). A leitura fica fechada até a etapa 045 abrir a quem é usuário ativo.
-- Verificação: 20261223190100_nucleo_estrutura.verify.sql · Reversão: supabase/rollback/20261223190100_nucleo_estrutura.down.sql

create table nucleo.unidade (
  id uuid primary key default gen_random_uuid(),
  chave_origem text not null unique,
  nome_exibicao text not null,
  ativo boolean not null default true,
  sistema_origem text not null,
  atualizado_na_origem_em timestamptz,
  recebido_em timestamptz not null default now()
);
comment on table nucleo.unidade is 'Unidades da empresa (Rio Verde, São Paulo). Referência; não é editada aqui.';

create table nucleo.empresa_emissora (
  id uuid primary key default gen_random_uuid(),
  chave_origem text not null unique,
  nome_exibicao text not null,
  ativo boolean not null default true,
  sistema_origem text not null,
  atualizado_na_origem_em timestamptz,
  recebido_em timestamptz not null default now()
);
comment on table nucleo.empresa_emissora is 'As empresas emissoras (Q54). Lidas do Finance; nascem vazias.';

create table nucleo.setor (
  id uuid primary key default gen_random_uuid(),
  chave_origem text not null unique,
  nome_exibicao text not null,
  unidade_id uuid references nucleo.unidade (id),
  setor_pai_id uuid references nucleo.setor (id),
  coordenador_chave_dp text,
  ativo boolean not null default true,
  sistema_origem text not null,
  atualizado_na_origem_em timestamptz,
  recebido_em timestamptz not null default now()
);
comment on table nucleo.setor is 'Setores, lidos do DP. coordenador_chave_dp é a chave única do colaborador que coordena (Q63).';
create index setor_unidade_idx on nucleo.setor (unidade_id);
create index setor_pai_idx on nucleo.setor (setor_pai_id);

create table nucleo.cargo (
  id uuid primary key default gen_random_uuid(),
  chave_origem text not null unique,
  nome_exibicao text not null,
  setor_id uuid references nucleo.setor (id),
  ativo boolean not null default true,
  sistema_origem text not null,
  atualizado_na_origem_em timestamptz,
  recebido_em timestamptz not null default now()
);
comment on table nucleo.cargo is 'Cargos, lidos do DP.';
create index cargo_setor_idx on nucleo.cargo (setor_id);

alter table nucleo.unidade enable row level security;
alter table nucleo.empresa_emissora enable row level security;
alter table nucleo.setor enable row level security;
alter table nucleo.cargo enable row level security;

-- Leitura para quem entrou (a RLS decide quais linhas); escrita só para a ingestão. Nada é apagado:
-- o que sai de uso na origem vira `ativo = false`.
grant select on table nucleo.unidade to authenticated;
grant select on table nucleo.empresa_emissora to authenticated;
grant select on table nucleo.setor to authenticated;
grant select on table nucleo.cargo to authenticated;
grant select, insert, update on table nucleo.unidade to service_role;
grant select, insert, update on table nucleo.empresa_emissora to service_role;
grant select, insert, update on table nucleo.setor to service_role;
grant select, insert, update on table nucleo.cargo to service_role;

-- Duas etapas exigidas no banco. Sem policy permissiva, ninguém lê pela API até a etapa 045.
create policy duas_etapas on nucleo.unidade as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on nucleo.empresa_emissora as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on nucleo.setor as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on nucleo.cargo as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());

-- As duas unidades são fato fixo da espinha (seção 3.1). Reaplicar não duplica nem sobrescreve.
insert into nucleo.unidade (chave_origem, nome_exibicao, sistema_origem)
values ('rio-verde', 'Rio Verde', 'promo360'), ('sao-paulo', 'São Paulo', 'promo360')
on conflict (chave_origem) do nothing;
