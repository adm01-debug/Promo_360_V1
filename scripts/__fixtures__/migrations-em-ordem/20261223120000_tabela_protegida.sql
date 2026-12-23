-- Exemplo de migration APROVADA, usado só pelo teste do conferidor (nunca é aplicada).
create schema if not exists exemplo;

create table exemplo.protegida (
  id bigint generated always as identity primary key,
  nome text not null -- ponto e vírgula em comentário; não corta o comando
);

alter table exemplo.protegida enable row level security;
grant select on table exemplo.protegida to authenticated;
create policy protegida_leitura on exemplo.protegida for select to authenticated using (true);

create function exemplo.contar() returns bigint
language sql
security definer
set search_path = ''
as $$
  select count(*) from exemplo.protegida;
$$;
