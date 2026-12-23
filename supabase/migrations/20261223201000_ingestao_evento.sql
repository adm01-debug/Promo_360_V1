-- Etapa 074 · lote F3-2 · cada aviso crítico empurrado por um sistema dono é guardado uma única vez,
-- pelo identificador do evento (o kit repete entregas de 1 a 32 minutos). Só entra o tipo que está na
-- lista explícita da fonte (ingestao.fonte.tipos_aceitos, sem curinga); os tipos contato.* e
-- fornecedor.chave_pix.* nunca são guardados; corpo com campo de dado pessoal é recusado.
-- A edge function receber-aviso chama api.registrar_evento com a chave de serviço; ninguém mais executa.
-- Verificação: 20261223201000_ingestao_evento.verify.sql · Reversão: supabase/rollback/20261223201000_ingestao_evento.down.sql

create table ingestao.evento_recebido (
  -- Identificador do evento no envelope do kit: é a deduplicação.
  evento_id uuid primary key,
  fonte text not null references ingestao.fonte (codigo),
  tipo text not null check (tipo ~ '^[a-z0-9_]+(\.[a-z0-9_]+)+$' and char_length(tipo) <= 60),
  versao text not null check (char_length(versao) <= 20),
  ocorrido_em timestamptz not null,
  correlacao_id text check (char_length(correlacao_id) <= 100),
  recebido_em timestamptz not null default clock_timestamp(),
  processado_em timestamptz,
  resultado text not null default 'recebido' check (resultado in ('recebido', 'processado', 'ignorado', 'erro')),
  -- Só ids e dados do envelope, sem dado pessoal; apagado pela limpeza (etapa 083) depois de processado.
  corpo jsonb,
  -- Quantas vezes o mesmo evento voltou a chegar.
  repeticoes integer not null default 0 check (repeticoes >= 0)
);
comment on table ingestao.evento_recebido is 'Aviso crítico recebido de um sistema dono, uma linha por evento_id. Tipos fora da lista da fonte não entram aqui.';

create index evento_recebido_pendente on ingestao.evento_recebido (recebido_em) where processado_em is null;
create index evento_recebido_fonte_recebido on ingestao.evento_recebido (fonte, recebido_em desc);

alter table ingestao.evento_recebido enable row level security;

grant select on table ingestao.evento_recebido to authenticated;
grant select on table ingestao.evento_recebido to service_role;

