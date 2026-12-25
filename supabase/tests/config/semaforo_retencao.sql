-- Etapas 059 e 060: cor do semáforo, envelhecimento do amarelo, retenção e uso do banco.
begin;
set local search_path = extensions, pg_catalog;
select plan(20);

select teste.criar_personagens();

-- 059
select is(config.calcular_cor(false, null, 10, 'maior_melhor', 10, false, false), 'cinza'::config.cor, '059: sem dado é cinza');
select is(
  (select count(*) from unnest(array[null, 0, 5, 10, 20]::numeric[]) v, unnest(array[null, 0, 10]::numeric[]) m,
        unnest(array['maior_melhor', 'menor_melhor', null]) s, unnest(array[null, 0, 10]::numeric[]) t,
        unnest(array[true, false]) c, unnest(array[true, false]) a
   where config.calcular_cor(false, v, m, s, t, c, a) = 'verde'),
  0::bigint, '059: varredura de 540 combinações sem dado: nenhuma devolve verde');
select is(config.calcular_cor(true, 12, 10, 'maior_melhor', 10, true, false), 'vermelho'::config.cor, '059: crítico aberto com valor dentro da meta é vermelho');
select is(config.calcular_cor(true, 12, 10, 'maior_melhor', 10, false, false), 'verde'::config.cor, '059: dentro da meta e sem crítico é verde');
select is(config.calcular_cor(true, 12, 10, 'maior_melhor', 10, false, true), 'amarelo'::config.cor, '059: dentro da meta com alerta em tratamento é amarelo');
select is(config.calcular_cor(true, 9.5, 10, 'maior_melhor', 10, false, false), 'amarelo'::config.cor, '059: fora da meta dentro da tolerância é amarelo');
select is(config.calcular_cor(true, 8, 10, 'maior_melhor', 10, false, false), 'vermelho'::config.cor, '059: além da tolerância é vermelho');
select is(config.calcular_cor(true, 10.5, 10, 'menor_melhor', 10, false, false), 'amarelo'::config.cor, '059: sentido menor_melhor: 5% acima da meta é amarelo');
select is(config.calcular_cor(true, 8, null, 'maior_melhor', 10, false, false), 'cinza'::config.cor, '059: meta em branco ([SUA META]) sem crítico é cinza');
-- Janeiro de 2027: 4 é segunda, 8 é sexta, 11 é segunda.
select is(
  config.amarelo_venceu(timestamptz '2027-01-04 10:00 America/Sao_Paulo', timestamptz '2027-01-11 10:00 America/Sao_Paulo'),
  true, '059: amarelo desde segunda, agora na segunda seguinte: venceu');
select is(
  config.amarelo_venceu(timestamptz '2027-01-04 10:00 America/Sao_Paulo', timestamptz '2027-01-08 10:00 America/Sao_Paulo'),
  false, '059: na sexta da mesma semana: ainda não venceu');
select is(
  (select count(*) from config.parametro where chave like 'semaforo.%' and btrim(fonte) <> ''),
  4::bigint, '059: os quatro parâmetros do semáforo existem com fonte');

-- 060
-- O prazo de medida.rodada (F4) é conferido no teste da etapa 092.
-- O de alerta.sinal_critico (F4), na verificação da etapa 106.
select is((select count(*) from config.politica_retencao where btrim(fonte) <> '' and objeto not in ('medida.rodada', 'alerta.sinal_critico')), 14::bigint, '060: sete objetos com política de retenção, mais sete da limpeza da ingestão (etapa 083), todos com fonte');
select is((select manter_dias from config.politica_retencao where objeto = 'acesso.registro_acesso'), 1825, '060: registro de acesso guardado por 1825 dias');
update config.politica_retencao set manter_dias = 20 where objeto = 'ingestao.execucao_coleta';
select is(
  (select valor_anterior ->> 'manter_dias' from config.historico_alteracao where tabela = 'config.politica_retencao' and operacao = 'UPDATE' and valor_novo ->> 'manter_dias' = '20'),
  '36500', '060: alteração de uma linha gera histórico');
select teste.entrar('leitor_com');
select throws_ok($$ select * from config.uso_do_banco() $$, '42501', null, '060: leitor recebe 42501 em config.uso_do_banco()');
select is((select count(*) from config.politica_retencao), 0::bigint, '060: leitor lê 0 linhas da política de retenção');
select teste.sair();
select teste.entrar('master');
select is((select count(*) from config.uso_do_banco()), 10::bigint, '060: uso_do_banco() devolve o total e uma linha por esquema');
select cmp_ok((select bytes from config.uso_do_banco() where esquema = 'total'), '>', 0::bigint, '060: o total é maior que zero');
select teste.sair();
select is((select valor from config.parametro where chave = 'banco.teto_mb'), '500'::jsonb, '060: banco.teto_mb = 500 (Q69)');

select * from finish();
rollback;
