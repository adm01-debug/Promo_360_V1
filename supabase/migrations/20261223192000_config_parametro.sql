-- Etapa 051 · lote F2-3 · onde mora cada valor ajustável e o registro de toda alteração: quem,
-- quando e o valor anterior (Q50).
-- O gatilho de histórico liga também nas tabelas de acesso; toda tabela nova de `config` liga o
-- mesmo gatilho (a guarda de catálogo confere).
-- Verificação: 20261223192000_config_parametro.verify.sql · Reversão: supabase/rollback/20261223192000_config_parametro.down.sql

create table config.parametro (
  chave text primary key check (chave ~ '^[a-z0-9_]+(\.[a-z0-9_]+)+$'),
  valor jsonb,
  unidade text,
  descricao text not null,
  -- De onde veio o valor: Qnn, DD-nn, RN-nn, DEC-nn ou "proposta inicial". Valor sem fonte não entra.
  fonte text not null check (btrim(fonte) <> ''),
  estado text not null default 'vigente' check (estado in ('vigente', 'proposta_inicial', 'a_confirmar')),
  visivel_na_tela boolean not null default false,
  atualizado_em timestamptz not null default now(),
  -- Só o que ainda espera a confirmação do dono pode ficar sem valor.
  constraint parametro_valor_ou_a_confirmar check (valor is not null or estado = 'a_confirmar')
);
comment on table config.parametro is 'Valores ajustáveis na administração (Q29/Q30), cada um com a sua fonte.';

create table config.historico_alteracao (
  id bigint generated always as identity primary key,
  tabela text not null,
  registro text,
  operacao text not null check (operacao in ('INSERT', 'UPDATE', 'DELETE')),
  valor_anterior jsonb,
  valor_novo jsonb,
  autor_id uuid,
  autor_perfil text,
  quando timestamptz not null default now(),
  motivo text
);
comment on table config.historico_alteracao is 'Toda alteração de configuração e de acesso: quem, quando, valor anterior e motivo. Só acréscimo; guarda de 5 anos.';
create index historico_alteracao_tabela_idx on config.historico_alteracao (tabela, quando desc);
create index historico_alteracao_quando_idx on config.historico_alteracao (quando desc);

alter table config.parametro enable row level security;
alter table config.historico_alteracao enable row level security;

-- Sem escrita direta para authenticated: só pelas RPCs api.admin_* (etapa 055).
grant select on table config.parametro to authenticated;
grant select on table config.historico_alteracao to authenticated;
grant select on table config.parametro to service_role;
grant select on table config.historico_alteracao to service_role;

create policy duas_etapas on config.parametro as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on config.historico_alteracao as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
-- Todo usuário ativo lê só o que a tela precisa; dono e desenvolvedor leem tudo.
create policy leitura_visivel on config.parametro for select to authenticated
  using (visivel_na_tela and acesso.usuario_ativo());
create policy leitura_master_dev on config.parametro for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
create policy leitura_master_dev on config.historico_alteracao for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- Gatilho de histórico. Os argumentos são as colunas que identificam o registro.
-- O motivo vem de `p360.motivo`, preenchido pelas RPCs de administração.
create function config.registrar_alteracao() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_antes jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  v_depois jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
  v_linha jsonb := coalesce(v_depois, v_antes);
  v_registro text;
  v_autor uuid := (select auth.uid());
begin
  if tg_op = 'UPDATE' and v_antes = v_depois then
    return new;
  end if;
  select string_agg(v_linha ->> a.coluna, ':' order by a.ordem) into v_registro
    from unnest(tg_argv) with ordinality as a(coluna, ordem);
  insert into config.historico_alteracao
    (tabela, registro, operacao, valor_anterior, valor_novo, autor_id, autor_perfil, motivo)
  values (
    tg_table_schema || '.' || tg_table_name, v_registro, tg_op, v_antes, v_depois, v_autor,
    coalesce(
      (select u.perfil_codigo from acesso.usuario u where u.id = v_autor),
      nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
      session_user::text
    ),
    nullif(current_setting('p360.motivo', true), '')
  );
  return coalesce(new, old);
end;
$$;
comment on function config.registrar_alteracao() is
  'Gatilho de histórico: grava em config.historico_alteracao quem, quando, valor anterior, valor novo e motivo.';
revoke execute on function config.registrar_alteracao() from public;

create function config.carimbar_atualizacao() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;
revoke execute on function config.carimbar_atualizacao() from public;

create trigger carimbar_atualizacao
  before update on config.parametro
  for each row execute function config.carimbar_atualizacao();

create trigger registrar_alteracao
  after insert or update or delete on config.parametro
  for each row execute function config.registrar_alteracao('chave');
create trigger registrar_alteracao
  after insert or update or delete on acesso.usuario
  for each row execute function config.registrar_alteracao('id');
create trigger registrar_alteracao
  after insert or update or delete on acesso.permissao_painel
  for each row execute function config.registrar_alteracao('usuario_id', 'painel');
create trigger registrar_alteracao
  after insert or update or delete on acesso.permissao_dado_sensivel
  for each row execute function config.registrar_alteracao('usuario_id', 'tipo');

-- O histórico é só de acréscimo, como o registro de acesso.
create trigger so_acrescimo
  before update or delete on config.historico_alteracao
  for each row execute function acesso.recusar_alteracao();
create trigger so_acrescimo_truncate
  before truncate on config.historico_alteracao
  for each statement execute function acesso.recusar_alteracao();

-- O que a tela lê (useParametros): só as linhas marcadas como visíveis.
create view api.parametros with (security_invoker = true) as
  select p.chave, p.valor, p.unidade, p.descricao, p.estado
  from config.parametro p
  where p.visivel_na_tela;
comment on view api.parametros is 'Parâmetros que a tela precisa (período padrão, tempo de inatividade). Só os marcados visivel_na_tela.';

revoke all on api.parametros from public;
grant select on api.parametros to authenticated;
