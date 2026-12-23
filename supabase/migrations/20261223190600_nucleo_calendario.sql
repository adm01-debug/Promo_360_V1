-- Etapa 042 · lote F2-1 · a régua única de dias úteis e de horas úteis (manual, seção 7.1):
-- 08h–18h, segunda a sexta, feriados do DP, fuso de São Paulo. Mesma conta do kit de tarefas
-- (Promo_Tarefas_Integra-o_Sistemas, docs/dias-uteis.md): os casos de teste de lá são repetidos aqui.
-- O motor (F4) chama estas funções; não duplica a conta.
-- O uuid das cinco primeiras é a unidade: nulo = contam todos os feriados (calendário da empresa);
-- com unidade, contam os que valem para todas e os daquela unidade.
-- Verificação: 20261223190600_nucleo_calendario.verify.sql · Reversão: supabase/rollback/20261223190600_nucleo_calendario.down.sql

create function nucleo.eh_feriado(p_dia date, p_unidade uuid) returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from nucleo.feriado_ref f
    where f.data = p_dia and f.removido_em is null
      and (p_unidade is null or f.unidade_id is null or f.unidade_id = p_unidade)
  );
$$;

create function nucleo.eh_dia_util(p_dia date, p_unidade uuid) returns boolean
language sql
stable
set search_path = ''
as $$
  select extract(isodow from p_dia)::smallint = any (x.dias_semana) and not nucleo.eh_feriado(p_dia, p_unidade)
  from nucleo.expediente_padrao() x;
$$;

-- Dias úteis depois de p_inicio até p_fim, inclusive (segunda → segunda seguinte = 5).
create function nucleo.dias_uteis_entre(p_inicio date, p_fim date, p_unidade uuid) returns integer
language sql
stable
set search_path = ''
as $$
  select count(*)::integer
  from generate_series(p_inicio + 1, p_fim, interval '1 day') g(dia)
  where nucleo.eh_dia_util(g.dia::date, p_unidade);
$$;

-- Soma (ou, com n negativo, tira) n dias úteis. n = 0 devolve a própria data, sem ajustar.
create function nucleo.somar_dias_uteis(p_inicio date, p_dias integer, p_unidade uuid) returns date
language plpgsql
stable
set search_path = ''
as $$
declare
  v_dia date := p_inicio;
  v_faltam integer := abs(p_dias);
  v_passo integer := sign(p_dias)::integer;
  v_voltas integer := 0;
begin
  if p_inicio is null or p_dias is null then
    return null;
  end if;
  while v_faltam > 0 loop
    v_dia := v_dia + v_passo;
    if nucleo.eh_dia_util(v_dia, p_unidade) then
      v_faltam := v_faltam - 1;
    end if;
    v_voltas := v_voltas + 1;
    if v_voltas > 36600 then
      raise exception 'somar_dias_uteis: intervalo grande demais (% dias úteis)', p_dias;
    end if;
  end loop;
  return v_dia;
end;
$$;

-- Horas dentro do expediente entre dois instantes. O dia é cortado no fuso de São Paulo.
create function nucleo.horas_uteis_entre(p_inicio timestamptz, p_fim timestamptz, p_unidade uuid) returns numeric
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(extract(epoch from (least(p_fim, j.fecha) - greatest(p_inicio, j.abre))) / 3600.0), 0)::numeric
  from (
    select (g.dia::date + x.hora_inicio) at time zone x.fuso as abre,
           (g.dia::date + x.hora_fim) at time zone x.fuso as fecha
    from nucleo.expediente_padrao() x
    cross join lateral generate_series(
      (p_inicio at time zone x.fuso)::date, (p_fim at time zone x.fuso)::date, interval '1 day'
    ) g(dia)
    where nucleo.eh_dia_util(g.dia::date, p_unidade)
  ) j
  where least(p_fim, j.fecha) > greatest(p_inicio, j.abre);
$$;

-- Instante em que vencem p_horas horas úteis contadas de p_inicio. Começar fora do expediente conta
-- da próxima abertura; 18h em ponto já está fora. Zero hora devolve o próprio instante.
create function nucleo.prazo_em_horas_uteis(p_inicio timestamptz, p_horas numeric, p_unidade uuid) returns timestamptz
language plpgsql
stable
set search_path = ''
as $$
declare
  v_abre_h time;
  v_fecha_h time;
  v_fuso text;
  v_dia date;
  v_abre timestamptz;
  v_fecha timestamptz;
  v_de timestamptz;
  v_resta interval;
  v_voltas integer := 0;
