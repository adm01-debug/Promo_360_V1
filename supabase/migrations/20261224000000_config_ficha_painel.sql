-- Etapa 010 · lote F2-4 · o texto das fichas dos 13 painéis passa a ser servido pelo banco, só a
-- quem entrou com as duas etapas e pode ver aquele painel (docs/decisoes/0006-fichas-fora-do-pacote.md).
-- A tabela guarda a ficha inteira de cada painel; ninguém a lê direto: a única porta é api.painel(n).
-- A carga das 13 fichas vem na migration seguinte, gerada por `npm run fichas:carga`.
-- Verificação: 20261224000000_config_ficha_painel.verify.sql · Reversão: supabase/rollback/20261224000000_config_ficha_painel.down.sql

create table config.ficha_painel (
  painel integer primary key check (painel between 1 and 13),
  conteudo jsonb not null
    check (jsonb_typeof(conteudo) = 'object' and conteudo -> 'n' = to_jsonb(painel)),
  md5_origem text not null check (md5_origem ~ '^[0-9a-f]{32}$'),
  atualizado_em timestamptz not null default now()
);
comment on table config.ficha_painel is
  'Ficha de cada painel (cópia de docs/paineis/fichas/NN.json; a fonte é o repositório). Leitura só por api.painel(n).';
comment on column config.ficha_painel.md5_origem is 'md5 do arquivo NN.json de onde a ficha foi carregada.';

alter table config.ficha_painel enable row level security;

-- Nada para anon nem para authenticated: a tela lê só pela função api.painel(n).
grant select on table config.ficha_painel to service_role;

create policy duas_etapas on config.ficha_painel as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
-- Segunda camada: se um dia alguém der SELECT a authenticated, a linha continua presa à permissão do painel.
create policy leitura_de_quem_ve_o_painel on config.ficha_painel for select to authenticated
  using (acesso.pode_ver_painel(painel));

create trigger carimbar_atualizacao
  before update on config.ficha_painel
  for each row execute function config.carimbar_atualizacao();
create trigger registrar_alteracao
  after insert or update or delete on config.ficha_painel
  for each row execute function config.registrar_alteracao('painel');

-- A porta da tela. A prova de autorização é a primeira instrução: sem as duas etapas, com a conta
-- desativada ou sem o painel liberado, a resposta é 42501, igual para painel que existe e que não existe.
create function api.painel(p_painel integer) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_conteudo jsonb;
begin
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  select f.conteudo into v_conteudo from config.ficha_painel f where f.painel = p_painel;
  if v_conteudo is null then
    raise exception 'a ficha do painel % ainda não foi carregada', p_painel using errcode = 'P0002';
  end if;
  return v_conteudo;
end;
$$;
comment on function api.painel(integer) is
  'Ficha do painel N (pergunta, números de entrada, famílias de indicadores, alertas previstos). Só para sessão ativa, com as duas etapas e com o painel liberado; os demais recebem 42501.';

revoke execute on function api.painel(integer) from public;
grant execute on function api.painel(integer) to authenticated;
