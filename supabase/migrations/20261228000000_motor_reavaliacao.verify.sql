-- Verifica 20261228000000_motor_reavaliacao.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when pg_get_functiondef('alerta.avaliar(timestamp with time zone)'::regprocedure) like '%periodo_vigente%'
            then 'ok: o avaliador filtra período e idade' else 'FALHOU: o avaliador aceita leitura velha' end;
select case when pg_get_functiondef('alerta.avaliar(timestamp with time zone)'::regprocedure) like '%contexto_suprime(o.regra%'
            then 'ok: a supressão é revista' else 'FALHOU: a supressão não é revista' end;
select case when pg_get_functiondef('medida.calcular_semaforo(timestamp with time zone)'::regprocedure) like '%v_vencida%'
            then 'ok: o semáforo ignora leitura vencida' else 'FALHOU: o semáforo pinta leitura vencida' end;
