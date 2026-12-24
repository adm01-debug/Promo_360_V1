-- Desfaz 20261228000200_resumo_periodo.sql.
create or replace function alerta.numero_do_resumo(p_rotulo text, p_codigo text, p_agora timestamptz) returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('rotulo', p_rotulo, 'codigo', p_codigo,
           'valor', v.valor, 'unidade', v.unidade,
           'estado', case when s.restrito then 'restrito' else coalesce(v.estado, 'sem_dado') end, 'fonte', v.fonte, 'gerado_em', v.gerado_em)
  from (select exists (select 1 from medida.indicador i where i.codigo = p_codigo and i.sigilo <> '{}') as restrito) s
  left join lateral (
    select a.valor, a.unidade, a.estado, a.fonte, a.gerado_em
    from medida.valor_atual a join medida.recorte r on r.id = a.recorte_id
    where not s.restrito and a.indicador = p_codigo and r.nivel = 'empresa' and r.empresa = 'todas' and r.cliente is null and r.ramo is null and r.produto is null and r.unidade is null and r.extras = '{}'
      and a.gerado_em > p_agora - interval '24 hours' and a.gerado_em <= p_agora
      and a.periodo_tipo not in ('trimestre', 'ano')
    order by a.gerado_em desc limit 1
  ) v on true;
$$;
