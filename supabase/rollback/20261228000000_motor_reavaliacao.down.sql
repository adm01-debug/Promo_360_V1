-- Desfaz 20261228000000_motor_reavaliacao.sql.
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

create or replace function alerta.sinalizar_critico() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.gravidade = 'critico' and new.estado = 'ativo' and new.suprimida_por is null and new.encerrada_em is null
     and (tg_op = 'INSERT' or old.estado is distinct from new.estado) then
    insert into alerta.sinal_critico (ocorrencia, painel, so_dono) values (new.id, new.painel, new.nivel = 'pessoa');
    delete from alerta.sinal_critico s
    where s.em < clock_timestamp() - make_interval(days => ingestao.prazo_de_retencao('alerta.sinal_critico'));
  end if;
  return new;
end;
$$;
drop trigger sinal_do_critico on alerta.ocorrencia;
create trigger sinal_do_critico
  after insert or update of estado on alerta.ocorrencia
  for each row execute function alerta.sinalizar_critico();
drop function medida.periodo_vigente(text, date, date, date);
alter table alerta.condicao_pendente drop column visto_em;
alter table alerta.regra drop column periodo_tipo;
select set_config('p360.motivo', 'reversão: validade da leitura', false);
delete from config.parametro where chave in ('motor.idade_maxima_leitura_min', 'motor.confirmacao_lacuna_max_min');
select set_config('p360.motivo', '', false);
