-- Etapa 104 · lote F4-3 · vigia dos avisos: rotina vigia-avisos (15 minutos) e alerta.vigiar().
-- Mede o alerta que não chegou a ninguém (P13.F2.I08) e há quantas horas saiu o último resumo diário
-- (P13.F2.I09), gravados como itens da fonte interna `promo360`. O que o vigia acha entra em
-- "Precisa da sua atenção" (alerta.pendencia) e gera aviso por canal diferente do que falhou.
-- Aviso "aguardando_porta" (a porta de envio do Zapp ainda não existe) é contado à parte: não é falha de entrega.
-- Prazo sem entrega: config.parametro motor.vigia_prazo_entrega_min (proposta inicial, ajustável). O plano cita
-- config.limite_alerta, que é por regra do catálogo; não há regra do catálogo para este número, por isso parâmetro.
-- Verificação: 20261225102200_alerta_vigia.verify.sql · Reversão: supabase/rollback/20261225102200_alerta_vigia.down.sql

select set_config('p360.motivo', 'carga inicial: prazos do vigia dos avisos (etapa 104)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('motor.vigia_prazo_entrega_min', '15'::jsonb, 'min',
   'Depois de quantos minutos um alerta crítico sem nenhuma entrega confirmada conta como "não chegou a ninguém".',
   'plano, etapa 104 (proposta inicial)', 'proposta_inicial', true),
  ('motor.vigia_resumo_tolerancia_min', '15'::jsonb, 'min',
   'Tolerância depois da hora do resumo diário (08:00) para considerar que ele não foi enviado.',
   'plano, etapa 104 (08:15)', 'proposta_inicial', true)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

