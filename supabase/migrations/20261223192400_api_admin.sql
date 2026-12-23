-- Etapa 055 · lote F2-3 · a única porta de escrita da área de administração: as RPCs api.admin_*.
-- Todas SECURITY DEFINER com search_path vazio, e a PRIMEIRA instrução é a prova de autorização
-- (padrão do DP): quem não é o dono nem o desenvolvedor, com as duas etapas, recebe 42501.
-- Só o dono: metas, liberar e revogar painel e dado sensível, marcar Coordenador Comercial, ligar e
-- desligar chave jurídica (Q74: o desenvolvedor só vê o estado). Dono ou desenvolvedor: parâmetros,
-- limites, destinatários, regras de posto, exceções e registro da troca do autenticador.
-- Toda escrita exige motivo, que vai para o histórico. Nenhuma cria nem remove pessoa (Q52).
-- Verificação: 20261223192400_api_admin.verify.sql · Reversão: supabase/rollback/20261223192400_api_admin.down.sql

-- Motivo obrigatório: guarda em `p360.motivo` (lido pelo gatilho de histórico) até o fim da transação.
create function config.exigir_motivo(p_motivo text) returns void
language plpgsql
set search_path = ''
as $$
begin
  if btrim(coalesce(p_motivo, '')) = '' then
    raise exception 'motivo obrigatório: toda alteração da administração diz por quê' using errcode = '22023';
  end if;
  perform set_config('p360.motivo', btrim(p_motivo), true);
end;
$$;
revoke execute on function config.exigir_motivo(text) from public;

-- Limite de linhas das leituras: no máximo 100 por chamada.
create function config.limite_de_pagina(p_limite integer) returns integer
language sql
immutable
set search_path = ''
as $$
  select least(greatest(coalesce(p_limite, 50), 1), 100);
$$;
revoke execute on function config.limite_de_pagina(integer) from public;

-- O atendimento do pedido de troca do autenticador também entra no histórico (com o motivo).
create trigger registrar_alteracao after insert or update or delete on acesso.pedido_recuperacao
  for each row execute function config.registrar_alteracao('id');

-- ───────────────────────────── escrita: dono ou desenvolvedor ─────────────────────────────

create function api.admin_definir_parametro(p_chave text, p_valor jsonb, p_motivo text) returns void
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

create function api.admin_definir_limite(p_regra_codigo text, p_nome_limite text, p_valor numeric, p_unidade text, p_motivo text) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  insert into config.limite_alerta (regra_codigo, nome_limite, valor, unidade, fonte, estado)
  values (p_regra_codigo, p_nome_limite, p_valor, p_unidade, 'administração', 'vigente')
  on conflict on constraint limite_alerta_unico
  do update set valor = excluded.valor, unidade = excluded.unidade, fonte = 'administração', estado = 'vigente'
  returning id into v_id;
  return v_id;
end;
$$;

create function api.admin_definir_destinatario(p_destinatario jsonb, p_motivo text) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_d config.destinatario_aviso := jsonb_populate_record(null::config.destinatario_aviso, coalesce(p_destinatario, '{}'::jsonb));
  v_id uuid;
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  if v_d.id is null then
    insert into config.destinatario_aviso (regra_codigo, grupo, pessoa_id, papel, canal, modo, ordem, escalona_apos_min, ativo)
    values (v_d.regra_codigo, v_d.grupo, v_d.pessoa_id, v_d.papel, v_d.canal, v_d.modo,
            coalesce(v_d.ordem, 1), v_d.escalona_apos_min, coalesce(v_d.ativo, true))
    returning id into v_id;
  else
    update config.destinatario_aviso
       set regra_codigo = v_d.regra_codigo, grupo = v_d.grupo, pessoa_id = v_d.pessoa_id, papel = v_d.papel,
           canal = v_d.canal, modo = v_d.modo, ordem = coalesce(v_d.ordem, 1),
           escalona_apos_min = v_d.escalona_apos_min, ativo = coalesce(v_d.ativo, true)
     where id = v_d.id
    returning id into v_id;
    if v_id is null then
      raise exception 'destinatário % não existe', v_d.id using errcode = 'P0002';
    end if;
  end if;
  return v_id;
end;
$$;

