-- Etapa 041 · lote F2-1 · feriados, espelho do DP (fonte única do calendário do ecossistema).
-- Nenhuma lista de feriado é digitada aqui: a entrada é pelos eventos calendario.feriado.* do DP
-- (F3 e F5). Remoção marca `removido_em`; a linha não é apagada.
-- Verificação: 20261223190500_nucleo_feriado.verify.sql · Reversão: supabase/rollback/20261223190500_nucleo_feriado.down.sql

create table nucleo.feriado_ref (
  id uuid primary key default gen_random_uuid(),
  -- Id do feriado no DP, quando o evento o traz (é a chave para alterar e remover a linha certa).
  chave_origem text unique,
  data date not null,
  nome text not null,
  ambito text not null check (ambito in ('nacional', 'estadual', 'municipal')),
  -- Nulo = vale para todas as unidades. Feriado municipal de Rio Verde não vale para São Paulo.
  unidade_id uuid references nucleo.unidade (id),
  removido_em timestamptz,
  sistema_origem text not null,
  recebido_em timestamptz not null default now(),
  constraint feriado_ref_data_unidade_unica unique nulls not distinct (data, unidade_id)
);
comment on table nucleo.feriado_ref is 'Feriados, espelho do DP. Linha com removido_em não conta em nenhuma conta de dia útil.';

alter table nucleo.feriado_ref enable row level security;

grant select on table nucleo.feriado_ref to authenticated;
grant select, insert, update on table nucleo.feriado_ref to service_role;

create policy duas_etapas on nucleo.feriado_ref as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());

-- Falso enquanto o DP não entregou nenhum feriado: a tela marca os prazos em horas úteis com
-- "feriados não carregados". Roda com o privilégio de quem chama.
create function nucleo.feriados_carregados() returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (select 1 from nucleo.feriado_ref f where f.removido_em is null);
$$;
comment on function nucleo.feriados_carregados() is 'Falso com a tabela de feriados vazia: a tela avisa "feriados não carregados".';

revoke execute on function nucleo.feriados_carregados() from public;
grant execute on function nucleo.feriados_carregados() to authenticated, service_role;
