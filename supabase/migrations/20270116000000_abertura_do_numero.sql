-- Etapa 143 · lote F6-1 · ao abrir um número: a série dele no tempo e a lista por cliente, ramo, produto, setor… do maior ao menor.
-- Só lê o que o motor já guarda (medida.serie_diaria e medida.valor_atual). Nada é somado nem estimado aqui.
-- Lista por pessoa é comparação entre pessoas (Q41): segue as mesmas travas de api.comparar_pessoas.
-- Verificação: 20270116000000_abertura_do_numero.verify.sql · Reversão: supabase/rollback/20270116000000_abertura_do_numero.down.sql

create function medida.conferir_abertura(p_painel integer, p_codigo text) returns medida.indicador
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_i medida.indicador;
begin
  if not acesso.exige_aal2() then
    raise exception 'pede as duas etapas' using errcode = '42501';
  end if;
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  select i.* into v_i from medida.indicador i where i.codigo = p_codigo and i.painel = p_painel and i.ativo;
  if not found then
    raise exception 'número desconhecido neste painel' using errcode = '22023';
  end if;
  if not medida.pode_ver_sigilo(v_i.sigilo) then
    raise exception 'sem acesso a este número' using errcode = '42501';
  end if;
  return v_i;
end;
$$;
revoke execute on function medida.conferir_abertura(integer, text) from public;

