-- Verifica 20261231000000_alertas_decisoes_do_dono.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 12 then 'ok: as 12 regras decididas têm indicador'
            else 'FALHOU: esperadas 12 regras ligadas por esta migration, achadas ' || count(*) end
from alerta.regra where indicador is not null and codigo in ('A-P03-G0-09', 'A-P04-G0-07', 'A-P06-G0-07', 'A-P06-G0-11', 'A-P07-G0-08', 'A-P08-G0-09', 'A-P09-G0-03', 'A-P10-G0-16', 'A-P11-G1-09', 'A-P11-G1-16', 'A-P12-G5-03', 'A-P13-G0-11');

select case when count(*) = 8 then 'ok: as 8 pendentes seguem sem indicador'
            else 'FALHOU: regra pendente de número foi ligada' end
from alerta.regra where indicador is null and codigo in ('A-P01-G0-02', 'A-P04-G0-01', 'A-P03-G0-11', 'A-P10-G0-22', 'A-P12-G7-09', 'A-P13-G0-01', 'A-P13-G0-04', 'A-P13-G0-05');

select case when count(*) = 0 then 'ok: nenhuma regra ligada aqui sai do silêncio sem decisão do dono'
            else 'FALHOU: ' || count(*) || ' regras avisariam sem a fase de silêncio' end
from alerta.regra r
where r.codigo in ('A-P03-G0-09', 'A-P04-G0-07', 'A-P06-G0-07', 'A-P06-G0-11', 'A-P07-G0-08', 'A-P08-G0-09', 'A-P09-G0-03', 'A-P10-G0-16', 'A-P11-G1-09', 'A-P11-G1-16', 'A-P12-G5-03', 'A-P13-G0-11')
  and (r.seguranca_fisica or exists (select 1 from alerta.fase_silencio f
                                     where f.regra = r.codigo and f.estado = 'liberada' and f.decidido_por is null));

select case when count(*) = 1 then 'ok: ausência repetida continua atrás da chave jurídica'
            else 'FALHOU: A-P12-G5-03 sem a chave jurídica' end
from alerta.regra where codigo = 'A-P12-G5-03' and nivel = 'pessoa' and chave_juridica = 'tempo_fora_por_pessoa';

-- Valor diferente de 10 dias úteis: 14 da decisão, ou ajuste feito depois na administração.
select case when count(*) = 0 then 'ok: o limite de falha grave deixou os 10 dias úteis'
            else 'FALHOU: A-P13-G0-11 continua em 10 dias úteis' end
from config.limite_alerta
where regra_codigo = 'A-P13-G0-11' and nome_limite = 'limite principal' and valor = 10 and unidade = 'dias úteis';
