-- Etapa 094 · lote F4-2 · alerta.regra: as regras de alerta das fichas, com tipo, canal, nível e limite ajustável.
-- Tipo, canal, nível e o primeiro número do limite são lidos do texto livre das fichas pelo gerador
-- (scripts/gerar-catalogo.ts, função classificarAlerta); o limite fica em config.limite_alerta. A ligação
-- regra → indicador que ela vigia não está nas fichas: vem de docs/paineis/catalogo/atributos.json. Regra
-- sem indicador fica cadastrada e não é avaliada. Regra de nível pessoa nasce atrás da chave jurídica, desligada.
-- Verificação: 20261225101100_alerta_regra.verify.sql · Reversão: supabase/rollback/20261225101100_alerta_regra.down.sql

create table alerta.regra (
  codigo text primary key check (codigo ~ '^A-P[0-9]{2}-G[0-9]+-[0-9]{2}$'),
  painel integer not null check (painel between 1 and 13),
  grupo text,
  nome text not null,
  texto_regra text not null,
  tipo text not null check (tipo in ('limite_simples', 'segundo_sinal', 'horario', 'zona', 'repeticao')),
  -- Indicador que a regra vigia. Nulo = ainda não ligada a um número: cadastrada, mas não avaliada.
  indicador text references medida.indicador (codigo),
  comparacao text not null default 'maior' check (comparacao in ('maior', 'maior_igual', 'menor', 'menor_igual')),
  -- Tempo que a condição tem de se manter antes de abrir a ocorrência (ex.: 30 minutos na ficha 01).
  confirmacao_min integer check (confirmacao_min > 0),
  segundo_sinal_texto text,
  quando_avisar text not null check (quando_avisar in ('na_hora', 'resumo_8h', 'so_painel', 'lista_presenca')),
  condicao_na_hora text,
  nivel text not null default 'setor' check (nivel in ('setor', 'posto', 'pessoa')),
  chave_juridica text references config.chave (codigo),
  seguranca_fisica boolean not null default false,
  -- Grupo de config.destinatario_aviso que recebe o aviso desta regra.
  grupo_destinatario text not null default 'dono',
  ativa boolean not null default true,
  constraint regra_pessoa_atras_de_chave check (nivel <> 'pessoa' or chave_juridica is not null)
);
comment on table alerta.regra is 'Regras de alerta das 13 fichas. O limite de cada uma fica em config.limite_alerta; regra de nível pessoa só roda com a chave jurídica ligada.';
create index regra_painel on alerta.regra (painel) where ativa;
create index regra_indicador on alerta.regra (indicador) where indicador is not null;

alter table alerta.regra enable row level security;
grant select on table alerta.regra to authenticated;
grant select on table alerta.regra to service_role;
create policy duas_etapas on alerta.regra as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
-- Regra de nível pessoa só aparece para o master.
create policy leitura_por_painel on alerta.regra for select to authenticated
  using (acesso.pode_ver_painel(painel) and (nivel <> 'pessoa' or acesso.eh_master()));