create function api.serie(p_painel integer, p_codigo text, p_recorte jsonb default '{}'::jsonb, p_dias integer default 90)
returns table (dia date, valor numeric, n_amostra integer, unidade text, periodo_tipo text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_i medida.indicador := medida.conferir_abertura(p_painel, p_codigo);
  v_recorte bigint := medida.achar_recorte(p_recorte);
  v_pessoa uuid;
  v_tipo text;
begin
  if p_dias is null or p_dias not between 7 and 400 then
    raise exception 'de 7 a 400 dias' using errcode = '22023';
  end if;
  if nullif(p_recorte ->> 'pessoa', '') is not null then
    if not medida.pode_ver_pessoa() or (v_recorte is not null and not medida.pessoa_liberada(p_codigo, v_recorte)) then
      raise exception 'sem acesso ao detalhe por pessoa' using errcode = '42501';
    end if;
    select p.id into v_pessoa from nucleo.pessoa_ref p where p.chave_dp = p_recorte ->> 'pessoa';
  end if;
  if v_pessoa is not null or v_i.sigilo <> '{}' then
    perform acesso.registrar_leitura_sensivel(p_painel, v_pessoa);
  end if;
  -- Uma fonte pode mandar o mesmo número por dia e por mês: a série é de um tipo só, o mais fino que houver.
  select s.periodo_tipo into v_tipo from medida.serie_diaria s
  where s.indicador = p_codigo and s.recorte_id = v_recorte
  order by array_position(array['agora', 'dia', 'semana', 'mes'], s.periodo_tipo) limit 1;
  return query
    select s.dia, s.valor, s.n_amostra, v_i.unidade, s.periodo_tipo from medida.serie_diaria s
    where s.indicador = p_codigo and s.recorte_id = v_recorte and s.periodo_tipo = v_tipo and medida.pode_ver_sigilo(s.sigilo)
      and s.dia > (now() at time zone 'America/Sao_Paulo')::date - p_dias
    order by s.dia;
end;
$$;
comment on function api.serie(integer, text, jsonb, integer) is
  'Um ponto por dia do número no recorte pedido, como o motor guardou. Dia sem dado não tem linha; nada é interpolado.';

-- A pessoa pode aparecer numa lista com nomes? Só para o dono, com a chave da comparação ligada, fora dos números que nunca se comparam.
create function medida.lista_de_pessoas_liberada(p_i medida.indicador) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select acesso.eh_master() and config.chave_ligada('comparacao_entre_pessoas') and not p_i.fora_da_comparacao and p_i.painel not in (11, 12);
$$;
revoke execute on function medida.lista_de_pessoas_liberada(medida.indicador) from public;

create function medida.chave_na_dimensao(r medida.recorte, p_dimensao text) returns text
language sql
immutable
set search_path = ''
as $$
  select case p_dimensao
    when 'empresa' then nullif(r.empresa, 'todas') when 'unidade' then r.unidade when 'pessoa' then r.pessoa
    when 'departamento' then case when r.pessoa is null then r.setor end
    when 'cliente' then r.cliente when 'ramo' then r.ramo when 'produto' then r.produto else r.extras ->> p_dimensao end;
$$;
revoke execute on function medida.chave_na_dimensao(medida.recorte, text) from public;

create function api.dimensoes_do_numero(p_painel integer, p_codigo text)
returns table (dimensao text, nome text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_i medida.indicador := medida.conferir_abertura(p_painel, p_codigo);
begin
  return query
    select d.codigo, d.nome from medida.dimensao d
    join medida.dimensao_painel dp on dp.dimensao = d.codigo and dp.painel = p_painel
    where (d.codigo <> 'pessoa' or medida.lista_de_pessoas_liberada(v_i))
      and exists (select 1 from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
                  where v.indicador = p_codigo and v.valor is not null and medida.chave_na_dimensao(r, d.codigo) is not null)
    order by array_position(array['empresa', 'departamento', 'pessoa', 'cliente', 'ramo', 'produto'], d.codigo) nulls last, d.nome;
end;
$$;
comment on function api.dimensoes_do_numero(integer, text) is 'Por quais cortes este número já tem valor (cliente, ramo, setor…). Pessoa só para o dono, com a chave da comparação ligada.';

create function api.abertura(p_painel integer, p_codigo text, p_dimensao text, p_recorte jsonb default '{}'::jsonb, p_periodo jsonb default null, p_limite integer default 50)
returns table (chave text, rotulo text, valor numeric, unidade text, n_amostra integer, sentido text, fonte text, gerado_em timestamptz, referencia_abrir text, total integer)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_i medida.indicador := medida.conferir_abertura(p_painel, p_codigo);
  v_periodo text := coalesce(p_periodo ->> 'periodo', medida.periodo_padrao());
  v_lim record;
  v jsonb;
  v_extras jsonb;
begin
  if not exists (select 1 from medida.dimensao_painel dp where dp.painel = p_painel and dp.dimensao = p_dimensao) then
    raise exception 'corte que não vale neste painel' using errcode = '22023';
  end if;
  if p_limite is null or p_limite not between 1 and 200 then
    raise exception 'de 1 a 200 linhas' using errcode = '22023';
  end if;
  if p_dimensao = 'pessoa' and not medida.lista_de_pessoas_liberada(v_i) then
    raise exception 'lista por pessoa desligada' using errcode = '42501';
  end if;
  select l.* into v_lim from medida.limites_do_periodo(v_periodo) l;
  if not found then
    raise exception 'período desconhecido: %', v_periodo using errcode = '22023';
  end if;
  -- Confere o formato do recorte (chave desconhecida é erro) e tira dele o próprio corte pedido.
  perform medida.achar_recorte(p_recorte);
  select coalesce(jsonb_object_agg(case e.key when 'departamento' then 'setor' else e.key end, e.value), '{}') into v
  from jsonb_each(coalesce(p_recorte, '{}')) e where e.value #>> '{}' <> '';
  v := v - (case p_dimensao when 'departamento' then 'setor' else p_dimensao end);
  if v ? 'pessoa' then
    raise exception 'com uma pessoa escolhida não há lista' using errcode = '22023';
  end if;
  v_extras := medida.extras_de(v);
  -- Recorte de pessoa não leva cargo nem setor: os dois só conferem o cadastro dela.
  if p_dimensao = 'pessoa' then
    v_extras := v_extras - 'cargo';
  end if;
  if v_i.sigilo <> '{}' then
    perform acesso.registrar_leitura_sensivel(p_painel, null);
  end if;

  for chave, rotulo, valor, unidade, n_amostra, sentido, fonte, gerado_em, referencia_abrir, total in
  with lido as (
    select distinct on (medida.chave_na_dimensao(r, p_dimensao)) medida.chave_na_dimensao(r, p_dimensao) as k, a.*
    from medida.valor_atual a
    join medida.recorte r on r.id = a.recorte_id
    where a.indicador = p_codigo and a.valor is not null and medida.pode_ver_sigilo(a.sigilo) and medida.chave_na_dimensao(r, p_dimensao) is not null
      -- Todo o resto do recorte é exatamente o filtro da tela: nunca mistura detalhe com total.
      and (p_dimensao = 'empresa' or r.empresa = coalesce(v ->> 'empresa', 'todas'))
      and (p_dimensao = 'unidade' or r.unidade is not distinct from (v ->> 'unidade'))
      and (p_dimensao = 'departamento' or (p_dimensao = 'pessoa' and not v ? 'setor') or (p_dimensao <> 'pessoa' and r.setor is not distinct from (v ->> 'setor'))
           or (p_dimensao = 'pessoa' and exists (select 1 from nucleo.pessoa_ref p join nucleo.setor s on s.id = p.setor_id where p.chave_dp = r.pessoa and s.chave_origem = v ->> 'setor')))
      and (p_dimensao = 'pessoa' or r.pessoa is null)
      and (p_dimensao = 'cliente' or r.cliente is not distinct from (v ->> 'cliente'))
      and (p_dimensao = 'ramo' or r.ramo is not distinct from (v ->> 'ramo'))
      and (p_dimensao = 'produto' or r.produto is not distinct from (v ->> 'produto'))
      and (r.extras - p_dimensao) = v_extras
      -- O mesmo período do cartão; leitura instantânea vale para qualquer um, menos o mês encerrado.
      and ((a.periodo_tipo = v_lim.tipo and a.periodo_inicio = v_lim.inicio) or (a.periodo_tipo = 'agora' and v_periodo <> 'mes_anterior'))
      and (p_dimensao <> 'pessoa' or (medida.pessoa_liberada(p_codigo, r.id)
           and exists (select 1 from nucleo.pessoa_ref p left join nucleo.cargo c on c.id = p.cargo_id
                       where p.chave_dp = r.pessoa and (not v ? 'cargo' or c.chave_origem = v ->> 'cargo') and acesso.termo_assinado('comparacao_entre_pessoas', p.id))))
    order by medida.chave_na_dimensao(r, p_dimensao), (a.periodo_tipo = v_lim.tipo) desc, a.gerado_em desc
  )
  select l.k,
         coalesce(case p_dimensao
           when 'empresa' then (select e.nome_exibicao from nucleo.empresa_emissora e where e.chave_origem = l.k)
           when 'unidade' then (select u.nome_exibicao from nucleo.unidade u where u.chave_origem = l.k)
           when 'departamento' then (select s.nome_exibicao from nucleo.setor s where s.chave_origem = l.k)
           when 'cargo' then (select c.nome_exibicao from nucleo.cargo c where c.chave_origem = l.k)
           when 'pessoa' then (select p.nome_exibicao from nucleo.pessoa_ref p where p.chave_dp = l.k)
           else (select o.rotulo from medida.opcao_dimensao o where o.dimensao = p_dimensao and o.chave = l.k) end, l.k),
         l.valor, coalesce(l.unidade, v_i.unidade), l.n_amostra, v_i.sentido, l.fonte, l.gerado_em, l.referencia_abrir, (count(*) over ())::integer
  from lido l
  order by l.valor desc, 2
  limit p_limite
  loop
    -- Cada pessoa que apareceu na lista fica no registro de acesso, como na comparação.
    if p_dimensao = 'pessoa' then
      perform acesso.registrar_leitura_sensivel(p_painel, (select p.id from nucleo.pessoa_ref p where p.chave_dp = chave));
    end if;
    return next;
  end loop;
end;
$$;
comment on function api.abertura(integer, text, text, jsonb, jsonb, integer) is
  'O número aberto por um corte (cliente, ramo, produto, setor, empresa…), do maior ao menor, no recorte e período da tela. Por pessoa só para o dono, com a chave ligada e o termo assinado.';

revoke execute on function api.serie(integer, text, jsonb, integer), api.dimensoes_do_numero(integer, text), api.abertura(integer, text, text, jsonb, jsonb, integer) from public;
grant execute on function api.serie(integer, text, jsonb, integer), api.dimensoes_do_numero(integer, text), api.abertura(integer, text, text, jsonb, jsonb, integer) to authenticated;
