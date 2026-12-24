-- Desfaz 20270101000100_motor_chave_desconhecida.sql. Não perde dado (só as pendências abertas pelo motor).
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
      update ingestao.item_aceito a set aplicado_em = clock_timestamp(), recusa_motor = 'chave_nao_casa' where a.id = v_item.id;
      continue;
    end;
    if medida.gravar_valor(v_item.codigo, v_recorte, v_item.periodo ->> 'tipo',
         ingestao.dia_do_periodo(v_item.periodo ->> 'inicio'), ingestao.dia_do_periodo(v_item.periodo ->> 'fim'),
         v_item.valor, v_item.n_amostra, v_item.unidade, v_item.fonte, v_item.gerado_em, v_item.referencia_abrir) then
      v_gravados := v_gravados + 1;
    end if;
    update ingestao.item_aceito a set aplicado_em = clock_timestamp() where a.id = v_item.id;
  end loop;
  return v_gravados;
end;
$$;

delete from alerta.pendencia where causa like 'motor:chave:%';
drop function medida.chave_desconhecida(jsonb);
