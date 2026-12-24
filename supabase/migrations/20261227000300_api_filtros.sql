-- Etapa 106 · lote F4-6 · leituras da tela com os filtros: api.indicadores e api.entrada no recorte e período pedidos,
-- api.dimensoes e api.opcoes_filtro, api.comparar_pessoas (atrás da chave comparacao_entre_pessoas) e
-- api.linha_do_dia (atrás da chave linha_do_dia_individual). Nada aqui liga chave.
-- Verificação: 20261227000300_api_filtros.verify.sql · Reversão: supabase/rollback/20261227000300_api_filtros.down.sql

-- Número por pessoa que depende de chave jurídica (Sentinela por pessoa; tempo fora por pessoa).
create function medida.pessoa_liberada(p_indicador text) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (p_indicador !~ '^P11\.' or config.chave_ligada('sentinela_por_pessoa'))
     and (p_indicador !~ '^P(10\.F6\.I0[4-8]|12\.F14\.I[0-9]+)$' or config.chave_ligada('tempo_fora_por_pessoa'));
$$;
revoke execute on function medida.pessoa_liberada(text) from public;
grant execute on function medida.pessoa_liberada(text) to authenticated, service_role;
drop policy leitura_por_painel on medida.valor_atual;
create policy leitura_por_painel on medida.valor_atual for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or (medida.pode_ver_pessoa() and medida.pessoa_liberada(indicador)))
         and medida.pode_ver_sigilo(sigilo));
drop policy leitura_por_painel on medida.serie_diaria;
create policy leitura_por_painel on medida.serie_diaria for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or (medida.pode_ver_pessoa() and medida.pessoa_liberada(indicador)))
         and medida.pode_ver_sigilo(sigilo));

-- O recorte pedido pela tela. Chave desconhecida é erro; recorte que o motor não tem devolve nulo (nenhum número,
-- nunca o total no lugar do filtrado).
create function medida.achar_recorte(p_recorte jsonb) returns bigint
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;
  v_setor text;
  v_pessoa text;
  v_extras jsonb;
  v_id bigint;
begin
  if jsonb_typeof(coalesce(p_recorte, '{}')) <> 'object' or exists (
       select 1 from jsonb_each(coalesce(p_recorte, '{}')) e
       where e.key <> all (array['empresa', 'unidade', 'setor', 'departamento', 'pessoa', 'cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'turno', 'cargo'])
          or jsonb_typeof(e.value) not in ('string', 'null')) then
    raise exception 'recorte inválido' using errcode = '22023';
  end if;
  select coalesce(jsonb_object_agg(e.key, e.value), '{}') into v
  from jsonb_each(coalesce(p_recorte, '{}')) e where e.value #>> '{}' <> '';
  v_setor := coalesce(v ->> 'setor', v ->> 'departamento');
  v_pessoa := v ->> 'pessoa';
  v_extras := medida.extras_de(v);
  -- Pessoa: departamento e cargo só conferem o cadastro dela.
  if v_pessoa is not null then
    if not exists (select 1 from nucleo.pessoa_ref p
                   left join nucleo.setor s on s.id = p.setor_id left join nucleo.cargo c on c.id = p.cargo_id
                   where p.chave_dp = v_pessoa and (v_setor is null or s.chave_origem = v_setor)
                     and (not v_extras ? 'cargo' or c.chave_origem = v_extras ->> 'cargo')) then
      return null;
    end if;
    v_extras := v_extras - 'cargo';
  end if;
  select r.id into v_id from medida.recorte r
  where r.empresa = coalesce(v ->> 'empresa', 'todas') and r.unidade is not distinct from (v ->> 'unidade')
    and (v_pessoa is not null or r.setor is not distinct from v_setor)
    and r.pessoa is not distinct from v_pessoa and r.cliente is not distinct from (v ->> 'cliente')
    and r.ramo is not distinct from (v ->> 'ramo') and r.produto is not distinct from (v ->> 'produto') and r.extras = v_extras
  order by r.setor nulls first limit 1;
  return v_id;
end;
$$;
revoke execute on function medida.achar_recorte(jsonb) from public;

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
  v_recorte := medida.achar_recorte(v_r);

  select exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.sigilo <> '{}'
                 and medida.pode_ver_sigilo(i.sigilo)) or v_pessoa is not null into v_sensivel;
  if v_sensivel then
    perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa);
  end if;
  return query select * from medida.ler_painel(p_painel, v_recorte, v_periodo, false);
end;
$$;

