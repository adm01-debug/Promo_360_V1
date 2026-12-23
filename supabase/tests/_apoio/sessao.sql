-- Apoio do harness de testes. Existe SÓ no banco descartável: scripts/db/testar.sh carrega este
-- arquivo antes dos testes. Nunca entra em migration e nunca vai à produção.
-- Cria o esquema `teste`, com o que os testes usam para simular uma sessão da API.
-- (auth.jwt() e pgTAP vêm de supabase/tests/harness/iniciar.sql, rodado ao subir o banco.)
set client_min_messages = warning;
drop schema if exists teste cascade;
create schema teste;
grant usage on schema teste to anon, authenticated, service_role;

-- Cria uma conta de entrada fictícia (só o que o esquema auth exige) e devolve o id.
-- O nome vira um e-mail obviamente falso, no domínio reservado `.invalid`.
create function teste.criar_usuario(p_nome text) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, instance_id, aud, role, email, created_at, updated_at)
  values (
    v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    p_nome || '@personagem.invalid', now(), now()
  );
  return v_id;
end;
$$;

-- Passa a agir como a API agiria para essa conta: papel `authenticated` e o conteúdo do token
-- (`sub` e `aal`). Sem id, age como quem não entrou (papel `anon`, sem token).
-- Vale até o fim da transação (ou até teste.sair()).
create function teste.entrar_como(p_usuario uuid, p_aal text) returns void
language plpgsql
set search_path = ''
as $$
begin
  if p_usuario is null then
    perform set_config('request.jwt.claims', '', true);
    perform set_config('request.jwt.claim.sub', '', true);
    perform set_config('role', 'anon', true);
    return;
  end if;
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', p_usuario, 'role', 'authenticated', 'aal', p_aal)::text,
    true
  );
  perform set_config('request.jwt.claim.sub', p_usuario::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

-- Age como o serviço interno (ingestão): papel `service_role`, sem usuário.
create function teste.entrar_como_servico() returns void
language plpgsql
set search_path = ''
as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('role', 'service_role', true);
end;
$$;

-- Volta ao papel que roda os testes (o mesmo das migrations).
create function teste.sair() returns void
language plpgsql
set search_path = ''
as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('role', 'none', true);
end;
$$;

grant execute on all functions in schema teste to anon, authenticated, service_role;
