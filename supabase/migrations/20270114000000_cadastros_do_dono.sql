-- Etapa 115 · lote F5-3 · os cadastros que os números usam: pessoas, setores, cargos, unidades, postos, coberturas, escalas,
-- feriados e assinaturas do termo (DP) e empresas emissoras (Finance). Até aqui nenhuma função gravava essas tabelas. (e etapa 121)
-- Chegam no bloco opcional `cadastros` da porta que cada dono já terá: sem segunda porta, chave nem rotina.
-- Quem some da lista não é apagado nem desativado: o dono manda `ativo: false`, `situacao: desligado` ou `removido: true`.
-- Verificação: 20270114000000_cadastros_do_dono.verify.sql · Reversão: supabase/rollback/20270114000000_cadastros_do_dono.down.sql

create function nucleo.campos_do_cadastro(p_bloco text) returns jsonb
language sql
immutable
set search_path = ''
as $$
  -- Campo → tipo aceito. Fora desta lista (CPF, telefone, e-mail, motivo de saúde…) o registro inteiro é recusado.
  select case p_bloco
    when 'empresas' then '{"chave":"string","nome":"string","ativo":"boolean"}'
    when 'unidades' then '{"chave":"string","nome":"string","ativo":"boolean"}'
    when 'setores' then '{"chave":"string","nome":"string","unidade":"string","pai":"string","coordenador":"string","ativo":"boolean"}'
    when 'cargos' then '{"chave":"string","nome":"string","setor":"string","ativo":"boolean"}'
    when 'pessoas' then '{"chave":"string","nome":"string","setor":"string","cargo":"string","unidade":"string","chefe":"string","situacao":"string"}'
    when 'postos' then '{"chave":"string","nome":"string","setor":"string","unidade":"string","tipo":"string","critico":"boolean","titular":"string","vigente_de":"string","vigente_ate":"string"}'
    when 'coberturas' then '{"posto":"string","cobre":"string","coberta":"string","ordem":"number","vigente_de":"string","vigente_ate":"string"}'
    when 'escalas' then '{"chave":"string","alvo_tipo":"string","alvo":"string","dias_semana":"array","hora_inicio":"string","hora_fim":"string","intervalo_inicio":"string","intervalo_fim":"string","vigente_de":"string","vigente_ate":"string"}'
    when 'feriados' then '{"data":"string","nome":"string","ambito":"string","unidade":"string","removido":"boolean"}'
    when 'termos' then '{"pessoa":"string","versao":"string","assinado_em":"string"}'
  end::jsonb;
$$;
comment on function nucleo.campos_do_cadastro(text) is 'Campos aceitos em cada bloco de cadastro e o tipo de cada um. Bloco desconhecido: nulo.';
revoke execute on function nucleo.campos_do_cadastro(text) from public;

create function nucleo.id_da_chave(p_tipo text, p_chave text) returns uuid
language sql
stable
set search_path = ''
as $$
  select case p_tipo
    when 'unidade' then (select u.id from nucleo.unidade u where u.chave_origem = p_chave)
    when 'setor' then (select s.id from nucleo.setor s where s.chave_origem = p_chave)
    when 'cargo' then (select c.id from nucleo.cargo c where c.chave_origem = p_chave)
    when 'posto' then (select p.id from nucleo.posto_ref p where p.chave_origem = p_chave)
    when 'pessoa' then (select p.id from nucleo.pessoa_ref p where p.chave_dp = p_chave) end;
$$;
revoke execute on function nucleo.id_da_chave(text, text) from public;

create function nucleo.guardar_cadastros(p_fonte text, p_execucao_id bigint, p_cadastros jsonb, p_gerado_em timestamptz) returns integer
language plpgsql
set search_path = ''
as $$
declare
  v record;
  r jsonb;
  v_motivo text;
  v_campo text;
  v_ref record;
  v_id uuid;
  v_n integer := 0;
  v_mudou integer;
  -- Registro recusado na primeira volta não pode mexer em nada na segunda.
  v_recusados text[] := '{}';
