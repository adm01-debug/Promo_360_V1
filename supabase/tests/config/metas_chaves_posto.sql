-- Etapas 052, 053 e 054: metas, limites, destinatários, chaves jurídicas e regra de posto.
begin;
set local search_path = extensions, pg_catalog;
select plan(27);

select teste.criar_personagens();

-- 052
select throws_ok(
  $$ insert into config.meta (indicador_codigo, tipo, periodo) values ('abc', 'kpi', '2027-T1') $$,
  '23514', null, '052: indicador_codigo fora do formato falha (23514)');
select lives_ok(
  $$ insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P07.F2.I03', 'kpi', '2027-T1', null) $$,
  '052: P07.F2.I03 com valor nulo ([SUA META]) é aceito');
select throws_ok(
  $$ insert into config.destinatario_aviso (grupo, papel, canal, modo) values ('teste', 'dono', 'email', 'imediato') $$,
  '23514', null, '052: destinatário imediato por e-mail falha (23514)');
select lives_ok(
  $$ insert into config.destinatario_aviso (grupo, papel, canal, modo) values ('teste', 'dono', 'email', 'resumo_8h') $$,
  '052: resumo das 8h por e-mail é aceito');
select throws_ok(
  $$ insert into config.destinatario_aviso (grupo, papel, canal, modo, ordem) values ('teste', 'ti', 'whatsapp', 'imediato', 2) $$,
  '23514', null, '052/Q78: substituto (ordem 2) sem prazo de escalonamento falha');
select lives_ok(
  format($$ insert into config.destinatario_aviso (grupo, pessoa_id, canal, modo, ordem, escalona_apos_min)
            values ('risco_de_furto', (select pessoa_id from acesso.usuario where id = %L), 'whatsapp', 'imediato', 2, 10) $$, teste.personagem('leitor_com')),
  '052/Q78: substituto cadastrado por pessoa, com escalonamento em 10 min');
insert into config.meta (indicador_codigo, tipo, periodo, valor, origem) values ('P02.F1.I01', 'kpi', '2027-T1', 100, 'champions');
select throws_like(
  $$ update config.meta set valor = 200 where origem = 'champions' $$,
  '%metas comerciais vêm do Champions%', '052: alterar o valor de meta do Champions falha com a mensagem do gatilho');
insert into config.limite_alerta (regra_codigo, nome_limite, valor, fonte) values ('A-P07-G0-03', 'limite de teste', 3, 'teste');
select is(
  (select count(distinct tabela) from config.historico_alteracao where tabela in ('config.meta', 'config.limite_alerta', 'config.destinatario_aviso')),
  3::bigint, '052: alteração em cada uma das três tabelas gera linha no histórico');
select teste.entrar('leitor_com');
select is((select count(*) from config.destinatario_aviso), 0::bigint, '052: leitor em aal2 lê 0 linhas de config.destinatario_aviso');
select is((select count(*) from config.meta), 0::bigint, '052: e 0 linhas de config.meta');
select teste.sair();
select teste.entrar('dev');
select is((select count(*) from config.meta), 0::bigint, '052/Q73: o dev não lê meta (número de negócio)');
select cmp_ok((select count(*) from config.destinatario_aviso), '>=', 4::bigint, '052: o dev lê os destinatários (administração)');
select teste.sair();

-- 053
select is((select count(*) from config.chave), 8::bigint, '053: oito chaves jurídicas (espinha, seção 6)');
select is((select count(*) from config.chave where ligada), 0::bigint, '053: nenhuma nasce ligada');
select throws_ok($$ update config.chave set ligada = true $$, '23514', null, '053: ligar sem parecer e termo falha (23514)');
select is(config.chave_ligada('nao_existe'), false, '053: chave desconhecida devolve falso');
select teste.entrar('master');
select throws_ok($$ update config.chave set ligada = false $$, '42501', null, '053: update direto como authenticated falha (42501)');
select lives_ok(
  $$ select api.admin_ligar_chave('pessoa_onde_esteve', 'pasta jurídica, parecer de teste', date '2027-01-10', 'Advogada Fictícia', 'termo de teste', date '2027-01-11', 'teste de ligar') $$,
  '053: master liga a chave com parecer e termo');
select is(config.chave_ligada('pessoa_onde_esteve'), true, '053: chave_ligada passa a verdadeiro');
select teste.sair();

-- 054 (com a chave pessoa_onde_esteve ligada acima)
select is((select count(*) from config.regra_posto), 0::bigint, '054: config.regra_posto nasce vazia');
select throws_ok(
  $$ insert into config.regra_posto (setor_id, zonas_validas) values ('bbbbbbbb-0000-4000-8000-000000000001', '{banheiro}') $$,
  '23514', null, '054: zonas_validas com banheiro falha (23514)');
insert into config.regra_posto (setor_id, sinais_em_posto, alerta_apos_min, detalhe_onde_esteve, vigente_de)
values ('bbbbbbbb-0000-4000-8000-000000000001', '{computador}', 20, true, date '2026-01-01');
select results_eq(
  format($$ select origem, alerta_apos_min, detalhe_onde_esteve from config.regra_posto_vigente((select pessoa_id from acesso.usuario where id = %L), date '2027-01-04') $$, teste.personagem('leitor_com')),
  $$ values ('setor', 20, true) $$, '054: sem exceção, vale a regra do setor');
insert into config.excecao_pessoa (pessoa_id, alerta_apos_min, motivo, vigente_de)
select pessoa_id, 45, 'exceção de teste', date '2026-01-01' from acesso.usuario where id = teste.personagem('leitor_com');
select results_eq(
  format($$ select origem, alerta_apos_min, sinais_em_posto from config.regra_posto_vigente((select pessoa_id from acesso.usuario where id = %L), date '2027-01-04') $$, teste.personagem('leitor_com')),
  $$ values ('excecao', 45, '{computador}'::text[]) $$, '054: com exceção própria, vale a exceção (o que ela não diz herda do setor)');
select is(
  (select count(*) from config.regra_posto_vigente('00000000-0000-0000-0000-000000000000', date '2027-01-04')),
  0::bigint, '054: pessoa sem regra: a função não devolve linha');
update config.regra_posto set alerta_apos_min = 25;
select is(
  (select valor_anterior ->> 'alerta_apos_min' from config.historico_alteracao where tabela = 'config.regra_posto' and operacao = 'UPDATE'),
  '20', '054: alteração de regra gera linha no histórico com o valor anterior');

-- 053/054: desligando a chave, o detalhe "onde esteve" volta a ser recusado, e o histórico guarda as duas ações.
select teste.entrar('master');
select api.admin_desligar_chave('pessoa_onde_esteve', 'teste de desligar');
select teste.sair();
select throws_like(
  $$ insert into config.regra_posto (setor_id, detalhe_onde_esteve) values ('bbbbbbbb-0000-4000-8000-000000000001', true) $$,
  '%chave jurídica pessoa_onde_esteve%', '054: detalhe_onde_esteve = true com a chave desligada falha com a mensagem do gatilho');
select results_eq(
  $$ select motivo, autor_perfil from config.historico_alteracao where tabela = 'config.chave' and registro = 'pessoa_onde_esteve' and operacao = 'UPDATE' order by id $$,
  $$ values ('teste de ligar', 'master'), ('teste de desligar', 'master') $$,
  '053: ligar e desligar geram duas linhas no histórico, com autor');

select * from finish();
rollback;
