-- Etapa 054 · lote F2-3 · a regra do tempo fora, por cargo e por setor, com exceção por pessoa (Q59).
-- As tabelas nascem vazias: sem regra, o indicador de tempo fora mostra "regra não cadastrada", em cinza.
-- Não existe campo de advertência automática (Q43), e nenhum alerta individual é crítico (27b).
-- Verificação: 20261223192300_config_regra_posto.verify.sql · Reversão: supabase/rollback/20261223192300_config_regra_posto.down.sql

create table config.regra_posto (
  id uuid primary key default gen_random_uuid(),
  cargo_id uuid references nucleo.cargo (id),
  setor_id uuid references nucleo.setor (id),
  -- Qual sinal conta como "em posto".
  sinais_em_posto text[] not null default '{}'
    check (sinais_em_posto <@ array['computador', 'ordem_em_andamento', 'coletor', 'camera_setor']),
  -- Nulo = vale o parâmetro geral posto.saida_curta_ignorada_min.
  tolerancia_saida_curta_min integer check (tolerancia_saida_curta_min >= 0),
  pausas_previstas jsonb not null default '[]'::jsonb,
  -- Zonas de trabalho válidas para a função. Banheiro e vestiário nunca entram (Q43).
  zonas_validas text[] not null default '{}'
    check (not (lower(array_to_string(zonas_validas, ' ')) ~ '(banheiro|vesti[aá]rio|sanit[aá]rio)')),
  -- Nulo = sem alerta.
  alerta_apos_min integer check (alerta_apos_min > 0),
  quem_ve text[] not null default '{}'
    check (quem_ve <@ array['dono', 'coordenador_do_setor', 'coordenador_rh']),
  -- Nulo = [SUA META].
  efetivo_minimo integer check (efetivo_minimo >= 0),
  detalhe_onde_esteve boolean not null default false,
  vigente_de date not null default current_date,
  vigente_ate date,
  atualizado_em timestamptz not null default now(),
  constraint regra_posto_tem_alvo check (cargo_id is not null or setor_id is not null),
  constraint regra_posto_vigencia check (vigente_ate is null or vigente_ate >= vigente_de)
);
comment on table config.regra_posto is 'Regra do tempo fora por cargo e por setor (Q59): sinal de "em posto", tolerância, pausas, zonas, alerta e quem vê.';
create index regra_posto_cargo_idx on config.regra_posto (cargo_id);
create index regra_posto_setor_idx on config.regra_posto (setor_id);

create table config.excecao_pessoa (
  id uuid primary key default gen_random_uuid(),
  pessoa_id uuid not null references nucleo.pessoa_ref (id),
  -- Os mesmos campos da regra, todos opcionais: o que vier nulo herda da regra do cargo ou do setor.
  sinais_em_posto text[]
    check (sinais_em_posto <@ array['computador', 'ordem_em_andamento', 'coletor', 'camera_setor']),
  tolerancia_saida_curta_min integer check (tolerancia_saida_curta_min >= 0),
  pausas_previstas jsonb,
  zonas_validas text[]
    check (not (lower(array_to_string(zonas_validas, ' ')) ~ '(banheiro|vesti[aá]rio|sanit[aá]rio)')),
  alerta_apos_min integer check (alerta_apos_min > 0),
  quem_ve text[] check (quem_ve <@ array['dono', 'coordenador_do_setor', 'coordenador_rh']),
  detalhe_onde_esteve boolean,
  motivo text not null check (btrim(motivo) <> ''),
  vigente_de date not null default current_date,
  vigente_ate date,
  atualizado_em timestamptz not null default now(),
  constraint excecao_pessoa_vigencia check (vigente_ate is null or vigente_ate >= vigente_de)
);
comment on table config.excecao_pessoa is 'Exceção da regra do tempo fora para uma pessoa, com motivo e vigência (Q59).';
create index excecao_pessoa_pessoa_idx on config.excecao_pessoa (pessoa_id);

alter table config.regra_posto enable row level security;
alter table config.excecao_pessoa enable row level security;

grant select on table config.regra_posto to authenticated;
grant select on table config.excecao_pessoa to authenticated;
grant select on table config.regra_posto to service_role;
grant select on table config.excecao_pessoa to service_role;

