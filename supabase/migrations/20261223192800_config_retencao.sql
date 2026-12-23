-- Etapa 060 · lote F2-3 · os 500 MB do plano gratuito viram regra escrita antes de entrar o
-- primeiro dado (Q69): quanto tempo cada objeto que cresce é guardado e quando é compactado.
-- NADA é apagado aqui. As rotinas retencao-series, limpeza-ingestao e monitor-tamanho leem esta
-- tabela nas fases delas (F3 e F4). Conta por objeto: docs/banco/ORCAMENTO-DE-ESPACO.md.
-- Verificação: 20261223192800_config_retencao.verify.sql · Reversão: supabase/rollback/20261223192800_config_retencao.down.sql

create table config.politica_retencao (
  -- esquema.tabela do objeto que cresce (alguns só nascem na F3 e na F4).
  objeto text primary key check (objeto ~ '^[a-z_]+\.[a-z_]+$'),
  manter_dias integer not null check (manter_dias > 0),
  compactar_apos_dias integer check (compactar_apos_dias > 0),
  granularidade_compactada text check (granularidade_compactada in ('semana', 'mes')),
  fonte text not null check (btrim(fonte) <> ''),
  estado text not null default 'proposta_inicial' check (estado in ('vigente', 'proposta_inicial', 'a_confirmar')),
  atualizado_em timestamptz not null default now(),
  constraint retencao_compactacao_coerente check (
    (compactar_apos_dias is null) = (granularidade_compactada is null)
    and (compactar_apos_dias is null or compactar_apos_dias < manter_dias)
  )
);
comment on table config.politica_retencao is 'Quanto tempo cada objeto que cresce é guardado e quando é compactado (plano gratuito: 500 MB).';

alter table config.politica_retencao enable row level security;

grant select on table config.politica_retencao to authenticated;
grant select on table config.politica_retencao to service_role;

create policy duas_etapas on config.politica_retencao as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on config.politica_retencao for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create trigger carimbar_atualizacao before update on config.politica_retencao
  for each row execute function config.carimbar_atualizacao();
create trigger registrar_alteracao after insert or update or delete on config.politica_retencao
  for each row execute function config.registrar_alteracao('objeto');

select set_config('p360.motivo', 'carga inicial: política de retenção (etapa 060)', false);

insert into config.politica_retencao (objeto, manter_dias, compactar_apos_dias, granularidade_compactada, fonte, estado) values
  -- Auditoria só de inclusão, guardada 5 anos (manual).
  ('acesso.registro_acesso', 1825, null, null, 'manual (auditoria só de inclusão, 5 anos)', 'vigente'),
  ('config.historico_alteracao', 1825, null, null, 'manual (auditoria só de inclusão, 5 anos)', 'vigente'),
  -- Os demais prazos são proposta inicial, ajustável na administração.
  ('medida.serie_diaria', 730, 90, 'semana', 'proposta inicial', 'proposta_inicial'),
  ('ingestao.execucao_coleta', 14, null, null, 'proposta inicial', 'proposta_inicial'),
  ('ingestao.evento_recebido', 90, null, null, 'proposta inicial', 'proposta_inicial'),
  ('ingestao.rejeitado', 30, null, null, 'proposta inicial', 'proposta_inicial'),
  ('alerta.entrega', 365, null, null, 'proposta inicial', 'proposta_inicial')
on conflict (objeto) do nothing;

insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('banco.teto_mb', '500'::jsonb, 'MB', 'Teto do banco no plano gratuito do Supabase.', 'Q69', 'vigente', false),
  ('banco.aviso_amarelo_pct', '70'::jsonb, '%', 'Uso do banco a partir do qual o painel Sistemas fica amarelo.', 'proposta inicial', 'proposta_inicial', false),
  ('banco.aviso_vermelho_pct', '85'::jsonb, '%', 'Uso do banco a partir do qual o painel Sistemas fica vermelho.', 'proposta inicial', 'proposta_inicial', false)
on conflict (chave) do nothing;

select set_config('p360.motivo', '', false);

-- Uso do banco: o total e uma linha por esquema da espinha. Só o dono e o desenvolvedor (o motor,
-- F4, lê por conta própria).
create function config.uso_do_banco() returns table (esquema text, bytes bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  return query
    select 'total'::text, pg_catalog.pg_database_size(pg_catalog.current_database())
    union all
    select n.nspname::text,
           coalesce(sum(pg_catalog.pg_total_relation_size(c.oid)) filter (where c.relkind in ('r', 'p', 'm')), 0)::bigint
    from pg_catalog.pg_namespace n
    left join pg_catalog.pg_class c on c.relnamespace = n.oid
    where n.nspname in ('nucleo', 'acesso', 'config', 'ingestao', 'medida', 'alerta', 'previsao', 'cruzamento', 'api')
    group by n.nspname
    order by 1;
end;
$$;
comment on function config.uso_do_banco() is 'Bytes usados: total do banco e por esquema da espinha. Só o dono e o desenvolvedor.';

revoke execute on function config.uso_do_banco() from public;
grant execute on function config.uso_do_banco() to authenticated;
