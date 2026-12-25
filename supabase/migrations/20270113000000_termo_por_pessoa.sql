-- Etapa 237 · lote F10-1 · o termo de ciência vale pessoa a pessoa, e não só para a empresa.
-- Até aqui a chave jurídica ligada mostrava todo mundo. Agora, em todo bloco atrás de chave, só aparece quem assinou
-- a mesma versão do termo que está registrada na chave (config.chave.termo_ciencia_referencia).
-- Sem assinatura, com versão antiga ou sem a carga do DP: não aparece, nem para o dono.
-- Verificação: 20270113000000_termo_por_pessoa.verify.sql · Reversão: supabase/rollback/20270113000000_termo_por_pessoa.down.sql

create table nucleo.termo_ciencia_ref (
  pessoa_id uuid not null references nucleo.pessoa_ref (id),
  versao text not null check (btrim(versao) <> ''),
  assinado_em date not null,
  sistema_origem text not null,
  recebido_em timestamptz not null default now(),
  primary key (pessoa_id, versao)
);
comment on table nucleo.termo_ciencia_ref is 'Quem assinou qual versão do termo de ciência, lido do DP. O documento fica no DP.';
alter table nucleo.termo_ciencia_ref enable row level security;
grant select on table nucleo.termo_ciencia_ref to authenticated;
grant select, insert, update on table nucleo.termo_ciencia_ref to service_role;
create policy duas_etapas on nucleo.termo_ciencia_ref as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on nucleo.termo_ciencia_ref for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create function acesso.termo_assinado(p_chave text, p_pessoa uuid) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- Chave sem versão registrada, pessoa nula ou versão diferente: falso. Na dúvida, fechado.
  select exists (
    select 1 from config.chave c
    join nucleo.termo_ciencia_ref t on t.versao = c.termo_ciencia_referencia
    where c.codigo = p_chave and t.pessoa_id = p_pessoa and t.assinado_em <= (now() at time zone 'America/Sao_Paulo')::date);
$$;
comment on function acesso.termo_assinado(text, uuid) is 'A pessoa assinou a versão do termo registrada nesta chave jurídica? Na dúvida, falso.';
revoke execute on function acesso.termo_assinado(text, uuid) from public;
grant execute on function acesso.termo_assinado(text, uuid) to authenticated, service_role;

create function medida.pessoa_liberada(p_indicador text, p_recorte bigint) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- As mesmas famílias da versão de um argumento, agora também com o termo da pessoa do recorte.
  select case k.chave when '' then true else config.chave_ligada(k.chave) and acesso.termo_assinado(k.chave,
           (select p.id from medida.recorte r join nucleo.pessoa_ref p on p.chave_dp = r.pessoa where r.id = p_recorte)) end
  from (select case when p_indicador ~ '^P11\.' then 'sentinela_por_pessoa'
                    when p_indicador ~ '^P(10\.F6\.I0[4-8]|12\.F14\.I[0-9]+)$' then 'tempo_fora_por_pessoa' else '' end as chave) k;
$$;
comment on function medida.pessoa_liberada(text, bigint) is 'O número por pessoa pode ser mostrado? Exige a chave jurídica ligada e o termo assinado pela pessoa do recorte.';
revoke execute on function medida.pessoa_liberada(text, bigint) from public;
grant execute on function medida.pessoa_liberada(text, bigint) to authenticated, service_role;

drop policy leitura_por_painel on medida.valor_atual;
create policy leitura_por_painel on medida.valor_atual for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or (medida.pode_ver_pessoa() and medida.pessoa_liberada(indicador, recorte_id)))
         and medida.pode_ver_sigilo(sigilo));
drop policy leitura_por_painel on medida.serie_diaria;
create policy leitura_por_painel on medida.serie_diaria for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or (medida.pode_ver_pessoa() and medida.pessoa_liberada(indicador, recorte_id)))
         and medida.pode_ver_sigilo(sigilo));
drop policy leitura_do_dono on medida.trecho_do_dia;
create policy leitura_do_dono on medida.trecho_do_dia for select to authenticated
  using (acesso.eh_master() and config.chave_ligada('linha_do_dia_individual') and acesso.termo_assinado('linha_do_dia_individual', pessoa_id));

