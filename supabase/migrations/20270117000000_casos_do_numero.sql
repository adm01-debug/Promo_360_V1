-- Etapa 143 · lote F6-2 · os casos por trás de um número: quem faltou, quem atrasou, cada ligação, cada pedido parado. (e etapas 148 a 203)
-- O pedido do dono (23/12) é a lista, e não só o total. O sistema dono manda no bloco opcional `casos` da própria porta.
-- Só chaves e um tipo curto: nenhum nome, telefone, documento ou motivo de saúde entra. O nome vem do cadastro do painel.
-- Verificação: 20270117000000_casos_do_numero.verify.sql · Reversão: supabase/rollback/20270117000000_casos_do_numero.down.sql

create table medida.caso (
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  indicador text not null references medida.indicador (codigo),
  -- Identificador do sistema de origem: sem espaço nem arroba, para não virar nome ou e-mail.
  chave text not null check (chave ~ '^[A-Za-z0-9._:-]{1,120}$'),
  quando timestamptz not null,
  dia date not null,
  -- Ainda está acontecendo (pedido parado, cliente esperando): vale em qualquer período corrente.
  aberto boolean not null default false,
  pessoa text,
  cliente text,
  -- Categoria em palavras ligadas por hífen: não cabe CPF, telefone, e-mail, código de doença nem frase.
  tipo text check (char_length(tipo) <= 60 and tipo ~ '^[a-z]+([_-][a-z]+)*$'),
  valor numeric,
  unidade text check (char_length(unidade) between 1 and 20),
  referencia_abrir text check (referencia_abrir ~ '^https://'),
  removido_em timestamptz,
  gerado_em timestamptz not null,
  primary key (fonte, indicador, chave)
);
comment on table medida.caso is 'Os casos que um número conta, como o sistema dono mandou. Lida só pela função api.casos, que aplica o sigilo.';
create index caso_indicador_dia on medida.caso (indicador, dia) where removido_em is null;
alter table medida.caso enable row level security;
grant select on table medida.caso to service_role;
create policy duas_etapas on medida.caso as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());

create function medida.guardar_casos(p_fonte text, p_execucao_id bigint, p_casos jsonb, p_gerado_em timestamptz) returns integer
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
comment on function medida.guardar_casos(text, bigint, jsonb, timestamptz) is 'Única porta de escrita dos casos: grava o que o sistema dono mandou. Devolve quantos mudaram.';
revoke execute on function medida.guardar_casos(text, bigint, jsonb, timestamptz) from public;

create function api.casos(p_painel integer, p_codigo text, p_recorte jsonb default '{}'::jsonb, p_periodo jsonb default null, p_limite integer default 100)
returns table (quando timestamptz, aberto boolean, pessoa text, cliente text, tipo text, valor numeric, unidade text, referencia_abrir text, fonte text, gerado_em timestamptz, total integer)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_i medida.indicador := medida.conferir_abertura(p_painel, p_codigo);
  v_periodo text := coalesce(p_periodo ->> 'periodo', medida.periodo_padrao());
  v_hoje date := (clock_timestamp() at time zone 'America/Sao_Paulo')::date;
  v_lim record;
  v_fim date;
  v jsonb;
  v_setor text;
  v_ve_pessoa boolean := medida.pode_ver_pessoa();
  v_chave text;
  v_pessoa_id uuid;
