-- Etapa 074 · lote F3-2 · consumidor dos avisos recebidos, para que não fiquem guardados para sempre.
-- Verificação: 20261228000500_consumidor_de_avisos.verify.sql · Reversão: supabase/rollback/20261228000500_consumidor_de_avisos.down.sql

-- Consumidor de ingestao.evento_recebido. O contrato (docs/integracao/destino-de-eventos.md) lista os tipos, mas
-- não define os campos de `dados` nem o efeito de nenhum: o aviso só prova que a fonte está viva e em movimento
-- (já contado por saude e uso). Por isso o aviso é baixado como `ignorado` e a limpeza passa a alcançá-lo.
-- Calendário e acesso pedem uma ação que o dono ainda não decidiu: ficam pendentes e aparecem na lista de
-- atenção. Feriado e revogação de acesso nunca são baixados sozinhos (o feriado vai alimentar o calendário; a
-- revogação esquecida deixaria acesso de pé); o provisionamento é baixado no prazo de guarda da linha.
create function ingestao.processar_eventos() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_corte timestamptz := clock_timestamp() - make_interval(days => ingestao.prazo_de_retencao('ingestao.evento_recebido'));
begin
  perform ingestao.exigir_rotina();
  update ingestao.evento_recebido e set processado_em = clock_timestamp(), resultado = 'ignorado'
  where e.processado_em is null
    and ((e.tipo not like 'calendario.feriado.%' and e.tipo not like 'acesso.%')
      or (e.tipo like 'acesso.%' and e.tipo <> 'acesso.revogar' and e.recebido_em < v_corte));
  get diagnostics v_n = row_count;

  insert into alerta.pendencia as p (causa, titulo, painel, gravidade, desde)
  select 'avisos:sem_tratamento', 'Aviso de calendário ou de acesso recebido sem tratamento definido', 13, 'resumo', min(e.recebido_em)
  from ingestao.evento_recebido e where e.processado_em is null having count(*) > 0
  on conflict (causa) do update set resolvida_em = null,
    desde = case when p.resolvida_em is not null then excluded.desde else p.desde end;
  update alerta.pendencia p set resolvida_em = clock_timestamp()
  where p.causa = 'avisos:sem_tratamento' and p.resolvida_em is null
    and not exists (select 1 from ingestao.evento_recebido e where e.processado_em is null);
  return v_n;
end;
$$;
comment on function ingestao.processar_eventos() is
  'Rotina processar-avisos-recebidos: baixa como ignorado o aviso sem efeito definido; o de calendário ou acesso fica pendente, à vista na lista de atenção; feriado e revogação nunca são baixados sozinhos.';
revoke execute on function ingestao.processar_eventos() from public;
grant execute on function ingestao.processar_eventos() to service_role;

-- O feriado traz `nome`, que era recusado como dado pessoal: nenhum feriado entrava.
create or replace function ingestao.registrar_evento(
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
  v_conferir jsonb := p_corpo;
begin
  perform ingestao.exigir_rotina();
  if p_evento_id is null or p_tipo is null or p_versao is null or p_ocorrido_em is null then
    raise exception 'envelope incompleto: evento_id, tipo, versao e ocorrido_em são obrigatórios' using errcode = '22023';
  end if;
  select f.tipos_aceitos into v_tipos from ingestao.fonte f where f.codigo = p_fonte;
  if not found then
    raise exception 'fonte desconhecida' using errcode = '22023';
  end if;

  -- Única exceção à regra do dado pessoal: o `nome` do feriado (nome da data, não de pessoa). Só nestes três
  -- tipos, só em dados.nome e só se for texto; o resto do corpo continua conferido.
  if p_tipo in ('calendario.feriado.criado', 'calendario.feriado.alterado', 'calendario.feriado.removido')
     and jsonb_typeof(p_corpo #> '{dados,nome}') = 'string' then
    v_conferir := p_corpo #- '{dados,nome}';
  end if;

  if p_tipo like 'contato.%' or p_tipo like 'fornecedor.chave_pix.%' or not (p_tipo = any (coalesce(v_tipos, '{}'))) then
    v_motivo := 'tipo_nao_aceito';
    v_campo := case when p_tipo ~ '^[a-z0-9_.]{1,60}$' then p_tipo end;
  elsif ingestao.campo_proibido(v_conferir) is not null then
    v_motivo := 'dado_proibido';
    v_campo := case when lower(ingestao.campo_proibido(v_conferir)) ~ '^[a-z0-9_.]{1,60}$' then lower(ingestao.campo_proibido(v_conferir)) end;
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

select cron.schedule('processar-avisos-recebidos', '*/5 * * * *', 'select ingestao.processar_eventos();');
