-- Etapa 214 · lote F7-3 · o canal de aviso anônimo (Q62, Q88): o painel mostra quantos avisos chegaram e como terminaram,
-- e nada que leve a quem avisou. O canal é do DP; só chegam mês, desfecho e quantidade, sem texto, hora ou setor.
-- Verificação: 20270119000000_canal_anonimo.verify.sql · Reversão: supabase/rollback/20270119000000_canal_anonimo.down.sql

create table medida.aviso_anonimo (
  mes date not null check (extract(day from mes) = 1),
  desfecho text not null check (desfecho in ('em_apuracao', 'procedente', 'improcedente', 'sem_apuracao')),
  quantidade integer not null check (quantidade between 0 and 100000),
  gerado_em timestamptz not null,
  primary key (mes, desfecho)
);
comment on table medida.aviso_anonimo is 'Contagem do canal anônimo por mês e desfecho, como o DP mandou. Não há coluna que identifique aviso nem pessoa.';
alter table medida.aviso_anonimo enable row level security;
grant select on table medida.aviso_anonimo to service_role;
create policy duas_etapas on medida.aviso_anonimo as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());

create function medida.sem_identidade(p_codigo text) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_codigo in ('P10.F3.I08', 'P11.F7.I10', 'P12.F8.I06'), false);
$$;
comment on function medida.sem_identidade(text) is 'Números do canal anônimo: só o total entra, sem pessoa, setor ou caso um por um.';
revoke execute on function medida.sem_identidade(text) from public;
grant execute on function medida.sem_identidade(text) to service_role;

create function medida.guardar_avisos(p_fonte text, p_execucao_id bigint, p_avisos jsonb, p_gerado_em timestamptz) returns integer
language plpgsql
set search_path = ''
as $$
declare
  v record;
  r jsonb;
  v_motivo text;
  v_n integer := 0;
begin
  if p_avisos is null then
    return 0;
  end if;
  for v in select e.item, e.indice from jsonb_array_elements(p_avisos) with ordinality e (item, indice) loop
    r := v.item;
    v_motivo := case
      when p_fonte <> 'dp' then 'dado_proibido'
      when jsonb_typeof(r) <> 'object' then 'esquema_invalido'
      when exists (select 1 from jsonb_object_keys(r) k where k not in ('mes', 'desfecho', 'quantidade')) then 'dado_proibido'
      when jsonb_typeof(r -> 'mes') is distinct from 'string' or r ->> 'mes' !~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
        or jsonb_typeof(r -> 'desfecho') is distinct from 'string'
        or jsonb_typeof(r -> 'quantidade') is distinct from 'number' or r ->> 'quantidade' !~ '^[0-9]{1,6}$' then 'esquema_invalido'
    end;
    if v_motivo is null then
      begin
        insert into medida.aviso_anonimo as a (mes, desfecho, quantidade, gerado_em)
        values (((r ->> 'mes') || '-01')::date, r ->> 'desfecho', (r ->> 'quantidade')::integer, p_gerado_em)
        on conflict (mes, desfecho) do update set quantidade = excluded.quantidade, gerado_em = excluded.gerado_em
        where a.gerado_em <= excluded.gerado_em;
        v_n := v_n + 1;
      exception
        when check_violation or data_exception then
          v_motivo := 'esquema_invalido';
      end;
    end if;
    if v_motivo is not null then
      insert into ingestao.rejeitado (fonte, execucao_id, indice, motivo, campo) values (p_fonte, p_execucao_id, v.indice, v_motivo, 'avisos_anonimos');
    end if;
  end loop;
  return v_n;
end;
$$;
revoke execute on function medida.guardar_avisos(text, bigint, jsonb, timestamptz) from public;

