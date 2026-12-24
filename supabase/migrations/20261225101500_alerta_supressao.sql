-- Etapa 097 · lote F4-2 · supressão por contexto: não tratar como ausência o que o contexto explica.
-- Vale para as regras de ausência da ficha 12 (posto ou setor descoberto, individual e ausência cruzada).
-- O que o núcleo e a configuração já permitem decidir: saída curta (tolerância de config.regra_posto, com
-- exceção por pessoa; padrão em posto.saida_curta_ignorada_min), feriado, afastamento (só a situação,
-- nunca o motivo), fora da escala, intervalo da escala, pausa prevista e os primeiros/últimos minutos da escala.
-- Férias, folga, banco de horas, reunião, treinamento, rota externa e hora extra autorizada dependem de
-- dado que o Departamento Pessoal ainda não entrega ao núcleo: ficam "aguardando implantação" (pedido ao mural, F5).
-- A ocorrência suprimida é gravada com suprimida_por (para medir a regra) e não lista nem avisa.
-- Verificação: 20261225101500_alerta_supressao.verify.sql · Reversão: supabase/rollback/20261225101500_alerta_supressao.down.sql

select set_config('p360.motivo', 'carga inicial: borda da escala sem alerta de ausência (etapa 097)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('motor.borda_escala_min', '15'::jsonb, 'min',
   'Minutos no começo e no fim da escala em que ausência do posto não abre alerta.',
   'plano, etapa 097 (proposta inicial)', 'proposta_inicial', true)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

create or replace function alerta.contexto_suprime(p_regra text, p_recorte bigint, p_instante timestamptz, p_valor numeric default null) returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_r alerta.regra;
  v_rec medida.recorte;
  v_pessoa nucleo.pessoa_ref;
  v_setor nucleo.setor;
  v_unidade_ind text;
  v_fuso text;
  v_dia date;
  v_hora time;
  v_esc record;
  v_tol_posto integer;
  v_pausas jsonb := '[]'::jsonb;
  v_borda integer := coalesce(config.valor_numerico('motor.borda_escala_min'), 0)::integer;
  v_tolerancia integer;
begin
  select r.* into v_r from alerta.regra r where r.codigo = p_regra;
  -- Só regra de ausência (ficha 12): posto ou setor descoberto, individual, ausência cruzada.
  if not found or v_r.painel <> 12 or coalesce(v_r.grupo, '') !~* '(individual|descoberto|aus[eê]ncia)' then
    return null;
  end if;
  select r.* into v_rec from medida.recorte r where r.id = p_recorte;
  select x.fuso into v_fuso from nucleo.expediente_padrao() x;
  v_dia := (p_instante at time zone v_fuso)::date;
  v_hora := (p_instante at time zone v_fuso)::time;
  if v_rec.pessoa is not null then
    select p.* into v_pessoa from nucleo.pessoa_ref p where p.chave_dp = v_rec.pessoa;
  end if;
  select s.* into v_setor from nucleo.setor s where s.chave_origem = v_rec.setor or s.id = v_pessoa.setor_id order by (s.chave_origem = v_rec.setor) desc limit 1;

  -- Regra de posto vigente da pessoa (cargo e setor, com a exceção por pessoa por cima).
  if v_pessoa.id is not null then
    select g.tolerancia_saida_curta_min, coalesce(g.pausas_previstas, '[]'::jsonb) into v_tol_posto, v_pausas
    from config.regra_posto_vigente(v_pessoa.id, v_dia) g;
  end if;

  -- Saída curta: o valor observado é a duração em minutos.
  select i.unidade into v_unidade_ind from medida.indicador i where i.codigo = v_r.indicador;
  if p_valor is not null and v_unidade_ind = 'min' then
    v_tolerancia := coalesce(v_tol_posto, config.valor_numerico('posto.saida_curta_ignorada_min')::integer);
    if p_valor <= v_tolerancia then
      return 'saida_curta';
    end if;
  end if;

  if nucleo.eh_feriado(v_dia, coalesce(v_pessoa.unidade_id, v_setor.unidade_id)) then
    return 'feriado';
  end if;
  -- Do DP lê-se só a situação, nunca o motivo.
  if v_pessoa.id is not null and v_pessoa.situacao <> 'ativo' then
    return 'afastamento';
  end if;

  -- Escala: da pessoa (com a do setor por trás) ou, sem pessoa, a do setor; sem cadastro, a régua padrão.
  if v_pessoa.id is not null then
    select e.hora_inicio, e.hora_fim, e.intervalo_inicio, e.intervalo_fim, e.dia_de_trabalho into v_esc
    from nucleo.escala_vigente(v_pessoa.id, v_dia) e;
  else
    select e.hora_inicio, e.hora_fim, e.intervalo_inicio, e.intervalo_fim,
           extract(isodow from v_dia)::smallint = any (e.dias_semana) as dia_de_trabalho into v_esc
    from nucleo.escala_ref e
    where e.alvo_tipo = 'setor' and e.alvo_id = v_setor.id and e.vigente_de <= v_dia and (e.vigente_ate is null or e.vigente_ate >= v_dia)
    order by e.vigente_de desc limit 1;
  end if;
  if v_esc.hora_inicio is null then
    select x.hora_inicio, x.hora_fim, null::time as intervalo_inicio, null::time as intervalo_fim,
           extract(isodow from v_dia)::smallint = any (x.dias_semana) as dia_de_trabalho into v_esc
    from nucleo.expediente_padrao() x;
  end if;
  if not coalesce(v_esc.dia_de_trabalho, false) or v_hora < v_esc.hora_inicio or v_hora >= v_esc.hora_fim then
    return 'fora_da_escala';
  end if;
  if v_esc.intervalo_inicio is not null and v_hora >= v_esc.intervalo_inicio and v_hora < v_esc.intervalo_fim then
    return 'intervalo';
  end if;
  if v_hora < v_esc.hora_inicio + make_interval(mins => v_borda) or v_hora >= v_esc.hora_fim - make_interval(mins => v_borda) then
    return 'borda_da_escala';
  end if;

  -- Pausas previstas do posto: lista de {"inicio": "HH:MM", "fim": "HH:MM"}; item fora desse formato é ignorado.
  if v_pessoa.id is not null then
    if exists (
      select 1 from jsonb_array_elements(case when jsonb_typeof(v_pausas) = 'array' then v_pausas else '[]'::jsonb end) p
      where (p ->> 'inicio') ~ '^[0-2][0-9]:[0-5][0-9]$' and (p ->> 'fim') ~ '^[0-2][0-9]:[0-5][0-9]$'
        and v_hora >= (p ->> 'inicio')::time and v_hora < (p ->> 'fim')::time
    ) then
      return 'pausa_prevista';
    end if;
  end if;
  return null;
end;
$$;
comment on function alerta.contexto_suprime(text, bigint, timestamptz, numeric) is
  'Motivo de contexto que explica uma ausência (saída curta, feriado, afastamento, fora da escala, intervalo, borda da escala, pausa prevista) ou nulo. Só para regras de ausência da ficha 12. Nunca lê o motivo do afastamento.';
