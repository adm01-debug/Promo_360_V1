-- Desfaz 20261227000300_api_filtros.sql. Perde os trechos da linha do dia.
drop function api.opcoes_filtro(integer, text, jsonb), api.dimensoes(integer), api.comparar_pessoas(integer, text[], jsonb, jsonb),
  api.linha_do_dia(text, date), api.entrada(integer, jsonb, jsonb);
drop table medida.trecho_do_dia;
alter table medida.indicador drop column fora_da_comparacao;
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
    v_pode := medida.pode_ver_sigilo(v_i.sigilo);
    v_v := null;
    if v_pode and p_recorte is not null then
      -- O valor do período pedido; indicador de leitura instantânea ("agora") vale para qualquer período.
      select a.* into v_v from medida.valor_atual a
      where a.indicador = v_i.codigo and a.recorte_id = p_recorte and (a.periodo_tipo = v_tipo or (a.periodo_tipo = 'agora' and p_periodo <> 'mes_anterior'))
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

  select exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.sigilo <> '{}'
                 and medida.pode_ver_sigilo(i.sigilo)) or v_pessoa is not null into v_sensivel;
  if v_sensivel then
    perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa);
  end if;
  return query select * from medida.ler_painel(p_painel, v_recorte, v_periodo, false);
end;
$$;

create function api.entrada(p_painel integer)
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
  if exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.na_entrada and i.sigilo <> '{}'
                 and medida.pode_ver_sigilo(i.sigilo)) then
    perform acesso.registrar_leitura_sensivel(p_painel, null);
  end if;
  return query select * from medida.ler_painel(p_painel,
    (select c.id from medida.recorte c where c.nivel = 'empresa' and c.empresa = 'todas' and c.cliente is null and c.ramo is null and c.produto is null),
    medida.periodo_padrao(), true);
end;
$$;

comment on function api.indicadores(integer, jsonb, jsonb) is
  'Indicadores do painel N no recorte ({empresa, unidade, setor, pessoa, cliente, ramo, produto}) e período ({periodo: este_mes | esta_semana | hoje}). Cada linha traz valor, amostra, comparação, meta, estado, fonte e hora. Sem as duas etapas: 0 linhas; sem o painel: 42501.';
comment on function api.entrada(integer) is
  'Números de entrada do painel N, consolidados, no período padrão. Mesmas colunas e mesmas regras de api.indicadores.';
revoke execute on function api.entrada(integer) from public;
grant execute on function api.entrada(integer) to authenticated;
drop policy leitura_por_painel on medida.valor_atual;
create policy leitura_por_painel on medida.valor_atual for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or medida.pode_ver_pessoa())
         and medida.pode_ver_sigilo(sigilo));
drop policy leitura_por_painel on medida.serie_diaria;
create policy leitura_por_painel on medida.serie_diaria for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or medida.pode_ver_pessoa())
         and medida.pode_ver_sigilo(sigilo));
drop function medida.achar_recorte(jsonb), medida.pessoa_liberada(text);
