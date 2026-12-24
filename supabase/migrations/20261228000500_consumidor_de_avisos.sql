-- Etapa 074 · lote F3-2 · consumidor dos avisos recebidos, para que não fiquem guardados para sempre.
-- Verificação: 20261228000500_consumidor_de_avisos.verify.sql · Reversão: supabase/rollback/20261228000500_consumidor_de_avisos.down.sql

-- Consumidor de ingestao.evento_recebido. O contrato (docs/integracao/destino-de-eventos.md) lista os tipos, mas
-- não define os campos de `dados` nem o efeito de nenhum: o aviso só prova que a fonte está viva e em movimento
-- (já contado por saude e uso). Por isso o aviso é baixado como `ignorado` e a limpeza passa a alcançá-lo.
-- Calendário e acesso pedem uma ação que o dono ainda não decidiu: ficam pendentes e aparecem na lista de
-- atenção, até o prazo de guarda da linha (config.politica_retencao), quando também são baixados.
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
    and ((e.tipo not like 'calendario.feriado.%' and e.tipo not like 'acesso.%') or e.recebido_em < v_corte);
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
  'Rotina processar-avisos-recebidos: baixa como ignorado o aviso sem efeito definido; o de calendário ou acesso fica pendente, à vista na lista de atenção, até o prazo de guarda.';
revoke execute on function ingestao.processar_eventos() from public;
grant execute on function ingestao.processar_eventos() to service_role;

select cron.schedule('processar-avisos-recebidos', '*/5 * * * *', 'select ingestao.processar_eventos();');
