-- Etapa 103 · lote F4-3 · lista de presença de escala que começa perto da meia-noite.
-- Verificação: 20261228000300_lista_presenca_meia_noite.verify.sql · Reversão: supabase/rollback/20261228000300_lista_presenca_meia_noite.down.sql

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
      -- Leitura do dia da escala; escala que começa perto da meia-noite aceita o que chega até 2 horas depois.
      and (a.periodo_tipo = 'agora' or (a.periodo_tipo = 'dia' and a.periodo_inicio = p_dia))
      and a.gerado_em >= (p_dia::timestamp at time zone 'America/Sao_Paulo')
      and a.gerado_em < (greatest((p_dia + 1)::timestamp, p_dia + coalesce(v_escala.hora_inicio, time '08:00') + interval '2 hours')
                         at time zone 'America/Sao_Paulo')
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
      select coalesce(l.pessoa_id, case l.papel
               when 'dono' then (select u.pessoa_id from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo order by u.criado_em limit 1)
               when 'coordenador_do_setor' then (select p.id from nucleo.setor s join nucleo.pessoa_ref p on p.chave_dp = s.coordenador_chave_dp where s.id = v_a.setor_id)
             end) as pessoa_id, l.papel, l.canal
      from lista l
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