create policy duas_etapas on config.regra_posto as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on config.excecao_pessoa as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on config.regra_posto for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
create policy leitura_master_dev on config.excecao_pessoa for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- O detalhe "onde esteve" por pessoa só entra com a chave jurídica ligada.
create function config.exigir_chave_onde_esteve() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(new.detalhe_onde_esteve, false) and not config.chave_ligada('pessoa_onde_esteve') then
    raise exception 'detalhe "onde esteve" só com a chave jurídica pessoa_onde_esteve ligada (parecer e termo de ciência)'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function config.exigir_chave_onde_esteve() from public;

create trigger exigir_chave_onde_esteve before insert or update on config.regra_posto
  for each row execute function config.exigir_chave_onde_esteve();
create trigger exigir_chave_onde_esteve before insert or update on config.excecao_pessoa
  for each row execute function config.exigir_chave_onde_esteve();

create trigger carimbar_atualizacao before update on config.regra_posto
  for each row execute function config.carimbar_atualizacao();
create trigger carimbar_atualizacao before update on config.excecao_pessoa
  for each row execute function config.carimbar_atualizacao();

create trigger registrar_alteracao after insert or update or delete on config.regra_posto
  for each row execute function config.registrar_alteracao('id');
create trigger registrar_alteracao after insert or update or delete on config.excecao_pessoa
  for each row execute function config.registrar_alteracao('id');

-- A regra que vale para a pessoa no dia. Precedência da regra base: cargo com setor, depois cargo,
-- depois setor. A exceção da pessoa, quando existe, vale sobre a base (campo nulo herda da base).
-- Pessoa sem regra e sem exceção: não devolve linha. Roda com o privilégio de quem chama.
create function config.regra_posto_vigente(p_pessoa uuid, p_dia date)
returns table (
  origem text,
  sinais_em_posto text[],
  tolerancia_saida_curta_min integer,
  pausas_previstas jsonb,
  zonas_validas text[],
  alerta_apos_min integer,
  quem_ve text[],
  efetivo_minimo integer,
  detalhe_onde_esteve boolean,
  motivo_excecao text
)
language sql
stable
set search_path = ''
as $$
  with pessoa as (
    select p.id, p.cargo_id, p.setor_id from nucleo.pessoa_ref p where p.id = p_pessoa
  ),
  base as (
    select r.*,
           case when r.cargo_id is not null and r.setor_id is not null then 'cargo_e_setor'
                when r.cargo_id is not null then 'cargo' else 'setor' end as nivel
    from config.regra_posto r
    join pessoa p
      on (r.cargo_id is null or r.cargo_id = p.cargo_id)
     and (r.setor_id is null or r.setor_id = p.setor_id)
    where r.vigente_de <= p_dia and (r.vigente_ate is null or r.vigente_ate >= p_dia)
    order by (r.cargo_id is not null and r.setor_id is not null) desc, (r.cargo_id is not null) desc, r.vigente_de desc
    limit 1
  ),
  excecao as (
    select e.* from config.excecao_pessoa e
    where e.pessoa_id = p_pessoa and e.vigente_de <= p_dia and (e.vigente_ate is null or e.vigente_ate >= p_dia)
    order by e.vigente_de desc
    limit 1
  )
  select case when e.id is not null then 'excecao' else b.nivel end,
         coalesce(e.sinais_em_posto, b.sinais_em_posto),
         coalesce(e.tolerancia_saida_curta_min, b.tolerancia_saida_curta_min),
         coalesce(e.pausas_previstas, b.pausas_previstas),
         coalesce(e.zonas_validas, b.zonas_validas),
         coalesce(e.alerta_apos_min, b.alerta_apos_min),
         coalesce(e.quem_ve, b.quem_ve),
         b.efetivo_minimo,
         coalesce(e.detalhe_onde_esteve, b.detalhe_onde_esteve, false),
         e.motivo
  from (select 1) um
  left join base b on true
  left join excecao e on true
  where b.id is not null or e.id is not null;
$$;
comment on function config.regra_posto_vigente(uuid, date) is
  'Regra do tempo fora que vale para a pessoa no dia: exceção da pessoa sobre a regra do cargo com setor, do cargo ou do setor. Sem regra: nenhuma linha.';

revoke execute on function config.regra_posto_vigente(uuid, date) from public;
grant execute on function config.regra_posto_vigente(uuid, date) to authenticated, service_role;
