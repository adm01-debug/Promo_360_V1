-- Etapa 038 · lote F2-1 · uma linha por colaborador, identificada pela chave única do DP.
-- Nenhum dado pessoal além do nome de exibição: sem CPF, e-mail, telefone, endereço, salário ou saúde
-- (a guarda de catálogo reprova coluna com esses nomes). Desligado não é apagado: muda `situacao`.
-- Verificação: 20261223190200_nucleo_pessoa.verify.sql · Reversão: supabase/rollback/20261223190200_nucleo_pessoa.down.sql

create table nucleo.pessoa_ref (
  id uuid primary key default gen_random_uuid(),
  chave_dp text not null unique,
  nome_exibicao text not null,
  setor_id uuid references nucleo.setor (id),
  cargo_id uuid references nucleo.cargo (id),
  unidade_id uuid references nucleo.unidade (id),
  chefe_pessoa_id uuid references nucleo.pessoa_ref (id),
  situacao text not null default 'ativo' check (situacao in ('ativo', 'afastado', 'desligado')),
  sistema_origem text not null,
  atualizado_na_origem_em timestamptz,
  recebido_em timestamptz not null default now()
);
comment on table nucleo.pessoa_ref is 'Colaboradores, lidos do DP. chave_dp é o dp_colaborador_id: a única ponte entre sistemas.';
comment on column nucleo.pessoa_ref.chave_dp is 'dp_colaborador_id (chave única do colaborador no DP V3).';
create index pessoa_ref_setor_idx on nucleo.pessoa_ref (setor_id);
create index pessoa_ref_cargo_idx on nucleo.pessoa_ref (cargo_id);
create index pessoa_ref_chefe_idx on nucleo.pessoa_ref (chefe_pessoa_id);

alter table nucleo.pessoa_ref enable row level security;

grant select on table nucleo.pessoa_ref to authenticated;
grant select, insert, update on table nucleo.pessoa_ref to service_role;

create policy duas_etapas on nucleo.pessoa_ref as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
