-- Etapa 216 · lote F8-1 · o espelho do livro de previsões do Fator X. O Promo 360 guarda o que leu a cada dia, sem
-- sobrescrever, e mostra; nenhuma previsão é calculada aqui (Q64, Q66). O livro chega na porta `indicadores-360` que o
-- Fator X já tem de ter, em dois blocos opcionais do contrato (1.3): `previsoes` e `acertos`. Sem segunda porta, chave ou rotina.
-- Verificação: 20270112000000_livro_de_previsoes.verify.sql · Reversão: supabase/rollback/20270112000000_livro_de_previsoes.down.sql

create table previsao.catalogo (
  codigo text primary key check (codigo ~ '^PRV-[0-9]{2}$'),
  nome text not null,
  pergunta text not null,
  -- Painéis em que o cartão aparece; quem vê um deles vê a previsão.
  paineis integer[] not null check (cardinality(paineis) > 0 and paineis <@ array[1,2,3,4,5,6,7,8,9,10,11,12,13]),
  dono text not null,
  dado_minimo text not null,
  dia_compromisso text not null
);
comment on table previsao.catalogo is 'As 20 previsões aprovadas (Q36): onde aparecem, de quem é o dado e o que falta para existirem.';
comment on column previsao.catalogo.dia_compromisso is 'Em que dia a previsão passa a valer para medir o acerto. Proposta inicial, ajustável.';

create table previsao.leitura (
  id bigint generated always as identity primary key,
  codigo text not null references previsao.catalogo (codigo) check (codigo ~ '^PRV-[0-9]{2}$'),
  empresa text not null default 'todas',
  horizonte text not null check (horizonte ~ '^[a-z0-9-]{1,20}$'),
  cenario text not null default 'base' check (cenario in ('base', 'pior', 'melhor')),
  data_previsao date not null,
  alvo_fim date not null,
  -- Nulo só enquanto o histórico se forma; aí `meses_que_faltam` diz quanto falta.
  valor numeric,
  unidade text not null check (btrim(unidade) <> '' and char_length(unidade) <= 20),
  faixa_min numeric,
  faixa_max numeric,
  faixa_texto text check (char_length(faixa_texto) <= 120),
  fato numeric,
  estimado numeric,
  meta numeric,
  selo text not null check (selo in ('baseada-em-fatos', 'estimativa-simples', 'modelo-testado')),
  metodo text not null check (char_length(btrim(metodo)) between 1 and 120),
  meses_que_faltam integer check (meses_que_faltam between 0 and 60),
  explicacao_ref text check (explicacao_ref ~ '^https://' and char_length(explicacao_ref) <= 500),
  gerado_em timestamptz not null,
  recebido_em timestamptz not null default clock_timestamp(),
  execucao_id bigint not null,
  constraint leitura_alvo_depois check (alvo_fim >= data_previsao),
  -- Data no futuro (ou infinita) ficaria para sempre como "a mais nova", e o livro não se apaga.
  constraint leitura_data_ate_hoje check (data_previsao <= (gerado_em at time zone 'America/Sao_Paulo')::date + 1),
  constraint leitura_alvo_com_fim check (alvo_fim < data_previsao + 3660),
  constraint leitura_faixa_inteira check (num_nonnulls(faixa_min, faixa_max) in (0, 2) and (faixa_min is null or faixa_min <= faixa_max)),
  -- Fato não tem faixa; estimativa sem faixa não entra.
  constraint leitura_faixa_do_selo check ((selo = 'baseada-em-fatos') = (faixa_min is null) or valor is null),
  constraint leitura_sem_numero_diz_por_que check (valor is not null or coalesce(meses_que_faltam, 0) > 0),
  constraint leitura_uma_por_dia unique (codigo, empresa, horizonte, cenario, data_previsao)
);
comment on table previsao.leitura is 'A previsão de cada dia, como o Fator X publicou. Só entra linha nova: nada é alterado nem apagado.';

