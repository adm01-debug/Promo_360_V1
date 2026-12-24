-- Etapa 103 · lote F4-3 · lista de presença: rotina lista-presenca (5 minutos), alerta.montar_lista_presenca
-- e alerta.lista_presenca_enviada. Sai presenca.lista_min_apos_inicio (30) minutos depois do início de cada
-- escala de setor, uma vez por escala e dia. Setor sem escala cadastrada usa 08h–18h e a lista sai marcada
-- "escala não cadastrada". O conteúdo vem do DP pela ingestão (painel 10, frente 1): presentes, faltas,
-- afastados e pontualidade, só contagens por setor. Motivo de afastamento nunca entra (nem existe coluna).
-- Enquanto o DP não abrir a porta de ponto, faltas e afastamentos, nenhuma lista sai e o motivo fica registrado.
-- Verificação: 20261225102100_alerta_lista_presenca.verify.sql · Reversão: supabase/rollback/20261225102100_alerta_lista_presenca.down.sql

create table alerta.lista_presenca_enviada (
  -- Id da escala (nucleo.escala_ref) ou 'setor:<id>' quando o setor não tem escala cadastrada.
  alvo text not null,
  dia date not null,
  setor_id uuid not null references nucleo.setor (id),
  inicio time not null,
  escala_nao_cadastrada boolean not null default false,
  registrado_em timestamptz not null default clock_timestamp(),
  resultado text not null check (resultado in ('enfileirada', 'sem_dado', 'sem_destinatario')),
  motivo text,
  entregas integer not null default 0,
  primary key (alvo, dia)
);
comment on table alerta.lista_presenca_enviada is 'Um registro por escala e dia da lista de presença: enfileirada, sem dado do DP (com o motivo) ou sem destinatário.';
alter table alerta.lista_presenca_enviada enable row level security;
grant select on table alerta.lista_presenca_enviada to authenticated;
grant select on table alerta.lista_presenca_enviada to service_role;
create policy duas_etapas on alerta.lista_presenca_enviada as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on alerta.lista_presenca_enviada for select to authenticated
  using (acesso.pode_ver_painel(10) or acesso.pode_ver_painel(13));

-- Conteúdo da lista de um setor num dia: só contagens lidas do DP naquele dia. p_escala nulo = setor sem escala.
create function alerta.montar_lista_presenca(p_escala uuid, p_dia date, p_setor uuid default null) returns jsonb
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
    where a.indicador = k.codigo and r.nivel = 'departamento' and r.setor = v_setor.chave_origem
      and (a.gerado_em at time zone 'America/Sao_Paulo')::date = p_dia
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
comment on function alerta.montar_lista_presenca(uuid, date, uuid) is
  'Lista de presença de um setor no dia: contagens de presentes, atrasados, ausentes e afastados lidas do DP naquele dia. Sem leitura de presença = estado sem_dado. Nunca traz motivo de afastamento nem nome.';

-- Rotina lista-presenca: procura as escalas iniciadas há N minutos (até 60 minutos depois) e envia uma vez por escala e dia.
create function alerta.enviar_listas_presenca(p_agora timestamptz default null) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_local timestamp := v_agora at time zone 'America/Sao_Paulo';
  v_dia date := v_local::date;
  v_hora time := v_local::time;
  v_min integer := config.valor_numerico('presenca.lista_min_apos_inicio')::integer;
  v_a record;
  v_lista jsonb;
  v_entregas integer;
  v_n integer := 0;
begin
  perform ingestao.exigir_rotina();
  for v_a in
    with escalas as (
      select e.id::text as alvo, e.id as escala, e.alvo_id as setor_id, e.hora_inicio as inicio, false as nao_cadastrada
      from nucleo.escala_ref e
      where e.alvo_tipo = 'setor' and extract(isodow from v_dia)::smallint = any (e.dias_semana)
        and e.vigente_de <= v_dia and (e.vigente_ate is null or e.vigente_ate >= v_dia)
    ), sem_escala as (
      -- Setor ativo sem nenhuma escala vigente: 08h–18h em dia útil da sua unidade.
      select 'setor:' || s.id::text, null::uuid, s.id, time '08:00', true
      from nucleo.setor s
      where s.ativo and nucleo.eh_dia_util(v_dia, s.unidade_id)
        and not exists (select 1 from nucleo.escala_ref e where e.alvo_tipo = 'setor' and e.alvo_id = s.id
                        and e.vigente_de <= v_dia and (e.vigente_ate is null or e.vigente_ate >= v_dia))
    )
    select x.* from (select * from escalas union all select * from sem_escala) x
    where v_hora >= x.inicio + make_interval(mins => v_min) and v_hora < x.inicio + make_interval(mins => v_min + 60)
      and not exists (select 1 from alerta.lista_presenca_enviada l where l.alvo = x.alvo and l.dia = v_dia)
    order by x.inicio, x.alvo
  loop
    v_lista := alerta.montar_lista_presenca(v_a.escala, v_dia, v_a.setor_id);
    if v_lista ->> 'estado' = 'sem_dado' then
      insert into alerta.lista_presenca_enviada (alvo, dia, setor_id, inicio, escala_nao_cadastrada, registrado_em, resultado, motivo)
      values (v_a.alvo, v_dia, v_a.setor_id, v_a.inicio, v_a.nao_cadastrada, v_agora, 'sem_dado',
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
      select coalesce(l.pessoa_id, case l.papel
               when 'dono' then (select u.pessoa_id from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo order by u.criado_em limit 1)
               when 'coordenador_do_setor' then (select p.id from nucleo.setor s join nucleo.pessoa_ref p on p.chave_dp = s.coordenador_chave_dp where s.id = v_a.setor_id)
             end) as pessoa_id, l.papel, l.canal
      from lista l
    )
    insert into alerta.entrega (tipo, dia, referencia, carga, destinatario, papel, canal, estado, proxima_tentativa_em)
    select 'lista_presenca', v_dia, v_a.alvo, v_lista || jsonb_build_object('titulo', 'Lista de presença'), r.pessoa_id, r.papel, r.canal,
           case when r.pessoa_id is null then 'sem_destinatario' else 'pendente' end, case when r.pessoa_id is not null then v_agora end
    from resolvida r
    on conflict on constraint entrega_unica do nothing;
    select count(*) into v_entregas from alerta.entrega e
    where e.tipo = 'lista_presenca' and e.dia = v_dia and e.referencia = v_a.alvo and e.destinatario is not null;

    insert into alerta.lista_presenca_enviada (alvo, dia, setor_id, inicio, escala_nao_cadastrada, registrado_em, resultado, entregas)
    values (v_a.alvo, v_dia, v_a.setor_id, v_a.inicio, v_a.nao_cadastrada, v_agora,
            case when v_entregas = 0 then 'sem_destinatario' else 'enfileirada' end, v_entregas);
    v_n := v_n + (v_entregas > 0)::integer;
  end loop;
  return v_n;
end;
$$;
comment on function alerta.enviar_listas_presenca(timestamptz) is
  'Rotina lista-presenca: para cada escala de setor iniciada há presenca.lista_min_apos_inicio minutos, enfileira a lista uma vez por escala e dia. Sem dado do DP nada é enviado e o motivo fica em alerta.lista_presenca_enviada.';

revoke execute on function alerta.montar_lista_presenca(uuid, date, uuid), alerta.enviar_listas_presenca(timestamptz) from public;
grant execute on function alerta.montar_lista_presenca(uuid, date, uuid), alerta.enviar_listas_presenca(timestamptz) to service_role;

select cron.schedule('lista-presenca', '*/5 * * * *', 'select alerta.enviar_listas_presenca();');
