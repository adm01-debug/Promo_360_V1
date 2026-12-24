-- Desfaz 20261228000500_consumidor_de_avisos.sql.
select cron.unschedule('processar-avisos-recebidos');
drop function ingestao.processar_eventos();
delete from alerta.pendencia where causa = 'avisos:sem_tratamento';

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
