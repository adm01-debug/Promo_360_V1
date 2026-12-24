-- Etapa 095 · lote F4-2 · alerta.ocorrencia, o avaliador e a rotina avaliar-alertas (a cada minuto).
-- Avalia só regra ligada a um indicador (alerta.regra.indicador). Indicador sem dado ou fonte muda não
-- dispara nem encerra. Mesma regra e mesmo recorte: atualiza a ocorrência aberta, não abre outra.
-- Nascem aqui, no mínimo (espinha, seção 6), as peças que as etapas 096 a 100 completam: segundo sinal,
-- supressão por contexto, fase de silêncio, lista de atenção e fila de avisos.
-- Verificação: 20261225101300_alerta_ocorrencia.verify.sql · Reversão: supabase/rollback/20261225101300_alerta_ocorrencia.down.sql

alter table config.limite_alerta
  add constraint limite_regra_do_catalogo foreign key (regra_codigo) references alerta.regra (codigo) not valid;
alter table config.destinatario_aviso
  add constraint destinatario_regra_do_catalogo foreign key (regra_codigo) references alerta.regra (codigo) not valid;

create table alerta.ocorrencia (
  id bigint generated always as identity primary key,
  regra text not null references alerta.regra (codigo),
  recorte_id bigint not null references medida.recorte (id),
  painel integer not null,
  nivel text not null check (nivel in ('empresa', 'departamento', 'pessoa')),
  aberta_em timestamptz not null default clock_timestamp(),
  atualizada_em timestamptz not null default clock_timestamp(),
  encerrada_em timestamptz,
  valor_observado numeric,
  limite_usado numeric,
  gravidade text not null check (gravidade in ('critico', 'resumo', 'painel')),
  estado text not null check (estado in ('silencio', 'ativo', 'lido', 'desfecho')),
  -- Chave de agrupamento: ocorrências com a mesma causa viram um item em "Precisa da sua atenção".
  causa text not null,
  referencia_abrir text check (referencia_abrir ~ '^https://'),
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  -- Etapa 096: confirmação por outro sistema.
  segundo_sinal_em timestamptz,
  segundo_sinal_fonte text,
  segundo_sinal_codigo text,
  segundo_sinal_estado text check (segundo_sinal_estado in ('confirmado', 'nao_encontrado', 'aguardando_implantacao', 'nao_mapeado')),
  -- Etapa 097: contexto que explica a ausência (nunca o motivo de um afastamento).
  suprimida_por text check (suprimida_por in ('saida_curta', 'fora_da_escala', 'feriado', 'afastamento', 'intervalo', 'pausa_prevista', 'borda_da_escala')),
  -- Etapa 105: desfecho apurado no sistema dono e lido da fonte (ninguém o digita aqui).
  desfecho text check (desfecho in ('confirmado', 'erro_de_processo', 'descartado', 'inconclusivo')),
  desfecho_em timestamptz
);
comment on table alerta.ocorrencia is 'Uma linha por condição de alerta aberta (regra × recorte), com valor observado, limite usado, gravidade, estado e fonte. Não guarda motivo de afastamento nem dado pessoal além do recorte.';
create unique index ocorrencia_aberta on alerta.ocorrencia (regra, recorte_id) where encerrada_em is null;
create index ocorrencia_painel_aberta on alerta.ocorrencia (painel, aberta_em desc) where encerrada_em is null;
create index ocorrencia_regra_aberta_em on alerta.ocorrencia (regra, aberta_em desc);

alter table alerta.ocorrencia enable row level security;
grant select on table alerta.ocorrencia to authenticated;
grant select on table alerta.ocorrencia to service_role;
create policy duas_etapas on alerta.ocorrencia as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_por_painel on alerta.ocorrencia for select to authenticated
  using (acesso.pode_ver_painel(painel) and (nivel <> 'pessoa' or acesso.eh_master()));

-- Condição que já bateu e ainda espera o tempo de confirmação da regra.
create table alerta.condicao_pendente (
  regra text not null references alerta.regra (codigo) on delete cascade,
  recorte_id bigint not null references medida.recorte (id) on delete cascade,
  desde timestamptz not null,
  primary key (regra, recorte_id)
);
comment on table alerta.condicao_pendente is 'Condição de alerta verdadeira que ainda não completou o tempo de confirmação da regra.';
alter table alerta.condicao_pendente enable row level security;
grant select on table alerta.condicao_pendente to service_role;
create policy duas_etapas on alerta.condicao_pendente as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_tecnica on alerta.condicao_pendente for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create function alerta.em_horario_util(p_instante timestamptz) returns boolean
language sql
stable
set search_path = ''
as $$
  select nucleo.eh_dia_util((p_instante at time zone x.fuso)::date, null)
     and (p_instante at time zone x.fuso)::time >= x.hora_inicio
     and (p_instante at time zone x.fuso)::time < x.hora_fim
  from nucleo.expediente_padrao() x;
$$;
comment on function alerta.em_horario_util(timestamptz) is 'Verdadeiro se o instante cai no expediente padrão de um dia útil.';

