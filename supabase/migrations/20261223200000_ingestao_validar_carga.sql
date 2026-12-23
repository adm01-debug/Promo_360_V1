-- Etapa 064 · lote F3-1 · o contrato indicadores-360 (versão 1) vira regra executável no banco.
-- Mesma regra de supabase/contratos/indicadores-360.v1.schema.json. Para conferir código e unidade,
-- nasce aqui o mínimo de medida.indicador (espinha, seção 6: a etapa de número menor cria o mínimo);
-- a etapa 085 completa as colunas e carrega o catálogo gerado das fichas.
-- Verificação: 20261223200000_ingestao_validar_carga.verify.sql · Reversão: supabase/rollback/20261223200000_ingestao_validar_carga.down.sql

create table medida.indicador (
  codigo text primary key check (codigo ~ '^P[0-9]{2}\.(F[0-9]+\.I[0-9]{2}|E\.[0-9]{2})$'),
  painel integer not null check (painel between 1 and 13),
  familia text not null,
  nome text not null,
  -- Unidade esperada. Nula enquanto a etapa 085 não a preenche: sem unidade no catálogo não há o que divergir.
  unidade text,
  na_entrada boolean not null default false,
  ativo boolean not null default true
);
comment on table medida.indicador is 'Catálogo de indicadores (um por linha das fichas). Mínimo criado na etapa 064; a etapa 085 completa e carrega.';

alter table medida.indicador enable row level security;

grant select on table medida.indicador to authenticated;
grant select on table medida.indicador to service_role;

create policy duas_etapas on medida.indicador as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_por_painel on medida.indicador for select to authenticated
  using (acesso.pode_ver_painel(painel));

select set_config('p360.motivo', 'carga inicial: tolerância de relógio da ingestão (etapa 064)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('ingestao.relogio_futuro_tolerancia_s', '120'::jsonb, 's',
   'Quanto o gerado_em de uma fonte pode estar à frente do relógio do painel antes de a leitura ser recusada.',
   'proposta inicial (etapa 073)', 'proposta_inicial', false)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

-- Prova de autorização das funções de ingestão: só a rotina agendada (dona das tabelas) e o papel de
-- serviço da edge. Sessão de usuário (anon ou authenticated) recebe 42501.
create function ingestao.exigir_rotina() returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if coalesce(nullif(current_setting('role', true), ''), 'none') in ('anon', 'authenticated')
     or coalesce((select auth.jwt() ->> 'role'), 'service_role') <> 'service_role' then
    raise exception 'só a rotina de ingestão' using errcode = '42501';
  end if;
end;
$$;
comment on function ingestao.exigir_rotina() is 'Primeira instrução das funções de ingestão: recusa sessão de usuário com 42501.';
revoke execute on function ingestao.exigir_rotina() from public;
grant execute on function ingestao.exigir_rotina() to service_role;

-- Instante com fuso explícito ou nulo. Texto sem fuso, fora do formato ou data impossível = nulo.
create function ingestao.instante(p_texto text) returns timestamptz
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_texto is null
     or p_texto !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,6})?(Z|[+-][0-9]{2}:[0-9]{2})$' then
    return null;
  end if;
  return p_texto::timestamptz;
exception when others then
  return null;
end;
$$;
comment on function ingestao.instante(text) is 'Lê um instante com fuso explícito; sem fuso ou inválido devolve nulo.';
revoke execute on function ingestao.instante(text) from public;
grant execute on function ingestao.instante(text) to service_role;

-- Dia do período (fuso de São Paulo): aceita data AAAA-MM-DD ou instante com fuso.
create function ingestao.dia_do_periodo(p_texto text) returns date
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_texto ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return p_texto::date;
  end if;
  return (ingestao.instante(p_texto) at time zone 'America/Sao_Paulo')::date;
exception when others then
  return null;
end;
$$;
comment on function ingestao.dia_do_periodo(text) is 'Dia de negócio (São Paulo) de um limite de período do contrato; inválido devolve nulo.';
revoke execute on function ingestao.dia_do_periodo(text) from public;
grant execute on function ingestao.dia_do_periodo(text) to service_role;

-- Uma linha por item (indice a partir de 1). Problema da leitura inteira devolve uma única linha de
-- indice 0. Nada é corrigido nem arredondado: fora do contrato é recusado, com motivo da lista fechada.
create function ingestao.validar_carga(carga jsonb, versao text)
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
             where k not in ('contrato_versao', 'fonte', 'gerado_em', 'sinal_de_vida', 'data_de_estreia', 'itens')) then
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
             where k not in ('empresa', 'setor', 'pessoa', 'cliente', 'ramo', 'produto')))
       or (jsonb_typeof(v_item -> 'periodo') = 'object' and exists (
             select 1 from jsonb_object_keys(v_item -> 'periodo') k where k not in ('tipo', 'inicio', 'fim'))) then
      v_motivo := 'dado_proibido';
    else
      v_inicio := ingestao.dia_do_periodo(v_item #>> '{periodo,inicio}');
      v_fim := ingestao.dia_do_periodo(v_item #>> '{periodo,fim}');
      if v_cod is null or v_cod !~ '^P[0-9]{2}\.(F[0-9]+\.I[0-9]{2}|E\.[0-9]{2})$'
         or jsonb_typeof(v_item -> 'recorte') is distinct from 'object'
         or exists (select 1 from jsonb_each(v_item -> 'recorte') r
                    where jsonb_typeof(r.value) not in ('null', 'string') or (r.value #>> '{}') = '')
         or jsonb_typeof(v_item -> 'periodo') is distinct from 'object'
         or coalesce(v_item #>> '{periodo,tipo}', '') not in ('agora', 'dia', 'semana', 'mes')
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
comment on function ingestao.validar_carga(jsonb, text) is
  'Valida uma resposta da porta indicadores-360 contra o contrato. Uma linha por item; indice 0 = problema da leitura inteira. Motivos: esquema_invalido, codigo_desconhecido, unidade_divergente, dado_proibido, relogio_no_futuro.';
revoke execute on function ingestao.validar_carga(jsonb, text) from public;
grant execute on function ingestao.validar_carga(jsonb, text) to service_role;
