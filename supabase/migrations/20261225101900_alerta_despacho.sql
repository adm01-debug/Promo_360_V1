-- Etapa 101 · lote F4-3 · despacho da fila de avisos: rotina enviar-avisos, modelos de texto e a porta
-- que a edge function enviar-aviso usa. O Promo 360 gera o aviso; quem entrega por WhatsApp e e-mail é o Zapp.
-- A porta de envio do Zapp ainda não existe: enquanto o endereço da edge (motor.enviar_aviso_url) estiver
-- vazio, a rotina NÃO chama nada e a entrega vencida fica "aguardando_porta" (sem canal), à vista no painel 13.
-- Nenhum canal é inventado. A edge não é publicada por esta migration.
-- Tentativas: 1, 2, 4, 8, 16 e 32 minutos; depois "falhou". Furto (Q78): sem leitura em
-- furto.substituto_apos_min o aviso vai ao substituto cadastrado; em furto.ninguem_viu_apos_min marca "ninguém viu".
-- Verificação: 20261225101900_alerta_despacho.verify.sql · Reversão: supabase/rollback/20261225101900_alerta_despacho.down.sql

create table alerta.modelo_aviso (
  codigo text primary key check (codigo ~ '^[a-z0-9_]{1,40}$'),
  descricao text not null,
  -- Texto com marcadores {alerta}, {setor}, {hora}, {link}. Nunca traz nome de pessoa.
  texto text not null check (texto !~* '\{(nome|pessoa|colaborador)\}')
);
comment on table alerta.modelo_aviso is 'Modelos de texto dos avisos. O modelo de regra por pessoa não tem nome: quem quer o detalhe abre o painel.';
alter table alerta.modelo_aviso enable row level security;
grant select on table alerta.modelo_aviso to authenticated;
grant select on table alerta.modelo_aviso to service_role;
create policy duas_etapas on alerta.modelo_aviso as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on alerta.modelo_aviso for select to authenticated using (acesso.usuario_ativo());

insert into alerta.modelo_aviso (codigo, descricao, texto) values
  ('alerta_critico', 'Aviso crítico de setor ou posto', 'Promo 360 · {alerta} · {setor} · {hora}. Abrir: {link}'),
  ('alerta_pessoa', 'Aviso de regra por pessoa: sem nome, só o alerta e o link', 'Promo 360 · {alerta} · {hora}. Detalhe só no painel: {link}'),
  ('resumo_8h', 'Resumo diário das 8h (texto montado pela edge resumo-diario)', '{texto}'),
  ('lista_presenca', 'Lista de presença do início da escala', 'Promo 360 · Presença · {setor} · {hora}. {texto}'),
  ('vigia', 'Aviso do vigia: alerta que não chegou a ninguém ou resumo não enviado', 'Promo 360 · {alerta} · {hora}. Abrir: {link}')
on conflict (codigo) do nothing;

select set_config('p360.motivo', 'carga inicial: parâmetros do envio de avisos (etapa 101)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('motor.enviar_aviso_url', 'null'::jsonb, 'url',
   'Endereço da edge function enviar-aviso. Vazio = porta de envio aguardando implantação: nada é chamado e o aviso fica só no painel.',
   'plano, etapa 101 (preenchido na publicação da edge)', 'a_confirmar', false),
  ('motor.aviso_tentativas', '6'::jsonb, 'tentativas',
   'Quantas novas tentativas de envio (1, 2, 4, 8, 16 e 32 minutos) antes de o aviso ficar como falhou.',
   'plano, etapa 101', 'proposta_inicial', false),
  ('motor.link_do_painel', '"https://promo-360.adm01.workers.dev"'::jsonb, 'url',
   'Endereço da tela usado no link dos avisos quando o sistema dono não mandou o próprio link.',
   'docs/operacao/PUBLICACAO.md', 'vigente', false)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

