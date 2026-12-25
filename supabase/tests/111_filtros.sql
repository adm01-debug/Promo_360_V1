-- Lote F4-6: os filtros (empresa, departamento, pessoa e as demais dimensões), as opções de cada um,
-- a comparação entre pessoas e a linha do dia.
begin;
set local search_path = extensions, pg_catalog;
select plan(32);
select teste.criar_personagens();
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, setor_id, situacao, sistema_origem)
select 'dp-ficticio-' || n, 'Pessoa ' || n, s.id, 'ativo', 'teste' from nucleo.setor s, unnest(array['extra1', 'extra2']) n where s.chave_origem = 'setor-ficticio';
delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2020-01-01 08:00-03', 'em_implantacao');
update medida.indicador set fonte = 'simulador', tipo_agregacao = 'contagem', sentido = 'maior_melhor' where codigo = 'P07.E.01';

create temp table h as select date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo')::date as ini,
  (date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo') + interval '1 month - 1 day')::date as fim;
grant select on h to authenticated;
create function pg_temp.gravar(p_valor numeric, p_recorte bigint, p_codigo text default 'P07.E.01') returns boolean language sql as $$
  select medida.gravar_valor(p_codigo, p_recorte, 'mes', h.ini, h.fim, p_valor, 40, 'ordens', 'simulador', clock_timestamp()) from h;
$$;
select pg_temp.gravar(100, medida.obter_recorte());
select pg_temp.gravar(60, medida.obter_recorte(p_setor => 'setor-ficticio'));
select pg_temp.gravar(7, medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem', p_setor => 'setor-ficticio'));
select pg_temp.gravar(9, medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_com', p_setor => 'setor-ficticio'));
select pg_temp.gravar(15, medida.obter_recorte(p_extras => '{"tecnica":"laser"}'));

create function pg_temp.v(p_recorte jsonb) returns text language sql as $$
  select coalesce(valor::text, '-') from api.indicadores(7, p_recorte) where codigo = 'P07.E.01';
$$;
create function pg_temp.e(p_recorte jsonb) returns text language sql as $$
  select coalesce(valor::text, '-') from api.entrada(7, p_recorte) where codigo = 'P07.E.01';
$$;
grant execute on function pg_temp.v(jsonb), pg_temp.e(jsonb) to authenticated;

select teste.entrar('master');
select is(pg_temp.v('{}'), '100', 'sem filtro: o total (o detalhamento por técnica não se mistura)');
select is(pg_temp.e('{"departamento":"setor-ficticio"}'), '60', 'entrada obedece o departamento');
select is(pg_temp.e('{"pessoa":"dp-ficticio-leitor_com"}'), '9', 'entrada obedece a pessoa');
select is(pg_temp.v('{"pessoa":"dp-ficticio-leitor_com","setor":"outro-setor"}'), '-', 'pessoa fora do departamento pedido: nada');
select is(pg_temp.v('{"tecnica":"laser"}'), '15', 'recorte por técnica');
select is(pg_temp.v('{"tecnica":"silk"}'), '-', 'recorte sem número: nada, nunca o total');
select is(pg_temp.v('{"empresa":"outra"}'), '-', 'empresa sem número: nada');
select throws_ok($$ select * from api.indicadores(7, '{"cor":"azul"}') $$, '22023', null, 'filtro desconhecido é recusado');
select throws_ok($$ select * from api.entrada(7, '{"cor":"azul"}') $$, '22023', null, 'na entrada também');
select is((select count(*)::integer from api.entrada(7, '{}', '{"periodo":"este_ano"}')), (select count(*)::integer from api.entrada(7)), 'entrada aceita período');
select teste.sair();

select teste.entrar('leitor_com');
select throws_ok($$ select * from api.entrada(7, '{"pessoa":"dp-ficticio-leitor_sem"}') $$, '42501', null, 'sem permissão de pessoa: entrada recusa');
select is((select count(*)::integer from api.opcoes_filtro(7, 'pessoa')), 0, 'sem permissão de pessoa: nenhum nome');
select ok((select count(*) from api.opcoes_filtro(7, 'departamento')) >= 1, 'departamentos aparecem');
select teste.sair();

-- Opções que chegam na carga.
select is((select ingestao.guardar_dimensoes('simulador', 1, '[
  {"dimensao":"tecnica","chave":"laser","rotulo":"Laser"},
  {"dimensao":"cliente","chave":"c1","rotulo":"Cliente Um","cnpj":"x"},
  {"dimensao":"departamento","chave":"d","rotulo":"D"},
  {"dimensao":"canal","chave":"w"}]', now())), 1, 'só a opção no formato entra');
select is((select count(*)::integer from ingestao.rejeitado where campo = 'dimensoes'), 3, 'as outras ficam registradas como recusadas');
select teste.entrar('master');
select is((select string_agg(chave || '=' || rotulo, ',') from api.opcoes_filtro(7, 'tecnica')), 'laser=Laser', 'opção recebida aparece');
select is((select count(*)::integer from api.opcoes_filtro(7, 'canal')), 0, 'dimensão que não vale no painel: vazio');
select ok((select count(*) from api.opcoes_filtro(7, 'pessoa', '{"departamento":"setor-ficticio"}')) >= 2, 'o dono vê as pessoas do departamento');
select is((select opcoes from api.dimensoes(7) where dimensao = 'maquina'), 0, 'dimensão sem carga: zero opções');

-- Comparação: desligada por padrão.
select throws_ok($$ select * from api.comparar_pessoas(7, array['dp-ficticio-leitor_sem','dp-ficticio-leitor_com']) $$, '42501', null, 'comparação desligada');
select throws_ok($$ select * from api.linha_do_dia('dp-ficticio-leitor_sem') $$, '42501', null, 'linha do dia desligada');
select teste.sair();
update config.chave set ligada = true, parecer_referencia = 'ficticio', parecer_data = current_date, parecer_autor = 'teste',
  termo_ciencia_referencia = 'ficticio', termo_ciencia_data = current_date
where codigo in ('comparacao_entre_pessoas', 'linha_do_dia_individual');
insert into nucleo.termo_ciencia_ref (pessoa_id, versao, assinado_em, sistema_origem) select id, 'ficticio', current_date, 'teste' from nucleo.pessoa_ref;
select teste.entrar('master');
select is((select string_agg(valor::text || ':' || estado || ':' || coalesce(posicao::text, '-'), ' ' order by valor)
           from api.comparar_pessoas(7, array['dp-ficticio-leitor_sem','dp-ficticio-leitor_com']) where codigo = 'P07.E.01'),
          '7:grupo_pequeno:- 9:grupo_pequeno:-', 'grupo menor que o mínimo: valores sem posição nem média');
select throws_ok($$ select * from api.comparar_pessoas(7, array['dp-ficticio-leitor_sem']) $$, '22023', null, 'de 2 a 4 pessoas');
select is((select count(*)::integer from api.linha_do_dia('dp-ficticio-leitor_sem')), 0, 'linha do dia sem fonte: vazia');
select teste.sair();
select pg_temp.gravar(v, medida.obter_recorte(p_pessoa => 'dp-ficticio-' || n))
from (values ('coordenador', 1), ('extra1', 2), ('extra2', 3)) x (n, v);
select teste.entrar('master');
select is((select posicao || '/' || grupo_tamanho || '/' || melhor_grupo from api.comparar_pessoas(7, array['dp-ficticio-leitor_sem','dp-ficticio-leitor_com'], null, '{"grupo":"empresa"}')
           where codigo = 'P07.E.01' and pessoa = 'dp-ficticio-leitor_com'), '1/5/9', 'com grupo suficiente: posição, tamanho e melhor');
select teste.sair();
select teste.entrar('leitor_com');
select throws_ok($$ select * from api.comparar_pessoas(7, array['dp-ficticio-leitor_sem','dp-ficticio-leitor_com']) $$, '42501', null, 'mesmo ligada, lista com nomes só para o dono');
select teste.sair();

-- Sentinela por pessoa depende da chave jurídica.
update medida.indicador set fonte = 'simulador' where codigo = 'P11.E.01';
select pg_temp.gravar(3, medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem'), 'P11.E.01');
select teste.entrar('master');
select is((select count(*)::integer from medida.valor_atual where indicador = 'P11.E.01'), 0, 'Sentinela por pessoa fica fechado sem a chave');
select is((select count(*)::integer from api.opcoes_filtro(11, 'pessoa')), 0, 'e sem nomes no painel 11');
select teste.sair();

-- O motor mantém as dimensões separadas ao consolidar e a repetição de itens antigos não muda.
select is(ingestao.recorte_resolvido('simulador', '{"setor":"s"}') ?| array['unidade', 'canal'], false, 'recorte antigo resolve igual a antes');
select is(ingestao.recorte_resolvido('simulador', '{"canal":"whatsapp"}') ->> 'canal', 'whatsapp', 'dimensão nova passa adiante');

select pg_temp.gravar(v, medida.obter_recorte(p_setor => 'setor-ficticio', p_pessoa => p, p_extras => '{"rota":"norte"}'))
from (values ('dp-ficticio-leitor_sem', 2), ('dp-ficticio-leitor_com', 5)) x (p, v);
select medida.consolidar('-infinity');
select is((select v.valor::int from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P07.E.01' and v.periodo_tipo = 'mes' and r.nivel = 'empresa' and r.extras = '{"rota":"norte"}'), 7, 'consolidado por rota: total próprio da rota');
select is((select v.valor::int from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P07.E.01' and v.periodo_tipo = 'mes' and r.nivel = 'empresa' and r.extras = '{}' and r.unidade is null and r.cliente is null and r.ramo is null and r.produto is null), 100,
          'e o total geral, que veio da fonte, não soma o detalhamento');

select * from finish();
rollback;
