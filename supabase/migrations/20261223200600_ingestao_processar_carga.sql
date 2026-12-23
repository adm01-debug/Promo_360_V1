-- Etapa 070 · lote F3-1 · só entra na fila do motor o item que cumpre o contrato; o resto fica em
-- ingestao.rejeitado com o motivo. Nada é corrigido nem arredondado. Carga vazia com sinal de vida é
-- válida (fonte viva, sem movimento).
-- ingestao.deve_aplicar e ingestao.recorte_resolvido nascem aqui no mínimo (espinha, seção 6); as
-- etapas 072 (idempotência e ordem) e 079 (mapa de chaves) completam.
-- Verificação: 20261223200600_ingestao_processar_carga.verify.sql · Reversão: supabase/rollback/20261223200600_ingestao_processar_carga.down.sql

create function ingestao.json_ou_nulo(p_texto text) returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
begin
  return p_texto::jsonb;
exception when others then
  return null;
end;
$$;
comment on function ingestao.json_ou_nulo(text) is 'Lê um texto como JSON; se não for JSON, devolve nulo em vez de erro.';
revoke execute on function ingestao.json_ou_nulo(text) from public;

-- Mínimo da etapa 070: todo item é aplicável. A etapa 072 troca pelo desempate por gerado_em.
create function ingestao.deve_aplicar(p_fonte text, p_codigo text, p_recorte jsonb, p_periodo jsonb, p_gerado_em timestamptz)
returns text
language plpgsql
set search_path = ''
as $$
begin
  return 'aplicar';
end;
$$;
comment on function ingestao.deve_aplicar(text, text, jsonb, jsonb, timestamptz) is
  'Diz se o item deve entrar: aplicar, repetido ou mais_velho. Mínimo da etapa 070 (sempre aplicar); a etapa 072 completa.';
revoke execute on function ingestao.deve_aplicar(text, text, jsonb, jsonb, timestamptz) from public;

-- Mínimo da etapa 070: devolve o recorte com as seis chaves. A etapa 079 passa a resolver as chaves
-- pelo mapa e devolve {"chave_nao_casa": "<tipo>"} quando alguma não casa.
create function ingestao.recorte_resolvido(p_fonte text, p_recorte jsonb) returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'empresa', p_recorte -> 'empresa', 'setor', p_recorte -> 'setor', 'pessoa', p_recorte -> 'pessoa',
    'cliente', p_recorte -> 'cliente', 'ramo', p_recorte -> 'ramo', 'produto', p_recorte -> 'produto');
$$;
comment on function ingestao.recorte_resolvido(text, jsonb) is
  'Recorte com as seis chaves do contrato. Mínimo da etapa 070; a etapa 079 resolve as chaves pelo mapa.';
revoke execute on function ingestao.recorte_resolvido(text, jsonb) from public;

-- Devolve nulo quando o item entrou na fila; senão o desfecho: repetido, mais_velho_que_aplicado ou
-- chave_nao_casa:<tipo>.
create function ingestao.aceitar_item(p_fonte text, p_execucao_id bigint, p_item jsonb, p_gerado_em timestamptz)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_recorte jsonb;
  v_decisao text;
begin
  v_recorte := ingestao.recorte_resolvido(p_fonte, coalesce(p_item -> 'recorte', '{}'::jsonb));
  if v_recorte ? 'chave_nao_casa' then
    return 'chave_nao_casa:' || (v_recorte ->> 'chave_nao_casa');
  end if;

  v_decisao := ingestao.deve_aplicar(p_fonte, p_item ->> 'codigo', v_recorte, p_item -> 'periodo', p_gerado_em);
  if v_decisao = 'repetido' then
    return 'repetido';
  elsif v_decisao = 'mais_velho' then
    return 'mais_velho_que_aplicado';
  end if;

  insert into ingestao.item_aceito
    (fonte, execucao_id, codigo, recorte, periodo, valor, unidade, n_amostra, referencia_abrir, gerado_em)
  values (
    p_fonte, p_execucao_id, p_item ->> 'codigo', v_recorte, p_item -> 'periodo',
    (p_item ->> 'valor')::numeric, p_item ->> 'unidade', (p_item ->> 'n_amostra')::integer,
    p_item ->> 'referencia_abrir', p_gerado_em);
  return null;
end;
$$;
comment on function ingestao.aceitar_item(text, bigint, jsonb, timestamptz) is
  'Põe um item já validado na fila do motor, depois de resolver as chaves e conferir repetição e ordem.';
revoke execute on function ingestao.aceitar_item(text, bigint, jsonb, timestamptz) from public;

create function ingestao.processar_carga(p_execucao_id bigint) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_coleta ingestao.execucao_coleta;
  v_carga jsonb;
  v_versao text;
  v_total integer := 0;
  v_aceitos integer := 0;
  v_rejeitados integer := 0;
  v_gerado timestamptz;
  v_linha record;
  v_desfecho text;
  v_motivo_geral text;
  v_campo_geral text;