-- Lote de avisos vencidos para a edge enviar: marca "enviando" e devolve só chave do DP, canal, modelo e variáveis.
create function alerta.proximo_lote(p_limite integer default 20) returns jsonb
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
    update alerta.entrega e set estado = 'enviando' where e.id = v_e.id;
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
comment on function alerta.proximo_lote(integer) is
  'Entrega à edge enviar-aviso os avisos vencidos (marca enviando): chave do DP do destinatário, canal, modelo e variáveis. Regra por pessoa vai sem setor e sem nome.';

-- Resultado de um envio: entregue, falhou (com nova tentativa em 1, 2, 4, 8, 16 e 32 minutos) ou sem_canal.
create function alerta.registrar_envio(p_entrega bigint, p_resultado text, p_erro text default null) returns text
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
comment on function alerta.registrar_envio(bigint, text, text) is
  'Grava o desfecho de um envio. Falha: nova tentativa em 1, 2, 4, 8, 16 e 32 minutos e depois falhou. sem_canal: aguardando_porta.';

-- Q78: aviso de furto não lido vai ao substituto cadastrado; depois, marca "ninguém viu".
create function alerta.escalar() returns integer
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

  insert into alerta.entrega (ocorrencia, destinatario, papel, canal, estado, ordem, escalona_apos_min, proxima_tentativa_em)
  select distinct e.ocorrencia, d.pessoa_id, d.papel, d.canal, 'pendente', d.ordem, d.escalona_apos_min, clock_timestamp()
  from alerta.entrega e
  join alerta.ocorrencia o on o.id = e.ocorrencia and o.encerrada_em is null
  join alerta.regra r on r.codigo = o.regra and r.grupo_destinatario = 'risco_furto'
  cross join lateral alerta.destinatarios(e.ocorrencia) d
  where e.tipo = 'alerta' and e.ordem = 1 and e.lida_em is null and d.pessoa_id is not null and d.ordem = 2
    and e.criada_em <= clock_timestamp() - make_interval(mins => coalesce(d.escalona_apos_min, v_sub))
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
comment on function alerta.escalar() is 'Furto (Q78): sem leitura no prazo, enfileira o substituto cadastrado em config.destinatario_aviso (ordem 2); depois marca ninguem_viu.';

-- Rotina enviar-avisos. Fila vazia: nenhuma chamada. Sem endereço da edge: nenhuma chamada, e o aviso fica "sem canal".
create function alerta.despachar_fila() returns jsonb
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
comment on function alerta.despachar_fila() is
  'Rotina enviar-avisos: havendo aviso vencido, chama a edge enviar-aviso uma vez (lote). Fila vazia ou porta sem endereço: nenhuma chamada; sem endereço, o aviso fica aguardando_porta.';

revoke execute on function alerta.proximo_lote(integer), alerta.registrar_envio(bigint, text, text), alerta.escalar(), alerta.despachar_fila() from public;
grant execute on function alerta.proximo_lote(integer), alerta.registrar_envio(bigint, text, text), alerta.escalar(), alerta.despachar_fila() to service_role;

-- Porta da edge enviar-aviso (só o papel de serviço).
create function api.proximo_lote_de_avisos(p_limite integer default 20) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'service_role' then
    raise exception 'só a edge function enviar-aviso' using errcode = '42501';
  end if;
  return alerta.proximo_lote(p_limite);
end;
$$;
comment on function api.proximo_lote_de_avisos(integer) is 'Porta da edge enviar-aviso: lote de avisos vencidos. Só o papel de serviço.';
create function api.registrar_envio_de_aviso(p_entrega bigint, p_resultado text, p_erro text default null) returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'service_role' then
    raise exception 'só a edge function enviar-aviso' using errcode = '42501';
  end if;
  return alerta.registrar_envio(p_entrega, p_resultado, p_erro);
end;
$$;
comment on function api.registrar_envio_de_aviso(bigint, text, text) is 'Porta da edge enviar-aviso: grava o desfecho de um envio. Só o papel de serviço.';
revoke execute on function api.proximo_lote_de_avisos(integer), api.registrar_envio_de_aviso(bigint, text, text) from public;
grant execute on function api.proximo_lote_de_avisos(integer), api.registrar_envio_de_aviso(bigint, text, text) to service_role;

select cron.schedule('enviar-avisos', '* * * * *', 'select alerta.despachar_fila();');