create function api.admin_definir_regra_posto(p_regra jsonb, p_motivo text) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_r config.regra_posto := jsonb_populate_record(null::config.regra_posto, coalesce(p_regra, '{}'::jsonb));
  v_id uuid;
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  if v_r.id is null then
    insert into config.regra_posto (cargo_id, setor_id, sinais_em_posto, tolerancia_saida_curta_min, pausas_previstas,
                                    zonas_validas, alerta_apos_min, quem_ve, efetivo_minimo, detalhe_onde_esteve,
                                    vigente_de, vigente_ate)
    values (v_r.cargo_id, v_r.setor_id, coalesce(v_r.sinais_em_posto, '{}'), v_r.tolerancia_saida_curta_min,
            coalesce(v_r.pausas_previstas, '[]'::jsonb), coalesce(v_r.zonas_validas, '{}'), v_r.alerta_apos_min,
            coalesce(v_r.quem_ve, '{}'), v_r.efetivo_minimo, coalesce(v_r.detalhe_onde_esteve, false),
            coalesce(v_r.vigente_de, current_date), v_r.vigente_ate)
    returning id into v_id;
  else
    -- A regra é regravada inteira: o que não vier volta ao padrão.
    update config.regra_posto
       set cargo_id = v_r.cargo_id, setor_id = v_r.setor_id, sinais_em_posto = coalesce(v_r.sinais_em_posto, '{}'),
           tolerancia_saida_curta_min = v_r.tolerancia_saida_curta_min,
           pausas_previstas = coalesce(v_r.pausas_previstas, '[]'::jsonb), zonas_validas = coalesce(v_r.zonas_validas, '{}'),
           alerta_apos_min = v_r.alerta_apos_min, quem_ve = coalesce(v_r.quem_ve, '{}'), efetivo_minimo = v_r.efetivo_minimo,
           detalhe_onde_esteve = coalesce(v_r.detalhe_onde_esteve, false),
           vigente_de = coalesce(v_r.vigente_de, vigente_de), vigente_ate = v_r.vigente_ate
     where id = v_r.id
    returning id into v_id;
    if v_id is null then
      raise exception 'regra de posto % não existe', v_r.id using errcode = 'P0002';
    end if;
  end if;
  return v_id;
end;
$$;

create function api.admin_definir_excecao_pessoa(p_excecao jsonb, p_motivo text) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_e config.excecao_pessoa := jsonb_populate_record(null::config.excecao_pessoa, coalesce(p_excecao, '{}'::jsonb));
  v_id uuid;
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  if v_e.id is null then
    insert into config.excecao_pessoa (pessoa_id, sinais_em_posto, tolerancia_saida_curta_min, pausas_previstas, zonas_validas,
                                       alerta_apos_min, quem_ve, detalhe_onde_esteve, motivo, vigente_de, vigente_ate)
    values (v_e.pessoa_id, v_e.sinais_em_posto, v_e.tolerancia_saida_curta_min, v_e.pausas_previstas, v_e.zonas_validas,
            v_e.alerta_apos_min, v_e.quem_ve, v_e.detalhe_onde_esteve, coalesce(v_e.motivo, btrim(p_motivo)),
            coalesce(v_e.vigente_de, current_date), v_e.vigente_ate)
    returning id into v_id;
  else
    update config.excecao_pessoa
       set sinais_em_posto = v_e.sinais_em_posto, tolerancia_saida_curta_min = v_e.tolerancia_saida_curta_min,
           pausas_previstas = v_e.pausas_previstas, zonas_validas = v_e.zonas_validas, alerta_apos_min = v_e.alerta_apos_min,
           quem_ve = v_e.quem_ve, detalhe_onde_esteve = v_e.detalhe_onde_esteve,
           motivo = coalesce(v_e.motivo, btrim(p_motivo)),
           vigente_de = coalesce(v_e.vigente_de, vigente_de), vigente_ate = v_e.vigente_ate
     where id = v_e.id
    returning id into v_id;
    if v_id is null then
      raise exception 'exceção % não existe', v_e.id using errcode = 'P0002';
    end if;
  end if;
  return v_id;
end;
$$;

