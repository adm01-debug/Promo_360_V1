-- Etapa 102 · lote F4-3 · o resumo não mistura valor do dia com o do mês.
-- Verificação: 20261228000200_resumo_periodo.verify.sql · Reversão: supabase/rollback/20261228000200_resumo_periodo.down.sql

-- Cada número do resumo tem período certo: acumulado (faturado, ticket, notas) é o do mês corrente; retrato
-- (inadimplência, paradas, sem nota, contas) é o do momento. Sem ele, "sem dado": outro período não substitui.
create or replace function alerta.numero_do_resumo(p_rotulo text, p_codigo text, p_agora timestamptz) returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('rotulo', p_rotulo, 'codigo', p_codigo,
           'valor', v.valor, 'unidade', v.unidade,
           'estado', case when s.restrito then 'restrito' else coalesce(v.estado, 'sem_dado') end, 'fonte', v.fonte, 'gerado_em', v.gerado_em)
  from (select exists (select 1 from medida.indicador i where i.codigo = p_codigo and i.sigilo <> '{}') as restrito,
               case when p_codigo in ('P01.F2.I01', 'P02.F3.I03', 'P04.F5.I01') then array['mes', 'agora']
                    else array['agora', 'dia', 'semana', 'mes'] end as periodos) s
  left join lateral (
    select a.valor, a.unidade, a.estado, a.fonte, a.gerado_em
    from medida.valor_atual a join medida.recorte r on r.id = a.recorte_id
    where not s.restrito and a.indicador = p_codigo and r.nivel = 'empresa' and r.empresa = 'todas' and r.cliente is null and r.ramo is null and r.produto is null and r.unidade is null and r.extras = '{}'
      and a.gerado_em > p_agora - interval '24 hours' and a.gerado_em <= p_agora
      and a.periodo_tipo = any (s.periodos)
      and medida.periodo_vigente(a.periodo_tipo, a.periodo_inicio, a.periodo_fim, (p_agora at time zone 'America/Sao_Paulo')::date)
    order by array_position(s.periodos, a.periodo_tipo), a.gerado_em desc limit 1
  ) v on true;
$$;
