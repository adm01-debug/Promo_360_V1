-- Etapa 048 · lote F2-2 · registro de quem entrou e do que abriu (Q14) e o pedido de troca do
-- autenticador para quem o perdeu (pendência 5 do AGENTS.md).
-- O registro é só de acréscimo: ninguém altera nem apaga linha, nem a ingestão.
-- Verificação: 20261223191400_acesso_registro.verify.sql · Reversão: supabase/rollback/20261223191400_acesso_registro.down.sql

create table acesso.registro_acesso (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users (id),
  quando timestamptz not null default now(),
  tipo text not null check (tipo in ('entrada', 'saida', 'painel_aberto', 'ficha_aberta', 'administracao_aberta', 'negado')),
  painel integer check (painel between 1 and 13),
  alvo_pessoa_id uuid references nucleo.pessoa_ref (id),
  nivel_aal text
);
comment on table acesso.registro_acesso is 'Quem entrou e o que abriu. Só acréscimo; guardado por 5 anos (config.politica_retencao).';
create index registro_acesso_usuario_idx on acesso.registro_acesso (usuario_id, quando desc);
create index registro_acesso_quando_idx on acesso.registro_acesso (quando desc);

create table acesso.pedido_recuperacao (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users (id),
  pedido_em timestamptz not null default now(),
  estado text not null default 'aberto' check (estado in ('aberto', 'atendido', 'recusado')),
  atendido_por uuid references acesso.usuario (id),
  atendido_em timestamptz
);
comment on table acesso.pedido_recuperacao is 'Pedido de troca do autenticador. A troca é feita pelo dono ou pelo desenvolvedor (etapas 055 e 058).';
-- Um pedido aberto por usuário.
create unique index pedido_recuperacao_um_aberto on acesso.pedido_recuperacao (usuario_id) where estado = 'aberto';

alter table acesso.registro_acesso enable row level security;
alter table acesso.pedido_recuperacao enable row level security;

-- Leitura (a RLS limita ao dono e ao desenvolvedor). Nenhuma escrita direta: só pelas funções abaixo.
grant select on table acesso.registro_acesso to authenticated;
grant select on table acesso.pedido_recuperacao to authenticated;
grant select on table acesso.registro_acesso to service_role;
grant select on table acesso.pedido_recuperacao to service_role;

create policy duas_etapas on acesso.registro_acesso as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on acesso.pedido_recuperacao as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
-- O usuário comum não lê o registro; dono e desenvolvedor leem.
create policy leitura_master_dev on acesso.registro_acesso for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
create policy leitura_master_dev on acesso.pedido_recuperacao for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- Só acréscimo: recusa UPDATE, DELETE e TRUNCATE de qualquer papel.
create function acesso.recusar_alteracao() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception '% é só de acréscimo: % não é permitido', tg_table_schema || '.' || tg_table_name, tg_op
    using errcode = '42501';
end;
$$;
revoke execute on function acesso.recusar_alteracao() from public;

create trigger so_acrescimo
  before update or delete on acesso.registro_acesso
  for each row execute function acesso.recusar_alteracao();
create trigger so_acrescimo_truncate
  before truncate on acesso.registro_acesso
  for each statement execute function acesso.recusar_alteracao();

-- Grava sempre auth.uid(): não aceita usuário por parâmetro. Sem a segunda etapa só aceita `negado`.
create function api.registrar_acesso(p_tipo text, p_painel integer default null, p_alvo uuid default null) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := (select auth.uid());
  v_aal text := (select auth.jwt() ->> 'aal');
begin
  if v_usuario is null then
    raise exception 'sem sessão' using errcode = '42501';
  end if;
  if not acesso.exige_aal2() and p_tipo is distinct from 'negado' then
    raise exception 'sem a segunda etapa só se registra acesso negado' using errcode = '42501';
  end if;
  insert into acesso.registro_acesso (usuario_id, tipo, painel, alvo_pessoa_id, nivel_aal)
  values (v_usuario, p_tipo, p_painel, p_alvo, v_aal);
end;
$$;
comment on function api.registrar_acesso(text, integer, uuid) is
  'Registra o que a sessão abriu (ou o acesso negado). O usuário é sempre o da sessão.';

-- A única chamada que funciona sem a segunda etapa: a pessoa entrou com a senha e perdeu o
-- autenticador. Aceita um pedido aberto por usuário e não devolve dado algum.
create function api.pedir_troca_autenticador() returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := (select auth.uid());
begin
  if v_usuario is null then
    raise exception 'sem sessão' using errcode = '42501';
  end if;
  insert into acesso.pedido_recuperacao (usuario_id) values (v_usuario)
  on conflict (usuario_id) where estado = 'aberto' do nothing;
end;
$$;
comment on function api.pedir_troca_autenticador() is
  'Registra o pedido de troca do autenticador. Funciona sem a segunda etapa; um pedido aberto por usuário.';

revoke execute on function api.registrar_acesso(text, integer, uuid) from public;
revoke execute on function api.pedir_troca_autenticador() from public;
grant execute on function api.registrar_acesso(text, integer, uuid) to authenticated;
grant execute on function api.pedir_troca_autenticador() to authenticated;
