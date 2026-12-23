-- Etapa 057 · lote F2-3 · a régua do manual (DD-159 e seções 7.1 e 7.2 de MELHORIAS): os prazos e
-- limites que o manual já fixa entram no lugar dos limites antigos dos painéis (vale a regra do dono).
-- Tolerância de atraso no ponto NÃO é carregada: vale a regra cadastrada no DP (Q83).
-- Primeira resposta ao cliente: fechada pela Q82 (15 e 30 minutos) e carregada na etapa 056.
-- Verificação: 20261223192600_carga_regua_do_manual.verify.sql · Reversão: supabase/rollback/20261223192600_carga_regua_do_manual.down.sql

select set_config('p360.motivo', 'carga inicial: régua do manual (etapa 057)', false);

insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('prazo.aceite_min', '15'::jsonb, 'min', 'Prazo de aceite.', 'DD-159', 'vigente', false),
  ('prazo.recebimento_h', '4'::jsonb, 'h úteis', 'Prazo de recebimento.', 'DD-159', 'vigente', false),
  ('prazo.triagem_h', '8'::jsonb, 'h úteis', 'Prazo de triagem.', 'DD-159', 'vigente', false),
  ('prazo.laser_h', '24'::jsonb, 'h úteis', 'Prazo da gravação a laser.', 'DD-159', 'vigente', false),
  ('prazo.manuseio_h', '8'::jsonb, 'h úteis', 'Prazo de manuseio.', 'DD-159', 'vigente', false),
  ('prazo.expedicao_h', '24'::jsonb, 'h úteis', 'Prazo de expedição.', 'DD-159', 'vigente', false),
  ('estoque.sem_pedido_dias', '30'::jsonb, 'dias', 'Estoque sem pedido há mais de quantos dias.', 'DD-159', 'vigente', false),
  ('prazo.cotacao_h_util', '8'::jsonb, 'h úteis', 'Prazo da cotação.', 'RN-16', 'vigente', false),
  ('prazo.mockup_h_util', '8'::jsonb, 'h úteis', 'Prazo do mockup.', 'RN-16', 'vigente', false),
  ('prazo.credito_h_util', '2'::jsonb, 'h úteis', 'Prazo da análise de crédito (era 4 h no painel antigo).', 'RN-07', 'vigente', false),
  ('prazo.orcamento_alta_h', '4'::jsonb, 'h', 'Prazo do orçamento de prioridade alta.', 'DEC-06', 'vigente', false),
  ('prazo.orcamento_media_h', '24'::jsonb, 'h', 'Prazo do orçamento de prioridade média.', 'DEC-06', 'vigente', false),
  ('prazo.orcamento_baixa_h', '48'::jsonb, 'h', 'Prazo do orçamento de prioridade baixa.', 'DEC-06', 'vigente', false),
  ('gravacao.perda_max_pct', '2'::jsonb, '%', 'Perda máxima de peças na gravação (era 3% no painel antigo).', 'RN-13', 'vigente', false),
  ('financeiro.inadimplencia_dias', '15'::jsonb, 'dias', 'Atraso a partir do qual conta como inadimplência (era 30 no painel antigo).', 'RN-09', 'vigente', false),
  ('cliente.protecao_dias', '180'::jsonb, 'dias', 'Proteção de carteira do cliente.', 'DD-41', 'vigente', false),
  ('margem.piso_multiplo_custo', '2'::jsonb, '× custo', 'Venda abaixo deste múltiplo do custo gera aviso, não bloqueio.', 'DD-150', 'vigente', false),
  ('margem.alcada_vendedor_pct', '10'::jsonb, '%', 'Alçada de desconto do vendedor; acima, o Coordenador Comercial aprova.', 'DD-150', 'vigente', false),
  ('margem.markup_padrao', '2.15'::jsonb, '× custo', 'Markup padrão.', 'DD-56', 'vigente', false),
  ('frete.rateio', '"peso"'::jsonb, null, 'Rateio do frete de transportadora (por valor só quando o frete é cobrado do cliente como percentual).', 'DD-112', 'vigente', false),
  ('compras.tolerancia_quantidade_pct', '3'::jsonb, '%', 'Tolerância de quantidade no recebimento (para mais ou para menos).', 'DD-136', 'vigente', false),
  ('compras.tolerancia_unitario_reais', '0.5'::jsonb, 'R$', 'Tolerância no valor unitário (para mais ou para menos).', 'DD-136', 'vigente', false),
  ('compras.tolerancia_total_reais', '50'::jsonb, 'R$', 'Tolerância no valor total (para mais ou para menos).', 'DD-136', 'vigente', false),
  ('compras.atraso_tolerado_dias', '2'::jsonb, 'dias', 'Atraso de recebimento de até quantos dias é só registrado.', 'DD-136', 'vigente', false),
  ('comissao.firme_dias', '15'::jsonb, 'dias', 'A comissão fica firme quantos dias depois do pedido.', 'DD-21', 'vigente', false),
  ('tarefa.atrasada_direcao_dias', '2'::jsonb, 'dias', 'Tarefa atrasada chega à direção com quantos dias de atraso (era 5 no painel antigo).', 'manual, seção 7.2', 'vigente', false),
  ('tarefa.risco_iminente_dias', '3'::jsonb, 'dias', 'Tarefa em risco iminente com quantos dias de atraso.', 'manual, seção 7.2', 'vigente', false)
on conflict (chave) do nothing;

select set_config('p360.motivo', '', false);
