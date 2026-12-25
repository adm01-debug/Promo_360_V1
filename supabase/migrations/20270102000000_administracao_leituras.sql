-- Etapa 227 · lote F9-2 · as leituras das telas da administração (etapas 227 a 234) e três acertos na escrita.
-- As RPCs api.admin_* (etapa 055) já gravam; faltava a tela conseguir LER o que está valendo, com o valor
-- anterior e quem mudou. As leituras têm o prefixo api.administracao_* e a mesma prova de autorização na
-- primeira instrução. O desenvolvedor não lê meta nem regra de nível pessoa (Q73).
-- Acertos na escrita: parâmetro só aceita valor do mesmo tipo do atual (um texto numa tolerância pararia o
-- motor); meta de período encerrado não muda; meta de OKR ganha porta de gravação.
-- Verificação: 20270102000000_administracao_leituras.verify.sql · Reversão: supabase/rollback/20270102000000_administracao_leituras.down.sql

-- A última alteração feita num registro (a carga inicial, que é INSERT, não conta).
create function config.ultima_alteracao(p_tabela text, p_registro text)
returns table (anterior jsonb, quem text, quando timestamptz, motivo text)
language sql
stable
set search_path = ''
as $$
  select h.valor_anterior, coalesce(p.nome_exibicao, h.autor_perfil), h.quando, h.motivo
  from config.historico_alteracao h
  left join acesso.usuario u on u.id = h.autor_id
  left join nucleo.pessoa_ref p on p.id = u.pessoa_id
  where h.tabela = p_tabela and h.registro = p_registro and h.operacao = 'UPDATE'
  order by h.id desc limit 1;
$$;
comment on function config.ultima_alteracao(text, text) is 'Valor anterior, autor, hora e motivo da última alteração de um registro. Só para as funções da administração.';
revoke execute on function config.ultima_alteracao(text, text) from public;
create index historico_alteracao_registro_idx on config.historico_alteracao (tabela, registro, id desc);

-- Último dia de um período de meta (2027-T1, 2027-01 ou 2027).
create function config.fim_do_periodo(p_periodo text) returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when p_periodo ~ '^[0-9]{4}$' then make_date(p_periodo::integer, 12, 31)
    when p_periodo ~ '^[0-9]{4}-T[1-4]$' then
      (make_date(left(p_periodo, 4)::integer, right(p_periodo, 1)::integer * 3, 1) + interval '1 month - 1 day')::date
    when p_periodo ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then
      (make_date(left(p_periodo, 4)::integer, right(p_periodo, 2)::integer, 1) + interval '1 month - 1 day')::date
  end;
$$;
comment on function config.fim_do_periodo(text) is 'Último dia do trimestre, mês ou ano de uma meta. Formato desconhecido devolve nulo.';
revoke execute on function config.fim_do_periodo(text) from public;

-- ───────────────────────────── escrita: acertos ─────────────────────────────