create function alerta.compara(p_valor numeric, p_comparacao text, p_limite numeric) returns boolean
language sql
immutable
set search_path = ''
as $$
  select case p_comparacao
    when 'maior' then p_valor > p_limite when 'maior_igual' then p_valor >= p_limite
    when 'menor' then p_valor < p_limite when 'menor_igual' then p_valor <= p_limite end;
$$;
comment on function alerta.compara(numeric, text, numeric) is 'Aplica a comparação da regra (maior, maior_igual, menor, menor_igual) entre o valor e o limite.';

-- Mínimos das etapas 096 a 100 (cada etapa troca o corpo pelo definitivo).
create function alerta.buscar_segundo_sinal(p_ocorrencia bigint) returns boolean
language sql security definer set search_path = '' as $$ select false; $$;
comment on function alerta.buscar_segundo_sinal(bigint) is 'Mínimo da etapa 095; a etapa 096 implementa a busca do segundo sinal.';
create function alerta.contexto_suprime(p_regra text, p_recorte bigint, p_instante timestamptz, p_valor numeric default null) returns text
language sql stable security definer set search_path = '' as $$ select null::text; $$;
comment on function alerta.contexto_suprime(text, bigint, timestamptz, numeric) is 'Mínimo da etapa 095; a etapa 097 implementa a supressão por contexto.';
create function alerta.em_silencio(p_regra text) returns boolean
language sql stable security definer set search_path = '' as $$ select false; $$;
comment on function alerta.em_silencio(text) is 'Mínimo da etapa 095; a etapa 098 implementa a fase de silêncio.';
create function alerta.montar_atencao() returns integer
language sql security definer set search_path = '' as $$ select 0; $$;
comment on function alerta.montar_atencao() is 'Mínimo da etapa 095; a etapa 099 monta a lista "Precisa da sua atenção".';
create function alerta.enfileirar(p_ocorrencia bigint) returns integer
language sql security definer set search_path = '' as $$ select 0; $$;
comment on function alerta.enfileirar(bigint) is 'Mínimo da etapa 095; a etapa 100 enfileira os avisos.';

create function alerta.avaliar(p_agora timestamptz default null) returns jsonb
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
      left join ingestao.saude_fonte s on s.fonte = v.fonte
      where v.indicador = v_r.indicador and ((v_r.nivel = 'pessoa') = (v.nivel = 'pessoa'))
      order by v.recorte_id, v.gerado_em desc
    loop
      v_avaliadas := v_avaliadas + 1;
      -- Sem dado ou fonte muda: não dispara nem encerra.
      continue when v_v.valor is null or v_v.estado in ('sem_dado', 'aguardando_implantacao') or coalesce(v_v.saude, '') in ('muda', 'com_erro');

      if v_r.tipo = 'repeticao' then
        -- N dias com ocorrência dentro de M dias (M em config.limite_alerta, "janela em dias"; padrão 10).
        select coalesce((select l.valor::integer from config.limite_alerta l where l.regra_codigo = v_r.codigo and l.nome_limite = 'janela em dias'), 10)
          into v_janela;
        select count(*) into v_observado from medida.serie_diaria s
        where s.indicador = v_r.indicador and s.recorte_id = v_v.recorte_id and s.dia > v_hoje - v_janela and s.valor > 0;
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
comment on function alerta.avaliar(timestamptz) is
  'Avalia as regras ligadas a um indicador: abre, atualiza ou encerra ocorrências. Sem dado e fonte muda não disparam nem encerram. Ao fim, monta a lista de atenção.';

revoke execute on function alerta.em_horario_util(timestamptz), alerta.compara(numeric, text, numeric), alerta.buscar_segundo_sinal(bigint),
  alerta.contexto_suprime(text, bigint, timestamptz, numeric), alerta.em_silencio(text), alerta.montar_atencao(), alerta.enfileirar(bigint),
  alerta.avaliar(timestamptz) from public;
grant execute on function alerta.em_horario_util(timestamptz), alerta.compara(numeric, text, numeric), alerta.buscar_segundo_sinal(bigint),
  alerta.contexto_suprime(text, bigint, timestamptz, numeric), alerta.em_silencio(text), alerta.montar_atencao(), alerta.enfileirar(bigint),
  alerta.avaliar(timestamptz) to service_role;

-- O semáforo passa a enxergar os alertas: crítico aberto pesa na cor; alerta já lido conta como "em tratamento".
create or replace function medida.alertas_do_painel(p_painel integer, p_empresa text)
returns table (critico_aberto boolean, em_tratamento boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(bool_or(o.gravidade = 'critico' and o.estado = 'ativo'), false),
         coalesce(bool_or(o.estado = 'lido'), false)
  from alerta.ocorrencia o
  join medida.recorte r on r.id = o.recorte_id
  where o.painel = p_painel and o.encerrada_em is null and o.suprimida_por is null
    and (p_empresa = 'todas' or r.empresa = p_empresa);
$$;

select cron.schedule('avaliar-alertas', '* * * * *', 'select alerta.avaliar();');