create table previsao.acerto (
  id bigint generated always as identity primary key,
  codigo text not null references previsao.catalogo (codigo) check (codigo ~ '^PRV-[0-9]{2}$'),
  empresa text not null default 'todas',
  horizonte text not null check (horizonte ~ '^[a-z0-9-]{1,20}$'),
  medido_em date not null,
  degrau text not null check (degrau in ('dia-1', 'm3', 'm6', 'm12', 'm24')),
  medicoes integer not null check (medicoes >= 0),
  erro_pct numeric check (erro_pct >= 0),
  vies_pct numeric,
  faixa_dentro integer check (faixa_dentro >= 0),
  faixa_total integer check (faixa_total >= 0),
  ganho_sobre_simples numeric check (ganho_sobre_simples >= 0),
  mudanca_7d_pct numeric,
  falta_para_subir text check (char_length(falta_para_subir) <= 200),
  gerado_em timestamptz not null,
  recebido_em timestamptz not null default clock_timestamp(),
  execucao_id bigint not null,
  constraint acerto_cobertura_inteira check (num_nonnulls(faixa_dentro, faixa_total) in (0, 2) and (faixa_dentro is null or faixa_dentro <= faixa_total)),
  constraint acerto_medido_ate_hoje check (medido_em <= (gerado_em at time zone 'America/Sao_Paulo')::date + 1),
  constraint acerto_um_por_dia unique (codigo, empresa, horizonte, medido_em)
);
comment on table previsao.acerto is 'Quanto cada previsão acertou, medido pelo Fator X. Só entra linha nova.';
comment on column previsao.acerto.ganho_sobre_simples is 'Erro da previsão ÷ erro da conta simples. Acima de 1 = pior que a conta simples.';

create function previsao.recusar_alteracao() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'o livro de previsões não é alterado nem apagado: só recebe linha nova' using errcode = '55000';
end;
$$;
comment on function previsao.recusar_alteracao() is 'Gatilho do livro de previsões: recusa alterar e apagar.';
revoke execute on function previsao.recusar_alteracao() from public;
create trigger so_linha_nova before update or delete on previsao.leitura for each row execute function previsao.recusar_alteracao();
create trigger so_linha_nova before update or delete on previsao.acerto for each row execute function previsao.recusar_alteracao();

alter table previsao.catalogo enable row level security;
alter table previsao.leitura enable row level security;
alter table previsao.acerto enable row level security;
grant select on table previsao.catalogo, previsao.leitura, previsao.acerto to authenticated, service_role;
create policy duas_etapas on previsao.catalogo as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on previsao.leitura as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on previsao.acerto as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_por_painel on previsao.catalogo for select to authenticated
  using (exists (select 1 from unnest(paineis) p (n) where acesso.pode_ver_painel(p.n)));
-- A RLS do catálogo vale dentro da subconsulta: só passa a previsão de um painel que a pessoa vê.
create policy leitura_por_painel on previsao.leitura for select to authenticated
  using (exists (select 1 from previsao.catalogo c where c.codigo = leitura.codigo));
create policy leitura_por_painel on previsao.acerto for select to authenticated
  using (exists (select 1 from previsao.catalogo c where c.codigo = acerto.codigo));

