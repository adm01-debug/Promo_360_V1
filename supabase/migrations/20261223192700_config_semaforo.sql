-- Etapa 059 · lote F2-3 · a cor do semáforo calculada por uma função única: "sem dado" nunca é
-- verde, e amarelo parado vira vermelho. Regra do bloco 5 de docs/paineis/01-visao-geral.md.
-- A tabela medida.estado_semaforo e a rotina semaforo-envelhecer são da F4 e chamam estas funções
-- (config.calcular_cor guarda a regra; medida.calcular_semaforo aplica a cada indicador).
-- Verificação: 20261223192700_config_semaforo.verify.sql · Reversão: supabase/rollback/20261223192700_config_semaforo.down.sql

create type config.cor as enum ('verde', 'amarelo', 'vermelho', 'cinza');

-- Ordem da regra:
--   1. alerta crítico aberto → vermelho (a cor nunca é melhor que a do pior alerta crítico);
--   2. sem dado → cinza;
--   3. meta em branco ([SUA META]) → cinza (a confirmar com o dono);
--   4. dentro da meta → verde, ou amarelo se há alerta em tratamento pela própria área;
--   5. fora da meta dentro da tolerância → amarelo; além da tolerância → vermelho.
-- p_sentido: 'maior_melhor' ou 'menor_melhor'. Sentido desconhecido → cinza (na dúvida, não é verde).
create function config.calcular_cor(
  p_tem_dado boolean,
  p_valor numeric,
  p_meta numeric,
  p_sentido text,
  p_tolerancia_pct numeric,
  p_critico_aberto boolean,
  p_alerta_em_tratamento boolean
) returns config.cor
language sql
immutable
set search_path = ''
as $$
  select case
    when coalesce(p_critico_aberto, false) then 'vermelho'
    when not coalesce(p_tem_dado, false) or p_valor is null then 'cinza'
    when p_meta is null then 'cinza'
    when p_sentido is null or p_sentido not in ('maior_melhor', 'menor_melhor') then 'cinza'
    when (p_sentido = 'maior_melhor' and p_valor >= p_meta) or (p_sentido = 'menor_melhor' and p_valor <= p_meta) then
      case when coalesce(p_alerta_em_tratamento, false) then 'amarelo' else 'verde' end
    when p_meta <> 0 and abs(p_valor - p_meta) / abs(p_meta) * 100 <= coalesce(p_tolerancia_pct, 0) then 'amarelo'
    else 'vermelho'
  end::config.cor;
$$;
comment on function config.calcular_cor(boolean, numeric, numeric, text, numeric, boolean, boolean) is
  'Cor do semáforo. Sem dado nunca é verde; crítico aberto é vermelho; meta em branco é cinza.';

-- Lê um parâmetro numérico. Roda com o privilégio de quem chama (o motor, F4).
create function config.valor_numerico(p_chave text) returns numeric
language sql
stable
set search_path = ''
as $$
  select (p.valor #>> '{}')::numeric from config.parametro p
  where p.chave = p_chave and jsonb_typeof(p.valor) = 'number';
$$;
comment on function config.valor_numerico(text) is 'Valor numérico de um parâmetro; nulo se não existe ou não é número.';

-- O amarelo venceu? Conta dias úteis (régua única, calendário da empresa) no fuso de São Paulo.
create function config.amarelo_venceu(p_amarelo_desde timestamptz, p_agora timestamptz) returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    nucleo.dias_uteis_entre(
      (p_amarelo_desde at time zone x.fuso)::date, (p_agora at time zone x.fuso)::date, null
    ) >= config.valor_numerico('semaforo.amarelo_vira_vermelho_dias_uteis'),
    false)
  from nucleo.expediente_padrao() x;
$$;
comment on function config.amarelo_venceu(timestamptz, timestamptz) is
  'Verdadeiro quando o amarelo já dura os dias úteis do parâmetro semaforo.amarelo_vira_vermelho_dias_uteis: vira vermelho.';

revoke execute on function config.calcular_cor(boolean, numeric, numeric, text, numeric, boolean, boolean) from public;
revoke execute on function config.valor_numerico(text) from public;
revoke execute on function config.amarelo_venceu(timestamptz, timestamptz) from public;
grant execute on function config.calcular_cor(boolean, numeric, numeric, text, numeric, boolean, boolean) to authenticated, service_role;
grant execute on function config.valor_numerico(text) to service_role;
grant execute on function config.amarelo_venceu(timestamptz, timestamptz) to service_role;

select set_config('p360.motivo', 'carga inicial: regras do semáforo (etapa 059)', false);

insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('semaforo.amarelo_vira_vermelho_dias_uteis', '5'::jsonb, 'dias úteis', 'Amarelo que não volta ao verde vira vermelho depois de quantos dias úteis.', 'ficha do painel 01, bloco 5 (espinha, seção 3.2)', 'vigente', false),
  ('semaforo.amarelo_tolerancia_pct', '10'::jsonb, '%', 'Até quanto pior que a meta ainda é amarelo.', 'proposta inicial (ficha do painel 01, bloco 5)', 'proposta_inicial', false),
  ('semaforo.permanencia_minima_dia_min', '30'::jsonb, 'min', 'Número do dia: a cor só muda depois de a condição se manter por quantos minutos.', 'proposta inicial (ficha do painel 01, bloco 5)', 'proposta_inicial', false),
  ('semaforo.permanencia_minima_mes_dias', '1'::jsonb, 'dias', 'Número do mês: a cor só muda depois de a condição se manter por quantos dias.', 'proposta inicial (ficha do painel 01, bloco 5)', 'proposta_inicial', false)
on conflict (chave) do nothing;

select set_config('p360.motivo', '', false);
