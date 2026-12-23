-- Etapa 078 · lote F3-2 · rotina `saude-fontes`, a cada 5 minutos: recalcula a saúde de todas as
-- fontes, confere se as próprias rotinas estão rodando e grava os números do painel Sistemas como
-- itens da fonte interna `promo360`. A rotina só grava: quem avisa é o motor de alertas (F4).
-- Verificação: 20261223201200_ingestao_saude_rotina.verify.sql · Reversão: supabase/rollback/20261223201200_ingestao_saude_rotina.down.sql

-- Rotinas do Promo 360 que falharam ou não rodaram:
--   · as duas últimas execuções terminadas falharam (2 falhas seguidas, ficha do painel 13); ou
--   · coleta-<fonte> sem nenhuma execução iniciada nos últimos 3 minutos, com a fonte ligada há mais de 3.
create function ingestao.rotinas_com_falha() returns table (rotina text, motivo text, ultima_ok timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with rotinas as (
    select j.jobid, j.jobname::text as rotina, f.codigo as fonte, f.ligada_em
    from cron.job j
    left join ingestao.fonte f on 'coleta-' || f.codigo = j.jobname
    where j.jobname like 'coleta-%' or j.jobname in ('saude-fontes', 'limpeza-ingestao')
  ), ultimas as (
    select r.jobid,
           (select max(d.start_time) from cron.job_run_details d where d.jobid = r.jobid) as ultimo_inicio,
           (select max(d.end_time) from cron.job_run_details d where d.jobid = r.jobid and d.status = 'succeeded') as ultima_ok,
           (select count(*) from (
              select d.status from cron.job_run_details d
              where d.jobid = r.jobid and d.status in ('succeeded', 'failed')
              order by d.runid desc limit 2) u
            where u.status = 'failed') as falhas_nas_duas_ultimas
    from rotinas r
  )
  select r.rotina,
         case when u.falhas_nas_duas_ultimas >= 2 then 'duas_falhas_seguidas' else 'sem_execucao_em_3_min' end,
         u.ultima_ok
  from rotinas r join ultimas u using (jobid)
  where u.falhas_nas_duas_ultimas >= 2
     or (r.fonte is not null and r.ligada_em < clock_timestamp() - interval '3 minutes'
         and coalesce(u.ultimo_inicio, '-infinity') < clock_timestamp() - interval '3 minutes');
$$;
comment on function ingestao.rotinas_com_falha() is
  'Rotinas agendadas do Promo 360 com duas falhas seguidas ou, nas coletas, sem execução nos últimos 3 minutos; com a última vez que funcionaram.';
revoke execute on function ingestao.rotinas_com_falha() from public;

create function ingestao.rodar_saude() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := date_trunc('second', clock_timestamp());
  v_fontes integer;
  v_item record;
begin
  perform ingestao.exigir_rotina();

  select count(ingestao.atualizar_saude(f.codigo)) into v_fontes from ingestao.fonte f;

  update ingestao.saude_fonte s
  set rotina_parada = exists (select 1 from ingestao.rotinas_com_falha() r where r.rotina = 'coleta-' || s.fonte);

  -- Números do painel 13 que nascem aqui, como itens da fonte interna. Só grava o código que já
  -- existe no catálogo (medida.indicador é carregado na etapa 085): nunca cria código por conta.
  for v_item in
    select n.codigo, n.valor, n.unidade
    from (values
      -- Ligações paradas: fontes ligadas que estão mudas ou com erro.
      ('P13.F2.I01', (select count(*) from ingestao.saude_fonte s where s.estado in ('muda', 'com_erro'))::numeric, 'ligacoes'),
      -- Idade do dado mais antigo entre as fontes ligadas, em minutos. Sem fonte ligada: sem dado (nulo), nunca zero.
      ('P13.F2.I03', (select round(max(s.idade_dado_s) / 60.0, 1) from ingestao.saude_fonte s
                      where s.estado <> 'aguardando_implantacao'), 'min'),
      -- Maior tempo sem sinal de vida entre as fontes ligadas, em minutos (o detalhe por sistema está em ingestao.saude_fonte).
      ('P13.F2.I06', (select round(max(extract(epoch from v_agora - s.ultimo_sinal_de_vida))::numeric / 60.0, 1)
                      from ingestao.saude_fonte s where s.estado <> 'aguardando_implantacao'), 'min'),
      -- Rotinas automáticas com falha.
      ('P13.F2.I07', (select count(*) from ingestao.rotinas_com_falha())::numeric, 'rotinas')
    ) as n (codigo, valor, unidade)
    join medida.indicador i on i.codigo = n.codigo
  loop
    perform ingestao.aceitar_item('promo360', null, jsonb_build_object(
      'codigo', v_item.codigo, 'recorte', '{}'::jsonb,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', ingestao.dia_sp(v_agora), 'fim', ingestao.dia_sp(v_agora)),
      'valor', v_item.valor, 'unidade', v_item.unidade), v_agora);
  end loop;

  return v_fontes;
end;
$$;
comment on function ingestao.rodar_saude() is
  'Rotina saude-fontes: recalcula a saúde de todas as fontes, marca coleta parada e grava os números do painel Sistemas na fila do motor. Não envia aviso.';
revoke execute on function ingestao.rodar_saude() from public;

select cron.schedule('saude-fontes', '*/5 * * * *', 'select ingestao.rodar_saude();');