insert into previsao.catalogo (codigo, nome, pergunta, paineis, dono, dado_minimo, dia_compromisso) values
  ('PRV-01', 'Fechamento do mês', 'Quanto vou faturar até o último dia do mês?', '{1,2}', 'Champions e Finance', 'pedido e orçamento com valor, etapa, data e desfecho', 'dia 3 do mês'),
  ('PRV-02', 'Cobertura da meta', 'O que está na mesa é suficiente para o que falta?', '{2}', 'Champions e Gifts', 'orçamentos em aberto e meta do mês', 'dia 3 do mês'),
  ('PRV-03', 'Vendas nos próximos dias', 'Quanto de pedido novo entra nas próximas semanas?', '{2}', 'Champions e Gifts', 'orçamento com valor, etapa e data provável de fechamento', 'dia 3 do mês'),
  ('PRV-04', 'Orçamentos ainda vivos', 'Quais orçamentos ainda têm chance de fechar?', '{2}', 'Gifts, Champions e Singu', 'data de envio, do último contato e de cada mudança de etapa', 'dia 3 do mês'),
  ('PRV-05', 'Orçamentos grandes: sim ou não', 'O mês depende de quais negócios?', '{2}', 'Champions', 'palpite do vendedor nos cinco maiores orçamentos', 'dia 3 do mês'),
  ('PRV-06', 'Clientes que deveriam ter recomprado', 'Quem costuma comprar nesta época e ainda não apareceu?', '{2}', 'Champions e Singu', 'cliente com quatro pedidos ou mais', 'dia 3 do mês'),
  ('PRV-07', 'Calendário de datas', 'Que picos vêm aí e estou preparado?', '{2}', 'Champions', 'datas que importam, preenchidas à mão', 'dia 3 do mês'),
  ('PRV-08', 'A receber pela data provável', 'Quando o dinheiro entra de verdade?', '{4}', 'Finance', 'título com vencimento, pagamento e cliente', 'segunda-feira'),
  ('PRV-09', 'A pagar', 'O que vai sair, incluindo o que ainda não está lançado?', '{4}', 'Finance, Supply e DP', 'título a pagar e compra com valor e data prevista', 'segunda-feira'),
  ('PRV-10', 'Semana mais apertada do caixa', 'Em que semana o caixa fica mais baixo, e fica abaixo do mínimo?', '{1,4}', 'Finance', 'saldo por conta, conciliado', 'segunda-feira'),
  ('PRV-11', 'Cenários de caixa', 'Quanto de azar o caixa aguenta?', '{4}', 'Finance', 'caixa em 13 semanas e caixa mínimo', 'segunda-feira'),
  ('PRV-12', 'Risco de atraso de pagamento', 'Quem tende a atrasar o próximo boleto?', '{4}', 'Finance', 'histórico de pagamento por cliente', 'segunda-feira'),
  ('PRV-13', 'Perda esperada do vencido', 'De tudo que está vencido, quanto devo esperar não receber?', '{4}', 'Finance', '12 meses de títulos', 'segunda-feira'),
  ('PRV-14', 'Comissões a pagar', 'Quanto de comissão vira obrigação nas próximas semanas?', '{2,4}', 'Champions', 'data de formalização de cada pedido', 'segunda-feira'),
  ('PRV-15', 'Dinheiro empatado nos pedidos', 'Os pedidos fechados vão exigir quanto de caixa antes de o cliente pagar?', '{4}', 'Champions, Supply e Finance', 'custos e datas prováveis de cada pedido', 'segunda-feira'),
  ('PRV-16', 'Impostos a pagar', 'Quanto vou pagar de imposto, em que dia, por empresa?', '{4}', 'Finance e contador', 'ficha tributária de cada empresa', 'segunda-feira'),
  ('PRV-17', 'Distância até o limite do regime', 'Estou perto de mudar de faixa ou de sair do regime?', '{4}', 'Finance e contador', 'regime confirmado e 12 meses de faturamento', 'segunda-feira'),
  ('PRV-18', 'Pedidos com risco de atraso', 'Quais pedidos não chegam na data, se nada mudar?', '{1,8}', 'Champions, Supply, Estoki, Fast e Loggi', 'etapa de cada pedido com data e hora', 'todo dia'),
  ('PRV-19', 'Carga da gravação', 'Vai caber nas próximas semanas?', '{7}', 'Fast', 'tempo padrão por técnica e capacidade por máquina e turno', 'todo dia'),
  ('PRV-20', 'Compras a emitir', 'Que compras precisam sair esta semana para o pedido chegar a tempo?', '{5}', 'Supply e Champions', 'data-limite de cada compra', 'todo dia');

create function previsao.livro_ligado() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from ingestao.fonte f where f.codigo = 'fatorx' and f.ativa);
$$;
comment on function previsao.livro_ligado() is 'O Fator X, que guarda o livro de previsões, está ligado ao painel?';
revoke execute on function previsao.livro_ligado() from public;
grant execute on function previsao.livro_ligado() to authenticated, service_role;

-- Cada entrada é conferida e gravada sozinha; a que não serve é recusada com o motivo e nada é corrigido.
create function previsao.guardar_livro(p_fonte text, p_execucao_id bigint, p_previsoes jsonb, p_acertos jsonb, p_gerado_em timestamptz) returns integer
language plpgsql
set search_path = ''
as $$
declare
  v record;
  v_motivo text;
  v_campo text;
  v_n integer := 0;
  c_textos constant text[] := array['codigo', 'empresa', 'horizonte', 'cenario', 'data_previsao', 'alvo_fim', 'unidade', 'faixa_texto', 'selo', 'metodo', 'explicacao_ref', 'medido_em', 'degrau', 'falta_para_subir'];
  c_previsao constant text[] := array['codigo', 'empresa', 'horizonte', 'cenario', 'data_previsao', 'alvo_fim', 'valor', 'unidade', 'faixa_min', 'faixa_max', 'faixa_texto', 'fato', 'estimado', 'meta', 'selo', 'metodo', 'meses_que_faltam', 'explicacao_ref'];
  c_acerto constant text[] := array['codigo', 'empresa', 'horizonte', 'medido_em', 'degrau', 'medicoes', 'erro_pct', 'vies_pct', 'faixa_dentro', 'faixa_total', 'ganho_sobre_simples', 'mudanca_7d_pct', 'falta_para_subir'];
