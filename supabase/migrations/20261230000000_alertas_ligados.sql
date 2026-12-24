-- Etapa 095 · lote F4-2 · liga 40 regras de alerta ao indicador que vigiam (lista e critérios: docs/paineis/ALERTAS-LIGACAO.md).
-- Nenhum limite é criado ou alterado. Em 34 delas o indicador já vem filtrado pela condição escrita na regra
-- (ex.: "e-mails sem resposta há mais de 24 h"): o motor dispara com qualquer valor acima de zero
-- (alerta.regra.conta_casos) em vez de comparar a contagem com o número do prazo.
-- Fase de silêncio e chave jurídica não mudam: nenhuma das 40 é de segurança física.
-- Verificação: 20261230000000_alertas_ligados.verify.sql · Reversão: supabase/rollback/20261230000000_alertas_ligados.down.sql

alter table alerta.regra add column conta_casos boolean not null default false;
comment on column alerta.regra.conta_casos is 'O indicador já conta só os casos que atendem à regra: qualquer valor acima de zero dispara e o limite principal não é comparado (o critério é aplicado pelo sistema dono).';

update alerta.regra r
set indicador = v.indicador, comparacao = v.comparacao, periodo_tipo = v.periodo_tipo,
    confirmacao_min = v.confirmacao_min, conta_casos = v.conta_casos
from (values
  ('A-P01-G0-04', 'P13.F2.I06', 'maior', null, null, false),
  ('A-P03-G0-07', 'P03.F4.I05', 'menor', 'mes', null, false),
  ('A-P04-G0-03', 'P04.F1.I03', 'menor', null, null, false),
  ('A-P04-G0-12', 'P04.F2.I03', 'maior', null, null, false),
  ('A-P04-G0-18', 'P04.F6.I07', 'maior', null, null, true),
  ('A-P05-G0-04', 'P05.F3.I04', 'maior', null, null, true),
  ('A-P07-G0-04', 'P07.E.05', 'maior', null, null, true),
  ('A-P07-G0-09', 'P07.F2.I06', 'maior', null, null, true),
  ('A-P07-G0-10', 'P07.F6.I02', 'maior', null, null, true),
  ('A-P08-G0-07', 'P08.E.01', 'maior', null, null, true),
  ('A-P08-G0-08', 'P08.F2.I02', 'maior', null, null, true),
  ('A-P09-G0-05', 'P09.E.04', 'maior', null, null, true),
  ('A-P09-G0-07', 'P09.E.06', 'maior', null, null, true),
  ('A-P10-G0-09', 'P10.F13.I03', 'maior', null, null, true),
  ('A-P10-G0-10', 'P10.F1.I05', 'maior', null, null, true),
  ('A-P10-G0-20', 'P10.F8.I01', 'maior', null, null, true),
  ('A-P10-G0-21', 'P10.F8.I02', 'maior', null, null, true),
  ('A-P10-G0-23', 'P10.F8.I04', 'maior', null, null, true),
  ('A-P10-G0-24', 'P10.F10.I01', 'maior', null, null, true),
  ('A-P10-G0-25', 'P10.F10.I04', 'maior', null, null, true),
  ('A-P10-G0-27', 'P10.F12.I02', 'maior', null, null, true),
  ('A-P10-G0-28', 'P10.F12.I05', 'maior', null, null, true),
  ('A-P10-G0-29', 'P10.F12.I06', 'maior', null, null, true),
  ('A-P10-G0-30', 'P10.F13.I01', 'maior', null, null, true),
  ('A-P10-G0-31', 'P10.F13.I04', 'maior', null, null, true),
  ('A-P10-G0-32', 'P10.F13.I05', 'maior', null, null, true),
  ('A-P11-G3-01', 'P11.F6.I02', 'maior', null, null, true),
  ('A-P11-G3-03', 'P11.F1.I02', 'maior', null, null, true),
  ('A-P11-G4-05', 'P11.F3.I07', 'maior', null, null, true),
  ('A-P11-G4-06', 'P11.F2.I06', 'maior', null, null, true),
  ('A-P12-G4-01', 'P12.E.03', 'maior', null, 15, true),
  ('A-P12-G5-01', 'P12.F14.I02', 'maior', null, null, true),
  ('A-P12-G7-02', 'P10.F7.I02', 'maior', null, null, true),
  ('A-P12-G7-03', 'P10.F7.I01', 'maior', null, null, true),
  ('A-P12-G8-07', 'P12.F6.I06', 'maior', 'semana', null, false),
  ('A-P12-G9-02', 'P12.F4.I01', 'menor', 'semana', null, false),
  ('A-P13-G0-03', 'P13.F5.I01', 'maior', null, null, true),
  ('A-P13-G0-09', 'P13.F2.I07', 'maior', null, null, true),
  ('A-P13-G0-14', 'P13.F2.I05', 'maior', null, null, true),
  ('A-P13-G0-16', 'P13.F6.I04', 'maior', null, null, true)
) as v (codigo, indicador, comparacao, periodo_tipo, confirmacao_min, conta_casos)
where r.codigo = v.codigo and r.indicador is null;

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
  v_vistos bigint[];
  v_idade integer;
  v_idade_padrao integer := config.valor_numerico('motor.idade_maxima_leitura_min')::integer;
  v_lacuna integer := config.valor_numerico('motor.confirmacao_lacuna_max_min')::integer;
  v_abertas integer := 0;
  v_encerradas integer := 0;
  v_avaliadas integer := 0;
