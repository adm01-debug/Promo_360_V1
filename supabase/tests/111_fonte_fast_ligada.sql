-- Etapa 111: o fast entra na conta de `api.situacao_do_motor` quando a fonte é ligada.
-- A migration 20270115000000_fonte_fast só liga a fonte se o segredo `promo360_leitura_fast` estiver no
-- Vault, e banco novo (descartável, instalação limpa) não tem esse segredo. Sem forçar a ligação aqui, a
-- prova passava só no computador de quem já tinha o segredo, e reprovava em banco novo.
begin;
set local search_path = extensions, pg_catalog;

select plan(2);

select teste.criar_personagens();
select teste.entrar('leitor_sem');

select is(
  (select count(*)::integer from ingestao.fonte where ligada_em is not null and codigo <> 'promo360'),
  0, 'sem o segredo no Vault a fonte fast nasce desligada');

select teste.sair();

update ingestao.fonte
   set ativa = true, ligada_em = coalesce(ligada_em, now()), atualizado_em = now()
 where codigo = 'fast';

select teste.entrar('leitor_sem');

select is(
  (select fontes_ligadas || ' · ' || (avaliado_em is null or avaliado_em <= now())::text
     from api.situacao_do_motor()),
  '1 · true', 'ligada a fonte fast, o motor conta uma fonte ligada');

select teste.sair();
select * from finish();
rollback;
