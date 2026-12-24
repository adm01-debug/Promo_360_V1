-- Etapa 094: as regras de alerta das fichas no banco.
begin;
set local search_path = extensions, pg_catalog;
select plan(12);
select teste.criar_personagens();

select is((select count(*)::integer from alerta.regra), 274, '274 regras (165 das listas de alertas + 109 dos grupos das fichas 11 e 12)');
select is((select count(*)::integer from alerta.regra where painel in (11, 12)), 109, '109 regras das fichas 11 e 12');
select is((select count(*)::integer from alerta.regra where tipo is null or quando_avisar is null), 0, 'nenhuma regra sem tipo ou sem quando_avisar');
select is((select count(*)::integer from alerta.regra r
           where r.texto_regra ~ '[0-9]' and not exists (select 1 from config.limite_alerta l where l.regra_codigo = r.codigo)), 0,
          'toda regra com número tem linha em config.limite_alerta');
select is((select count(*)::integer from config.limite_alerta l where not exists (select 1 from alerta.regra r where r.codigo = l.regra_codigo)), 0,
          'nenhum limite órfão (sem regra)');
select is((select string_agg(nome, ' · ' order by codigo) from alerta.regra where seguranca_fisica),
          'Máquina de gravação em uso sem operador · Acionamento de pânico', 'as duas regras de segurança física');
select is((select count(*)::integer from alerta.regra where grupo like 'Individual%' and chave_juridica = 'tempo_fora_por_pessoa' and nivel = 'pessoa'), 7,
          'as 7 regras do grupo Individual da ficha 12 estão atrás da chave jurídica');
select is((select count(*)::integer from alerta.regra r join config.chave c on c.codigo = r.chave_juridica where c.ligada), 0,
          'e a chave nasce desligada');
select is((select valor::text || ' ' || unidade || ' ' || estado from config.limite_alerta where regra_codigo = 'A-P07-G0-06' and nome_limite = 'limite principal'),
          '2 dias úteis proposta_inicial', 'limite da ficha vira linha com a marca de proposta inicial');
select is((select quando_avisar || ' | ' || condicao_na_hora from alerta.regra where codigo = 'A-P12-G3-06'),
          'resumo_8h | na hora se houver carga, coleta ou ordem com prazo hoje', 'a condição que muda o canal fica em condicao_na_hora');

select teste.entrar('leitor_com');
select is((select count(*)::integer || '/' || count(*) filter (where painel = 7)::integer from alerta.regra), '11/11', 'leitor do painel 7 só lê as regras do painel 7');
select teste.sair();
select teste.entrar('master');
select throws_ok($$ update alerta.regra set ativa = false where codigo = 'A-P07-G0-01' $$, '42501', null, 'ninguém altera regra pela sessão');
select teste.sair();

select * from finish();
rollback;
