-- Caso 06 · regra em fase de silêncio não envia aviso a ninguém; aparece só no painel.
-- Decisão que prova: Q67 e Q79 (2 a 4 semanas só no painel; o dono libera uma a uma).
begin;
set local search_path = extensions, pg_catalog;
select plan(5);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.pendencia; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
update alerta.regra set indicador = null;   -- só as regras deste caso são avaliadas
update ingestao.item_aceito set aplicado_em = now() where aplicado_em is null;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now() - interval '3 days', 'em_implantacao');
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
create temp table t as select medida.obter_recorte() as recorte;
-- Três regras "na hora" comuns, todas disparando.
update alerta.regra set indicador = 'P07.F1.I0' || right(codigo, 1), tipo = 'limite_simples', quando_avisar = 'na_hora', comparacao = 'maior', confirmacao_min = null
where codigo in ('A-P07-G0-01', 'A-P07-G0-02', 'A-P07-G0-03');
select set_config('p360.motivo', 'caso 06 do motor', true);
update config.limite_alerta set valor = 5 where regra_codigo in ('A-P07-G0-01', 'A-P07-G0-02', 'A-P07-G0-03') and nome_limite = 'limite principal';
select medida.gravar_valor(c, (select recorte from t), 'agora', current_date, current_date, 9, 20, null, 'simulador', now())
from unnest(array['P07.F1.I01', 'P07.F1.I02', 'P07.F1.I03']) c;
select alerta.atualizar_silencio();
select alerta.avaliar();

select is((select count(*)::integer from alerta.ocorrencia), 3, 'as 3 regras dispararam');
select is((select string_agg(distinct estado, ',') from alerta.ocorrencia), 'silencio', 'e as 3 ocorrências nasceram no estado silêncio');
select is((select count(*)::integer from alerta.entrega), 0, '0 linhas em alerta.entrega: ninguém recebe mensagem');
select is((select count(*)::integer from alerta.sinal_critico), 0, 'e nada vai para o canal em tempo real');
select teste.entrar('master');
select is((select count(*)::integer from api.alertas(7) where em_silencio), 3, 'no painel as 3 aparecem, marcadas "em silêncio"');
select teste.sair();

select * from finish();
rollback;
