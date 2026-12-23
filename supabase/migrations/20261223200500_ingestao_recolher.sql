-- Etapa 069 · lote F3-1 · fecha cada coleta pendente com o que o pg_net devolveu: resposta, erro ou
-- tempo esgotado. Erro nunca vira "ok" nem zero. A resposta 200 fica à espera da validação (etapa 070).
-- pg_net 0.20: net._http_response(id, status_code, content_type, headers, content, timed_out, error_msg, created).
-- Verificação: 20261223200500_ingestao_recolher.verify.sql · Reversão: supabase/rollback/20261223200500_ingestao_recolher.down.sql

create function ingestao.recolher_respostas() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_coleta record;
  v_resposta record;
  v_fechadas integer := 0;
  v_agora timestamptz;
begin
  perform ingestao.exigir_rotina();

  for v_coleta in
    select e.id, e.fonte, e.pedido_net_id, e.disparada_em, f.tempo_limite_ms
    from ingestao.execucao_coleta e
    join ingestao.fonte f on f.codigo = e.fonte
    where e.resultado = 'pendente' and e.respondida_em is null
    order by e.id
    for update of e skip locked
  loop
    v_agora := clock_timestamp();
    select r.status_code, r.timed_out, r.error_msg into v_resposta
    from net._http_response r where r.id = v_coleta.pedido_net_id;

    if not found then
      -- Sem linha de resposta depois de 2 × o tempo limite: o pedido se perdeu.
      if v_agora > v_coleta.disparada_em + make_interval(secs => 2 * v_coleta.tempo_limite_ms / 1000.0) then
        update ingestao.execucao_coleta e
        set resultado = 'sem_resposta', respondida_em = v_agora,
            duracao_ms = (extract(epoch from v_agora - v_coleta.disparada_em) * 1000)::integer,
            erro = 'sem resposta do pg_net em 2 × o tempo limite'
        where e.id = v_coleta.id;
        v_fechadas := v_fechadas + 1;
      end if;
      continue;
    end if;

    if v_resposta.status_code = 200 then
      -- Segue pendente, já respondida: ingestao.processar_carga decide entre ok e contrato_invalido.
      update ingestao.execucao_coleta e
      set respondida_em = v_agora, status_http = 200,
          duracao_ms = (extract(epoch from v_agora - v_coleta.disparada_em) * 1000)::integer
      where e.id = v_coleta.id;
      continue;
    end if;

    update ingestao.execucao_coleta e
    set respondida_em = v_agora,
        status_http = v_resposta.status_code,
        duracao_ms = (extract(epoch from v_agora - v_coleta.disparada_em) * 1000)::integer,
        resultado = case
                      when coalesce(v_resposta.timed_out, false) then 'tempo_esgotado'
                      when v_resposta.status_code is null then 'sem_resposta'
                      else 'erro_http'
                    end,
        -- Erro curto: nunca o corpo da resposta.
        erro = case
                 when coalesce(v_resposta.timed_out, false) then 'tempo limite de ' || v_coleta.tempo_limite_ms || ' ms esgotado'
                 when v_resposta.status_code is null then left(coalesce(v_resposta.error_msg, 'sem resposta'), 200)
                 else 'HTTP ' || v_resposta.status_code
               end
    where e.id = v_coleta.id;
    v_fechadas := v_fechadas + 1;

    -- 401 ou 403: marca a fonte para o alerta "Credencial" do painel Sistemas. Não tenta outra chave.
    if v_resposta.status_code in (401, 403) then
      update ingestao.fonte f set credencial_recusada_em = v_agora where f.codigo = v_coleta.fonte;
    end if;
    delete from net._http_response r where r.id = v_coleta.pedido_net_id;
  end loop;

  return v_fechadas;
end;
$$;
comment on function ingestao.recolher_respostas() is
  'Fecha as coletas pendentes com a resposta do pg_net: erro_http, tempo_esgotado ou sem_resposta. A resposta 200 fica marcada como respondida, à espera de ingestao.processar_carga.';

revoke execute on function ingestao.recolher_respostas() from public;
