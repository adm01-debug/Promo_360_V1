-- Etapa 067: registro de coleta, recusados e fila de aceitos.
begin;
set local search_path = extensions, pg_catalog;

select plan(11);
-- Com o catálogo carregado (etapa 085) a rotina saude-fontes grava itens próprios (fonte promo360); saem do caminho deste teste.
delete from ingestao.item_aceito where fonte = 'promo360';
delete from ingestao.ultimo_aplicado where fonte = 'promo360';

insert into medida.indicador (codigo, painel, familia, nome) values ('P07.F1.I01', 7, 'F1', 'indicador de teste')
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
insert into ingestao.execucao_coleta (fonte) values ('fast');

select throws_ok(
  $$insert into ingestao.rejeitado (fonte, execucao_id, motivo) values ('fast', 1, 'motivo_inventado')$$,
  '23514', null, 'motivo fora da lista fechada é recusado pela restrição');
select throws_ok(
  $$insert into ingestao.execucao_coleta (fonte, resultado) values ('fast', 'talvez')$$,
  '23514', null, 'resultado de coleta fora da lista é recusado');
select throws_ok(
  $$insert into ingestao.rejeitado (fonte, motivo) values ('fast', 'dado_proibido')$$,
  '23514', null, 'recusado sem origem (coleta ou aviso) não entra');
select throws_ok(
  $$insert into ingestao.rejeitado (fonte, execucao_id, motivo, campo) values ('fast', 1, 'dado_proibido', 'texto livre com espaço')$$,
  '23514', null, 'o campo do recusado só aceita nome de campo, não texto livre');
select throws_ok(
  $$insert into ingestao.execucao_coleta (fonte, erro) values ('fast', repeat('x', 201))$$,
  '23514', null, 'erro da coleta tem no máximo 200 caracteres');
select throws_ok(
  $$insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, gerado_em)
    values ('fast', 'P99.F1.I01', '{}', '{}', 1, 'ordens', now())$$,
  '23503', null, 'item aceito só com código do catálogo');

select is(
  (select count(*) from pg_tables where schemaname = 'ingestao'
     and tablename in ('execucao_coleta', 'rejeitado', 'item_aceito') and rowsecurity),
  3::bigint, 'RLS ligada nas três tabelas');
select is(
  (select string_agg(column_name || ' ' || data_type, ', ' order by ordinal_position)
   from information_schema.columns where table_schema = 'ingestao' and table_name = 'rejeitado'),
  'id bigint, fonte text, execucao_id bigint, evento_id uuid, indice integer, codigo text, motivo text, campo text, recebido_em timestamp with time zone',
  'ingestao.rejeitado não tem coluna de carga livre');

-- Fila pendente: com volume, a consulta do motor usa o índice parcial.
insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, gerado_em, aplicado_em)
select 'fast', 'P07.F1.I01', '{}', '{"tipo": "dia"}', n, 'ordens', now(), case when n % 500 = 0 then null else now() end
from generate_series(1, 20000) n;
analyze ingestao.item_aceito;
create function pg_temp.plano() returns text language plpgsql as $$
declare v_linha text; v_plano text := '';
begin
  for v_linha in explain select id from ingestao.item_aceito where aplicado_em is null order by id limit 100 loop
    v_plano := v_plano || v_linha || E'\n';
  end loop;
  return v_plano;
end $$;
select matches(pg_temp.plano(), 'item_aceito_pendente', 'a fila pendente é lida pelo índice parcial');

select teste.criar_personagens();
select teste.entrar('leitor_com');
select is((select count(*) from ingestao.execucao_coleta) + (select count(*) from ingestao.item_aceito), 0::bigint,
          'leitor comum não lê coleta nem fila');
select teste.sair();
select teste.entrar('dev');
select is((select count(*) from ingestao.execucao_coleta), 1::bigint, 'o desenvolvedor, com as duas etapas, lê as coletas');
select teste.sair();

select * from finish();
rollback;