comment on function api.indicadores(integer, jsonb, jsonb) is
  'Indicadores do painel N no recorte (empresa, unidade, setor|departamento, pessoa, cliente, ramo, produto, fornecedor, pedido, canal, tecnica, maquina, transportadora, rota, camera, sistema, turno, cargo) e período ({periodo: hoje | esta_semana | este_mes | mes_anterior | este_trimestre | este_ano}). Sem as duas etapas: 0 linhas; sem o painel: 42501.';

drop function api.entrada(integer);
create function api.entrada(p_painel integer, p_recorte jsonb default '{}'::jsonb, p_periodo jsonb default null)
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
comment on function api.entrada(integer, jsonb, jsonb) is
  'Números de entrada do painel N no recorte e período pedidos (padrão: consolidado, período padrão). Mesmas colunas e regras de api.indicadores.';

-- Opções de cada filtro do painel que a sessão pode ver. Sem carga ou sem permissão: nenhuma linha.
create function api.opcoes_filtro(p_painel integer, p_dimensao text default null, p_recorte jsonb default '{}'::jsonb)
returns table (dimensao text, chave text, rotulo text, departamento text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_setor text := coalesce(p_recorte ->> 'setor', p_recorte ->> 'departamento');
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  if p_dimensao is not null and not exists (select 1 from medida.dimensao d where d.codigo = p_dimensao) then
    raise exception 'filtro desconhecido' using errcode = '22023';
  end if;
  return query
  select o.d, o.c, o.r, o.s from (
    select 'empresa' as d, e.chave_origem as c, e.nome_exibicao as r, null::text as s from nucleo.empresa_emissora e where e.ativo
    union all
    select 'unidade', u.chave_origem, u.nome_exibicao, null from nucleo.unidade u where u.ativo
    union all
    select 'departamento', s.chave_origem, s.nome_exibicao, s.chave_origem from nucleo.setor s where s.ativo
    union all
    select 'cargo', c.chave_origem, c.nome_exibicao, s.chave_origem from nucleo.cargo c left join nucleo.setor s on s.id = c.setor_id
    where c.ativo and (v_setor is null or s.chave_origem = v_setor)
    union all
    -- Nome de pessoa só para quem pode ler número por pessoa; no Sentinela, só com a chave ligada.
    select 'pessoa', p.chave_dp, p.nome_exibicao, s.chave_origem
    from nucleo.pessoa_ref p
    left join nucleo.setor s on s.id = p.setor_id
    left join nucleo.cargo c on c.id = p.cargo_id
    left join nucleo.unidade u on u.id = p.unidade_id
    where medida.pode_ver_pessoa() and p.situacao <> 'desligado' and (p_painel <> 11 or config.chave_ligada('sentinela_por_pessoa'))
      and (v_setor is null or s.chave_origem = v_setor)
      and (p_recorte ->> 'cargo' is null or c.chave_origem = p_recorte ->> 'cargo')
      and (p_recorte ->> 'unidade' is null or u.chave_origem = p_recorte ->> 'unidade')
    union all
    select x.dimensao, x.chave, x.rotulo, null from medida.opcao_dimensao x
  ) o
  join medida.dimensao_painel dp on dp.dimensao = o.d and dp.painel = p_painel
  where p_dimensao is null or o.d = p_dimensao
  order by o.d, o.r, o.c;
end;
$$;
comment on function api.opcoes_filtro(integer, text, jsonb) is
  'Opções dos filtros do painel N (empresa, unidade, departamento, cargo e pessoa do núcleo; o resto como a fonte mandou). Pessoa só com permissão; sem carga, vazio.';

create function api.dimensoes(p_painel integer)
returns table (dimensao text, nome text, dono text, opcoes integer)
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
  select d.codigo, d.nome, d.dono, (select count(*)::integer from api.opcoes_filtro(p_painel, d.codigo))
  from medida.dimensao d join medida.dimensao_painel p on p.dimensao = d.codigo and p.painel = p_painel
  order by d.codigo;
end;
$$;
comment on function api.dimensoes(integer) is 'Filtros que valem no painel N, o sistema dono de cada um e quantas opções a sessão enxerga (0 = esconder ou desabilitar).';

-- Comparação lado a lado (Q41). Fora dela: Sentinela e Visão, presença, tempo ativo e volume de mensagens e ligações.
alter table medida.indicador add column fora_da_comparacao boolean not null default false;
update medida.indicador set fora_da_comparacao = true
where painel in (11, 12) or codigo ~ '^P10\.(F1|F6|F7|F8|F11)\.' or codigo ~ '^P09\.F2\.'
  or codigo in ('P10.F3.I06', 'P10.F5.I07', 'P10.F9.I04', 'P10.F9.I05', 'P10.F10.I05', 'P10.F12.I01', 'P10.F13.I02', 'P10.F13.I03',
                'P10.F13.I04', 'P10.F14.I01', 'P10.F14.I02', 'P10.F14.I10', 'P10.E.01', 'P10.E.02', 'P10.E.05',
                'P09.E.03', 'P09.F1.I05', 'P09.F3.I03', 'P09.F6.I04');

create function api.comparar_pessoas(p_painel integer, p_pessoas text[], p_periodo jsonb default null, p_recorte jsonb default '{}'::jsonb)
returns table (
  codigo text, nome text, unidade text, sentido text, pessoa text, pessoa_nome text, valor numeric, n_amostra integer,
  periodo_inicio date, posicao integer, grupo text, grupo_tamanho integer, media_grupo numeric, melhor_grupo numeric,
  estado text, fonte text, gerado_em timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_periodo text := coalesce(p_periodo ->> 'periodo', medida.periodo_padrao());
  v_empresa text := coalesce(nullif(p_recorte ->> 'empresa', ''), 'todas');
  v_grupo text := p_recorte ->> 'grupo';
  v_lim record;
  v_setores integer;
  v_setor uuid;
  v_min_grupo integer := config.valor_numerico('comparacao.grupo_minimo')::integer;
  v_min_amostra integer := config.valor_numerico('comparacao.amostra_minima')::integer;
  v_id uuid;
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  if not config.chave_ligada('comparacao_entre_pessoas') then
    raise exception 'comparação entre pessoas desligada' using errcode = '42501';
  end if;
  -- Lista com nomes: só o dono.
  if not acesso.eh_master() then
    raise exception 'comparação entre pessoas só para o dono' using errcode = '42501';
  end if;
  if cardinality(p_pessoas) not between 2 and 4
     or (select count(*) from nucleo.pessoa_ref p where p.chave_dp = any (p_pessoas)) <> cardinality(p_pessoas)
     or p_painel in (11, 12) or (coalesce(p_recorte, '{}') - 'grupo' - 'empresa') <> '{}' then
    raise exception 'escolha de 2 a 4 pessoas num painel que compara' using errcode = '22023';
  end if;
  select l.* into v_lim from medida.limites_do_periodo(v_periodo) l;
  if not found then
    raise exception 'período desconhecido: %', v_periodo using errcode = '22023';
  end if;
  select count(distinct coalesce(p.setor_id::text, p.chave_dp))::integer, (array_agg(p.setor_id))[1] into v_setores, v_setor
  from nucleo.pessoa_ref p where p.chave_dp = any (p_pessoas);
  v_grupo := coalesce(v_grupo, case when v_setores = 1 and v_setor is not null then 'departamento' else 'empresa' end);
  if v_grupo not in ('departamento', 'empresa') or (v_grupo = 'departamento' and (v_setores <> 1 or v_setor is null)) then
    raise exception 'grupo de comparação inválido' using errcode = '22023';
  end if;
  for v_id in select p.id from nucleo.pessoa_ref p where p.chave_dp = any (p_pessoas) loop
    perform acesso.registrar_leitura_sensivel(p_painel, v_id);
  end loop;

  return query
  with ind as (
    select i.* from medida.indicador i
    where i.painel = p_painel and i.ativo and not i.fora_da_comparacao and medida.pode_ver_sigilo(i.sigilo) and medida.pessoa_liberada(i.codigo)
  ), leitura as (
    select distinct on (v.indicador, r.pessoa) v.indicador as cod, r.pessoa as chave, v.valor, v.n_amostra, v.periodo_inicio, v.fonte, v.gerado_em, v.unidade,
           v.valor is not null and (i.tipo_agregacao in ('soma', 'contagem') or coalesce(v.n_amostra, 0) >= v_min_amostra) as elegivel
    from medida.valor_atual v
    join ind i on i.codigo = v.indicador
    join medida.recorte r on r.id = v.recorte_id and r.nivel = 'pessoa' and r.empresa = v_empresa and r.unidade is null
      and r.cliente is null and r.ramo is null and r.produto is null and r.extras = '{}'
    join nucleo.pessoa_ref p on p.chave_dp = r.pessoa and (v_grupo = 'empresa' or p.setor_id = v_setor)
    where (v.periodo_tipo = v_lim.tipo and v.periodo_inicio = v_lim.inicio) or (v.periodo_tipo = 'agora' and v_periodo <> 'mes_anterior')
    order by v.indicador, r.pessoa, (v.periodo_tipo = v_lim.tipo) desc, v.gerado_em desc
  ), posicoes as (
    select l.cod, l.chave,
           rank() over (partition by l.cod order by case i.sentido when 'maior_melhor' then -l.valor else l.valor end)::integer as pos
    from leitura l join ind i on i.codigo = l.cod where l.elegivel
  ), resumo as (
    select l.cod, count(*)::integer as n, round(avg(l.valor), 2) as media, max(l.valor) as maior, min(l.valor) as menor
    from leitura l where l.elegivel group by l.cod
  )
  select i.codigo, i.nome, coalesce(l.unidade, i.unidade), i.sentido, p.chave_dp, p.nome_exibicao, l.valor, l.n_amostra, l.periodo_inicio,
         case when e.estado = 'com_dado' and i.sentido <> 'neutro' then q.pos end,
         v_grupo, coalesce(g.n, 0),
         case when e.estado = 'com_dado' then g.media end,
         case when e.estado = 'com_dado' then case i.sentido when 'maior_melhor' then g.maior when 'menor_melhor' then g.menor end end,
         e.estado, coalesce(l.fonte, i.fonte, 'a_definir'), coalesce(l.gerado_em, clock_timestamp())
  from ind i
  cross join nucleo.pessoa_ref p
  left join leitura l on l.cod = i.codigo and l.chave = p.chave_dp
  left join posicoes q on q.cod = i.codigo and q.chave = p.chave_dp
  left join resumo g on g.cod = i.codigo
  cross join lateral (select case when l.valor is null then 'sem_dado' when not l.elegivel then 'amostra_pequena'
                                  when g.n < v_min_grupo then 'grupo_pequeno' else 'com_dado' end as estado) e
  where p.chave_dp = any (p_pessoas)
    and exists (select 1 from leitura x where x.cod = i.codigo and x.chave = any (p_pessoas))
  order by i.codigo, p.nome_exibicao;
end;
$$;
comment on function api.comparar_pessoas(integer, text[], jsonb, jsonb) is
  'De 2 a 4 pessoas lado a lado no painel N, com posição, média e melhor do grupo (departamento ou empresa). Só o dono, com a chave comparacao_entre_pessoas ligada; grupo e amostra mínimos de config.parametro.';

-- Linha do dia: os trechos que houver. Ainda não há porta de fonte que os entregue; sem fonte, vazio.
create table medida.trecho_do_dia (
  pessoa_id uuid not null references nucleo.pessoa_ref (id),
  dia date not null,
  trilha text not null check (char_length(trilha) between 1 and 40),
  inicio timestamptz not null,
  fim timestamptz not null check (fim > inicio),
  estado text not null check (estado in ('ativo', 'parado', 'fora_previsto', 'sem_dado')),
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  gerado_em timestamptz not null,
  primary key (pessoa_id, dia, trilha, inicio)
);
comment on table medida.trecho_do_dia is 'Trechos do dia de uma pessoa por trilha (complemento 42). Lida só pelo dono, com a chave linha_do_dia_individual.';
alter table medida.trecho_do_dia enable row level security;
grant select on table medida.trecho_do_dia to authenticated, service_role;
create policy duas_etapas on medida.trecho_do_dia as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_do_dono on medida.trecho_do_dia for select to authenticated
  using (acesso.eh_master() and config.chave_ligada('linha_do_dia_individual'));

create function api.linha_do_dia(p_pessoa text, p_dia date default null)
returns table (trilha text, estado text, inicio timestamptz, fim timestamptz, fonte text, gerado_em timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if not acesso.eh_master() then
    raise exception 'linha do dia só para o dono' using errcode = '42501';
  end if;
  if not config.chave_ligada('linha_do_dia_individual') then
    raise exception 'linha do dia desligada' using errcode = '42501';
  end if;
  select p.id into v_id from nucleo.pessoa_ref p where p.chave_dp = p_pessoa;
  if v_id is null then
    return;
  end if;
  perform acesso.registrar_leitura_sensivel(10, v_id);
  return query
  select t.trilha, t.estado, t.inicio, t.fim, t.fonte, t.gerado_em from medida.trecho_do_dia t
  where t.pessoa_id = v_id and t.dia = coalesce(p_dia, (clock_timestamp() at time zone 'America/Sao_Paulo')::date)
  order by t.inicio, t.trilha;
end;
$$;
comment on function api.linha_do_dia(text, date) is 'Trechos do dia de uma pessoa (padrão: hoje). Só o dono, com a chave ligada. Sem fonte, vazio.';

revoke execute on function api.entrada(integer, jsonb, jsonb), api.opcoes_filtro(integer, text, jsonb), api.dimensoes(integer),
  api.comparar_pessoas(integer, text[], jsonb, jsonb), api.linha_do_dia(text, date) from public;
grant execute on function api.entrada(integer, jsonb, jsonb), api.opcoes_filtro(integer, text, jsonb), api.dimensoes(integer),
  api.comparar_pessoas(integer, text[], jsonb, jsonb), api.linha_do_dia(text, date) to authenticated;