create or replace function api.admin_definir_parametro(p_chave text, p_valor jsonb, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_p config.parametro;
  v_texto text := p_valor #>> '{}';
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  if p_valor is null or jsonb_typeof(p_valor) = 'null' then
    raise exception 'valor obrigatório' using errcode = '22004';
  end if;
  select p.* into v_p from config.parametro p where p.chave = p_chave;
  if not found then
    raise exception 'parâmetro % não existe', p_chave using errcode = 'P0002';
  end if;
  if jsonb_typeof(p_valor) <> (case when jsonb_typeof(v_p.valor) <> 'null' then jsonb_typeof(v_p.valor) when v_p.unidade = 'url' then 'string' else 'number' end) then
    raise exception 'o valor de % tem outro tipo', p_chave using errcode = '22023';
  end if;
  if jsonb_typeof(p_valor) = 'number' and v_texto::numeric < 0 then
    raise exception 'o valor de % não pode ser negativo', p_chave using errcode = '22023';
  end if;
  if (v_p.unidade = 'url' and v_texto !~ '^https://')
     or (p_chave = 'resumo.hora' and v_texto !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
     or (p_chave = 'resumo.fuso' and not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = v_texto))
     or (p_chave = 'periodo.padrao' and v_texto not in ('hoje', 'esta_semana', 'este_mes', 'mes_anterior', 'este_trimestre', 'este_ano')) then
    raise exception 'valor inválido para %', p_chave using errcode = '22023';
  end if;
  update config.parametro set valor = p_valor, estado = 'vigente' where chave = p_chave;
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
  if config.fim_do_periodo(p_periodo) < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'o período % já encerrou: a meta dele não muda', p_periodo using errcode = '22023';
  end if;
  -- p_valor nulo é válido: a meta volta a [SUA META].
  insert into config.meta (indicador_codigo, tipo, periodo, recorte, valor, origem)
  values (p_indicador_codigo, p_tipo, p_periodo, coalesce(p_recorte, '{}'::jsonb), p_valor, 'painel')
  on conflict on constraint meta_unica do update set valor = excluded.valor
  returning id into v_id;
  return v_id;
end;
$$;

-- Meta numérica de um resultado-chave. Nula: a linha sai e o resultado-chave volta a [SUA META]; o valor
-- que valia fica no histórico.
create function api.administracao_definir_meta_okr(p_painel integer, p_trecho text, p_meta numeric, p_unidade text, p_sentido text, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  if btrim(coalesce(p_trecho, '')) = '' or not exists (
    select 1 from config.ficha_painel f, jsonb_array_elements_text(f.conteudo -> 'okrs') o
    where f.painel = p_painel and position(p_trecho in o) > 0) then
    raise exception 'resultado-chave fora da ficha do painel %', p_painel using errcode = 'P0002';
  end if;
  if p_meta is null then
    delete from config.okr_meta m where m.painel = p_painel and m.trecho = p_trecho;
    return;
  end if;
  insert into config.okr_meta (painel, trecho, meta, unidade, sentido, fonte)
  values (p_painel, p_trecho, p_meta, p_unidade, p_sentido, 'administração')
  on conflict (painel, trecho) do update
    set meta = excluded.meta, unidade = excluded.unidade, sentido = excluded.sentido, fonte = excluded.fonte;
end;
$$;

-- Meta de OKR é número de negócio como a de KPI: o desenvolvedor não vê o histórico dela (Q73).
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
      and (h.tabela not in ('config.meta', 'config.okr_meta') or acesso.eh_master())
    order by h.id desc
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

-- ───────────────────────────── leitura ─────────────────────────────

create function api.administracao_parametros()
returns table (chave text, valor jsonb, tipo text, unidade text, descricao text, fonte text, estado text,
               valor_anterior jsonb, mudou_quem text, mudou_quando timestamptz, mudou_motivo text)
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
    select p.chave, nullif(p.valor, 'null'::jsonb),
           case when jsonb_typeof(p.valor) <> 'null' then jsonb_typeof(p.valor) when p.unidade = 'url' then 'string' else 'number' end,
           p.unidade, p.descricao, p.fonte, p.estado, a.anterior -> 'valor', a.quem, a.quando, a.motivo
    from config.parametro p
    left join lateral config.ultima_alteracao('config.parametro', p.chave) a on true
    order by p.chave;
end;
$$;

-- Os indicadores do painel com a meta geral (sem recorte) do período. Sem linha em config.meta: valor nulo.
create function api.administracao_metas(p_painel integer, p_periodo text)
returns table (indicador_codigo text, nome text, unidade text, sentido text, valor numeric, origem text, editavel boolean,
               valor_anterior numeric, mudou_quem text, mudou_quando timestamptz, mudou_motivo text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not acesso.eh_master() then
    raise exception 'só o dono, com as duas etapas' using errcode = '42501';
  end if;
  return query
    select i.codigo, i.nome, i.unidade, i.sentido, m.valor, m.origem,
           coalesce(m.origem, 'painel') <> 'champions'
             and coalesce(config.fim_do_periodo(p_periodo) >= (now() at time zone 'America/Sao_Paulo')::date, false),
           (a.anterior ->> 'valor')::numeric, a.quem, a.quando, a.motivo
    from medida.indicador i
    left join config.meta m on m.indicador_codigo = i.codigo and m.tipo = 'kpi' and m.periodo = p_periodo and m.recorte = '{}'::jsonb
    left join lateral config.ultima_alteracao('config.meta', m.id::text) a on true
    where i.painel = p_painel and i.ativo
    order by i.codigo;
end;
$$;

-- As regras de alerta do painel, com os limites, a fase de silêncio e o acerto medido até aqui.
-- `disparos` e `confirmados` são dado do painel: nulos para quem não o vê (desenvolvedor).
create function api.administracao_alertas(p_painel integer)
returns table (codigo text, nome text, texto_regra text, quando_avisar text, seguranca_fisica boolean, ligada_a_numero boolean,
               fase text, silencio_inicio date, silencio_fim_maximo date, limites jsonb, disparos bigint, confirmados bigint, com_desfecho bigint)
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
    select r.codigo, r.nome, r.texto_regra, r.quando_avisar, r.seguranca_fisica, r.indicador is not null,
           coalesce(f.estado, case when r.seguranca_fisica then 'liberada' else 'silencio' end), f.inicio, f.fim_maximo,
           coalesce((
             select jsonb_agg(jsonb_build_object('nome', l.nome_limite, 'valor', l.valor, 'unidade', l.unidade, 'fonte', l.fonte,
                      'estado', l.estado, 'anterior', a.anterior -> 'valor', 'quem', a.quem, 'quando', a.quando, 'motivo', a.motivo)
                      order by l.nome_limite)
             from config.limite_alerta l
             left join lateral config.ultima_alteracao('config.limite_alerta', l.regra_codigo || ':' || l.nome_limite) a on true
             where l.regra_codigo = r.codigo), '[]'::jsonb),
           o.disparos, o.confirmados, o.com_desfecho
    from alerta.regra r
    left join alerta.fase_silencio f on f.regra = r.codigo
    left join lateral (
      select count(*) as disparos, count(*) filter (where x.desfecho = 'confirmado') as confirmados,
             count(*) filter (where x.desfecho is not null) as com_desfecho
      from alerta.ocorrencia x where x.regra = r.codigo
      having acesso.pode_ver_painel(p_painel)
    ) o on true
    where r.painel = p_painel and r.ativa and (r.nivel <> 'pessoa' or acesso.eh_master())
    order by r.codigo;
end;
$$;

-- Quem recebe cada aviso. `resolvido` falso = o papel ainda não aponta para ninguém cadastrado no DP.
create function api.administracao_destinatarios()
returns table (id uuid, regra_codigo text, regra_nome text, grupo text, pessoa_id uuid, pessoa_nome text, papel text,
               canal text, modo text, ordem smallint, escalona_apos_min integer, ativo boolean, resolvido boolean)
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
    select d.id, d.regra_codigo, r.nome, d.grupo, d.pessoa_id, p.nome_exibicao, d.papel, d.canal, d.modo, d.ordem,
           d.escalona_apos_min, d.ativo,
           case when d.pessoa_id is not null then p.situacao <> 'desligado'
                when d.papel = 'dono' then exists (select 1 from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo and u.pessoa_id is not null)
                when d.papel = 'coordenador_do_setor' then exists (
                  select 1 from nucleo.setor s join nucleo.pessoa_ref c on c.chave_dp = s.coordenador_chave_dp)
                -- coordenador_rh e ti: alerta.destinatarios ainda não sabe apontar a pessoa.
                else false end
    from config.destinatario_aviso d
    left join nucleo.pessoa_ref p on p.id = d.pessoa_id
    left join alerta.regra r on r.codigo = d.regra_codigo
    order by d.grupo nulls last, d.regra_codigo, d.ordem, d.papel;
end;
$$;

-- Os grupos de regras que podem ter destinatário, e quantas regras há em cada um. Grupo sem cadastro cai no
-- dono; `dono_alcancavel` falso = a conta do dono ainda não tem vínculo com o DP e o aviso não chega a ninguém.
create function api.administracao_grupos_de_aviso()
returns table (grupo text, regras bigint, regras_na_hora bigint, dono_alcancavel boolean)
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
    select r.grupo_destinatario, count(*), count(*) filter (where r.quando_avisar = 'na_hora'),
           exists (select 1 from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo and u.pessoa_id is not null)
    from alerta.regra r where r.ativa group by r.grupo_destinatario order by 1;
end;
$$;

create function api.administracao_regras_posto()
returns table (id uuid, cargo_id uuid, cargo_nome text, setor_id uuid, setor_nome text, sinais_em_posto text[],
               tolerancia_saida_curta_min integer, pausas_previstas jsonb, zonas_validas text[], alerta_apos_min integer,
               quem_ve text[], efetivo_minimo integer, detalhe_onde_esteve boolean, vigente_de date, vigente_ate date)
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
           r.vigente_de, r.vigente_ate
    from config.regra_posto r
    left join nucleo.cargo c on c.id = r.cargo_id
    left join nucleo.setor s on s.id = r.setor_id
    order by s.nome_exibicao nulls last, c.nome_exibicao nulls first, r.vigente_de desc;
end;
$$;

create function api.administracao_excecoes()
returns table (id uuid, pessoa_id uuid, pessoa_nome text, sinais_em_posto text[], tolerancia_saida_curta_min integer,
               pausas_previstas jsonb, zonas_validas text[], alerta_apos_min integer, quem_ve text[],
               detalhe_onde_esteve boolean, motivo text, vigente_de date, vigente_ate date)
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
    select e.id, e.pessoa_id, p.nome_exibicao, e.sinais_em_posto, e.tolerancia_saida_curta_min, e.pausas_previstas,
           e.zonas_validas, e.alerta_apos_min, e.quem_ve, e.detalhe_onde_esteve, e.motivo, e.vigente_de, e.vigente_ate
    from config.excecao_pessoa e
    join nucleo.pessoa_ref p on p.id = e.pessoa_id
    order by p.nome_exibicao, e.vigente_de desc;
end;
$$;

-- Setores, cargos e pessoas para escolher nas telas. Tudo vem do DP; aqui nada se cria.
create function api.administracao_opcoes()
returns table (tipo text, id uuid, nome text, escala text)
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
    select 'setor', s.id, s.nome_exibicao, (
             select string_agg(distinct to_char(e.hora_inicio, 'HH24:MI') || '–' || to_char(e.hora_fim, 'HH24:MI'), ', ')
             from nucleo.escala_ref e where e.alvo_tipo = 'setor' and e.alvo_id = s.id
               and e.vigente_de <= current_date and (e.vigente_ate is null or e.vigente_ate >= current_date))
    from nucleo.setor s where s.ativo
    union all
    select 'cargo', c.id, c.nome_exibicao, null from nucleo.cargo c where c.ativo
    union all
    select 'pessoa', p.id, p.nome_exibicao, null from nucleo.pessoa_ref p where p.situacao <> 'desligado'
    order by 1, 3;
end;
$$;

create function api.administracao_chaves()
returns table (codigo text, descricao text, ligada boolean, parecer_referencia text, parecer_data date, parecer_autor text,
               termo_ciencia_referencia text, termo_ciencia_data date, ligada_em timestamptz)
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
    select c.codigo, c.descricao, c.ligada, c.parecer_referencia, c.parecer_data, c.parecer_autor,
           c.termo_ciencia_referencia, c.termo_ciencia_data, c.ligada_em
    from config.chave c order by c.codigo;
end;
$$;

-- Histórico com filtros, o nome de quem mudou e o nome do que mudou (`registro` é o código interno). Datas no fuso da empresa; máximo de 100 linhas por página.
create function api.administracao_historico(p_limite integer default 50, p_deslocamento integer default 0, p_tabela text default null,
                                            p_autor uuid default null, p_desde date default null, p_ate date default null)
returns table (id bigint, tabela text, registro text, registro_nome text, operacao text, valor_anterior jsonb, valor_novo jsonb,
               autor_nome text, autor_perfil text, quando timestamptz, motivo text)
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
    select h.id, h.tabela, h.registro,
           case
             when h.tabela in ('config.parametro', 'config.chave') then l.v ->> 'descricao'
             when h.tabela = 'config.okr_meta' then l.v ->> 'trecho'
             when h.tabela = 'config.politica_retencao' then l.v ->> 'objeto'
             when h.tabela = 'config.meta' then
               (select i.nome from medida.indicador i where i.codigo = l.v ->> 'indicador_codigo') || ' · ' || (l.v ->> 'periodo')
             when h.tabela in ('config.limite_alerta', 'alerta.fase_silencio', 'config.destinatario_aviso') then coalesce(
               (select r.nome from alerta.regra r where r.codigo = coalesce(l.v ->> 'regra_codigo', l.v ->> 'regra')
                  and (r.nivel <> 'pessoa' or acesso.eh_master())),
               l.v ->> 'grupo')
             when h.tabela = 'config.regra_posto' then concat_ws(' · ',
               (select s.nome_exibicao from nucleo.setor s where s.id = (l.v ->> 'setor_id')::uuid),
               (select c.nome_exibicao from nucleo.cargo c where c.id = (l.v ->> 'cargo_id')::uuid))
             when h.tabela = 'config.excecao_pessoa' then
               (select q.nome_exibicao from nucleo.pessoa_ref q where q.id = (l.v ->> 'pessoa_id')::uuid)
             when h.tabela like 'acesso.%' then
               (select coalesce(q.nome_exibicao, x.perfil_codigo) from acesso.usuario x left join nucleo.pessoa_ref q on q.id = x.pessoa_id
                where x.id = (case when h.tabela = 'acesso.usuario' then l.v ->> 'id' else l.v ->> 'usuario_id' end)::uuid)
           end,
           h.operacao, h.valor_anterior, h.valor_novo, p.nome_exibicao, h.autor_perfil, h.quando, h.motivo
    from config.historico_alteracao h
    cross join lateral (select coalesce(h.valor_novo, h.valor_anterior) as v) l
    left join acesso.usuario u on u.id = h.autor_id
    left join nucleo.pessoa_ref p on p.id = u.pessoa_id
    where (p_tabela is null or h.tabela = p_tabela)
      and (p_autor is null or h.autor_id = p_autor)
      and (p_desde is null or h.quando >= p_desde::timestamp at time zone 'America/Sao_Paulo')
      and (p_ate is null or h.quando < (p_ate + 1)::timestamp at time zone 'America/Sao_Paulo')
      and (h.tabela not in ('config.meta', 'config.okr_meta') or acesso.eh_master())
    order by h.id desc
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

create function api.administracao_acessos(p_limite integer default 50, p_deslocamento integer default 0, p_usuario uuid default null,
                                          p_desde date default null, p_ate date default null)
returns table (id bigint, usuario_nome text, usuario_perfil text, quando timestamptz, tipo text, painel integer, alvo_nome text, nivel_aal text)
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
    select r.id, p.nome_exibicao, u.perfil_codigo, r.quando, r.tipo, r.painel, a.nome_exibicao, r.nivel_aal
    from acesso.registro_acesso r
    left join acesso.usuario u on u.id = r.usuario_id
    left join nucleo.pessoa_ref p on p.id = u.pessoa_id
    left join nucleo.pessoa_ref a on a.id = r.alvo_pessoa_id
    where (p_usuario is null or r.usuario_id = p_usuario)
      and (p_desde is null or r.quando >= p_desde::timestamp at time zone 'America/Sao_Paulo')
      and (p_ate is null or r.quando < (p_ate + 1)::timestamp at time zone 'America/Sao_Paulo')
    order by r.id desc
    limit config.limite_de_pagina(p_limite) offset greatest(coalesce(p_deslocamento, 0), 0);
end;
$$;

do $$
declare
  v_f regprocedure;
begin
  for v_f in select p.oid::regprocedure from pg_catalog.pg_proc p
             where p.pronamespace = 'api'::regnamespace and p.proname like 'administracao\_%' loop
    execute format('revoke execute on function %s from public', v_f);
    execute format('grant execute on function %s to authenticated', v_f);
  end loop;
end;
$$;
