-- Etapa 087: item com setor desconhecido não some calado; duas fontes no mesmo número não se sobrescrevem.
begin;
set local search_path = extensions, pg_catalog;
select plan(19);
select teste.criar_personagens();
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
delete from alerta.pendencia;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '40 days', 'em_implantacao'),
       ('outrafonte', 'Outra fonte de teste', 'teste', 'http://127.0.0.1:9/y', true, now() - interval '40 days', 'em_implantacao');
-- Um número com dona declarada e um sem.
update medida.indicador set fonte = 'simulador' where codigo = 'P07.F1.I01';
update medida.indicador set fonte = null where codigo = 'P07.E.01';

create function pg_temp.item(p_fonte text, p_codigo text, p_valor numeric, p_gerado timestamptz, p_recorte jsonb default '{}')
returns void language sql as $$
  insert into ingestao.item_aceito (fonte, execucao_id, codigo, recorte, periodo, valor, unidade, gerado_em)
  values (p_fonte, 1, p_codigo, p_recorte,
          jsonb_build_object('tipo', 'agora', 'inicio', to_char(now(), 'YYYY-MM-DD'), 'fim', to_char(now(), 'YYYY-MM-DD')),
          p_valor, 'ordens', p_gerado);
$$;
create function pg_temp.vigente(p_codigo text) returns text language sql as $$
  select string_agg(v.fonte || '=' || v.valor::text, ',') from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
  where v.indicador = p_codigo and r.nivel = 'empresa';
$$;

-- Setor fora do núcleo.
select pg_temp.item('simulador', 'P07.F1.I01', 3, now() - interval '30 seconds', '{"setor": "setor-novo-120"}');
select medida.gravar_lote();
select is((select motivo || ' · ' || campo from ingestao.rejeitado where fonte = 'simulador' and codigo = 'P07.F1.I01'),
          'chave_nao_casa · setor', 'a recusa fica registrada com o campo que faltou');
select is((select count(*)::integer from alerta.pendencia where causa = 'motor:chave:setor' and resolvida_em is null), 1,
          'e abre o aviso na lista de atenção');
select alerta.montar_atencao();
select is((select count(*)::integer from alerta.atencao where causa = 'motor:chave:setor' and resolvido_em is null), 1,
          'que aparece em "Precisa da sua atenção"');
select is((select count(*)::integer from medida.valor_atual where indicador = 'P07.F1.I01'), 0,
          'o valor do setor não vira total da empresa');
select is((select count(*)::integer from ingestao.item_aceito where recusa_motor = 'chave_nao_casa' and valor = 3), 1,
          'e o item continua guardado');

-- O cadastro chega: o item guardado entra e o aviso fecha.
insert into nucleo.setor (chave_origem, nome_exibicao, sistema_origem) values ('setor-novo-120', 'Setor Fictício 120', 'teste');
select medida.gravar_lote();
select is((select v.valor from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id
           where v.indicador = 'P07.F1.I01' and r.setor = 'setor-novo-120'), 3::numeric, 'com o setor cadastrado, o item guardado vira valor');
select is((select count(*)::integer from alerta.pendencia where causa = 'motor:chave:setor' and resolvida_em is null), 0,
          'e o aviso sai');
delete from medida.valor_atual where indicador = 'P07.F1.I01';

-- Fonte dona declarada: vence a mais nova de outra fonte, e a dona vence mesmo chegando com leitura mais antiga.
select pg_temp.item('simulador', 'P07.F1.I01', 10, now() - interval '60 seconds');
select medida.gravar_lote();
select pg_temp.item('outrafonte', 'P07.F1.I01', 99, now() - interval '10 seconds');
select medida.gravar_lote();
select is(pg_temp.vigente('P07.F1.I01'), 'simulador=10', 'outra fonte, mesmo mais nova, não sobrescreve a dona');
select is((select fonte || '=' || valor::text || ' · em uso ' || fonte_em_uso from medida.valor_preterido where indicador = 'P07.F1.I01'),
          'outrafonte=99 · em uso simulador', 'a leitura da outra fica registrada');
delete from medida.valor_atual where indicador = 'P07.F1.I01';
delete from medida.valor_preterido;
select pg_temp.item('outrafonte', 'P07.F1.I01', 99, now() - interval '10 seconds');
select medida.gravar_lote();
select pg_temp.item('simulador', 'P07.F1.I01', 11, now() - interval '20 seconds');
select medida.gravar_lote();
select is(pg_temp.vigente('P07.F1.I01'), 'simulador=11', 'a dona toma o lugar mesmo com leitura mais antiga');
select is((select count(*)::integer from medida.valor_preterido where indicador = 'P07.F1.I01' and fonte = 'outrafonte'), 1,
          'e a que saiu fica registrada');
select is((select count(*)::integer from alerta.pendencia where causa like 'motor:duas_fontes:P07.F1.I01'), 0,
          'com dona declarada não há o que decidir');

-- Sem fonte dona: fica quem já estava; não soma; avisa.
select pg_temp.item('simulador', 'P07.E.01', 4, now() - interval '60 seconds');
select medida.gravar_lote();
select pg_temp.item('outrafonte', 'P07.E.01', 6, now() - interval '10 seconds');
select medida.gravar_lote();
select is(pg_temp.vigente('P07.E.01'), 'simulador=4', 'sem dona, a segunda fonte não sobrescreve nem soma');
select is((select valor from medida.valor_preterido where indicador = 'P07.E.01' and fonte = 'outrafonte'), 6::numeric, 'fica registrada');
select is((select count(*)::integer from alerta.pendencia where causa = 'motor:duas_fontes:P07.E.01' and resolvida_em is null), 1,
          'e vira aviso de atenção');
-- A que estava venceu (parou de mandar): a outra assume.
update medida.valor_atual set gerado_em = now() - interval '2 days' where indicador = 'P07.E.01';
select pg_temp.item('outrafonte', 'P07.E.01', 8, now());
select medida.gravar_lote();
select is(pg_temp.vigente('P07.E.01'), 'outrafonte=8', 'leitura vencida dá lugar à outra fonte');

-- A série segue a fonte que vale, e item atrasado de outra fonte não a troca.
select pg_temp.item('simulador', 'P07.F1.I01', 12, now());
select medida.gravar_lote();
select medida.fechar_dia((now() at time zone 'America/Sao_Paulo')::date);
insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, gerado_em, aplicado_em, chegou_atrasado)
values ('outrafonte', 'P07.F1.I01', '{}',
        jsonb_build_object('tipo', 'agora', 'inicio', to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD'), 'fim', to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD')),
        77, 'ordens', now() + interval '1 second', now(), true);
select medida.reabrir_atrasados();
select is((select s.fonte || '=' || s.valor::text from medida.serie_diaria s join medida.recorte r on r.id = s.recorte_id
           where s.indicador = 'P07.F1.I01' and r.nivel = 'empresa'), 'simulador=12', 'o ponto da série continua o da fonte dona');

select teste.entrar('leitor_com');
select is((select count(*)::integer from medida.valor_preterido), 0, 'quem não é master não lê a leitura preterida');
select throws_ok($$ select medida.guardar_preterido('P07.E.01', 1, 'agora', current_date, 'simulador', 1, null, null, now(), 'x') $$,
                 '42501', null, 'nem grava');
select teste.sair();

select * from finish();
rollback;
