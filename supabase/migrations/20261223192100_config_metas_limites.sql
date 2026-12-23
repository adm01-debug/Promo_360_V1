-- Etapa 052 · lote F2-3 · metas e OKRs do trimestre, limites de cada alerta e quem recebe cada
-- aviso, por qual canal.
-- `indicador_codigo` e `regra_codigo` validam só o formato do catálogo (docs/paineis/catalogo/);
-- a F4 cria medida.indicador e alerta.regra e acrescenta as chaves estrangeiras.
-- Verificação: 20261223192100_config_metas_limites.verify.sql · Reversão: supabase/rollback/20261223192100_config_metas_limites.down.sql

create table config.meta (
  id uuid primary key default gen_random_uuid(),
  indicador_codigo text not null check (indicador_codigo ~ '^P[0-9]{2}\.(F[0-9]+\.I[0-9]{2}|E\.[0-9]{2})$'),
  tipo text not null check (tipo in ('kpi', 'okr')),
  -- Trimestre (2027-T1), mês (2027-01) ou ano (2027).
  periodo text not null check (periodo ~ '^[0-9]{4}(-T[1-4]|-(0[1-9]|1[0-2]))?$'),
  recorte jsonb not null default '{}'::jsonb,
  -- Nulo = [SUA META]: a tela nunca mostra zero no lugar.
  valor numeric,
  origem text not null default 'painel' check (origem in ('painel', 'champions')),
  atualizado_em timestamptz not null default now(),
  constraint meta_unica unique (indicador_codigo, tipo, periodo, recorte)
);
comment on table config.meta is 'Metas (KPI e OKR) por período e recorte. valor nulo = [SUA META]. Metas comerciais vêm do Champions e não são editadas aqui.';

create table config.limite_alerta (
  id uuid primary key default gen_random_uuid(),
  regra_codigo text not null check (regra_codigo ~ '^A-P[0-9]{2}-G[0-9]+-[0-9]{2}$'),
  nome_limite text not null,
  valor numeric,
  unidade text,
  fonte text not null check (btrim(fonte) <> ''),
  estado text not null default 'proposta_inicial' check (estado in ('vigente', 'proposta_inicial', 'a_confirmar')),
  atualizado_em timestamptz not null default now(),
  constraint limite_alerta_unico unique (regra_codigo, nome_limite)
);
comment on table config.limite_alerta is 'Limite de cada regra de alerta, com a fonte. Ajustável na administração (Q29/Q30).';

create table config.destinatario_aviso (
  id uuid primary key default gen_random_uuid(),
  -- O aviso é de uma regra (código do catálogo) ou de um grupo de regras.
  regra_codigo text check (regra_codigo ~ '^A-P[0-9]{2}-G[0-9]+-[0-9]{2}$'),
  grupo text,
  -- Quem recebe: uma pessoa (pode não ter conta no painel, Q63) ou um papel resolvido pelo cadastro do DP.
  -- Telefone e e-mail não são guardados aqui: o contato é do DP e do Zapp.
  pessoa_id uuid references nucleo.pessoa_ref (id),
  papel text check (papel in ('dono', 'coordenador_do_setor', 'coordenador_rh', 'ti')),
  canal text not null check (canal in ('whatsapp', 'email')),
  modo text not null check (modo in ('imediato', 'resumo_8h')),
  -- 1 = recebe primeiro. 2 em diante = substituto, acionado sem leitura após `escalona_apos_min` (Q78).
  ordem smallint not null default 1 check (ordem between 1 and 3),
  escalona_apos_min integer check (escalona_apos_min > 0),
  ativo boolean not null default true,
  atualizado_em timestamptz not null default now(),
  constraint destinatario_regra_ou_grupo check ((regra_codigo is not null) <> (grupo is not null)),
  constraint destinatario_pessoa_ou_papel check ((pessoa_id is not null) <> (papel is not null)),
  -- Imediato só do crítico, e só pelo WhatsApp (Q15).
  constraint destinatario_imediato_so_whatsapp check (modo <> 'imediato' or canal = 'whatsapp'),
  constraint destinatario_substituto_tem_prazo check ((ordem = 1) = (escalona_apos_min is null)),
  constraint destinatario_unico unique nulls not distinct (regra_codigo, grupo, pessoa_id, papel, canal, modo)
);
comment on table config.destinatario_aviso is 'Quem recebe cada aviso, por qual canal e em que ordem. Substituto (ordem 2+) é cadastrado aqui, nunca fixo no código (Q78).';

alter table config.meta enable row level security;
alter table config.limite_alerta enable row level security;
alter table config.destinatario_aviso enable row level security;

grant select on table config.meta to authenticated;
grant select on table config.limite_alerta to authenticated;
grant select on table config.destinatario_aviso to authenticated;
-- A ingestão grava as metas que vêm do Champions (F5); limites e destinatários ela só lê.
grant select, insert, update on table config.meta to service_role;
grant select on table config.limite_alerta to service_role;
grant select on table config.destinatario_aviso to service_role;

create policy duas_etapas on config.meta as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on config.limite_alerta as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy duas_etapas on config.destinatario_aviso as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
-- Meta é número de negócio: só o dono lê direto (o dev não vê dado de negócio, Q73). Os painéis
-- mostram a meta pelas views de `api` das fases seguintes, que conferem a permissão do painel.
create policy leitura_master on config.meta for select to authenticated
  using (acesso.eh_master());
create policy leitura_master_dev on config.limite_alerta for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());
create policy leitura_master_dev on config.destinatario_aviso for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- Meta que veio do Champions não muda de valor aqui. Só a ingestão do Champions (F5) altera,
-- e ela se identifica pela configuração `p360.origem_escrita`.
create function config.proteger_meta_do_champions() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.origem = 'champions'
     and (new.valor is distinct from old.valor or new.origem is distinct from old.origem)
     and coalesce(current_setting('p360.origem_escrita', true), '') <> 'champions' then
    raise exception 'meta com origem champions não é editável aqui: as metas comerciais vêm do Champions'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function config.proteger_meta_do_champions() from public;

create trigger proteger_meta_do_champions
  before update on config.meta
  for each row execute function config.proteger_meta_do_champions();

create trigger carimbar_atualizacao before update on config.meta
  for each row execute function config.carimbar_atualizacao();
create trigger carimbar_atualizacao before update on config.limite_alerta
  for each row execute function config.carimbar_atualizacao();
create trigger carimbar_atualizacao before update on config.destinatario_aviso
  for each row execute function config.carimbar_atualizacao();

create trigger registrar_alteracao after insert or update or delete on config.meta
  for each row execute function config.registrar_alteracao('id');
create trigger registrar_alteracao after insert or update or delete on config.limite_alerta
  for each row execute function config.registrar_alteracao('regra_codigo', 'nome_limite');
create trigger registrar_alteracao after insert or update or delete on config.destinatario_aviso
  for each row execute function config.registrar_alteracao('id');
