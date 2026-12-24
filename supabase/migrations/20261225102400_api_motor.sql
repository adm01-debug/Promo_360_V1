-- Etapa 106 · lote F4-4 · a superfície de leitura do motor para a tela: api.indicadores, api.entrada,
-- api.alertas, api.atencao e api.semaforo, mais as duas ações da tela (marcar item visto e decidir o silêncio)
-- e o canal em tempo real do alerta crítico.
-- Regra das cinco leituras: sem as duas etapas devolvem 0 linhas; com as duas etapas e sem o painel, 42501.
-- Toda linha sai com fonte e hora. Número sem leitura não vira zero: sai com estado `sem_dado` (fonte ligada)
-- ou `aguardando_implantacao` (fonte ainda não ligada). Dado sensível sem a permissão sai `sem_permissao`,
-- sem valor; com a permissão, a leitura fica em acesso.registro_acesso (uma vez a cada 15 minutos por alvo).
-- Tempo real: alerta.ocorrencia NÃO entra na publicação (levaria a linha inteira e o filtro de publicação não
-- alcança UPDATE). Entra alerta.sinal_critico, que só recebe o crítico ativo, com identificador e painel;
-- a RLS dela vale no canal, porque o Realtime confere cada mudança com o direito de quem assina.
-- Verificação: 20261225102400_api_motor.verify.sql · Reversão: supabase/rollback/20261225102400_api_motor.down.sql

-- 1. Leitura interna de um painel num recorte (sem checagem: quem checa é a função de api que chama).
create function medida.ler_painel(p_painel integer, p_recorte bigint, p_periodo text, p_so_entrada boolean)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tipo text := (select l.tipo from medida.limites_do_periodo(p_periodo) l);
  v_agora timestamptz := clock_timestamp();
  v_i medida.indicador;
  v_v medida.valor_atual;
  v_pode boolean;
  v_ligada boolean;
begin
  if v_tipo is null then
    raise exception 'período desconhecido: %', p_periodo using errcode = '22023';
  end if;
  for v_i in
    select i.* from medida.indicador i
    where i.painel = p_painel and i.ativo and (not p_so_entrada or i.na_entrada) order by i.codigo
  loop
    v_pode := v_i.dado_sensivel is null or acesso.pode_ver_dado_sensivel(v_i.dado_sensivel);
    v_v := null;
    if v_pode and p_recorte is not null then
      -- O valor do período pedido; indicador de leitura instantânea ("agora") vale para qualquer período.
      select a.* into v_v from medida.valor_atual a
      where a.indicador = v_i.codigo and a.recorte_id = p_recorte and a.periodo_tipo in (v_tipo, 'agora')
        and (a.periodo_tipo = 'agora' or a.periodo_inicio = (select l.inicio from medida.limites_do_periodo(p_periodo) l))
      order by (a.periodo_tipo = v_tipo) desc, a.gerado_em desc limit 1;
    end if;
    select exists (select 1 from ingestao.fonte f where f.codigo = v_i.fonte and f.ligada_em is not null) into v_ligada;

    codigo := v_i.codigo; nome := v_i.nome; familia := v_i.familia; na_entrada := v_i.na_entrada;
    unidade := coalesce(v_v.unidade, v_i.unidade); sentido := v_i.sentido;
    valor := v_v.valor; n_amostra := v_v.n_amostra;
    periodo_tipo := v_v.periodo_tipo; periodo_inicio := v_v.periodo_inicio; periodo_fim := v_v.periodo_fim;
    comparacao := null; meta := null;
    if v_v.id is not null and v_v.periodo_tipo = v_tipo then
      comparacao := medida.comparar_periodo(v_i.codigo, p_recorte, p_periodo);
      meta := medida.contra_meta(v_i.codigo, p_recorte, p_periodo);
    end if;
    estado := case
      when not v_pode then 'sem_permissao'
      when v_v.id is not null and v_v.valor is not null then v_v.estado
      when v_ligada then 'sem_dado'
      else 'aguardando_implantacao' end;
    -- Fonte e hora nunca vazias: sem leitura, vale a fonte do catálogo e a hora em que o estado foi apurado.
    fonte := coalesce(v_v.fonte, v_i.fonte, 'a_definir');
    gerado_em := coalesce(v_v.gerado_em, v_agora);
    referencia_abrir := v_v.referencia_abrir;
    return next;
  end loop;
