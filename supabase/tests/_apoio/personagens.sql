-- Apoio do harness (só no banco descartável): os personagens da suíte de RLS (etapa 061).
-- Todos fictícios, com nomes que dizem o papel. Nenhum dado de pessoa real.
--   sem_sessao   quem não entrou (papel anon, sem token)
--   aal1         a leitora com permissão, numa sessão sem a segunda etapa
--   leitor_sem   leitora ativa sem nenhum painel liberado
--   leitor_com   leitora ativa com o painel 7 (Gravação) liberado
--   coordenador  Coordenador Comercial: painéis 2 e 3 e o dado sensível `margem`
--   master       o dono
--   dev          o desenvolvedor
--   inativo      leitor com o painel 7, mas com a conta desativada
set client_min_messages = warning;

create function teste.personagem(p_nome text) returns uuid
language sql
immutable
set search_path = ''
as $$
  select case p_nome
    when 'leitor_sem'  then 'aaaaaaaa-0000-4000-8000-000000000001'::uuid
    when 'leitor_com'  then 'aaaaaaaa-0000-4000-8000-000000000002'::uuid
    when 'aal1'        then 'aaaaaaaa-0000-4000-8000-000000000002'::uuid
    when 'coordenador' then 'aaaaaaaa-0000-4000-8000-000000000003'::uuid
    when 'master'      then 'aaaaaaaa-0000-4000-8000-000000000004'::uuid
    when 'dev'         then 'aaaaaaaa-0000-4000-8000-000000000005'::uuid
    when 'inativo'     then 'aaaaaaaa-0000-4000-8000-000000000006'::uuid
  end;
$$;

create function teste.personagens() returns text[]
language sql
immutable
set search_path = ''
as $$
  select array['sem_sessao', 'aal1', 'leitor_sem', 'leitor_com', 'coordenador', 'master', 'dev', 'inativo'];
$$;

-- Cria as contas, as pessoas fictícias e as liberações. Chamar dentro da transação do teste.
create function teste.criar_personagens() returns void
language plpgsql
set search_path = ''
as $$
declare
  v_nome text;
  v_setor uuid := 'bbbbbbbb-0000-4000-8000-000000000001';
begin
  insert into nucleo.setor (id, chave_origem, nome_exibicao, sistema_origem)
  values (v_setor, 'setor-ficticio', 'Setor Fictício', 'teste');

  foreach v_nome in array array['leitor_sem', 'leitor_com', 'coordenador', 'master', 'dev', 'inativo'] loop
    insert into auth.users (id, instance_id, aud, role, email, created_at, updated_at)
    values (teste.personagem(v_nome), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
            v_nome || '@personagem.invalid', now(), now());
  end loop;

  -- Leitores nascem pelo caminho real: pessoa do DP (fictícia) e vínculo pela chave.
  foreach v_nome in array array['leitor_sem', 'leitor_com', 'coordenador', 'inativo'] loop
    insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, setor_id, sistema_origem)
    values ('dp-ficticio-' || v_nome, 'Personagem Fictício ' || v_nome, v_setor, 'teste');
    perform acesso.vincular_usuario(teste.personagem(v_nome), 'dp-ficticio-' || v_nome);
  end loop;

  perform acesso.definir_master_inicial(teste.personagem('master'));
  perform acesso.definir_dev(teste.personagem('dev'));

  update acesso.usuario set eh_coordenador_comercial = true where id = teste.personagem('coordenador');

  insert into acesso.permissao_painel (usuario_id, painel, liberado_por) values
    (teste.personagem('leitor_com'), 7, teste.personagem('master')),
    (teste.personagem('inativo'), 7, teste.personagem('master')),
    (teste.personagem('coordenador'), 2, teste.personagem('master')),
    (teste.personagem('coordenador'), 3, teste.personagem('master'));
  insert into acesso.permissao_dado_sensivel (usuario_id, tipo, liberado_por)
  values (teste.personagem('coordenador'), 'margem', teste.personagem('master'));

  perform acesso.desativar_usuario('dp-ficticio-inativo', 'personagem inativo do teste');
end;
$$;

-- Entra como o personagem: `sem_sessao` vira anon; `aal1` entra sem a segunda etapa; os demais, com ela.
create function teste.entrar(p_personagem text) returns void
language plpgsql
set search_path = ''
as $$
begin
  if p_personagem = 'sem_sessao' then
    perform teste.entrar_como(null, null);
  elsif p_personagem = 'aal1' then
    perform teste.entrar_como(teste.personagem('aal1'), 'aal1');
  elsif teste.personagem(p_personagem) is null then
    raise exception 'personagem desconhecido: %', p_personagem;
  else
    perform teste.entrar_como(teste.personagem(p_personagem), 'aal2');
  end if;
end;
$$;

grant execute on all functions in schema teste to anon, authenticated, service_role;
