-- Desfaz 20261223201300_ingestao_mapa_chave.sql. PERDE as ligações de chave informadas.
-- ingestao.recorte_resolvido volta ao mínimo da etapa 070 (não resolve chave nenhuma).
drop function if exists ingestao.recorte_resolvido(text, jsonb);
create function ingestao.recorte_resolvido(p_fonte text, p_recorte jsonb) returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'empresa', p_recorte -> 'empresa', 'setor', p_recorte -> 'setor', 'pessoa', p_recorte -> 'pessoa',
    'cliente', p_recorte -> 'cliente', 'ramo', p_recorte -> 'ramo', 'produto', p_recorte -> 'produto');
$$;
comment on function ingestao.recorte_resolvido(text, jsonb) is
  'Recorte com as seis chaves do contrato. Mínimo da etapa 070; a etapa 079 resolve as chaves pelo mapa.';
revoke execute on function ingestao.recorte_resolvido(text, jsonb) from public;
drop function if exists ingestao.resolver_chave(text, text, text);
drop function if exists ingestao.dono_da_chave(text);
drop table if exists ingestao.mapa_chave;
