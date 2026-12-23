-- Etapa 077 · lote F3-2 · saúde de cada fonte: "está viva?" separado de "tem movimento?".
-- Sistema em implantação sem movimento não é sistema quebrado: `viva_sem_movimento` nunca é alerta
-- nem vermelho. Fonte desligada fica `aguardando_implantacao` (cinza), nunca `muda`.
--
-- Estado × cor na tela (nenhum estado sem dado vira verde):
--   aguardando_implantacao → cinza    viva_com_movimento → verde    viva_sem_movimento → cinza
--   muda → vermelho                   com_erro → vermelho
--
-- Verificação: 20261223201100_ingestao_saude.verify.sql · Reversão: supabase/rollback/20261223201100_ingestao_saude.down.sql

select set_config('p360.motivo', 'carga inicial: limites da saúde das fontes (etapa 077)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('ingestao.fonte_muda_apos_min', '15'::jsonb, 'min',
   'Minutos sem sinal de vida para uma fonte ligada ser considerada muda.',
   'ficha do painel 13 (Sistemas)', 'proposta_inicial', false),
  ('ingestao.falhas_seguidas_para_erro', '2'::jsonb, 'coletas',
   'Coletas seguidas com falha para a fonte ficar com erro.',
   'ficha do painel 13 (Sistemas): 2 falhas seguidas', 'proposta_inicial', false),
  ('ingestao.movimento_janela_h', '24'::jsonb, 'h',
   'Janela, em horas, em que um item novo ou um aviso conta como movimento da fonte.',
   'proposta inicial (etapa 077)', 'proposta_inicial', false)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

create table ingestao.saude_fonte (
  fonte text primary key references ingestao.fonte (codigo) on delete cascade,
  -- Cópia do cadastro, para quem vê o painel Sistemas ler sem acesso a ingestao.fonte.
  nome text not null,
  estagio text not null,
  critica boolean not null default false,
  -- Última vez que a fonte disse "estou viva" (sinal_de_vida de uma coleta ok, ou um aviso recebido).
  ultimo_sinal_de_vida timestamptz,
  -- Última vez que chegou item novo ou aviso.
  ultimo_movimento timestamptz,
  ultima_coleta_ok timestamptz,
  -- gerado_em da última coleta ok: a hora do dado que o painel tem agora.
  ultimo_dado_em timestamptz,
  falhas_seguidas integer not null default 0 check (falhas_seguidas >= 0),
  -- Segundos desde o gerado_em da última coleta ok (quão velho é o dado que o painel tem agora).
  idade_dado_s integer check (idade_dado_s >= 0),
  -- Do fato até o dado ficar disponível no painel, nas coletas ok de hoje (dia de São Paulo).
  idade_mediana_dia_s numeric(10, 1),
  idade_pior_dia_s numeric(10, 1),
  desvio_relogio_s numeric(10, 1),
  -- A rotina coleta-<fonte> não rodou nos últimos 3 minutos (preenchido pela rotina saude-fontes).
  rotina_parada boolean not null default false,
  estado text not null check (estado in ('aguardando_implantacao', 'viva_com_movimento', 'viva_sem_movimento', 'muda', 'com_erro')),
  atualizado_em timestamptz not null default clock_timestamp()
);
comment on table ingestao.saude_fonte is 'Saúde de cada fonte: sinal de vida, movimento, falhas e idade do dado. Uma linha por fonte, recalculada pela rotina saude-fontes.';

alter table ingestao.saude_fonte enable row level security;

grant select on table ingestao.saude_fonte to authenticated;
grant select on table ingestao.saude_fonte to service_role;

create policy duas_etapas on ingestao.saude_fonte as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_painel_sistemas on ingestao.saude_fonte for select to authenticated
  using (acesso.pode_ver_painel(13));

create function ingestao.atualizar_saude(p_fonte text) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fonte ingestao.fonte;
  v_agora timestamptz := clock_timestamp();
  v_sinal timestamptz;
  v_movimento timestamptz;
  v_coleta_ok timestamptz;
  v_gerado timestamptz;
  v_falhas integer;
  v_mediana numeric;
  v_pior numeric;
  v_estado text;
  v_muda_min numeric := config.valor_numerico('ingestao.fonte_muda_apos_min');
  v_falhas_erro numeric := config.valor_numerico('ingestao.falhas_seguidas_para_erro');
  v_janela_h numeric := config.valor_numerico('ingestao.movimento_janela_h');