create policy duas_etapas on ingestao.evento_recebido as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.evento_recebido for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- Nome do primeiro campo de dado pessoal encontrado em qualquer nível do corpo, ou nulo.
create function ingestao.campo_proibido(p_corpo jsonb) returns text
language sql
immutable
set search_path = ''
as $$
  select k #>> '{}'
  from jsonb_path_query(coalesce(p_corpo, '{}'::jsonb), '$.** ? (@.type() == "object").keyvalue().key') k
  where lower(k #>> '{}') ~ '(^|_)(cpf|rg|nome|email|e_mail|telefone|celular|whatsapp|endereco|cep|nascimento|chave_pix|pix|senha|token|salario)($|_)|^(agente|recebido_por|responsavel_nome)$'
  limit 1;
$$;
comment on function ingestao.campo_proibido(jsonb) is
  'Primeiro campo com nome de dado pessoal (cpf, nome, e-mail, telefone, endereço, chave pix, agente, recebido_por…) em qualquer nível do corpo de um aviso; nulo se não houver.';
revoke execute on function ingestao.campo_proibido(jsonb) from public;

-- Devolve novo, repetido, tipo_nao_aceito ou dado_proibido.
create function ingestao.registrar_evento(
  p_evento_id uuid, p_fonte text, p_tipo text, p_versao text, p_ocorrido_em timestamptz, p_correlacao_id text, p_corpo jsonb
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tipos text[];
  v_motivo text;
  v_campo text;
  v_novo boolean;
begin
  perform ingestao.exigir_rotina();
  if p_evento_id is null or p_tipo is null or p_versao is null or p_ocorrido_em is null then
    raise exception 'envelope incompleto: evento_id, tipo, versao e ocorrido_em são obrigatórios' using errcode = '22023';
  end if;
  select f.tipos_aceitos into v_tipos from ingestao.fonte f where f.codigo = p_fonte;
  if not found then
    raise exception 'fonte desconhecida' using errcode = '22023';
  end if;

  if p_tipo like 'contato.%' or p_tipo like 'fornecedor.chave_pix.%' or not (p_tipo = any (coalesce(v_tipos, '{}'))) then
    v_motivo := 'tipo_nao_aceito';
    v_campo := case when p_tipo ~ '^[a-z0-9_.]{1,60}$' then p_tipo end;
  elsif ingestao.campo_proibido(p_corpo) is not null then
    v_motivo := 'dado_proibido';
    v_campo := case when lower(ingestao.campo_proibido(p_corpo)) ~ '^[a-z0-9_.]{1,60}$' then lower(ingestao.campo_proibido(p_corpo)) end;
  end if;

  if v_motivo is not null then
    -- Recusado: fica o motivo e o nome do tipo ou do campo, nunca o corpo. Uma linha por evento.
    insert into ingestao.rejeitado (fonte, evento_id, motivo, campo)
    select p_fonte, p_evento_id, v_motivo, v_campo
    where not exists (select 1 from ingestao.rejeitado r where r.evento_id = p_evento_id);
    return v_motivo;
  end if;

  insert into ingestao.evento_recebido (evento_id, fonte, tipo, versao, ocorrido_em, correlacao_id, corpo)
  values (p_evento_id, p_fonte, p_tipo, p_versao, p_ocorrido_em, left(p_correlacao_id, 100), p_corpo)
  on conflict (evento_id) do nothing
  returning true into v_novo;
  if v_novo then
    return 'novo';
  end if;

  update ingestao.evento_recebido e set repeticoes = e.repeticoes + 1 where e.evento_id = p_evento_id;
  return 'repetido';
end;
$$;
comment on function ingestao.registrar_evento(uuid, text, text, text, timestamptz, text, jsonb) is
  'Guarda um aviso uma única vez por evento_id. Devolve novo, repetido, tipo_nao_aceito ou dado_proibido.';
revoke execute on function ingestao.registrar_evento(uuid, text, text, text, timestamptz, text, jsonb) from public;

create index rejeitado_evento on ingestao.rejeitado (evento_id) where evento_id is not null;

-- Porta da edge function receber-aviso (o esquema ingestao não é exposto). p_dialeto diz como o aviso
-- foi assinado: 'kit' (com carimbo de hora) ou 'corpo' (sem carimbo, sem proteção contra reenvio).
-- O dialeto 'corpo' só passa para fonte em modo de transição dentro do prazo (Q77; etapa 076).
create function api.registrar_evento(
  p_evento_id uuid, p_fonte text, p_tipo text, p_versao text, p_ocorrido_em timestamptz,
  p_correlacao_id text default null, p_corpo jsonb default null, p_dialeto text default 'kit'
) returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'service_role' then
    raise exception 'só a edge function receber-aviso' using errcode = '42501';
  end if;
  if p_dialeto is distinct from 'kit' and not exists (
    select 1 from ingestao.fonte f
    where f.codigo = p_fonte and f.modo_assinatura = 'transicao'
      and (f.transicao_ate is null or f.transicao_ate >= ingestao.dia_sp(now()))
  ) then
    return 'assinatura_recusada';
  end if;
  return ingestao.registrar_evento(p_evento_id, p_fonte, p_tipo, p_versao, p_ocorrido_em, p_correlacao_id, p_corpo);
end;
$$;
comment on function api.registrar_evento(uuid, text, text, text, timestamptz, text, jsonb, text) is
  'Porta da edge function receber-aviso: registra um aviso assinado. Só a chave de serviço executa. Devolve novo, repetido, tipo_nao_aceito, dado_proibido ou assinatura_recusada.';
revoke execute on function api.registrar_evento(uuid, text, text, text, timestamptz, text, jsonb, text) from public;
grant execute on function api.registrar_evento(uuid, text, text, text, timestamptz, text, jsonb, text) to service_role;