end;
$$;
comment on function medida.ler_painel(integer, bigint, text, boolean) is
  'Linhas de um painel num recorte e período: valor, amostra, comparação, meta, estado, fonte e hora. Sem checagem de painel: só as funções de api a chamam.';
revoke execute on function medida.ler_painel(integer, bigint, text, boolean) from public;

-- Registra a leitura de dado sensível, no máximo uma vez a cada 15 minutos por usuário, painel e alvo.
create function acesso.registrar_leitura_sensivel(p_painel integer, p_pessoa uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := (select auth.uid());
  v_tipo text := case when p_pessoa is null then 'painel_aberto' else 'ficha_aberta' end;
begin
  if v_usuario is null then
    return;
  end if;
  if exists (
    select 1 from acesso.registro_acesso r
    where r.usuario_id = v_usuario and r.tipo = v_tipo and r.painel = p_painel
      and r.alvo_pessoa_id is not distinct from p_pessoa and r.quando > clock_timestamp() - interval '15 minutes'
  ) then
    return;
  end if;
  insert into acesso.registro_acesso (usuario_id, tipo, painel, alvo_pessoa_id, nivel_aal)
  values (v_usuario, v_tipo, p_painel, p_pessoa, (select auth.jwt() ->> 'aal'));
end;
$$;
comment on function acesso.registrar_leitura_sensivel(integer, uuid) is
  'Grava em acesso.registro_acesso a leitura de dado sensível de um painel (ou da ficha de uma pessoa), no máximo uma vez a cada 15 minutos.';
revoke execute on function acesso.registrar_leitura_sensivel(integer, uuid) from public;

-- 2. Indicadores do painel N num recorte e período.
create function api.indicadores(p_painel integer, p_recorte jsonb default '{}'::jsonb, p_periodo jsonb default null)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_r jsonb := coalesce(p_recorte, '{}'::jsonb);
  v_periodo text := coalesce(p_periodo ->> 'periodo', medida.periodo_padrao());
  v_recorte bigint;
  v_pessoa uuid;
  v_sensivel boolean;
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  if v_r ->> 'pessoa' is not null then
    if not medida.pode_ver_pessoa() then
      raise exception 'sem acesso ao detalhe por pessoa' using errcode = '42501';
    end if;
    select p.id into v_pessoa from nucleo.pessoa_ref p where p.chave_dp = v_r ->> 'pessoa';
  end if;
  -- Recorte que ainda não existe no motor = nenhuma leitura naquele recorte (não é criado por consulta).
  select c.id into v_recorte from medida.recorte c
  where c.empresa = coalesce(v_r ->> 'empresa', 'todas')
    and c.unidade is not distinct from (v_r ->> 'unidade') and c.setor is not distinct from (v_r ->> 'setor')
    and c.pessoa is not distinct from (v_r ->> 'pessoa') and c.cliente is not distinct from (v_r ->> 'cliente')
    and c.ramo is not distinct from (v_r ->> 'ramo') and c.produto is not distinct from (v_r ->> 'produto');

  select exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.dado_sensivel is not null
                 and acesso.pode_ver_dado_sensivel(i.dado_sensivel)) or v_pessoa is not null into v_sensivel;
  if v_sensivel then
    perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa);
  end if;
  return query select * from medida.ler_painel(p_painel, v_recorte, v_periodo, false);
end;
$$;
comment on function api.indicadores(integer, jsonb, jsonb) is
  'Indicadores do painel N no recorte ({empresa, unidade, setor, pessoa, cliente, ramo, produto}) e período ({periodo: este_mes | esta_semana | hoje}). Cada linha traz valor, amostra, comparação, meta, estado, fonte e hora. Sem as duas etapas: 0 linhas; sem o painel: 42501.';

