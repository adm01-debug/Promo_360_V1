-- Desfaz 20261231000000_alertas_decisoes_do_dono.sql: desliga as 12 regras, encerra as ocorrências abertas delas e devolve tipo, texto e limite.
-- Nenhuma chave ou decisão de silêncio é apagada; limite ajustado depois na administração fica como está.

update alerta.ocorrencia o set encerrada_em = clock_timestamp(), atualizada_em = clock_timestamp()
where o.encerrada_em is null and o.regra in ('A-P03-G0-09', 'A-P04-G0-07', 'A-P06-G0-07', 'A-P06-G0-11', 'A-P07-G0-08', 'A-P08-G0-09', 'A-P09-G0-03', 'A-P10-G0-16', 'A-P11-G1-09', 'A-P11-G1-16', 'A-P12-G5-03', 'A-P13-G0-11');

delete from alerta.condicao_pendente c where c.regra in ('A-P03-G0-09', 'A-P04-G0-07', 'A-P06-G0-07', 'A-P06-G0-11', 'A-P07-G0-08', 'A-P08-G0-09', 'A-P09-G0-03', 'A-P10-G0-16', 'A-P11-G1-09', 'A-P11-G1-16', 'A-P12-G5-03', 'A-P13-G0-11');

update alerta.regra r
set indicador = null, comparacao = 'maior', periodo_tipo = null, conta_casos = false, tipo = v.tipo, texto_regra = v.texto
from (values
  ('A-P03-G0-09', 'limite_simples', 'Cliente entre os 20 maiores com margem de 12 meses abaixo do piso (precisa de 12 meses de dado).'),
  ('A-P04-G0-07', 'limite_simples', 'Pedido liberado para cliente com boleto vencido ou acima do limite, sem autorização registrada: qualquer ocorrência.'),
  ('A-P06-G0-07', 'limite_simples', 'Material parado em qualquer etapa acima de 2 vezes o prazo da regra (recebimento 4 h, triagem 8 h, manuseio 8 h, expedição 24 h). O multiplicador é proposta inicial.'),
  ('A-P06-G0-11', 'limite_simples', 'Ocupação de qualquer área acima de 85%; item de embalagem com menos de 7 dias de cobertura (proposta inicial, ajustável).'),
  ('A-P07-G0-08', 'limite_simples', 'Abaixo de 95% no setor na semana, ou queda de 3 pontos em uma técnica (proposta inicial, ajustável).'),
  ('A-P08-G0-09', 'limite_simples', 'Entregas concluídas há mais de 5 dias sem comprovante (proposta inicial, ajustável).'),
  ('A-P09-G0-03', 'limite_simples', 'Qualquer reclamação detectada em cliente com pedido em andamento (proposta inicial, ajustável).'),
  ('A-P10-G0-16', 'limite_simples', 'Mais de 2 horas extras no dia ou intervalo de almoço menor que 1 hora.'),
  ('A-P11-G1-09', 'segundo_sinal', 'Qualquer acesso, em qualquer sistema, depois da data de desligamento; ou conta ainda ativa 1 dia depois.'),
  ('A-P11-G1-16', 'segundo_sinal', 'Pedido formalizado sem e-mail de aprovação do cliente e sem conversa registrada no Singu nos 30 dias anteriores.'),
  ('A-P12-G5-03', 'repeticao', 'Ausência longa ou tempo fora somado em 3 ou mais dias dentro de 10 dias úteis.'),
  ('A-P13-G0-11', 'limite_simples', 'Aberta há mais de 10 dias úteis.')
) as v (codigo, tipo, texto)
where r.codigo = v.codigo;

select set_config('p360.motivo', 'reversão da migration 20261231000000', true);
update config.limite_alerta
set valor = 10, unidade = 'dias úteis', fonte = 'ficha 13 (primeiro número do texto da regra)'
where regra_codigo = 'A-P13-G0-11' and nome_limite = 'limite principal' and valor = 14 and fonte = 'decisão do dono de 24/12 (Q112)';
