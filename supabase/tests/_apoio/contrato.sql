-- Apoio do harness (só no banco descartável): roda um caso de contrato (etapa 081).
-- Um caso é um arquivo de supabase/tests/contrato/casos/: uma ou mais cargas da porta indicadores-360
-- e, para cada uma, o resultado esperado de ingestao.processar_carga. Os marcadores de tempo
-- (@agora-30s, @hoje…) já chegam aqui trocados por 081_contrato.sh.
-- Devolve uma linha `ok - …` ou `not ok - …` por caso. Quem chama desfaz a transação.
set client_min_messages = warning;

create function teste.rodar_caso_contrato(p_caso jsonb) returns text
language plpgsql
set search_path = ''
as $$
declare
  v_carga jsonb;
  v_esperado jsonb;
  v_n integer := 0;
  v_pedido bigint;
  v_id bigint;
  v_obtido jsonb;
  v_diferencas text[] := '{}';
  v_fila bigint;
begin
  -- Códigos reais do catálogo (painel 7, Gravação), com valores sem sentido de negócio.
  insert into medida.indicador (codigo, painel, familia, nome, unidade) values
    ('P07.F1.I01', 7, 'F1', 'indicador do caso de contrato', 'ordens'),
    ('P07.E.01', 7, 'E', 'entrada do caso de contrato', null)
  on conflict (codigo) do update set unidade = excluded.unidade;
  insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
  values ('simulador', 'Simulador: casos de contrato', 'teste', 'http://127.0.0.1:9/caso', true, clock_timestamp(), 'em_implantacao')
  on conflict (codigo) do nothing;
  insert into ingestao.contrato (fonte, versao, esquema, vigente_desde)
  select 'simulador', '1', 'indicadores-360.v1', current_date
  where not exists (select 1 from ingestao.contrato c where c.fonte = 'simulador' and c.versao = '1');

  if jsonb_array_length(p_caso -> 'cargas') <> jsonb_array_length(p_caso -> 'esperado') then
    return format('not ok - caso %s: %s carga(s) para %s esperado(s)', p_caso ->> 'nome',
                  jsonb_array_length(p_caso -> 'cargas'), jsonb_array_length(p_caso -> 'esperado'));
  end if;

  for v_carga, v_esperado in
    select c.valor, e.valor
    from jsonb_array_elements(p_caso -> 'cargas') with ordinality c (valor, n)
    join jsonb_array_elements(p_caso -> 'esperado') with ordinality e (valor, n) using (n)
    order by n
  loop
    v_n := v_n + 1;
    v_pedido := nextval('net.http_request_queue_id_seq');
    insert into net._http_response (id, status_code, timed_out, content)
    values (v_pedido, 200, false, case when jsonb_typeof(v_carga) = 'string' then v_carga #>> '{}' else v_carga::text end);
    insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http)
    values ('simulador', v_pedido, clock_timestamp(), 200) returning id into v_id;
    perform ingestao.processar_carga(v_id);

    select jsonb_build_object(
             'resultado', e.resultado, 'aceitos', e.itens_aceitos, 'rejeitados', e.itens_rejeitados,
             'motivos', coalesce((select jsonb_agg(r.motivo order by r.indice nulls first, r.id)
                                  from ingestao.rejeitado r where r.execucao_id = e.id), '[]'::jsonb))
      into v_obtido
    from ingestao.execucao_coleta e where e.id = v_id;

    if v_obtido is distinct from (v_esperado - 'fila') then
      v_diferencas := v_diferencas || format('carga %s: esperado %s · obtido %s', v_n, v_esperado - 'fila', v_obtido);
    end if;
    if v_esperado ? 'fila' then
      select count(*) into v_fila from ingestao.item_aceito i where i.fonte = 'simulador';
      if v_fila <> (v_esperado ->> 'fila')::bigint then
        v_diferencas := v_diferencas || format('carga %s: esperado %s item(ns) na fila · obtido %s', v_n, v_esperado ->> 'fila', v_fila);
      end if;
    end if;
  end loop;

  if cardinality(v_diferencas) = 0 then
    return format('ok - caso %s (%s carga(s))', p_caso ->> 'nome', v_n);
  end if;
  return format('not ok - caso %s: %s', p_caso ->> 'nome', array_to_string(v_diferencas, ' | '));
end;
$$;
