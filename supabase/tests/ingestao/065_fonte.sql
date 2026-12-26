-- Etapa 065: ingestao.fonte e ingestao.contrato nascem com as fontes desligadas e só o dono e o
-- desenvolvedor, com as duas etapas, leem.
begin;
set local search_path = extensions, pg_catalog;

select plan(13);

select is((select count(*) from ingestao.fonte where ativa), 0::bigint, 'nenhuma fonte ativa depois da carga inicial');
select is((select count(*) from ingestao.fonte where url_porta is not null or ligada_em is not null), 0::bigint,
          'nenhuma fonte com endereço ou data de estreia');
select is((select count(*) from ingestao.fonte where tipo = 'externa' and nome_segredo_vault <> 'promo360_leitura_' || codigo), 0::bigint,
          'o nome do segredo segue promo360_leitura_<fonte>');
select is(
  (select count(*) from pg_tables where schemaname = 'ingestao' and tablename in ('fonte', 'contrato') and rowsecurity),
  2::bigint, 'RLS ligada nas duas tabelas');
select is(
  (select string_agg(column_name, ', ' order by ordinal_position) from information_schema.columns
   where table_schema = 'ingestao' and table_name = 'fonte'),
  'codigo, nome, tipo, url_porta, nome_segredo_vault, estagio, critica, ativa, intervalo_s, deslocamento_s, tempo_limite_ms, ligada_em, tipos_aceitos, modo_assinatura, transicao_ate, credencial_recusada_em, atualizado_em, cabecalho_da_chave, prefixo_da_chave, cabecalhos_publicos, url_fila, url_tarefas, enderecos_em',
  'colunas de ingestao.fonte: nenhuma guarda chave ou senha (cabecalhos_publicos só aceita valor público)');

select throws_ok($$update ingestao.fonte set ativa = true where codigo = 'fast'$$, '23514', null,
                 'fonte não liga sem data de estreia');
select throws_ok($$update ingestao.fonte set url_porta = 'http://exemplo.invalid/porta' where codigo = 'fast'$$, '23514', null,
                 'endereço sem https é recusado em fonte de verdade');
select throws_ok($$update ingestao.fonte set nome_segredo_vault = 'outro_nome' where codigo = 'fast'$$, '23514', null,
                 'nome de segredo fora da convenção é recusado');
select throws_ok($$update ingestao.fonte set tipos_aceitos = '{*}' where codigo = 'fast'$$, '23514', null,
                 'lista de tipos não aceita curinga');

select teste.criar_personagens();
select teste.entrar('leitor_com');
select is((select count(*) from ingestao.fonte), 0::bigint, 'leitor comum lê 0 fontes');
select teste.sair();
select teste.entrar('aal1');
select is((select count(*) from ingestao.fonte), 0::bigint, 'sem a segunda etapa ninguém lê');
select teste.sair();
select teste.entrar('master');
select is((select count(*) from ingestao.fonte), 18::bigint, 'master com as duas etapas lê as 18 fontes');
select is((select count(*) from ingestao.contrato), 17::bigint, 'master lê os 17 contratos');
select teste.sair();

select * from finish();
rollback;