begin
  if p_limite is null or p_limite not between 1 and 500 then
    raise exception 'de 1 a 500 linhas' using errcode = '22023';
  end if;
  select l.* into v_lim from medida.limites_do_periodo(v_periodo) l;
  if not found then
    raise exception 'período desconhecido: %', v_periodo using errcode = '22023';
  end if;
  v_fim := case v_periodo when 'mes_anterior' then (v_lim.inicio + interval '1 month - 1 day')::date else v_hoje end;
  perform medida.achar_recorte(p_recorte);
  select coalesce(jsonb_object_agg(case e.key when 'departamento' then 'setor' else e.key end, e.value), '{}') into v
  from jsonb_each(coalesce(p_recorte, '{}')) e where e.value #>> '{}' <> '';
  -- Filtro que o caso não carrega (empresa, produto…): nada, nunca o total no lugar do filtrado.
  if exists (select 1 from jsonb_each_text(v) e where e.key not in ('setor', 'pessoa', 'cliente') and not (e.key = 'empresa' and e.value = 'todas')) then
    return;
  end if;
  v_setor := v ->> 'setor';
  if v ->> 'pessoa' is not null and not v_ve_pessoa then
    raise exception 'sem acesso ao detalhe por pessoa' using errcode = '42501';
  end if;
  if v_i.sigilo <> '{}' then
    perform acesso.registrar_leitura_sensivel(p_painel, null);
  end if;

  for quando, aberto, v_chave, cliente, tipo, valor, unidade, referencia_abrir, fonte, gerado_em, total in
    select c.quando, c.aberto, c.pessoa, coalesce(o.rotulo, c.cliente), c.tipo, c.valor, c.unidade, c.referencia_abrir, c.fonte, c.gerado_em, (count(*) over ())::integer
    from medida.caso c
    left join medida.opcao_dimensao o on o.dimensao = 'cliente' and o.chave = c.cliente
    left join nucleo.pessoa_ref p on p.chave_dp = c.pessoa
    left join nucleo.setor s on s.id = p.setor_id
    where c.indicador = p_codigo and c.removido_em is null
      and (c.dia between v_lim.inicio and v_fim or (c.aberto and v_periodo <> 'mes_anterior'))
      and (v ->> 'pessoa' is null or c.pessoa = v ->> 'pessoa')
      and (v ->> 'cliente' is null or c.cliente = v ->> 'cliente')
      and (v_setor is null or s.chave_origem = v_setor)
      -- Caso de uma pessoa: só para quem lê número por pessoa e, onde há chave jurídica, com o termo dela.
      and (c.pessoa is null or (v_ve_pessoa and medida.pessoa_liberada(p_codigo)
           and (p_codigo !~ '^P11\.' or acesso.termo_assinado('sentinela_por_pessoa', p.id))
           and (p_codigo !~ '^P(10\.F6\.I0[4-8]|12\.F14\.I[0-9]+)$' or acesso.termo_assinado('tempo_fora_por_pessoa', p.id))))
    order by c.quando desc, c.chave
    limit p_limite
  loop
    pessoa := null;
    if v_chave is not null then
      select p.id, p.nome_exibicao into v_pessoa_id, pessoa from nucleo.pessoa_ref p where p.chave_dp = v_chave;
      perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa_id);
    end if;
    return next;
  end loop;
end;
$$;
comment on function api.casos(integer, text, jsonb, jsonb, integer) is
  'Os casos por trás de um número, do mais recente ao mais antigo, no recorte e período da tela. Nome de pessoa só para quem lê número por pessoa.';
revoke execute on function api.casos(integer, text, jsonb, jsonb, integer) from public;
grant execute on function api.casos(integer, text, jsonb, jsonb, integer) to authenticated;

-- As duas funções abaixo são as que estavam em vigor, só com o bloco `casos` a mais.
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
             where k not in ('contrato_versao', 'fonte', 'gerado_em', 'sinal_de_vida', 'data_de_estreia', 'itens', 'dimensoes', 'previsoes', 'acertos', 'cadastros', 'casos')) then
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
  perform ingestao.guardar_dimensoes(v_coleta.fonte, v_coleta.id, v_carga -> 'dimensoes', v_gerado);
  perform previsao.guardar_livro(v_coleta.fonte, v_coleta.id, v_carga -> 'previsoes', v_carga -> 'acertos', v_gerado);

  update ingestao.execucao_coleta e
  set resultado = 'ok', contrato_versao = v_carga ->> 'contrato_versao', gerado_em = v_gerado,
      sinal_de_vida = ingestao.instante(v_carga ->> 'sinal_de_vida'),
      itens_aceitos = v_aceitos, itens_rejeitados = v_rejeitados
  where e.id = v_coleta.id;
  return 'ok';
end;
$$;
