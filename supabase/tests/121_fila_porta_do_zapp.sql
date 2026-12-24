-- Etapa 101: "duplicado" da porta do Zapp e texto do modelo no lote.
begin;
set local search_path = extensions, pg_catalog;
select plan(7);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
insert into alerta.entrega (tipo, dia, carga, destinatario, papel, canal, estado, proxima_tentativa_em)
select 'vigia', current_date, '{"titulo": "Aviso de teste"}', id, 'dono', 'whatsapp', 'pendente', now()
from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master';

select is((select alerta.proximo_lote(10) -> 0 ->> 'modelo_texto'), 'Promo 360 · {alerta} · {hora}. Abrir: {link}', 'o lote leva o texto do modelo');
select is(alerta.registrar_envio((select id from alerta.entrega), 'duplicado'), 'pendente', 'primeiro duplicado não vale como entregue');
select ok((select proxima_tentativa_em > now() + interval '5 minutes' and tentativas = 0 from alerta.entrega),
          'pergunta de novo depois de 5 minutos, sem gastar tentativa');
select is(alerta.registrar_envio((select id from alerta.entrega), 'duplicado'), 'pendente', 'repetido antes dos 5 minutos ainda não confirma');
update alerta.entrega set duplicado_em = now() - interval '6 minutes';
select is(alerta.registrar_envio((select id from alerta.entrega), 'duplicado'), 'entregue', 'duplicado 5 minutos depois: já foi enviado');
select ok((select entregue_em is not null and erro is null from alerta.entrega), 'com a hora da entrega e sem erro');
select is(alerta.registrar_envio((select id from alerta.entrega), 'duplicado'), 'entregue', 'e não reabre');

select * from finish();
rollback;
