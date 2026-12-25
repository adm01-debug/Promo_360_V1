-- Etapa 230: "Coordenador de RH" e "TI" apontam para o coordenador do setor escolhido, lido do DP.
begin;
set local search_path = extensions, pg_catalog;
select plan(17);
select teste.criar_personagens();
delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia; delete from alerta.resumo_enviado;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-dono', 'Dono Fictício', 'teste'), ('dp-rh', 'Coordenadora RH', 'teste'), ('dp-novo', 'Coordenador Novo', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-dono') where perfil_codigo = 'master';
insert into nucleo.setor (chave_origem, nome_exibicao, sistema_origem, coordenador_chave_dp) values ('setor-rh', 'Setor RH', 'teste', 'dp-rh'), ('setor-gravacao', 'Setor Gravação', 'teste', 'dp-rh');
create temp table s as select id from nucleo.setor where chave_origem = 'setor-rh';
grant select on s to authenticated;
create function pg_temp.quem(p_setor text) returns text language sql as $$
  with o as (
    insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte)
    select r.codigo, medida.obter_recorte(p_setor => p_setor), r.painel, 'departamento', 9, 5, 'critico', 'ativo', r.codigo, 'simulador'
    from alerta.regra r where r.grupo_destinatario = 'posto_critico_descoberto' order by r.codigo limit 1
    on conflict do nothing returning id)
  select null from o;
  select string_agg(coalesce(p.chave_dp, 'ninguém') || ':' || d.papel, ',' order by d.papel)
  from alerta.destinatarios((select max(id) from alerta.ocorrencia)) d left join nucleo.pessoa_ref p on p.id = d.pessoa_id;
$$;

select is(alerta.pessoa_do_papel('coordenador_rh', null), null, 'sem setor escolhido, RH não aponta para ninguém');
select is(alerta.pessoa_do_papel('papel que não existe', null), null, 'papel desconhecido: ninguém');

select teste.entrar('leitor_com');
select throws_ok($$ select * from api.administracao_papeis() $$, '42501', null, 'leitor não lê os papéis');
select throws_ok($$ select api.administracao_definir_papel('ti', null, 'x') $$, '42501', null, 'leitor não muda papel');
select teste.sair();

select teste.entrar('master');
select is((select count(*) from api.administracao_papeis() where setor_id is null), 2::bigint, 'os dois papéis aparecem, ainda sem setor');
select throws_ok($$ select api.administracao_definir_papel('coordenador_rh', (select id from s), ' ') $$, '22023', null, 'sem motivo não grava');
select throws_ok($$ select api.administracao_definir_papel('dono', (select id from s), 'x') $$, '23514', null, 'só RH e TI têm setor');
select lives_ok($$ select api.administracao_definir_papel('coordenador_rh', (select id from s), 'o RH é este') $$, 'dono escolhe o setor do RH');
select is((select setor_nome || ' · ' || pessoa_nome from api.administracao_papeis() where papel = 'coordenador_rh'), 'Setor RH · Coordenadora RH', 'a tela mostra o setor e quem é a pessoa hoje');
select is((select bool_and(resolvido) from api.administracao_destinatarios() where papel = 'coordenador_rh'), true, 'e o destinatário deixa de estar sem pessoa');
select is((select registro_nome from api.administracao_historico(1, 0, 'config.papel_setor')), 'Setor RH', 'a escolha fica no histórico, com o nome do setor');
select teste.sair();

select is(pg_temp.quem('setor-gravacao'), 'dp-rh:coordenador_do_setor,dp-dono:dono', 'quem é coordenador do setor e do RH recebe um aviso só');
update nucleo.setor set coordenador_chave_dp = 'dp-novo' where chave_origem = 'setor-rh';
select is((select string_agg(coalesce(p.chave_dp, 'ninguém') || ':' || d.papel, ',' order by d.papel) from alerta.destinatarios((select max(id) from alerta.ocorrencia)) d left join nucleo.pessoa_ref p on p.id = d.pessoa_id),
  'dp-rh:coordenador_do_setor,dp-novo:coordenador_rh,dp-dono:dono', 'trocou o coordenador no DP: o aviso já vai para o novo');
update nucleo.pessoa_ref set situacao = 'desligado' where chave_dp = 'dp-novo';
select is(alerta.pessoa_do_papel('coordenador_rh', null), null, 'desligado no DP deixa de receber');
update nucleo.pessoa_ref set situacao = 'ativo' where chave_dp = 'dp-novo';

-- O resumo do dia também resolve RH e TI.
insert into config.destinatario_aviso (grupo, papel, canal, modo) values ('dono', 'coordenador_rh', 'email', 'resumo_8h');
select alerta.preparar_resumo(timestamptz '2027-01-12 10:00:00+00');
select is((select string_agg(p.chave_dp, ',') from alerta.entrega e join nucleo.pessoa_ref p on p.id = e.destinatario where e.tipo = 'resumo'), 'dp-novo', 'o resumo vai para o coordenador do RH');

select teste.entrar('master');
select lives_ok($$ select api.administracao_definir_papel('coordenador_rh', null, 'desfazer') $$, 'dono desfaz a escolha');
select is((select setor_id from api.administracao_papeis() where papel = 'coordenador_rh'), null, 'e o papel volta a ficar sem setor');
select teste.sair();
select * from finish();
rollback;
