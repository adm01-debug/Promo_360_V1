-- Etapa 087 · lote F4-1 · item com setor (ou outra chave) fora do núcleo deixa de sumir calado: fica registrado, avisa na atenção e volta quando o cadastro chegar.
-- Verificação: 20270101000100_motor_chave_desconhecida.verify.sql · Reversão: supabase/rollback/20270101000100_motor_chave_desconhecida.down.sql

create function medida.chave_desconhecida(p_recorte jsonb) returns text
language sql
stable
set search_path = ''
as $$
  -- As mesmas conferências de medida.obter_recorte, na mesma ordem; nulo = todas as chaves existem.
  select case
    when coalesce(nullif(btrim(p_recorte ->> 'empresa'), ''), 'todas') <> 'todas'
         and not exists (select 1 from nucleo.empresa_emissora e where e.chave_origem = btrim(p_recorte ->> 'empresa')) then 'empresa'
    when p_recorte ->> 'unidade' is not null and not exists (select 1 from nucleo.unidade u where u.chave_origem = p_recorte ->> 'unidade') then 'unidade'
    when p_recorte ->> 'setor' is not null and not exists (select 1 from nucleo.setor s where s.chave_origem = p_recorte ->> 'setor') then 'setor'
    when p_recorte ->> 'pessoa' is not null and not exists (select 1 from nucleo.pessoa_ref p where p.chave_dp = p_recorte ->> 'pessoa') then 'pessoa'
    when medida.extras_de(p_recorte) ? 'cargo' and not exists (select 1 from nucleo.cargo c where c.chave_origem = p_recorte ->> 'cargo') then 'cargo'
  end;
$$;
comment on function medida.chave_desconhecida(jsonb) is 'Primeira chave do recorte que não existe no núcleo (empresa, unidade, setor, pessoa ou cargo); nulo se todas existem.';
revoke execute on function medida.chave_desconhecida(jsonb) from public;
grant execute on function medida.chave_desconhecida(jsonb) to service_role;

create or replace function medida.gravar_lote(p_itens jsonb default null, p_limite integer default 5000) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item record;
  v_el jsonb;
  v_recorte bigint;
  v_gravados integer := 0;
  v_campo text;
begin
  perform ingestao.exigir_rotina();

  if p_itens is not null then
    if jsonb_typeof(p_itens) <> 'array' then
      raise exception 'p_itens tem de ser uma lista' using errcode = '22023';
    end if;
    for v_el in select e from jsonb_array_elements(p_itens) e loop
      v_recorte := medida.obter_recorte(v_el #>> '{recorte,empresa}', v_el #>> '{recorte,setor}', v_el #>> '{recorte,pessoa}',
        v_el #>> '{recorte,cliente}', v_el #>> '{recorte,ramo}', v_el #>> '{recorte,produto}',
        v_el #>> '{recorte,unidade}', medida.extras_de(v_el -> 'recorte'));
      if medida.gravar_valor(v_el ->> 'codigo', v_recorte, v_el #>> '{periodo,tipo}',
           ingestao.dia_do_periodo(v_el #>> '{periodo,inicio}'), ingestao.dia_do_periodo(v_el #>> '{periodo,fim}'),
           (v_el ->> 'valor')::numeric, (v_el ->> 'n_amostra')::integer, v_el ->> 'unidade', v_el ->> 'fonte',
           (v_el ->> 'gerado_em')::timestamptz, v_el ->> 'referencia_abrir') then
        v_gravados := v_gravados + 1;
      end if;
    end loop;
    return v_gravados;
  end if;

  -- Item recusado cuja chave passou a existir no cadastro (ex.: setores carregados do DP) volta à fila.
  update ingestao.item_aceito a set aplicado_em = null, recusa_motor = null
  where a.recusa_motor = 'chave_nao_casa' and medida.chave_desconhecida(a.recorte) is null;

  for v_item in
    select a.* from ingestao.item_aceito a
    where a.aplicado_em is null order by a.id limit greatest(p_limite, 0)
    for update skip locked
  loop
    begin
      v_recorte := medida.obter_recorte(v_item.recorte ->> 'empresa', v_item.recorte ->> 'setor', v_item.recorte ->> 'pessoa',
        v_item.recorte ->> 'cliente', v_item.recorte ->> 'ramo', v_item.recorte ->> 'produto',
        v_item.recorte ->> 'unidade', medida.extras_de(v_item.recorte));
    exception when foreign_key_violation then
      -- Nada some calado: o item fica guardado, a recusa aparece em Sistemas (e faz a fonte ser relida) e a
      -- lista de atenção avisa. O valor do setor nunca é somado nem gravado no total.
      get stacked diagnostics v_campo = column_name;
      update ingestao.item_aceito a set aplicado_em = clock_timestamp(), recusa_motor = 'chave_nao_casa' where a.id = v_item.id;
      if v_item.execucao_id is not null then
        insert into ingestao.rejeitado (fonte, execucao_id, codigo, motivo, campo)
        select v_item.fonte, v_item.execucao_id, v_item.codigo, 'chave_nao_casa', nullif(v_campo, '')
        where not exists (select 1 from ingestao.rejeitado r where r.fonte = v_item.fonte and r.codigo = v_item.codigo
          and r.motivo = 'chave_nao_casa' and r.campo is not distinct from nullif(v_campo, '')
          and r.recebido_em > clock_timestamp() - interval '1 hour');
      end if;
      continue;
    end;
    if medida.gravar_valor(v_item.codigo, v_recorte, v_item.periodo ->> 'tipo',
         ingestao.dia_do_periodo(v_item.periodo ->> 'inicio'), ingestao.dia_do_periodo(v_item.periodo ->> 'fim'),
         v_item.valor, v_item.n_amostra, v_item.unidade, v_item.fonte, v_item.gerado_em, v_item.referencia_abrir) then
      v_gravados := v_gravados + 1;
    end if;
    update ingestao.item_aceito a set aplicado_em = clock_timestamp() where a.id = v_item.id;
  end loop;

  -- Pendências do motor: abrem e fecham conforme o que continua recusado ou em disputa.
  insert into alerta.pendencia as p (causa, titulo, painel, gravidade, desde)
  select 'motor:chave:' || x.campo,
         case x.campo when 'setor' then 'Número recebido com setor que o painel não conhece: o cadastro de setores vem do DP e ainda não tem essa chave'
              else format('Número recebido com %s que o cadastro do painel não tem', x.campo) end,
         13, 'resumo', clock_timestamp()
  from (select distinct medida.chave_desconhecida(a.recorte) as campo from ingestao.item_aceito a
        where a.recusa_motor = 'chave_nao_casa') x
  where x.campo is not null
  on conflict (causa) do update set resolvida_em = null,
    desde = case when p.resolvida_em is not null then excluded.desde else p.desde end;
  update alerta.pendencia p set resolvida_em = clock_timestamp()
  where p.causa like 'motor:chave:%' and p.resolvida_em is null
    and not exists (select 1 from ingestao.item_aceito a
                    where a.recusa_motor = 'chave_nao_casa' and 'motor:chave:' || medida.chave_desconhecida(a.recorte) = p.causa);
  update alerta.pendencia p set resolvida_em = clock_timestamp()
  where p.causa like 'motor:duas_fontes:%' and p.resolvida_em is null
    and not exists (select 1 from medida.valor_preterido v
                    where 'motor:duas_fontes:' || v.indicador = p.causa and v.registrado_em > clock_timestamp() - interval '24 hours');
  return v_gravados;
end;
$$;
