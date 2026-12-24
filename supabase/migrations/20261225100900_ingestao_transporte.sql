-- Etapa 068 · lote F4-1 · transporte da coleta: a chave de leitura pode ir em outro cabeçalho.
-- A coleta da F3 só sabia mandar `Authorization: Bearer <chave>`. Porta atrás de um gateway que já usa
-- Authorization (função ou edge function no Supabase do dono) exige `apikey` e `Authorization` com a chave
-- PÚBLICA do projeto dele; a nossa chave de leitura vai então em `X-Indicadores-Chave`. Continua só GET;
-- a chave continua vindo do Vault na hora e nunca é gravada. Nenhuma fonte é ligada aqui.
-- Verificação: 20261225100900_ingestao_transporte.verify.sql · Reversão: supabase/rollback/20261225100900_ingestao_transporte.down.sql

-- Só valor público passa: recusa token de gestão, chave secreta e qualquer JWT com papel service_role.
create function ingestao.cabecalhos_publicos_validos(p_cabecalhos jsonb, p_cabecalho_da_chave text) returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_nome text;
  v_valor jsonb;
  v_texto text;
  v_meio text;
begin
  if p_cabecalhos is null or jsonb_typeof(p_cabecalhos) <> 'object' then
    return false;
  end if;
  for v_nome, v_valor in select k, v from jsonb_each(p_cabecalhos) e (k, v) loop
    if jsonb_typeof(v_valor) <> 'string' or v_nome !~ '^[A-Za-z0-9-]{1,60}$' or lower(v_nome) = lower(p_cabecalho_da_chave) then
      return false;
    end if;
    v_texto := v_valor #>> '{}';
    if char_length(v_texto) > 2000 or v_texto ~* '(^|\s)(sbp_|sb_secret_)' or v_texto ~* 'service_role' then
      return false;
    end if;
    -- JWT: o miolo decodificado não pode declarar o papel de serviço.
    v_meio := split_part(regexp_replace(v_texto, '^Bearer\s+', '', 'i'), '.', 2);
    if v_meio <> '' then
      begin
        v_meio := translate(v_meio, '-_', '+/');
        v_meio := v_meio || repeat('=', (4 - char_length(v_meio) % 4) % 4);
        if convert_from(decode(v_meio, 'base64'), 'UTF8') ~* 'service_role' then
          return false;
        end if;
      exception when others then
        null; -- não é JWT: segue.
      end;
    end if;
  end loop;
  return true;
end;
$$;
comment on function ingestao.cabecalhos_publicos_validos(jsonb, text) is
  'Verdadeiro se os cabeçalhos públicos são um objeto de textos, sem repetir o cabeçalho da chave e sem nada com cara de segredo (sbp_, sb_secret_, service_role, inclusive dentro de JWT).';
revoke execute on function ingestao.cabecalhos_publicos_validos(jsonb, text) from public;
grant execute on function ingestao.cabecalhos_publicos_validos(jsonb, text) to service_role;

alter table ingestao.fonte
  add column cabecalho_da_chave text not null default 'Authorization'
    check (cabecalho_da_chave in ('Authorization', 'X-Indicadores-Chave', 'x-api-key')),
  add column prefixo_da_chave text not null default 'Bearer ',
  add column cabecalhos_publicos jsonb not null default '{}'::jsonb,
  add constraint fonte_prefixo_so_com_authorization check (
    (cabecalho_da_chave = 'Authorization' and prefixo_da_chave = 'Bearer ')
    or (cabecalho_da_chave <> 'Authorization' and prefixo_da_chave = '')),
  add constraint fonte_cabecalhos_so_publicos check (ingestao.cabecalhos_publicos_validos(cabecalhos_publicos, cabecalho_da_chave));
comment on column ingestao.fonte.cabecalho_da_chave is 'Nome do cabeçalho que leva a chave de leitura do Vault: Authorization (porta própria) ou X-Indicadores-Chave / x-api-key (porta atrás de gateway que já usa Authorization).';
comment on column ingestao.fonte.prefixo_da_chave is 'Texto antes da chave no cabeçalho: "Bearer " com Authorization; vazio nos demais.';
comment on column ingestao.fonte.cabecalhos_publicos is 'Cabeçalhos fixos da chamada, SÓ com valores públicos (ex.: chave publicável do projeto dono). Segredo nunca entra aqui: fica no Vault.';

create or replace function ingestao.coletar(p_fonte text) returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fonte ingestao.fonte;
  v_chave text;
  v_desde timestamptz;
  v_pedido bigint;
  v_id bigint;
begin
  perform ingestao.exigir_rotina();

  select f.* into v_fonte from ingestao.fonte f where f.codigo = p_fonte;
  if not found or not v_fonte.ativa or v_fonte.url_porta is null or v_fonte.tipo = 'interna' then
    return null;
  end if;
  -- Não empilha: coleta ainda pendente, mais nova que o tempo limite, segura a próxima.
  if exists (
    select 1 from ingestao.execucao_coleta e
    where e.fonte = p_fonte and e.resultado = 'pendente'
      and e.disparada_em > clock_timestamp() - make_interval(secs => v_fonte.tempo_limite_ms / 1000.0)
  ) then
    return null;
  end if;

  v_chave := ingestao.chave_da_fonte(p_fonte);
  if v_chave is null then
    -- Sem chave não há chamada: a coleta fica registrada como erro, nunca como "ok".
    insert into ingestao.execucao_coleta (fonte, respondida_em, resultado, erro)
    values (p_fonte, clock_timestamp(), 'erro_http', 'chave de leitura ausente no Vault (' || v_fonte.nome_segredo_vault || ')')
    returning id into v_id;
    return v_id;
  end if;

  select max(e.gerado_em) into v_desde from ingestao.execucao_coleta e where e.fonte = p_fonte and e.resultado = 'ok';

  v_pedido := net.http_get(
    url := v_fonte.url_porta,
    params := case when v_desde is null then '{}'::jsonb
                   else jsonb_build_object('desde', to_char(v_desde at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')) end,
    -- Cabeçalhos públicos cadastrados + a chave do Vault no cabeçalho escolhido (ela nunca é gravada).
    headers := v_fonte.cabecalhos_publicos
               || jsonb_build_object(v_fonte.cabecalho_da_chave, v_fonte.prefixo_da_chave || v_chave, 'Accept', 'application/json'),
    timeout_milliseconds := v_fonte.tempo_limite_ms
  );

  insert into ingestao.execucao_coleta (fonte, pedido_net_id, resultado)
  values (p_fonte, v_pedido, 'pendente')
  returning id into v_id;
  return v_id;
end;
$$;
comment on function ingestao.coletar(text) is
  'Dispara um GET do pg_net à porta indicadores-360 da fonte e registra a coleta como pendente. A chave do Vault vai no cabeçalho cadastrado (Authorization ou X-Indicadores-Chave), junto dos cabeçalhos públicos. Fonte inativa, sem endereço ou com coleta pendente: não faz nada.';
