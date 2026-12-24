-- Etapa 064: ingestao.validar_carga aceita a carga válida e reproduz cada motivo da lista fechada.
begin;
set local search_path = extensions, pg_catalog;

select plan(15);

insert into medida.indicador (codigo, painel, familia, nome, unidade) values
  ('P07.F1.I01', 7, 'F1', 'indicador de teste com unidade', 'ordens'),
  ('P07.F1.I02', 7, 'F1', 'indicador de teste sem unidade', null)
 on conflict (codigo) do update set nome = excluded.nome, unidade = excluded.unidade, ativo = true;

-- Monta uma resposta da porta com os itens dados; gerado_em = agora menos alguns segundos.
create function pg_temp.carga(p_itens jsonb, p_gerado text default null) returns jsonb
language sql as $$
  select jsonb_build_object(
    'contrato_versao', '1', 'fonte', 'fast',
    'gerado_em', coalesce(p_gerado, to_char(now() - interval '5 seconds', 'YYYY-MM-DD"T"HH24:MI:SSOF":00"')),
    'sinal_de_vida', to_char(now() - interval '6 seconds', 'YYYY-MM-DD"T"HH24:MI:SSOF":00"'),
    'itens', p_itens);
$$;
create function pg_temp.item(p_troca jsonb default '{}', p_tira text default null) returns jsonb
language sql as $$
  select ('{"codigo": "P07.F1.I01",
            "recorte": {"empresa": null, "setor": "gravacao", "pessoa": null, "cliente": null, "ramo": null, "produto": null},
            "periodo": {"tipo": "dia", "inicio": "2026-12-01", "fim": "2026-12-01"},
            "valor": 1, "unidade": "ordens", "n_amostra": 3,
            "referencia_abrir": "https://exemplo.invalid/ordens"}'::jsonb || p_troca) - coalesce(p_tira, '');
$$;
create function pg_temp.motivo(p_carga jsonb) returns text
language sql as $$
  select string_agg(coalesce(v.motivo, 'aceito'), ',' order by v.indice) from ingestao.validar_carga(p_carga, '1') v;
$$;

select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item()))), 'aceito', 'carga válida completa é aceita');
select is((select count(*) from ingestao.validar_carga(pg_temp.carga('[]'), '1')), 0::bigint,
          'carga vazia com sinal de vida não gera linha de recusa');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item('{}', 'unidade')))), 'esquema_invalido',
          'item sem unidade: esquema_invalido');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item('{"codigo": "P99.F1.I01"}')))), 'codigo_desconhecido',
          'código fora do catálogo: codigo_desconhecido');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item('{"unidade": "pecas"}')))), 'unidade_divergente',
          'unidade diferente da do catálogo: unidade_divergente');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item('{"codigo": "P07.F1.I02", "unidade": "qualquer"}')))),
          'aceito', 'catálogo ainda sem unidade: a unidade recebida não diverge');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item('{"cpf": "00000000000"}')))), 'dado_proibido',
          'item com campo cpf: dado_proibido');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item(
            '{"recorte": {"empresa": null, "pessoa": null, "nome": "Fulano de Teste"}}')))), 'dado_proibido',
          'recorte com campo de nome: dado_proibido');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item()),
            to_char(now() + interval '10 minutes', 'YYYY-MM-DD"T"HH24:MI:SSOF":00"'))), 'relogio_no_futuro',
          'gerado_em dez minutos à frente: relogio_no_futuro');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item()), '2026-12-01T10:00:00')), 'esquema_invalido',
          'gerado_em sem fuso: esquema_invalido');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item('{"referencia_abrir": "http://exemplo.invalid/x"}')))),
          'esquema_invalido', 'referencia_abrir sem https: esquema_invalido');
select is(pg_temp.motivo(pg_temp.carga(jsonb_build_array(pg_temp.item(), pg_temp.item('{"valor": "4"}'), pg_temp.item('{"valor": null}')))),
          'aceito,esquema_invalido,aceito', 'carga mista: cada item recebe o seu desfecho; valor nulo é aceito');
select is((select motivo from ingestao.validar_carga(pg_temp.carga('[]'), '2')), 'esquema_invalido',
          'versão que a função não conhece: esquema_invalido');

select is(
  (select count(*) from information_schema.routine_privileges
   where routine_schema = 'ingestao' and routine_name = 'validar_carga' and grantee in ('authenticated', 'anon', 'PUBLIC')),
  0::bigint, 'authenticated, anon e PUBLIC sem EXECUTE em ingestao.validar_carga');

select teste.criar_personagens();
select teste.entrar('master');
select throws_ok($$select * from ingestao.validar_carga('{}'::jsonb, '1')$$, '42501', null,
                 'nem o master, em sessão de usuário, executa ingestao.validar_carga');
select teste.sair();

select * from finish();
rollback;
