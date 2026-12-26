-- Etapa 143: ao abrir um número, a série no tempo e a lista do maior ao menor, sem misturar recortes nem furar o sigilo.
begin;
set local search_path = extensions, pg_catalog;
select plan(25);
select teste.criar_personagens();
delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2020-01-01 08:00-03', 'em_implantacao');
update medida.indicador set fonte = 'simulador', tipo_agregacao = 'contagem', sentido = 'maior_melhor' where codigo = 'P07.E.01';
insert into nucleo.setor (chave_origem, nome_exibicao, sistema_origem) values ('setor-b', 'Setor B', 'teste');
insert into medida.opcao_dimensao (dimensao, chave, rotulo, fonte, gerado_em) values ('tecnica', 'laser', 'Laser', 'simulador', now()) on conflict do nothing;

create temp table h as select date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo')::date as ini,
  (date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo') + interval '1 month - 1 day')::date as fim,
  (clock_timestamp() at time zone 'America/Sao_Paulo')::date as hoje;
grant select on h to authenticated;
create function pg_temp.gravar(p_valor numeric, p_recorte bigint, p_codigo text default 'P07.E.01') returns boolean language sql as $$
  select medida.gravar_valor(p_codigo, p_recorte, 'mes', h.ini, h.fim, p_valor, 40, 'ordens', 'simulador', clock_timestamp()) from h $$;
select pg_temp.gravar(100, medida.obter_recorte());
select pg_temp.gravar(60, medida.obter_recorte(p_setor => 'setor-ficticio'));
select pg_temp.gravar(80, medida.obter_recorte(p_setor => 'setor-b'));
select pg_temp.gravar(15, medida.obter_recorte(p_extras => '{"tecnica":"laser"}'));
select pg_temp.gravar(40, medida.obter_recorte(p_extras => '{"tecnica":"silk"}'));
select pg_temp.gravar(5, medida.obter_recorte(p_setor => 'setor-ficticio', p_extras => '{"tecnica":"laser"}'));
select pg_temp.gravar(7, medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem', p_setor => 'setor-ficticio'));
select pg_temp.gravar(9, medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_com', p_setor => 'setor-ficticio'));
delete from medida.serie_diaria;
insert into medida.serie_diaria (indicador, recorte_id, periodo_tipo, dia, painel, nivel, valor, fonte, gerado_em)
select 'P07.E.01', medida.obter_recorte(), t, h.hoje - d, 7, 'empresa', v, 'simulador', now()
from h, (values ('dia', 0, 12), ('dia', 2, 10), ('dia', 1, 11), ('dia', 200, 1), ('mes', 0, 100)) x (t, d, v);

create function pg_temp.serie(p_recorte jsonb default '{}', p_dias integer default 90) returns text language sql as $$
  select coalesce(string_agg(valor::text, ',' order by dia), '-') from api.serie(7, 'P07.E.01', p_recorte, p_dias) $$;
create function pg_temp.lista(p_dim text, p_recorte jsonb default '{}', p_periodo jsonb default null) returns text language sql as $$
  select coalesce(string_agg(rotulo || '=' || valor, ', '), '-') from api.abertura(7, 'P07.E.01', p_dim, p_recorte, p_periodo) $$;
create function pg_temp.lidas() returns bigint language sql security definer as $$ select count(*) from acesso.registro_acesso where alvo_pessoa_id is not null $$;
grant execute on function pg_temp.serie(jsonb, integer), pg_temp.lista(text, jsonb, jsonb), pg_temp.lidas() to authenticated;

select teste.entrar('master');
select is(pg_temp.serie(), '10,11,12', 'série em ordem de dia, só do tipo mais fino, dentro da janela');
select is(pg_temp.serie('{}', 400), '1,10,11,12', 'janela maior alcança o ponto antigo');
select is(pg_temp.serie('{"tecnica":"silk"}'), '-', 'recorte sem série: nada, nunca a do total');
select throws_ok($$ select * from api.serie(7, 'P07.E.01', '{}', 5) $$, '22023', null, 'janela fora do limite');
select throws_ok($$ select * from api.serie(7, 'P01.E.01') $$, '22023', null, 'número de outro painel');
select throws_ok($$ select * from api.serie(7, 'P07.E.01', '{"cor":"azul"}') $$, '22023', null, 'filtro desconhecido');

select is((select string_agg(dimensao, ',') from api.dimensoes_do_numero(7, 'P07.E.01')), 'departamento,tecnica', 'só os cortes que têm valor; pessoa fica fora com a chave desligada');
select is(pg_temp.lista('departamento'), 'Setor B=80, Setor Fictício=60', 'departamentos do maior ao menor, com o nome');
select is(pg_temp.lista('tecnica'), 'silk=40, Laser=15', 'técnica: sem misturar o recorte de um setor; sem rótulo vale a chave');
select is(pg_temp.lista('tecnica', '{"departamento":"setor-ficticio"}'), 'Laser=5', 'com o filtro de departamento, só o detalhe dele');
select is(pg_temp.lista('departamento', '{"departamento":"setor-b"}'), 'Setor B=80, Setor Fictício=60', 'o filtro do próprio corte não esconde os outros');
select is(pg_temp.lista('departamento', '{}', '{"periodo":"mes_anterior"}'), '-', 'mês sem número: nada, nunca o do mês corrente');
select is((select total from api.abertura(7, 'P07.E.01', 'departamento', '{}', null, 1)), 2, 'o limite corta a lista e diz quantos são');
select throws_ok($$ select * from api.abertura(7, 'P07.E.01', 'camera') $$, '22023', null, 'corte que não vale no painel');
select throws_ok($$ select * from api.abertura(7, 'P07.E.01', 'pessoa') $$, '42501', null, 'lista de pessoas desligada');
select teste.sair();

update config.chave set ligada = true, parecer_referencia = 'ficticio', parecer_data = current_date, parecer_autor = 'teste',
  termo_ciencia_referencia = 'ficticio', termo_ciencia_data = current_date where codigo = 'comparacao_entre_pessoas';
insert into nucleo.termo_ciencia_ref (pessoa_id, versao, assinado_em, sistema_origem) select id, 'ficticio', current_date, 'teste' from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_com';
select teste.entrar('master');
select ok('pessoa' in (select dimensao from api.dimensoes_do_numero(7, 'P07.E.01')), 'com a chave, pessoa entra nos cortes');
select is((select string_agg(chave || '=' || valor, ',') from api.abertura(7, 'P07.E.01', 'pessoa')), 'dp-ficticio-leitor_com=9', 'só quem assinou o termo aparece');
select is(pg_temp.lidas(), 1::bigint, 'e a leitura dessa pessoa fica registrada');
select is((select count(*) from api.abertura(7, 'P07.E.01', 'pessoa', '{"departamento":"setor-b"}')), 0::bigint, 'filtro de departamento confere o cadastro');
select teste.sair();
update medida.indicador set fora_da_comparacao = true where codigo = 'P07.E.01';
select teste.entrar('master');
select throws_ok($$ select * from api.abertura(7, 'P07.E.01', 'pessoa') $$, '42501', null, 'número que nunca se compara não vira lista de pessoas');
select teste.sair();
update medida.indicador set fora_da_comparacao = false where codigo = 'P07.E.01';

select teste.entrar('leitor_com');
select is(pg_temp.lista('departamento'), 'Setor B=80, Setor Fictício=60', 'quem vê o painel abre o número');
select throws_ok($$ select * from api.abertura(7, 'P07.E.01', 'pessoa') $$, '42501', null, 'mas lista com nomes é só do dono');
select throws_ok($$ select * from api.serie(7, 'P07.E.01', '{"pessoa":"dp-ficticio-leitor_sem"}') $$, '42501', null, 'nem a série de uma pessoa sem permissão');
select teste.sair();
select teste.entrar('leitor_sem');
select throws_ok($$ select * from api.serie(7, 'P07.E.01') $$, '42501', null, 'sem o painel: nada');
select teste.sair();
select teste.entrar('aal1');
select throws_ok($$ select * from api.abertura(7, 'P07.E.01', 'departamento') $$, '42501', null, 'sem as duas etapas: nada');
select teste.sair();
select * from finish();
rollback;
