-- Desfaz 20261227000000_medida_sigilo.sql. Perde só as marcas de sigilo (os números continuam). Atenção: os números de pessoas voltam
-- a aparecer para quem tem o painel.
create or replace function medida.exigir_leitura(p_indicador text) returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if coalesce(nullif(current_setting('role', true), ''), 'none') not in ('anon', 'authenticated')
     and coalesce((select auth.jwt() ->> 'role'), 'service_role') = 'service_role' then
    return;
  end if;
  if not exists (
    select 1 from medida.indicador i
    where i.codigo = p_indicador and acesso.pode_ver_painel(i.painel)
      and (i.dado_sensivel is null or acesso.pode_ver_dado_sensivel(i.dado_sensivel))
  ) then
    raise exception 'sem acesso a este indicador' using errcode = '42501';
  end if;
end;
$$;

create or replace function medida.ler_painel(p_painel integer, p_recorte bigint, p_periodo text, p_so_entrada boolean)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tipo text := (select l.tipo from medida.limites_do_periodo(p_periodo) l);
  v_agora timestamptz := clock_timestamp();
  v_i medida.indicador;
  v_v medida.valor_atual;
  v_pode boolean;
  v_ligada boolean;
begin
  if v_tipo is null then
    raise exception 'período desconhecido: %', p_periodo using errcode = '22023';
  end if;
  for v_i in
    select i.* from medida.indicador i
    where i.painel = p_painel and i.ativo and (not p_so_entrada or i.na_entrada) order by i.codigo
  loop
    v_pode := v_i.dado_sensivel is null or acesso.pode_ver_dado_sensivel(v_i.dado_sensivel);
    v_v := null;
    if v_pode and p_recorte is not null then
      -- O valor do período pedido; indicador de leitura instantânea ("agora") vale para qualquer período.
      select a.* into v_v from medida.valor_atual a
      where a.indicador = v_i.codigo and a.recorte_id = p_recorte and a.periodo_tipo in (v_tipo, 'agora')
        and (a.periodo_tipo = 'agora' or a.periodo_inicio = (select l.inicio from medida.limites_do_periodo(p_periodo) l))
      order by (a.periodo_tipo = v_tipo) desc, a.gerado_em desc limit 1;
    end if;
    select exists (select 1 from ingestao.fonte f where f.codigo = v_i.fonte and f.ligada_em is not null) into v_ligada;

    codigo := v_i.codigo; nome := v_i.nome; familia := v_i.familia; na_entrada := v_i.na_entrada;
    unidade := coalesce(v_v.unidade, v_i.unidade); sentido := v_i.sentido;
    valor := v_v.valor; n_amostra := v_v.n_amostra;
    periodo_tipo := v_v.periodo_tipo; periodo_inicio := v_v.periodo_inicio; periodo_fim := v_v.periodo_fim;
    comparacao := null; meta := null;
    if v_v.id is not null and v_v.periodo_tipo = v_tipo then
      comparacao := medida.comparar_periodo(v_i.codigo, p_recorte, p_periodo);
      meta := medida.contra_meta(v_i.codigo, p_recorte, p_periodo);
    end if;
    estado := case
      when not v_pode then 'sem_permissao'
      when v_v.id is not null and v_v.valor is not null then v_v.estado
      when v_ligada then 'sem_dado'
      else 'aguardando_implantacao' end;
    -- Fonte e hora nunca vazias: sem leitura, vale a fonte do catálogo e a hora em que o estado foi apurado.
    fonte := coalesce(v_v.fonte, v_i.fonte, 'a_definir');
    gerado_em := coalesce(v_v.gerado_em, v_agora);
    referencia_abrir := v_v.referencia_abrir;
    return next;
  end loop;
end;
$$;

create or replace function api.indicadores(p_painel integer, p_recorte jsonb default '{}'::jsonb, p_periodo jsonb default null)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_r jsonb := coalesce(p_recorte, '{}'::jsonb);
  v_periodo text := coalesce(p_periodo ->> 'periodo', medida.periodo_padrao());
  v_recorte bigint;
  v_pessoa uuid;
  v_sensivel boolean;
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  if v_r ->> 'pessoa' is not null then
    if not medida.pode_ver_pessoa() then
      raise exception 'sem acesso ao detalhe por pessoa' using errcode = '42501';
    end if;
    select p.id into v_pessoa from nucleo.pessoa_ref p where p.chave_dp = v_r ->> 'pessoa';
  end if;
  -- Recorte que ainda não existe no motor = nenhuma leitura naquele recorte (não é criado por consulta).
  select c.id into v_recorte from medida.recorte c
  where c.empresa = coalesce(v_r ->> 'empresa', 'todas')
    and c.unidade is not distinct from (v_r ->> 'unidade') and c.setor is not distinct from (v_r ->> 'setor')
    and c.pessoa is not distinct from (v_r ->> 'pessoa') and c.cliente is not distinct from (v_r ->> 'cliente')
    and c.ramo is not distinct from (v_r ->> 'ramo') and c.produto is not distinct from (v_r ->> 'produto');

  select exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.dado_sensivel is not null
                 and acesso.pode_ver_dado_sensivel(i.dado_sensivel)) or v_pessoa is not null into v_sensivel;
  if v_sensivel then
    perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa);
  end if;
  return query select * from medida.ler_painel(p_painel, v_recorte, v_periodo, false);
