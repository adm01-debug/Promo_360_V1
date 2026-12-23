-- Exemplo de migration REPROVADA, usado só pelo teste do conferidor (nunca é aplicada).
-- Faltam: enable row level security, grant e create policy.
create schema if not exists exemplo;

create table exemplo.sem_protecao (
  id bigint generated always as identity primary key,
  nome text not null
);