create function api.termos_pendentes(p_chave text, p_pessoas text[]) returns table (pessoa text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() or not acesso.eh_master() then
    raise exception 'só para o dono, com as duas etapas' using errcode = '42501';
  end if;
  return query select p.chave_dp from nucleo.pessoa_ref p
  where p.chave_dp = any (p_pessoas) and not acesso.termo_assinado(p_chave, p.id) order by 1;
end;
$$;
comment on function api.termos_pendentes(text, text[]) is 'Destas pessoas, quais ainda não assinaram o termo que a chave exige. Só o dono.';
revoke execute on function api.termos_pendentes(text, text[]) from public;
grant execute on function api.termos_pendentes(text, text[]) to authenticated;

-- As leituras abaixo são as que estavam em vigor, só com a condição do termo a mais.
create or replace function medida.ler_painel(p_painel integer, p_recorte bigint, p_periodo text, p_so_entrada boolean)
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
      and (not exists (select 1 from medida.recorte r where r.id = p_recorte and r.nivel = 'pessoa') or medida.pessoa_liberada(v_i.codigo, p_recorte));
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

create or replace function api.opcoes_filtro(p_painel integer, p_dimensao text default null, p_recorte jsonb default '{}'::jsonb)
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
    where medida.pode_ver_pessoa() and p.situacao <> 'desligado' and (p_painel <> 11 or (config.chave_ligada('sentinela_por_pessoa') and acesso.termo_assinado('sentinela_por_pessoa', p.id)))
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

create or replace function api.comparar_pessoas(p_painel integer, p_pessoas text[], p_periodo jsonb default null, p_recorte jsonb default '{}'::jsonb)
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
      -- Sem o termo assinado a pessoa não aparece nem entra na conta do grupo.
      and acesso.termo_assinado('comparacao_entre_pessoas', p.id)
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
  where p.chave_dp = any (p_pessoas) and acesso.termo_assinado('comparacao_entre_pessoas', p.id)
    and exists (select 1 from leitura x where x.cod = i.codigo and x.chave = any (p_pessoas))
  order by i.codigo, p.nome_exibicao;
end;
$$;

create or replace function api.linha_do_dia(p_pessoa text, p_dia date default null)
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
  if v_id is null or not acesso.termo_assinado('linha_do_dia_individual', v_id) then
    return;
  end if;
  perform acesso.registrar_leitura_sensivel(10, v_id);
  return query
  select t.trilha, t.estado, t.inicio, t.fim, t.fonte, t.gerado_em from medida.trecho_do_dia t
  where t.pessoa_id = v_id and t.dia = coalesce(p_dia, (clock_timestamp() at time zone 'America/Sao_Paulo')::date)
  order by t.inicio, t.trilha;
end;
$$;

create or replace function alerta.avaliar(p_agora timestamptz default null) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_hoje date := (v_agora at time zone 'America/Sao_Paulo')::date;
  v_r record;
  v_v record;
  v_bateu boolean;
  v_observado numeric;
  v_janela integer;
  v_aberta alerta.ocorrencia;
  v_desde timestamptz;
  v_id bigint;
  v_gravidade text;
  v_suprime text;
  v_vistos bigint[];
  v_idade integer;
  v_idade_padrao integer := config.valor_numerico('motor.idade_maxima_leitura_min')::integer;
  v_lacuna integer := config.valor_numerico('motor.confirmacao_lacuna_max_min')::integer;
  v_abertas integer := 0;
  v_encerradas integer := 0;
  v_avaliadas integer := 0;
begin
  perform ingestao.exigir_rotina();
  if not pg_try_advisory_xact_lock(hashtextextended('alerta.avaliar', 0)) then
    return jsonb_build_object('resultado', 'ocupada');
  end if;

  for v_r in
    select r.*, case when r.conta_casos then 0 else l.valor end as limite
    from alerta.regra r
    left join config.limite_alerta l on l.regra_codigo = r.codigo and l.nome_limite = 'limite principal'
    where r.ativa and r.indicador is not null and (r.conta_casos or l.valor is not null)
      and (r.chave_juridica is null or config.chave_ligada(r.chave_juridica))
  loop
    -- Regra de horário só vale dentro do expediente.
    if v_r.tipo = 'horario' and not alerta.em_horario_util(v_agora) then
      -- Fora do expediente nada é observado: a contagem da confirmação não atravessa a noite.
      delete from alerta.condicao_pendente c where c.regra = v_r.codigo;
      continue;
    end if;
    v_vistos := '{}';
    v_idade := coalesce((select l.valor::integer from config.limite_alerta l
                         where l.regra_codigo = v_r.codigo and l.nome_limite = 'idade máxima em minutos'), v_idade_padrao);
    for v_v in
      select distinct on (v.recorte_id) v.recorte_id, v.valor, v.gerado_em, v.estado, v.fonte, v.referencia_abrir, v.nivel, s.estado as saude
      from medida.valor_atual v
      join medida.recorte r on r.id = v.recorte_id and r.extras = '{}'
        -- Alerta sobre uma pessoa só nasce se ela assinou o termo que a chave exige.
        and (v_r.nivel <> 'pessoa' or acesso.termo_assinado(v_r.chave_juridica, (select p.id from nucleo.pessoa_ref p where p.chave_dp = r.pessoa)))
      left join ingestao.saude_fonte s on s.fonte = v.fonte
      where v.indicador = v_r.indicador and ((v_r.nivel = 'pessoa') = (v.nivel = 'pessoa')) and v.periodo_tipo not in ('trimestre', 'ano')
        -- Só o período corrente, do tipo da regra, e leitura dentro da idade máxima.
        and (v_r.periodo_tipo is null or v.periodo_tipo = v_r.periodo_tipo)
        and medida.periodo_vigente(v.periodo_tipo, v.periodo_inicio, v.periodo_fim, v_hoje)
        and v.gerado_em >= v_agora - make_interval(mins => v_idade)
      order by v.recorte_id, array_position(array['agora', 'dia', 'semana', 'mes'], v.periodo_tipo), v.gerado_em desc
    loop
      v_avaliadas := v_avaliadas + 1;
      -- Sem dado ou fonte muda: não dispara nem encerra.
      continue when v_v.valor is null or v_v.estado in ('sem_dado', 'aguardando_implantacao') or coalesce(v_v.saude, '') in ('muda', 'com_erro');
      v_vistos := v_vistos || v_v.recorte_id;

      if v_r.tipo = 'repeticao' and not v_r.conta_casos then
        -- N dias com ocorrência dentro de M dias (M em config.limite_alerta, "janela em dias"; padrão 10).
        select coalesce((select l.valor::integer from config.limite_alerta l where l.regra_codigo = v_r.codigo and l.nome_limite = 'janela em dias'), 10)
          into v_janela;
        select count(distinct s.dia) into v_observado from medida.serie_diaria s
        where s.periodo_tipo not in ('trimestre', 'ano') and s.indicador = v_r.indicador and s.recorte_id = v_v.recorte_id and s.dia > v_hoje - v_janela and s.valor > 0;
        v_bateu := v_observado >= v_r.limite;
      else
        v_observado := v_v.valor;
        v_bateu := alerta.compara(v_v.valor, v_r.comparacao, v_r.limite);
      end if;

      select o.* into v_aberta from alerta.ocorrencia o
      where o.regra = v_r.codigo and o.recorte_id = v_v.recorte_id and o.encerrada_em is null;

      if not v_bateu then
        delete from alerta.condicao_pendente c where c.regra = v_r.codigo and c.recorte_id = v_v.recorte_id;
        if v_aberta.id is not null then
          update alerta.ocorrencia o set encerrada_em = v_agora, atualizada_em = v_agora,
                 estado = case when o.estado = 'silencio' then 'silencio' else 'desfecho' end
          where o.id = v_aberta.id;
          v_encerradas := v_encerradas + 1;
        end if;
        continue;
      end if;

      if v_aberta.id is not null then
        -- Enquanto aberta, a supressão é revista (só cai ou troca de motivo: alerta que já valia não some) e a
        -- regra liberada tira a ocorrência do silêncio. Só leitura de hoje derruba a supressão: a condição
        -- vista ontem à noite, fora da escala, não vira aviso na manhã seguinte sem ser confirmada.
        update alerta.ocorrencia o set atualizada_em = v_agora, valor_observado = v_observado, limite_usado = v_r.limite,
               suprimida_por = case when o.suprimida_por is null then null
                                    when (v_v.gerado_em at time zone 'America/Sao_Paulo')::date < v_hoje then o.suprimida_por
                                    else alerta.contexto_suprime(o.regra, o.recorte_id, v_agora, v_observado) end,
               estado = case when o.estado = 'silencio' and not alerta.em_silencio(o.regra) then 'ativo' else o.estado end
        where o.id = v_aberta.id;
        v_id := v_aberta.id;
      else
        -- Confirmação por tempo, quando a ficha pede.
        if v_r.confirmacao_min is not null then
          insert into alerta.condicao_pendente as c (regra, recorte_id, desde, visto_em) values (v_r.codigo, v_v.recorte_id, v_agora, v_agora)
          on conflict (regra, recorte_id) do update set
            desde = case when c.visto_em < v_agora - make_interval(mins => v_lacuna) then v_agora else c.desde end,
            visto_em = v_agora
          returning c.desde into v_desde;
          continue when v_desde > v_agora - make_interval(mins => v_r.confirmacao_min);
        end if;
        v_suprime := alerta.contexto_suprime(v_r.codigo, v_v.recorte_id, v_agora, v_observado);
        v_gravidade := case
          when v_r.seguranca_fisica then 'critico'
          when v_r.quando_avisar = 'na_hora' and v_r.tipo = 'segundo_sinal' then 'resumo'
          when v_r.quando_avisar = 'na_hora' then 'critico'
          when v_r.quando_avisar = 'resumo_8h' then 'resumo'
          else 'painel' end;
        insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, aberta_em, atualizada_em, valor_observado, limite_usado,
                                       gravidade, estado, causa, referencia_abrir, fonte, suprimida_por)
        values (v_r.codigo, v_v.recorte_id, v_r.painel, v_v.nivel, v_agora, v_agora, v_observado, v_r.limite, v_gravidade,
                case when alerta.em_silencio(v_r.codigo) then 'silencio' else 'ativo' end,
                v_r.codigo, v_v.referencia_abrir, v_v.fonte, v_suprime)
        returning id into v_id;
        delete from alerta.condicao_pendente c where c.regra = v_r.codigo and c.recorte_id = v_v.recorte_id;
        v_abertas := v_abertas + 1;
      end if;

      if v_r.tipo = 'segundo_sinal' then
        perform alerta.buscar_segundo_sinal(v_id);
      end if;
      perform alerta.enfileirar(v_id);
    end loop;
    -- Recorte sem leitura válida nesta rodada: buraco de dado, a confirmação recomeça.
    delete from alerta.condicao_pendente c where c.regra = v_r.codigo and not (c.recorte_id = any (v_vistos));
  end loop;

  perform alerta.montar_atencao();
  return jsonb_build_object('resultado', 'ok', 'avaliadas', v_avaliadas, 'abertas', v_abertas, 'encerradas', v_encerradas);
end;
$$;

drop function api.administracao_chaves();
create function api.administracao_chaves()
returns table (codigo text, descricao text, ligada boolean, parecer_referencia text, parecer_data date, parecer_autor text,
               termo_ciencia_referencia text, termo_ciencia_data date, ligada_em timestamptz,
               assinaram integer, pessoas integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  return query
    select c.codigo, c.descricao, c.ligada, c.parecer_referencia, c.parecer_data, c.parecer_autor,
           c.termo_ciencia_referencia, c.termo_ciencia_data, c.ligada_em,
           -- Sem versão registrada ainda não há o que contar.
           case when c.termo_ciencia_referencia is not null then
             (select count(*)::integer from nucleo.pessoa_ref p where p.situacao <> 'desligado' and acesso.termo_assinado(c.codigo, p.id)) end,
           (select count(*)::integer from nucleo.pessoa_ref p where p.situacao <> 'desligado')
    from config.chave c order by c.codigo;
end;
$$;
revoke execute on function api.administracao_chaves() from public;
grant execute on function api.administracao_chaves() to authenticated;
