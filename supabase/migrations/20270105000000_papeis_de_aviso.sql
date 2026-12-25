-- Etapa 230 · lote F9-2 · "Coordenador de RH" e "TI" passam a apontar para uma pessoa.
-- Até aqui só "dono" e "coordenador do setor" tinham pessoa: o aviso de posto crítico descoberto (Q63) e o de
-- erro de integração (Q68) para RH e TI ficavam sem destinatário. O dono escolhe uma vez qual setor é o RH e
-- qual é a TI; quem é o coordenador desse setor vem do DP, então a troca lá vale aqui sem ninguém mexer.
-- A conta "papel → pessoa" estava copiada em três rotinas e vira uma função só. Quem acumula dois papéis
-- recebe um aviso só, e pessoa desligada no DP deixa de receber.
-- Verificação: 20270105000000_papeis_de_aviso.verify.sql · Reversão: supabase/rollback/20270105000000_papeis_de_aviso.down.sql

create table config.papel_setor (
  papel text primary key check (papel in ('coordenador_rh', 'ti')),
  setor_id uuid not null references nucleo.setor (id),
  atualizado_em timestamptz not null default now()
);
comment on table config.papel_setor is 'Qual setor do DP responde por cada papel de aviso (RH e TI). A pessoa é o coordenador do setor, lido do DP.';
create index papel_setor_setor_idx on config.papel_setor (setor_id);
alter table config.papel_setor enable row level security;
grant select on table config.papel_setor to authenticated;
grant select on table config.papel_setor to service_role;
create policy duas_etapas on config.papel_setor as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on config.papel_setor for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
create trigger carimbar_atualizacao before update on config.papel_setor
  for each row execute function config.carimbar_atualizacao();
create trigger registrar_alteracao after insert or update or delete on config.papel_setor
  for each row execute function config.registrar_alteracao('papel');

-- p_setor só importa para coordenador_do_setor: é o setor do alerta ou da escala.
create function alerta.pessoa_do_papel(p_papel text, p_setor uuid) returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.id from nucleo.pessoa_ref p
  where p.situacao <> 'desligado' and case
    when p_papel = 'dono' then p.id = (
      select u.pessoa_id from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo order by u.criado_em limit 1)
    when p_papel in ('coordenador_do_setor', 'coordenador_rh', 'ti') then p.chave_dp = (
      select s.coordenador_chave_dp from nucleo.setor s
      where s.id = case when p_papel = 'coordenador_do_setor' then p_setor
                        else (select c.setor_id from config.papel_setor c where c.papel = p_papel) end)
    else false end
  limit 1;
$$;
comment on function alerta.pessoa_do_papel(text, uuid) is 'A pessoa que responde por um papel de aviso hoje. Nulo = ninguém cadastrado ou pessoa desligada.';
revoke execute on function alerta.pessoa_do_papel(text, uuid) from public;

