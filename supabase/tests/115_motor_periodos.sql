-- Correções: o resumo não mistura valor do dia com o do mês; a lista de presença sai em escala perto da meia-noite.
begin;
set local search_path = extensions, pg_catalog;
select plan(7);
select teste.criar_personagens();
delete from alerta.entrega; delete from alerta.lista_presenca_enviada; delete from medida.serie_diaria; delete from medida.valor_atual;
delete from nucleo.escala_ref; update nucleo.setor set ativo = false;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');

-- 13. Faturado é o do mês corrente, mesmo com um número do dia mais novo.
select medida.gravar_valor('P01.F2.I01', medida.obter_recorte(), 'mes', date '2027-01-01', date '2027-01-31', 1200, null, 'BRL', 'simulador', timestamptz '2027-01-05 06:00-03');
select medida.gravar_valor('P01.F2.I01', medida.obter_recorte(), 'dia', date '2027-01-05', date '2027-01-05', 50, null, 'BRL', 'simulador', timestamptz '2027-01-05 06:30-03');
select is((select alerta.numero_do_resumo('Faturamento', 'P01.F2.I01', timestamptz '2027-01-05 07:00-03') ->> 'valor'), '1200', 'o resumo traz o número do mês');
delete from medida.valor_atual where periodo_tipo = 'mes';
select is((select alerta.numero_do_resumo('Faturamento', 'P01.F2.I01', timestamptz '2027-01-05 07:00-03') ->> 'estado'), 'sem_dado', 'sem o mês, sem dado: o do dia não o substitui');

select medida.gravar_valor('P04.E.04', medida.obter_recorte(), 'semana', date '2027-01-04', date '2027-01-10', 70, null, 'BRL', 'simulador', timestamptz '2027-01-05 06:00-03');
select is((select alerta.numero_do_resumo('Contas da semana', 'P04.E.04', timestamptz '2027-01-05 07:00-03') ->> 'valor'), '70', 'retrato enviado por semana entra no resumo');

-- 18. Escalas que começam 23:00 e 23:45.
insert into nucleo.setor (chave_origem, nome_exibicao, sistema_origem) values
  ('setor-ficticio-n', 'Setor Noite', 'teste'), ('setor-ficticio-m', 'Setor Madrugada', 'teste');
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, vigente_de, sistema_origem)
select 'escala-' || chave_origem, 'setor', id, '{1,2,3,4,5}'::smallint[],
       case chave_origem when 'setor-ficticio-n' then time '23:00' else time '23:45' end, time '23:59', date '2026-01-01', 'teste'
from nucleo.setor where chave_origem in ('setor-ficticio-n', 'setor-ficticio-m');
select medida.gravar_valor('P10.F1.I01', medida.obter_recorte(p_setor => s), 'dia', date '2027-01-05', date '2027-01-05', 3, null, 'pessoas', 'simulador', q)
from (values ('setor-ficticio-n', timestamptz '2027-01-05 23:10-03'), ('setor-ficticio-m', timestamptz '2027-01-05 23:50-03')) v (s, q);
select alerta.enviar_listas_presenca(timestamptz '2027-01-05 23:35-03');
select is((select resultado from alerta.lista_presenca_enviada where inicio = time '23:00'), 'sem_destinatario', 'escala das 23:00 gera a lista às 23:30');
select alerta.enviar_listas_presenca(timestamptz '2027-01-06 00:20-03');
select is((select dia from alerta.lista_presenca_enviada where inicio = time '23:45'), date '2027-01-05', 'escala das 23:45 sai depois da meia-noite, no dia da escala');
select is((select resultado from alerta.lista_presenca_enviada where inicio = time '23:45'), 'sem_destinatario', 'com o dado do DP do dia da escala');
select is((select count(*)::integer from alerta.lista_presenca_enviada where inicio = time '23:00'), 1, 'sem repetir a das 23:00');

select * from finish();
rollback;
