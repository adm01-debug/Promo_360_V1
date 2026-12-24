-- Etapa 102 · lote F4-3 · resumo diário das 8h: rotina resumo-8h, alerta.dados_do_resumo e alerta.resumo_enviado.
-- Dias úteis, 08:00 de São Paulo. O pg_cron roda em UTC e o Brasil não tem horário de verão: 11:00 UTC,
-- segunda a sexta; feriado é conferido na hora pela régua do núcleo e registra "não enviado: feriado".
-- Decisão Q80: o resumo NÃO traz "mensagens", "contatos ativos" nem "execuções de automação". Ficam quatro
-- números herdados (faturamento, ticket médio, inadimplência, notas emitidas), entregas paradas, entregue
-- sem faturamento, contas da semana (só às segundas), os alertas de resumo fora do silêncio, a lista de
-- atenção e o semáforo. Número sem leitura nas últimas 24 horas sai "sem dado": nunca zero, nunca o da véspera.
-- O texto é montado pela edge (supabase/functions/resumo-diario/texto.ts) e sai pela fila da etapa 101.
-- Verificação: 20261225102000_alerta_resumo.verify.sql · Reversão: supabase/rollback/20261225102000_alerta_resumo.down.sql

create table alerta.resumo_enviado (
  dia date primary key,
  registrado_em timestamptz not null default clock_timestamp(),
  resultado text not null check (resultado in ('enfileirado', 'nao_enviado_feriado', 'sem_destinatario')),
  entregas integer not null default 0
);
comment on table alerta.resumo_enviado is 'Um registro por dia do resumo das 8h: enfileirado (com quantas entregas), não enviado por feriado ou sem destinatário. A entrega em si está em alerta.entrega (tipo resumo).';
alter table alerta.resumo_enviado enable row level security;
grant select on table alerta.resumo_enviado to authenticated;
grant select on table alerta.resumo_enviado to service_role;
create policy duas_etapas on alerta.resumo_enviado as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on alerta.resumo_enviado for select to authenticated
  using (acesso.pode_ver_painel(1) or acesso.pode_ver_painel(13));

-- Um número do resumo: a leitura consolidada (todas as empresas) das últimas 24 horas, ou "sem dado".
create function alerta.numero_do_resumo(p_rotulo text, p_codigo text, p_agora timestamptz) returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('rotulo', p_rotulo, 'codigo', p_codigo,
           'valor', v.valor, 'unidade', v.unidade, 'estado', coalesce(v.estado, 'sem_dado'), 'fonte', v.fonte, 'gerado_em', v.gerado_em)
  from (select 1) x
  left join lateral (
    select a.valor, a.unidade, a.estado, a.fonte, a.gerado_em
    from medida.valor_atual a join medida.recorte r on r.id = a.recorte_id
    where a.indicador = p_codigo and r.nivel = 'empresa' and r.empresa = 'todas' and r.cliente is null and r.ramo is null and r.produto is null
      and a.gerado_em > p_agora - interval '24 hours' and a.gerado_em <= p_agora
    order by a.gerado_em desc limit 1
  ) v on true;
$$;
comment on function alerta.numero_do_resumo(text, text, timestamptz) is 'Número do resumo: leitura consolidada das últimas 24 horas ou estado sem_dado (valor nulo). Nunca reaproveita valor antigo.';

create function alerta.dados_do_resumo(p_agora timestamptz default null) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_dia date := (v_agora at time zone 'America/Sao_Paulo')::date;
  v_max integer := config.valor_numerico('atencao.maximo_itens')::integer;
