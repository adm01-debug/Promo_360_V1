-- Etapa 071 · lote F3-1 · uma rotina `coleta-<fonte>` no pg_cron por fonte ativa, a cada minuto,
-- escalonada pelo deslocamento da fonte (degraus de 5 s) para que não disparem no mesmo segundo.
-- pg_cron 1.6: a agenda em segundos ('N seconds') só conta intervalo, não permite fixar o segundo do
-- minuto; por isso o escalonamento é a espera (pg_sleep) no início da rotina.
-- Cada rotina roda dois comandos: (1) recolhe e valida o que ficou pendente e dispara a coleta;
-- confirma, para o pg_net enviar; (2) espera a resposta e já a valida. Assim o dado fica disponível
-- segundos depois do fato, e não só na rodada seguinte.
-- Nenhuma rotina existe para fonte inativa. Esta migration não liga fonte nenhuma.
-- Verificação: 20261223200700_ingestao_agenda.verify.sql · Reversão: supabase/rollback/20261223200700_ingestao_agenda.down.sql

create function ingestao.rodar_coleta(p_fonte text) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_espera integer;
begin
  perform ingestao.exigir_rotina();
  select f.deslocamento_s into v_espera from ingestao.fonte f where f.codigo = p_fonte and f.ativa;
  if not found then
    return;
  end if;
  perform pg_catalog.pg_sleep(v_espera);
  perform ingestao.recolher_respostas();
  perform ingestao.processar_carga(e.id)
  from ingestao.execucao_coleta e
  where e.resultado = 'pendente' and e.respondida_em is not null
  order by e.id;
  perform ingestao.coletar(p_fonte);
end;
$$;
comment on function ingestao.rodar_coleta(text) is
  'Primeiro comando da rotina coleta-<fonte>: espera o deslocamento, recolhe e valida o que ficou pendente e dispara a coleta da fonte.';
revoke execute on function ingestao.rodar_coleta(text) from public;

create function ingestao.aguardar_coleta(p_fonte text) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_pedido bigint;
  v_fim timestamptz;
  v_resultado text;
begin
  perform ingestao.exigir_rotina();
  select e.id, e.pedido_net_id,
         clock_timestamp() + make_interval(secs => f.tempo_limite_ms / 1000.0 + 0.5)
    into v_id, v_pedido, v_fim
  from ingestao.execucao_coleta e
  join ingestao.fonte f on f.codigo = e.fonte
  where e.fonte = p_fonte and e.resultado = 'pendente' and e.respondida_em is null and e.pedido_net_id is not null
  order by e.id desc
  limit 1;
  if not found then
    return null;
  end if;

  -- Cada consulta do laço enxerga o que o pg_net já confirmou.
  loop
    exit when exists (select 1 from net._http_response r where r.id = v_pedido) or clock_timestamp() > v_fim;
    perform pg_catalog.pg_sleep(0.2);
  end loop;

  perform ingestao.recolher_respostas();
  perform ingestao.processar_carga(e.id)
  from ingestao.execucao_coleta e
  where e.resultado = 'pendente' and e.respondida_em is not null
  order by e.id;

  select e.resultado into v_resultado from ingestao.execucao_coleta e where e.id = v_id;
  return v_resultado;
end;
$$;
comment on function ingestao.aguardar_coleta(text) is
  'Segundo comando da rotina coleta-<fonte>: espera a resposta do pg_net (até o tempo limite da fonte), recolhe e valida. Devolve o desfecho da coleta.';
revoke execute on function ingestao.aguardar_coleta(text) from public;

-- Deixa a agenda igual ao cadastro: cria ou atualiza a rotina de cada fonte ativa com endereço e
-- remove a das demais. Pode rodar quantas vezes for: nunca duplica.
create function ingestao.agendar_coletas() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fonte record;
  v_rotina record;
  v_nome text;
  v_ativas integer := 0;
begin
  perform ingestao.exigir_rotina();

  for v_fonte in
    select f.codigo, f.intervalo_s,
           (f.ativa and f.tipo <> 'interna' and f.url_porta is not null) as quer
    from ingestao.fonte f
  loop
    v_nome := 'coleta-' || v_fonte.codigo;
    if v_fonte.quer then
      perform cron.schedule(
        v_nome,
        case when v_fonte.intervalo_s < 120 then '* * * * *' else format('*/%s * * * *', v_fonte.intervalo_s / 60) end,
        format('begin; select ingestao.rodar_coleta(%L); commit; select ingestao.aguardar_coleta(%L);', v_fonte.codigo, v_fonte.codigo));
      v_ativas := v_ativas + 1;
    elsif exists (select 1 from cron.job j where j.jobname = v_nome) then
      perform cron.unschedule(v_nome);
    end if;
  end loop;

  -- Rotina de fonte que saiu do cadastro.
  for v_rotina in
    select j.jobname from cron.job j
    where j.jobname like 'coleta-%'
      and not exists (select 1 from ingestao.fonte f where 'coleta-' || f.codigo = j.jobname)
  loop
    perform cron.unschedule(v_rotina.jobname);
  end loop;

  return v_ativas;
end;
$$;
comment on function ingestao.agendar_coletas() is
  'Cria, atualiza ou remove as rotinas coleta-<fonte> do pg_cron conforme ingestao.fonte. Idempotente. Devolve quantas fontes ficaram agendadas.';
revoke execute on function ingestao.agendar_coletas() from public;

-- Ligar, desligar, trocar o endereço ou o intervalo de uma fonte refaz a agenda na mesma hora.
create function ingestao.reagendar_ao_mudar_fonte() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform ingestao.agendar_coletas();
  return null;
end;
$$;
comment on function ingestao.reagendar_ao_mudar_fonte() is 'Gatilho de ingestao.fonte: refaz a agenda de coletas quando uma fonte é ligada, desligada ou alterada.';
revoke execute on function ingestao.reagendar_ao_mudar_fonte() from public;

create trigger reagendar_coletas
  after insert or delete or update of ativa, url_porta, tipo, intervalo_s on ingestao.fonte
  for each statement execute function ingestao.reagendar_ao_mudar_fonte();

select ingestao.agendar_coletas();
