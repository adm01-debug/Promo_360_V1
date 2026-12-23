-- Desfaz 20261223200800_ingestao_ordem.sql. PERDE a memória de idempotência: depois de reverter, um
-- item repetido ou fora de ordem volta a entrar. ingestao.deve_aplicar volta ao mínimo da etapa 070.
create or replace function ingestao.deve_aplicar(p_fonte text, p_codigo text, p_recorte jsonb, p_periodo jsonb, p_gerado_em timestamptz)
returns text
language plpgsql
set search_path = ''
as $$
begin
  return 'aplicar';
end;
$$;
comment on function ingestao.deve_aplicar(text, text, jsonb, jsonb, timestamptz) is
  'Diz se o item deve entrar: aplicar, repetido ou mais_velho. Mínimo da etapa 070 (sempre aplicar); a etapa 072 completa.';
drop table if exists ingestao.ultimo_aplicado;
