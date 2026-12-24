-- Etapa 105 · lote F4-2 · desfecho lido do sistema dono e medição de cada regra (Q67).
-- O desfecho de um alerta é apurado no sistema dono (Sentinela, Visão, Estoki…) e LIDO daqui: confirmado,
-- erro_de_processo, descartado ou inconclusivo. Ninguém o digita no Promo 360: a única rotina que grava
-- desfecho é alerta.registrar_desfecho, chamada pela ingestão, e ela recusa sessão de usuário.
-- alerta.qualidade_regra mede, por regra e mês, o que disparou contra o que aconteceu: é a medição que o dono
-- usa para liberar cada regra do silêncio (etapa 098). Tempos em mediana e pior caso, sem média.
-- Até os sistemas donos entregarem o desfecho (pedido para o mural, F5), tudo aparece "desfecho aguardando implantação".
-- Verificação: 20261225102300_alerta_desfecho.verify.sql · Reversão: supabase/rollback/20261225102300_alerta_desfecho.down.sql

alter table alerta.ocorrencia
  add column olhado_em timestamptz,
  add column prova_preservada boolean;
comment on column alerta.ocorrencia.olhado_em is 'Quando alguém abriu o alerta: no painel (lista de atenção) ou no sistema dono, o que vier primeiro.';
comment on column alerta.ocorrencia.desfecho is 'Desfecho apurado no sistema dono e lido da fonte: confirmado, erro_de_processo, descartado ou inconclusivo. Ninguém o digita aqui.';
comment on column alerta.ocorrencia.prova_preservada is 'O sistema dono informou que a prova (imagem, registro) foi preservada. Nulo = não informado.';

select set_config('p360.motivo', 'carga inicial: amostra mínima da medição das regras (etapa 105)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('motor.qualidade_amostra_minima', '10'::jsonb, 'alertas',
   'Quantos alertas com desfecho uma regra precisa ter no período para a taxa de alarme falso aparecer. Abaixo disso: histórico em formação.',
   'Q67 (referência: acerto de 8 em cada 10)', 'proposta_inicial', true)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

-- Desfecho lido da fonte. Só rotina (ingestão): sessão de usuário recebe 42501.
create function alerta.registrar_desfecho(
  p_fonte text, p_causa text, p_desfecho text, p_desfecho_em timestamptz,
  p_olhado_em timestamptz default null, p_prova_preservada boolean default null
) returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  perform ingestao.exigir_rotina();
  -- A ocorrência mais recente daquela causa, daquela fonte.
  select o.id into v_id from alerta.ocorrencia o
  where o.fonte = p_fonte and o.causa = p_causa order by o.aberta_em desc limit 1;
  if v_id is null then
    return null;
  end if;
  update alerta.ocorrencia o set
    desfecho = p_desfecho, desfecho_em = p_desfecho_em, estado = 'desfecho',
    olhado_em = least(coalesce(o.olhado_em, p_olhado_em), coalesce(p_olhado_em, o.olhado_em)),
    prova_preservada = coalesce(p_prova_preservada, o.prova_preservada),
    atualizada_em = clock_timestamp()
  where o.id = v_id;
  return v_id;
end;
$$;
comment on function alerta.registrar_desfecho(text, text, text, timestamptz, timestamptz, boolean) is
  'Grava na ocorrência o desfecho apurado no sistema dono (lido pela ingestão). Só rotina: nenhuma ação de usuário grava desfecho.';
revoke execute on function alerta.registrar_desfecho(text, text, text, timestamptz, timestamptz, boolean) from public;
grant execute on function alerta.registrar_desfecho(text, text, text, timestamptz, timestamptz, boolean) to service_role;

-- Ver o item na lista de atenção conta como "olhado" para as ocorrências dele (não é desfecho).
create or replace function alerta.marcar_visto(p_item bigint) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ocorrencias bigint[];
begin
  if acesso.pode_ver_painel(1) is not true then
    raise exception 'sem acesso à lista de atenção' using errcode = '42501';
  end if;
  update alerta.atencao a set visto_em = coalesce(a.visto_em, clock_timestamp())
  where a.id = p_item and a.resolvido_em is null
  returning a.ocorrencias into v_ocorrencias;
  update alerta.ocorrencia o set
    olhado_em = coalesce(o.olhado_em, clock_timestamp()),
    estado = case when o.estado = 'ativo' then 'lido' else o.estado end
  where o.id = any (coalesce(v_ocorrencias, '{}'));
end;
$$;

-- Medição de cada regra, por mês de abertura. Lê com o direito de quem consulta (RLS da ocorrência).
create view alerta.qualidade_regra with (security_invoker = true) as
select
  o.regra,
  date_trunc('month', o.aberta_em at time zone 'America/Sao_Paulo')::date as mes,
  count(*)::integer as disparos,
  (count(*) filter (where o.suprimida_por is not null))::integer as suprimidos,
  (count(*) filter (where o.desfecho is not null))::integer as com_desfecho,
  (count(*) filter (where o.desfecho is null))::integer as sem_desfecho,
  (count(*) filter (where o.desfecho = 'confirmado'))::integer as confirmados,
  (count(*) filter (where o.desfecho = 'erro_de_processo'))::integer as erros_de_processo,
  (count(*) filter (where o.desfecho = 'descartado'))::integer as descartados,
  (count(*) filter (where o.desfecho = 'inconclusivo'))::integer as inconclusivos,
  -- Taxa de alarme falso = descartados ÷ com desfecho. Só aparece com amostra suficiente.
  case when count(*) filter (where o.desfecho is not null) >= config.valor_numerico('motor.qualidade_amostra_minima')
       then round(100.0 * count(*) filter (where o.desfecho = 'descartado') / count(*) filter (where o.desfecho is not null), 1) end as taxa_alarme_falso_pct,
  round((percentile_cont(0.5) within group (order by extract(epoch from (o.olhado_em - o.aberta_em)) / 60)
         filter (where o.olhado_em is not null))::numeric, 1) as min_ate_olhar_mediana,
  round((max(extract(epoch from (o.olhado_em - o.aberta_em)) / 60) filter (where o.olhado_em is not null))::numeric, 1) as min_ate_olhar_pior_caso,
  round((percentile_cont(0.5) within group (order by extract(epoch from (o.desfecho_em - o.aberta_em)) / 60)
         filter (where o.desfecho_em is not null))::numeric, 1) as min_ate_concluir_mediana,
  round((max(extract(epoch from (o.desfecho_em - o.aberta_em)) / 60) filter (where o.desfecho_em is not null))::numeric, 1) as min_ate_concluir_pior_caso,
  case when count(*) filter (where o.desfecho is not null) = 0 then 'desfecho_aguardando_implantacao'
       when count(*) filter (where o.desfecho is not null) < config.valor_numerico('motor.qualidade_amostra_minima') then 'historico_em_formacao'
       else 'medido' end as estado
from alerta.ocorrencia o
group by o.regra, date_trunc('month', o.aberta_em at time zone 'America/Sao_Paulo');
comment on view alerta.qualidade_regra is
  'Por regra e mês: disparos, suprimidos, desfechos, taxa de alarme falso (descartados ÷ com desfecho) e tempo até olhar e até concluir (mediana e pior caso). É a medição da Q67; quem libera a regra é o dono.';
grant select on alerta.qualidade_regra to authenticated;
grant select on alerta.qualidade_regra to service_role;
