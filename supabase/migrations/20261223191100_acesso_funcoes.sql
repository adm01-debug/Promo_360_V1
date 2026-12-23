-- Etapa 045 · lote F2-2 · a segunda etapa passa a valer no banco, não só na tela (Q14), e a leitura
-- do núcleo abre apenas a usuário ativo.
-- Duas camadas: a policy restritiva `duas_etapas` de toda tabela e o mesmo teste dentro das funções.
-- Verificação: 20261223191100_acesso_funcoes.verify.sql · Reversão: supabase/rollback/20261223191100_acesso_funcoes.down.sql

-- As três respondem só por auth.uid() (sem parâmetro): ninguém pergunta por outra pessoa.
create function acesso.usuario_ativo() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select acesso.exige_aal2()
     and exists (select 1 from acesso.usuario u where u.id = (select auth.uid()) and u.ativo);
$$;

create function acesso.eh_master() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select acesso.exige_aal2()
     and exists (select 1 from acesso.usuario u
                 where u.id = (select auth.uid()) and u.ativo and u.perfil_codigo = 'master');
$$;

create function acesso.eh_dev() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select acesso.exige_aal2()
     and exists (select 1 from acesso.usuario u
                 where u.id = (select auth.uid()) and u.ativo and u.perfil_codigo = 'dev');
$$;

comment on function acesso.usuario_ativo() is 'A sessão tem as duas etapas e a conta está ativa no painel.';
comment on function acesso.eh_master() is 'A sessão é do dono (master), ativa e com as duas etapas.';
comment on function acesso.eh_dev() is 'A sessão é do desenvolvedor (dev), ativa e com as duas etapas.';

revoke execute on function acesso.usuario_ativo() from public;
revoke execute on function acesso.eh_master() from public;
revoke execute on function acesso.eh_dev() from public;
grant execute on function acesso.usuario_ativo() to authenticated;
grant execute on function acesso.eh_master() to authenticated;
grant execute on function acesso.eh_dev() to authenticated;

-- O núcleo é referência (nome de exibição, setor, cargo, unidade): liberado a todo usuário ativo.
create policy leitura_usuario_ativo on nucleo.unidade for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.empresa_emissora for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.setor for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.cargo for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.pessoa_ref for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.posto_ref for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.cobertura_ref for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.escala_ref for select to authenticated using (acesso.usuario_ativo());
create policy leitura_usuario_ativo on nucleo.feriado_ref for select to authenticated using (acesso.usuario_ativo());

-- A lista de usuários é da administração: dono e desenvolvedor leem todas as linhas (Q50, Q73).
create policy leitura_master_dev on acesso.usuario for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