begin
  perform ingestao.exigir_rotina();

  select e.* into v_coleta from ingestao.execucao_coleta e
  where e.id = p_execucao_id and e.resultado = 'pendente' and e.respondida_em is not null and e.status_http = 200
  for update;
  if not found then
    return null;
  end if;

  select ingestao.json_ou_nulo(r.content) into v_carga from net._http_response r where r.id = v_coleta.pedido_net_id;
  delete from net._http_response r where r.id = v_coleta.pedido_net_id;

  if v_carga is null or jsonb_typeof(v_carga) <> 'object' then
    update ingestao.execucao_coleta e
    set resultado = 'contrato_invalido', itens_aceitos = 0, itens_rejeitados = 0, erro = 'a resposta não é um objeto JSON'
    where e.id = v_coleta.id;
    insert into ingestao.rejeitado (fonte, execucao_id, motivo) values (v_coleta.fonte, v_coleta.id, 'esquema_invalido');
    return 'contrato_invalido';
  end if;

  if jsonb_typeof(v_carga -> 'itens') = 'array' then
    v_total := jsonb_array_length(v_carga -> 'itens');
  end if;
  v_versao := split_part(coalesce(v_carga ->> 'contrato_versao', ''), '.', 1);
  v_gerado := ingestao.instante(v_carga ->> 'gerado_em');

  -- Versão que esta fonte não tem vigente, ou carga que diz ser de outra fonte: nada é aceito.
  if not exists (
    select 1 from ingestao.contrato c
    where c.fonte = v_coleta.fonte and c.versao = v_versao
      and c.vigente_desde <= current_date and (c.vigente_ate is null or c.vigente_ate >= current_date)
  ) then
    v_motivo_geral := 'esquema_invalido';
    v_campo_geral := 'contrato_versao';
  elsif (v_carga ->> 'fonte') is distinct from v_coleta.fonte then
    v_motivo_geral := 'esquema_invalido';
    v_campo_geral := 'fonte';
  else
    for v_linha in select v.indice, v.codigo, v.aceito, v.motivo from ingestao.validar_carga(v_carga, v_versao) v loop
      if v_linha.indice = 0 then
        v_motivo_geral := v_linha.motivo;
        exit;
      end if;
      if v_linha.aceito then
        v_desfecho := ingestao.aceitar_item(v_coleta.fonte, v_coleta.id, (v_carga -> 'itens') -> (v_linha.indice - 1), v_gerado);
        if v_desfecho is null or v_desfecho = 'repetido' then
          -- Repetição já conhecida cumpre o contrato e não entra de novo na fila: conta como aceita.
          v_aceitos := v_aceitos + 1;
        else
          v_rejeitados := v_rejeitados + 1;
          insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo, campo)
          values (v_coleta.fonte, v_coleta.id, v_linha.indice, v_linha.codigo,
                  split_part(v_desfecho, ':', 1), nullif(split_part(v_desfecho, ':', 2), ''));
        end if;
      else
        v_rejeitados := v_rejeitados + 1;
        insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo)
        values (v_coleta.fonte, v_coleta.id, v_linha.indice, left(v_linha.codigo, 60), v_linha.motivo);
      end if;
    end loop;
  end if;

  if v_motivo_geral is not null then
    -- Uma linha de recusa para a leitura inteira; a contagem diz quantos itens ficaram de fora.
    insert into ingestao.rejeitado (fonte, execucao_id, motivo, campo)
    values (v_coleta.fonte, v_coleta.id, v_motivo_geral, v_campo_geral);
    update ingestao.execucao_coleta e
    set resultado = 'contrato_invalido', contrato_versao = left(v_carga ->> 'contrato_versao', 20),
        itens_aceitos = 0, itens_rejeitados = v_total, erro = 'leitura recusada: ' || v_motivo_geral
    where e.id = v_coleta.id;
    return 'contrato_invalido';
  end if;

  update ingestao.execucao_coleta e
  set resultado = 'ok', contrato_versao = v_carga ->> 'contrato_versao', gerado_em = v_gerado,
      sinal_de_vida = ingestao.instante(v_carga ->> 'sinal_de_vida'),
      itens_aceitos = v_aceitos, itens_rejeitados = v_rejeitados
  where e.id = v_coleta.id;
  return 'ok';
end;
$$;
comment on function ingestao.processar_carga(bigint) is
  'Valida a resposta 200 de uma coleta contra o contrato vigente da fonte: aceitos vão para ingestao.item_aceito, recusados para ingestao.rejeitado. Devolve ok ou contrato_invalido.';

revoke execute on function ingestao.processar_carga(bigint) from public;
