-- Etapa 044 · lote F2-2 · liga a conta de entrada (auth.users) à pessoa do DP e ao perfil.
-- O painel não cria pessoa (Q52): a conta nasce fora daqui e é vinculada pela ingestão dos eventos
-- de acesso do DP. Master e desenvolvedor entram sem vínculo com colaborador até o DP entregar a
-- chave única (Q76, exceção temporária à Q52).
-- Verificação: 20261223191000_acesso_usuario.verify.sql · Reversão: supabase/rollback/20261223191000_acesso_usuario.down.sql

create table acesso.perfil (
  codigo text primary key check (codigo in ('master', 'dev', 'leitor')),
  nome_exibicao text not null,
  descricao text not null
);
comment on table acesso.perfil is 'Os três perfis do painel: master (o dono), dev (o desenvolvedor) e leitor.';

insert into acesso.perfil (codigo, nome_exibicao, descricao) values
  ('master', 'Dono', 'Vê os 13 painéis, administra tudo e é o único que libera painel, dado sensível e chave jurídica (Q50, Q74).'),
  ('dev', 'Desenvolvedor', 'Vê a administração e o painel Sistemas; os demais só com liberação do dono; nunca Rentabilidade nem dado sensível (Q73).'),
  ('leitor', 'Leitor', 'Vê só os painéis que o dono liberou (Q8, Q14).')
on conflict (codigo) do nothing;

create table acesso.usuario (
  id uuid primary key references auth.users (id),
  pessoa_id uuid unique references nucleo.pessoa_ref (id),
  perfil_codigo text not null default 'leitor' references acesso.perfil (codigo),
  eh_coordenador_comercial boolean not null default false,
  ativo boolean not null default true,
  motivo_inativo text,
  origem text not null,
  criado_em timestamptz not null default now(),
  -- Leitor é sempre uma pessoa do DP. Master e dev aceitam ficar sem vínculo (Q76).
  constraint usuario_leitor_tem_pessoa check (perfil_codigo <> 'leitor' or pessoa_id is not null)
);
comment on table acesso.usuario is 'Quem entra no painel: conta de entrada, pessoa do DP e perfil. Não nasce pela tela (Q52).';
-- Um só master.
create unique index usuario_um_master on acesso.usuario ((true)) where perfil_codigo = 'master';

alter table acesso.perfil enable row level security;
alter table acesso.usuario enable row level security;

-- Nenhum INSERT, UPDATE ou DELETE para authenticated: usuário não nasce nem muda pela tela.
grant select on table acesso.perfil to authenticated;
grant select on table acesso.usuario to authenticated;
grant select on table acesso.perfil to service_role;
grant select, insert, update on table acesso.usuario to service_role;

create policy duas_etapas on acesso.perfil as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on acesso.usuario as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());

-- A lista dos três perfis não é segredo para quem entrou com as duas etapas.
create policy leitura_de_quem_entrou on acesso.perfil for select to authenticated using (true);
-- Cada um lê a própria linha (inclusive quem foi desativado, para a tela dizer "acesso encerrado").
create policy propria_linha on acesso.usuario for select to authenticated
  using (id = (select auth.uid()));

-- Vincula uma conta de entrada a um colaborador do DP, sempre como leitor.
create function acesso.vincular_usuario(p_usuario uuid, p_chave_dp text) returns void
language plpgsql
set search_path = ''
as $$
declare
  v_pessoa uuid;
begin
  select p.id into v_pessoa from nucleo.pessoa_ref p where p.chave_dp = p_chave_dp;
  if v_pessoa is null then
    raise exception 'colaborador com chave_dp % não existe em nucleo.pessoa_ref', p_chave_dp using errcode = 'P0002';
  end if;
  insert into acesso.usuario (id, pessoa_id, perfil_codigo, origem)
  values (p_usuario, v_pessoa, 'leitor', 'dp');
end;
$$;
comment on function acesso.vincular_usuario(uuid, text) is 'Liga a conta de entrada ao colaborador (chave do DP), como leitor. Só a ingestão chama.';

-- Revogação no mesmo dia (manual, seção 7.2): a conta do colaborador deixa de valer.
create function acesso.desativar_usuario(p_chave_dp text, p_motivo text) returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_linhas integer;
begin
  update acesso.usuario u
     set ativo = false, motivo_inativo = p_motivo
    from nucleo.pessoa_ref p
   where p.id = u.pessoa_id and p.chave_dp = p_chave_dp and u.ativo;
  get diagnostics v_linhas = row_count;
  return v_linhas;
end;
$$;
comment on function acesso.desativar_usuario(text, text) is 'Marca ativo = false para a conta do colaborador. Devolve quantas contas mudaram.';

-- Define o dono como master. Só existe um: a segunda chamada falha.
create function acesso.definir_master_inicial(p_usuario uuid) returns void
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from acesso.usuario u where u.perfil_codigo = 'master') then
    raise exception 'já existe master: o perfil master é único' using errcode = 'P0001';
  end if;
  insert into acesso.usuario (id, perfil_codigo, origem)
  values (p_usuario, 'master', 'definido_pelo_dono')
  on conflict (id) do update set perfil_codigo = 'master', ativo = true, motivo_inativo = null;
end;
$$;
comment on function acesso.definir_master_inicial(uuid) is 'Define o único master. Falha se já houver um.';

create function acesso.definir_dev(p_usuario uuid) returns void
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from acesso.usuario u where u.id = p_usuario and u.perfil_codigo = 'master') then
    raise exception 'o master não pode virar dev' using errcode = 'P0001';
  end if;
  insert into acesso.usuario (id, perfil_codigo, origem)
  values (p_usuario, 'dev', 'definido_pelo_dono')
  on conflict (id) do update set perfil_codigo = 'dev', eh_coordenador_comercial = false, ativo = true, motivo_inativo = null;
end;
$$;
comment on function acesso.definir_dev(uuid) is 'Define a conta como desenvolvedor (dev).';

-- As quatro só executam para o serviço interno.
revoke execute on function acesso.vincular_usuario(uuid, text) from public;
revoke execute on function acesso.desativar_usuario(text, text) from public;
revoke execute on function acesso.definir_master_inicial(uuid) from public;
revoke execute on function acesso.definir_dev(uuid) from public;
grant execute on function acesso.vincular_usuario(uuid, text) to service_role;
grant execute on function acesso.desativar_usuario(text, text) to service_role;
grant execute on function acesso.definir_master_inicial(uuid) to service_role;
grant execute on function acesso.definir_dev(uuid) to service_role;
