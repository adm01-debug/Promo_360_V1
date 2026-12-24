-- Etapa 095 · lote F4-2 · liga 12 regras de alerta conforme as decisões do dono de 24/12 (Q95 a Q112).
-- O dono aceitou as sugestões da tabela de docs/paineis/ALERTAS-LIGACAO.md. Ficam sem indicador as regras em que a
-- decisão exige número novo na origem ou um valor em reais ainda não informado (docs/paineis/NUMEROS-POR-SISTEMA.md).
-- Três regras deixam de esperar segundo sinal ou de contar dias na série: o número já vem cruzado ou já contado pela origem.
-- Único limite alterado: A-P13-G0-11, de 10 dias úteis para 14 corridos (Q112). Fase de silêncio e chave jurídica não mudam.
-- Verificação: 20261231000000_alertas_decisoes_do_dono.verify.sql · Reversão: supabase/rollback/20261231000000_alertas_decisoes_do_dono.down.sql

update alerta.regra r
set indicador = v.indicador, comparacao = v.comparacao, periodo_tipo = v.periodo_tipo, conta_casos = v.conta_casos,
    tipo = coalesce(v.tipo, r.tipo), texto_regra = coalesce(v.texto, r.texto_regra)
from (values
  ('A-P03-G0-09', 'P03.F5.I06', 'maior', null::text, true, null::text, 'Cliente entre os 20 maiores com margem de 12 meses abaixo da média da empresa (precisa de 12 meses de dado).'::text),
  ('A-P04-G0-07', 'P04.F3.I04', 'maior', null::text, true, null::text, 'Pedido novo para cliente com boleto vencido ou acima do limite, mesmo já autorizado: qualquer ocorrência.'::text),
  ('A-P06-G0-07', 'P06.E.04', 'maior', null::text, true, null::text, 'Material parado além do prazo da etapa (recebimento 4 h, triagem 8 h, manuseio 8 h, expedição 24 h): qualquer ocorrência.'::text),
  ('A-P06-G0-11', 'P06.F5.I01', 'maior', null::text, false, null::text, 'Ocupação de qualquer área acima de 85%. A parte de embalagem fica para depois.'::text),
  ('A-P07-G0-08', 'P07.F2.I01', 'menor', 'semana'::text, false, null::text, 'Aprovação na primeira vez abaixo de 95% na semana. A queda de 3 pontos por técnica fica para depois.'::text),
  ('A-P08-G0-09', 'P08.E.06', 'maior', null::text, true, null::text, null::text),
  ('A-P09-G0-03', 'P09.F4.I04', 'maior', null::text, true, null::text, 'Qualquer reclamação detectada, de cliente com ou sem pedido em andamento.'::text),
  ('A-P10-G0-16', 'P10.F3.I06', 'maior', null::text, true, null::text, 'Mais de 2 horas extras no dia, intervalo de almoço menor que 1 hora ou menos de 11 horas de descanso.'::text),
  ('A-P11-G1-09', 'P13.F5.I04', 'maior', null::text, true, 'limite_simples'::text, 'Conta de colaborador desligado ainda ativa em algum sistema: qualquer ocorrência.'::text),
  ('A-P11-G1-16', 'P11.F7.I04', 'maior', null::text, true, 'limite_simples'::text, 'Pedido formalizado sem aprovação do cliente localizável: qualquer ocorrência.'::text),
  ('A-P12-G5-03', 'P12.F14.I03', 'maior_igual', null::text, false, 'limite_simples'::text, 'Ausência longa em 3 ou mais dias dentro de 10 dias úteis.'::text),
  ('A-P13-G0-11', 'P13.F5.I02', 'maior', null::text, false, null::text, 'Aberta há mais de 14 dias corridos.'::text)
) as v (codigo, indicador, comparacao, periodo_tipo, conta_casos, tipo, texto)
where r.codigo = v.codigo and r.indicador is null;

-- Só troca o valor de origem: ajuste já feito na administração não é sobrescrito.
select set_config('p360.motivo', 'Q112: falha grave conta 14 dias corridos (decisão do dono de 24/12)', true);
update config.limite_alerta
set valor = 14, unidade = 'dias', fonte = 'decisão do dono de 24/12 (Q112)', estado = 'vigente'
where regra_codigo = 'A-P13-G0-11' and nome_limite = 'limite principal' and valor = 10 and unidade = 'dias úteis';
