-- Verifica 20261225101600_alerta_fase_silencio.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = (select count(*) from alerta.regra) then 'ok: toda regra tem linha na fase de silêncio'
            else 'FALHOU: regra sem linha em alerta.fase_silencio' end
from alerta.fase_silencio;

select case when count(*) = 2 and count(*) filter (where f.estado = 'liberada') = 2
            then 'ok: só as 2 regras de segurança física nascem liberadas: ' || string_agg(r.nome, ' · ' order by r.codigo)
            else 'FALHOU: regras de segurança física fora do esperado' end
from alerta.regra r join alerta.fase_silencio f on f.regra = r.codigo where r.seguranca_fisica;

select case when count(*) = 0 then 'ok: nenhuma outra regra nasce liberada'
            else 'FALHOU: ' || count(*) || ' regras comuns liberadas sem decisão do dono' end
from alerta.fase_silencio f join alerta.regra r on r.codigo = f.regra
where f.estado = 'liberada' and not r.seguranca_fisica and f.decidido_por is null;

select case when not has_function_privilege('anon', 'alerta.decidir_silencio(text, text, text)', 'execute')
            then 'ok: anon não executa alerta.decidir_silencio'
            else 'FALHOU: anon executa alerta.decidir_silencio' end;