create or replace function alerta.destinatarios(p_ocorrencia bigint)
returns table (pessoa_id uuid, papel text, canal text, ordem smallint, escalona_apos_min integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_o alerta.ocorrencia;
  v_r alerta.regra;
  v_rec medida.recorte;
  v_por_regra boolean;
begin
  perform ingestao.exigir_rotina();
  select o.* into v_o from alerta.ocorrencia o where o.id = p_ocorrencia;
  if not found then return; end if;
  select r.* into v_r from alerta.regra r where r.codigo = v_o.regra;
  select c.* into v_rec from medida.recorte c where c.id = v_o.recorte_id;
  select exists (select 1 from config.destinatario_aviso d where d.ativo and d.modo = 'imediato' and d.regra_codigo = v_r.codigo) into v_por_regra;

  return query
  with cadastro as (
    select d.pessoa_id, d.papel, d.canal, d.ordem, d.escalona_apos_min
    from config.destinatario_aviso d
    where d.ativo and d.modo = 'imediato'
      and ((v_por_regra and d.regra_codigo = v_r.codigo) or (not v_por_regra and d.grupo = v_r.grupo_destinatario))
  ), lista as (
    select * from cadastro
    union all
    -- Sem cadastro para o grupo: furto, regra individual e os demais avisos vão só ao dono.
    select null::uuid, 'dono', 'whatsapp', 1::smallint, null::integer where not exists (select 1 from cadastro)
  )
  -- A mesma pessoa em dois papéis recebe um aviso só, na menor ordem. Papel sem pessoa fica registrado.
  select distinct on (coalesce(x.pessoa::text, x.papel), x.canal) x.pessoa, x.papel, x.canal, x.ordem, x.escalona_apos_min
  from (
    select coalesce(l.pessoa_id, alerta.pessoa_do_papel(l.papel, coalesce(
             (select s.id from nucleo.setor s where s.chave_origem = v_rec.setor),
             (select pp.setor_id from nucleo.pessoa_ref pp where pp.chave_dp = v_rec.pessoa)))) as pessoa,
           l.papel, l.canal, l.ordem, l.escalona_apos_min
    from lista l
  ) x
  order by coalesce(x.pessoa::text, x.papel), x.canal, x.ordem, x.papel;
end;
$$;

create or replace function alerta.preparar_resumo(p_agora timestamptz default null) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_dia date := (v_agora at time zone 'America/Sao_Paulo')::date;
  v_dados jsonb;
  v_n integer;
  v_resolvidos integer;
begin
  perform ingestao.exigir_rotina();
  if exists (select 1 from alerta.resumo_enviado r where r.dia = v_dia) then
    return 'ja_registrado';
  end if;
  if not nucleo.eh_dia_util(v_dia, null) then
    insert into alerta.resumo_enviado (dia, registrado_em, resultado) values (v_dia, v_agora, 'nao_enviado_feriado');
    return 'nao_enviado_feriado';
  end if;
  v_dados := alerta.dados_do_resumo(v_agora);

  -- Destinatários do resumo: config.destinatario_aviso (modo resumo_8h); sem cadastro, o dono, por WhatsApp e e-mail.
  with cadastro as (
    select d.pessoa_id, d.papel, d.canal from config.destinatario_aviso d where d.ativo and d.modo = 'resumo_8h' and d.ordem = 1
  ), lista as (
    select * from cadastro
    union all
    select null::uuid, 'dono', c.canal from (values ('whatsapp'), ('email')) c (canal) where not exists (select 1 from cadastro)
  ), resolvida as (
    select distinct on (coalesce(x.pessoa_id::text, x.papel), x.canal) x.pessoa_id, x.papel, x.canal
    from (select coalesce(l.pessoa_id, alerta.pessoa_do_papel(l.papel, null)) as pessoa_id, l.papel, l.canal from lista l) x
    order by coalesce(x.pessoa_id::text, x.papel), x.canal, x.papel
  )
  insert into alerta.entrega (tipo, dia, carga, destinatario, papel, canal, estado, proxima_tentativa_em)
  select 'resumo', v_dia, v_dados, r.pessoa_id, r.papel, r.canal,
         case when r.pessoa_id is null then 'sem_destinatario' else 'pendente' end,
         case when r.pessoa_id is not null then v_agora end
  from resolvida r
  on conflict on constraint entrega_unica do nothing;
  get diagnostics v_n = row_count;
  select count(*) into v_resolvidos from alerta.entrega e where e.tipo = 'resumo' and e.dia = v_dia and e.destinatario is not null;
  insert into alerta.resumo_enviado (dia, registrado_em, resultado, entregas)
  values (v_dia, v_agora, case when v_resolvidos = 0 then 'sem_destinatario' else 'enfileirado' end, v_resolvidos);
  return case when v_resolvidos = 0 then 'sem_destinatario' else 'enfileirado' end;
end;
$$;

create or replace function alerta.enviar_listas_presenca(p_agora timestamptz default null) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_local timestamp := v_agora at time zone 'America/Sao_Paulo';
  v_dia date := v_local::date;
  v_min integer := config.valor_numerico('presenca.lista_min_apos_inicio')::integer;
  v_a record;
  v_lista jsonb;
  v_entregas integer;
  v_n integer := 0;
begin
  perform ingestao.exigir_rotina();
  for v_a in
    -- Ontem também entra: escala que começa perto da meia-noite tem a lista depois da virada.
    with dias as (
      select v_dia - 1 as dia union all select v_dia
    ), escalas as (
      select d.dia, e.id::text as alvo, e.id as escala, e.alvo_id as setor_id, e.hora_inicio as inicio, false as nao_cadastrada
      from dias d join nucleo.escala_ref e
        on e.alvo_tipo = 'setor' and extract(isodow from d.dia)::smallint = any (e.dias_semana)
       and e.vigente_de <= d.dia and (e.vigente_ate is null or e.vigente_ate >= d.dia)
    ), sem_escala as (
      -- Setor ativo sem nenhuma escala vigente: 08h–18h em dia útil da sua unidade.
      select d.dia, 'setor:' || s.id::text, null::uuid, s.id, time '08:00', true
      from dias d join nucleo.setor s on s.ativo and nucleo.eh_dia_util(d.dia, s.unidade_id)
      where not exists (select 1 from nucleo.escala_ref e where e.alvo_tipo = 'setor' and e.alvo_id = s.id
                        and e.vigente_de <= d.dia and (e.vigente_ate is null or e.vigente_ate >= d.dia))
    )
    select x.* from (select * from escalas union all select * from sem_escala) x
    where v_local >= x.dia + x.inicio + make_interval(mins => v_min) and v_local < x.dia + x.inicio + make_interval(mins => v_min + 60)
      and not exists (select 1 from alerta.lista_presenca_enviada l where l.alvo = x.alvo and l.dia = x.dia)
    order by x.dia, x.inicio, x.alvo
  loop
    v_lista := alerta.montar_lista_presenca(v_a.escala, v_a.dia, v_a.setor_id);
    if v_lista ->> 'estado' = 'sem_dado' then
      insert into alerta.lista_presenca_enviada (alvo, dia, setor_id, inicio, escala_nao_cadastrada, registrado_em, resultado, motivo)
      values (v_a.alvo, v_a.dia, v_a.setor_id, v_a.inicio, v_a.nao_cadastrada, v_agora, 'sem_dado',
              'sem leitura de presença do DP neste dia (porta de ponto, faltas e afastamentos aguardando implantação)');
      continue;
    end if;

    with cadastro as (
      select d.pessoa_id, d.papel, d.canal from config.destinatario_aviso d where d.ativo and d.grupo = 'lista_presenca' and d.ordem = 1
    ), lista as (
      select * from cadastro
      union all
      select null::uuid, 'dono', 'whatsapp' where not exists (select 1 from cadastro)
    ), resolvida as (
      select distinct on (coalesce(x.pessoa_id::text, x.papel), x.canal) x.pessoa_id, x.papel, x.canal
      from (select coalesce(l.pessoa_id, alerta.pessoa_do_papel(l.papel, v_a.setor_id)) as pessoa_id, l.papel, l.canal from lista l) x
      order by coalesce(x.pessoa_id::text, x.papel), x.canal, x.papel
    )
    insert into alerta.entrega (tipo, dia, referencia, carga, destinatario, papel, canal, estado, proxima_tentativa_em)
    select 'lista_presenca', v_a.dia, v_a.alvo, v_lista || jsonb_build_object('titulo', 'Lista de presença'), r.pessoa_id, r.papel, r.canal,
           case when r.pessoa_id is null then 'sem_destinatario' else 'pendente' end, case when r.pessoa_id is not null then v_agora end
    from resolvida r
    on conflict on constraint entrega_unica do nothing;
    select count(*) into v_entregas from alerta.entrega e
    where e.tipo = 'lista_presenca' and e.dia = v_a.dia and e.referencia = v_a.alvo and e.destinatario is not null;

    insert into alerta.lista_presenca_enviada (alvo, dia, setor_id, inicio, escala_nao_cadastrada, registrado_em, resultado, entregas)
    values (v_a.alvo, v_a.dia, v_a.setor_id, v_a.inicio, v_a.nao_cadastrada, v_agora,
            case when v_entregas = 0 then 'sem_destinatario' else 'enfileirada' end, v_entregas);
    v_n := v_n + (v_entregas > 0)::integer;
  end loop;
  return v_n;
end;
$$;

create or replace function api.administracao_destinatarios()
returns table (id uuid, regra_codigo text, regra_nome text, grupo text, pessoa_id uuid, pessoa_nome text, papel text,
               canal text, modo text, ordem smallint, escalona_apos_min integer, ativo boolean, resolvido boolean)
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
    select d.id, d.regra_codigo, r.nome, d.grupo, d.pessoa_id, p.nome_exibicao, d.papel, d.canal, d.modo, d.ordem,
           d.escalona_apos_min, d.ativo,
           case when d.pessoa_id is not null then p.situacao <> 'desligado'
                -- O coordenador do setor depende do setor do alerta: vale se algum setor já tem o seu.
                when d.papel = 'coordenador_do_setor' then exists (
                  select 1 from nucleo.setor s where alerta.pessoa_do_papel('coordenador_do_setor', s.id) is not null)
                else alerta.pessoa_do_papel(d.papel, null) is not null end
    from config.destinatario_aviso d
    left join nucleo.pessoa_ref p on p.id = d.pessoa_id
    left join alerta.regra r on r.codigo = d.regra_codigo
    order by d.grupo nulls last, d.regra_codigo, d.ordem, d.papel;
end;
$$;

create or replace function api.administracao_historico(p_limite integer default 50, p_deslocamento integer default 0, p_tabela text default null,
                                            p_autor uuid default null, p_desde date default null, p_ate date default null)
returns table (id bigint, tabela text, registro text, registro_nome text, operacao text, valor_anterior jsonb, valor_novo jsonb,
               autor_nome text, autor_perfil text, quando timestamptz, motivo text)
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
    select h.id, h.tabela, h.registro,
           case
             when h.tabela in ('config.parametro', 'config.chave') then l.v ->> 'descricao'
             when h.tabela = 'config.okr_meta' then l.v ->> 'trecho'
             when h.tabela = 'config.politica_retencao' then l.v ->> 'objeto'
             when h.tabela = 'config.meta' then
               (select i.nome from medida.indicador i where i.codigo = l.v ->> 'indicador_codigo') || ' · ' || (l.v ->> 'periodo')
             when h.tabela in ('config.limite_alerta', 'alerta.fase_silencio', 'config.destinatario_aviso') then coalesce(
               (select r.nome from alerta.regra r where r.codigo = coalesce(l.v ->> 'regra_codigo', l.v ->> 'regra')
                  and (r.nivel <> 'pessoa' or acesso.eh_master())),
               l.v ->> 'grupo')
             when h.tabela = 'config.papel_setor' then
               (select s.nome_exibicao from nucleo.setor s where s.id = (l.v ->> 'setor_id')::uuid)
             when h.tabela = 'config.regra_posto' then concat_ws(' · ',
               (select s.nome_exibicao from nucleo.setor s where s.id = (l.v ->> 'setor_id')::uuid),
               (select c.nome_exibicao from nucleo.cargo c where c.id = (l.v ->> 'cargo_id')::uuid))
             when h.tabela = 'config.excecao_pessoa' then
               (select q.nome_exibicao from nucleo.pessoa_ref q where q.id = (l.v ->> 'pessoa_id')::uuid)
             when h.tabela like 'acesso.%' then
               (select coalesce(q.nome_exibicao, x.perfil_codigo) from acesso.usuario x left join nucleo.pessoa_ref q on q.id = x.pessoa_id
                where x.id = (case when h.tabela = 'acesso.usuario' then l.v ->> 'id' else l.v ->> 'usuario_id' end)::uuid)
           end,
           h.operacao, h.valor_anterior, h.valor_novo, p.nome_exibicao, h.autor_perfil, h.quando, h.motivo
    from config.historico_alteracao h
    cross join lateral (select coalesce(h.valor_novo, h.valor_anterior) as v) l
    left join acesso.usuario u on u.id = h.autor_id
    left join nucleo.pessoa_ref p on p.id = u.pessoa_id
    where (p_tabela is null or h.tabela = p_tabela)
      and (p_autor is null or h.autor_id = p_autor)
      and (p_desde is null or h.quando >= p_desde::timestamp at time zone 'America/Sao_Paulo')
      and (p_ate is null or h.quando < (p_ate + 1)::timestamp at time zone 'America/Sao_Paulo')
      and (h.tabela not in ('config.meta', 'config.okr_meta') or acesso.eh_master())
    order by h.id desc
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

create function api.administracao_papeis()
returns table (papel text, setor_id uuid, setor_nome text, pessoa_nome text)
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
    select x.papel, c.setor_id, s.nome_exibicao,
           (select p.nome_exibicao from nucleo.pessoa_ref p where p.id = alerta.pessoa_do_papel(x.papel, null))
    from (values ('coordenador_rh'), ('ti')) x (papel)
    left join config.papel_setor c on c.papel = x.papel
    left join nucleo.setor s on s.id = c.setor_id
    order by x.papel;
end;
$$;

-- Setor nulo desfaz a escolha; o que valia fica no histórico.
create function api.administracao_definir_papel(p_papel text, p_setor uuid, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  if p_setor is null then
    delete from config.papel_setor c where c.papel = p_papel;
    return;
  end if;
  insert into config.papel_setor (papel, setor_id) values (p_papel, p_setor)
  on conflict (papel) do update set setor_id = excluded.setor_id;
end;
$$;
revoke execute on function api.administracao_papeis(), api.administracao_definir_papel(text, uuid, text) from public;
grant execute on function api.administracao_papeis(), api.administracao_definir_papel(text, uuid, text) to authenticated;
