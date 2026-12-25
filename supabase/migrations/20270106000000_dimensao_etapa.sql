-- Etapa 118 · lote F5-3 · a etapa da jornada do pedido vira dimensão do contrato indicadores-360 (1.2).
-- "Quantidade na etapa" e "Valor na etapa" (P01.F4) só fazem sentido divididos por etapa, e o contrato não tinha
-- esse campo: a porta do Champions punha a etapa em `setor`, que é departamento do DP, e o motor recusava.
-- Só acrescenta a chave `etapa` às listas que já existiam; quem não manda nada continua valendo como está.
-- Verificação: 20270106000000_dimensao_etapa.verify.sql · Reversão: supabase/rollback/20270106000000_dimensao_etapa.down.sql

insert into medida.dimensao (codigo, nome, dono) values ('etapa', 'Etapa do pedido', 'champions');
insert into medida.dimensao_painel (dimensao, painel) values ('etapa', 1);

create or replace function medida.extras_validas(p jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p) = 'object' and not exists (
    select 1 from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}' end) e
    where e.key <> all (array['fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'etapa', 'turno', 'cargo']) or jsonb_typeof(e.value) <> 'string' or char_length(e.value #>> '{}') not between 1 and 120);
$$;

create or replace function medida.extras_de(p jsonb) returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}') from jsonb_each(coalesce(p, '{}')) e
  where e.key = any (array['fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'etapa', 'turno', 'cargo']) and jsonb_typeof(e.value) = 'string' and e.value #>> '{}' <> '';
$$;

create or replace function ingestao.guardar_dimensoes(p_fonte text, p_execucao_id bigint, p_lista jsonb, p_gerado_em timestamptz) returns integer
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
      when coalesce(v ->> 'dimensao', '') <> all (array['cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'etapa', 'turno'])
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
             where k not in ('empresa', 'unidade', 'setor', 'pessoa', 'cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'etapa', 'turno', 'cargo')))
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
    || jsonb_strip_nulls(jsonb_build_object('unidade', p_recorte -> 'unidade', 'fornecedor', p_recorte -> 'fornecedor', 'pedido', p_recorte -> 'pedido', 'canal', p_recorte -> 'canal', 'tecnica', p_recorte -> 'tecnica', 'maquina', p_recorte -> 'maquina', 'transportadora', p_recorte -> 'transportadora', 'rota', p_recorte -> 'rota', 'camera', p_recorte -> 'camera', 'sistema', p_recorte -> 'sistema', 'turno', p_recorte -> 'turno', 'cargo', p_recorte -> 'cargo', 'etapa', p_recorte -> 'etapa'));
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

create or replace function medida.achar_recorte(p_recorte jsonb) returns bigint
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
       where e.key <> all (array['empresa', 'unidade', 'setor', 'departamento', 'pessoa', 'cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'etapa', 'turno', 'cargo'])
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
