-- Etapa 103: lista de presença. Terça 05/01/2027. Setores e escalas fictícios.
begin;
set local search_path = extensions, pg_catalog;
select plan(12);
select teste.criar_personagens();
delete from alerta.entrega; delete from alerta.lista_presenca_enviada;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
delete from nucleo.escala_ref;
update nucleo.setor set ativo = false;
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');
insert into nucleo.setor (chave_origem, nome_exibicao, sistema_origem) values
  ('setor-ficticio-a', 'Setor Fictício A', 'teste'), ('setor-ficticio-b', 'Setor Fictício B', 'teste');
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, vigente_de, sistema_origem)
select 'escala-ficticia-manha', 'setor', id, '{1,2,3,4,5}'::smallint[], time '08:00', time '12:00', date '2026-01-01', 'teste' from nucleo.setor where chave_origem = 'setor-ficticio-a'
union all
select 'escala-ficticia-tarde', 'setor', id, '{1,2,3,4,5}'::smallint[], time '13:00', time '18:00', date '2026-01-01', 'teste' from nucleo.setor where chave_origem = 'setor-ficticio-a';
create function pg_temp.dp(p_codigo text, p_setor text, p_valor numeric, p_quando timestamptz) returns void language sql as $$
  select medida.gravar_valor(p_codigo, medida.obter_recorte(p_setor => p_setor), 'dia', (p_quando at time zone 'America/Sao_Paulo')::date,
                             (p_quando at time zone 'America/Sao_Paulo')::date, p_valor, null, 'pessoas', 'simulador', p_quando);
$$;

select is((select schedule from cron.job where jobname = 'lista-presenca'), '*/5 * * * *', 'rotina lista-presenca a cada 5 minutos');

-- Sem dado do DP: nada é enviado e o motivo fica registrado.
select is(alerta.enviar_listas_presenca(timestamptz '2027-01-05 08:30-03'), 0, 'sem dado do DP nenhuma lista é enviada');
select is((select count(*)::integer from alerta.entrega where tipo = 'lista_presenca'), 0, 'a fila não recebe nada');
select is((select string_agg(resultado || ' · ' || left(motivo, 39), ' | ' order by alvo) from alerta.lista_presenca_enviada where not escala_nao_cadastrada),
          'sem_dado · sem leitura de presença do DP neste dia', 'o motivo fica registrado para a escala das 08:00');

-- Com dado do DP: 08:00 gera às 08:30, uma só vez.
delete from alerta.lista_presenca_enviada;
select pg_temp.dp('P10.F1.I01', 'setor-ficticio-a', 7, timestamptz '2027-01-05 08:20-03');
select pg_temp.dp('P10.F1.I02', 'setor-ficticio-a', 1, timestamptz '2027-01-05 08:20-03');
select pg_temp.dp('P10.F1.I03', 'setor-ficticio-a', 2, timestamptz '2027-01-05 08:20-03');
select is(alerta.enviar_listas_presenca(timestamptz '2027-01-05 08:25-03'), 0, '08:25: ainda não é hora da lista da escala das 08:00');
select is(alerta.enviar_listas_presenca(timestamptz '2027-01-05 08:30-03'), 1, '08:30: a lista da escala das 08:00 é enfileirada');
select is(alerta.enviar_listas_presenca(timestamptz '2027-01-05 08:35-03'), 0, '08:35: não repete (uma vez por escala e dia)');
select is((select carga ->> 'texto' from alerta.entrega where tipo = 'lista_presenca'),
          'Presentes: 7 · Atrasados: sem dado · Ausentes: 1 · Afastados: 2', 'texto só com contagens; afastamento sem motivo');

-- Duas escalas no mesmo dia geram duas listas.
select pg_temp.dp('P10.F1.I01', 'setor-ficticio-a', 6, timestamptz '2027-01-05 13:20-03');
select is(alerta.enviar_listas_presenca(timestamptz '2027-01-05 13:30-03'), 1, '13:30: a lista da escala das 13:00 é enfileirada');
select is((select string_agg(to_char(inicio, 'HH24:MI') || '→' || to_char(registrado_em at time zone 'America/Sao_Paulo', 'HH24:MI'), ', ' order by inicio)
           from alerta.lista_presenca_enviada where resultado = 'enfileirada'), '08:00→08:30, 13:00→13:30', 'duas escalas, duas listas, com os horários');

-- Setor sem escala cadastrada: 08h–18h, marcado.
select pg_temp.dp('P10.F1.I01', 'setor-ficticio-b', 4, timestamptz '2027-01-06 08:10-03');
select is(alerta.enviar_listas_presenca(timestamptz '2027-01-06 08:30-03'), 1, 'setor sem escala usa 08h e sai às 08:30 (a escala do setor A não tem dado neste dia)');
select ok((select carga ->> 'texto' from alerta.entrega where tipo = 'lista_presenca' and dia = date '2027-01-06') like '%escala não cadastrada%',
          'a lista do setor sem escala sai marcada "escala não cadastrada"');

select * from finish();
rollback;
