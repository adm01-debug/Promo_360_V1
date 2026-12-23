-- Etapa 055: as RPCs api.admin_* (única porta de escrita da administração).
begin;
set local search_path = extensions, pg_catalog;
select plan(21);

select teste.criar_personagens();

-- Mais de 100 linhas de histórico, para provar o teto de página das leituras.
insert into config.limite_alerta (regra_codigo, nome_limite, valor, fonte)
select 'A-P07-G0-03', 'limite de teste ' || n, n, 'teste' from generate_series(1, 120) n;

-- Chama cada RPC com todos os argumentos nulos e devolve as que NÃO responderam 42501.
-- Como a prova de autorização é a primeira instrução, quem não pode recebe 42501 antes de qualquer outra coisa.
create function pg_temp.rpcs_sem_42501() returns text
language plpgsql
as $$
declare
  f record;
  v_fora text[] := '{}';
begin
  for f in select p.proname, p.pronargs from pg_proc p
           where p.pronamespace = 'api'::regnamespace and p.proname like 'admin\_%' order by 1 loop
    begin
      execute format('select count(*) from api.%I(%s)', f.proname,
                     array_to_string(array_fill('null'::text, array[f.pronargs]), ', '));
      v_fora := v_fora || (f.proname || ' (executou)');
    exception
      when insufficient_privilege then null;
      when others then v_fora := v_fora || (f.proname || ' (' || sqlstate || ')');
    end;
  end loop;
  return array_to_string(v_fora, ', ');
end;
$$;

select is(
  (select count(*) from pg_proc where pronamespace = 'api'::regnamespace and proname like 'admin\_%'),
  18::bigint, 'são 18 RPCs api.admin_*');

select teste.entrar('leitor_com');
select is(pg_temp.rpcs_sem_42501(), '', 'leitor em aal2 recebe 42501 em cada uma das 18 RPCs');
select teste.sair();
select teste.entrar_como(teste.personagem('master'), 'aal1');
select is(pg_temp.rpcs_sem_42501(), '', 'master em aal1 recebe 42501 em todas');
select teste.sair();
select teste.entrar('inativo');
select is(pg_temp.rpcs_sem_42501(), '', 'conta desativada recebe 42501 em todas');
select teste.sair();

-- Dev: administra parâmetros; não libera painel, não liga nem desliga chave, não define meta.
select teste.entrar('dev');
select lives_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', '45', 'teste do dev') $$, 'dev chama api.admin_definir_parametro com sucesso');
select throws_ok(format($$ select api.admin_liberar_painel(%L, 7, 'teste') $$, teste.personagem('leitor_sem')), '42501', null, 'dev recebe 42501 em api.admin_liberar_painel');
select throws_ok($$ select api.admin_ligar_chave('pessoa_onde_esteve', 'x', current_date, 'x', 'x', current_date, 'teste') $$, '42501', null, 'dev recebe 42501 em api.admin_ligar_chave');
select throws_ok($$ select api.admin_desligar_chave('pessoa_onde_esteve', 'teste') $$, '42501', null, 'Q74: dev recebe 42501 em api.admin_desligar_chave');
select throws_ok($$ select api.admin_definir_meta('P07.F2.I03', 'kpi', '2027-T1', null, 10, 'teste') $$, '42501', null, 'dev recebe 42501 em api.admin_definir_meta');
select is(
  (select count(*) from api.admin_historico(100, 0, 'config.meta')), 0::bigint, 'Q73: o dev não vê histórico de meta');
select teste.sair();

select teste.entrar('master');
select throws_like(
  format($$ select api.admin_liberar_painel(%L, 3, 'teste') $$, teste.personagem('leitor_sem')),
  '%painel 3 (Rentabilidade)%', 'liberar o painel 3 a leitor sem a marca é recusado');
select lives_ok(format($$ select api.admin_marcar_coordenador_comercial(%L, true, 'promovido no teste') $$, teste.personagem('leitor_sem')), 'master marca o Coordenador Comercial');
select lives_ok(format($$ select api.admin_liberar_painel(%L, 3, 'teste') $$, teste.personagem('leitor_sem')), 'depois da marca, liberar o painel 3 é aceito');
select throws_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', '50', '  ') $$, '22023', null, 'escrita sem motivo falha');
select lives_ok($$ select api.admin_definir_parametro('sessao.inatividade_min', '50', 'com motivo') $$, 'com motivo, grava');
select is(
  (select motivo from api.admin_historico(1, 0, 'config.parametro')), 'com motivo', 'o histórico mostra o texto do motivo');
select is((select count(*) from api.admin_historico(1000, 0, null)), 100::bigint, 'api.admin_historico nunca devolve mais de 100 linhas');
select lives_ok($$ select api.admin_definir_meta('P07.F2.I03', 'kpi', '2027-T1', null, null, 'meta em branco') $$, 'master define meta em branco ([SUA META])');
select lives_ok(format($$ select api.admin_registrar_troca_autenticador(%L, 'identidade conferida por telefone') $$, teste.personagem('leitor_com')), 'master registra a troca do autenticador');
select results_eq(
  format($$ select estado, atendido_por from api.admin_pedidos_recuperacao(10, 0) where usuario_id = %L $$, teste.personagem('leitor_com')),
  format($$ values ('atendido', %L::uuid) $$, teste.personagem('master')), 'o pedido aparece como atendido, por quem');
select is(
  (select paineis from api.admin_usuarios(100, 0) where usuario_id = teste.personagem('leitor_sem')),
  array[3], 'api.admin_usuarios mostra o que cada um tem liberado');
select teste.sair();

select * from finish();
rollback;