create function alerta.vigiar(p_agora timestamptz default null) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_local timestamp := v_agora at time zone 'America/Sao_Paulo';
  v_dia date := v_local::date;
  v_prazo integer := config.valor_numerico('motor.vigia_prazo_entrega_min')::integer;
  v_tol integer := config.valor_numerico('motor.vigia_resumo_tolerancia_min')::integer;
  v_hora_resumo time := (select (p.valor #>> '{}')::time from config.parametro p where p.chave = 'resumo.hora');
  v_nao_chegou integer;
  v_aguardando integer;
  v_canal_falho text;
  v_ultimo timestamptz;
  v_resumo_falhou boolean := false;
  v_dono uuid := (select u.pessoa_id from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo order by u.criado_em limit 1);
  v_p record;
begin
  perform ingestao.exigir_rotina();

  -- Crítico aberto, fora do silêncio e não suprimido, sem nenhuma entrega confirmada.
  with criticas as (
    select o.id, o.aberta_em,
           count(e.id) as n,
           count(e.id) filter (where e.estado = 'entregue') as entregues,
           count(e.id) filter (where e.estado in ('falhou', 'sem_destinatario')) as perdidas,
           count(e.id) filter (where e.estado = 'aguardando_porta') as na_porta,
           min(e.canal) filter (where e.estado = 'falhou') as canal_falho
    from alerta.ocorrencia o
    left join alerta.entrega e on e.ocorrencia = o.id
    where o.gravidade = 'critico' and o.encerrada_em is null and o.estado in ('ativo', 'lido') and o.suprimida_por is null
    group by o.id, o.aberta_em
  ), classificadas as (
    select c.*,
           case when c.entregues > 0 then 'chegou'
                when c.perdidas > 0 then 'nao_chegou'
                when c.n > 0 and c.na_porta = c.n then 'aguardando_porta'
                when c.aberta_em <= v_agora - make_interval(mins => v_prazo) then 'nao_chegou'
                else 'no_prazo' end as situacao
    from criticas c
  )
  select count(*) filter (where situacao = 'nao_chegou'), count(*) filter (where situacao = 'aguardando_porta'),
         min(canal_falho) filter (where situacao = 'nao_chegou')
  into v_nao_chegou, v_aguardando, v_canal_falho
  from classificadas;

  -- Último resumo que saiu de verdade (entrega confirmada).
  select max(e.entregue_em) into v_ultimo from alerta.entrega e where e.tipo = 'resumo' and e.estado = 'entregue';

  -- Dia útil, passada a tolerância: a rotina do resumo não registrou o dia, ficou sem destinatário ou todas as entregas falharam.
  if nucleo.eh_dia_util(v_dia, null) and v_local::time >= v_hora_resumo + make_interval(mins => v_tol) then
    v_resumo_falhou := not exists (select 1 from alerta.resumo_enviado r where r.dia = v_dia)
      or exists (select 1 from alerta.resumo_enviado r where r.dia = v_dia and r.resultado = 'sem_destinatario')
      or (exists (select 1 from alerta.entrega e where e.tipo = 'resumo' and e.dia = v_dia)
          and not exists (select 1 from alerta.entrega e where e.tipo = 'resumo' and e.dia = v_dia and e.estado <> 'falhou'));
  end if;

  -- Os dois números do painel 13, pela fila do motor (fonte interna promo360).
  perform ingestao.aceitar_item('promo360', null, jsonb_build_object(
    'codigo', 'P13.F2.I08', 'recorte', '{}'::jsonb,
    'periodo', jsonb_build_object('tipo', 'agora', 'inicio', ingestao.dia_sp(v_agora), 'fim', ingestao.dia_sp(v_agora)),
    'valor', v_nao_chegou, 'unidade', 'alertas'), v_agora);
  if v_ultimo is not null then
    perform ingestao.aceitar_item('promo360', null, jsonb_build_object(
      'codigo', 'P13.F2.I09', 'recorte', '{}'::jsonb,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', ingestao.dia_sp(v_agora), 'fim', ingestao.dia_sp(v_agora)),
      'valor', round(extract(epoch from (v_agora - v_ultimo)) / 3600, 1), 'unidade', 'h'), v_agora);
  end if;

  -- O que o vigia achou vira item de "Precisa da sua atenção" e sai quando deixa de valer.
  insert into alerta.pendencia (causa, titulo, painel, gravidade, desde)
  select 'vigia:alerta_sem_entrega', 'Alerta crítico que não chegou a ninguém', 13, 'critico', v_agora where v_nao_chegou > 0
  on conflict (causa) do update set resolvida_em = null,
    desde = case when alerta.pendencia.resolvida_em is not null then excluded.desde else alerta.pendencia.desde end;
  update alerta.pendencia p set resolvida_em = v_agora where p.causa = 'vigia:alerta_sem_entrega' and p.resolvida_em is null and v_nao_chegou = 0;

  insert into alerta.pendencia (causa, titulo, painel, gravidade, desde)
  select 'vigia:resumo:' || v_dia, 'Resumo diário não enviado', 13, 'resumo', v_agora where v_resumo_falhou
  on conflict (causa) do nothing;
  update alerta.pendencia p set resolvida_em = v_agora
  where p.causa like 'vigia:resumo:%' and p.resolvida_em is null and (p.causa <> 'vigia:resumo:' || v_dia or not v_resumo_falhou);

  -- Aviso do vigia ao dono, uma vez por pendência e dia, por canal diferente do que falhou.
  for v_p in
    select p.causa, p.titulo from alerta.pendencia p where p.causa like 'vigia:%' and p.resolvida_em is null
  loop
    insert into alerta.entrega (tipo, dia, referencia, carga, destinatario, papel, canal, estado, proxima_tentativa_em)
    values ('vigia', v_dia, v_p.causa, jsonb_build_object('titulo', v_p.titulo), v_dono, 'dono',
            case when coalesce(v_canal_falho, 'whatsapp') = 'whatsapp' then 'email' else 'whatsapp' end,
            case when v_dono is null then 'sem_destinatario' else 'pendente' end, case when v_dono is not null then v_agora end)
    on conflict on constraint entrega_unica do nothing;
  end loop;

  return jsonb_build_object('nao_chegou', v_nao_chegou, 'aguardando_porta', v_aguardando,
                            'ultimo_resumo_em', v_ultimo, 'resumo_nao_enviado', v_resumo_falhou);
end;
$$;
comment on function alerta.vigiar(timestamptz) is
  'Rotina vigia-avisos: conta o alerta crítico que não chegou a ninguém (falhou, sem destinatário ou sem entrega no prazo), separa o aguardando_porta, mede o último resumo e abre a pendência na lista de atenção.';
revoke execute on function alerta.vigiar(timestamptz) from public;
grant execute on function alerta.vigiar(timestamptz) to service_role;

select cron.schedule('vigia-avisos', '*/15 * * * *', 'select alerta.vigiar();');