begin
  for v in
    select 'previsoes' as bloco, e.item, e.indice from jsonb_array_elements(coalesce(p_previsoes, '[]')) with ordinality e (item, indice)
    union all
    select 'acertos', e.item, e.indice from jsonb_array_elements(coalesce(p_acertos, '[]')) with ordinality e (item, indice)
  loop
    v_campo := v.bloco;
    -- Só o Fator X escreve no livro: duas fontes seriam duas previsões do mesmo número (Q66).
    v_motivo := case
      when p_fonte <> 'fatorx' then 'dado_proibido'
      when jsonb_typeof(v.item) <> 'object' then 'esquema_invalido'
      when exists (select 1 from jsonb_object_keys(v.item) k where k <> all (case v.bloco when 'previsoes' then c_previsao else c_acerto end)) then 'dado_proibido'
      when exists (select 1 from jsonb_each(v.item) e
                   where jsonb_typeof(e.value) not in ('null', case when e.key = any (c_textos) then 'string' else 'number' end)) then 'esquema_invalido'
    end;
    if v_motivo is null then
      begin
        if v.item ->> 'empresa' is not null and not exists (select 1 from nucleo.empresa_emissora m where m.chave_origem = v.item ->> 'empresa') then
          v_motivo := 'chave_nao_casa';
          v_campo := 'empresa';
        elsif v.bloco = 'previsoes' then
          insert into previsao.leitura (codigo, empresa, horizonte, cenario, data_previsao, alvo_fim, valor, unidade, faixa_min, faixa_max, faixa_texto,
                                        fato, estimado, meta, selo, metodo, meses_que_faltam, explicacao_ref, gerado_em, execucao_id)
          select r.codigo, coalesce(r.empresa, 'todas'), r.horizonte, coalesce(r.cenario, 'base'), r.data_previsao, r.alvo_fim, r.valor, r.unidade, r.faixa_min,
                 r.faixa_max, r.faixa_texto, r.fato, r.estimado, r.meta, r.selo, r.metodo, r.meses_que_faltam, r.explicacao_ref, p_gerado_em, p_execucao_id
          from jsonb_to_record(v.item) r (codigo text, empresa text, horizonte text, cenario text, data_previsao date, alvo_fim date, valor numeric, unidade text,
            faixa_min numeric, faixa_max numeric, faixa_texto text, fato numeric, estimado numeric, meta numeric, selo text, metodo text, meses_que_faltam integer, explicacao_ref text)
          on conflict on constraint leitura_uma_por_dia do nothing;
        else
          insert into previsao.acerto (codigo, empresa, horizonte, medido_em, degrau, medicoes, erro_pct, vies_pct, faixa_dentro, faixa_total,
                                       ganho_sobre_simples, mudanca_7d_pct, falta_para_subir, gerado_em, execucao_id)
          select r.codigo, coalesce(r.empresa, 'todas'), r.horizonte, r.medido_em, r.degrau, r.medicoes, r.erro_pct, r.vies_pct, r.faixa_dentro, r.faixa_total,
                 r.ganho_sobre_simples, r.mudanca_7d_pct, r.falta_para_subir, p_gerado_em, p_execucao_id
          from jsonb_to_record(v.item) r (codigo text, empresa text, horizonte text, medido_em date, degrau text, medicoes integer, erro_pct numeric, vies_pct numeric,
            faixa_dentro integer, faixa_total integer, ganho_sobre_simples numeric, mudanca_7d_pct numeric, falta_para_subir text)
          on conflict on constraint acerto_um_por_dia do nothing;
        end if;
        if v_motivo is null and found then
          v_n := v_n + 1;
        end if;
      exception
        when foreign_key_violation then
          v_motivo := 'codigo_desconhecido';
        when check_violation or not_null_violation or data_exception then
          v_motivo := 'esquema_invalido';
      end;
    end if;
    if v_motivo is not null then
      insert into ingestao.rejeitado (fonte, execucao_id, indice, codigo, motivo, campo)
      values (p_fonte, p_execucao_id, v.indice, case when jsonb_typeof(v.item) = 'object' then left(v.item ->> 'codigo', 60) end, v_motivo, v_campo);
    end if;
  end loop;
  return v_n;
end;
$$;
comment on function previsao.guardar_livro(text, bigint, jsonb, jsonb, timestamptz) is
  'Única porta de escrita do livro de previsões: grava o que o Fator X mandou, uma linha por dia. Devolve quantas linhas novas entraram.';
revoke execute on function previsao.guardar_livro(text, bigint, jsonb, jsonb, timestamptz) from public;

-- O contrato passa a aceitar os dois blocos.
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
             where k not in ('contrato_versao', 'fonte', 'gerado_em', 'sinal_de_vida', 'data_de_estreia', 'itens', 'dimensoes', 'previsoes', 'acertos')) then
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

