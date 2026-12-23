-- Etapa 047 · lote F2-2 · separa "ver o painel" de "ver o dado sensível" e entrega à tela, numa
-- chamada, tudo o que a sessão pode.
-- Salário, advertência e motivo médico: só o dono por padrão (Q37 a Q39); outro usuário só com
-- liberação expressa dele. Margem: só o dono e o Coordenador Comercial (Q53). Dev: nenhum dos quatro (Q73).
-- Verificação: 20261223191300_acesso_dado_sensivel.verify.sql · Reversão: supabase/rollback/20261223191300_acesso_dado_sensivel.down.sql

create table acesso.permissao_dado_sensivel (
  usuario_id uuid not null references acesso.usuario (id),
  tipo text not null check (tipo in ('salario', 'advertencia', 'motivo_medico', 'margem')),
  liberado_por uuid references acesso.usuario (id),
  liberado_em timestamptz not null default now(),
  primary key (usuario_id, tipo)
);
comment on table acesso.permissao_dado_sensivel is 'Dado sensível que o dono liberou a cada usuário. Escrita só pelas RPCs api.admin_*.';

alter table acesso.permissao_dado_sensivel enable row level security;

grant select on table acesso.permissao_dado_sensivel to authenticated;
grant select on table acesso.permissao_dado_sensivel to service_role;

create policy duas_etapas on acesso.permissao_dado_sensivel as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy proprias_linhas on acesso.permissao_dado_sensivel for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy leitura_master_dev on acesso.permissao_dado_sensivel for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create function acesso.validar_permissao_dado_sensivel() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_perfil text;
  v_coordenador boolean;
begin
  select u.perfil_codigo, u.eh_coordenador_comercial into v_perfil, v_coordenador
    from acesso.usuario u where u.id = new.usuario_id;
  if v_perfil = 'dev' then
    raise exception 'o desenvolvedor não recebe dado sensível (Q73)' using errcode = '42501';
  end if;
  if new.tipo = 'margem' and not coalesce(v_coordenador, false) and v_perfil <> 'master' then
    raise exception 'margem só para o dono e o Coordenador Comercial (Q53)' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function acesso.validar_permissao_dado_sensivel() from public;

create trigger validar_permissao_dado_sensivel
  before insert or update on acesso.permissao_dado_sensivel
  for each row execute function acesso.validar_permissao_dado_sensivel();

-- Tipo desconhecido devolve falso: na dúvida, fechado.
create function acesso.pode_ver_dado_sensivel(p_tipo text) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select acesso.usuario_ativo()
     and coalesce(p_tipo in ('salario', 'advertencia', 'motivo_medico', 'margem'), false)
     and exists (
       select 1 from acesso.usuario u
       where u.id = (select auth.uid())
         and case
               when u.perfil_codigo = 'master' then true
               when u.perfil_codigo = 'dev' then false
               when p_tipo = 'margem' and not u.eh_coordenador_comercial then false
               else exists (select 1 from acesso.permissao_dado_sensivel pd where pd.usuario_id = u.id and pd.tipo = p_tipo)
             end
     );
$$;
comment on function acesso.pode_ver_dado_sensivel(text) is
  'A sessão pode ver o dado sensível? Master: os quatro. Dev: nenhum. Leitor: os liberados; margem só com a marca de Coordenador Comercial.';

revoke execute on function acesso.pode_ver_dado_sensivel(text) from public;
grant execute on function acesso.pode_ver_dado_sensivel(text) to authenticated;

-- Tudo o que a sessão pode, numa chamada (alimenta usePermissoes() da tela). Roda com o privilégio
-- de quem chama e exige as duas etapas: sem a segunda etapa não devolve linha. Quem foi desativado
-- recebe a própria linha com `ativo = false` e nada liberado, para a tela dizer "acesso encerrado".
create function api.minhas_permissoes()
returns table (perfil text, paineis integer[], dados_sensiveis text[], pode_administrar boolean, ativo boolean)
language sql
stable
set search_path = ''
as $$
  select u.perfil_codigo,
         coalesce((select array_agg(n order by n) from generate_series(1, 13) as n where acesso.pode_ver_painel(n)), '{}'::integer[]),
         coalesce((select array_agg(t order by t)
                   from unnest(array['advertencia', 'margem', 'motivo_medico', 'salario']) as t
                   where acesso.pode_ver_dado_sensivel(t)), '{}'::text[]),
         acesso.eh_master() or acesso.eh_dev(),
         u.ativo
  from acesso.usuario u
  where u.id = (select auth.uid()) and acesso.exige_aal2();
$$;
comment on function api.minhas_permissoes() is
  'O que a sessão pode: perfil, painéis liberados, dados sensíveis, se administra e se a conta está ativa. Sem a segunda etapa não devolve linha.';

revoke execute on function api.minhas_permissoes() from public;
grant execute on function api.minhas_permissoes() to authenticated;
