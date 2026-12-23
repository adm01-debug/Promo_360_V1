-- Preparo do banco descartável, rodado uma vez por scripts/db/subir.sh, como o superusuário da imagem.
-- Só existe no harness: completa o que, no Supabase, o serviço de autenticação cria sozinho.
create extension if not exists pgtap with schema extensions;

-- A imagem traz auth.uid() (lê `request.jwt.claim.sub`), mas não auth.jwt(). O equivalente nasce
-- aqui, com o mesmo corpo do oficial; migration nenhuma cria objeto no esquema auth.
do $$
begin
  if to_regprocedure('auth.jwt()') is null then
    create function auth.jwt() returns jsonb language sql stable as $f$
      select coalesce(
        nullif(current_setting('request.jwt.claim', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')
      )::jsonb
    $f$;
    grant execute on function auth.jwt() to public;
  end if;
end
$$;
