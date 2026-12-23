-- Etapa 082 · lote F3-3 · quanto do teto do plano gratuito já foi usado, por dia: chamadas de edge
-- function (cerca de 500 mil por mês) e requisições do pg_net. O teto e o limite de aviso são lidos
-- de config.parametro e config.limite_alerta: nenhum número fixo na função.
-- Verificação: 20261223201400_ingestao_uso.verify.sql · Reversão: supabase/rollback/20261223201400_ingestao_uso.down.sql

select set_config('p360.motivo', 'carga inicial: teto de chamadas de edge e limite de aviso (etapa 082)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('edge.teto_chamadas_mes', '500000'::jsonb, 'chamadas',
   'Teto de chamadas de edge function por mês no plano gratuito do Supabase.',
   'Q69 (plano gratuito: cerca de 500 mil chamadas por mês)', 'a_confirmar', false)
on conflict (chave) do nothing;
insert into config.limite_alerta (regra_codigo, nome_limite, valor, unidade, fonte, estado) values
  ('A-P13-G0-15', 'chamadas de edge: percentual do teto do mês', 80, '%',
   'ficha do painel 13: 80% do limite contratado (mesmo número de "Banco perto do limite do plano")', 'proposta_inicial')
on conflict (regra_codigo, nome_limite) do nothing;
select set_config('p360.motivo', '', false);

create table ingestao.uso_diario (
  dia date primary key,
  -- Chamadas de edge function no dia, por função. As três últimas nascem na F4 e ficam em zero até lá.
  chamadas_receber_aviso integer not null default 0 check (chamadas_receber_aviso >= 0),
  chamadas_enviar_aviso integer not null default 0 check (chamadas_enviar_aviso >= 0),
  chamadas_resumo_diario integer not null default 0 check (chamadas_resumo_diario >= 0),
  chamadas_saude integer not null default 0 check (chamadas_saude >= 0),
  -- Requisições que o banco disparou pelo pg_net (coletas da porta indicadores-360). Não contam no teto de edge.
  requisicoes_pg_net integer not null default 0 check (requisicoes_pg_net >= 0),
  -- Chamadas de edge do dia 1 até este dia, e a projeção para o mês inteiro no ritmo atual.
  chamadas_edge_no_mes bigint not null default 0,
  projecao_mes bigint not null default 0,
  pct_do_teto numeric(6, 1),
  acima_do_limite boolean not null default false,
  -- Linhas removidas pela rotina limpeza-ingestao neste dia, por tabela (etapa 083).
  linhas_removidas jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default clock_timestamp()
);
comment on table ingestao.uso_diario is 'Uso diário do plano gratuito: chamadas de edge por função, requisições do pg_net e a projeção do mês contra o teto.';

alter table ingestao.uso_diario enable row level security;

grant select on table ingestao.uso_diario to authenticated;
grant select on table ingestao.uso_diario to service_role;

create policy duas_etapas on ingestao.uso_diario as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_painel_sistemas on ingestao.uso_diario for select to authenticated
  using (acesso.pode_ver_painel(13));

-- Conta o uso de um dia (padrão: hoje, no fuso de São Paulo) e refaz a projeção do mês.
-- Projeção = chamadas do dia 1 até o dia ÷ dias corridos × dias do mês.
create function ingestao.registrar_uso(p_dia date default null) returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dia date := coalesce(p_dia, ingestao.dia_sp(clock_timestamp()));
  v_inicio timestamptz := v_dia::timestamp at time zone 'America/Sao_Paulo';
  v_fim timestamptz := (v_dia + 1)::timestamp at time zone 'America/Sao_Paulo';
  v_avisos integer;
  v_pg_net integer;
  v_no_mes bigint;
  v_dias_do_mes integer := extract(day from (date_trunc('month', v_dia) + interval '1 month - 1 day'))::integer;
  v_projecao bigint;
  v_teto numeric := config.valor_numerico('edge.teto_chamadas_mes');
  v_limite_pct numeric;
begin
  perform ingestao.exigir_rotina();
  select l.valor into v_limite_pct from config.limite_alerta l
  where l.regra_codigo = 'A-P13-G0-15' and l.nome_limite = 'chamadas de edge: percentual do teto do mês';
  if v_teto is null or v_limite_pct is null then
    raise exception 'teto (config.parametro edge.teto_chamadas_mes) ou limite (config.limite_alerta A-P13-G0-15) ausente';
  end if;

  -- receber-aviso: cada aviso guardado (com as repetições dele) e cada aviso recusado é uma chamada.
  select coalesce((select sum(1 + e.repeticoes) from ingestao.evento_recebido e where e.recebido_em >= v_inicio and e.recebido_em < v_fim), 0)
       + (select count(*) from ingestao.rejeitado r where r.evento_id is not null and r.recebido_em >= v_inicio and r.recebido_em < v_fim)
    into v_avisos;
  select count(*) into v_pg_net from ingestao.execucao_coleta c
  where c.pedido_net_id is not null and c.disparada_em >= v_inicio and c.disparada_em < v_fim;

  insert into ingestao.uso_diario as u (dia, chamadas_receber_aviso, requisicoes_pg_net)
  values (v_dia, v_avisos, v_pg_net)
  on conflict (dia) do update set chamadas_receber_aviso = excluded.chamadas_receber_aviso,
                                  requisicoes_pg_net = excluded.requisicoes_pg_net;

  select coalesce(sum(u.chamadas_receber_aviso + u.chamadas_enviar_aviso + u.chamadas_resumo_diario + u.chamadas_saude), 0)
    into v_no_mes
  from ingestao.uso_diario u where u.dia >= date_trunc('month', v_dia)::date and u.dia <= v_dia;
  v_projecao := round(v_no_mes::numeric / extract(day from v_dia)::numeric * v_dias_do_mes);

  update ingestao.uso_diario u
  set chamadas_edge_no_mes = v_no_mes, projecao_mes = v_projecao,
      pct_do_teto = round(v_projecao / nullif(v_teto, 0) * 100, 1),
      acima_do_limite = v_projecao >= v_teto * v_limite_pct / 100,
      atualizado_em = clock_timestamp()
  where u.dia = v_dia;
  return v_projecao;
end;
$$;
comment on function ingestao.registrar_uso(date) is
  'Conta as chamadas de edge e as requisições do pg_net de um dia e refaz a projeção do mês contra o teto. Devolve a projeção.';
revoke execute on function ingestao.registrar_uso(date) from public;
