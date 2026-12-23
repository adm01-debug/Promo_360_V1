-- Etapa 061 · os oito personagens da suíte de acesso existem como a matriz supõe.
-- A definição fica em supabase/tests/_apoio/personagens.sql (só no banco descartável; nomes fictícios).
begin;
set local search_path = extensions, pg_catalog;
select plan(10);

select teste.criar_personagens();

select is(array_length(teste.personagens(), 1), 8, 'são oito personagens');
select is(
  (select count(*) from acesso.usuario where id in (select teste.personagem(p) from unnest(teste.personagens()) p)),
  6::bigint, 'seis contas (sem_sessao não tem conta; aal1 é a conta da leitora com permissão, sem a segunda etapa)');
select is(teste.personagem('aal1'), teste.personagem('leitor_com'), 'aal1 e leitor_com são a mesma conta: só a segunda etapa muda');
select results_eq(
  $$ select perfil_codigo, count(*) from acesso.usuario group by 1 order by 1 $$,
  $$ values ('dev', 1::bigint), ('leitor', 4::bigint), ('master', 1::bigint) $$, 'um dono, um desenvolvedor e quatro leitores');
select is((select count(*) from acesso.permissao_painel where usuario_id = teste.personagem('leitor_sem')), 0::bigint, 'leitor_sem não tem painel liberado');
select is((select array_agg(painel) from acesso.permissao_painel where usuario_id = teste.personagem('leitor_com')), array[7], 'leitor_com tem só o painel 7');
select is(
  (select array_agg(painel order by painel) from acesso.permissao_painel where usuario_id = teste.personagem('coordenador')),
  array[2, 3], 'coordenador tem os painéis 2 e 3');
select is((select eh_coordenador_comercial from acesso.usuario where id = teste.personagem('coordenador')), true, 'coordenador tem a marca de Coordenador Comercial');
select is((select ativo from acesso.usuario where id = teste.personagem('inativo')), false, 'inativo está com a conta desativada');
select is(
  (select count(*) from nucleo.pessoa_ref where nome_exibicao !~ '^Personagem Fictício '),
  0::bigint, 'toda pessoa da suíte tem nome obviamente fictício');

select * from finish();
rollback;
