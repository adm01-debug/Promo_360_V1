-- Etapa 067 · lote F3-1 · registro de cada coleta (ingestao.execucao_coleta), de cada item recusado
-- com o motivo (ingestao.rejeitado) e a fila de itens aceitos à espera do motor de medidas
-- (ingestao.item_aceito). Tabelas enxutas (plano gratuito: 500 MB): nenhuma guarda a carga inteira.
-- Verificação: 20261223200300_ingestao_registros.verify.sql · Reversão: supabase/rollback/20261223200300_ingestao_registros.down.sql

create table ingestao.execucao_coleta (
  id bigint generated always as identity primary key,
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  disparada_em timestamptz not null default clock_timestamp(),
  pedido_net_id bigint,
  respondida_em timestamptz,
  status_http integer,
  duracao_ms integer,
  resultado text not null default 'pendente'
    check (resultado in ('pendente', 'ok', 'erro_http', 'tempo_esgotado', 'contrato_invalido', 'sem_resposta')),
  contrato_versao text,
  gerado_em timestamptz,
  sinal_de_vida timestamptz,
  itens_aceitos integer,
  itens_rejeitados integer,
  -- Erro curto, sem corpo de resposta e sem chave.
  erro text check (char_length(erro) <= 200)
);
comment on table ingestao.execucao_coleta is 'Uma linha por chamada à porta indicadores-360 de uma fonte: quando, desfecho, contagens. Nunca guarda o corpo nem a chave.';

create index execucao_coleta_fonte_disparada on ingestao.execucao_coleta (fonte, disparada_em desc);
create index execucao_coleta_pendente on ingestao.execucao_coleta (id) where resultado = 'pendente';

alter table ingestao.execucao_coleta enable row level security;

grant select on table ingestao.execucao_coleta to authenticated;
grant select on table ingestao.execucao_coleta to service_role;

create policy duas_etapas on ingestao.execucao_coleta as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.execucao_coleta for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create table ingestao.rejeitado (
  id bigint generated always as identity primary key,
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  -- De onde veio: uma coleta ou um aviso empurrado (nunca os dois).
  execucao_id bigint,
  evento_id uuid,
  -- Posição do item na carga (nulo = a leitura inteira).
  indice integer,
  codigo text check (char_length(codigo) <= 60),
  motivo text not null check (motivo in (
    'esquema_invalido', 'codigo_desconhecido', 'unidade_divergente', 'dado_proibido', 'relogio_no_futuro',
    'chave_nao_casa', 'mais_velho_que_aplicado', 'tipo_nao_aceito')),
  -- Só o nome do campo ou do tipo de chave envolvido; nunca o valor nem a carga.
  campo text check (campo ~ '^[a-z0-9_.]{1,60}$'),
  recebido_em timestamptz not null default clock_timestamp(),
  constraint rejeitado_uma_origem check (num_nonnulls(execucao_id, evento_id) = 1)
);
comment on table ingestao.rejeitado is 'Item ou aviso recusado, com o motivo da lista fechada. Guarda só código e nome de campo, nunca a carga.';

create index rejeitado_fonte_recebido on ingestao.rejeitado (fonte, recebido_em desc);

alter table ingestao.rejeitado enable row level security;

grant select on table ingestao.rejeitado to authenticated;
grant select on table ingestao.rejeitado to service_role;

create policy duas_etapas on ingestao.rejeitado as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.rejeitado for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create table ingestao.item_aceito (
  id bigint generated always as identity primary key,
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  execucao_id bigint,
  codigo text not null references medida.indicador (codigo),
  recorte jsonb not null check (jsonb_typeof(recorte) = 'object'),
  periodo jsonb not null check (jsonb_typeof(periodo) = 'object'),
  -- Nulo = "sem dado" (o motor grava o estado; nunca vira zero).
  valor numeric,
  unidade text not null,
  n_amostra integer check (n_amostra >= 0),
  referencia_abrir text check (referencia_abrir ~ '^https://'),
  gerado_em timestamptz not null,
  recebido_em timestamptz not null default clock_timestamp(),
  -- Preenchido pelo motor de medidas (F4) ao gravar o valor.
  aplicado_em timestamptz
);
comment on table ingestao.item_aceito is 'Fila entre a ingestão e o motor de medidas: item que cumpriu o contrato e ainda não foi aplicado (aplicado_em nulo).';

create index item_aceito_pendente on ingestao.item_aceito (id) where aplicado_em is null;
create index item_aceito_fonte_gerado on ingestao.item_aceito (fonte, gerado_em desc);

alter table ingestao.item_aceito enable row level security;

grant select on table ingestao.item_aceito to authenticated;
grant select on table ingestao.item_aceito to service_role;

create policy duas_etapas on ingestao.item_aceito as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.item_aceito for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
