-- Etapa 092: medida.recalcular e a rotina recalculo-medidas.
begin;
-- A rotina do banco roda a cada minuto e, se estiver no meio de uma rodada, alerta.avaliar e medida.recalcular
-- respondem 'ocupada' sem fazer nada. O teste toma as duas travas antes (reentrantes na própria sessão).
do $$ begin
  perform pg_advisory_xact_lock(hashtextextended('alerta.avaliar', 0));
  perform pg_advisory_xact_lock(hashtextextended('medida.recalcular', 0));
end $$;
set local search_path = extensions, pg_catalog;
select plan(12);
update ingestao.item_aceito set aplicado_em = now(), serie_reaberta_em = now() where aplicado_em is null or chegou_atrasado;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '5 days', 'em_implantacao');
insert into nucleo.empresa_emissora (chave_origem, nome_exibicao, sistema_origem) values ('empresa-a', 'Empresa A', 'teste'), ('empresa-b', 'Empresa B', 'teste');
insert into nucleo.setor (id, chave_origem, nome_exibicao, sistema_origem) values
  ('bbbbbbbb-0092-4000-8000-000000000001', 'setor-092-x', 'Setor X', 'teste'), ('bbbbbbbb-0092-4000-8000-000000000002', 'setor-092-y', 'Setor Y', 'teste');

create function pg_temp.item(p_codigo text, p_valor numeric, p_recorte jsonb, p_unidade text) returns void language sql as $$
  insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, n_amostra, gerado_em)
  values ('simulador', p_codigo, p_recorte,
          jsonb_build_object('tipo', 'agora', 'inicio', to_char(now(), 'YYYY-MM-DD'), 'fim', to_char(now(), 'YYYY-MM-DD')),
          p_valor, p_unidade, 5, now() - interval '10 seconds');
$$;

select is((select schedule || ' ' || split_part(command, ';', 1) from cron.job where jobname = 'recalculo-medidas'), '* * * * * select medida.recalcular()',
          'rotina recalculo-medidas agendada a cada minuto');

-- Contagem (somável): P01.F5.I07, por empresa e por setor.
select pg_temp.item('P01.F5.I07', 3, '{"empresa": "empresa-a", "setor": "setor-092-x"}', 'pedidos');
select pg_temp.item('P01.F5.I07', 4, '{"empresa": "empresa-a", "setor": "setor-092-y"}', 'pedidos');
select pg_temp.item('P01.F5.I07', 10, '{"empresa": "empresa-b", "setor": "setor-092-x"}', 'pedidos');
-- Mediana (não somável): P01.F5.I09, por empresa.
select pg_temp.item('P01.F5.I09', 10, '{"empresa": "empresa-a"}', 'min');
select pg_temp.item('P01.F5.I09', 30, '{"empresa": "empresa-b"}', 'min');

select is(medida.recalcular() ->> 'gravados', '5', 'uma rodada aplica os 5 itens aceitos');
select is((select count(*)::integer from ingestao.item_aceito where fonte = 'simulador' and aplicado_em is null), 0, 'nenhum item fica na fila');
select ok((select max(atualizado_em) - min(gerado_em) < interval '1 minute' from medida.valor_atual where fonte = 'simulador' and origem = 'fonte'),
          'do dado gerado ao valor gravado: menos de 1 minuto');
select is((select v.valor from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P01.F5.I07' and r.empresa = 'empresa-a' and r.nivel = 'empresa'), 7::numeric,
          'subida de nível: os dois setores da empresa A somam 7');
select is((select v.valor::text || '/' || v.origem from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P01.F5.I07' and r.empresa = 'todas' and r.nivel = 'empresa'), '17/consolidado',
          'consolidado "todas as empresas" de indicador somável = 17');
select is((select v.valor from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P01.F5.I07' and r.empresa = 'todas' and r.setor = 'setor-092-x'), 13::numeric,
          'e o consolidado por setor soma as duas empresas (13)');
select is((select count(*)::integer from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P01.F5.I09' and r.empresa = 'todas'), 0,
          'indicador em mediana não é somado: sem o consolidado da fonte, não existe valor "todas" (nunca 40)');
select pg_temp.item('P01.F5.I09', 18, '{}', 'min');
select medida.recalcular();
select is((select v.valor::text || '/' || v.origem from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P01.F5.I09' and r.empresa = 'todas'), '18/fonte',
          'o consolidado da mediana é o que a fonte recalculou e entregou');
select is((select count(*)::integer from medida.serie_diaria where fonte = 'simulador' and dia = ingestao.dia_sp(now())) > 0, true,
          'a rodada mantém o ponto de hoje na série diária');
select is((select count(*)::integer from medida.rodada where rotina = 'recalculo-medidas' and resultado = 'ok' and not lenta and iniciada_em >= now()), 2,
          'cada rodada fica registrada com a duração');
select set_config('role', 'authenticated', true);
select throws_ok($$ select medida.recalcular() $$, '42501', null, 'sessão de usuário não roda o motor');
reset role;

select * from finish();
rollback;
