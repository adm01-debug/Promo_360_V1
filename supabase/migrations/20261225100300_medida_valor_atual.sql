-- Etapa 087 · lote F4-1 · medida.valor_atual e medida.gravar_lote: o valor vigente de cada indicador,
-- por recorte e período, sempre com origem (fonte) e hora (gerado_em). Valor nulo é "sem dado", nunca zero.
-- Indicador que nenhuma fonte entregou não ganha linha aqui: a porta api.indicadores (etapa 106) devolve
-- "aguardando implantação" para ele a partir do catálogo, sem inventar registro.
-- Verificação: 20261225100300_medida_valor_atual.verify.sql · Reversão: supabase/rollback/20261225100300_medida_valor_atual.down.sql

-- Marca de dado sensível no catálogo (Q53): margem só aparece para quem pode ver margem.
alter table medida.indicador
  add column dado_sensivel text check (dado_sensivel in ('salario', 'advertencia', 'motivo_medico', 'margem'));
comment on column medida.indicador.dado_sensivel is 'Tipo de dado sensível do número (acesso.permissao_dado_sensivel). Nulo = número comum do painel.';
update medida.indicador set dado_sensivel = 'margem'
where painel = 3 or codigo in ('P01.E.03', 'P01.F5.I03', 'P04.E.05');

-- O motor registra aqui o item que ele não conseguiu aplicar (recorte fora do núcleo): sai da fila sem virar valor.
alter table ingestao.item_aceito
  add column recusa_motor text check (recusa_motor in ('chave_nao_casa'));
comment on column ingestao.item_aceito.recusa_motor is 'Preenchido pelo motor de medidas quando o item não pôde virar valor (ex.: setor fora do núcleo).';

create table medida.valor_atual (
  id bigint generated always as identity primary key,
  indicador text not null references medida.indicador (codigo),
  recorte_id bigint not null references medida.recorte (id),
  -- Cópias para a policy não precisar de junção: painel e dado sensível do indicador, nível do recorte.
  painel integer not null,
  nivel text not null check (nivel in ('empresa', 'departamento', 'pessoa')),
  dado_sensivel text,
  periodo_tipo text not null check (periodo_tipo in ('agora', 'dia', 'semana', 'mes')),
  periodo_inicio date not null,
  periodo_fim date not null,
  valor numeric,
  unidade text,
  n_amostra integer check (n_amostra >= 0),
  -- Fonte removida leva junto o que ela entregou (mesma regra de ingestao.item_aceito).
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  gerado_em timestamptz not null,
  atualizado_em timestamptz not null default clock_timestamp(),
  estado text not null check (estado in ('com_dado', 'sem_dado', 'aguardando_implantacao', 'historico_em_formacao')),
  referencia_abrir text check (referencia_abrir ~ '^https://'),
  -- 'fonte' = entregue pelo sistema dono; 'consolidado' = calculado pelo painel (todas as empresas, subida de nível).
  origem text not null default 'fonte' check (origem in ('fonte', 'consolidado')),
  constraint valor_coerente_com_estado check (
    (estado in ('sem_dado', 'aguardando_implantacao') and valor is null)
    or (estado in ('com_dado', 'historico_em_formacao') and valor is not null))
);
comment on table medida.valor_atual is 'Valor vigente de cada indicador por recorte e período. Não existe valor sem fonte, hora e estado; nulo = sem dado.';

-- Um "agora" por indicador e recorte; os demais, um por período.
create unique index valor_atual_agora on medida.valor_atual (indicador, recorte_id) where periodo_tipo = 'agora';
create unique index valor_atual_periodo on medida.valor_atual (indicador, recorte_id, periodo_tipo, periodo_inicio) where periodo_tipo <> 'agora';
create index valor_atual_painel on medida.valor_atual (painel, indicador);
create index valor_atual_atualizado on medida.valor_atual (atualizado_em);

alter table medida.valor_atual enable row level security;

grant select on table medida.valor_atual to authenticated;
grant select on table medida.valor_atual to service_role;

create policy duas_etapas on medida.valor_atual as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_por_painel on medida.valor_atual for select to authenticated
  using (acesso.pode_ver_painel(painel)
         and (nivel <> 'pessoa' or medida.pode_ver_pessoa())
         and (dado_sensivel is null or acesso.pode_ver_dado_sensivel(dado_sensivel)));

-- Estado de um valor. A etapa 089 troca esta função para considerar a amostra mínima.
create function medida.estado_do_valor(p_indicador text, p_valor numeric, p_n_amostra integer) returns text
language sql
stable
set search_path = ''
as $$
  select case when p_valor is null then 'sem_dado' else 'com_dado' end;