begin
  perform ingestao.exigir_rotina();
  if v_muda_min is null or v_falhas_erro is null or v_janela_h is null then
    raise exception 'parâmetros da saúde das fontes ausentes em config.parametro';
  end if;
  select f.* into v_fonte from ingestao.fonte f where f.codigo = p_fonte;
  if not found then
    return null;
  end if;

  select max(e.sinal_de_vida), max(e.respondida_em), max(e.gerado_em)
    into v_sinal, v_coleta_ok, v_gerado
  from ingestao.execucao_coleta e where e.fonte = p_fonte and e.resultado = 'ok';

  select greatest(v_sinal, max(ev.recebido_em)), max(ev.recebido_em) into v_sinal, v_movimento
  from ingestao.evento_recebido ev where ev.fonte = p_fonte;

  -- Só item que entrou na fila conta como movimento: carga vazia ou repetida não conta.
  select greatest(v_movimento, max(i.recebido_em), (select s.ultimo_movimento from ingestao.saude_fonte s where s.fonte = p_fonte))
    into v_movimento
  from ingestao.item_aceito i where i.fonte = p_fonte;

  select count(*) into v_falhas
  from ingestao.execucao_coleta e
  where e.fonte = p_fonte and e.resultado not in ('ok', 'pendente')
    and e.id > coalesce((select max(o.id) from ingestao.execucao_coleta o where o.fonte = p_fonte and o.resultado = 'ok'), 0);

  select round((percentile_cont(0.5) within group (order by extract(epoch from e.respondida_em - e.gerado_em)))::numeric, 1),
         round(max(extract(epoch from e.respondida_em - e.gerado_em))::numeric, 1)
    into v_mediana, v_pior
  from ingestao.execucao_coleta e
  where e.fonte = p_fonte and e.resultado = 'ok' and e.gerado_em is not null
    and e.disparada_em >= (ingestao.dia_sp(v_agora)::timestamp at time zone 'America/Sao_Paulo');

  v_estado := case
    -- Fonte desligada: cinza. Nunca muda nem com erro.
    when not v_fonte.ativa or v_fonte.estagio = 'aguardando_implantacao' then 'aguardando_implantacao'
    when v_falhas >= v_falhas_erro then 'com_erro'
    when coalesce(v_sinal, v_fonte.ligada_em) < v_agora - make_interval(mins => v_muda_min::integer) then 'muda'
    when v_movimento >= v_agora - make_interval(hours => v_janela_h::integer) then 'viva_com_movimento'
    else 'viva_sem_movimento'
  end;

  insert into ingestao.saude_fonte as s
    (fonte, nome, estagio, critica, ultimo_sinal_de_vida, ultimo_movimento, ultima_coleta_ok, ultimo_dado_em, falhas_seguidas, idade_dado_s,
     idade_mediana_dia_s, idade_pior_dia_s, desvio_relogio_s, estado, atualizado_em)
  values
    (p_fonte, v_fonte.nome, v_fonte.estagio, v_fonte.critica, v_sinal, v_movimento, v_coleta_ok, v_gerado, v_falhas,
     greatest(extract(epoch from v_agora - v_gerado), 0)::integer,
     v_mediana, v_pior, ingestao.desvio_relogio(p_fonte), v_estado, v_agora)
  on conflict (fonte) do update set
    nome = excluded.nome, estagio = excluded.estagio, critica = excluded.critica, ultimo_dado_em = excluded.ultimo_dado_em,
    ultimo_sinal_de_vida = excluded.ultimo_sinal_de_vida, ultimo_movimento = excluded.ultimo_movimento,
    ultima_coleta_ok = excluded.ultima_coleta_ok, falhas_seguidas = excluded.falhas_seguidas,
    idade_dado_s = excluded.idade_dado_s, idade_mediana_dia_s = excluded.idade_mediana_dia_s,
    idade_pior_dia_s = excluded.idade_pior_dia_s, desvio_relogio_s = excluded.desvio_relogio_s,
    estado = excluded.estado, atualizado_em = excluded.atualizado_em;
  return v_estado;
end;
$$;
comment on function ingestao.atualizar_saude(text) is
  'Recalcula a saúde de uma fonte e devolve o estado: aguardando_implantacao, viva_com_movimento, viva_sem_movimento, muda ou com_erro.';
revoke execute on function ingestao.atualizar_saude(text) from public;

-- Toda fonte já nasce com a linha de saúde (as 18 de hoje ficam em "aguardando implantação").
select ingestao.atualizar_saude(f.codigo) from ingestao.fonte f;
