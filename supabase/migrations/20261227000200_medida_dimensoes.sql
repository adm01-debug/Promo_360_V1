-- Etapa 106 · lote F4-6 · os filtros além de empresa/departamento/pessoa: catálogo de dimensões, quais valem em cada
-- painel, o recorte aceitando a dimensão, os rótulos que chegam na carga (contrato indicadores-360 1.1) e o motor
-- separando o total do detalhamento. Cadastro continua no sistema dono: aqui só chave e rótulo recebidos.
-- Verificação: 20261227000200_medida_dimensoes.verify.sql · Reversão: supabase/rollback/20261227000200_medida_dimensoes.down.sql

create table medida.dimensao (
  codigo text primary key,
  nome text not null,
  dono text not null
);
comment on table medida.dimensao is 'Os filtros do painel e o sistema dono de cada um.';
create table medida.dimensao_painel (
  painel integer not null check (painel between 1 and 13),
  dimensao text not null references medida.dimensao (codigo),
  primary key (painel, dimensao)
);
comment on table medida.dimensao_painel is 'Quais filtros valem em cada painel (fichas, "Recortes e níveis").';
create table medida.opcao_dimensao (
  dimensao text not null references medida.dimensao (codigo),
  chave text not null check (chave = btrim(chave) and char_length(chave) between 1 and 120),
  rotulo text not null check (char_length(btrim(rotulo)) between 1 and 120),
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  gerado_em timestamptz not null,
  primary key (dimensao, chave)
);
comment on table medida.opcao_dimensao is 'Chave e rótulo de cada opção de filtro que não vem do núcleo, como a fonte mandou. Não é cadastro.';
alter table medida.dimensao enable row level security;
alter table medida.dimensao_painel enable row level security;
alter table medida.opcao_dimensao enable row level security;
grant select on table medida.dimensao, medida.dimensao_painel, medida.opcao_dimensao to authenticated, service_role;
create policy duas_etapas on medida.dimensao as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on medida.dimensao_painel as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on medida.opcao_dimensao as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on medida.dimensao for select to authenticated using (acesso.usuario_ativo());
create policy leitura on medida.dimensao_painel for select to authenticated using (acesso.usuario_ativo());
create policy leitura_por_painel on medida.opcao_dimensao for select to authenticated
  using (exists (select 1 from medida.dimensao_painel p where p.dimensao = opcao_dimensao.dimensao and acesso.pode_ver_painel(p.painel)));

insert into medida.dimensao (codigo, nome, dono) values
  ('empresa', 'Empresa emissora', 'finance'),
  ('unidade', 'Unidade', 'dp'),
  ('departamento', 'Departamento', 'dp'),
  ('pessoa', 'Pessoa', 'dp'),
  ('cargo', 'Cargo e função', 'dp'),
  ('turno', 'Turno', 'dp'),
  ('cliente', 'Cliente', 'singu'),
  ('ramo', 'Ramo de atividade', 'singu'),
  ('produto', 'Produto, categoria ou material', 'gifts'),
  ('fornecedor', 'Fornecedor', 'singu'),
  ('pedido', 'Pedido', 'champions'),
  ('canal', 'Canal', 'zapp'),
  ('tecnica', 'Técnica de gravação', 'fast'),
  ('maquina', 'Máquina', 'fast'),
  ('transportadora', 'Transportadora', 'singu'),
  ('rota', 'Rota ou destino', 'loggi'),
  ('camera', 'Câmera ou zona', 'visao'),
  ('sistema', 'Sistema', 'promo360');
insert into medida.dimensao_painel (dimensao, painel)
select d, unnest(p) from (values
  ('empresa', array[1,2,3,4,5,6,7,8,9,10]),
  ('unidade', array[5,6,7,8,10,11,12]),
  ('departamento', array[1,2,3,4,5,6,7,8,9,10,11,12,13]),
  ('pessoa', array[1,2,3,4,5,6,7,8,9,10,11,12,13]),
  ('cargo', array[10,11,12]),
  ('turno', array[10,12]),
  ('cliente', array[1,2,3,4,6,7,8,9]),
  ('ramo', array[1,2,3,4,6,7,8,9]),
  ('produto', array[2,3,5,6,7]),
  ('fornecedor', array[1,2,3,4,5,6,8,9]),
  ('pedido', array[1,2,3,4,5,6,7,8,9,12]),
  ('canal', array[2,9,11]),
  ('tecnica', array[2,3,7]),
  ('maquina', array[7]),
  ('transportadora', array[1,3,8,12]),
  ('rota', array[3,8]),
  ('camera', array[12]),
  ('sistema', array[13])) x (d, p);

