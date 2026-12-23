-- Etapa 065 · lote F3-1 · um registro por sistema dono (ingestao.fonte) e a versão do contrato que
-- cada um cumpre (ingestao.contrato). Todas as fontes nascem desligadas, sem endereço e sem data de
-- estreia: "aguardando implantação" (Q51, Q55). A tabela guarda o NOME do segredo, nunca o valor.
-- Verificação: 20261223200100_ingestao_fonte_contrato.verify.sql · Reversão: supabase/rollback/20261223200100_ingestao_fonte_contrato.down.sql

create table ingestao.fonte (
  codigo text primary key check (codigo ~ '^[a-z0-9]+$'),
  nome text not null check (btrim(nome) <> ''),
  -- externa = sistema dono; interna = o que o próprio painel mede (nunca é coletada); teste = só no banco descartável.
  tipo text not null default 'externa' check (tipo in ('externa', 'interna', 'teste')),
  url_porta text,
  nome_segredo_vault text,
  estagio text not null default 'aguardando_implantacao'
    check (estagio in ('aguardando_implantacao', 'em_implantacao', 'em_uso')),
  critica boolean not null default false,
  ativa boolean not null default false,
  intervalo_s integer not null default 60 check (intervalo_s between 60 and 3600),
  deslocamento_s integer not null default 0 check (deslocamento_s between 0 and 25 and deslocamento_s % 5 = 0),
  tempo_limite_ms integer not null default 10000 check (tempo_limite_ms between 1000 and 30000),
  -- Data de estreia (Q55): antes dela nada é lido.
  ligada_em timestamptz,
  -- Avisos empurrados (etapas 074 e 076): tipos aceitos (lista explícita, sem curinga) e modo da assinatura.
  tipos_aceitos text[] not null default '{}' check (array_to_string(tipos_aceitos, ',') !~ '\*'),
  modo_assinatura text not null default 'estrito' check (modo_assinatura in ('estrito', 'transicao')),
  transicao_ate date,
  -- 401 ou 403 na porta (etapa 069): alimenta o alerta "Credencial" do painel Sistemas.
  credencial_recusada_em timestamptz,
  atualizado_em timestamptz not null default now(),
  constraint fonte_endereco_seguro check (url_porta is null or url_porta ~ '^https://' or (tipo = 'teste' and url_porta ~ '^http://')),
  constraint fonte_segredo_pelo_nome check (nome_segredo_vault is null or nome_segredo_vault = 'promo360_leitura_' || codigo),
  constraint fonte_ativa_tem_estreia check (not ativa or tipo = 'interna' or ligada_em is not null),
  constraint fonte_interna_sem_porta check (tipo <> 'interna' or (url_porta is null and nome_segredo_vault is null)),
  constraint fonte_transicao_so_com_modo check (transicao_ate is null or modo_assinatura = 'transicao')
);
comment on table ingestao.fonte is 'Um registro por sistema dono. Guarda o nome do segredo no Vault, nunca o valor.';
comment on column ingestao.fonte.nome_segredo_vault is 'Nome do segredo no Vault (promo360_leitura_<fonte>). O valor nunca fica nesta tabela.';
comment on column ingestao.fonte.modo_assinatura is 'estrito = só aviso assinado com carimbo de hora; transicao = aceita também assinatura só do corpo (Q77).';

alter table ingestao.fonte enable row level security;

grant select on table ingestao.fonte to authenticated;
grant select on table ingestao.fonte to service_role;

create policy duas_etapas on ingestao.fonte as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.fonte for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create trigger carimbar_atualizacao before update on ingestao.fonte
  for each row execute function config.carimbar_atualizacao();

create table ingestao.contrato (
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  versao text not null check (versao ~ '^[0-9]+$'),
  -- Nome do esquema em supabase/contratos/ (a regra executável é ingestao.validar_carga).
  esquema text not null check (esquema ~ '^[a-z0-9.-]+$'),
  -- Códigos que a fonte combinou entregar (docs/contratos/indicadores-360/<fonte>.md); vazio = ainda não combinado.
  codigos_esperados text[] not null default '{}',
  vigente_desde date not null,
  vigente_ate date check (vigente_ate is null or vigente_ate >= vigente_desde),
  primary key (fonte, versao)
);
comment on table ingestao.contrato is 'Versão maior do contrato indicadores-360 que cada fonte cumpre e os códigos que combinou entregar.';

alter table ingestao.contrato enable row level security;

grant select on table ingestao.contrato to authenticated;
grant select on table ingestao.contrato to service_role;

create policy duas_etapas on ingestao.contrato as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.contrato for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- Carga inicial: os 17 sistemas donos (espinha, seção 6) e a fonte interna. Todas desligadas.
-- O deslocamento espalha as coletas em degraus de 5 s (etapa 071).
insert into ingestao.fonte (codigo, nome, tipo, nome_segredo_vault, deslocamento_s) values
  ('fast', 'Fast Gravações', 'externa', 'promo360_leitura_fast', 0),
  ('dp', 'Departamento Pessoal', 'externa', 'promo360_leitura_dp', 5),
  ('champions', 'Promo Champions', 'externa', 'promo360_leitura_champions', 10),
  ('finance', 'Promo Finance', 'externa', 'promo360_leitura_finance', 15),
  ('supply', 'Promo Supply', 'externa', 'promo360_leitura_supply', 20),
  ('estoki', 'Estoki', 'externa', 'promo360_leitura_estoki', 25),
  ('loggi', 'Loggi Flow', 'externa', 'promo360_leitura_loggi', 0),
  ('lalamove', 'Lalamove', 'externa', 'promo360_leitura_lalamove', 5),
  ('design', 'Promo Design', 'externa', 'promo360_leitura_design', 10),
  ('gifts', 'Promo Gifts', 'externa', 'promo360_leitura_gifts', 15),
  ('singu', 'Singu', 'externa', 'promo360_leitura_singu', 20),
  ('zapp', 'Zapp', 'externa', 'promo360_leitura_zapp', 25),
  ('hello', 'Hello', 'externa', 'promo360_leitura_hello', 0),
  ('fuxico', 'Fuxico', 'externa', 'promo360_leitura_fuxico', 5),
  ('sentinela', 'Sentinela', 'externa', 'promo360_leitura_sentinela', 10),
  ('visao', 'Visão', 'externa', 'promo360_leitura_visao', 15),
  ('fatorx', 'Fator X', 'externa', 'promo360_leitura_fatorx', 20),
  ('promo360', 'Promo 360 (medição própria)', 'interna', null, 0)
on conflict (codigo) do nothing;

-- Q77: Champions, Gifts, Design e Estoki ainda assinam sem carimbo de hora; aceitos em modo de
-- transição até cada um corrigir. A data de fim é combinada com cada produtor na F5.
update ingestao.fonte set modo_assinatura = 'transicao'
where codigo in ('champions', 'gifts', 'design', 'estoki') and modo_assinatura = 'estrito';

-- Todas cumprem a versão 1, vigente desde a decisão do dono (Q70, 23/12/2026).
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde)
select codigo, '1', 'indicadores-360.v1', date '2026-12-23' from ingestao.fonte where tipo = 'externa'
on conflict (fonte, versao) do nothing;
