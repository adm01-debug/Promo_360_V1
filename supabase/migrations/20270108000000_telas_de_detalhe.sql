-- Etapa 206 · lote F7-1 · leituras das duas telas de detalhe: a ficha do colaborador e a linha do pedido. (e etapa 210)
-- As duas só reúnem números que os sistemas donos já mandam pelo contrato indicadores-360; nenhuma tabela nova e
-- nenhuma conta refeita. A ficha segue o sigilo do motor (Q37 a Q39, Q53) e fica registrada a cada abertura.
-- Verificação: 20270108000000_telas_de_detalhe.verify.sql · Reversão: supabase/rollback/20270108000000_telas_de_detalhe.down.sql

create function acesso.ve_pessoa(p_pessoa uuid) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- Ficha é do dono e, de quem ele liberou para dado sensível, só a do próprio time (setor que coordena ou chefia direta).
  select acesso.eh_master() or (
    medida.pode_ver_pessoa() and exists (
      select 1 from acesso.usuario u
      join nucleo.pessoa_ref eu on eu.id = u.pessoa_id
      join nucleo.pessoa_ref p on p.id = p_pessoa
      left join nucleo.setor s on s.id = p.setor_id
      where u.id = (select auth.uid()) and (s.coordenador_chave_dp = eu.chave_dp or p.chefe_pessoa_id = eu.id)));
$$;
comment on function acesso.ve_pessoa(uuid) is 'Quem abre a ficha de uma pessoa: o dono, ou quem ele liberou e coordena ou chefia essa pessoa.';
revoke execute on function acesso.ve_pessoa(uuid) from public;
grant execute on function acesso.ve_pessoa(uuid) to authenticated, service_role;

create function api.ficha_colaborador(p_pessoa text, p_periodo jsonb default null) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_periodo text := coalesce(p_periodo ->> 'periodo', medida.periodo_padrao());
  v_recorte bigint;
  v_blocos jsonb;
begin
  if not acesso.exige_aal2() then
    raise exception 'a ficha pede as duas etapas' using errcode = '42501';
  end if;
  select p.id into v_id from nucleo.pessoa_ref p where p.chave_dp = p_pessoa;
  -- Pessoa que não existe e pessoa que não se pode ver dão a mesma resposta.
  if v_id is null or acesso.pode_ver_painel(10) is not true or not acesso.ve_pessoa(v_id) then
    raise exception 'sem acesso a esta ficha' using errcode = '42501';
  end if;
  perform acesso.registrar_leitura_sensivel(10, v_id);
  v_recorte := medida.achar_recorte(jsonb_build_object('pessoa', p_pessoa));

  select jsonb_agg(jsonb_build_object('bloco', b.bloco, 'numeros', coalesce(n.numeros, '[]')) order by b.ordem) into v_blocos
  from (values
    (1, 'custo', '^P10\.F2\.I0[25]$'),
    (2, 'presenca', '^P10\.(F1\.I0[1-7]|F3\.I01)$'),
    (3, 'advertencias', '^P10\.F4\.I0[34]$'),
    (4, 'comunicacao', '^P09\.F[12]\.'),
    (5, 'entrega', '^(P10\.F5\.I08|P10\.F2\.I04|P02\.F3\.I0[13])$'),
    (6, 'tarefas', '^P10\.F5\.I0[1-5]$')
  ) b(ordem, bloco, codigos)
  left join lateral (
    -- Painel que a sessão não vê: o bloco existe, sem dizer que números teria.
    select jsonb_agg(to_jsonb(l) order by l.codigo) as numeros
    from unnest(array[2, 9, 10]) p(painel)
    cross join lateral medida.ler_painel(p.painel, v_recorte, v_periodo, false) l
    where acesso.pode_ver_painel(p.painel) and l.codigo ~ b.codigos
  ) n on true;

  return (
    select jsonb_build_object(
      'cadastro', jsonb_build_object(
        'nome', p.nome_exibicao, 'situacao', p.situacao, 'setor', s.nome_exibicao, 'cargo', c.nome_exibicao,
        'unidade', u.nome_exibicao, 'gestor', g.nome_exibicao, 'fonte', 'dp', 'gerado_em', coalesce(p.atualizado_na_origem_em, p.recebido_em)),
      'blocos', v_blocos)
    from nucleo.pessoa_ref p
    left join nucleo.setor s on s.id = p.setor_id
    left join nucleo.cargo c on c.id = p.cargo_id
    left join nucleo.unidade u on u.id = p.unidade_id
    left join nucleo.pessoa_ref g on g.id = p.chefe_pessoa_id
    where p.id = v_id);
end;
$$;
comment on function api.ficha_colaborador(text, jsonb) is
  'Ficha de um colaborador: cadastro do DP e os números por pessoa em blocos, com o sigilo do motor. Cada abertura fica em acesso.registro_acesso.';
revoke execute on function api.ficha_colaborador(text, jsonb) from public;
grant execute on function api.ficha_colaborador(text, jsonb) to authenticated;

create function api.linha_do_pedido(p_pedido text)
returns table (
  etapa text, rotulo text, inicio date, total_min numeric, trabalhado_min numeric, espera_min numeric, voltas integer,
  fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(1) is not true then
    raise exception 'sem acesso à linha do pedido' using errcode = '42501';
  end if;
  return query
  with lido as (
    -- A última leitura de cada número, por etapa deste pedido.
    select distinct on (r.extras ->> 'etapa', v.indicador)
           r.extras ->> 'etapa' as et, v.indicador as cod, v.valor as val, v.unidade as un, v.periodo_inicio as ini,
           v.fonte as f, v.gerado_em as g, v.referencia_abrir as abrir
    from medida.recorte r
    join medida.valor_atual v on v.recorte_id = r.id
    where r.extras ->> 'pedido' = p_pedido and r.extras ? 'etapa' and r.pessoa is null
      and v.indicador in ('P06.F3.I02', 'P10.F12.I04', 'P10.F12.I05') and v.valor is not null
    order by r.extras ->> 'etapa', v.indicador, v.gerado_em desc
  ), etapas as (
    select l.et, min(l.ini) as ini,
           max(case l.un when 'min' then l.val when 'h' then l.val * 60 end) filter (where l.cod = 'P06.F3.I02') as total,
           max(case when l.un in ('pct', '%') then l.val / 100 end) filter (where l.cod = 'P10.F12.I04') as toque,
           max(l.val) filter (where l.cod = 'P10.F12.I05') as volta,
           (array_agg(l.f order by l.g desc))[1] as f, max(l.g) as g, (array_agg(l.abrir order by l.g desc) filter (where l.abrir is not null))[1] as abrir
    from lido l group by l.et
  )
  select e.et, coalesce(o.rotulo, e.et), e.ini, e.total,
         -- Sem a parte trabalhada (falta o evento de início na fonte), só o total: nunca espera zero.
         round(e.total * e.toque), e.total - round(e.total * e.toque), e.volta::integer, e.f, e.g, e.abrir
  from etapas e left join medida.opcao_dimensao o on o.dimensao = 'etapa' and o.chave = e.et
  order by e.ini, e.et;
end;
$$;
comment on function api.linha_do_pedido(text) is
  'Onde o pedido espera: por etapa, tempo total, parte trabalhada e voltas, como cada sistema dono mandou. Aponta processo, nunca pessoa.';
revoke execute on function api.linha_do_pedido(text) from public;
grant execute on function api.linha_do_pedido(text) to authenticated;
