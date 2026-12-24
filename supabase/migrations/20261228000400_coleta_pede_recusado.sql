-- Etapa 068 · lote F4-1 · item recusado é pedido de novo, numa leitura completa periódica. A porta que atende o
-- `desde` só com o que mudou também recebe uma leitura completa a cada meia validade da leitura: sem ela, o
-- número parado venceria e o alerta deixaria de ser avaliado.
-- Verificação: 20261228000400_coleta_pede_recusado.verify.sql · Reversão: supabase/rollback/20261228000400_coleta_pede_recusado.down.sql

select set_config('p360.motivo', 'carga inicial: releitura completa por item recusado', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('ingestao.releitura_completa_min', '60'::jsonb, 'min', 'Intervalo mínimo entre leituras completas pedidas por causa de item recusado.', 'correção do motor (dez/2026)', 'proposta_inicial', true)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

alter table ingestao.execucao_coleta add column desde timestamptz;
comment on column ingestao.execucao_coleta.desde is 'O `desde` enviado à porta. Nulo = leitura completa.';

create or replace function ingestao.coletar(p_fonte text) returns bigint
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
  v_completa timestamptz;
  v_releitura integer := config.valor_numerico('ingestao.releitura_completa_min')::integer;
  v_renovar integer := config.valor_numerico('motor.idade_maxima_leitura_min')::integer / 2;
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

  -- Item recusado ficou para trás do `desde`: pede o retrato completo de novo, no máximo uma vez por intervalo,
  -- enquanto houver recusa que possa ser resolvida (chave sem casar, relógio, cadastro).
  if v_desde is not null then
    select coalesce(max(e.disparada_em), '-infinity') into v_completa
    from ingestao.execucao_coleta e where e.fonte = p_fonte and e.resultado = 'ok' and e.desde is null;
    if v_completa < clock_timestamp() - make_interval(mins => v_renovar)
       or (v_completa < clock_timestamp() - make_interval(mins => v_releitura) and exists (
         select 1 from ingestao.rejeitado r
         where r.fonte = p_fonte and r.execucao_id is not null and r.recebido_em >= v_completa and r.motivo <> 'mais_velho_que_aplicado'
       )) then
      v_desde := null;
    end if;
  end if;

  v_pedido := net.http_get(
    url := v_fonte.url_porta,
    params := case when v_desde is null then '{}'::jsonb
                   else jsonb_build_object('desde', to_char(v_desde at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')) end,
    -- Cabeçalhos públicos cadastrados + a chave do Vault no cabeçalho escolhido (ela nunca é gravada).
    headers := v_fonte.cabecalhos_publicos
               || jsonb_build_object(v_fonte.cabecalho_da_chave, v_fonte.prefixo_da_chave || v_chave, 'Accept', 'application/json'),
    timeout_milliseconds := v_fonte.tempo_limite_ms
  );

  insert into ingestao.execucao_coleta (fonte, pedido_net_id, resultado, desde)
  values (p_fonte, v_pedido, 'pendente', v_desde)
  returning id into v_id;
  return v_id;
end;
$$;