begin
  perform ingestao.exigir_rotina();
  return jsonb_build_object(
    'dia', v_dia,
    'dia_da_semana', extract(isodow from v_dia)::integer,
    -- Quatro números herdados (Q80 tirou mensagens, contatos ativos e execuções de automação).
    'numeros', jsonb_build_array(
      alerta.numero_do_resumo('Faturamento', 'P01.F2.I01', v_agora),
      alerta.numero_do_resumo('Ticket médio (com a mediana ao lado)', 'P02.F3.I03', v_agora),
      alerta.numero_do_resumo('Inadimplência', 'P04.F2.I03', v_agora),
      alerta.numero_do_resumo('Notas emitidas', 'P04.F5.I01', v_agora)),
    'entregas_paradas', alerta.numero_do_resumo('Entregas paradas', 'P08.F2.I02', v_agora),
    'entregue_sem_faturamento', alerta.numero_do_resumo('Entregue sem faturamento', 'P04.F7.I03', v_agora),
    'contas_da_semana', case when extract(isodow from v_dia) = 1 then alerta.numero_do_resumo('Contas da semana', 'P04.E.04', v_agora) end,
    'alertas', coalesce((
      select jsonb_agg(jsonb_build_object('regra', x.regra, 'nome', x.nome, 'quantidade', x.n) order by x.regra)
      from (select o.regra, min(r.nome) as nome, count(*) as n
            from alerta.ocorrencia o join alerta.regra r on r.codigo = o.regra
            where o.encerrada_em is null and o.estado in ('ativo', 'lido') and o.suprimida_por is null and o.gravidade = 'resumo' and r.nivel <> 'pessoa'
            group by o.regra) x), '[]'::jsonb),
    'atencao', coalesce((
      select jsonb_agg(jsonb_build_object('titulo', a.titulo, 'quantidade', a.quantidade, 'gravidade', a.gravidade) order by a.posicao)
      from alerta.atencao a where a.resolvido_em is null and a.posicao <= v_max), '[]'::jsonb),
    'mais_atencao', (select count(*) from alerta.atencao a where a.resolvido_em is null and a.posicao > v_max),
    'semaforo', coalesce((
      select jsonb_agg(jsonb_build_object('painel', s.painel, 'cor', s.cor, 'motivo', s.motivo) order by s.painel)
      from medida.estado_semaforo s where s.empresa = 'todas'), '[]'::jsonb),
    'corte_dos_dados', to_char(v_agora at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI'),
    'link', (select p.valor #>> '{}' from config.parametro p where p.chave = 'motor.link_do_painel'));
end;
$$;
comment on function alerta.dados_do_resumo(timestamptz) is
  'Conteúdo do resumo das 8h, só com números e códigos: 4 números herdados, entregas paradas, entregue sem faturamento, contas da semana (segunda), alertas de resumo fora do silêncio, lista de atenção e semáforo. Sem leitura = sem_dado.';

-- Rotina resumo-8h: uma vez por dia útil. Feriado fica registrado e não envia.
create function alerta.preparar_resumo(p_agora timestamptz default null) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := coalesce(p_agora, clock_timestamp());
  v_dia date := (v_agora at time zone 'America/Sao_Paulo')::date;
  v_dados jsonb;
  v_n integer;
  v_resolvidos integer;
begin
  perform ingestao.exigir_rotina();
  if exists (select 1 from alerta.resumo_enviado r where r.dia = v_dia) then
    return 'ja_registrado';
  end if;
  if not nucleo.eh_dia_util(v_dia, null) then
    insert into alerta.resumo_enviado (dia, registrado_em, resultado) values (v_dia, v_agora, 'nao_enviado_feriado');
    return 'nao_enviado_feriado';
  end if;
  v_dados := alerta.dados_do_resumo(v_agora);

  -- Destinatários do resumo: config.destinatario_aviso (modo resumo_8h); sem cadastro, o dono, por WhatsApp e e-mail.
  with cadastro as (
    select d.pessoa_id, d.papel, d.canal from config.destinatario_aviso d where d.ativo and d.modo = 'resumo_8h' and d.ordem = 1
  ), lista as (
    select * from cadastro
    union all
    select null::uuid, 'dono', c.canal from (values ('whatsapp'), ('email')) c (canal) where not exists (select 1 from cadastro)
  ), resolvida as (
    select coalesce(l.pessoa_id, case when l.papel = 'dono' then
             (select u.pessoa_id from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo order by u.criado_em limit 1) end) as pessoa_id,
           l.papel, l.canal
    from lista l
  )
  insert into alerta.entrega (tipo, dia, carga, destinatario, papel, canal, estado, proxima_tentativa_em)
  select 'resumo', v_dia, v_dados, r.pessoa_id, r.papel, r.canal,
         case when r.pessoa_id is null then 'sem_destinatario' else 'pendente' end,
         case when r.pessoa_id is not null then v_agora end
  from resolvida r
  on conflict on constraint entrega_unica do nothing;
  get diagnostics v_n = row_count;
  select count(*) into v_resolvidos from alerta.entrega e where e.tipo = 'resumo' and e.dia = v_dia and e.destinatario is not null;
  insert into alerta.resumo_enviado (dia, registrado_em, resultado, entregas)
  values (v_dia, v_agora, case when v_resolvidos = 0 then 'sem_destinatario' else 'enfileirado' end, v_resolvidos);
  return case when v_resolvidos = 0 then 'sem_destinatario' else 'enfileirado' end;
end;
$$;
comment on function alerta.preparar_resumo(timestamptz) is
  'Rotina resumo-8h: em dia útil monta os dados e enfileira o resumo para os destinatários; em feriado registra "não enviado: feriado". Uma vez por dia.';

revoke execute on function alerta.numero_do_resumo(text, text, timestamptz), alerta.dados_do_resumo(timestamptz), alerta.preparar_resumo(timestamptz) from public;
grant execute on function alerta.numero_do_resumo(text, text, timestamptz), alerta.dados_do_resumo(timestamptz), alerta.preparar_resumo(timestamptz) to service_role;

-- Porta da edge resumo-diario (prévia do texto): só o papel de serviço.
create function api.dados_do_resumo() returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'service_role' then
    raise exception 'só a edge function resumo-diario' using errcode = '42501';
  end if;
  return alerta.dados_do_resumo();
end;
$$;
comment on function api.dados_do_resumo() is 'Porta da edge resumo-diario: os dados do resumo de agora. Só o papel de serviço.';
revoke execute on function api.dados_do_resumo() from public;
grant execute on function api.dados_do_resumo() to service_role;

select cron.schedule('resumo-8h', '0 11 * * 1-5', 'select alerta.preparar_resumo();');