begin
  perform ingestao.exigir_rotina();
  if not pg_try_advisory_xact_lock(hashtextextended('alerta.avaliar', 0)) then
    return jsonb_build_object('resultado', 'ocupada');
  end if;

  for v_r in
    select r.*, case when r.conta_casos then 0 else l.valor end as limite
    from alerta.regra r
    left join config.limite_alerta l on l.regra_codigo = r.codigo and l.nome_limite = 'limite principal'
    where r.ativa and r.indicador is not null and (r.conta_casos or l.valor is not null)
      and (r.chave_juridica is null or config.chave_ligada(r.chave_juridica))
  loop
    -- Regra de horário só vale dentro do expediente.
    if v_r.tipo = 'horario' and not alerta.em_horario_util(v_agora) then
      -- Fora do expediente nada é observado: a contagem da confirmação não atravessa a noite.
      delete from alerta.condicao_pendente c where c.regra = v_r.codigo;
      continue;
    end if;
    v_vistos := '{}';
    v_idade := coalesce((select l.valor::integer from config.limite_alerta l
                         where l.regra_codigo = v_r.codigo and l.nome_limite = 'idade máxima em minutos'), v_idade_padrao);
    for v_v in
      select distinct on (v.recorte_id) v.recorte_id, v.valor, v.gerado_em, v.estado, v.fonte, v.referencia_abrir, v.nivel, s.estado as saude
      from medida.valor_atual v
      join medida.recorte r on r.id = v.recorte_id and r.extras = '{}'
      left join ingestao.saude_fonte s on s.fonte = v.fonte
      where v.indicador = v_r.indicador and ((v_r.nivel = 'pessoa') = (v.nivel = 'pessoa')) and v.periodo_tipo not in ('trimestre', 'ano')
        -- Só o período corrente, do tipo da regra, e leitura dentro da idade máxima.
        and (v_r.periodo_tipo is null or v.periodo_tipo = v_r.periodo_tipo)
        and medida.periodo_vigente(v.periodo_tipo, v.periodo_inicio, v.periodo_fim, v_hoje)
        and v.gerado_em >= v_agora - make_interval(mins => v_idade)
      order by v.recorte_id, array_position(array['agora', 'dia', 'semana', 'mes'], v.periodo_tipo), v.gerado_em desc
    loop
      v_avaliadas := v_avaliadas + 1;
      -- Sem dado ou fonte muda: não dispara nem encerra.
      continue when v_v.valor is null or v_v.estado in ('sem_dado', 'aguardando_implantacao') or coalesce(v_v.saude, '') in ('muda', 'com_erro');
      v_vistos := v_vistos || v_v.recorte_id;

      if v_r.tipo = 'repeticao' and not v_r.conta_casos then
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
        -- Enquanto aberta, a supressão é revista (só cai ou troca de motivo: alerta que já valia não some) e a
        -- regra liberada tira a ocorrência do silêncio. Só leitura de hoje derruba a supressão: a condição
        -- vista ontem à noite, fora da escala, não vira aviso na manhã seguinte sem ser confirmada.
        update alerta.ocorrencia o set atualizada_em = v_agora, valor_observado = v_observado, limite_usado = v_r.limite,
               suprimida_por = case when o.suprimida_por is null then null
                                    when (v_v.gerado_em at time zone 'America/Sao_Paulo')::date < v_hoje then o.suprimida_por
                                    else alerta.contexto_suprime(o.regra, o.recorte_id, v_agora, v_observado) end,
               estado = case when o.estado = 'silencio' and not alerta.em_silencio(o.regra) then 'ativo' else o.estado end
        where o.id = v_aberta.id;
        v_id := v_aberta.id;
      else
        -- Confirmação por tempo, quando a ficha pede.
        if v_r.confirmacao_min is not null then
          insert into alerta.condicao_pendente as c (regra, recorte_id, desde, visto_em) values (v_r.codigo, v_v.recorte_id, v_agora, v_agora)
          on conflict (regra, recorte_id) do update set
            desde = case when c.visto_em < v_agora - make_interval(mins => v_lacuna) then v_agora else c.desde end,
            visto_em = v_agora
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
    -- Recorte sem leitura válida nesta rodada: buraco de dado, a confirmação recomeça.
    delete from alerta.condicao_pendente c where c.regra = v_r.codigo and not (c.recorte_id = any (v_vistos));
  end loop;

  perform alerta.montar_atencao();
  return jsonb_build_object('resultado', 'ok', 'avaliadas', v_avaliadas, 'abertas', v_abertas, 'encerradas', v_encerradas);
end;
$$;
