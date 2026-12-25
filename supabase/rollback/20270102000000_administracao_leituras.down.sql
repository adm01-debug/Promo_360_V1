-- Desfaz 20270102000000_administracao_leituras.sql. As telas da administração ficam sem leitura; nenhum valor é perdido.
drop function if exists api.administracao_acessos(integer, integer, uuid, date, date);
drop function if exists api.administracao_historico(integer, integer, text, uuid, date, date);
drop function if exists api.administracao_chaves();
drop function if exists api.administracao_opcoes();
drop function if exists api.administracao_excecoes();
drop function if exists api.administracao_regras_posto();
drop function if exists api.administracao_grupos_de_aviso();
drop function if exists api.administracao_destinatarios();
drop function if exists api.administracao_alertas(integer);
drop function if exists api.administracao_metas(integer, text);
drop function if exists api.administracao_parametros();
drop function if exists api.administracao_definir_meta_okr(integer, text, numeric, text, text, text);

create or replace function api.admin_definir_parametro(p_chave text, p_valor jsonb, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  if p_valor is null then
    raise exception 'valor obrigatório' using errcode = '22004';
  end if;
  update config.parametro set valor = p_valor, estado = 'vigente' where chave = p_chave;
  if not found then
    raise exception 'parâmetro % não existe', p_chave using errcode = 'P0002';
  end if;
end;
$$;

create or replace function api.admin_definir_meta(p_indicador_codigo text, p_tipo text, p_periodo text, p_recorte jsonb, p_valor numeric, p_motivo text) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  -- p_valor nulo é válido: a meta volta a [SUA META].
  insert into config.meta (indicador_codigo, tipo, periodo, recorte, valor, origem)
  values (p_indicador_codigo, p_tipo, p_periodo, coalesce(p_recorte, '{}'::jsonb), p_valor, 'painel')
  on conflict on constraint meta_unica do update set valor = excluded.valor
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function api.admin_historico(p_limite integer default 50, p_deslocamento integer default 0, p_tabela text default null) returns table (id bigint, tabela text, registro text, operacao text, valor_anterior jsonb, valor_novo jsonb, autor_id uuid, autor_perfil text, quando timestamptz, motivo text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  return query
    select h.id, h.tabela, h.registro, h.operacao, h.valor_anterior, h.valor_novo, h.autor_id, h.autor_perfil, h.quando, h.motivo
    from config.historico_alteracao h
    where (p_tabela is null or h.tabela = p_tabela)
      -- Meta é número de negócio: o desenvolvedor não vê (Q73).
      and (h.tabela <> 'config.meta' or acesso.eh_master())
    order by h.id desc
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

drop index if exists config.historico_alteracao_registro_idx;
drop function if exists config.fim_do_periodo(text);
drop function if exists config.ultima_alteracao(text, text);