create function api.admin_registrar_troca_autenticador(p_usuario uuid, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  -- A troca em si (remover o fator no console de autenticação) é feita fora daqui, depois de a
  -- identidade ser confirmada fora do sistema (docs/plano/TROCA-DE-AUTENTICADOR.md). Aqui fica o registro.
  update acesso.pedido_recuperacao
     set estado = 'atendido', atendido_por = (select auth.uid()), atendido_em = now()
   where usuario_id = p_usuario and estado = 'aberto';
  if not found then
    insert into acesso.pedido_recuperacao (usuario_id, estado, atendido_por, atendido_em)
    values (p_usuario, 'atendido', (select auth.uid()), now());
  end if;
end;
$$;

-- ───────────────────────────── escrita: só o dono ─────────────────────────────

create function api.admin_definir_meta(p_indicador_codigo text, p_tipo text, p_periodo text, p_recorte jsonb, p_valor numeric, p_motivo text) returns uuid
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

create function api.admin_ligar_chave(p_codigo text, p_parecer_referencia text, p_parecer_data date, p_parecer_autor text, p_termo_ciencia_referencia text, p_termo_ciencia_data date, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  update config.chave
     set ligada = true, parecer_referencia = p_parecer_referencia, parecer_data = p_parecer_data,
         parecer_autor = p_parecer_autor, termo_ciencia_referencia = p_termo_ciencia_referencia,
         termo_ciencia_data = p_termo_ciencia_data, ligada_por = (select auth.uid()), ligada_em = now()
   where codigo = p_codigo;
  if not found then
    raise exception 'chave % não existe', p_codigo using errcode = 'P0002';
  end if;
end;
$$;

create function api.admin_desligar_chave(p_codigo text, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  -- A referência do parecer e do termo fica guardada; só o estado muda.
  update config.chave set ligada = false where codigo = p_codigo;
  if not found then
    raise exception 'chave % não existe', p_codigo using errcode = 'P0002';
  end if;
end;
$$;

create function api.admin_liberar_painel(p_usuario uuid, p_painel integer, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  insert into acesso.permissao_painel (usuario_id, painel, liberado_por)
  values (p_usuario, p_painel, (select auth.uid()))
  on conflict (usuario_id, painel) do nothing;
end;
$$;

create function api.admin_revogar_painel(p_usuario uuid, p_painel integer, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  delete from acesso.permissao_painel where usuario_id = p_usuario and painel = p_painel;
end;
$$;

create function api.admin_liberar_dado_sensivel(p_usuario uuid, p_tipo text, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  insert into acesso.permissao_dado_sensivel (usuario_id, tipo, liberado_por)
  values (p_usuario, p_tipo, (select auth.uid()))
  on conflict (usuario_id, tipo) do nothing;
end;
$$;

create function api.admin_revogar_dado_sensivel(p_usuario uuid, p_tipo text, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  delete from acesso.permissao_dado_sensivel where usuario_id = p_usuario and tipo = p_tipo;
end;
$$;

create function api.admin_marcar_coordenador_comercial(p_usuario uuid, p_marcado boolean, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  -- Só leitor recebe a marca. Desmarcar não apaga liberação: o painel 3 e a margem deixam de
  -- valer na hora, porque as funções de leitura conferem a marca de novo.
  update acesso.usuario set eh_coordenador_comercial = coalesce(p_marcado, false)
   where id = p_usuario and perfil_codigo = 'leitor';
  if not found then
    raise exception 'usuário % não existe ou não é leitor', p_usuario using errcode = 'P0002';
  end if;
end;
$$;

-- ───────────────────────────── leitura: dono ou desenvolvedor (máx. 100 linhas) ─────────────────────────────

create function api.admin_usuarios(p_limite integer default 50, p_deslocamento integer default 0) returns table (usuario_id uuid, pessoa_id uuid, nome_exibicao text, perfil text, eh_coordenador_comercial boolean, ativo boolean, motivo_inativo text, paineis integer[], dados_sensiveis text[], criado_em timestamptz)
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
    select u.id, u.pessoa_id, p.nome_exibicao, u.perfil_codigo, u.eh_coordenador_comercial, u.ativo, u.motivo_inativo,
           coalesce((select array_agg(pp.painel order by pp.painel) from acesso.permissao_painel pp where pp.usuario_id = u.id), '{}'::integer[]),
           coalesce((select array_agg(pd.tipo order by pd.tipo) from acesso.permissao_dado_sensivel pd where pd.usuario_id = u.id), '{}'::text[]),
           u.criado_em
    from acesso.usuario u
    left join nucleo.pessoa_ref p on p.id = u.pessoa_id
    order by u.criado_em, u.id
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

create function api.admin_historico(p_limite integer default 50, p_deslocamento integer default 0, p_tabela text default null) returns table (id bigint, tabela text, registro text, operacao text, valor_anterior jsonb, valor_novo jsonb, autor_id uuid, autor_perfil text, quando timestamptz, motivo text)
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

create function api.admin_registro_acesso(p_limite integer default 50, p_deslocamento integer default 0, p_usuario uuid default null) returns table (id bigint, usuario_id uuid, quando timestamptz, tipo text, painel integer, alvo_pessoa_id uuid, nivel_aal text)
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
    select r.id, r.usuario_id, r.quando, r.tipo, r.painel, r.alvo_pessoa_id, r.nivel_aal
    from acesso.registro_acesso r
    where (p_usuario is null or r.usuario_id = p_usuario)
    order by r.id desc
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

create function api.admin_pedidos_recuperacao(p_limite integer default 50, p_deslocamento integer default 0) returns table (id bigint, usuario_id uuid, nome_exibicao text, pedido_em timestamptz, estado text, atendido_por uuid, atendido_em timestamptz)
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
    select r.id, r.usuario_id, p.nome_exibicao, r.pedido_em, r.estado, r.atendido_por, r.atendido_em
    from acesso.pedido_recuperacao r
    left join acesso.usuario u on u.id = r.usuario_id
    left join nucleo.pessoa_ref p on p.id = u.pessoa_id
    order by (r.estado = 'aberto') desc, r.id desc
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

-- A autorização é provada dentro de cada função; o privilégio de execução fica só com authenticated.
revoke execute on function api.admin_definir_parametro(text, jsonb, text) from public;
revoke execute on function api.admin_definir_limite(text, text, numeric, text, text) from public;
revoke execute on function api.admin_definir_destinatario(jsonb, text) from public;
revoke execute on function api.admin_definir_regra_posto(jsonb, text) from public;
revoke execute on function api.admin_definir_excecao_pessoa(jsonb, text) from public;
revoke execute on function api.admin_registrar_troca_autenticador(uuid, text) from public;
revoke execute on function api.admin_definir_meta(text, text, text, jsonb, numeric, text) from public;
revoke execute on function api.admin_ligar_chave(text, text, date, text, text, date, text) from public;
revoke execute on function api.admin_desligar_chave(text, text) from public;
revoke execute on function api.admin_liberar_painel(uuid, integer, text) from public;
revoke execute on function api.admin_revogar_painel(uuid, integer, text) from public;
revoke execute on function api.admin_liberar_dado_sensivel(uuid, text, text) from public;
revoke execute on function api.admin_revogar_dado_sensivel(uuid, text, text) from public;
revoke execute on function api.admin_marcar_coordenador_comercial(uuid, boolean, text) from public;
revoke execute on function api.admin_usuarios(integer, integer) from public;
revoke execute on function api.admin_historico(integer, integer, text) from public;
revoke execute on function api.admin_registro_acesso(integer, integer, uuid) from public;
revoke execute on function api.admin_pedidos_recuperacao(integer, integer) from public;
grant execute on function api.admin_definir_parametro(text, jsonb, text) to authenticated;
grant execute on function api.admin_definir_limite(text, text, numeric, text, text) to authenticated;
grant execute on function api.admin_definir_destinatario(jsonb, text) to authenticated;
grant execute on function api.admin_definir_regra_posto(jsonb, text) to authenticated;
grant execute on function api.admin_definir_excecao_pessoa(jsonb, text) to authenticated;
grant execute on function api.admin_registrar_troca_autenticador(uuid, text) to authenticated;
grant execute on function api.admin_definir_meta(text, text, text, jsonb, numeric, text) to authenticated;
grant execute on function api.admin_ligar_chave(text, text, date, text, text, date, text) to authenticated;
grant execute on function api.admin_desligar_chave(text, text) to authenticated;
grant execute on function api.admin_liberar_painel(uuid, integer, text) to authenticated;
grant execute on function api.admin_revogar_painel(uuid, integer, text) to authenticated;
grant execute on function api.admin_liberar_dado_sensivel(uuid, text, text) to authenticated;
grant execute on function api.admin_revogar_dado_sensivel(uuid, text, text) to authenticated;
grant execute on function api.admin_marcar_coordenador_comercial(uuid, boolean, text) to authenticated;
grant execute on function api.admin_usuarios(integer, integer) to authenticated;
grant execute on function api.admin_historico(integer, integer, text) to authenticated;
grant execute on function api.admin_registro_acesso(integer, integer, uuid) to authenticated;
grant execute on function api.admin_pedidos_recuperacao(integer, integer) to authenticated;
