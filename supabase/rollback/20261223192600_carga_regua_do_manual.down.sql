-- Desfaz 20261223192600_carga_regua_do_manual.sql.
-- ATENÇÃO: tira as chaves da carga MESMO que o valor já tenha sido ajustado (o histórico guarda o
-- valor anterior). Em produção, só com liberação do dono.
select set_config('p360.motivo', 'reversão da carga da etapa 057', false);
delete from config.parametro where chave in ('prazo.aceite_min', 'prazo.recebimento_h', 'prazo.triagem_h', 'prazo.laser_h', 'prazo.manuseio_h', 'prazo.expedicao_h', 'estoque.sem_pedido_dias', 'prazo.cotacao_h_util', 'prazo.mockup_h_util', 'prazo.credito_h_util', 'prazo.orcamento_alta_h', 'prazo.orcamento_media_h', 'prazo.orcamento_baixa_h', 'gravacao.perda_max_pct', 'financeiro.inadimplencia_dias', 'cliente.protecao_dias', 'margem.piso_multiplo_custo', 'margem.alcada_vendedor_pct', 'margem.markup_padrao', 'frete.rateio', 'compras.tolerancia_quantidade_pct', 'compras.tolerancia_unitario_reais', 'compras.tolerancia_total_reais', 'compras.atraso_tolerado_dias', 'comissao.firme_dias', 'tarefa.atrasada_direcao_dias', 'tarefa.risco_iminente_dias');
select set_config('p360.motivo', '', false);
