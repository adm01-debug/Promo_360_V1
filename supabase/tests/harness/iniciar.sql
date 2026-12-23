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

-- Lista das migrations já aplicadas neste banco descartável (o papel que, no Supabase, a tabela de
-- migrations do projeto cumpre). Deixa `npm run db:aplicar` aplicar só o que falta.
create schema if not exists harness;
create table if not exists harness.migration_aplicada (
  nome text primary key,
  md5 text not null,
  aplicada_em timestamptz not null default now()
);
grant usage on schema harness to postgres;
grant select, insert, delete on harness.migration_aplicada to postgres;
