-- Etapa 208 · lote F7-4 · quais trilhas da linha do dia valem para cada cargo e setor (Q29): o dono marca na administração.
-- Vazio = ainda não definido. A linha do dia (etapa 208) lê daqui; trilha que a função não tem não conta contra a pessoa.
-- Verificação: 20270121000000_trilhas_por_funcao.verify.sql · Reversão: supabase/rollback/20270121000000_trilhas_por_funcao.down.sql

alter table config.regra_posto
  add column trilhas text[] not null default '{}'
    check (trilhas <@ array['jornada', 'entrega', 'tarefa', 'computador', 'posto_ocupado', 'setor', 'conversa', 'leitura_coletor', 'fora_previsto']);
comment on column config.regra_posto.trilhas is 'Trilhas da linha do dia que valem para o cargo ou setor (Q29). Vazio = ainda não definido.';

create or replace function api.admin_definir_regra_posto(p_regra jsonb, p_motivo text) returns uuid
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
                                    vigente_de, vigente_ate, trilhas)
    values (v_r.cargo_id, v_r.setor_id, coalesce(v_r.sinais_em_posto, '{}'), v_r.tolerancia_saida_curta_min,
            coalesce(v_r.pausas_previstas, '[]'::jsonb), coalesce(v_r.zonas_validas, '{}'), v_r.alerta_apos_min,
            coalesce(v_r.quem_ve, '{}'), v_r.efetivo_minimo, coalesce(v_r.detalhe_onde_esteve, false),
            coalesce(v_r.vigente_de, current_date), v_r.vigente_ate, coalesce(v_r.trilhas, '{}'))
    returning id into v_id;
  else
    -- A regra é regravada inteira: o que não vier volta ao padrão.
    update config.regra_posto
       set cargo_id = v_r.cargo_id, setor_id = v_r.setor_id, sinais_em_posto = coalesce(v_r.sinais_em_posto, '{}'),
           tolerancia_saida_curta_min = v_r.tolerancia_saida_curta_min,
           pausas_previstas = coalesce(v_r.pausas_previstas, '[]'::jsonb), zonas_validas = coalesce(v_r.zonas_validas, '{}'),
           alerta_apos_min = v_r.alerta_apos_min, quem_ve = coalesce(v_r.quem_ve, '{}'), efetivo_minimo = v_r.efetivo_minimo,
           detalhe_onde_esteve = coalesce(v_r.detalhe_onde_esteve, false),
           vigente_de = coalesce(v_r.vigente_de, vigente_de), vigente_ate = v_r.vigente_ate,
           trilhas = coalesce(v_r.trilhas, '{}')
     where id = v_r.id
    returning id into v_id;
    if v_id is null then
      raise exception 'regra de posto % não existe', v_r.id using errcode = 'P0002';
    end if;
  end if;
  return v_id;
end;
$$;

-- A leitura ganha uma coluna, então precisa ser recriada com as mesmas permissões.
drop function api.administracao_regras_posto();
create function api.administracao_regras_posto()
returns table (id uuid, cargo_id uuid, cargo_nome text, setor_id uuid, setor_nome text, sinais_em_posto text[],
               tolerancia_saida_curta_min integer, pausas_previstas jsonb, zonas_validas text[], alerta_apos_min integer,
               quem_ve text[], efetivo_minimo integer, detalhe_onde_esteve boolean, vigente_de date, vigente_ate date, trilhas text[])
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
    select r.id, r.cargo_id, c.nome_exibicao, r.setor_id, s.nome_exibicao, r.sinais_em_posto, r.tolerancia_saida_curta_min,
           r.pausas_previstas, r.zonas_validas, r.alerta_apos_min, r.quem_ve, r.efetivo_minimo, r.detalhe_onde_esteve,
           r.vigente_de, r.vigente_ate, r.trilhas
    from config.regra_posto r
    left join nucleo.cargo c on c.id = r.cargo_id
    left join nucleo.setor s on s.id = r.setor_id
    order by s.nome_exibicao nulls last, c.nome_exibicao nulls first, r.vigente_de desc;
end;
$$;
revoke execute on function api.administracao_regras_posto() from public;
grant execute on function api.administracao_regras_posto() to authenticated;
