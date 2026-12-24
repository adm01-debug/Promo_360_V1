-- Verifica 20261230000000_alertas_ligados.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 40 then 'ok: as 40 regras têm indicador'
            else 'FALHOU: esperadas 40 regras ligadas por esta migration, achadas ' || count(*) end
from alerta.regra r
where r.indicador is not null and r.codigo in ('A-P01-G0-04', 'A-P03-G0-07', 'A-P04-G0-03', 'A-P04-G0-12', 'A-P04-G0-18', 'A-P05-G0-04', 'A-P07-G0-04', 'A-P07-G0-09', 'A-P07-G0-10', 'A-P08-G0-07', 'A-P08-G0-08', 'A-P09-G0-05', 'A-P09-G0-07', 'A-P10-G0-09', 'A-P10-G0-10', 'A-P10-G0-20', 'A-P10-G0-21', 'A-P10-G0-23', 'A-P10-G0-24', 'A-P10-G0-25', 'A-P10-G0-27', 'A-P10-G0-28', 'A-P10-G0-29', 'A-P10-G0-30', 'A-P10-G0-31', 'A-P10-G0-32', 'A-P11-G3-01', 'A-P11-G3-03', 'A-P11-G4-05', 'A-P11-G4-06', 'A-P12-G4-01', 'A-P12-G5-01', 'A-P12-G7-02', 'A-P12-G7-03', 'A-P12-G8-07', 'A-P12-G9-02', 'A-P13-G0-03', 'A-P13-G0-09', 'A-P13-G0-14', 'A-P13-G0-16');

select case when count(*) = 34 then 'ok: 34 regras disparam por contagem de casos'
            else 'FALHOU: esperadas 34 regras com conta_casos, achadas ' || count(*) end
from alerta.regra where conta_casos and codigo in ('A-P01-G0-04', 'A-P03-G0-07', 'A-P04-G0-03', 'A-P04-G0-12', 'A-P04-G0-18', 'A-P05-G0-04', 'A-P07-G0-04', 'A-P07-G0-09', 'A-P07-G0-10', 'A-P08-G0-07', 'A-P08-G0-08', 'A-P09-G0-05', 'A-P09-G0-07', 'A-P10-G0-09', 'A-P10-G0-10', 'A-P10-G0-20', 'A-P10-G0-21', 'A-P10-G0-23', 'A-P10-G0-24', 'A-P10-G0-25', 'A-P10-G0-27', 'A-P10-G0-28', 'A-P10-G0-29', 'A-P10-G0-30', 'A-P10-G0-31', 'A-P10-G0-32', 'A-P11-G3-01', 'A-P11-G3-03', 'A-P11-G4-05', 'A-P11-G4-06', 'A-P12-G4-01', 'A-P12-G5-01', 'A-P12-G7-02', 'A-P12-G7-03', 'A-P12-G8-07', 'A-P12-G9-02', 'A-P13-G0-03', 'A-P13-G0-09', 'A-P13-G0-14', 'A-P13-G0-16');

select case when count(*) = 0 then 'ok: nenhuma regra ligada aqui sai do silêncio sem decisão do dono'
            else 'FALHOU: ' || count(*) || ' regras avisariam sem a fase de silêncio' end
from alerta.regra r
where r.codigo in ('A-P01-G0-04', 'A-P03-G0-07', 'A-P04-G0-03', 'A-P04-G0-12', 'A-P04-G0-18', 'A-P05-G0-04', 'A-P07-G0-04', 'A-P07-G0-09', 'A-P07-G0-10', 'A-P08-G0-07', 'A-P08-G0-08', 'A-P09-G0-05', 'A-P09-G0-07', 'A-P10-G0-09', 'A-P10-G0-10', 'A-P10-G0-20', 'A-P10-G0-21', 'A-P10-G0-23', 'A-P10-G0-24', 'A-P10-G0-25', 'A-P10-G0-27', 'A-P10-G0-28', 'A-P10-G0-29', 'A-P10-G0-30', 'A-P10-G0-31', 'A-P10-G0-32', 'A-P11-G3-01', 'A-P11-G3-03', 'A-P11-G4-05', 'A-P11-G4-06', 'A-P12-G4-01', 'A-P12-G5-01', 'A-P12-G7-02', 'A-P12-G7-03', 'A-P12-G8-07', 'A-P12-G9-02', 'A-P13-G0-03', 'A-P13-G0-09', 'A-P13-G0-14', 'A-P13-G0-16')
  and (r.seguranca_fisica or exists (select 1 from alerta.fase_silencio f
                                     where f.regra = r.codigo and f.estado = 'liberada' and f.decidido_por is null));

select case when count(*) = 0 then 'ok: toda regra de nível pessoa continua atrás da chave jurídica'
            else 'FALHOU: regra de nível pessoa sem chave jurídica' end
from alerta.regra where nivel = 'pessoa' and chave_juridica is null;

select case when position('conta_casos' in pg_get_functiondef('alerta.avaliar(timestamptz)'::regprocedure)) > 0
            then 'ok: o motor considera a contagem de casos' else 'FALHOU: alerta.avaliar não considera conta_casos' end;
