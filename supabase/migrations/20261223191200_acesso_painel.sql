-- Etapa 046 · lote F2-2 · quais painéis o dono liberou a cada usuário, e a resposta, no banco, à
-- pergunta "esta sessão pode ver o painel N?".
-- Master vê os 13. Leitor vê só o painel com linha (Q14). Dev vê o 13 (Sistemas) e os que o dono
-- liberar, nunca o 3 (Q73). Painel 3 (Rentabilidade): só o dono e o Coordenador Comercial (Q53, DD-150).
-- Verificação: 20261223191200_acesso_painel.verify.sql · Reversão: supabase/rollback/20261223191200_acesso_painel.down.sql

create table acesso.permissao_painel (
  usuario_id uuid not null references acesso.usuario (id),
  painel integer not null check (painel between 1 and 13),
  liberado_por uuid references acesso.usuario (id),
  liberado_em timestamptz not null default now(),
  primary key (usuario_id, painel)
);
comment on table acesso.permissao_painel is 'Painéis que o dono liberou a cada usuário. Escrita só pelas RPCs api.admin_* (etapa 055).';

alter table acesso.permissao_painel enable row level security;

-- Sem escrita para authenticated: liberar e revogar é pelas RPCs de administração.
grant select on table acesso.permissao_painel to authenticated;
grant select on table acesso.permissao_painel to service_role;

create policy duas_etapas on acesso.permissao_painel as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy proprias_linhas on acesso.permissao_painel for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy leitura_master_dev on acesso.permissao_painel for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- Recusa a linha do painel 3 para quem não é o Coordenador Comercial (e sempre para o dev).
create function acesso.validar_permissao_painel() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_perfil text;
  v_coordenador boolean;
begin
  if new.painel = 3 then
    select u.perfil_codigo, u.eh_coordenador_comercial into v_perfil, v_coordenador
      from acesso.usuario u where u.id = new.usuario_id;
    if v_perfil = 'dev' or (v_perfil = 'leitor' and not coalesce(v_coordenador, false)) then
      raise exception 'painel 3 (Rentabilidade) só para o dono e o Coordenador Comercial (Q53)'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function acesso.validar_permissao_painel() from public;

create trigger validar_permissao_painel
  before insert or update on acesso.permissao_painel
  for each row execute function acesso.validar_permissao_painel();

-- Responde pela sessão (auth.uid()). A marca de Coordenador Comercial é conferida de novo na
-- leitura: desmarcou, deixou de ver, mesmo com a linha no lugar.
create function acesso.pode_ver_painel(p_painel integer) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select acesso.usuario_ativo()
     and p_painel between 1 and 13
     and exists (
       select 1 from acesso.usuario u
       where u.id = (select auth.uid())
         and case
               when u.perfil_codigo = 'master' then true
               when p_painel = 3 then
                 u.perfil_codigo = 'leitor' and u.eh_coordenador_comercial
                 and exists (select 1 from acesso.permissao_painel pp where pp.usuario_id = u.id and pp.painel = 3)
               when u.perfil_codigo = 'dev' and p_painel = 13 then true
               else exists (select 1 from acesso.permissao_painel pp where pp.usuario_id = u.id and pp.painel = p_painel)
             end
     );
$$;
comment on function acesso.pode_ver_painel(integer) is
  'A sessão pode ver o painel N? Master: os 13. Dev: o 13 e os liberados, nunca o 3. Leitor: os liberados; o 3 só com a marca de Coordenador Comercial.';

revoke execute on function acesso.pode_ver_painel(integer) from public;
grant execute on function acesso.pode_ver_painel(integer) to authenticated;