begin
  if p_cadastros is null then
    return 0;
  end if;
  -- Leitura mais velha que a última já aplicada desta fonte não desfaz cadastro novo.
  if exists (select 1 from (select e.gerado_em from ingestao.execucao_coleta e
                            where e.fonte = p_fonte and e.resultado = 'ok' order by e.disparada_em desc limit 1) u
             where u.gerado_em > p_gerado_em) then
    return 0;
  end if;

  for v in
    -- Ordem fixa: primeiro quem é citado, depois quem cita. O que aponta para a própria tabela (setor pai, chefe) fica para a 2ª volta.
    select b.volta, b.bloco, i.item, i.indice, b.tipo_do_bloco
    from (
      select o.volta, o.ordem, o.bloco, p_cadastros -> o.bloco as lista, jsonb_typeof(p_cadastros -> o.bloco) as tipo_do_bloco
      from (values (0, 1, 'empresas'), (0, 2, 'unidades'), (0, 3, 'setores'), (0, 4, 'cargos'), (0, 5, 'pessoas'), (0, 6, 'postos'), (0, 7, 'coberturas'),
                   (0, 8, 'escalas'), (0, 9, 'feriados'), (0, 10, 'termos'), (1, 11, 'setores'), (1, 12, 'pessoas')) o (volta, ordem, bloco)
      union all
      select 0, 0, k, null, 'desconhecido' from jsonb_object_keys(p_cadastros) k where nucleo.campos_do_cadastro(k) is null
    ) b
    left join lateral jsonb_array_elements(case when b.tipo_do_bloco = 'array' then b.lista else '[]' end) with ordinality i (item, indice) on true
    where b.tipo_do_bloco is not null and (i.item is not null or b.tipo_do_bloco <> 'array')
    order by b.volta, b.ordem, i.indice
  loop
    r := v.item;
    v_campo := 'cadastros' || case when v.tipo_do_bloco = 'desconhecido' then '' else '.' || v.bloco end;
    v_mudou := 0;
    v_motivo := case
      when v.tipo_do_bloco = 'desconhecido' then 'dado_proibido'
      -- Um dono por cadastro: empresa é do Finance; o resto é do Departamento Pessoal.
      when p_fonte <> (case v.bloco when 'empresas' then 'finance' else 'dp' end) then 'dado_proibido'
      when v.tipo_do_bloco <> 'array' or jsonb_typeof(r) <> 'object' then 'esquema_invalido'
      when exists (select 1 from jsonb_object_keys(r) k where not nucleo.campos_do_cadastro(v.bloco) ? k) then 'dado_proibido'
      when exists (select 1 from jsonb_each(r) e where jsonb_typeof(e.value) not in ('null', nucleo.campos_do_cadastro(v.bloco) ->> e.key)
                     or (jsonb_typeof(e.value) = 'string' and (btrim(e.value #>> '{}') = '' or char_length(e.value #>> '{}') > 120))) then 'esquema_invalido'
    end;

    if v_motivo is null and v.volta = 0 then
      -- Toda chave citada tem de existir; nada é casado por nome.
      for v_ref in
        select c.campo from (values ('unidade', 'unidade'), ('setor', 'setor'), ('cargo', 'cargo'), ('posto', 'posto'), ('titular', 'pessoa'), ('cobre', 'pessoa'),
                                    ('coberta', 'pessoa'), ('pessoa', 'pessoa'), ('alvo', r ->> 'alvo_tipo')) c (campo, tipo)
        where r ->> c.campo is not null and nucleo.id_da_chave(c.tipo, r ->> c.campo) is null
      loop
        v_motivo := 'chave_nao_casa';
        v_campo := 'cadastros.' || v.bloco || '.' || v_ref.campo;
        exit;
      end loop;
    end if;

    if v.volta = 1 and (v.bloco || ':' || v.indice) = any (v_recusados) then
      continue;
    end if;
    if v_motivo is null then
      begin
        if v.volta = 1 then
          v_id := nucleo.id_da_chave(case v.bloco when 'setores' then 'setor' else 'pessoa' end, r ->> 'chave');
          if v_id is null then
            continue; -- já recusado na primeira volta
          elsif v.bloco = 'setores' then
            if r ->> 'pai' is not null and (r ->> 'pai' = r ->> 'chave' or nucleo.id_da_chave('setor', r ->> 'pai') is null) then
              v_motivo := 'chave_nao_casa';
              v_campo := 'cadastros.setores.pai';
            end if;
            update nucleo.setor s set setor_pai_id = case when v_motivo is null then nucleo.id_da_chave('setor', r ->> 'pai') end
            where s.id = v_id and s.setor_pai_id is distinct from case when v_motivo is null then nucleo.id_da_chave('setor', r ->> 'pai') end;
          else
            if r ->> 'chefe' is not null and (r ->> 'chefe' = r ->> 'chave' or nucleo.id_da_chave('pessoa', r ->> 'chefe') is null) then
              v_motivo := 'chave_nao_casa';
              v_campo := 'cadastros.pessoas.chefe';
            end if;
            -- Chefe que não casa fica vazio: manter o antigo daria acesso à ficha a quem já não chefia.
            update nucleo.pessoa_ref p set chefe_pessoa_id = case when v_motivo is null then nucleo.id_da_chave('pessoa', r ->> 'chefe') end
            where p.id = v_id and p.chefe_pessoa_id is distinct from case when v_motivo is null then nucleo.id_da_chave('pessoa', r ->> 'chefe') end;
          end if;

        elsif v.bloco = 'empresas' then
          insert into nucleo.empresa_emissora as t (chave_origem, nome_exibicao, ativo, sistema_origem, atualizado_na_origem_em)
          values (r ->> 'chave', r ->> 'nome', coalesce((r ->> 'ativo')::boolean, true), p_fonte, p_gerado_em)
          on conflict (chave_origem) do update set nome_exibicao = excluded.nome_exibicao, ativo = excluded.ativo, sistema_origem = excluded.sistema_origem,
            atualizado_na_origem_em = excluded.atualizado_na_origem_em, recebido_em = now()
          where (t.nome_exibicao, t.ativo, t.sistema_origem) is distinct from (excluded.nome_exibicao, excluded.ativo, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'unidades' then
          insert into nucleo.unidade as t (chave_origem, nome_exibicao, ativo, sistema_origem, atualizado_na_origem_em)
          values (r ->> 'chave', r ->> 'nome', coalesce((r ->> 'ativo')::boolean, true), p_fonte, p_gerado_em)
          on conflict (chave_origem) do update set nome_exibicao = excluded.nome_exibicao, ativo = excluded.ativo, sistema_origem = excluded.sistema_origem,
            atualizado_na_origem_em = excluded.atualizado_na_origem_em, recebido_em = now()
          where (t.nome_exibicao, t.ativo, t.sistema_origem) is distinct from (excluded.nome_exibicao, excluded.ativo, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'setores' then
          insert into nucleo.setor as t (chave_origem, nome_exibicao, unidade_id, coordenador_chave_dp, ativo, sistema_origem, atualizado_na_origem_em)
          values (r ->> 'chave', r ->> 'nome', nucleo.id_da_chave('unidade', r ->> 'unidade'), r ->> 'coordenador', coalesce((r ->> 'ativo')::boolean, true), p_fonte, p_gerado_em)
          on conflict (chave_origem) do update set nome_exibicao = excluded.nome_exibicao, unidade_id = excluded.unidade_id,
            coordenador_chave_dp = excluded.coordenador_chave_dp, ativo = excluded.ativo, sistema_origem = excluded.sistema_origem,
            atualizado_na_origem_em = excluded.atualizado_na_origem_em, recebido_em = now()
          where (t.nome_exibicao, t.unidade_id, t.coordenador_chave_dp, t.ativo, t.sistema_origem)
                is distinct from (excluded.nome_exibicao, excluded.unidade_id, excluded.coordenador_chave_dp, excluded.ativo, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'cargos' then
          insert into nucleo.cargo as t (chave_origem, nome_exibicao, setor_id, ativo, sistema_origem, atualizado_na_origem_em)
          values (r ->> 'chave', r ->> 'nome', nucleo.id_da_chave('setor', r ->> 'setor'), coalesce((r ->> 'ativo')::boolean, true), p_fonte, p_gerado_em)
          on conflict (chave_origem) do update set nome_exibicao = excluded.nome_exibicao, setor_id = excluded.setor_id, ativo = excluded.ativo,
            sistema_origem = excluded.sistema_origem, atualizado_na_origem_em = excluded.atualizado_na_origem_em, recebido_em = now()
          where (t.nome_exibicao, t.setor_id, t.ativo, t.sistema_origem) is distinct from (excluded.nome_exibicao, excluded.setor_id, excluded.ativo, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'pessoas' then
          insert into nucleo.pessoa_ref as t (chave_dp, nome_exibicao, setor_id, cargo_id, unidade_id, situacao, sistema_origem, atualizado_na_origem_em)
          values (r ->> 'chave', r ->> 'nome', nucleo.id_da_chave('setor', r ->> 'setor'), nucleo.id_da_chave('cargo', r ->> 'cargo'),
                  nucleo.id_da_chave('unidade', r ->> 'unidade'), coalesce(r ->> 'situacao', 'ativo'), p_fonte, p_gerado_em)
          on conflict (chave_dp) do update set nome_exibicao = excluded.nome_exibicao, setor_id = excluded.setor_id, cargo_id = excluded.cargo_id,
            unidade_id = excluded.unidade_id, situacao = excluded.situacao, sistema_origem = excluded.sistema_origem,
            atualizado_na_origem_em = excluded.atualizado_na_origem_em, recebido_em = now()
          where (t.nome_exibicao, t.setor_id, t.cargo_id, t.unidade_id, t.situacao, t.sistema_origem)
                is distinct from (excluded.nome_exibicao, excluded.setor_id, excluded.cargo_id, excluded.unidade_id, excluded.situacao, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'postos' then
          insert into nucleo.posto_ref as t (chave_origem, nome_exibicao, setor_id, unidade_id, tipo, critico, titular_pessoa_id, vigente_de, vigente_ate, sistema_origem, atualizado_na_origem_em)
          values (r ->> 'chave', r ->> 'nome', nucleo.id_da_chave('setor', r ->> 'setor'), nucleo.id_da_chave('unidade', r ->> 'unidade'), r ->> 'tipo',
                  coalesce((r ->> 'critico')::boolean, false), nucleo.id_da_chave('pessoa', r ->> 'titular'), (r ->> 'vigente_de')::date, (r ->> 'vigente_ate')::date, p_fonte, p_gerado_em)
          on conflict (chave_origem) do update set nome_exibicao = excluded.nome_exibicao, setor_id = excluded.setor_id, unidade_id = excluded.unidade_id, tipo = excluded.tipo,
            critico = excluded.critico, titular_pessoa_id = excluded.titular_pessoa_id, vigente_de = excluded.vigente_de, vigente_ate = excluded.vigente_ate,
            sistema_origem = excluded.sistema_origem, atualizado_na_origem_em = excluded.atualizado_na_origem_em, recebido_em = now()
          where (t.nome_exibicao, t.setor_id, t.unidade_id, t.tipo, t.critico, t.titular_pessoa_id, t.vigente_de, t.vigente_ate, t.sistema_origem)
                is distinct from (excluded.nome_exibicao, excluded.setor_id, excluded.unidade_id, excluded.tipo, excluded.critico, excluded.titular_pessoa_id, excluded.vigente_de,
                                  excluded.vigente_ate, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'coberturas' then
          select c.id into v_id from nucleo.cobertura_ref c
          where c.posto_id = nucleo.id_da_chave('posto', r ->> 'posto') and c.pessoa_que_cobre_id = nucleo.id_da_chave('pessoa', r ->> 'cobre')
            and c.pessoa_coberta_id is not distinct from nucleo.id_da_chave('pessoa', r ->> 'coberta') and c.vigente_de = (r ->> 'vigente_de')::date;
          if v_id is null then
            insert into nucleo.cobertura_ref (posto_id, pessoa_coberta_id, pessoa_que_cobre_id, ordem, vigente_de, vigente_ate, sistema_origem)
            values (nucleo.id_da_chave('posto', r ->> 'posto'), nucleo.id_da_chave('pessoa', r ->> 'coberta'), nucleo.id_da_chave('pessoa', r ->> 'cobre'),
                    coalesce((r ->> 'ordem')::smallint, 1), (r ->> 'vigente_de')::date, (r ->> 'vigente_ate')::date, p_fonte);
          else
            update nucleo.cobertura_ref c set ordem = coalesce((r ->> 'ordem')::smallint, 1), vigente_ate = (r ->> 'vigente_ate')::date, recebido_em = now()
            where c.id = v_id and (c.ordem, c.vigente_ate) is distinct from (coalesce((r ->> 'ordem')::smallint, 1), (r ->> 'vigente_ate')::date);
          end if;
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'escalas' then
          insert into nucleo.escala_ref as t (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, intervalo_inicio, intervalo_fim, vigente_de, vigente_ate, sistema_origem, atualizado_na_origem_em)
          values (r ->> 'chave', r ->> 'alvo_tipo', nucleo.id_da_chave(r ->> 'alvo_tipo', r ->> 'alvo'),
                  (select array_agg(d::smallint order by d::smallint) from jsonb_array_elements_text(r -> 'dias_semana') d), (r ->> 'hora_inicio')::time, (r ->> 'hora_fim')::time,
                  (r ->> 'intervalo_inicio')::time, (r ->> 'intervalo_fim')::time, (r ->> 'vigente_de')::date, (r ->> 'vigente_ate')::date, p_fonte, p_gerado_em)
          on conflict (chave_origem) do update set alvo_tipo = excluded.alvo_tipo, alvo_id = excluded.alvo_id, dias_semana = excluded.dias_semana, hora_inicio = excluded.hora_inicio,
            hora_fim = excluded.hora_fim, intervalo_inicio = excluded.intervalo_inicio, intervalo_fim = excluded.intervalo_fim, vigente_de = excluded.vigente_de,
            vigente_ate = excluded.vigente_ate, sistema_origem = excluded.sistema_origem, atualizado_na_origem_em = excluded.atualizado_na_origem_em, recebido_em = now()
          where (t.alvo_tipo, t.alvo_id, t.dias_semana, t.hora_inicio, t.hora_fim, t.intervalo_inicio, t.intervalo_fim, t.vigente_de, t.vigente_ate, t.sistema_origem)
                is distinct from (excluded.alvo_tipo, excluded.alvo_id, excluded.dias_semana, excluded.hora_inicio, excluded.hora_fim, excluded.intervalo_inicio, excluded.intervalo_fim,
                                  excluded.vigente_de, excluded.vigente_ate, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'feriados' then
          insert into nucleo.feriado_ref as t (data, nome, ambito, unidade_id, removido_em, sistema_origem)
          values ((r ->> 'data')::date, r ->> 'nome', r ->> 'ambito', nucleo.id_da_chave('unidade', r ->> 'unidade'), case when (r ->> 'removido')::boolean then p_gerado_em end, p_fonte)
          on conflict on constraint feriado_ref_data_unidade_unica do update set nome = excluded.nome, ambito = excluded.ambito, removido_em = excluded.removido_em,
            sistema_origem = excluded.sistema_origem, recebido_em = now()
          where (t.nome, t.ambito, t.removido_em is null, t.sistema_origem) is distinct from (excluded.nome, excluded.ambito, excluded.removido_em is null, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;

        elsif v.bloco = 'termos' then
          insert into nucleo.termo_ciencia_ref as t (pessoa_id, versao, assinado_em, sistema_origem)
          values (nucleo.id_da_chave('pessoa', r ->> 'pessoa'), r ->> 'versao', (r ->> 'assinado_em')::date, p_fonte)
          on conflict (pessoa_id, versao) do update set assinado_em = excluded.assinado_em, sistema_origem = excluded.sistema_origem, recebido_em = now()
          where (t.assinado_em, t.sistema_origem) is distinct from (excluded.assinado_em, excluded.sistema_origem);
          get diagnostics v_mudou = row_count;
        end if;
        v_n := v_n + v_mudou;
      exception
        when check_violation or not_null_violation or data_exception then
          v_motivo := 'esquema_invalido';
      end;
    end if;
    if v_motivo is not null and v.volta = 0 then
      v_recusados := v_recusados || (v.bloco || ':' || v.indice);
    end if;
    if v_motivo is not null and (v.volta = 0 or v_motivo = 'chave_nao_casa') then
      -- Só a chave e o nome do campo ficam registrados; nunca o nome da pessoa.
      insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo, campo)
      values (p_fonte, p_execucao_id, v.indice, case when jsonb_typeof(r) = 'object' and jsonb_typeof(r -> 'chave') = 'string' then left(r ->> 'chave', 60) end, v_motivo, v_campo);
    end if;
  end loop;
  return v_n;
end;
$$;
comment on function nucleo.guardar_cadastros(text, bigint, jsonb, timestamptz) is
  'Única porta de escrita dos cadastros de referência: grava o que o DP e o Finance mandam na própria porta. Devolve quantas linhas mudaram.';
revoke execute on function nucleo.guardar_cadastros(text, bigint, jsonb, timestamptz) from public;

-- As duas funções abaixo são as que estavam em vigor, só com o bloco `cadastros` a mais.
create or replace function ingestao.validar_carga(carga jsonb, versao text)
returns table (indice integer, codigo text, aceito boolean, motivo text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tolerancia numeric;
  v_gerado timestamptz;
  v_item jsonb;
  v_n integer := 0;
  v_cod text;
  v_motivo text;
  v_unidade text;
  v_conhecido boolean;
  v_chave text;
  v_inicio date;
  v_fim date;
begin
  perform ingestao.exigir_rotina();

  if versao is null or versao !~ '^1(\.[0-9]+)?$' or carga is null or jsonb_typeof(carga) <> 'object' then
    return query select 0, null::text, false, 'esquema_invalido'::text;
    return;
  end if;
  if exists (select 1 from jsonb_object_keys(carga) k
             where k not in ('contrato_versao', 'fonte', 'gerado_em', 'sinal_de_vida', 'data_de_estreia', 'itens', 'dimensoes', 'previsoes', 'acertos', 'cadastros')) then
    return query select 0, null::text, false, 'dado_proibido'::text;
    return;
  end if;
  v_gerado := ingestao.instante(carga ->> 'gerado_em');
  if jsonb_typeof(carga -> 'contrato_versao') is distinct from 'string'
     or (carga ->> 'contrato_versao') !~ '^1(\.[0-9]+)?$'
     or jsonb_typeof(carga -> 'fonte') is distinct from 'string'
     or (carga ->> 'fonte') !~ '^[a-z0-9]+$'
     or jsonb_typeof(carga -> 'gerado_em') is distinct from 'string' or v_gerado is null
     or jsonb_typeof(carga -> 'sinal_de_vida') is distinct from 'string'
     or ingestao.instante(carga ->> 'sinal_de_vida') is null
     or jsonb_typeof(carga -> 'itens') is distinct from 'array'
     or (carga ? 'dimensoes' and jsonb_typeof(carga -> 'dimensoes') <> 'array')
     or (carga ? 'previsoes' and jsonb_typeof(carga -> 'previsoes') <> 'array')
     or (carga ? 'acertos' and jsonb_typeof(carga -> 'acertos') <> 'array')
     or (carga ? 'cadastros' and jsonb_typeof(carga -> 'cadastros') <> 'object')
     or (carga ? 'data_de_estreia' and jsonb_typeof(carga -> 'data_de_estreia') <> 'null'
         and (jsonb_typeof(carga -> 'data_de_estreia') <> 'string'
              or (carga ->> 'data_de_estreia') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
              or ingestao.dia_do_periodo(carga ->> 'data_de_estreia') is null)) then
    return query select 0, null::text, false, 'esquema_invalido'::text;
    return;
  end if;

  v_tolerancia := config.valor_numerico('ingestao.relogio_futuro_tolerancia_s');
  if v_tolerancia is null then
    raise exception 'parâmetro ingestao.relogio_futuro_tolerancia_s ausente em config.parametro';
  end if;
  if v_gerado > clock_timestamp() + make_interval(secs => v_tolerancia::double precision) then
    return query select 0, null::text, false, 'relogio_no_futuro'::text;
    return;
  end if;

  for v_item in select e.valor from jsonb_array_elements(carga -> 'itens') as e(valor) loop
    v_n := v_n + 1;
    v_motivo := null;
    v_cod := case when jsonb_typeof(v_item) = 'object' and jsonb_typeof(v_item -> 'codigo') = 'string'
                  then v_item ->> 'codigo' end;

    if jsonb_typeof(v_item) <> 'object' then
      v_motivo := 'esquema_invalido';
    elsif exists (select 1 from jsonb_object_keys(v_item) k
                  where k not in ('codigo', 'recorte', 'periodo', 'valor', 'unidade', 'n_amostra', 'referencia_abrir'))
       or (jsonb_typeof(v_item -> 'recorte') = 'object' and exists (
             select 1 from jsonb_object_keys(v_item -> 'recorte') k
             where k not in ('empresa', 'unidade', 'setor', 'pessoa', 'cliente', 'ramo', 'produto', 'fornecedor', 'pedido', 'canal', 'tecnica', 'maquina', 'transportadora', 'rota', 'camera', 'sistema', 'etapa', 'turno', 'cargo')))
       or (jsonb_typeof(v_item -> 'periodo') = 'object' and exists (
             select 1 from jsonb_object_keys(v_item -> 'periodo') k where k not in ('tipo', 'inicio', 'fim'))) then
      v_motivo := 'dado_proibido';
    else
      v_inicio := ingestao.dia_do_periodo(v_item #>> '{periodo,inicio}');
      v_fim := ingestao.dia_do_periodo(v_item #>> '{periodo,fim}');
      if v_cod is null or v_cod !~ '^P[0-9]{2}\.(F[0-9]+\.I[0-9]{2}|E\.[0-9]{2})$'
         or jsonb_typeof(v_item -> 'recorte') is distinct from 'object'
         or exists (select 1 from jsonb_each(v_item -> 'recorte') r
                    where jsonb_typeof(r.value) not in ('null', 'string') or (r.value #>> '{}') = '' or char_length(r.value #>> '{}') > 120)
         or jsonb_typeof(v_item -> 'periodo') is distinct from 'object'
         or coalesce(v_item #>> '{periodo,tipo}', '') not in ('agora', 'dia', 'semana', 'mes', 'trimestre', 'ano')
         or jsonb_typeof(v_item #> '{periodo,inicio}') is distinct from 'string'
         or jsonb_typeof(v_item #> '{periodo,fim}') is distinct from 'string'
         or v_inicio is null or v_fim is null or v_fim < v_inicio
         or not (v_item ? 'valor') or jsonb_typeof(v_item -> 'valor') not in ('number', 'null')
         or jsonb_typeof(v_item -> 'unidade') is distinct from 'string' or btrim(v_item ->> 'unidade') = ''
         or (v_item ? 'n_amostra' and jsonb_typeof(v_item -> 'n_amostra') <> 'null'
             and (jsonb_typeof(v_item -> 'n_amostra') <> 'number' or (v_item ->> 'n_amostra') !~ '^[0-9]{1,9}$'))
         or (v_item ? 'referencia_abrir' and jsonb_typeof(v_item -> 'referencia_abrir') <> 'null'
             and (jsonb_typeof(v_item -> 'referencia_abrir') <> 'string'
                  or (v_item ->> 'referencia_abrir') !~ '^https://')) then
        v_motivo := 'esquema_invalido';
      else
        select true, i.unidade into v_conhecido, v_unidade
        from medida.indicador i where i.codigo = v_cod and i.ativo;
        if v_conhecido is not true then
          v_motivo := 'codigo_desconhecido';
        elsif v_unidade is not null and v_unidade <> (v_item ->> 'unidade') then
          v_motivo := 'unidade_divergente';
        end if;
        v_conhecido := null;
        v_unidade := null;
      end if;
    end if;

    return query select v_n, v_cod, v_motivo is null, v_motivo;
  end loop;
end;
$$;

create or replace function ingestao.processar_carga(p_execucao_id bigint) returns text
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
  v_cadastrou boolean := false;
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
      if not v_cadastrou then
        -- Antes dos números: quem entra no cadastro nesta leitura já casa com os itens dela.
        perform nucleo.guardar_cadastros(v_coleta.fonte, v_coleta.id, v_carga -> 'cadastros', v_gerado);
        v_cadastrou := true;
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

  if not v_cadastrou then
    perform nucleo.guardar_cadastros(v_coleta.fonte, v_coleta.id, v_carga -> 'cadastros', v_gerado);
  end if;
  perform ingestao.guardar_dimensoes(v_coleta.fonte, v_coleta.id, v_carga -> 'dimensoes', v_gerado);
  perform previsao.guardar_livro(v_coleta.fonte, v_coleta.id, v_carga -> 'previsoes', v_carga -> 'acertos', v_gerado);

  update ingestao.execucao_coleta e
  set resultado = 'ok', contrato_versao = v_carga ->> 'contrato_versao', gerado_em = v_gerado,
      sinal_de_vida = ingestao.instante(v_carga ->> 'sinal_de_vida'),
      itens_aceitos = v_aceitos, itens_rejeitados = v_rejeitados
  where e.id = v_coleta.id;
  return 'ok';
end;
$$;
