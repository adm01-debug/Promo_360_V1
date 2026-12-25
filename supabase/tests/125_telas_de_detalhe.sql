-- Etapas 206 e 210: a ficha do colaborador (sigilo, time e registro) e a linha do pedido (contrato até a tela).
begin;
set local search_path = extensions, pg_catalog;
select plan(20);
select teste.criar_personagens();
delete from medida.serie_diaria; delete from medida.valor_atual; delete from ingestao.item_aceito; delete from ingestao.ultimo_aplicado; delete from ingestao.rejeitado;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-01-01 08:00-03', 'em_implantacao');
update medida.indicador set fonte = 'simulador' where codigo in ('P10.F2.I02', 'P10.F1.I02', 'P10.F4.I03', 'P10.F5.I01', 'P10.F2.I04', 'P02.F3.I01', 'P06.F3.I02', 'P10.F12.I04', 'P10.F12.I05');
-- leitor_com chefia o setor; a coordenadora comercial não é do time.
update nucleo.setor set coordenador_chave_dp = 'dp-ficticio-leitor_com' where chave_origem = 'setor-ficticio';
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-outro', 'Pessoa de Outro Setor', 'teste');
insert into acesso.permissao_painel (usuario_id, painel, liberado_por) select teste.personagem(p), 10, teste.personagem('master') from unnest(array['leitor_com', 'coordenador']) p;
insert into acesso.permissao_dado_sensivel (usuario_id, tipo, liberado_por) values (teste.personagem('leitor_com'), 'advertencia', teste.personagem('master'));
select medida.gravar_valor(c, medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem'), 'mes', date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo')::date,
         (date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo') + interval '1 month - 1 day')::date, 7, 3, 'x', 'simulador', clock_timestamp())
from unnest(array['P10.F2.I02', 'P10.F1.I02', 'P10.F4.I03', 'P10.F5.I01', 'P10.F2.I04', 'P02.F3.I01']) c;

create function pg_temp.vistos(p_pessoa text default 'dp-ficticio-leitor_sem') returns text language sql as $$
  select coalesce(string_agg(n ->> 'codigo', ',' order by n ->> 'codigo'), '-')
  from jsonb_array_elements(api.ficha_colaborador(p_pessoa) -> 'blocos') b, jsonb_array_elements(b -> 'numeros') n where n ->> 'valor' is not null $$;
create function pg_temp.fichas_abertas() returns bigint language sql security definer as $$ select count(*) from acesso.registro_acesso where tipo = 'ficha_aberta' $$;
grant execute on function pg_temp.vistos(text), pg_temp.fichas_abertas() to authenticated;

select teste.entrar('master');
select is(pg_temp.vistos(), 'P02.F3.I01,P10.F1.I02,P10.F2.I02,P10.F2.I04,P10.F4.I03,P10.F5.I01', 'o dono vê os números de todos os blocos');
select is(pg_temp.fichas_abertas(), 1::bigint, 'a abertura fica registrada');
select is((select string_agg(b ->> 'bloco', ',') from jsonb_array_elements(api.ficha_colaborador('dp-ficticio-leitor_sem') -> 'blocos') b),
          'custo,presenca,advertencias,comunicacao,entrega,tarefas', 'os blocos vêm na ordem da ficha');
select is(api.ficha_colaborador('dp-ficticio-leitor_sem') #>> '{cadastro,setor}', 'Setor Fictício', 'cadastro lido do DP');
select is(pg_temp.vistos('dp-outro'), '-', 'pessoa sem número: nada, nunca o total');
select throws_ok($$ select api.ficha_colaborador('dp-que-nao-existe') $$, '42501', null, 'pessoa inexistente');
select teste.sair();

select teste.entrar('leitor_com');
select is(pg_temp.vistos(), 'P10.F4.I03,P10.F5.I01', 'quem coordena vê o comum e o que foi liberado: sem salário, falta médica, margem nem painel 2');
select throws_ok($$ select api.ficha_colaborador('dp-outro') $$, '42501', null, 'fora do time: a mesma recusa da pessoa que não existe');
select throws_ok($$ select * from api.linha_do_pedido('ped-1') $$, '42501', null, 'linha do pedido é do painel 1');
select teste.sair();
select teste.entrar('coordenador');
select throws_ok($$ select api.ficha_colaborador('dp-ficticio-leitor_sem') $$, '42501', null, 'liberação de margem, sem ser o chefe, não abre a ficha');
select teste.sair();
select teste.entrar('dev');
select throws_ok($$ select api.ficha_colaborador('dp-ficticio-leitor_sem') $$, '42501', null, 'o desenvolvedor não abre ficha');
select teste.sair();
select teste.entrar('aal1');
select throws_ok($$ select api.ficha_colaborador('dp-ficticio-leitor_sem') $$, '42501', null, 'sem as duas etapas não abre');
select teste.sair();

-- Linha do pedido: do contrato até a leitura.
create function pg_temp.item(p_codigo text, p_etapa text, p_valor numeric, p_unidade text, p_dias integer) returns jsonb language sql as $$
  select jsonb_build_object('codigo', p_codigo, 'periodo', jsonb_build_object('tipo', 'agora', 'inicio', current_date - p_dias, 'fim', current_date),
    'recorte', jsonb_build_object('empresa', null, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null, 'pedido', 'ped-1', 'etapa', p_etapa),
    'valor', p_valor, 'unidade', p_unidade, 'n_amostra', 1, 'referencia_abrir', null) $$;
insert into ingestao.mapa_chave (tipo, fonte, chave_na_fonte, chave_mestra, origem) values ('pedido', 'simulador', 'ped-1', 'ped-1', 'dono') on conflict do nothing;
insert into medida.opcao_dimensao (dimensao, chave, rotulo, fonte, gerado_em) values ('etapa', 'gravacao', 'Gravação', 'simulador', now());
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('simulador', '1', 'indicadores-360.v1', current_date);
create temp table c as select nextval('net.http_request_queue_id_seq') as pedido;
insert into net._http_response (id, status_code, content, timed_out) select pedido, 200, jsonb_build_object(
  'contrato_versao', '1', 'fonte', 'simulador', 'gerado_em', to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
  'sinal_de_vida', to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), 'itens', jsonb_build_array(
    pg_temp.item('P06.F3.I02', 'gravacao', 8, 'h', 1), pg_temp.item('P10.F12.I04', 'gravacao', 25, 'pct', 1), pg_temp.item('P10.F12.I05', 'gravacao', 2, 'voltas', 1),
    pg_temp.item('P06.F3.I02', 'triagem', 90, 'min', 3)))::text, false from c;
insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http) select 'simulador', pedido, clock_timestamp(), 200 from c;
select is(ingestao.processar_carga((select max(id) from ingestao.execucao_coleta)), 'ok', 'a carga por pedido e etapa cabe no contrato que já existe');
select medida.gravar_lote();
select is((select count(*) from ingestao.item_aceito where recusa_motor is not null), 0::bigint, 'o motor não recusa nada');
select teste.entrar('master');
select is((select string_agg(rotulo, ' > ') from api.linha_do_pedido('ped-1')), 'triagem > Gravação', 'etapas na ordem em que começaram, com o nome do dono');
select results_eq($$ select total_min::integer, trabalhado_min::integer, espera_min::integer, voltas from api.linha_do_pedido('ped-1') where etapa = 'gravacao' $$,
                  $$ values (480, 120, 360, 2) $$, 'gravação: 2 h trabalhadas, 6 h de espera e 2 voltas');
select results_eq($$ select total_min::integer, trabalhado_min::integer, espera_min::integer, voltas from api.linha_do_pedido('ped-1') where etapa = 'triagem' $$,
                  $$ values (90, null::integer, null::integer, null::integer) $$, 'sem o evento de início: só o total, sem espera zero');
select is((select count(*) from api.linha_do_pedido('outro')), 0::bigint, 'pedido sem leitura: nada');
select teste.sair();
select teste.entrar('aal1');
select is((select count(*) from api.linha_do_pedido('ped-1')), 0::bigint, 'sem as duas etapas: nada');
select teste.sair();
select is((select count(*) from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id where r.extras ? 'etapa' and r.pessoa is not null), 0::bigint, 'nenhuma etapa carrega pessoa');
select * from finish();
rollback;
