-- Etapa 079: cruzamento só por chave do dono; nome nunca resolve.
begin;
set local search_path = extensions, pg_catalog;

select plan(15);

select teste.criar_personagens();
insert into medida.indicador (codigo, painel, familia, nome) values ('P07.F1.I01', 7, 'F1', 'indicador de teste')
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('simulador', '1', 'indicadores-360.v1', current_date);
insert into ingestao.mapa_chave (tipo, fonte, chave_na_fonte, chave_mestra, origem) values
  ('pessoa', 'hello', 'ramal-ficticio-12', 'dp-ficticio-leitor_com', 'hello');

-- Chave conhecida resolve.
select is(ingestao.resolver_chave('pessoa', 'simulador', 'dp-ficticio-leitor_com'), 'dp-ficticio-leitor_com',
          'chave do DP que existe no cadastro resolve para ela mesma');
select is(ingestao.resolver_chave('pessoa', 'hello', 'ramal-ficticio-12'), 'dp-ficticio-leitor_com',
          'chave própria da fonte resolve pela tradução do mapa');
select is(ingestao.resolver_chave('cliente', 'singu', 'singu-ficticio-1'), 'singu-ficticio-1', 'o dono da chave é aceito como está');

-- Chave desconhecida e nome não resolvem.
select is(ingestao.resolver_chave('pessoa', 'simulador', 'dp-que-nao-existe'), null, 'chave desconhecida: nulo');
select is(ingestao.resolver_chave('cliente', 'champions', 'singu-ficticio-1'), null, 'cliente que o Singu ainda não informou: nulo');
select is(
  ingestao.resolver_chave('pessoa', 'simulador', (select nome_exibicao from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_com')),
  null, 'nome igual ao de um colaborador não resolve nada');
select is(ingestao.resolver_chave('pessoa', 'simulador', '   '), null, 'valor vazio: nulo');
select is(ingestao.resolver_chave('produto', 'simulador', 'qualquer'), null, 'tipo sem chave mestra: nulo');

-- O recorte: troca pela chave mestra, ou diz qual tipo não casou.
select is(ingestao.recorte_resolvido('hello', '{"pessoa": "ramal-ficticio-12", "setor": "comercial"}') ->> 'pessoa',
          'dp-ficticio-leitor_com', 'recorte sai com a chave mestra da pessoa');
select is(ingestao.recorte_resolvido('simulador', '{"pessoa": "alguem-sem-chave"}'), '{"chave_nao_casa": "pessoa"}'::jsonb,
          'recorte com chave que não casa devolve o tipo');
-- O que o dono informa fica conhecido para as outras fontes.
select is(ingestao.recorte_resolvido('singu', '{"cliente": "singu-ficticio-1"}') ->> 'cliente', 'singu-ficticio-1', 'o Singu informa o cliente');
select is(ingestao.resolver_chave('cliente', 'champions', 'singu-ficticio-1'), 'singu-ficticio-1',
          'depois disso, outra fonte que cita a mesma chave resolve');

-- Na carga: item com chave desconhecida vai para rejeitado; o item no nível setor entra.
create function pg_temp.processar(p_itens jsonb) returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint;
begin
  insert into net._http_response (id, status_code, timed_out, content) values (v_pedido, 200, false, jsonb_build_object(
    'contrato_versao', '1', 'fonte', 'simulador',
    'gerado_em', to_char(now() - interval '5 seconds', 'YYYY-MM-DD"T"HH24:MI:SSOF":00"'),
    'sinal_de_vida', to_char(now() - interval '5 seconds', 'YYYY-MM-DD"T"HH24:MI:SSOF":00"'), 'itens', p_itens)::text);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http)
  values ('simulador', v_pedido, clock_timestamp(), 200) returning id into v_id;
  perform ingestao.processar_carga(v_id);
  return (select itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where id = v_id);
end $$;
select is(pg_temp.processar('[
  {"codigo": "P07.F1.I01", "recorte": {"setor": "gravacao"}, "periodo": {"tipo": "dia", "inicio": "2026-12-01", "fim": "2026-12-01"}, "valor": 5, "unidade": "ordens"},
  {"codigo": "P07.F1.I01", "recorte": {"setor": "gravacao", "pessoa": "operador-sem-chave"}, "periodo": {"tipo": "dia", "inicio": "2026-12-01", "fim": "2026-12-01"}, "valor": 2, "unidade": "ordens"}
]'), '1+1', 'o item do setor entra; o item da pessoa sem chave é recusado');
select is((select motivo || ':' || campo from ingestao.rejeitado), 'chave_nao_casa:pessoa', 'recusado com chave_nao_casa e o tipo da chave');

-- Quem lê o mapa.
select teste.entrar('coordenador');
select is((select count(*) from ingestao.mapa_chave), 0::bigint, 'coordenador não lê o mapa de chaves');
select teste.sair();

select * from finish();
rollback;
