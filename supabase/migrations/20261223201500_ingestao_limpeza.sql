-- Etapa 083 · lote F3-3 · rotina `limpeza-ingestao`, uma vez por dia: mantém as tabelas de passagem
-- pequenas (plano gratuito: 500 MB) sem apagar o que ainda serve. Os prazos são lidos de
-- config.politica_retencao (a tabela de retenção criada na etapa 060): nenhum prazo fixo na função.
-- Nunca sai: item ainda não aplicado pelo motor, aviso ainda não processado. O Promo 360 só limpa as
-- próprias tabelas de passagem; nenhum dado de outro sistema.
-- Verificação: 20261223201500_ingestao_limpeza.verify.sql · Reversão: supabase/rollback/20261223201500_ingestao_limpeza.down.sql

select set_config('p360.motivo', 'carga inicial: prazos de retenção das tabelas de passagem da ingestão (etapa 083)', false);
insert into config.politica_retencao (objeto, manter_dias, compactar_apos_dias, granularidade_compactada, fonte, estado) values
  ('ingestao.item_aceito', 2, null, null, 'proposta inicial (etapa 083): depois de aplicado pelo motor', 'proposta_inicial'),
  ('ingestao.evento_recebido_corpo', 30, null, null, 'proposta inicial (etapa 083): o evento_id fica, sai só o corpo', 'proposta_inicial'),
  ('ingestao.coleta_diaria', 400, null, null, 'proposta inicial (etapa 083): resumo por dia e fonte', 'proposta_inicial'),
  ('ingestao.uso_diario', 400, null, null, 'proposta inicial (etapa 083)', 'proposta_inicial'),
  ('ingestao.ultimo_aplicado', 35, null, null, 'proposta inicial (etapa 083): dias depois do fim do período do item', 'proposta_inicial'),
  ('net._http_response', 1, null, null, 'proposta inicial (etapa 083): respostas do pg_net já recolhidas', 'proposta_inicial'),
  ('cron.job_run_details', 7, null, null, 'proposta inicial (etapa 083): histórico de execução das rotinas', 'proposta_inicial')
on conflict (objeto) do nothing;
select set_config('p360.motivo', '', false);

-- Resumo das coletas por dia e fonte: é o que fica quando as linhas de ingestao.execucao_coleta saem.
create table ingestao.coleta_diaria (
  dia date not null,
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  coletas integer not null check (coletas >= 0),
  coletas_ok integer not null check (coletas_ok >= 0),
  itens_aceitos bigint not null default 0,
  itens_rejeitados bigint not null default 0,
  duracao_mediana_ms integer,
  -- Do fato até o dado ficar disponível (respondida_em − gerado_em), nas coletas ok do dia.
  idade_mediana_s numeric(10, 1),
  idade_pior_s numeric(10, 1),
  primary key (dia, fonte)
);
comment on table ingestao.coleta_diaria is 'Resumo das coletas por dia e fonte, guardado depois que as linhas de ingestao.execucao_coleta passam do prazo.';

alter table ingestao.coleta_diaria enable row level security;

grant select on table ingestao.coleta_diaria to authenticated;
grant select on table ingestao.coleta_diaria to service_role;

create policy duas_etapas on ingestao.coleta_diaria as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_painel_sistemas on ingestao.coleta_diaria for select to authenticated
  using (acesso.pode_ver_painel(13));

create function ingestao.prazo_de_retencao(p_objeto text) returns integer
language plpgsql
stable
set search_path = ''
as $$
declare
  v_dias integer;
begin
  select r.manter_dias into v_dias from config.politica_retencao r where r.objeto = p_objeto;
  if v_dias is null then
    raise exception 'prazo de retenção de % ausente em config.politica_retencao', p_objeto;
  end if;
  return v_dias;
end;
$$;
comment on function ingestao.prazo_de_retencao(text) is 'Dias de guarda de um objeto, lidos de config.politica_retencao. Sem prazo cadastrado, falha: nada é apagado por palpite.';
revoke execute on function ingestao.prazo_de_retencao(text) from public;

-- Devolve as linhas removidas por tabela e grava o mesmo em ingestao.uso_diario.
create function ingestao.limpar() returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := clock_timestamp();
  v_hoje date := ingestao.dia_sp(v_agora);
  v_corte timestamptz;
  v_n bigint;
  v_saida jsonb := '{}'::jsonb;