$$;
comment on function medida.estado_do_valor(text, numeric, integer) is 'Estado de um valor recebido: sem_dado (nulo), com_dado ou historico_em_formacao (amostra abaixo do mínimo).';
revoke execute on function medida.estado_do_valor(text, numeric, integer) from public;
grant execute on function medida.estado_do_valor(text, numeric, integer) to service_role;

-- Grava ou atualiza um valor. Leitura mais velha que a já gravada não entra; valor calculado pelo painel
-- nunca passa por cima do que a fonte entregou. Devolve verdadeiro quando gravou.
create function medida.gravar_valor(
  p_indicador text, p_recorte bigint, p_tipo text, p_inicio date, p_fim date, p_valor numeric,
  p_n_amostra integer, p_unidade text, p_fonte text, p_gerado_em timestamptz,
  p_referencia text default null, p_origem text default 'fonte'
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ind medida.indicador;
  v_nivel text;
  v_atual medida.valor_atual;
  v_estado text;
begin
  perform ingestao.exigir_rotina();
  if p_fonte is null or p_gerado_em is null then
    raise exception 'não existe valor sem fonte e sem hora' using errcode = '23502';
  end if;
  select i.* into strict v_ind from medida.indicador i where i.codigo = p_indicador;
  select r.nivel into strict v_nivel from medida.recorte r where r.id = p_recorte;
  v_estado := medida.estado_do_valor(p_indicador, p_valor, p_n_amostra);

  select v.* into v_atual from medida.valor_atual v
  where v.indicador = p_indicador and v.recorte_id = p_recorte and v.periodo_tipo = p_tipo
    and (p_tipo = 'agora' or v.periodo_inicio = p_inicio)
  for update;

  if not found then
    insert into medida.valor_atual (indicador, recorte_id, painel, nivel, dado_sensivel, periodo_tipo, periodo_inicio,
      periodo_fim, valor, unidade, n_amostra, fonte, gerado_em, estado, referencia_abrir, origem)
    values (p_indicador, p_recorte, v_ind.painel, v_nivel, v_ind.dado_sensivel, p_tipo, p_inicio, p_fim, p_valor,
      coalesce(p_unidade, v_ind.unidade), p_n_amostra, p_fonte, p_gerado_em, v_estado, p_referencia, p_origem);
    return true;
  end if;
  if v_atual.gerado_em > p_gerado_em or (v_atual.origem = 'fonte' and p_origem = 'consolidado') then
    return false;
  end if;
  update medida.valor_atual v set
    periodo_inicio = p_inicio, periodo_fim = p_fim, valor = p_valor, unidade = coalesce(p_unidade, v_ind.unidade),
    n_amostra = p_n_amostra, fonte = p_fonte, gerado_em = p_gerado_em, atualizado_em = clock_timestamp(),
    estado = v_estado, referencia_abrir = p_referencia, origem = p_origem,
    painel = v_ind.painel, dado_sensivel = v_ind.dado_sensivel
  where v.id = v_atual.id;
  return true;
end;
$$;
comment on function medida.gravar_valor(text, bigint, text, date, date, numeric, integer, text, text, timestamptz, text, text) is
  'Grava ou atualiza um valor vigente. Exige fonte e hora; não aceita leitura mais velha nem deixa consolidado cobrir valor da fonte.';
revoke execute on function medida.gravar_valor(text, bigint, text, date, date, numeric, integer, text, text, timestamptz, text, text) from public;
grant execute on function medida.gravar_valor(text, bigint, text, date, date, numeric, integer, text, text, timestamptz, text, text) to service_role;

-- Sem argumento: aplica os itens pendentes de ingestao.item_aceito (até p_limite) e marca aplicado_em.
-- Com p_itens (lista no formato do contrato, mais "fonte" e "gerado_em"): grava a lista dada.
-- Devolve quantos valores gravou.
create function medida.gravar_lote(p_itens jsonb default null, p_limite integer default 5000) returns integer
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
        v_el #>> '{recorte,cliente}', v_el #>> '{recorte,ramo}', v_el #>> '{recorte,produto}');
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
        v_item.recorte ->> 'cliente', v_item.recorte ->> 'ramo', v_item.recorte ->> 'produto');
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
comment on function medida.gravar_lote(jsonb, integer) is
  'Aplica os itens pendentes da ingestão (ou a lista dada) em medida.valor_atual. Valor nulo vira sem_dado, nunca zero. Só a rotina chama.';
revoke execute on function medida.gravar_lote(jsonb, integer) from public;
grant execute on function medida.gravar_lote(jsonb, integer) to service_role;