create function api.canal_anonimo(p_painel integer)
returns table (mes date, desfecho text, quantidade integer, gerado_em timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() or p_painel not in (10, 11, 12) or acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso ao canal de aviso' using errcode = '42501';
  end if;
  return query select a.mes, a.desfecho, a.quantidade, a.gerado_em from medida.aviso_anonimo a
  where a.mes > (date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo') - interval '12 months')::date
  order by a.mes desc, a.desfecho;
end;
$$;
comment on function api.canal_anonimo(integer) is 'Avisos do canal anônimo dos últimos 12 meses, por mês e desfecho. Nunca quem avisou.';
revoke execute on function api.canal_anonimo(integer) from public;
grant execute on function api.canal_anonimo(integer) to authenticated;

-- As três funções abaixo são as que estavam em vigor, só com o canal a mais.
create or replace function ingestao.validar_carga(carga jsonb, versao text)
returns table (indice integer, codigo text, aceito boolean, motivo text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tolerancia numeric;
  v_gerado timestamptz;
  v_item jsonb;
  v_n integer := 0;
  v_cod text;
  v_motivo text;
  v_unidade text;
  v_conhecido boolean;
  v_chave text;
  v_inicio date;
  v_fim date;
begin
  perform ingestao.exigir_rotina();

  if versao is null or versao !~ '^1(\.[0-9]+)?$' or carga is null or jsonb_typeof(carga) <> 'object' then
    return query select 0, null::text, false, 'esquema_invalido'::text;
    return;
  end if;
  if exists (select 1 from jsonb_object_keys(carga) k
             where k not in ('contrato_versao', 'fonte', 'gerado_em', 'sinal_de_vida', 'data_de_estreia', 'itens', 'dimensoes', 'previsoes', 'acertos', 'cadastros', 'casos', 'enderecos', 'avisos_anonimos')) then
    return query select 0, null::text, false, 'dado_proibido'::text;
    return;
  end if;
  v_gerado := ingestao.instante(carga ->> 'gerado_em');
  if jsonb_typeof(carga -> 'contrato_versao') is distinct from 'string'
     or (carga ->> 'contrato_versao') !~ '^1(\.[0-9]+)?$'
     or jsonb_typeof(carga -> 'fonte') is distinct from 'string'
     or (carga ->> 'fonte') !~ '^[a-z0-9]+$'
     or jsonb_typeof(carga -> 'gerado_em') is distinct from 'string' or v_gerado is null
     or jsonb_typeof(carga -> 'sinal_de_vida') is distinct from 'string'
     or ingestao.instante(carga ->> 'sinal_de_vida') is null
     or jsonb_typeof(carga -> 'itens') is distinct from 'array'
     or (carga ? 'dimensoes' and jsonb_typeof(carga -> 'dimensoes') <> 'array')
     or (carga ? 'previsoes' and jsonb_typeof(carga -> 'previsoes') <> 'array')
     or (carga ? 'acertos' and jsonb_typeof(carga -> 'acertos') <> 'array')
     or (carga ? 'cadastros' and jsonb_typeof(carga -> 'cadastros') <> 'object')
     or (carga ? 'casos' and jsonb_typeof(carga -> 'casos') <> 'array')
     or (carga ? 'enderecos' and jsonb_typeof(carga -> 'enderecos') <> 'object')
     or (carga ? 'avisos_anonimos' and jsonb_typeof(carga -> 'avisos_anonimos') <> 'array')
     or (carga ? 'data_de_estreia' and jsonb_typeof(carga -> 'data_de_estreia') <> 'null'
         and (jsonb_typeof(carga -> 'data_de_estreia') <> 'string'
              or (carga ->> 'data_de_estreia') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
              or ingestao.dia_do_periodo(carga ->> 'data_de_estreia') is null)) then
    return query select 0, null::text, false, 'esquema_invalido'::text;
    return;
  end if;

  v_tolerancia := config.valor_numerico('ingestao.relogio_futuro_tolerancia_s');
  if v_tolerancia is null then
    raise exception 'parâmetro ingestao.relogio_futuro_tolerancia_s ausente em config.parametro';
  end if;
  if v_gerado > clock_timestamp() + make_interval(secs => v_tolerancia::double precision) then
    return query select 0, null::text, false, 'relogio_no_futuro'::text;
    return;
  end if;

  for v_item in select e.valor from jsonb_array_elements(carga -> 'itens') as e(valor) loop
    v_n := v_n + 1;
    v_motivo := null;
    v_cod := case when jsonb_typeof(v_item) = 'object' and jsonb_typeof(v_item -> 'codigo') = 'string'
                  then v_item ->> 'codigo' end;

    if jsonb_typeof(v_item) <> 'object' then
      v_motivo := 'esquema_invalido';
    elsif exists (select 1 from jsonb_object_keys(v_item) k
                  where k not in ('codigo', 'recorte', 'periodo', 'valor', 'unidade', 'n_amostra', 'referencia_abrir'))
       or (jsonb_typeof(v_item -> 'recorte') = 'object' and exists (
             select 1 from jsonb_object_keys(v_item -> 'recorte') k
             where k not in ('empresa', 'unidade', 'setor', 'pessoa', 'cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'etapa', 'turno', 'cargo')))
       or (jsonb_typeof(v_item -> 'periodo') = 'object' and exists (
             select 1 from jsonb_object_keys(v_item -> 'periodo') k where k not in ('tipo', 'inicio', 'fim')))
       -- O canal anônimo é só o total: por pessoa, setor ou outro detalhe, daria para achar quem avisou (Q62).
       or (medida.sem_identidade(v_cod) and jsonb_typeof(v_item -> 'recorte') = 'object' and exists (
             select 1 from jsonb_each(v_item -> 'recorte') r where r.key <> 'empresa' and jsonb_typeof(r.value) <> 'null')) then
      v_motivo := 'dado_proibido';
    else
      v_inicio := ingestao.dia_do_periodo(v_item #>> '{periodo,inicio}');
      v_fim := ingestao.dia_do_periodo(v_item #>> '{periodo,fim}');
      if v_cod is null or v_cod !~ '^P[0-9]{2}\.(F[0-9]+\.I[0-9]{2}|E\.[0-9]{2})$'
         or jsonb_typeof(v_item -> 'recorte') is distinct from 'object'
         or exists (select 1 from jsonb_each(v_item -> 'recorte') r
                    where jsonb_typeof(r.value) not in ('null', 'string') or (r.value #>> '{}') = '' or char_length(r.value #>> '{}') > 120)
         or jsonb_typeof(v_item -> 'periodo') is distinct from 'object'
         or coalesce(v_item #>> '{periodo,tipo}', '') not in ('agora', 'dia', 'semana', 'mes', 'trimestre', 'ano')
         or jsonb_typeof(v_item #> '{periodo,inicio}') is distinct from 'string'
         or jsonb_typeof(v_item #> '{periodo,fim}') is distinct from 'string'
         or v_inicio is null or v_fim is null or v_fim < v_inicio
         or not (v_item ? 'valor') or jsonb_typeof(v_item -> 'valor') not in ('number', 'null')
         or jsonb_typeof(v_item -> 'unidade') is distinct from 'string' or btrim(v_item ->> 'unidade') = ''
         or (v_item ? 'n_amostra' and jsonb_typeof(v_item -> 'n_amostra') <> 'null'
             and (jsonb_typeof(v_item -> 'n_amostra') <> 'number' or (v_item ->> 'n_amostra') !~ '^[0-9]{1,9}$'))
         or (v_item ? 'referencia_abrir' and jsonb_typeof(v_item -> 'referencia_abrir') <> 'null'
             and (jsonb_typeof(v_item -> 'referencia_abrir') <> 'string'
                  or (v_item ->> 'referencia_abrir') !~ '^https://')) then
        v_motivo := 'esquema_invalido';
      else
        select true, i.unidade into v_conhecido, v_unidade
        from medida.indicador i where i.codigo = v_cod and i.ativo;
        if v_conhecido is not true then
          v_motivo := 'codigo_desconhecido';
        elsif v_unidade is not null and v_unidade <> (v_item ->> 'unidade') then
          v_motivo := 'unidade_divergente';
        end if;
        v_conhecido := null;
        v_unidade := null;
      end if;
    end if;

    return query select v_n, v_cod, v_motivo is null, v_motivo;
  end loop;
end;
$$;

create or replace function medida.guardar_casos(p_fonte text, p_execucao_id bigint, p_casos jsonb, p_gerado_em timestamptz) returns integer
language plpgsql
set search_path = ''
as $$
declare
  v record;
  r jsonb;
  v_motivo text;
  v_campo text;
  v_quando timestamptz;
  v_dia date;
  v_dona text;
  v_n integer := 0;
  v_mudou integer;
  c_campos constant jsonb := '{"codigo":"string","chave":"string","quando":"string","aberto":"boolean","pessoa":"string","cliente":"string","tipo":"string","valor":"number","unidade":"string","referencia_abrir":"string","removido":"boolean"}';
begin
  if p_casos is null then
    return 0;
  end if;
  for v in select e.item, e.indice from jsonb_array_elements(p_casos) with ordinality e (item, indice) loop
    r := v.item;
    v_campo := 'casos';
    v_motivo := case
      when jsonb_typeof(r) <> 'object' then 'esquema_invalido'
      when exists (select 1 from jsonb_object_keys(r) k where not c_campos ? k) then 'dado_proibido'
      when exists (select 1 from jsonb_each(r) e where jsonb_typeof(e.value) not in ('null', c_campos ->> e.key)
                     or (jsonb_typeof(e.value) = 'string' and (btrim(e.value #>> '{}') = '' or char_length(e.value #>> '{}') > case e.key when 'referencia_abrir' then 500 else 120 end))) then 'esquema_invalido'
    end;
    if v_motivo is null then
      -- Dia sem hora vale o meio-dia de São Paulo; instante sem fuso é recusado.
      v_quando := case when r ->> 'quando' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
                       then (ingestao.dia_do_periodo(r ->> 'quando') + time '12:00') at time zone 'America/Sao_Paulo'
                       else ingestao.instante(r ->> 'quando') end;
      v_dia := (v_quando at time zone 'America/Sao_Paulo')::date;
      select i.fonte, i.codigo into v_dona, v_campo from medida.indicador i where i.codigo = r ->> 'codigo' and i.ativo;
      if v_campo is null then
        v_motivo := 'codigo_desconhecido';
      elsif v_dona is not null and v_dona <> p_fonte then
        v_motivo := 'dado_proibido';
      elsif medida.sem_identidade(r ->> 'codigo') then
        v_motivo := 'dado_proibido';
      elsif v_quando is null or r ->> 'chave' is null then
        v_motivo := 'esquema_invalido';
      elsif r ->> 'pessoa' is not null and not exists (select 1 from nucleo.pessoa_ref p where p.chave_dp = r ->> 'pessoa') then
        v_motivo := 'chave_nao_casa';
      end if;
      v_campo := case v_motivo when 'chave_nao_casa' then 'casos.pessoa' else 'casos' end;
    end if;
    if v_motivo is null then
      begin
        insert into medida.caso as c (fonte, indicador, chave, quando, dia, aberto, pessoa, cliente, tipo, valor, unidade, referencia_abrir, removido_em, gerado_em)
        values (p_fonte, r ->> 'codigo', r ->> 'chave', v_quando, v_dia, coalesce((r ->> 'aberto')::boolean, false), r ->> 'pessoa', r ->> 'cliente', r ->> 'tipo',
                (r ->> 'valor')::numeric, r ->> 'unidade', r ->> 'referencia_abrir', case when (r ->> 'removido')::boolean then p_gerado_em end, p_gerado_em)
        on conflict (fonte, indicador, chave) do update set quando = excluded.quando, dia = excluded.dia, aberto = excluded.aberto, pessoa = excluded.pessoa,
          cliente = excluded.cliente, tipo = excluded.tipo, valor = excluded.valor, unidade = excluded.unidade, referencia_abrir = excluded.referencia_abrir,
          removido_em = excluded.removido_em, gerado_em = excluded.gerado_em
        where c.gerado_em <= excluded.gerado_em
          and (c.quando, c.aberto, c.pessoa, c.cliente, c.tipo, c.valor, c.unidade, c.referencia_abrir, c.removido_em is null)
              is distinct from (excluded.quando, excluded.aberto, excluded.pessoa, excluded.cliente, excluded.tipo, excluded.valor, excluded.unidade, excluded.referencia_abrir, excluded.removido_em is null);
        get diagnostics v_mudou = row_count;
        v_n := v_n + v_mudou;
      exception
        when check_violation or not_null_violation or data_exception then
          v_motivo := 'esquema_invalido';
      end;
    end if;
    if v_motivo is not null then
      insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo, campo)
      values (p_fonte, p_execucao_id, v.indice, case when jsonb_typeof(r) = 'object' then left(r ->> 'codigo', 60) end, v_motivo, v_campo);
    end if;
  end loop;
  return v_n;
end;
$$;

create or replace function ingestao.processar_carga(p_execucao_id bigint) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_coleta ingestao.execucao_coleta;
  v_carga jsonb;
  v_versao text;
  v_total integer := 0;
  v_aceitos integer := 0;
  v_rejeitados integer := 0;
  v_gerado timestamptz;
  v_linha record;
  v_desfecho text;
  v_motivo_geral text;
  v_campo_geral text;
  v_cadastrou boolean := false;
begin
  perform ingestao.exigir_rotina();

  select e.* into v_coleta from ingestao.execucao_coleta e
  where e.id = p_execucao_id and e.resultado = 'pendente' and e.respondida_em is not null and e.status_http = 200
  for update;
  if not found then
    return null;
  end if;

  select ingestao.json_ou_nulo(r.content) into v_carga from net._http_response r where r.id = v_coleta.pedido_net_id;
  delete from net._http_response r where r.id = v_coleta.pedido_net_id;

  -- Erro que ninguém previu fica nesta leitura: sem isto, ele abortava a rotina e parava a coleta de todos os sistemas.
  begin

  if v_carga is null or jsonb_typeof(v_carga) <> 'object' then
    update ingestao.execucao_coleta e
    set resultado = 'contrato_invalido', itens_aceitos = 0, itens_rejeitados = 0, erro = 'a resposta não é um objeto JSON'
    where e.id = v_coleta.id;
    insert into ingestao.rejeitado (fonte, execucao_id, motivo) values (v_coleta.fonte, v_coleta.id, 'esquema_invalido');
    return 'contrato_invalido';
  end if;

  if jsonb_typeof(v_carga -> 'itens') = 'array' then
    v_total := jsonb_array_length(v_carga -> 'itens');
  end if;
  v_versao := split_part(coalesce(v_carga ->> 'contrato_versao', ''), '.', 1);
  v_gerado := ingestao.instante(v_carga ->> 'gerado_em');

  -- Versão que esta fonte não tem vigente, ou carga que diz ser de outra fonte: nada é aceito.
  if not exists (
    select 1 from ingestao.contrato c
    where c.fonte = v_coleta.fonte and c.versao = v_versao
      and c.vigente_desde <= current_date and (c.vigente_ate is null or c.vigente_ate >= current_date)
  ) then
    v_motivo_geral := 'esquema_invalido';
    v_campo_geral := 'contrato_versao';
  elsif (v_carga ->> 'fonte') is distinct from v_coleta.fonte then
    v_motivo_geral := 'esquema_invalido';
    v_campo_geral := 'fonte';
  else
    for v_linha in select v.indice, v.codigo, v.aceito, v.motivo from ingestao.validar_carga(v_carga, v_versao) v loop
      if v_linha.indice = 0 then
        v_motivo_geral := v_linha.motivo;
        exit;
      end if;
      if not v_cadastrou then
        -- Antes dos números: quem entra no cadastro nesta leitura já casa com os itens dela.
        perform nucleo.guardar_cadastros(v_coleta.fonte, v_coleta.id, v_carga -> 'cadastros', v_gerado);
        v_cadastrou := true;
      end if;
      if v_linha.aceito then
        v_desfecho := ingestao.aceitar_item(v_coleta.fonte, v_coleta.id, (v_carga -> 'itens') -> (v_linha.indice - 1), v_gerado);
        if v_desfecho is null or v_desfecho = 'repetido' then
          -- Repetição já conhecida cumpre o contrato e não entra de novo na fila: conta como aceita.
          v_aceitos := v_aceitos + 1;
        else
          v_rejeitados := v_rejeitados + 1;
          insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo, campo)
          values (v_coleta.fonte, v_coleta.id, v_linha.indice, v_linha.codigo,
                  split_part(v_desfecho, ':', 1), nullif(split_part(v_desfecho, ':', 2), ''));
        end if;
      else
        v_rejeitados := v_rejeitados + 1;
        insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo)
        values (v_coleta.fonte, v_coleta.id, v_linha.indice, left(v_linha.codigo, 60), v_linha.motivo);
      end if;
    end loop;
  end if;

  if v_motivo_geral is not null then
    -- Uma linha de recusa para a leitura inteira; a contagem diz quantos itens ficaram de fora.
    insert into ingestao.rejeitado (fonte, execucao_id, motivo, campo)
    values (v_coleta.fonte, v_coleta.id, v_motivo_geral, v_campo_geral);
    update ingestao.execucao_coleta e
    set resultado = 'contrato_invalido', contrato_versao = left(v_carga ->> 'contrato_versao', 20),
        itens_aceitos = 0, itens_rejeitados = v_total, erro = 'leitura recusada: ' || v_motivo_geral
    where e.id = v_coleta.id;
    return 'contrato_invalido';
  end if;

  if not v_cadastrou then
    perform nucleo.guardar_cadastros(v_coleta.fonte, v_coleta.id, v_carga -> 'cadastros', v_gerado);
  end if;
  perform medida.guardar_casos(v_coleta.fonte, v_coleta.id, v_carga -> 'casos', v_gerado);
  perform ingestao.guardar_enderecos(v_coleta.fonte, v_coleta.id, v_carga -> 'enderecos', v_gerado);
  perform medida.guardar_avisos(v_coleta.fonte, v_coleta.id, v_carga -> 'avisos_anonimos', v_gerado);
  perform ingestao.guardar_dimensoes(v_coleta.fonte, v_coleta.id, v_carga -> 'dimensoes', v_gerado);
  perform previsao.guardar_livro(v_coleta.fonte, v_coleta.id, v_carga -> 'previsoes', v_carga -> 'acertos', v_gerado);

  update ingestao.execucao_coleta e
  set resultado = 'ok', contrato_versao = v_carga ->> 'contrato_versao', gerado_em = v_gerado,
      sinal_de_vida = ingestao.instante(v_carga ->> 'sinal_de_vida'),
      itens_aceitos = v_aceitos, itens_rejeitados = v_rejeitados
  where e.id = v_coleta.id;
  return 'ok';
  exception when others then
    -- Só o código do erro: a mensagem pode repetir o que veio na resposta.
    update ingestao.execucao_coleta e
    set resultado = 'contrato_invalido', itens_aceitos = 0, itens_rejeitados = v_total, erro = 'falha ao processar (' || sqlstate || ')'
    where e.id = v_coleta.id;
    insert into ingestao.rejeitado (fonte, execucao_id, motivo, campo) values (v_coleta.fonte, v_coleta.id, 'esquema_invalido', 'falha_interna');
    return 'contrato_invalido';
  end;
end;
$$;