begin
  perform ingestao.exigir_rotina();

  -- Itens da fila: só os já aplicados pelo motor.
  delete from ingestao.item_aceito i
  where i.aplicado_em is not null
    and i.aplicado_em < v_agora - make_interval(days => ingestao.prazo_de_retencao('ingestao.item_aceito'));
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.item_aceito', v_n);

  -- Coletas: primeiro o resumo por dia e fonte, depois saem as linhas.
  v_corte := v_agora - make_interval(days => ingestao.prazo_de_retencao('ingestao.execucao_coleta'));
  insert into ingestao.coleta_diaria as d
    (dia, fonte, coletas, coletas_ok, itens_aceitos, itens_rejeitados, duracao_mediana_ms, idade_mediana_s, idade_pior_s)
  select ingestao.dia_sp(e.disparada_em), e.fonte, count(*), count(*) filter (where e.resultado = 'ok'),
         coalesce(sum(e.itens_aceitos), 0), coalesce(sum(e.itens_rejeitados), 0),
         (percentile_cont(0.5) within group (order by e.duracao_ms))::integer,
         round((percentile_cont(0.5) within group (order by extract(epoch from e.respondida_em - e.gerado_em))
                filter (where e.resultado = 'ok'))::numeric, 1),
         round((max(extract(epoch from e.respondida_em - e.gerado_em)) filter (where e.resultado = 'ok'))::numeric, 1)
  from ingestao.execucao_coleta e
  where e.disparada_em < v_corte and e.resultado <> 'pendente'
  group by 1, 2
  on conflict (dia, fonte) do update set
    coletas = d.coletas + excluded.coletas, coletas_ok = d.coletas_ok + excluded.coletas_ok,
    itens_aceitos = d.itens_aceitos + excluded.itens_aceitos, itens_rejeitados = d.itens_rejeitados + excluded.itens_rejeitados;
  delete from ingestao.execucao_coleta e where e.disparada_em < v_corte and e.resultado <> 'pendente';
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.execucao_coleta', v_n);

  delete from ingestao.rejeitado r
  where r.recebido_em < v_agora - make_interval(days => ingestao.prazo_de_retencao('ingestao.rejeitado'));
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.rejeitado', v_n);

  -- Avisos já processados: primeiro sai o corpo (o evento_id fica e continua barrando repetição);
  -- a linha inteira só sai no prazo maior.
  update ingestao.evento_recebido e set corpo = null
  where e.corpo is not null and e.processado_em is not null
    and e.recebido_em < v_agora - make_interval(days => ingestao.prazo_de_retencao('ingestao.evento_recebido_corpo'));
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.evento_recebido_corpo', v_n);
  delete from ingestao.evento_recebido e
  where e.processado_em is not null
    and e.recebido_em < v_agora - make_interval(days => ingestao.prazo_de_retencao('ingestao.evento_recebido'));
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.evento_recebido', v_n);

  delete from ingestao.ultimo_aplicado u
  where u.periodo_fim < v_hoje - ingestao.prazo_de_retencao('ingestao.ultimo_aplicado')
    and u.gerado_em < v_agora - make_interval(days => ingestao.prazo_de_retencao('ingestao.ultimo_aplicado'));
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.ultimo_aplicado', v_n);

  delete from ingestao.coleta_diaria d where d.dia < v_hoje - ingestao.prazo_de_retencao('ingestao.coleta_diaria');
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.coleta_diaria', v_n);
  delete from ingestao.uso_diario u where u.dia < v_hoje - ingestao.prazo_de_retencao('ingestao.uso_diario');
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('ingestao.uso_diario', v_n);

  -- Respostas antigas do pg_net (as de coleta ainda pendente ficam) e histórico das rotinas.
  delete from net._http_response r
  where r.created < v_agora - make_interval(days => ingestao.prazo_de_retencao('net._http_response'))
    and not exists (select 1 from ingestao.execucao_coleta e where e.pedido_net_id = r.id and e.resultado = 'pendente');
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('net._http_response', v_n);
  delete from cron.job_run_details d
  where d.end_time < v_agora - make_interval(days => ingestao.prazo_de_retencao('cron.job_run_details'));
  get diagnostics v_n = row_count;
  v_saida := v_saida || jsonb_build_object('cron.job_run_details', v_n);

  -- O uso de ontem (dia fechado) e o de hoje, com o resultado desta limpeza.
  perform ingestao.registrar_uso(v_hoje - 1);
  perform ingestao.registrar_uso(v_hoje);
  update ingestao.uso_diario u set linhas_removidas = v_saida where u.dia = v_hoje;
  return v_saida;
end;
$$;
comment on function ingestao.limpar() is
  'Rotina limpeza-ingestao: remove o que passou do prazo de config.politica_retencao, resume as coletas por dia e registra o uso. Nunca remove item não aplicado nem aviso não processado.';
revoke execute on function ingestao.limpar() from public;

-- 03:40 de São Paulo (06:40 UTC): fora do expediente.
select cron.schedule('limpeza-ingestao', '40 6 * * *', 'select ingestao.limpar();');
