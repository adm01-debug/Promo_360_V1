-- Etapa 053 · lote F2-3 · as chaves jurídicas: os blocos de colaboradores nascem desligados e só
-- ligam com o parecer (advogado) e o termo de ciência registrados (RN-36).
-- São as OITO chaves da espinha, seção 6 (a etapa 053 cita cinco; vale a espinha).
-- Só o dono liga e desliga; o desenvolvedor apenas vê o estado (Q74).
-- Verificação: 20261223192200_config_chave.verify.sql · Reversão: supabase/rollback/20261223192200_config_chave.down.sql

create table config.chave (
  codigo text primary key check (codigo ~ '^[a-z0-9_]+$'),
  descricao text not null,
  ligada boolean not null default false,
  -- Onde o documento está guardado; nenhum arquivo é anexado aqui.
  parecer_referencia text,
  parecer_data date,
  parecer_autor text,
  termo_ciencia_referencia text,
  termo_ciencia_data date,
  ligada_por uuid references acesso.usuario (id),
  ligada_em timestamptz,
  atualizado_em timestamptz not null default now(),
  constraint chave_ligada_exige_parecer_e_termo check (
    not ligada or (
      btrim(coalesce(parecer_referencia, '')) <> '' and parecer_data is not null
      and btrim(coalesce(parecer_autor, '')) <> ''
      and btrim(coalesce(termo_ciencia_referencia, '')) <> '' and termo_ciencia_data is not null
    )
  )
);
comment on table config.chave is 'Chaves jurídicas (liga/desliga). Ligar exige parecer e termo de ciência registrados (RN-36).';

alter table config.chave enable row level security;

grant select on table config.chave to authenticated;
grant select on table config.chave to service_role;

create policy duas_etapas on config.chave as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on config.chave for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create trigger carimbar_atualizacao before update on config.chave
  for each row execute function config.carimbar_atualizacao();
create trigger registrar_alteracao after insert or update or delete on config.chave
  for each row execute function config.registrar_alteracao('codigo');

insert into config.chave (codigo, descricao) values
  ('pessoa_onde_esteve', 'Detalhe "onde esteve" por pessoa (Visão): em que zona a pessoa ficou enquanto estava fora do posto.'),
  ('reconhecimento_facial', 'Identificação de pessoa por reconhecimento facial nas câmeras (Visão).'),
  ('tempo_fora_por_pessoa', 'Tempo fora do posto mostrado por pessoa, e não só por setor.'),
  ('sentinela_tela_e_teclas', 'Leitura de tela e de teclas do Sentinela.'),
  ('resumo_ia_ligacoes', 'Resumo por IA do conteúdo das ligações.'),
  ('linha_do_dia_individual', 'Linha do dia individual: os trechos do dia de uma pessoa, cruzando Visão, Sentinela e tarefas.'),
  ('comparacao_entre_pessoas', 'Comparação entre pessoas: posição no grupo, lista ordenada e lado a lado.'),
  ('sentinela_por_pessoa', 'Indicadores do Sentinela abertos por pessoa.')
on conflict (codigo) do nothing;

-- Código desconhecido devolve falso: na dúvida, fechado. Toda view de `api` que mostra um desses
-- blocos chama esta função (docs/banco/CONVENCOES.md).
create function config.chave_ligada(p_codigo text) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.ligada from config.chave c where c.codigo = p_codigo), false);
$$;
comment on function config.chave_ligada(text) is 'A chave jurídica está ligada? Código desconhecido devolve falso.';

revoke execute on function config.chave_ligada(text) from public;
grant execute on function config.chave_ligada(text) to authenticated, service_role;
