-- E093: cada perfil, com usuário próprio, do menu à troca do autenticador (etapas 050, 058 e 062).
-- Roda numa transação só e desfaz tudo ao terminar.
begin;
set local search_path = extensions, pg_catalog;
select plan(26);

select teste.criar_personagens();

-- ───────── o que o menu de cada perfil recebe do banco ─────────
-- src/auth/permissoes.ts monta o menu a partir exatamente desta resposta.
select teste.entrar('master');
select results_eq(
  $$ select perfil, paineis, dados_sensiveis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values ('master'::text, array[1,2,3,4,5,6,7,8,9,10,11,12,13], array['advertencia','margem','motivo_medico','salario'], true, true) $$,
  'dono: os 13 painéis, os dados sensíveis e a administração');
select teste.entrar('dev');
select results_eq(
  $$ select perfil, paineis, dados_sensiveis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values ('dev'::text, array[13], array[]::text[], true, true) $$,
  'desenvolvedor: Sistemas e a administração, sem dado sensível');
select teste.entrar('coordenador');
select results_eq(
  $$ select perfil, paineis, dados_sensiveis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values ('leitor'::text, array[2,3], array['margem'], false, true) $$,
  'coordenador: os painéis 2 e 3 e a margem, sem administração');
select teste.entrar('leitor_com');
select results_eq(
  $$ select perfil, paineis, dados_sensiveis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values ('leitor'::text, array[7], array[]::text[], false, true) $$,
  'leitor com liberação: só o painel 7');
select teste.entrar('leitor_sem');
select results_eq(
  $$ select perfil, paineis, dados_sensiveis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values ('leitor'::text, array[]::integer[], array[]::text[], false, true) $$,
  'leitor sem liberação: nenhum painel e sem administração');
select teste.entrar('inativo');
select results_eq(
  $$ select paineis, dados_sensiveis, pode_administrar, ativo from api.minhas_permissoes() $$,
  $$ values (array[]::integer[], array[]::text[], false, false) $$,
  'conta desativada: nada liberado e avisada como desativada');
select teste.entrar('aal1');
select is_empty($$ select * from api.minhas_permissoes() $$, 'só com a senha: nenhuma permissão');
select teste.entrar('sem_sessao');
select throws_ok($$ select * from api.minhas_permissoes() $$, '42501', null, 'sem entrar: negado');

-- ───────── quem não administra é negado no banco, e nada muda ─────────
select teste.entrar('leitor_com');
select throws_ok(format($$ select api.admin_liberar_painel(%L, 1, 'tentativa') $$, teste.personagem('leitor_com')), '42501', null,
  'leitor não libera painel para si');
select throws_ok(format($$ select api.admin_registrar_troca_autenticador(%L, 'tentativa') $$, teste.personagem('leitor_com')), '42501', null,
  'leitor não atende pedido de troca');
select teste.entrar('dev');
select throws_ok(format($$ select api.admin_liberar_painel(%L, 1, 'tentativa') $$, teste.personagem('dev')), '42501', null,
  'desenvolvedor não libera painel (escrita do dono)');
select teste.sair();
select is((select array_agg(painel::integer order by painel) from acesso.permissao_painel
            where usuario_id in (teste.personagem('leitor_com'), teste.personagem('dev'))), array[7],
  'as tentativas negadas não mudaram as liberações');

-- ───────── permissão retirada com a sessão aberta ─────────
select teste.entrar('master');
select lives_ok(format($$ select api.admin_revogar_painel(%L, 7, 'revisão de acesso') $$, teste.personagem('leitor_com')), 'dono retira o painel 7');
select teste.entrar('leitor_com');
select is((select paineis from api.minhas_permissoes()), array[]::integer[], 'a mesma sessão já não recebe o painel retirado');

-- ───────── troca do autenticador: pede só com a senha, a administração atende ─────────
select teste.entrar_como(teste.personagem('leitor_com'), 'aal1');
select lives_ok($$ select api.pedir_troca_autenticador() $$, 'leitor pede a troca só com a senha');
select lives_ok($$ select api.pedir_troca_autenticador() $$, 'pedir de novo não falha');
select teste.entrar_como(teste.personagem('coordenador'), 'aal1');
select api.pedir_troca_autenticador();
select teste.entrar('dev');
select is((select count(*) from api.admin_pedidos_recuperacao(100, 0) where estado = 'aberto'), 2::bigint,
  'desenvolvedor vê um pedido aberto por pessoa');
select lives_ok(format($$ select api.admin_registrar_troca_autenticador(%L, 'identidade conferida em pessoa') $$, teste.personagem('coordenador')),
  'desenvolvedor atende um pedido');
select teste.entrar('master');
select lives_ok(format($$ select api.admin_registrar_troca_autenticador(%L, 'identidade conferida por telefone') $$, teste.personagem('leitor_com')),
  'dono atende o outro');

-- Atendido uma vez: o segundo atendimento (repetido, ou de quem ficou com a tela antiga) é recusado.
select teste.entrar('dev');
select throws_ok(format($$ select api.admin_registrar_troca_autenticador(%L, 'de novo') $$, teste.personagem('leitor_com')), '22023',
  'este pedido já foi atendido; para outra troca, a pessoa registra um novo pedido', 'o mesmo pedido não é atendido duas vezes');
select teste.sair();
select results_eq(
  format($$ select estado, atendido_por from acesso.pedido_recuperacao where usuario_id = %L $$, teste.personagem('leitor_com')),
  format($$ values ('atendido', %L::uuid) $$, teste.personagem('master')),
  'fica um atendimento só, de quem atendeu primeiro');
select results_eq(
  format($$ select autor_id, autor_perfil, valor_anterior ->> 'estado', valor_novo ->> 'estado', motivo, quando is not null
             from config.historico_alteracao
            where tabela = 'acesso.pedido_recuperacao' and operacao = 'UPDATE' and valor_novo ->> 'usuario_id' = %L $$, teste.personagem('leitor_com')),
  format($$ values (%L::uuid, 'master', 'aberto', 'atendido', 'identidade conferida por telefone', true) $$, teste.personagem('master')),
  'o histórico guarda autor, data, valor anterior e motivo');
select ok(exists (select 1 from pg_locks where locktype = 'advisory' and pid = pg_backend_pid()),
  'o atendimento segura a trava da pessoa até o fim da transação');

-- Novo pedido depois do atendimento volta a poder ser atendido.
select teste.entrar_como(teste.personagem('leitor_com'), 'aal1');
select lives_ok($$ select api.pedir_troca_autenticador() $$, 'a pessoa perde o autenticador outra vez e pede');
select teste.entrar('dev');
select lives_ok(format($$ select api.admin_registrar_troca_autenticador(%L, 'identidade conferida em pessoa') $$, teste.personagem('leitor_com')),
  'o novo pedido é atendido');
-- Sem pedido algum, o registro direto continua valendo (a pessoa nunca teve atendimento).
select lives_ok(format($$ select api.admin_registrar_troca_autenticador(%L, 'celular perdido, avisado por ligação') $$, teste.personagem('leitor_sem')),
  'primeiro registro sem pedido continua aceito');
select teste.sair();

select * from finish();
rollback;
