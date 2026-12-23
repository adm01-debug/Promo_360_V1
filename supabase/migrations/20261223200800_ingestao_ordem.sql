-- Etapa 072 · lote F3-1 · item repetido não conta duas vezes e item mais velho não sobrescreve o mais
-- novo. O kit de eventos não garante ordem e repete entregas (1 a 32 minutos): o desempate é sempre
-- gerado_em. Chave de idempotência: fonte + código + recorte + período.
-- Verificação: 20261223200800_ingestao_ordem.verify.sql · Reversão: supabase/rollback/20261223200800_ingestao_ordem.down.sql

create table ingestao.ultimo_aplicado (
  -- md5 de fonte | código | recorte | período: uma linha por chave de idempotência.
  chave uuid primary key,
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  -- Fim do período (para a limpeza soltar chaves de período antigo; etapa 083).
  periodo_fim date,
  gerado_em timestamptz not null
);
comment on table ingestao.ultimo_aplicado is 'O gerado_em mais novo já aceito por chave de idempotência (fonte + código + recorte + período).';

create index ultimo_aplicado_periodo_fim on ingestao.ultimo_aplicado (periodo_fim);

alter table ingestao.ultimo_aplicado enable row level security;

grant select on table ingestao.ultimo_aplicado to authenticated;
grant select on table ingestao.ultimo_aplicado to service_role;

create policy duas_etapas on ingestao.ultimo_aplicado as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.ultimo_aplicado for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

-- Completa o mínimo da etapa 070. Devolve:
--   aplicar     gerado_em mais novo que o já aceito (ou chave nova): registra e deixa entrar;
--   repetido    mesmo gerado_em: ignorado em silêncio;
--   mais_velho  gerado_em anterior ao já aceito: vai para ingestao.rejeitado (mais_velho_que_aplicado).
create or replace function ingestao.deve_aplicar(p_fonte text, p_codigo text, p_recorte jsonb, p_periodo jsonb, p_gerado_em timestamptz)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_chave uuid;
  v_entrou boolean;
  v_atual timestamptz;
begin
  if p_gerado_em is null then
    raise exception 'gerado_em é obrigatório para decidir a ordem';
  end if;
  v_chave := md5(p_fonte || '|' || p_codigo || '|' || coalesce(p_recorte::text, '') || '|' || coalesce(p_periodo::text, ''))::uuid;

  insert into ingestao.ultimo_aplicado as u (chave, fonte, periodo_fim, gerado_em)
  values (v_chave, p_fonte, ingestao.dia_do_periodo(p_periodo ->> 'fim'), p_gerado_em)
  on conflict (chave) do update set gerado_em = excluded.gerado_em
    where u.gerado_em < excluded.gerado_em
  returning true into v_entrou;
  if v_entrou then
    return 'aplicar';
  end if;

  select u.gerado_em into v_atual from ingestao.ultimo_aplicado u where u.chave = v_chave;
  return case when v_atual = p_gerado_em then 'repetido' else 'mais_velho' end;
end;
$$;
comment on function ingestao.deve_aplicar(text, text, jsonb, jsonb, timestamptz) is
  'Idempotência e ordem: aplicar (mais novo), repetido (mesmo gerado_em) ou mais_velho. Registra o gerado_em aceito em ingestao.ultimo_aplicado.';
