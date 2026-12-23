-- Etapa 068 · lote F3-1 · dispara a leitura da porta indicadores-360 de uma fonte direto do Postgres,
-- com pg_net (não gasta chamada de edge function; Q69). Só GET (Q4). A chave vem do Vault na hora e
-- nunca é gravada em ingestao.execucao_coleta.
-- pg_net 0.20: net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) returns bigint.
-- Verificação: 20261223200400_ingestao_coletar.verify.sql · Reversão: supabase/rollback/20261223200400_ingestao_coletar.down.sql

create function ingestao.coletar(p_fonte text) returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fonte ingestao.fonte;
  v_chave text;
  v_desde timestamptz;
  v_pedido bigint;
  v_id bigint;
begin
  perform ingestao.exigir_rotina();

  select f.* into v_fonte from ingestao.fonte f where f.codigo = p_fonte;
  if not found or not v_fonte.ativa or v_fonte.url_porta is null or v_fonte.tipo = 'interna' then
    return null;
  end if;
  -- Não empilha: coleta ainda pendente, mais nova que o tempo limite, segura a próxima.
  if exists (
    select 1 from ingestao.execucao_coleta e
    where e.fonte = p_fonte and e.resultado = 'pendente'
      and e.disparada_em > clock_timestamp() - make_interval(secs => v_fonte.tempo_limite_ms / 1000.0)
  ) then
    return null;
  end if;

  v_chave := ingestao.chave_da_fonte(p_fonte);
  if v_chave is null then
    -- Sem chave não há chamada: a coleta fica registrada como erro, nunca como "ok".
    insert into ingestao.execucao_coleta (fonte, respondida_em, resultado, erro)
    values (p_fonte, clock_timestamp(), 'erro_http', 'chave de leitura ausente no Vault (' || v_fonte.nome_segredo_vault || ')')
    returning id into v_id;
    return v_id;
  end if;

  select max(e.gerado_em) into v_desde from ingestao.execucao_coleta e where e.fonte = p_fonte and e.resultado = 'ok';

  v_pedido := net.http_get(
    url := v_fonte.url_porta,
    params := case when v_desde is null then '{}'::jsonb
                   else jsonb_build_object('desde', to_char(v_desde at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')) end,
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_chave, 'Accept', 'application/json'),
    timeout_milliseconds := v_fonte.tempo_limite_ms
  );

  insert into ingestao.execucao_coleta (fonte, pedido_net_id, resultado)
  values (p_fonte, v_pedido, 'pendente')
  returning id into v_id;
  return v_id;
end;
$$;
comment on function ingestao.coletar(text) is
  'Dispara um GET do pg_net à porta indicadores-360 da fonte e registra a coleta como pendente. Fonte inativa, sem endereço ou com coleta pendente: não faz nada.';

revoke execute on function ingestao.coletar(text) from public;
