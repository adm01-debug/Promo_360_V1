-- Etapa 090 · lote F4-1 · horas úteis pela escala do setor, com as marcas "escala não cadastrada" e
-- "calendário incompleto". As réguas nucleo.eh_dia_util, nucleo.horas_uteis_entre e nucleo.somar_dias_uteis
-- já existem desde a F2 (etapa 042) com o terceiro argumento = unidade; trocar a assinatura quebraria quem
-- já usa. Aqui entra só o que faltava: a conta por setor, que nunca devolve horas corridas em silêncio.
-- Verificação: 20261225100600_nucleo_horas_uteis_setor.verify.sql · Reversão: supabase/rollback/20261225100600_nucleo_horas_uteis_setor.down.sql

create function nucleo.horas_uteis_do_setor(p_inicio timestamptz, p_fim timestamptz, p_setor uuid)
returns table (horas numeric, escala_nao_cadastrada boolean, calendario_incompleto boolean)
language plpgsql
stable
set search_path = ''
as $$
declare
  v_unidade uuid;
  v_tem_escala boolean;
  v_fuso text;
begin
  -- Espelho de feriados vazio: marca e não devolve número (o indicador fica "sem dado").
  if not nucleo.feriados_carregados() then
    return query select null::numeric, null::boolean, true;
    return;
  end if;
  select s.unidade_id into v_unidade from nucleo.setor s where s.id = p_setor;
  select x.fuso into v_fuso from nucleo.expediente_padrao() x;
  select exists (
    select 1 from nucleo.escala_ref e
    where e.alvo_tipo = 'setor' and e.alvo_id = p_setor
      and e.vigente_de <= (p_fim at time zone v_fuso)::date
      and (e.vigente_ate is null or e.vigente_ate >= (p_inicio at time zone v_fuso)::date)
  ) into v_tem_escala;

  if not v_tem_escala then
    return query select nucleo.horas_uteis_entre(p_inicio, p_fim, v_unidade), true, false;
    return;
  end if;

  return query
  select coalesce(sum(
           extract(epoch from (least(p_fim, j.fecha) - greatest(p_inicio, j.abre))) / 3600.0
           - coalesce(greatest(extract(epoch from (least(p_fim, j.volta) - greatest(p_inicio, j.sai))) / 3600.0, 0), 0)
         ), 0)::numeric,
         false, false
  from (
    select (g.dia::date + e.hora_inicio) at time zone v_fuso as abre,
           (g.dia::date + e.hora_fim) at time zone v_fuso as fecha,
           (g.dia::date + e.intervalo_inicio) at time zone v_fuso as sai,
           (g.dia::date + e.intervalo_fim) at time zone v_fuso as volta
    from generate_series((p_inicio at time zone v_fuso)::date, (p_fim at time zone v_fuso)::date, interval '1 day') g(dia)
    join nucleo.escala_ref e
      on e.alvo_tipo = 'setor' and e.alvo_id = p_setor
     and e.vigente_de <= g.dia::date and (e.vigente_ate is null or e.vigente_ate >= g.dia::date)
     and extract(isodow from g.dia)::smallint = any (e.dias_semana)
    where not nucleo.eh_feriado(g.dia::date, v_unidade)
  ) j
  where least(p_fim, j.fecha) > greatest(p_inicio, j.abre);
end;
$$;
comment on function nucleo.horas_uteis_do_setor(timestamptz, timestamptz, uuid) is
  'Horas úteis entre dois instantes pela escala do setor (nucleo.escala_ref). Setor sem escala: régua padrão e escala_nao_cadastrada = verdadeiro. Espelho de feriados vazio: horas nulas e calendario_incompleto = verdadeiro.';
revoke execute on function nucleo.horas_uteis_do_setor(timestamptz, timestamptz, uuid) from public;
grant execute on function nucleo.horas_uteis_do_setor(timestamptz, timestamptz, uuid) to authenticated, service_role;
