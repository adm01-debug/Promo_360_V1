-- Etapa 106 · lote F4-6 · a api informa o estado da fonte e a validade do número.
-- Verificação: 20261228000600_api_estado_da_fonte.verify.sql · Reversão: supabase/rollback/20261228000600_api_estado_da_fonte.down.sql

-- Os mesmos argumentos e as mesmas colunas, com duas no fim: o estado da fonte (ingestao.saude_fonte) e até quando
-- o número vale. `estado` não muda, então a tela atual continua igual.
drop function api.indicadores(integer, jsonb, jsonb);
drop function api.entrada(integer, jsonb, jsonb);
drop function medida.ler_painel(integer, bigint, text, boolean);
create function medida.ler_painel(p_painel integer, p_recorte bigint, p_periodo text, p_so_entrada boolean)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text,
  fonte_estado text, valido_ate timestamptz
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
  v_idade integer := config.valor_numerico('motor.idade_maxima_leitura_min')::integer;
begin
  if v_tipo is null then
    raise exception 'período desconhecido: %', p_periodo using errcode = '22023';
  end if;
  for v_i in
    select i.* from medida.indicador i
    where i.painel = p_painel and i.ativo and (not p_so_entrada or i.na_entrada) order by i.codigo
  loop
    v_pode := medida.pode_ver_sigilo(v_i.sigilo)
      and (not exists (select 1 from medida.recorte r where r.id = p_recorte and r.nivel = 'pessoa') or medida.pessoa_liberada(v_i.codigo));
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
    fonte_estado := (select s.estado from ingestao.saude_fonte s where s.fonte = coalesce(v_v.fonte, v_i.fonte));
    -- Período encerrado não vence: validade só para o que ainda está correndo.
    valido_ate := case when v_v.valor is not null and (v_v.periodo_tipo = 'agora' or v_v.periodo_fim >= (v_agora at time zone 'America/Sao_Paulo')::date)
                       then v_v.gerado_em + make_interval(mins => v_idade) end;
    return next;
  end loop;
end;
$$;

create function api.indicadores(p_painel integer, p_recorte jsonb default '{}'::jsonb, p_periodo jsonb default null)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text,
  fonte_estado text, valido_ate timestamptz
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
  v_recorte := medida.achar_recorte(v_r);

  select exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.sigilo <> '{}'
                 and medida.pode_ver_sigilo(i.sigilo)) or v_pessoa is not null into v_sensivel;
  if v_sensivel then
    perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa);
  end if;
  return query select * from medida.ler_painel(p_painel, v_recorte, v_periodo, false);
end;
$$;

create function api.entrada(p_painel integer, p_recorte jsonb default '{}'::jsonb, p_periodo jsonb default null)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text,
  fonte_estado text, valido_ate timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pessoa uuid;
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  if p_recorte ->> 'pessoa' is not null then
    if not medida.pode_ver_pessoa() then
      raise exception 'sem acesso ao detalhe por pessoa' using errcode = '42501';
    end if;
    select p.id into v_pessoa from nucleo.pessoa_ref p where p.chave_dp = p_recorte ->> 'pessoa';
  end if;
  if v_pessoa is not null or exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.na_entrada
                                     and i.sigilo <> '{}' and medida.pode_ver_sigilo(i.sigilo)) then
    perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa);
  end if;
  return query select * from medida.ler_painel(p_painel, medida.achar_recorte(p_recorte),
    coalesce(p_periodo ->> 'periodo', medida.periodo_padrao()), true);
end;
$$;

comment on function medida.ler_painel(integer, bigint, text, boolean) is
  'Linhas de um painel num recorte e período: valor, amostra, comparação, meta, estado, fonte e hora. Sem checagem de painel: só as funções de api a chamam.';
comment on function api.indicadores(integer, jsonb, jsonb) is
  'Indicadores do painel N no recorte (empresa, unidade, setor|departamento, pessoa, cliente, ramo, produto, fornecedor, pedido, canal, tecnica, maquina, transportadora, rota, camera, sistema, turno, cargo) e período ({periodo: hoje | esta_semana | este_mes | mes_anterior | este_trimestre | este_ano}). Sem as duas etapas: 0 linhas; sem o painel: 42501.';
comment on function api.entrada(integer, jsonb, jsonb) is
  'Números de entrada do painel N no recorte e período pedidos (padrão: consolidado, período padrão). Mesmas colunas e regras de api.indicadores.';
revoke execute on function medida.ler_painel(integer, bigint, text, boolean) from public;
revoke execute on function api.indicadores(integer, jsonb, jsonb), api.entrada(integer, jsonb, jsonb) from public;
grant execute on function api.indicadores(integer, jsonb, jsonb), api.entrada(integer, jsonb, jsonb) to authenticated;