create function api.previsoes(p_painel integer, p_empresa text default null)
returns table (
  codigo text, nome text, pergunta text, dono text, dado_minimo text, situacao text,
  horizonte text, cenario text, alvo_fim date, valor numeric, unidade text, faixa_min numeric, faixa_max numeric, faixa_texto text,
  fato numeric, estimado numeric, meta numeric, selo text, metodo text, meses_que_faltam integer, explicacao_ref text,
  data_previsao date, valor_anterior numeric, erro_pct numeric, medicoes integer, pior_que_simples boolean, fonte text, gerado_em timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  -- Toda previsão do painel aparece, com número ou com o motivo de não ter. O dia que vale é o último publicado.
  select c.codigo, c.nome, c.pergunta, c.dono, c.dado_minimo,
         case when l.id is null then case when previsao.livro_ligado() then 'sem_dado' else 'aguardando_implantacao' end
              when l.valor is null then 'historico_em_formacao' else 'pronto' end,
         l.horizonte, l.cenario, l.alvo_fim, l.valor, l.unidade, l.faixa_min, l.faixa_max, l.faixa_texto,
         l.fato, l.estimado, l.meta, l.selo, l.metodo, l.meses_que_faltam, l.explicacao_ref,
         l.data_previsao, ontem.valor, a.erro_pct, a.medicoes, a.ganho_sobre_simples > 1, 'fatorx'::text, l.gerado_em
  from previsao.catalogo c
  left join lateral (
    select x.* from previsao.leitura x
    where x.codigo = c.codigo and x.empresa = coalesce(p_empresa, 'todas')
      and x.data_previsao = (select max(y.data_previsao) from previsao.leitura y where y.codigo = c.codigo and y.empresa = coalesce(p_empresa, 'todas'))
  ) l on true
  -- Mesma previsão, para o mesmo alvo, no dia publicado antes: "o que mudou".
  left join lateral (
    select x.valor from previsao.leitura x
    where x.codigo = l.codigo and x.empresa = l.empresa and x.horizonte = l.horizonte and x.cenario = l.cenario
      and x.alvo_fim = l.alvo_fim and x.data_previsao < l.data_previsao
    order by x.data_previsao desc limit 1
  ) ontem on true
  left join lateral (
    select x.erro_pct, x.medicoes, x.ganho_sobre_simples from previsao.acerto x
    where x.codigo = l.codigo and x.empresa = l.empresa and x.horizonte = l.horizonte
    order by x.medido_em desc limit 1
  ) a on true
  where p_painel = any (c.paineis) and acesso.pode_ver_painel(p_painel)
  order by c.codigo, l.alvo_fim, array_position(array['base', 'pior', 'melhor'], l.cenario), l.horizonte;
$$;
comment on function api.previsoes(integer, text) is 'As previsões de um painel, como o Fator X publicou no último dia, com o estado de cada uma. Nada é calculado aqui.';
revoke execute on function api.previsoes(integer, text) from public;
grant execute on function api.previsoes(integer, text) to authenticated;

create function api.previsao_confianca()
returns table (
  codigo text, nome text, dono text, dado_minimo text, dia_compromisso text, situacao text, horizonte text, degrau text, medicoes integer,
  erro_pct numeric, vies_pct numeric, faixa_dentro integer, faixa_total integer, ganho_sobre_simples numeric, pior_que_simples boolean,
  mudanca_7d_pct numeric, falta_para_subir text, medido_em date
)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.codigo, c.nome, c.dono, c.dado_minimo, c.dia_compromisso,
         -- Com menos de três medições o acerto ainda não diz nada.
         case when a.id is not null then case when a.medicoes < 3 then 'historico_em_formacao' else 'pronto' end
              when previsao.livro_ligado() then 'sem_dado' else 'aguardando_implantacao' end,
         a.horizonte, a.degrau, a.medicoes, a.erro_pct, a.vies_pct, a.faixa_dentro, a.faixa_total, a.ganho_sobre_simples,
         a.ganho_sobre_simples > 1, a.mudanca_7d_pct, a.falta_para_subir, a.medido_em
  from previsao.catalogo c
  left join lateral (
    select distinct on (x.horizonte) x.* from previsao.acerto x
    where x.codigo = c.codigo and x.empresa = 'todas'
    order by x.horizonte, x.medido_em desc
  ) a on true
  order by c.codigo, a.horizonte;
$$;
comment on function api.previsao_confianca() is 'Quanto cada previsão que a pessoa vê tem acertado, medido pelo Fator X, e o que falta para ela subir de degrau.';
revoke execute on function api.previsao_confianca() from public;
grant execute on function api.previsao_confianca() to authenticated;
