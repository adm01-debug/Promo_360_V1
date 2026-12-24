-- Etapa 101 · lote F4-3 · aviso vence e não duplica em envio; substituto de ordem 3; resumo.hora às 07:00 como a rotina.
-- Verificação: 20261228000100_fila_validade.verify.sql · Reversão: supabase/rollback/20261228000100_fila_validade.down.sql

select set_config('p360.motivo', 'carga inicial: validade dos avisos na fila', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('motor.validade_alerta_min', '240'::jsonb, 'min', 'Depois deste prazo o aviso de alerta ainda não enviado expira.', 'correção do motor (dez/2026)', 'proposta_inicial', true),
  ('motor.validade_resumo_min', '300'::jsonb, 'min', 'Validade do resumo diário na fila (sai às 7h).', 'correção do motor (dez/2026)', 'proposta_inicial', true),
  ('motor.validade_lista_presenca_min', '120'::jsonb, 'min', 'Validade da lista de presença na fila.', 'correção do motor (dez/2026)', 'proposta_inicial', true),
  ('motor.validade_vigia_min', '720'::jsonb, 'min', 'Validade do aviso do vigia na fila.', 'correção do motor (dez/2026)', 'proposta_inicial', true)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

alter table alerta.entrega drop constraint entrega_estado_check,
  add constraint entrega_estado_check check (estado in ('pendente', 'enviando', 'entregue', 'falhou', 'sem_destinatario', 'aguardando_porta', 'expirado'));

-- O resumo sai às 07:00 (decisão do dono): o parâmetro que o vigia lê passa a dizer a mesma hora da rotina.
select set_config('p360.motivo', 'resumo diário às 07:00 (decisão do dono em 24/12/2026)', false);
update config.parametro set valor = '"07:00"'::jsonb where chave = 'resumo.hora';
update config.parametro set descricao = 'Tolerância depois da hora do resumo diário (resumo.hora) para considerar que ele não foi enviado.',
       fonte = 'plano, etapa 104 (15 minutos depois do resumo)' where chave = 'motor.vigia_resumo_tolerancia_min';
select set_config('p360.motivo', '', false);

-- Aviso velho ou de ocorrência já encerrada não sai: fica "expirado", com o motivo. Exceção: risco físico e
-- furto saem mesmo depois de a condição passar (ela pode durar um minuto); só o prazo os vence.
create function alerta.expirar_fila() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  perform ingestao.exigir_rotina();
  with sem_efeito as (
    select o.id
    from alerta.ocorrencia o join alerta.regra r on r.codigo = o.regra
    where o.encerrada_em is not null and not r.seguranca_fisica and r.grupo_destinatario is distinct from 'risco_furto'
  ), vencida as (
    select e.id, exists (select 1 from sem_efeito s where s.id = e.ocorrencia) as encerrada
    from alerta.entrega e
    where e.estado in ('pendente', 'aguardando_porta')
      and (exists (select 1 from sem_efeito s where s.id = e.ocorrencia)
        or e.criada_em < clock_timestamp() - make_interval(mins => config.valor_numerico('motor.validade_' || e.tipo || '_min')::integer))
  )
  update alerta.entrega e set estado = 'expirado', proxima_tentativa_em = null,
         erro = case when v.encerrada then 'ocorrência encerrada antes do envio'
                     when e.estado = 'aguardando_porta' then 'sem canal: prazo vencido antes de existir a porta de envio'
                     else 'prazo de envio vencido' end
  from vencida v where v.id = e.id and e.estado in ('pendente', 'aguardando_porta');
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
comment on function alerta.expirar_fila() is 'Expira o aviso que passou do prazo do seu tipo (motor.validade_<tipo>_min) ou cuja ocorrência já encerrou (menos risco físico e furto).';
revoke execute on function alerta.expirar_fila() from public;
grant execute on function alerta.expirar_fila() to service_role;

alter table alerta.entrega add column reenviada_em timestamptz;
comment on column alerta.entrega.reenviada_em is 'Quando o aviso vencido por falta de canal voltou à fila. Só volta uma vez.';

-- Aviso crítico que venceu esperando canal volta à fila quando o canal passa a existir. A prova de que existe é
-- uma entrega confirmada no mesmo canal depois que o aviso nasceu (o resumo diário serve). Só ocorrência aberta,
-- não suprimida, fora do silêncio, confirmada por leitura recente e ainda não lida; um reenvio por destinatário.
create function alerta.reenfileirar_sem_canal() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_validade integer := config.valor_numerico('motor.validade_alerta_min')::integer;
  v_n integer;
begin
  perform ingestao.exigir_rotina();
  with volta as (
    select distinct on (e.ocorrencia, e.destinatario) e.id
    from alerta.entrega e
    join alerta.ocorrencia o on o.id = e.ocorrencia
    where e.tipo = 'alerta' and e.estado = 'expirado' and e.erro like 'sem canal%'
      and o.gravidade = 'critico' and o.estado = 'ativo' and o.encerrada_em is null and o.suprimida_por is null
      and o.atualizada_em >= clock_timestamp() - make_interval(mins => v_validade)
      and exists (select 1 from alerta.entrega x where x.canal = e.canal and x.estado = 'entregue' and x.entregue_em > e.criada_em)
      -- Quem já recebeu, vai receber ou já teve o reenvio desta ocorrência fica de fora.
      and not exists (select 1 from alerta.entrega y where y.ocorrencia = e.ocorrencia and y.destinatario = e.destinatario
                      and (y.estado <> 'expirado' or y.reenviada_em is not null or y.lida_em is not null))
    order by e.ocorrencia, e.destinatario, e.id desc
  )
  update alerta.entrega e set estado = 'pendente', erro = null, tentativas = 0, criada_em = clock_timestamp(),
         proxima_tentativa_em = clock_timestamp(), reenviada_em = clock_timestamp()
  from volta v where v.id = e.id and e.estado = 'expirado';
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
comment on function alerta.reenfileirar_sem_canal() is 'Devolve à fila, uma única vez, o aviso crítico vencido por falta de canal cuja ocorrência continua valendo.';
revoke execute on function alerta.reenfileirar_sem_canal() from public;
grant execute on function alerta.reenfileirar_sem_canal() to service_role;

create or replace function alerta.proximo_lote(p_limite integer default 20) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_saida jsonb := '[]'::jsonb;
  v_e record;
  v_link text := (select p.valor #>> '{}' from config.parametro p where p.chave = 'motor.link_do_painel');
begin
  perform ingestao.exigir_rotina();
  perform alerta.expirar_fila();
  for v_e in
    select e.id, e.tipo, e.canal, e.dia, e.carga, p.chave_dp, o.aberta_em, o.referencia_abrir, o.painel, r.nome as alerta, r.nivel,
           coalesce(s.nome_exibicao, 'Empresa') as setor
    from alerta.entrega e
    join nucleo.pessoa_ref p on p.id = e.destinatario
    left join alerta.ocorrencia o on o.id = e.ocorrencia
    left join alerta.regra r on r.codigo = o.regra
    left join medida.recorte c on c.id = o.recorte_id
    left join nucleo.setor s on s.chave_origem = c.setor
    where e.estado in ('pendente', 'aguardando_porta') and coalesce(e.proxima_tentativa_em, e.criada_em) <= clock_timestamp()
    order by e.id limit greatest(least(p_limite, 100), 0)
    for update of e skip locked
  loop
    -- A hora da próxima tentativa passa a marcar o início deste envio: só volta à fila 5 minutos depois.
    update alerta.entrega e set estado = 'enviando', proxima_tentativa_em = clock_timestamp() where e.id = v_e.id;
    v_saida := v_saida || jsonb_build_object(
      'entrega_id', v_e.id, 'tipo', v_e.tipo, 'canal', v_e.canal, 'dp_colaborador_id', v_e.chave_dp,
      'modelo', case when v_e.tipo = 'alerta' and v_e.nivel = 'pessoa' then 'alerta_pessoa'
                     when v_e.tipo = 'alerta' then 'alerta_critico' when v_e.tipo = 'resumo' then 'resumo_8h' else v_e.tipo end,
      'variaveis', jsonb_strip_nulls(jsonb_build_object(
        'alerta', coalesce(v_e.alerta, v_e.carga ->> 'titulo'),
        'setor', case when v_e.nivel = 'pessoa' then null else coalesce(v_e.carga ->> 'setor', v_e.setor) end,
        'hora', to_char(coalesce(v_e.aberta_em, clock_timestamp()) at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI'),
        'link', coalesce(v_e.referencia_abrir, v_link))),
      'carga', v_e.carga);
  end loop;
  return v_saida;
end;
$$;

create or replace function alerta.registrar_envio(p_entrega bigint, p_resultado text, p_erro text default null) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_e alerta.entrega;
  v_max integer := coalesce(config.valor_numerico('motor.aviso_tentativas'), 6)::integer;
  v_estado text;
begin
  perform ingestao.exigir_rotina();
  select e.* into v_e from alerta.entrega e where e.id = p_entrega for update;
  if not found then
    return 'desconhecida';
  end if;
  -- Resposta atrasada não reabre aviso já entregue nem aviso vencido.
  if v_e.estado = 'entregue' or (v_e.estado = 'expirado' and p_resultado is distinct from 'entregue') then
    return v_e.estado;
  end if;
  if p_resultado = 'entregue' then
    update alerta.entrega e set estado = 'entregue', entregue_em = clock_timestamp(), erro = null, proxima_tentativa_em = null where e.id = p_entrega;
    return 'entregue';
  elsif p_resultado = 'sem_canal' then
    -- A porta do Zapp ainda não existe: o aviso fica só no painel e volta a ser olhado em 15 minutos.
    update alerta.entrega e set estado = 'aguardando_porta', erro = 'sem canal: porta de envio aguardando implantação',
           proxima_tentativa_em = clock_timestamp() + interval '15 minutes' where e.id = p_entrega;
    return 'aguardando_porta';
  elsif p_resultado = 'falhou' then
    v_estado := case when v_e.tentativas >= v_max then 'falhou' else 'pendente' end;
    update alerta.entrega e set
      estado = v_estado, tentativas = e.tentativas + 1, erro = left(coalesce(p_erro, 'falha no envio'), 200),
      proxima_tentativa_em = case when v_estado = 'pendente' then clock_timestamp() + make_interval(mins => (2 ^ e.tentativas)::integer) end
    where e.id = p_entrega;
    return v_estado;
  end if;
  raise exception 'resultado inválido' using errcode = '22023';
end;
$$;

create or replace function alerta.escalar() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sub integer := config.valor_numerico('furto.substituto_apos_min')::integer;
  v_ninguem integer := config.valor_numerico('furto.ninguem_viu_apos_min')::integer;
  v_n integer;
begin
  perform ingestao.exigir_rotina();
  -- Lido no painel conta como leitura do aviso.
  update alerta.entrega e set lida_em = clock_timestamp()
  from alerta.ocorrencia o where o.id = e.ocorrencia and o.estado in ('lido', 'desfecho') and e.lida_em is null and e.tipo = 'alerta';

  -- Ninguém leu: chama o nível seguinte (2, depois 3), com o prazo contado a partir do nível anterior.
  insert into alerta.entrega (ocorrencia, destinatario, papel, canal, estado, ordem, escalona_apos_min, proxima_tentativa_em)
  with ultimo as (
    select e.ocorrencia, max(e.ordem) as ordem
    from alerta.entrega e
    join alerta.ocorrencia o on o.id = e.ocorrencia and o.encerrada_em is null and o.suprimida_por is null
    join alerta.regra r on r.codigo = o.regra and r.grupo_destinatario = 'risco_furto'
    where e.tipo = 'alerta'
    group by e.ocorrencia
    having not bool_or(e.lida_em is not null)
  ), nivel as (
    select u.ocorrencia, u.ordem, min(e.criada_em) as desde
    from ultimo u join alerta.entrega e on e.ocorrencia = u.ocorrencia and e.ordem = u.ordem
    group by u.ocorrencia, u.ordem
  )
  select distinct n.ocorrencia, d.pessoa_id, d.papel, d.canal, 'pendente', d.ordem, d.escalona_apos_min, clock_timestamp()
  from nivel n
  cross join lateral alerta.destinatarios(n.ocorrencia) d
  where d.pessoa_id is not null
    and d.ordem = (select min(x.ordem) from alerta.destinatarios(n.ocorrencia) x where x.pessoa_id is not null and x.ordem > n.ordem)
    and n.desde <= clock_timestamp() - make_interval(mins => coalesce(d.escalona_apos_min, v_sub))
  on conflict on constraint entrega_unica do nothing;
  get diagnostics v_n = row_count;

  update alerta.entrega e set ninguem_viu = true
  from alerta.ocorrencia o join alerta.regra r on r.codigo = o.regra and r.grupo_destinatario = 'risco_furto'
  where o.id = e.ocorrencia and e.tipo = 'alerta' and not e.ninguem_viu
    and e.criada_em <= clock_timestamp() - make_interval(mins => v_ninguem)
    and not exists (select 1 from alerta.entrega x where x.ocorrencia = e.ocorrencia and x.lida_em is not null);
  return v_n;
end;
$$;

create or replace function alerta.despachar_fila() returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text := (select nullif(p.valor #>> '{}', '') from config.parametro p where p.chave = 'motor.enviar_aviso_url');
  v_chave text;
  v_vencidas integer;
  v_escaladas integer;
  v_pedido bigint;
begin
  perform ingestao.exigir_rotina();
  v_escaladas := alerta.escalar();
  -- Envio que ficou "enviando" por mais de 5 minutos (a edge caiu no meio) volta para a fila.
  update alerta.entrega e set estado = 'pendente' where e.estado = 'enviando' and coalesce(e.proxima_tentativa_em, e.criada_em) < clock_timestamp() - interval '5 minutes';
  perform alerta.expirar_fila();
  perform alerta.reenfileirar_sem_canal();

  select count(*) into v_vencidas from alerta.entrega e
  where e.estado in ('pendente', 'aguardando_porta') and coalesce(e.proxima_tentativa_em, e.criada_em) <= clock_timestamp();
  if v_vencidas = 0 then
    return jsonb_build_object('resultado', 'fila_vazia', 'chamadas', 0, 'escaladas', v_escaladas);
  end if;

  if v_url is null then
    update alerta.entrega e set estado = 'aguardando_porta', erro = 'sem canal: porta de envio aguardando implantação',
           proxima_tentativa_em = clock_timestamp() + interval '15 minutes'
    where e.estado in ('pendente', 'aguardando_porta') and coalesce(e.proxima_tentativa_em, e.criada_em) <= clock_timestamp();
    return jsonb_build_object('resultado', 'sem_canal', 'chamadas', 0, 'aguardando_porta', v_vencidas, 'escaladas', v_escaladas);
  end if;

  -- Na linha abaixo está o NOME do segredo no Vault, não o valor.
  select s.decrypted_secret into v_chave from vault.decrypted_secrets s where s.name = 'promo360_edge_enviar_aviso';   -- gitleaks:allow
  if v_chave is null then
    return jsonb_build_object('resultado', 'sem_chave', 'chamadas', 0, 'vencidas', v_vencidas);
  end if;
  -- Uma chamada por rodada, em lote; a chave vem do Vault na hora e nunca é gravada.
  v_pedido := net.http_post(
    url := v_url,
    body := jsonb_build_object('limite', least(v_vencidas, 50)),
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_chave, 'Content-Type', 'application/json'),
    timeout_milliseconds := 20000);
  return jsonb_build_object('resultado', 'chamada', 'chamadas', 1, 'vencidas', v_vencidas, 'escaladas', v_escaladas);
end;
$$;

create or replace function alerta.vigiar(p_agora timestamptz default null) returns jsonb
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
    -- O prazo conta de quando o aviso pôde sair (liberação do silêncio ou da supressão cria a entrega depois).
    select o.id, greatest(o.aberta_em, coalesce(min(e.criada_em), o.aberta_em)) as aberta_em,
           count(e.id) as n,
           count(e.id) filter (where e.estado = 'entregue') as entregues,
           count(e.id) filter (where e.estado in ('falhou', 'sem_destinatario')
                                  or (e.estado = 'expirado' and e.erro not like 'sem canal%')) as perdidas,
           count(e.id) filter (where e.estado = 'aguardando_porta'
                                  or (e.estado = 'expirado' and e.erro like 'sem canal%')) as na_porta,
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
          and not exists (select 1 from alerta.entrega e where e.tipo = 'resumo' and e.dia = v_dia and e.estado <> 'falhou' and not (e.estado = 'expirado' and e.erro not like 'sem canal%')));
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
