-- Etapa 088: medida.serie_diaria, medida.fechar_dia e a reabertura do dia por item atrasado.
begin;
set local search_path = extensions, pg_catalog;
select plan(10);
select teste.criar_personagens();
update ingestao.item_aceito set aplicado_em = now(), serie_reaberta_em = now() where aplicado_em is null or chegou_atrasado;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '10 days', 'em_implantacao');

-- Item do período 'dia' de D dias atrás; p_chegou = quando chegou (define se é atrasado).
create function pg_temp.item(p_dias integer, p_valor numeric, p_chegou timestamptz, p_recorte jsonb default '{}') returns void language sql as $$
  insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, n_amostra, gerado_em, recebido_em)
  values ('simulador', 'P07.F1.I01', p_recorte,
          jsonb_build_object('tipo', 'dia', 'inicio', to_char(ingestao.dia_sp(now()) - p_dias, 'YYYY-MM-DD'), 'fim', to_char(ingestao.dia_sp(now()) - p_dias, 'YYYY-MM-DD')),
          p_valor, 'ordens', 10, p_chegou, p_chegou);
$$;
create function pg_temp.dia(p_dias integer) returns date language sql as $$ select ingestao.dia_sp(now()) - p_dias $$;

select pg_temp.item(4, 10, now() - interval '4 days');
select pg_temp.item(3, 20, now() - interval '3 days');
select pg_temp.item(2, null, now() - interval '2 days');
select pg_temp.item(1, 40, now() - interval '1 day');
select medida.gravar_lote();
select medida.fechar_dia(pg_temp.dia(d)) from generate_series(1, 4) d;
select is((select count(*)::integer from medida.serie_diaria where indicador = 'P07.F1.I01'), 3, '3 dias de dado e 1 dia sem dado geram 3 linhas');
select is((select count(*)::integer from medida.serie_diaria where dia = pg_temp.dia(2)), 0, 'o dia sem dado não ganha linha (buraco, não zero)');
select is((select count(*)::integer from medida.serie_diaria where fechado_em is null), 0, 'dias passados saem fechados');
select is(medida.fechar_dia(pg_temp.dia(3)), 0, 'fechar o mesmo dia de novo não regrava nada');

-- Item atrasado: corrige o dia D-3 depois de fechado.
select pg_temp.item(3, 25, now());
select medida.gravar_lote();
select is(medida.reabrir_atrasados(), 1, 'o item atrasado reabre 1 dia');
select is((select valor::text || '/' || (reaberto_em is not null)::text from medida.serie_diaria where dia = pg_temp.dia(3)), '25/true',
          'o dia dele recebe o valor novo e a marca reaberto_em');
select is((select count(*)::integer from medida.serie_diaria where dia <> pg_temp.dia(3) and reaberto_em is not null), 0, 'os outros dias não são tocados');

-- Nada antes de a fonte ser ligada (ligada há 10 dias).
select pg_temp.item(20, 77, now() - interval '20 days');
select medida.gravar_lote();
select medida.fechar_dia(pg_temp.dia(20));
select is((select count(*)::integer from medida.serie_diaria s join ingestao.fonte f on f.codigo = s.fonte
           where s.dia < (f.ligada_em at time zone 'America/Sao_Paulo')::date), 0, 'nenhuma linha com dia anterior a ligada_em');

-- Nível pessoa só entra na série para indicador marcado.
select pg_temp.item(1, 3, now() - interval '1 day', '{"pessoa": "dp-ficticio-leitor_sem"}');
select medida.gravar_lote();
select medida.fechar_dia(pg_temp.dia(1));
select is((select count(*)::integer from medida.serie_diaria where nivel = 'pessoa'), 0, 'indicador sem serie_por_pessoa não guarda histórico por pessoa');

select teste.entrar('leitor_sem');
select is((select count(*)::integer from medida.serie_diaria), 0, 'usuário sem o painel não lê a série');
select teste.sair();

select * from finish();
rollback;