-- O recorte aceita as demais dimensões. Vazio = total.
create function medida.extras_validas(p jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p) = 'object' and not exists (
    select 1 from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}' end) e
    where e.key <> all (array['fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'turno', 'cargo']) or jsonb_typeof(e.value) <> 'string' or char_length(e.value #>> '{}') not between 1 and 120);
$$;
revoke execute on function medida.extras_validas(jsonb) from public;
grant execute on function medida.extras_validas(jsonb) to service_role;
alter table medida.recorte add column extras jsonb not null default '{}' check (medida.extras_validas(extras));
comment on column medida.recorte.extras is 'Dimensões além das colunas (fornecedor, canal, cargo…). Vazio = número sem detalhamento.';
alter table medida.recorte drop constraint recorte_unico,
  add constraint recorte_unico unique nulls not distinct (empresa, unidade, setor, pessoa, cliente, ramo, produto, extras);
drop function medida.obter_recorte(text, text, text, text, text, text, text);
create function medida.obter_recorte(
  p_empresa text default null, p_setor text default null, p_pessoa text default null,
  p_cliente text default null, p_ramo text default null, p_produto text default null,
  p_unidade text default null, p_extras jsonb default '{}'
) returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_empresa text := coalesce(nullif(btrim(p_empresa), ''), 'todas');
  v_nivel text := case when p_pessoa is not null then 'pessoa' when p_setor is not null then 'departamento' else 'empresa' end;
  v_id bigint;
begin
  perform ingestao.exigir_rotina();
  if v_empresa <> 'todas' and not exists (select 1 from nucleo.empresa_emissora e where e.chave_origem = v_empresa) then
    raise exception 'empresa fora do núcleo' using errcode = '23503', column = 'empresa';
  end if;
  if p_unidade is not null and not exists (select 1 from nucleo.unidade u where u.chave_origem = p_unidade) then
    raise exception 'unidade fora do núcleo' using errcode = '23503', column = 'unidade';
  end if;
  if p_setor is not null and not exists (select 1 from nucleo.setor s where s.chave_origem = p_setor) then
    raise exception 'setor fora do núcleo' using errcode = '23503', column = 'setor';
  end if;
  if p_pessoa is not null and not exists (select 1 from nucleo.pessoa_ref p where p.chave_dp = p_pessoa) then
    raise exception 'pessoa fora do núcleo' using errcode = '23503', column = 'pessoa';
  end if;

  if p_extras ? 'cargo' and not exists (select 1 from nucleo.cargo c where c.chave_origem = p_extras ->> 'cargo') then
    raise exception 'cargo fora do núcleo' using errcode = '23503', column = 'cargo';
  end if;

  select r.id into v_id from medida.recorte r
  where r.empresa = v_empresa and r.unidade is not distinct from p_unidade and r.setor is not distinct from p_setor
    and r.pessoa is not distinct from p_pessoa and r.cliente is not distinct from p_cliente
    and r.ramo is not distinct from p_ramo and r.produto is not distinct from p_produto and r.extras = coalesce(p_extras, '{}');
  if v_id is null then
    insert into medida.recorte (nivel, empresa, unidade, setor, pessoa, cliente, ramo, produto, extras)
    values (v_nivel, v_empresa, p_unidade, p_setor, p_pessoa, p_cliente, p_ramo, p_produto, coalesce(p_extras, '{}'))
    on conflict on constraint recorte_unico do update set empresa = excluded.empresa
    returning id into v_id;
  end if;
  return v_id;
end;
$$;
comment on function medida.obter_recorte(text, text, text, text, text, text, text, jsonb) is
  'Cria ou devolve o recorte. Recusa (23503) empresa, unidade, setor, pessoa ou cargo que não exista no núcleo. Só a rotina chama.';
revoke execute on function medida.obter_recorte(text, text, text, text, text, text, text, jsonb) from public;
grant execute on function medida.obter_recorte(text, text, text, text, text, text, text, jsonb) to service_role;

-- As dimensões extras de um recorte vindo do contrato.
create function medida.extras_de(p jsonb) returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}') from jsonb_each(coalesce(p, '{}')) e
  where e.key = any (array['fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'turno', 'cargo']) and jsonb_typeof(e.value) = 'string' and e.value #>> '{}' <> '';
$$;
revoke execute on function medida.extras_de(jsonb) from public;
grant execute on function medida.extras_de(jsonb) to service_role;

-- Rótulos de opção que vieram na carga. Entrada fora do formato é recusada sozinha; nada é corrigido.
create function ingestao.guardar_dimensoes(p_fonte text, p_execucao_id bigint, p_lista jsonb, p_gerado_em timestamptz) returns integer
language plpgsql
set search_path = ''
as $$
declare
  v jsonb;
  v_motivo text;
  v_n integer := 0;
begin
  if jsonb_typeof(p_lista) is distinct from 'array' then
    return 0;
  end if;
  for v in select e from jsonb_array_elements(p_lista) e loop
    v_motivo := case
      when jsonb_typeof(v) <> 'object' then 'esquema_invalido'
      when exists (select 1 from jsonb_object_keys(v) k where k not in ('dimensao', 'chave', 'rotulo')) then 'dado_proibido'
      when coalesce(v ->> 'dimensao', '') <> all (array['cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'turno'])
        or jsonb_typeof(v -> 'chave') is distinct from 'string' or jsonb_typeof(v -> 'rotulo') is distinct from 'string'
        or v ->> 'chave' <> btrim(v ->> 'chave') or char_length(v ->> 'chave') not between 1 and 120
        or char_length(btrim(v ->> 'rotulo')) not between 1 and 120 then 'esquema_invalido' end;
    if v_motivo is not null then
      insert into ingestao.rejeitado (fonte, execucao_id, motivo, campo) values (p_fonte, p_execucao_id, v_motivo, 'dimensoes');
      continue;
    end if;
    insert into medida.opcao_dimensao as o (dimensao, chave, rotulo, fonte, gerado_em)
    values (v ->> 'dimensao', v ->> 'chave', btrim(v ->> 'rotulo'), p_fonte, p_gerado_em)
    on conflict (dimensao, chave) do update set rotulo = excluded.rotulo, fonte = excluded.fonte, gerado_em = excluded.gerado_em
    where o.gerado_em <= excluded.gerado_em;
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
comment on function ingestao.guardar_dimensoes(text, bigint, jsonb, timestamptz) is 'Grava chave e rótulo das opções de filtro mandadas pela fonte.';
revoke execute on function ingestao.guardar_dimensoes(text, bigint, jsonb, timestamptz) from public;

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
             where k not in ('contrato_versao', 'fonte', 'gerado_em', 'sinal_de_vida', 'data_de_estreia', 'itens', 'dimensoes')) then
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
             where k not in ('empresa', 'unidade', 'setor', 'pessoa', 'cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'turno', 'cargo')))
       or (jsonb_typeof(v_item -> 'periodo') = 'object' and exists (
             select 1 from jsonb_object_keys(v_item -> 'periodo') k where k not in ('tipo', 'inicio', 'fim'))) then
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

create or replace function ingestao.recorte_resolvido(p_fonte text, p_recorte jsonb) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_tipo text;
  v_valor text;
  v_mestra text;
  v_saida jsonb := jsonb_build_object(
    'empresa', p_recorte -> 'empresa', 'setor', p_recorte -> 'setor', 'pessoa', p_recorte -> 'pessoa',
    'cliente', p_recorte -> 'cliente', 'ramo', p_recorte -> 'ramo', 'produto', p_recorte -> 'produto')
    -- Só entram quando vieram: a chave de repetição dos itens antigos não muda.
    || jsonb_strip_nulls(jsonb_build_object('unidade', p_recorte -> 'unidade', 'fornecedor', p_recorte -> 'fornecedor', 'pedido', p_recorte -> 'pedido', 'canal', p_recorte -> 'canal', 'tecnica', p_recorte -> 'tecnica', 'maquina', p_recorte -> 'maquina', 'transportadora', p_recorte -> 'transportadora', 'rota', p_recorte -> 'rota', 'camera', p_recorte -> 'camera', 'sistema', p_recorte -> 'sistema', 'turno', p_recorte -> 'turno', 'cargo', p_recorte -> 'cargo'));
begin
  foreach v_tipo in array array['empresa', 'pessoa', 'cliente', 'pedido'] loop
    v_valor := p_recorte ->> v_tipo;
    continue when v_valor is null;
    v_mestra := ingestao.resolver_chave(v_tipo, p_fonte, v_valor);
    if v_mestra is null then
      return jsonb_build_object('chave_nao_casa', v_tipo);
    end if;
    if p_fonte = ingestao.dono_da_chave(v_tipo) and char_length(v_mestra) <= 120 and v_mestra = btrim(v_mestra) then
      insert into ingestao.mapa_chave (tipo, fonte, chave_na_fonte, chave_mestra, origem)
      values (v_tipo, p_fonte, v_mestra, v_mestra, 'dono')
      on conflict do nothing;
    end if;
    v_saida := jsonb_set(v_saida, array[v_tipo], to_jsonb(v_mestra));
  end loop;
  return v_saida;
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

  perform ingestao.guardar_dimensoes(v_coleta.fonte, v_coleta.id, v_carga -> 'dimensoes', v_gerado);

  update ingestao.execucao_coleta e
  set resultado = 'ok', contrato_versao = v_carga ->> 'contrato_versao', gerado_em = v_gerado,
      sinal_de_vida = ingestao.instante(v_carga ->> 'sinal_de_vida'),
      itens_aceitos = v_aceitos, itens_rejeitados = v_rejeitados
  where e.id = v_coleta.id;
  return 'ok';
end;
$$;

create or replace function medida.gravar_lote(p_itens jsonb default null, p_limite integer default 5000) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item record;
  v_el jsonb;
  v_recorte bigint;
  v_gravados integer := 0;
begin
  perform ingestao.exigir_rotina();

  if p_itens is not null then
    if jsonb_typeof(p_itens) <> 'array' then
      raise exception 'p_itens tem de ser uma lista' using errcode = '22023';
    end if;
    for v_el in select e from jsonb_array_elements(p_itens) e loop
      v_recorte := medida.obter_recorte(v_el #>> '{recorte,empresa}', v_el #>> '{recorte,setor}', v_el #>> '{recorte,pessoa}',
        v_el #>> '{recorte,cliente}', v_el #>> '{recorte,ramo}', v_el #>> '{recorte,produto}',
        v_el #>> '{recorte,unidade}', medida.extras_de(v_el -> 'recorte'));
      if medida.gravar_valor(v_el ->> 'codigo', v_recorte, v_el #>> '{periodo,tipo}',
           ingestao.dia_do_periodo(v_el #>> '{periodo,inicio}'), ingestao.dia_do_periodo(v_el #>> '{periodo,fim}'),
           (v_el ->> 'valor')::numeric, (v_el ->> 'n_amostra')::integer, v_el ->> 'unidade', v_el ->> 'fonte',
           (v_el ->> 'gerado_em')::timestamptz, v_el ->> 'referencia_abrir') then
        v_gravados := v_gravados + 1;
      end if;
    end loop;
    return v_gravados;
  end if;

  for v_item in
    select a.* from ingestao.item_aceito a
    where a.aplicado_em is null order by a.id limit greatest(p_limite, 0)
    for update skip locked
  loop
    begin
      v_recorte := medida.obter_recorte(v_item.recorte ->> 'empresa', v_item.recorte ->> 'setor', v_item.recorte ->> 'pessoa',
        v_item.recorte ->> 'cliente', v_item.recorte ->> 'ramo', v_item.recorte ->> 'produto',
        v_item.recorte ->> 'unidade', medida.extras_de(v_item.recorte));
    exception when foreign_key_violation then
      update ingestao.item_aceito a set aplicado_em = clock_timestamp(), recusa_motor = 'chave_nao_casa' where a.id = v_item.id;
      continue;
    end;
    if medida.gravar_valor(v_item.codigo, v_recorte, v_item.periodo ->> 'tipo',
         ingestao.dia_do_periodo(v_item.periodo ->> 'inicio'), ingestao.dia_do_periodo(v_item.periodo ->> 'fim'),
         v_item.valor, v_item.n_amostra, v_item.unidade, v_item.fonte, v_item.gerado_em, v_item.referencia_abrir) then
      v_gravados := v_gravados + 1;
    end if;
    update ingestao.item_aceito a set aplicado_em = clock_timestamp() where a.id = v_item.id;
  end loop;
  return v_gravados;
end;
$$;

create or replace function medida.consolidar(p_desde timestamptz) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_g record;
  v_n integer := 0;
begin
  perform ingestao.exigir_rotina();

  -- 1. Subida de nível: pessoa → departamento (setor da pessoa no núcleo).
  for v_g in
    select v.indicador, v.periodo_tipo, min(v.periodo_inicio) as inicio, max(v.periodo_fim) as fim, r.empresa, s.chave_origem as setor,
           r.cliente, r.ramo, r.produto, r.unidade, r.extras, sum(v.valor) as valor, sum(v.n_amostra)::integer as n,
           min(v.gerado_em) as gerado_em, case when count(distinct v.fonte) = 1 then min(v.fonte) else 'promo360' end as fonte,
           min(v.unidade) as unidade
    from medida.valor_atual v
    join medida.indicador i on i.codigo = v.indicador and i.tipo_agregacao in ('soma', 'contagem')
    join medida.recorte r on r.id = v.recorte_id and r.nivel = 'pessoa'
    join nucleo.pessoa_ref p on p.chave_dp = r.pessoa
    join nucleo.setor s on s.id = p.setor_id
    where v.valor is not null and (v.periodo_tipo not in ('trimestre', 'ano') or v.origem = 'fonte')
    group by v.indicador, v.periodo_tipo, case when v.periodo_tipo = 'agora' then null else v.periodo_inicio end,
             r.empresa, s.chave_origem, r.cliente, r.ramo, r.produto, r.unidade, r.extras
    having max(v.atualizado_em) >= p_desde
  loop
    if medida.gravar_valor(v_g.indicador, medida.obter_recorte(v_g.empresa, v_g.setor, null, v_g.cliente, v_g.ramo, v_g.produto, v_g.unidade, v_g.extras),
         v_g.periodo_tipo, v_g.inicio, v_g.fim, v_g.valor, v_g.n, v_g.unidade, v_g.fonte, v_g.gerado_em, null, 'consolidado') then
      v_n := v_n + 1;
    end if;
  end loop;

  -- 2. Subida de nível: departamento → empresa.
  for v_g in
    select v.indicador, v.periodo_tipo, min(v.periodo_inicio) as inicio, max(v.periodo_fim) as fim, r.empresa,
           r.cliente, r.ramo, r.produto, r.unidade, r.extras, sum(v.valor) as valor, sum(v.n_amostra)::integer as n,
           min(v.gerado_em) as gerado_em, case when count(distinct v.fonte) = 1 then min(v.fonte) else 'promo360' end as fonte,
           min(v.unidade) as unidade
    from medida.valor_atual v
    join medida.indicador i on i.codigo = v.indicador and i.tipo_agregacao in ('soma', 'contagem')
    join medida.recorte r on r.id = v.recorte_id and r.nivel = 'departamento'
    where v.valor is not null and (v.periodo_tipo not in ('trimestre', 'ano') or v.origem = 'fonte')
    group by v.indicador, v.periodo_tipo, case when v.periodo_tipo = 'agora' then null else v.periodo_inicio end,
             r.empresa, r.cliente, r.ramo, r.produto, r.unidade, r.extras
    having max(v.atualizado_em) >= p_desde
  loop
    if medida.gravar_valor(v_g.indicador, medida.obter_recorte(v_g.empresa, null, null, v_g.cliente, v_g.ramo, v_g.produto, v_g.unidade, v_g.extras),
         v_g.periodo_tipo, v_g.inicio, v_g.fim, v_g.valor, v_g.n, v_g.unidade, v_g.fonte, v_g.gerado_em, null, 'consolidado') then
      v_n := v_n + 1;
    end if;
  end loop;

  -- 3. Consolidado "todas as empresas", em cada nível.
  for v_g in
    select v.indicador, v.periodo_tipo, min(v.periodo_inicio) as inicio, max(v.periodo_fim) as fim, r.setor, r.pessoa,
           r.cliente, r.ramo, r.produto, r.unidade, r.extras, sum(v.valor) as valor, sum(v.n_amostra)::integer as n,
           min(v.gerado_em) as gerado_em, case when count(distinct v.fonte) = 1 then min(v.fonte) else 'promo360' end as fonte,
           min(v.unidade) as unidade
    from medida.valor_atual v
    join medida.indicador i on i.codigo = v.indicador and i.tipo_agregacao in ('soma', 'contagem')
    join medida.recorte r on r.id = v.recorte_id and r.empresa <> 'todas'
    where v.valor is not null and (v.periodo_tipo not in ('trimestre', 'ano') or v.origem = 'fonte')
    group by v.indicador, v.periodo_tipo, case when v.periodo_tipo = 'agora' then null else v.periodo_inicio end,
             r.setor, r.pessoa, r.cliente, r.ramo, r.produto, r.unidade, r.extras
    having max(v.atualizado_em) >= p_desde
  loop
    if medida.gravar_valor(v_g.indicador, medida.obter_recorte(null, v_g.setor, v_g.pessoa, v_g.cliente, v_g.ramo, v_g.produto, v_g.unidade, v_g.extras),
         v_g.periodo_tipo, v_g.inicio, v_g.fim, v_g.valor, v_g.n, v_g.unidade, v_g.fonte, v_g.gerado_em, null, 'consolidado') then
      v_n := v_n + 1;
    end if;
  end loop;
  return v_n;
end;
$$;

create or replace function medida.reabrir_atrasados() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item record;
  v_n integer := 0;
  v_dia date;
begin
  perform ingestao.exigir_rotina();
  for v_item in
    select a.id, a.codigo, a.periodo, a.valor, a.n_amostra, a.fonte, a.gerado_em, a.recorte
    from ingestao.item_aceito a
    where a.chegou_atrasado and a.aplicado_em is not null and a.recusa_motor is null and a.serie_reaberta_em is null
    order by a.id
    for update skip locked
  loop
    v_dia := ingestao.dia_do_periodo(v_item.periodo ->> 'fim');
    if v_item.valor is not null and v_dia is not null then
      insert into medida.serie_diaria as s (indicador, recorte_id, periodo_tipo, dia, painel, nivel, dado_sensivel, valor, n_amostra, fonte, gerado_em, fechado_em, reaberto_em)
      select v_item.codigo, r.id, v_item.periodo ->> 'tipo', v_dia, i.painel, r.nivel, i.dado_sensivel, v_item.valor, v_item.n_amostra,
             v_item.fonte, v_item.gerado_em, clock_timestamp(), clock_timestamp()
      from medida.indicador i
      join ingestao.fonte f on f.codigo = v_item.fonte
      join medida.recorte r on r.empresa = coalesce(v_item.recorte ->> 'empresa', 'todas')
        and r.unidade is not distinct from (v_item.recorte ->> 'unidade') and r.extras = medida.extras_de(v_item.recorte)
        and r.setor is not distinct from (v_item.recorte ->> 'setor') and r.pessoa is not distinct from (v_item.recorte ->> 'pessoa')
        and r.cliente is not distinct from (v_item.recorte ->> 'cliente') and r.ramo is not distinct from (v_item.recorte ->> 'ramo')
        and r.produto is not distinct from (v_item.recorte ->> 'produto')
      where i.codigo = v_item.codigo
        and (r.nivel <> 'pessoa' or i.serie_por_pessoa)
        and f.ligada_em is not null and v_dia >= (f.ligada_em at time zone 'America/Sao_Paulo')::date
      on conflict (indicador, recorte_id, periodo_tipo, dia) do update set
        valor = excluded.valor, n_amostra = excluded.n_amostra, fonte = excluded.fonte, gerado_em = excluded.gerado_em,
        reaberto_em = excluded.reaberto_em, fechado_em = excluded.fechado_em
      where s.gerado_em <= excluded.gerado_em;
      if found then v_n := v_n + 1; end if;
    end if;
    update ingestao.item_aceito a set serie_reaberta_em = clock_timestamp() where a.id = v_item.id;
  end loop;
  return v_n;
end;
$$;

create or replace function medida.calcular_semaforo(p_agora timestamptz default null) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_hoje date := (v_agora at time zone 'America/Sao_Paulo')::date;
  v_tol numeric := config.valor_numerico('semaforo.amarelo_tolerancia_pct');
  v_a record;
  v_val record;
  v_meta numeric;
  v_alerta record;
  v_tem_dado boolean;
  v_cor config.cor;
  v_motivo text;
  v_anterior medida.estado_semaforo;
  v_amarelo_desde timestamptz;
  v_n integer := 0;
begin
  perform ingestao.exigir_rotina();
  for v_a in
    select k.painel, k.indicador, i.sentido, i.fonte as fonte_do_catalogo, e.empresa
    from medida.numero_chave k
    join medida.indicador i on i.codigo = k.indicador
    cross join lateral (
      select 'todas' as empresa
      union
      select distinct r.empresa from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
      where v.indicador = k.indicador and r.nivel = 'empresa' and r.cliente is null and r.ramo is null and r.produto is null and r.unidade is null and r.extras = '{}'
    ) e
  loop
    -- Leitura mais recente do número-chave nesta empresa.
    select v.valor, v.estado, v.fonte, v.gerado_em, f.ativa, f.tipo, s.estado as saude
      into v_val
    from medida.valor_atual v
    join medida.recorte r on r.id = v.recorte_id
    join ingestao.fonte f on f.codigo = v.fonte
    left join ingestao.saude_fonte s on s.fonte = v.fonte
    where v.indicador = v_a.indicador and r.nivel = 'empresa' and r.empresa = v_a.empresa
      and r.cliente is null and r.ramo is null and r.produto is null and r.unidade is null and r.extras = '{}'
      and v.periodo_tipo not in ('trimestre', 'ano')
    order by v.gerado_em desc limit 1;

    select m.valor into v_meta from config.meta m
    where m.indicador_codigo = v_a.indicador
      and m.recorte = case when v_a.empresa = 'todas' then '{}'::jsonb else jsonb_build_object('empresa', v_a.empresa) end
      and m.periodo in (to_char(v_hoje, 'YYYY-MM'), to_char(v_hoje, 'YYYY') || '-T' || to_char(v_hoje, 'Q'), to_char(v_hoje, 'YYYY'))
    order by (m.periodo ~ '-[0-9]{2}$') desc, (m.periodo like '%-T%') desc limit 1;

    select a.* into v_alerta from medida.alertas_do_painel(v_a.painel, v_a.empresa) a;

    v_tem_dado := v_val.valor is not null and v_val.estado = 'com_dado'
                  and (v_val.ativa or v_val.tipo <> 'externa')
                  and coalesce(v_val.saude, '') not in ('muda', 'com_erro');
    v_cor := config.calcular_cor(v_tem_dado, v_val.valor, v_meta, v_a.sentido, v_tol, v_alerta.critico_aberto, v_alerta.em_tratamento);
    v_motivo := case
      when coalesce(v_alerta.critico_aberto, false) then 'alerta crítico aberto'
      when v_val.fonte is null then 'aguardando implantação: nenhuma leitura do número-chave'
      when v_val.valor is null or v_val.estado = 'sem_dado' then 'sem dado: a fonte não entregou o número-chave'
      when v_val.estado = 'historico_em_formacao' then 'histórico em formação: amostra abaixo do mínimo'
      when not (v_val.ativa or v_val.tipo <> 'externa') then 'fonte ainda não ligada'
      when coalesce(v_val.saude, '') in ('muda', 'com_erro') then 'fonte sem atualizar'
      when v_meta is null then 'sem meta cadastrada'
      when v_cor = 'verde' then 'número-chave dentro da meta'
      when v_cor = 'amarelo' and coalesce(v_alerta.em_tratamento, false) then 'dentro da meta, com alerta em tratamento pela área'
      when v_cor = 'amarelo' then 'fora da meta, dentro da tolerância'
      else 'número-chave além da tolerância' end;

    select s.* into v_anterior from medida.estado_semaforo s where s.painel = v_a.painel and s.empresa = v_a.empresa;
    -- Envelhecimento: amarelo que não voltou ao verde no prazo vira vermelho.
    v_amarelo_desde := case when v_cor = 'amarelo' then coalesce(v_anterior.amarelo_desde, v_agora) end;
    if v_cor = 'amarelo' and config.amarelo_venceu(v_amarelo_desde, v_agora) then
      v_cor := 'vermelho';
      v_motivo := 'amarelo há mais de ' || config.valor_numerico('semaforo.amarelo_vira_vermelho_dias_uteis')::integer || ' dias úteis';
    end if;

    insert into medida.estado_semaforo as s (painel, empresa, cor, numero_chave, valor, meta, motivo, desde, amarelo_desde, atualizado_em, fonte)
    values (v_a.painel, v_a.empresa, v_cor, v_a.indicador, v_val.valor, v_meta, v_motivo, v_agora, v_amarelo_desde, v_agora,
            coalesce(v_val.fonte, v_a.fonte_do_catalogo, 'promo360'))
    on conflict (painel, empresa) do update set
      cor = excluded.cor, numero_chave = excluded.numero_chave, valor = excluded.valor, meta = excluded.meta, motivo = excluded.motivo,
      desde = case when s.cor = excluded.cor then s.desde else excluded.desde end,
      amarelo_desde = excluded.amarelo_desde, atualizado_em = excluded.atualizado_em, fonte = excluded.fonte;
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;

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

create or replace function alerta.montar_lista_presenca(p_escala uuid, p_dia date, p_setor uuid default null) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_setor nucleo.setor;
  v_escala nucleo.escala_ref;
  v_n jsonb;
begin
  perform ingestao.exigir_rotina();
  if p_escala is not null then
    select e.* into v_escala from nucleo.escala_ref e where e.id = p_escala and e.alvo_tipo = 'setor';
    if not found then
      raise exception 'escala de setor não encontrada' using errcode = '23503';
    end if;
  end if;
  select s.* into v_setor from nucleo.setor s where s.id = coalesce(v_escala.alvo_id, p_setor);
  if not found then
    raise exception 'setor não encontrado' using errcode = '23503';
  end if;

  -- Uma leitura por indicador: a mais recente do setor gerada no próprio dia, de fonte ligada.
  select jsonb_object_agg(x.rotulo, x.valor) into v_n
  from (values ('presentes', 'P10.F1.I01'), ('ausentes', 'P10.F1.I02'), ('afastados', 'P10.F1.I03'), ('atrasados', 'P10.F1.I04')) k (rotulo, codigo)
  left join lateral (
    select a.valor
    from medida.valor_atual a
    join medida.recorte r on r.id = a.recorte_id
    join ingestao.fonte f on f.codigo = a.fonte and f.ligada_em is not null
    where a.indicador = k.codigo and r.nivel = 'departamento' and r.setor = v_setor.chave_origem and r.unidade is null and r.extras = '{}'
      and (a.gerado_em at time zone 'America/Sao_Paulo')::date = p_dia and a.periodo_tipo not in ('trimestre', 'ano')
    order by a.gerado_em desc limit 1
  ) v on true
  cross join lateral (select k.rotulo, v.valor) x;

  return jsonb_build_object(
    'setor', v_setor.nome_exibicao,
    'setor_id', v_setor.id,
    'dia', p_dia,
    'inicio', to_char(coalesce(v_escala.hora_inicio, time '08:00'), 'HH24:MI'),
    'escala_nao_cadastrada', p_escala is null,
    'estado', case when v_n ->> 'presentes' is null then 'sem_dado' else 'com_dado' end,
    'presentes', v_n -> 'presentes', 'atrasados', v_n -> 'atrasados', 'ausentes', v_n -> 'ausentes', 'afastados', v_n -> 'afastados',
    -- Só contagens; "sem dado" onde o DP não mandou. Afastamento vai só como número, nunca com o motivo.
    'texto', format('Presentes: %s · Atrasados: %s · Ausentes: %s · Afastados: %s%s',
      coalesce(v_n ->> 'presentes', 'sem dado'), coalesce(v_n ->> 'atrasados', 'sem dado'),
      coalesce(v_n ->> 'ausentes', 'sem dado'), coalesce(v_n ->> 'afastados', 'sem dado'),
      case when p_escala is null then ' · escala não cadastrada (usado 08h–18h)' else '' end));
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
  v_abertas integer := 0;
  v_encerradas integer := 0;
  v_avaliadas integer := 0;
begin
  perform ingestao.exigir_rotina();
  if not pg_try_advisory_xact_lock(hashtextextended('alerta.avaliar', 0)) then
    return jsonb_build_object('resultado', 'ocupada');
  end if;

  for v_r in
    select r.*, l.valor as limite
    from alerta.regra r
    join config.limite_alerta l on l.regra_codigo = r.codigo and l.nome_limite = 'limite principal'
    where r.ativa and r.indicador is not null and l.valor is not null
      and (r.chave_juridica is null or config.chave_ligada(r.chave_juridica))
  loop
    -- Regra de horário só vale dentro do expediente.
    continue when v_r.tipo = 'horario' and not alerta.em_horario_util(v_agora);
    for v_v in
      select distinct on (v.recorte_id) v.recorte_id, v.valor, v.estado, v.fonte, v.referencia_abrir, v.nivel, s.estado as saude
      from medida.valor_atual v
      join medida.recorte r on r.id = v.recorte_id and r.extras = '{}'
      left join ingestao.saude_fonte s on s.fonte = v.fonte
      where v.indicador = v_r.indicador and ((v_r.nivel = 'pessoa') = (v.nivel = 'pessoa')) and v.periodo_tipo not in ('trimestre', 'ano')
      order by v.recorte_id, v.gerado_em desc
    loop
      v_avaliadas := v_avaliadas + 1;
      -- Sem dado ou fonte muda: não dispara nem encerra.
      continue when v_v.valor is null or v_v.estado in ('sem_dado', 'aguardando_implantacao') or coalesce(v_v.saude, '') in ('muda', 'com_erro');

      if v_r.tipo = 'repeticao' then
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
        update alerta.ocorrencia o set atualizada_em = v_agora, valor_observado = v_observado, limite_usado = v_r.limite
        where o.id = v_aberta.id;
        v_id := v_aberta.id;
      else
        -- Confirmação por tempo, quando a ficha pede.
        if v_r.confirmacao_min is not null then
          insert into alerta.condicao_pendente as c (regra, recorte_id, desde) values (v_r.codigo, v_v.recorte_id, v_agora)
          on conflict (regra, recorte_id) do update set desde = c.desde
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
  end loop;

  perform alerta.montar_atencao();
  return jsonb_build_object('resultado', 'ok', 'avaliadas', v_avaliadas, 'abertas', v_abertas, 'encerradas', v_encerradas);
end;
$$;

create or replace function medida.contra_meta(p_indicador text, p_recorte bigint, p_periodo text default null, p_hoje date default null) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_periodo text := coalesce(p_periodo, medida.periodo_padrao());
  v_hoje date := coalesce(p_hoje, (clock_timestamp() at time zone 'America/Sao_Paulo')::date);
  v_lim record;
  v_ind medida.indicador;
  v_atual numeric;
  v_meta numeric;
  v_origem text;
  v_recorte jsonb;
begin
  perform medida.exigir_leitura(p_indicador);
  select l.* into v_lim from medida.limites_do_periodo(v_periodo, v_hoje) l;
  if not found then
    raise exception 'período desconhecido: %', v_periodo using errcode = '22023';
  end if;
  select i.* into strict v_ind from medida.indicador i where i.codigo = p_indicador;
  select jsonb_strip_nulls(jsonb_build_object('empresa', nullif(r.empresa, 'todas'), 'setor', r.setor, 'pessoa', r.pessoa,
           'cliente', r.cliente, 'ramo', r.ramo, 'produto', r.produto, 'unidade', r.unidade)) || r.extras
    into v_recorte from medida.recorte r where r.id = p_recorte;

  -- A meta mais específica que cobre o período. Soma e contagem só aceitam a meta do mesmo tamanho (meta do
  -- trimestre não mede um mês); hoje e semana não têm meta própria para eles.
  select m.valor, m.origem into v_meta, v_origem from config.meta m
  where m.indicador_codigo = p_indicador and m.recorte = coalesce(v_recorte, '{}'::jsonb)
    and m.periodo = any (case
      when v_ind.tipo_agregacao in ('soma', 'contagem') then array[case v_lim.tipo
             when 'mes' then to_char(v_lim.inicio, 'YYYY-MM')
             when 'trimestre' then to_char(v_lim.inicio, 'YYYY') || '-T' || to_char(v_lim.inicio, 'Q')
             when 'ano' then to_char(v_lim.inicio, 'YYYY') end]
      when v_lim.tipo = 'trimestre' then array[to_char(v_lim.inicio, 'YYYY') || '-T' || to_char(v_lim.inicio, 'Q'), to_char(v_lim.inicio, 'YYYY')]
      when v_lim.tipo = 'ano' then array[to_char(v_lim.inicio, 'YYYY')]
      when v_lim.tipo = 'mes' then array[to_char(v_lim.inicio, 'YYYY-MM'), to_char(v_lim.inicio, 'YYYY') || '-T' || to_char(v_lim.inicio, 'Q'), to_char(v_lim.inicio, 'YYYY')]
      else array[to_char(v_hoje, 'YYYY-MM'), to_char(v_hoje, 'YYYY') || '-T' || to_char(v_hoje, 'Q'), to_char(v_hoje, 'YYYY')] end)
  order by (m.periodo ~ '-[0-9]{2}$') desc, (m.periodo like '%-T%') desc limit 1;
  if v_meta is null then
    return jsonb_build_object('estado', 'sem_meta', 'periodo', v_periodo);
  end if;

  select v.valor into v_atual from medida.valor_atual v
  where v.indicador = p_indicador and v.recorte_id = p_recorte and v.periodo_tipo = v_lim.tipo and v.periodo_inicio = v_lim.inicio;
  if v_atual is null then
    return jsonb_build_object('estado', 'sem_dado', 'periodo', v_periodo, 'meta', v_meta, 'origem_da_meta', v_origem);
  end if;
  return jsonb_build_object('estado', 'com_meta', 'periodo', v_periodo, 'meta', v_meta, 'origem_da_meta', v_origem, 'atual', v_atual,
    'diferenca', v_atual - v_meta,
    'percentual_da_meta', case when v_meta <> 0 then round(v_atual / v_meta * 100, 1) end,
    'situacao', case
      when v_ind.sentido = 'neutro' then 'sem_direcao'
      when v_atual = v_meta or (v_atual > v_meta) = (v_ind.sentido = 'maior_melhor') then 'dentro'
      else 'fora' end);
end;
$$;

create or replace function alerta.buscar_segundo_sinal(p_ocorrencia bigint) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_o alerta.ocorrencia;
  v_r alerta.regra;
  v_sinal record;
  v_tem_mapa boolean;
  v_alguma_ligada boolean;
begin
  perform ingestao.exigir_rotina();
  select o.* into v_o from alerta.ocorrencia o where o.id = p_ocorrencia for update;
  if not found or v_o.encerrada_em is not null or v_o.segundo_sinal_em is not null then
    return false;
  end if;
  select r.* into v_r from alerta.regra r where r.codigo = v_o.regra;

  -- "Ligada" = a fonte declarada no catálogo está ativa, ou o indicador já recebeu leitura de alguma fonte ligada.
  select count(*) > 0,
         coalesce(bool_or(coalesce(f.ativa or f.tipo <> 'externa', false) or exists (
           select 1 from medida.valor_atual v join ingestao.fonte fv on fv.codigo = v.fonte
           where v.indicador = s.indicador and v.periodo_tipo not in ('trimestre', 'ano') and (fv.ativa or fv.tipo <> 'externa'))), false)
    into v_tem_mapa, v_alguma_ligada
  from alerta.regra_segundo_sinal s
  join medida.indicador i on i.codigo = s.indicador
  left join ingestao.fonte f on f.codigo = i.fonte
  where s.regra = v_o.regra;
  if not v_tem_mapa then
    update alerta.ocorrencia o set segundo_sinal_estado = 'nao_mapeado' where o.id = v_o.id;
    return false;
  end if;

  -- O sinal tem de vir de fonte diferente da que abriu a ocorrência, dentro da janela.
  select v.indicador, v.fonte, v.gerado_em into v_sinal
  from alerta.regra_segundo_sinal s
  join medida.valor_atual v on v.indicador = s.indicador
  join ingestao.fonte f on f.codigo = v.fonte
  join medida.recorte r on r.id = v.recorte_id and r.extras = '{}'
  where v.periodo_tipo not in ('trimestre', 'ano') and s.regra = v_o.regra and v.fonte <> v_o.fonte and v.valor is not null
    and (f.ativa or f.tipo <> 'externa')
    and alerta.compara(v.valor, s.comparacao, s.limite)
    and v.gerado_em >= clock_timestamp() - make_interval(hours => s.janela_horas)
    and v.gerado_em >= v_o.aberta_em - make_interval(hours => s.janela_horas)
  order by v.gerado_em desc limit 1;

  if v_sinal.indicador is null then
    update alerta.ocorrencia o set segundo_sinal_estado = case when v_alguma_ligada then 'nao_encontrado' else 'aguardando_implantacao' end
    where o.id = v_o.id;
    return false;
  end if;
  update alerta.ocorrencia o set
    segundo_sinal_em = v_sinal.gerado_em, segundo_sinal_fonte = v_sinal.fonte, segundo_sinal_codigo = v_sinal.indicador,
    segundo_sinal_estado = 'confirmado',
    gravidade = case o.gravidade when 'painel' then 'resumo' else 'critico' end
  where o.id = v_o.id;
  return true;
end;
$$;