begin
  if p_inicio is null or p_horas is null then
    return null;
  end if;
  if p_horas <= 0 then
    return p_inicio;
  end if;
  select x.hora_inicio, x.hora_fim, x.fuso into v_abre_h, v_fecha_h, v_fuso from nucleo.expediente_padrao() x;
  v_resta := p_horas * interval '1 hour';
  v_dia := (p_inicio at time zone v_fuso)::date;
  loop
    if nucleo.eh_dia_util(v_dia, p_unidade) then
      v_abre := (v_dia + v_abre_h) at time zone v_fuso;
      v_fecha := (v_dia + v_fecha_h) at time zone v_fuso;
      v_de := greatest(p_inicio, v_abre);
      if v_de < v_fecha then
        if v_fecha - v_de >= v_resta then
          return v_de + v_resta;
        end if;
        v_resta := v_resta - (v_fecha - v_de);
      end if;
    end if;
    v_dia := v_dia + 1;
    v_voltas := v_voltas + 1;
    if v_voltas > 36600 then
      raise exception 'prazo_em_horas_uteis: prazo grande demais (% horas úteis)', p_horas;
    end if;
  end loop;
end;
$$;

-- Horas dentro da escala da pessoa entre dois instantes, descontado o intervalo. Serve ao tempo de
-- resposta, que só conta dentro da escala. Feriado da unidade da pessoa não conta como dia de escala.
create function nucleo.horas_de_escala_entre(p_pessoa uuid, p_inicio timestamptz, p_fim timestamptz) returns numeric
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(
           extract(epoch from (least(p_fim, j.fim) - greatest(p_inicio, j.ini)))
           - case when j.int_ini is not null and least(p_fim, j.int_fim) > greatest(p_inicio, j.int_ini)
                  then extract(epoch from (least(p_fim, j.int_fim) - greatest(p_inicio, j.int_ini)))
                  else 0 end
         ) / 3600.0, 0)::numeric
  from (
    select (g.dia::date + e.hora_inicio) at time zone x.fuso as ini,
           -- Turno que termina no dia seguinte (fim antes do início) fecha um dia depois.
           (g.dia::date + e.hora_fim + case when e.hora_fim <= e.hora_inicio then interval '1 day' else interval '0' end)
             at time zone x.fuso as fim,
           (g.dia::date + e.intervalo_inicio) at time zone x.fuso as int_ini,
           (g.dia::date + e.intervalo_fim) at time zone x.fuso as int_fim
    from nucleo.expediente_padrao() x
    cross join lateral generate_series(
      (p_inicio at time zone x.fuso)::date - 1, (p_fim at time zone x.fuso)::date, interval '1 day'
    ) g(dia)
    cross join lateral nucleo.escala_vigente(p_pessoa, g.dia::date) e
    where e.dia_de_trabalho
      and not nucleo.eh_feriado(g.dia::date, (select p.unidade_id from nucleo.pessoa_ref p where p.id = p_pessoa))
  ) j
  where least(p_fim, j.fim) > greatest(p_inicio, j.ini);
$$;

comment on function nucleo.eh_dia_util(date, uuid) is 'Segunda a sexta que não é feriado (régua única do manual).';
comment on function nucleo.dias_uteis_entre(date, date, uuid) is 'Dias úteis depois do início até o fim, inclusive.';
comment on function nucleo.horas_uteis_entre(timestamptz, timestamptz, uuid) is 'Horas dentro do expediente 08h–18h de dias úteis, no fuso de São Paulo.';
comment on function nucleo.prazo_em_horas_uteis(timestamptz, numeric, uuid) is 'Instante em que vencem N horas úteis contadas do início.';
comment on function nucleo.horas_de_escala_entre(uuid, timestamptz, timestamptz) is 'Horas dentro da escala da pessoa, descontado o intervalo.';

revoke execute on function nucleo.eh_feriado(date, uuid) from public;
revoke execute on function nucleo.eh_dia_util(date, uuid) from public;
revoke execute on function nucleo.dias_uteis_entre(date, date, uuid) from public;
revoke execute on function nucleo.somar_dias_uteis(date, integer, uuid) from public;
revoke execute on function nucleo.horas_uteis_entre(timestamptz, timestamptz, uuid) from public;
revoke execute on function nucleo.prazo_em_horas_uteis(timestamptz, numeric, uuid) from public;
revoke execute on function nucleo.horas_de_escala_entre(uuid, timestamptz, timestamptz) from public;
grant execute on function nucleo.eh_feriado(date, uuid) to authenticated, service_role;
grant execute on function nucleo.eh_dia_util(date, uuid) to authenticated, service_role;
grant execute on function nucleo.dias_uteis_entre(date, date, uuid) to authenticated, service_role;
grant execute on function nucleo.somar_dias_uteis(date, integer, uuid) to authenticated, service_role;
grant execute on function nucleo.horas_uteis_entre(timestamptz, timestamptz, uuid) to authenticated, service_role;
grant execute on function nucleo.prazo_em_horas_uteis(timestamptz, numeric, uuid) to authenticated, service_role;
grant execute on function nucleo.horas_de_escala_entre(uuid, timestamptz, timestamptz) to authenticated, service_role;