-- 3. Números de entrada do painel N (visão consolidada, período padrão).
create function api.entrada(p_painel integer)
returns table (
  codigo text, nome text, familia text, na_entrada boolean, unidade text, sentido text,
  valor numeric, n_amostra integer, periodo_tipo text, periodo_inicio date, periodo_fim date,
  comparacao jsonb, meta jsonb, estado text, fonte text, gerado_em timestamptz, referencia_abrir text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  if exists (select 1 from medida.indicador i where i.painel = p_painel and i.ativo and i.na_entrada and i.dado_sensivel is not null
             and acesso.pode_ver_dado_sensivel(i.dado_sensivel)) then
    perform acesso.registrar_leitura_sensivel(p_painel, null);
  end if;
  return query select * from medida.ler_painel(p_painel,
    (select c.id from medida.recorte c where c.nivel = 'empresa' and c.empresa = 'todas' and c.cliente is null and c.ramo is null and c.produto is null),
    medida.periodo_padrao(), true);
end;
$$;
comment on function api.entrada(integer) is
  'Números de entrada do painel N, consolidados, no período padrão. Mesmas colunas e mesmas regras de api.indicadores.';

-- 4. Alertas abertos do painel N. A suprimida não sai; a que está em silêncio sai marcada.
create function api.alertas(p_painel integer)
returns table (
  id bigint, regra text, nome text, gravidade text, estado text, em_silencio boolean, nivel text, setor text,
  aberta_em timestamptz, olhado_em timestamptz, valor_observado numeric, limite_usado numeric,
  segundo_sinal_estado text, desfecho text, fonte text, atualizada_em timestamptz, referencia_abrir text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  return query
  select o.id, o.regra, r.nome, o.gravidade, o.estado, o.estado = 'silencio', o.nivel,
         (select s.nome_exibicao from nucleo.setor s where s.chave_origem = c.setor),
         o.aberta_em, o.olhado_em, o.valor_observado, o.limite_usado,
         o.segundo_sinal_estado, o.desfecho, o.fonte, o.atualizada_em, o.referencia_abrir
  from alerta.ocorrencia o
  join alerta.regra r on r.codigo = o.regra
  join medida.recorte c on c.id = o.recorte_id
  where o.painel = p_painel and o.encerrada_em is null and o.suprimida_por is null
    -- Alerta de uma pessoa só aparece para o dono (mesma regra da RLS da ocorrência).
    and (o.nivel <> 'pessoa' or acesso.eh_master())
  order by (o.gravidade = 'critico') desc, o.aberta_em;
end;
$$;
comment on function api.alertas(integer) is
  'Alertas abertos do painel N: omite o suprimido, marca o que está em silêncio e não traz nome de pessoa. Alerta por pessoa só para o dono.';

-- 5. Lista "Precisa da sua atenção": os itens até o máximo e, em `mais`, quantos ficaram de fora.
create function api.atencao()
returns table (
  id bigint, posicao integer, titulo text, painel integer, quantidade integer, desde timestamptz, gravidade text,
  visto_em timestamptz, referencia_abrir text, mais integer, fonte text, atualizado_em timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_max integer := config.valor_numerico('atencao.maximo_itens')::integer;
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  if acesso.pode_ver_painel(1) is not true then
    raise exception 'sem acesso à lista de atenção' using errcode = '42501';
  end if;
  return query
  select a.id, a.posicao, a.titulo, a.painel, a.quantidade, a.desde, a.gravidade, a.visto_em, a.referencia_abrir,
         (select count(*)::integer from alerta.atencao x where x.resolvido_em is null and x.posicao > v_max),
         'promo360'::text, a.atualizado_em
  from alerta.atencao a
  where a.resolvido_em is null and a.posicao <= v_max
  order by a.posicao;
end;
$$;
comment on function api.atencao() is
  'Lista "Precisa da sua atenção" (painel 1): até atencao.maximo_itens itens, um por causa, e em `mais` quantos ficaram de fora.';

-- 6. Semáforo das áreas: quem vê a Visão geral vê todas; os demais, as cores dos painéis que têm.
create function api.semaforo()
returns table (
  painel integer, empresa text, cor text, motivo text, numero_chave text, valor numeric, meta numeric,
  desde timestamptz, fonte text, atualizado_em timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() then
    return;
  end if;
  return query
  select s.painel, s.empresa, s.cor::text, s.motivo, s.numero_chave, s.valor, s.meta, s.desde,
         coalesce(s.fonte, 'promo360'), s.atualizado_em
  from medida.estado_semaforo s
  where acesso.pode_ver_painel(1) or acesso.pode_ver_painel(s.painel)
  order by s.painel, s.empresa;
end;
$$;
comment on function api.semaforo() is
  'Cor de cada área (verde, amarelo, vermelho, cinza) com o motivo, o número-chave e desde quando. Quem não vê a Visão geral recebe só os painéis que tem.';

-- 6b. Situação do motor: sem ela a tela não distingue "nada aberto" de "ninguém avaliou ainda".
create function api.situacao_do_motor()
returns table (avaliado_em timestamptz, recalculado_em timestamptz, fontes_ligadas integer, regras_liberadas integer, regras_em_silencio integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.exige_aal2() or not acesso.usuario_ativo() then
    return;
  end if;
  return query
  select
    (select max(d.end_time) from cron.job_run_details d join cron.job j on j.jobid = d.jobid
     where j.jobname = 'avaliar-alertas' and d.status = 'succeeded'),
    (select max(r.terminada_em) from medida.rodada r where r.rotina = 'recalculo-medidas' and r.resultado = 'ok'),
    (select count(*)::integer from ingestao.fonte f where f.ligada_em is not null and f.codigo <> 'promo360'),
    (select count(*)::integer from alerta.regra r where r.indicador is not null and not alerta.em_silencio(r.codigo)),
    (select count(*)::integer from alerta.regra r where r.indicador is not null and alerta.em_silencio(r.codigo));
end;
$$;
comment on function api.situacao_do_motor() is
  'Uma linha: quando os alertas foram avaliados e as medidas recalculadas pela última vez, quantas fontes estão ligadas e quantas regras avaliadas estão liberadas ou em silêncio. Não traz dado do negócio.';
revoke execute on function api.situacao_do_motor() from public;
grant execute on function api.situacao_do_motor() to authenticated;

-- 7. As duas ações da tela sobre o motor.
create function api.marcar_atencao_vista(p_item bigint) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform alerta.marcar_visto(p_item);
end;
$$;
comment on function api.marcar_atencao_vista(bigint) is 'Marca um item da lista de atenção como visto. O item continua na lista até a condição cessar.';

create function api.decidir_silencio(p_regra text, p_decisao text, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform alerta.decidir_silencio(p_regra, p_decisao, p_motivo);
end;
$$;
comment on function api.decidir_silencio(text, text, text) is 'Decisão do dono sobre uma regra em silêncio (liberar o aviso ou manter só no painel), com motivo. Só o dono.';

revoke execute on function api.indicadores(integer, jsonb, jsonb), api.entrada(integer), api.alertas(integer), api.atencao(), api.semaforo(),
  api.marcar_atencao_vista(bigint), api.decidir_silencio(text, text, text) from public;
grant execute on function api.indicadores(integer, jsonb, jsonb), api.entrada(integer), api.alertas(integer), api.atencao(), api.semaforo(),
  api.marcar_atencao_vista(bigint), api.decidir_silencio(text, text, text) to authenticated;

-- 8. Canal em tempo real do crítico: uma linha mínima por alerta crítico que fica ativo.
create table alerta.sinal_critico (
  id bigint generated always as identity primary key,
  ocorrencia bigint not null,
  painel integer not null check (painel between 1 and 13),
  -- Alerta por pessoa: o sinal só chega ao dono.
  so_dono boolean not null default false,
  em timestamptz not null default clock_timestamp()
);
comment on table alerta.sinal_critico is 'Sinal do canal em tempo real: identificador e painel do alerta crítico que ficou ativo. Não leva valor, regra nem pessoa. A tela reage refazendo a consulta em api.';
alter table alerta.sinal_critico enable row level security;
grant select on table alerta.sinal_critico to authenticated;
grant select on table alerta.sinal_critico to service_role;
create policy duas_etapas on alerta.sinal_critico as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_por_painel on alerta.sinal_critico for select to authenticated
  using ((acesso.pode_ver_painel(1) or acesso.pode_ver_painel(painel)) and (not so_dono or acesso.eh_master()));

select set_config('p360.motivo', 'carga inicial: retenção do sinal do canal crítico (etapa 106)', false);
insert into config.politica_retencao (objeto, manter_dias, fonte, estado) values
  ('alerta.sinal_critico', 2, 'plano, etapa 106', 'proposta_inicial')
on conflict (objeto) do nothing;
select set_config('p360.motivo', '', false);

create function alerta.sinalizar_critico() returns trigger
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
revoke execute on function alerta.sinalizar_critico() from public;
create trigger sinal_do_critico
  after insert or update of estado on alerta.ocorrencia
  for each row execute function alerta.sinalizar_critico();

-- A publicação supabase_realtime existe em todo projeto Supabase; no banco descartável pode não existir.
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  alter publication supabase_realtime add table alerta.sinal_critico;
end $$;