end;
$$;

create or replace function api.entrada(p_painel integer)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  if exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.na_entrada and i.dado_sensivel is not null
             and acesso.pode_ver_dado_sensivel(i.dado_sensivel)) then
    perform acesso.registrar_leitura_sensivel(p_painel, null);
  end if;
  return query select * from medida.ler_painel(p_painel,
    (select c.id from medida.recorte c where c.nivel = 'empresa' and c.empresa = 'todas' and c.cliente is null and c.ramo is null and c.produto is null),
    medida.periodo_padrao(), true);
end;
$$;

create or replace function api.alertas(p_painel integer)
returns table (
  id bigint, regra text, nome text, gravidade text, estado text, em_silencio boolean, nivel text, setor text,
  aberta_em timestamptz, olhado_em timestamptz, valor_observado numeric, limite_usado numeric,
  segundo_sinal_estado text, desfecho text, fonte text, atualizada_em timestamptz, referencia_abrir text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  return query
  select o.id, o.regra, r.nome, o.gravidade, o.estado, o.estado = 'silencio', o.nivel,
         (select s.nome_exibicao from nucleo.setor s where s.chave_origem = c.setor),
         o.aberta_em, o.olhado_em, o.valor_observado, o.limite_usado,
         o.segundo_sinal_estado, o.desfecho, o.fonte, o.atualizada_em, o.referencia_abrir
  from alerta.ocorrencia o
  join alerta.regra r on r.codigo = o.regra
  join medida.recorte c on c.id = o.recorte_id
  where o.painel = p_painel and o.encerrada_em is null and o.suprimida_por is null
    -- Alerta de uma pessoa só aparece para o dono (mesma regra da RLS da ocorrência).
    and (o.nivel <> 'pessoa' or acesso.eh_master())
  order by (o.gravidade = 'critico') desc, o.aberta_em;
end;
$$;

create or replace function api.atencao()
returns table (
  id bigint, posicao integer, titulo text, painel integer, quantidade integer, desde timestamptz, gravidade text,
  visto_em timestamptz, referencia_abrir text, mais integer, fonte text, atualizado_em timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_max integer := config.valor_numerico('atencao.maximo_itens')::integer;
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(1) is not true then
    raise exception 'sem acesso à lista de atenção' using errcode = '42501';
  end if;
  return query
  select a.id, a.posicao, a.titulo, a.painel, a.quantidade, a.desde, a.gravidade, a.visto_em, a.referencia_abrir,
         (select count(*)::integer from alerta.atencao x where x.resolvido_em is null and x.posicao > v_max),
         'promo360'::text, a.atualizado_em
  from alerta.atencao a
  where a.resolvido_em is null and a.posicao <= v_max
  order by a.posicao;
end;
$$;

create or replace function api.semaforo()
returns table (
  painel integer, empresa text, cor text, motivo text, numero_chave text, valor numeric, meta numeric,
  desde timestamptz, fonte text, atualizado_em timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  return query
  select s.painel, s.empresa, s.cor::text, s.motivo, s.numero_chave, s.valor, s.meta, s.desde,
         coalesce(s.fonte, 'promo360'), s.atualizado_em
  from medida.estado_semaforo s
  where acesso.pode_ver_painel(1) or acesso.pode_ver_painel(s.painel)
  order by s.painel, s.empresa;
end;
$$;

create or replace function alerta.numero_do_resumo(p_rotulo text, p_codigo text, p_agora timestamptz) returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('rotulo', p_rotulo, 'codigo', p_codigo,
           'valor', v.valor, 'unidade', v.unidade, 'estado', coalesce(v.estado, 'sem_dado'), 'fonte', v.fonte, 'gerado_em', v.gerado_em)
  from (select 1) x
  left join lateral (
    select a.valor, a.unidade, a.estado, a.fonte, a.gerado_em
    from medida.valor_atual a join medida.recorte r on r.id = a.recorte_id
    where a.indicador = p_codigo and r.nivel = 'empresa' and r.empresa = 'todas' and r.cliente is null and r.ramo is null and r.produto is null
      and a.gerado_em > p_agora - interval '24 hours' and a.gerado_em <= p_agora
    order by a.gerado_em desc limit 1
  ) v on true;
$$;

create or replace function alerta.dados_do_resumo(p_agora timestamptz default null) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_dia date := (v_agora at time zone 'America/Sao_Paulo')::date;
  v_max integer := config.valor_numerico('atencao.maximo_itens')::integer;
begin
  perform ingestao.exigir_rotina();
  return jsonb_build_object(
    'dia', v_dia,
    'dia_da_semana', extract(isodow from v_dia)::integer,
    -- Quatro números herdados (Q80 tirou mensagens, contatos ativos e execuções de automação).
    'numeros', jsonb_build_array(
      alerta.numero_do_resumo('Faturamento', 'P01.F2.I01', v_agora),
      alerta.numero_do_resumo('Ticket médio (com a mediana ao lado)', 'P02.F3.I03', v_agora),
      alerta.numero_do_resumo('Inadimplência', 'P04.F2.I03', v_agora),
      alerta.numero_do_resumo('Notas emitidas', 'P04.F5.I01', v_agora)),
    'entregas_paradas', alerta.numero_do_resumo('Entregas paradas', 'P08.F2.I02', v_agora),
    'entregue_sem_faturamento', alerta.numero_do_resumo('Entregue sem faturamento', 'P04.F7.I03', v_agora),
    'contas_da_semana', case when extract(isodow from v_dia) = 1 then alerta.numero_do_resumo('Contas da semana', 'P04.E.04', v_agora) end,
    'alertas', coalesce((
      select jsonb_agg(jsonb_build_object('regra', x.regra, 'nome', x.nome, 'quantidade', x.n) order by x.regra)
      from (select o.regra, min(r.nome) as nome, count(*) as n
            from alerta.ocorrencia o join alerta.regra r on r.codigo = o.regra
            where o.encerrada_em is null and o.estado in ('ativo', 'lido') and o.suprimida_por is null and o.gravidade = 'resumo' and r.nivel <> 'pessoa'
            group by o.regra) x), '[]'::jsonb),
    'atencao', coalesce((
      select jsonb_agg(jsonb_build_object('titulo', a.titulo, 'quantidade', a.quantidade, 'gravidade', a.gravidade) order by a.posicao)
      from alerta.atencao a where a.resolvido_em is null and a.posicao <= v_max), '[]'::jsonb),
    'mais_atencao', (select count(*) from alerta.atencao a where a.resolvido_em is null and a.posicao > v_max),
    'semaforo', coalesce((
      select jsonb_agg(jsonb_build_object('painel', s.painel, 'cor', s.cor, 'motivo', s.motivo) order by s.painel)
      from medida.estado_semaforo s where s.empresa = 'todas'), '[]'::jsonb),
    'corte_dos_dados', to_char(v_agora at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI'),
    'link', (select p.valor #>> '{}' from config.parametro p where p.chave = 'motor.link_do_painel'));
end;
$$;

drop policy leitura_por_painel on medida.valor_atual;
create policy leitura_por_painel on medida.valor_atual for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or medida.pode_ver_pessoa())
         and (dado_sensivel is null or acesso.pode_ver_dado_sensivel(dado_sensivel)));
drop policy leitura_por_painel on medida.serie_diaria;
create policy leitura_por_painel on medida.serie_diaria for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or medida.pode_ver_pessoa())
         and (dado_sensivel is null or acesso.pode_ver_dado_sensivel(dado_sensivel)));
drop policy leitura_por_painel on alerta.ocorrencia;
create policy leitura_por_painel on alerta.ocorrencia for select to authenticated
  using (acesso.pode_ver_painel(painel) and (nivel <> 'pessoa' or acesso.eh_master()));
drop policy leitura_por_painel on alerta.atencao;
create policy leitura_por_painel on alerta.atencao for select to authenticated
  using (acesso.pode_ver_painel(1) or acesso.pode_ver_painel(painel));
drop policy leitura_por_painel on medida.estado_semaforo;
create policy leitura_por_painel on medida.estado_semaforo for select to authenticated
  using (acesso.pode_ver_painel(painel) or acesso.pode_ver_painel(1));
drop policy leitura_master_dev on ingestao.item_aceito;
create policy leitura_master_dev on ingestao.item_aceito for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
drop policy leitura_master_e_dev on alerta.entrega;
create policy leitura_master_e_dev on alerta.entrega for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

drop trigger propagar_sigilo on medida.indicador;
drop trigger acumular_sigilo on medida.indicador;
drop trigger copiar_sigilo on medida.valor_atual;
drop trigger copiar_sigilo on medida.serie_diaria;
drop function medida.propagar_sigilo(), medida.acumular_sigilo(), medida.copiar_sigilo();
drop function alerta.regra_visivel(text), alerta.regra_sem_sigilo(text), medida.pode_ver_indicador(text), medida.pode_ver_sigilo(text[]);
update medida.indicador set dado_sensivel = null where dado_sensivel <> 'margem' or codigo = 'P10.F2.I04';
alter table medida.valor_atual drop column sigilo;
alter table medida.serie_diaria drop column sigilo;
update medida.valor_atual v set dado_sensivel = i.dado_sensivel from medida.indicador i where i.codigo = v.indicador;
update medida.serie_diaria s set dado_sensivel = i.dado_sensivel from medida.indicador i where i.codigo = s.indicador;
alter table medida.indicador drop column sigilo;
