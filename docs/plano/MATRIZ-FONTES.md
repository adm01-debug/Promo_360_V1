# Matriz de ligações: cada número, de onde vem e o que falta

Gerado por `npx tsx scripts/gerar-matriz-fontes.ts` (não editar à mão). Retrato do banco: 2026-12-26 10:04. Sistemas ligados: champions.

- **chegando:** o número já está no banco. **ligado, espera o número:** o sistema já está ligado e declarou que manda, ou o alerta já vigia um número que ainda não chegou.
- **a ficha não diz:** o texto do painel não escreve a origem deste número; precisa ser definida antes de pedir a alguém.
- `≈` antes da origem: o nome na ficha é parecido, não igual.

## Resumo

| Situação | Indicadores | Números de entrada | Alertas | Total |
|---|---|---|---|---|
| chegando | 5 | 0 | 4 | 9 |
| ligado, espera o número | 7 | 0 | 52 | 59 |
| espera o sistema | 442 | 30 | 168 | 640 |
| o Promo 360 calcula; falta ligar | 1 | 0 | 34 | 35 |
| sem dono definido | 0 | 0 | 15 | 15 |
| não pede número | 0 | 0 | 1 | 1 |
| a ficha não diz | 187 | 47 | 0 | 234 |
| **Total** | **642** | **77** | **274** | **993** |

## Painel 01

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P01.F1.I01 | Lista 'Precisa da sua atenção' | — | a ficha não diz |
| P01.F1.I02 | Linha de cada item | — | a ficha não diz |
| P01.F1.I03 | Tarefas delegadas vencidas | — | a ficha não diz |
| P01.F1.I04 | Avisos herdados do resumo antigo | — | a ficha não diz |
| P01.F1.I05 | Em acompanhamento | — | a ficha não diz |
| P01.F1.I06 | Itens abertos agora | Promo 360, promo-tarefas | espera o sistema |
| P01.F1.I07 | Tempo médio até sair da lista | — | a ficha não diz |
| P01.F1.I08 | Alertas que tocaram sem ação | — | a ficha não diz |
| P01.F1.I09 | Avisos críticos por WhatsApp na semana | Promo 360 | o Promo 360 calcula; falta ligar |
| P01.F2.I01 | Faturado até hoje | Finance | espera o sistema |
| P01.F2.I02 | Já garantido para o mês | Champions (carteira e datas), Finance | espera o sistema |
| P01.F2.I03 | Previsão de fechamento | — | a ficha não diz |
| P01.F2.I04 | Meta do mês e onde deveria estar hoje | — | ligado, espera o número |
| P01.F2.I05 | Diferença para a meta | — | a ficha não diz |
| P01.F2.I06 | Ritmo necessário | — | a ficha não diz |
| P01.F2.I07 | O que mudou desde ontem | — | a ficha não diz |
| P01.F3.I01 | Caixa disponível e dias de despesa cobertos | Finance | espera o sistema |
| P01.F3.I02 | Margem do mês | Finance | espera o sistema |
| P01.F3.I03 | Orçamentos abertos em valor | Gifts, Zapp/Fuxico (último contato) | espera o sistema |
| P01.F3.I04 | Pedidos com entrega em risco | Champions, Supply, Estoki, Fast, Loggi/Lalamove | espera o sistema |
| P01.F3.I05 | Semana mais apertada do caixa | — | a ficha não diz |
| P01.F4.I01 | Etapas da jornada | — | a ficha não diz |
| P01.F4.I02 | Quantidade na etapa | — | ligado, espera o número |
| P01.F4.I03 | Valor na etapa | — | ligado, espera o número |
| P01.F4.I04 | Dias na etapa | — | a ficha não diz |
| P01.F4.I05 | Fora do tempo esperado | — | a ficha não diz |
| P01.F4.I06 | Com prazo em risco | — | a ficha não diz |
| P01.F4.I07 | Entrou e saiu hoje | — | a ficha não diz |
| P01.F4.I08 | Gargalo do dia | — | a ficha não diz |
| P01.F4.I09 | Tempo total do pedido | — | a ficha não diz |
| P01.F4.I10 | Entregas no prazo | — | a ficha não diz |
| P01.F5.I01 | Regra de cor | — | a ficha não diz |
| P01.F5.I02 | Comercial | — | a ficha não diz |
| P01.F5.I03 | Rentabilidade | — | a ficha não diz |
| P01.F5.I04 | Financeiro | — | a ficha não diz |
| P01.F5.I05 | Compras | — | a ficha não diz |
| P01.F5.I06 | Estoque | — | a ficha não diz |
| P01.F5.I07 | Gravação | — | a ficha não diz |
| P01.F5.I08 | Logística | — | a ficha não diz |
| P01.F5.I09 | Comunicação | — | a ficha não diz |
| P01.F5.I10 | Pessoas | — | a ficha não diz |
| P01.F5.I11 | Sentinela | — | a ficha não diz |
| P01.F5.I12 | Visão | — | a ficha não diz |
| P01.F5.I13 | Sistemas | — | a ficha não diz |
| P01.F6.I01 | Faturamento mensal contra a meta | — | a ficha não diz |
| P01.F6.I02 | Mesmo mês do ano anterior | — | a ficha não diz |
| P01.F6.I03 | Acumulado do ano contra a meta acumulada | Finance, Champions | espera o sistema |
| P01.F6.I04 | Média móvel de 3 meses | Finance | espera o sistema |
| P01.F6.I05 | Meses que bateram a meta | — | a ficha não diz |
| P01.F7.I01 | A linha mais importante do dia | — | a ficha não diz |
| P01.F7.I02 | Precisa da sua decisão hoje | — | a ficha não diz |
| P01.F7.I03 | O mês até aqui | — | a ficha não diz |
| P01.F7.I04 | Os números de entrada | — | a ficha não diz |
| P01.F7.I05 | Ontem | — | a ficha não diz |
| P01.F7.I06 | Hoje | — | a ficha não diz |
| P01.F7.I07 | Semáforo | — | a ficha não diz |
| P01.F7.I08 | Gargalo da jornada | — | a ficha não diz |
| P01.F7.I09 | Em acompanhamento | — | a ficha não diz |
| P01.E.01 | Faturamento do mês contra a meta | — | a ficha não diz |
| P01.E.02 | Caixa disponível e dias de despesa cobertos | Finance | espera o sistema |
| P01.E.03 | Margem do mês | Finance | espera o sistema |
| P01.E.04 | Orçamentos abertos em valor | Gifts, Zapp/Fuxico (último contato) | espera o sistema |
| P01.E.05 | Pedidos com entrega em risco | Champions, Supply, Estoki, Fast, Loggi/Lalamove | espera o sistema |
| P01.E.06 | Semana mais apertada do caixa | — | a ficha não diz |
| A-P01-G0-01 | Pedido que não chega no prazo | número P01.E.05 | ligado, espera o número |
| A-P01-G0-02 | Caixa abaixo do mínimo | Dono (o número da semana mais apertada já existe: Finance) | espera o sistema |
| A-P01-G0-03 | Área em vermelho sem dono | Promo 360 (calculado por ele mesmo) | o Promo 360 calcula; falta ligar |
| A-P01-G0-04 | Sistema-fonte fora do ar | número P13.F2.I06 | chegando |
| A-P01-G0-05 | Item envelhecendo na lista de atenção | Promo 360 (calculado por ele mesmo) | o Promo 360 calcula; falta ligar |

## Painel 02

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P02.F1.I01 | Pedidos de orçamento recebidos | Zapp, Hello, Fuxico, consolidado no Gifts | espera o sistema |
| P02.F1.I02 | Orçamentos enviados | Gifts | espera o sistema |
| P02.F1.I03 | Pedidos de orçamento sem resposta | Gifts | espera o sistema |
| P02.F1.I04 | Conversão de orçamentos | Gifts e Champions | espera o sistema |
| P02.F1.I05 | Orçamentos sem decisão | Gifts | espera o sistema |
| P02.F1.I06 | Onde o funil perde | Gifts e Champions | espera o sistema |
| P02.F1.I07 | Motivos de perda | Gifts | espera o sistema |
| P02.F2.I01 | Tempo do pedido do cliente até o orçamento enviado | Zapp, Hello, Fuxico (início) e Gifts (envio) | espera o sistema |
| P02.F2.I02 | Tempo de espera pela arte | Gifts | espera o sistema |
| P02.F2.I03 | Tempo de decisão do cliente | Gifts | espera o sistema |
| P02.F2.I04 | Tempo da aprovação até a formalização | Gifts e Champions | espera o sistema |
| P02.F2.I05 | Ciclo completo da venda | Gifts e Champions | espera o sistema |
| P02.F2.I06 | Folga até o evento | Gifts | espera o sistema |
| P02.F2.I07 | Ritmo de vendas | Gifts e Champions | espera o sistema |
| P02.F3.I01 | Realizado contra a meta | Champions | ligado, espera o número |
| P02.F3.I02 | Falta para a meta e cobertura | Champions e Gifts | espera o sistema |
| P02.F3.I03 | Ticket médio e ticket típico | Champions; ramo vem do Singu | ligado, espera o número |
| P02.F3.I04 | Pedidos fechados por vendedor | Champions | espera o sistema |
| P02.F3.I05 | Fechado e faturado | ≈ Champions e Finance | espera o sistema |
| P02.F3.I06 | Previsão de vendas em 30, 60 e 90 dias | ≈ Fator X | espera o sistema |
| P02.F3.I07 | Acerto da previsão | Fator X e Champions | espera o sistema |
| P02.F4.I01 | Clientes ativos, novos e ex-clientes que voltaram | — | a ficha não diz |
| P02.F4.I02 | Ex-clientes e clientes em risco | — | a ficha não diz |
| P02.F4.I03 | Recompra em 12 meses | Champions | espera o sistema |
| P02.F4.I04 | Recompra do mesmo evento | Champions e Gifts | espera o sistema |
| P02.F4.I05 | Concentração da receita | Champions e Singu | espera o sistema |
| P02.F4.I06 | Classificação da carteira | — | a ficha não diz |
| P02.F4.I07 | Categorias por cliente | Champions e Gifts | espera o sistema |
| P02.F5.I01 | Cobertura da carteira | Singu (histórico de interações) | espera o sistema |
| P02.F5.I02 | Orçamentos sem retorno ao cliente | Gifts e Singu | espera o sistema |
| P02.F5.I03 | Clientes da carteira sem contato | Singu | espera o sistema |
| P02.F5.I04 | Carga por vendedor | Gifts e Singu | espera o sistema |
| P02.F5.I05 | Calendário de datas e eventos | Gifts e Champions | espera o sistema |
| P02.F5.I06 | Antecedência dos pedidos | Gifts | espera o sistema |
| P02.F5.I07 | Peso de cada mês no ano | Champions | espera o sistema |
| P02.F6.I01 | Desconto concedido | Gifts | ligado, espera o número |
| P02.F6.I02 | Vendas abaixo do piso | ≈ Gifts e Champions | espera o sistema |
| P02.F6.I03 | Revisões de layout por orçamento | Gifts | espera o sistema |
| P02.F6.I04 | Trabalho de arte em orçamento perdido | Gifts | espera o sistema |
| P02.F6.I05 | Orçamentos por pedido fechado | Gifts e Champions | espera o sistema |
| P02.F6.I06 | Comissão | Champions | ligado, espera o número |
| P02.E.01 | Realizado contra a meta do mês | — | a ficha não diz |
| P02.E.02 | Tempo do pedido do cliente até o orçamento enviado | Zapp, Hello, Fuxico (início) e Gifts (envio) | espera o sistema |
| P02.E.03 | Conversão de orçamentos | Gifts e Champions | espera o sistema |
| P02.E.04 | Orçamentos em aberto e sem retorno | — | a ficha não diz |
| P02.E.05 | Ticket médio | — | a ficha não diz |
| P02.E.06 | Vendas nos próximos 30 dias e cobertura da meta | — | a ficha não diz |
| A-P02-G0-01 | Pedido de orçamento sem resposta | Gifts | espera o sistema |
| A-P02-G0-02 | Orçamento urgente parado | Gifts | espera o sistema |
| A-P02-G0-03 | Orçamento grande sem acompanhamento | Gifts | espera o sistema |
| A-P02-G0-04 | Venda abaixo do piso sem autorização | Champions | espera o sistema |
| A-P02-G0-05 | Grande cliente sumindo | Champions | espera o sistema |
| A-P02-G0-06 | Meta do mês em risco | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P02-G0-07 | Meta do mês em atenção | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P02-G0-08 | Pedidos de orçamento parados | Gifts | espera o sistema |
| A-P02-G0-09 | Orçamentos vencendo | Gifts | espera o sistema |
| A-P02-G0-10 | Vendedor abaixo do ritmo | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P02-G0-11 | Conversão em queda | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P02-G0-12 | Recompra de evento sem orçamento | Champions | espera o sistema |
| A-P02-G0-13 | Concentração de receita | Finance | espera o sistema |
| A-P02-G0-14 | Motivo de perda mal preenchido | Champions | espera o sistema |
| A-P02-G0-15 | Arte sem fim | Promo Design | espera o sistema |
| A-P02-G0-16 | Previsão precisa de revisão | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P02-G0-17 | Cobertura da meta insuficiente | Champions | espera o sistema |
| A-P02-G0-18 | Previsão de 30 dias em queda | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P02-G0-19 | Data comemorativa fraca | Champions | espera o sistema |
| A-P02-G0-20 | Mês dependente de um negócio | Champions | espera o sistema |

## Painel 03

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P03.F1.I01 | Margem de contribuição da empresa | Finance, com dados de Champions, Supply, Fast e Loggi/Lalamove | espera o sistema |
| P03.F1.I02 | Margem por vendedor | Champions e Finance | espera o sistema |
| P03.F1.I03 | Margem por cliente e por ramo | Champions, Finance e Singu | espera o sistema |
| P03.F1.I04 | Margem por produto vendido | Champions, Supply e Fast; cadastro do Gifts | espera o sistema |
| P03.F1.I05 | Margem por item do pedido | Champions, Supply e Fast | espera o sistema |
| P03.F1.I06 | Margem típica por pedido | Champions e Finance | espera o sistema |
| P03.F1.I07 | Distribuição por faixa de margem | ≈ Champions e Finance | espera o sistema |
| P03.F2.I01 | Preço de tabela e desconto concedido | Gifts e Champions | espera o sistema |
| P03.F2.I02 | Impostos sobre a venda | Finance | espera o sistema |
| P03.F2.I03 | Custo do produto e frete de compra | Supply e Finance | espera o sistema |
| P03.F2.I04 | Gravação e manuseio | Fast; gravadora externa pela nota no Finance | espera o sistema |
| P03.F2.I05 | Frete de entrega | Loggi, Lalamove e Finance | espera o sistema |
| P03.F2.I06 | Comissão e custo financeiro | Champions e Finance | espera o sistema |
| P03.F2.I07 | Retrabalho e perdas | Fast, Estoki e Supply | espera o sistema |
| P03.F3.I01 | Perda de margem | — | a ficha não diz |
| P03.F3.I02 | Causas da perda | — | a ficha não diz |
| P03.F3.I03 | Variação do custo de compra | Supply e Gifts | espera o sistema |
| P03.F3.I04 | Custo de urgência | Supply, Loggi e Lalamove | espera o sistema |
| P03.F3.I05 | Custo de retrabalho | Fast, Estoki e Supply | espera o sistema |
| P03.F3.I06 | Pedidos com margem negativa | Finance | espera o sistema |
| P03.F3.I07 | Pedidos abaixo do piso | Gifts e Finance | espera o sistema |
| P03.F4.I01 | Frete total sobre a receita | Supply, Loggi, Lalamove e Finance | espera o sistema |
| P03.F4.I02 | Frete externo | Supply, Loggi e Lalamove | espera o sistema |
| P03.F4.I03 | Frete interno por pedido e por produto | a definir — hoje nenhum sistema da lista registra as saídas do veículo próprio (ver Armadilhas) | espera o sistema |
| P03.F4.I04 | Frete por pedido e por produto | Supply, Loggi, Lalamove | espera o sistema |
| P03.F4.I05 | Recuperação de frete | Champions (cobrado) e Loggi/Lalamove/Finance (pago) | espera o sistema |
| P03.F4.I06 | Frete urgente | Loggi e Lalamove | espera o sistema |
| P03.F4.I07 | Frete cotado contra frete pago | Gifts, Loggi e Finance | espera o sistema |
| P03.F5.I01 | Custo de servir por cliente | Gifts, Fast, Loggi/Lalamove e Finance | espera o sistema |
| P03.F5.I02 | Margem do cliente depois do custo de servir | Finance, com os dados acima | espera o sistema |
| P03.F5.I03 | Curva de lucro acumulado | Finance | espera o sistema |
| P03.F5.I04 | Pedidos pequenos | Champions e Finance | espera o sistema |
| P03.F5.I05 | Margem por faixa de valor do pedido | Champions e Finance | espera o sistema |
| P03.F5.I06 | Clientes grandes e magros | Champions, Finance e Singu | espera o sistema |
| P03.F6.I01 | Margem por categoria de produto | Champions, Supply e Gifts | espera o sistema |
| P03.F6.I02 | Margem por fornecedor | Supply, Estoki e Finance | espera o sistema |
| P03.F6.I03 | Margem por tipo de gravação | Fast e Finance | espera o sistema |
| P03.F6.I04 | Efeito de mix | Champions e Finance | espera o sistema |
| P03.F6.I05 | Produtos que vendem muito e deixam pouco | Champions, Supply e Gifts | espera o sistema |
| P03.F6.I06 | Compra pelo fornecedor mais caro | Supply e Gifts | espera o sistema |
| P03.E.01 | Margem de contribuição do mês | — | a ficha não diz |
| P03.E.02 | Perda de margem | — | a ficha não diz |
| P03.E.03 | Pedidos com margem negativa | Finance | espera o sistema |
| P03.E.04 | Frete total sobre a receita e recuperação de frete | ≈ Supply, Loggi, Lalamove e Finance | espera o sistema |
| P03.E.05 | Desconto médio concedido | — | a ficha não diz |
| P03.E.06 | Custo de urgência e retrabalho | — | a ficha não diz |
| A-P03-G0-01 | Pedido nascendo com prejuízo | Champions | espera o sistema |
| A-P03-G0-02 | Margem caindo no caminho | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P03-G0-03 | Compra mais cara que o orçado | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P03-G0-04 | Retrabalho em pedido grande | Fast | espera o sistema |
| A-P03-G0-05 | Entregue com prejuízo ou abaixo do piso | Finance | espera o sistema |
| A-P03-G0-06 | Frete pesado no pedido | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P03-G0-07 | Recuperação de frete baixa | número P03.F4.I05 | ligado, espera o número |
| A-P03-G0-08 | Frete pago acima do cotado | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P03-G0-09 | Cliente grande e magro | número P03.F5.I06 | ligado, espera o número |
| A-P03-G0-10 | Desconto subindo | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P03-G0-11 | Perda de margem alta | Finance | espera o sistema |
| A-P03-G0-12 | Margem sem fechar | Finance | espera o sistema |
| A-P03-G0-13 | Custo subindo sem reajuste | — | sem dono definido |

## Painel 04

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P04.F1.I01 | Caixa disponível | Finance | espera o sistema |
| P04.F1.I02 | Caixa livre | Finance (títulos e impostos), DP (folha), Champions (comissão), Supply (compras comprometidas) | espera o sistema |
| P04.F1.I03 | Dias de caixa | Finance | espera o sistema |
| P04.F1.I04 | Fluxo de caixa das próximas 13 semanas | Finance (lançado), Fator X (previsto) | espera o sistema |
| P04.F1.I05 | Semana mais apertada | Finance, Fator X | espera o sistema |
| P04.F1.I06 | Acerto da previsão | Fator X, Finance | espera o sistema |
| P04.F1.I07 | Endividamento | Finance | espera o sistema |
| P04.F2.I01 | A receber total e vencido | Finance | espera o sistema |
| P04.F2.I02 | Vencidos por idade | Finance | espera o sistema |
| P04.F2.I03 | Inadimplência | Finance | espera o sistema |
| P04.F2.I04 | Atraso médio além do prazo | Finance | espera o sistema |
| P04.F2.I05 | Prazo médio de recebimento | Finance | espera o sistema |
| P04.F2.I06 | Cobrança do mês | Finance | espera o sistema |
| P04.F2.I07 | Concentração dos recebíveis | Finance, Singu (cliente e ramo) | espera o sistema |
| P04.F3.I01 | Tempo da análise de crédito | Finance, Champions | espera o sistema |
| P04.F3.I02 | Fila de análise de crédito | Finance | espera o sistema |
| P04.F3.I03 | Limite de crédito usado por cliente | Finance, Champions | espera o sistema |
| P04.F3.I04 | Clientes acima do limite ou em atraso com pedido novo | — | a ficha não diz |
| P04.F3.I05 | Vendas liberadas por exceção | Finance | espera o sistema |
| P04.F3.I06 | Perda por cliente novo e antigo | ≈ Finance, Singu | espera o sistema |
| P04.F4.I01 | A pagar em 7 e em 30 dias | Finance | espera o sistema |
| P04.F4.I02 | A pagar vencido | Finance | espera o sistema |
| P04.F4.I03 | Previsão de contas a pagar em 30, 60 e 90 dias | Finance (lançado), Supply e Champions (carteira), Fator X (estimativa) | espera o sistema |
| P04.F4.I04 | Compras comprometidas ainda sem título | Supply, Finance | espera o sistema |
| P04.F4.I05 | Comissões a pagar | Champions, Finance | espera o sistema |
| P04.F4.I06 | Prazo médio de pagamento | Finance | espera o sistema |
| P04.F4.I07 | Dias de dinheiro empatado por pedido | Finance, Supply, Champions | espera o sistema |
| P04.F5.I01 | Faturamento | Finance | espera o sistema |
| P04.F5.I02 | Resultado do mês em uma coluna | — | a ficha não diz |
| P04.F5.I03 | Margem do mês | Finance (o detalhe por pedido, cliente e produto fica no painel Rentabilidade) | espera o sistema |
| P04.F5.I04 | Ponto de equilíbrio | Finance | espera o sistema |
| P04.F5.I05 | Despesas e custos por categoria | Finance | espera o sistema |
| P04.F5.I06 | Despesas por centro de custo contra o orçamento | Finance | espera o sistema |
| P04.F5.I07 | Despesas fixas sobre o faturamento | Finance | espera o sistema |
| P04.F6.I01 | Impostos pagos | Finance | espera o sistema |
| P04.F6.I02 | Carga tributária sobre o faturamento | Finance | espera o sistema |
| P04.F6.I03 | Impostos a pagar em três estados | — | a ficha não diz |
| P04.F6.I04 | Previsão de impostos em 30, 60 e 90 dias | Fator X, Finance | espera o sistema |
| P04.F6.I05 | Calendário de vencimentos | Finance | espera o sistema |
| P04.F6.I06 | Imposto de venda para outros estados | Finance | espera o sistema |
| P04.F6.I07 | Multas e juros de impostos | Finance | espera o sistema |
| P04.F7.I01 | Conciliação bancária pendente | Finance | espera o sistema |
| P04.F7.I02 | Data da última conciliação por conta | Finance | espera o sistema |
| P04.F7.I03 | Pedidos entregues sem nota emitida | Loggi/Lalamove (entrega), Finance (nota) | espera o sistema |
| P04.F7.I04 | Notas sem boleto e boletos sem nota | ≈ Finance | espera o sistema |
| P04.F7.I05 | Lançamentos sem categoria ou centro de custo | ≈ Finance | espera o sistema |
| P04.F7.I06 | Dia do fechamento do mês | Finance | espera o sistema |
| P04.F8.I01 | Pedido formalizado sem pagamento | — | a ficha não diz |
| P04.F8.I02 | Comissão sobre pedido cancelado | — | a ficha não diz |
| P04.F8.I03 | Desconto acima da alçada | — | a ficha não diz |
| P04.F8.I04 | Venda abaixo de 2 vezes o custo | — | a ficha não diz |
| P04.E.01 | Caixa disponível e dias de caixa | — | a ficha não diz |
| P04.E.02 | Semana mais apertada das próximas 13 | — | a ficha não diz |
| P04.E.03 | A receber: total e vencido | Finance | espera o sistema |
| P04.E.04 | A pagar em 7 e em 30 dias | Finance | espera o sistema |
| P04.E.05 | Faturamento e margem do mês | ≈ Finance (o detalhe por pedido, cliente e produto fica no painel Rentabilidade) | espera o sistema |
| P04.E.06 | Impostos: pagos no mês e a pagar em 30 dias | — | a ficha não diz |
| A-P04-G0-01 | Caixa abaixo do mínimo | Dono (o número da semana mais apertada já existe: Finance) | espera o sistema |
| A-P04-G0-02 | Data em que o caixa cruza o mínimo | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P04-G0-03 | Dias de caixa abaixo do piso | número P04.F1.I03 | ligado, espera o número |
| A-P04-G0-04 | Imposto ou folha sem saldo | Finance | espera o sistema |
| A-P04-G0-05 | Guia de imposto vencida | Finance | espera o sistema |
| A-P04-G0-06 | Grande cliente em atraso | Finance | espera o sistema |
| A-P04-G0-07 | Pedido novo para cliente em atraso | número P04.F3.I04 | ligado, espera o número |
| A-P04-G0-08 | Crédito parado | Finance | espera o sistema |
| A-P04-G0-09 | Imposto acima do provisionado | Finance | espera o sistema |
| A-P04-G0-10 | Boletos vencidos ontem | Finance | espera o sistema |
| A-P04-G0-11 | A pagar hoje e amanhã | Finance | espera o sistema |
| A-P04-G0-12 | Inadimplência acima do limite | número P04.F2.I03 | ligado, espera o número |
| A-P04-G0-13 | Concentração do a receber | Finance | espera o sistema |
| A-P04-G0-14 | Conciliação atrasada | Finance | espera o sistema |
| A-P04-G0-15 | Pedido entregue sem nota | Finance | espera o sistema |
| A-P04-G0-16 | Centro de custo estourando | Finance | espera o sistema |
| A-P04-G0-17 | Previsão de caixa errando muito | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P04-G0-18 | Multa ou juros de imposto | número P04.F6.I07 | ligado, espera o número |
| A-P04-G0-19 | Compra sem título | Finance | espera o sistema |
| A-P04-G0-20 | Recebimento da semana fraco | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P04-G0-21 | Saídas concentradas | Finance | espera o sistema |
| A-P04-G0-22 | Caixa não aguenta atraso geral | Finance | espera o sistema |
| A-P04-G0-23 | Cliente que costuma atrasar com pedido alto | Finance | espera o sistema |
| A-P04-G0-24 | Perda esperada alta | Finance | espera o sistema |
| A-P04-G0-25 | Pico de dinheiro empatado | Promo 360: comparar um número com outro ou com o próprio histórico | o Promo 360 calcula; falta ligar |
| A-P04-G0-26 | Perto de mudar de faixa de imposto | Finance | espera o sistema |

## Painel 05

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P05.F1.I01 | Economia realizada | Supply, Gifts | espera o sistema |
| P05.F1.I02 | Variação de preço | Supply | espera o sistema |
| P05.F1.I03 | Custo comprado sobre o faturamento | Supply, Finance | espera o sistema |
| P05.F1.I04 | Compras de urgência | Supply | espera o sistema |
| P05.F2.I01 | Tempo do pedido fechado até a compra emitida | Champions, Supply | espera o sistema |
| P05.F2.I02 | Fila aguardando compra | Supply | espera o sistema |
| P05.F2.I03 | Compras aguardando aprovação | Supply | espera o sistema |
| P05.F2.I04 | Tempo de resposta das cotações | Supply | espera o sistema |
| P05.F3.I01 | Entrega no prazo e completa, por fornecedor | ≈ Supply, Estoki | espera o sistema |
| P05.F3.I02 | Prazo prometido contra prazo real, por fornecedor | ≈ Supply, Estoki | espera o sistema |
| P05.F3.I03 | Reprovação na triagem, por fornecedor | ≈ Estoki | espera o sistema |
| P05.F3.I04 | Divergência entre pedido, recebimento e nota | Supply, Estoki, Finance | espera o sistema |
| P05.F3.I05 | Concentração | Supply | espera o sistema |
| P05.F4.I01 | Compras com cotação comparada | Supply | espera o sistema |
| P05.F4.I02 | Compras fora do fluxo | Supply, Finance | espera o sistema |
| P05.F4.I03 | Quem pediu e quem aprovou | Supply | espera o sistema |
| P05.E.01 | Tempo do pedido fechado até a compra emitida | Champions, Supply | espera o sistema |
| P05.E.02 | Fila aguardando compra | Supply | espera o sistema |
| P05.E.03 | Entrega no prazo e completa | Supply, Estoki | espera o sistema |
| P05.E.04 | Economia realizada | Supply, Gifts | espera o sistema |
| P05.E.05 | Reprovação na triagem | Estoki | espera o sistema |
| A-P05-G0-01 | Compra aguardando aprovação | Supply | espera o sistema |
| A-P05-G0-02 | Pedido fechado sem compra emitida | Supply | espera o sistema |
| A-P05-G0-03 | Atraso de fornecedor que ameaça o cliente | Supply | espera o sistema |
| A-P05-G0-04 | Divergência fora da tolerância | número P05.F3.I04 | ligado, espera o número |

## Painel 06

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P06.F1.I01 | Tempo da chegada até liberado | — | a ficha não diz |
| P06.F1.I02 | Recebimentos aguardando conferência | Estoki (data prometida: Champions) | espera o sistema |
| P06.F1.I03 | Recebido no dia, conferido no dia | Estoki | espera o sistema |
| P06.F1.I04 | Divergência pedido de compra × nota × contagem | ≈ Estoki (contagem), Supply (pedido de compra), Finance (nota fiscal) | espera o sistema |
| P06.F1.I05 | Recebimento com documento correto | Estoki e Finance | espera o sistema |
| P06.F1.I06 | Chegada no dia combinado | Supply (data prevista) e Estoki (data real). *Detalhe por fornecedor fica no painel Compras; aqui aparece só o efeito na doca.* | espera o sistema |
| P06.F1.I07 | Chegadas previstas para hoje e amanhã | Supply | espera o sistema |
| P06.F2.I01 | Reprovação na triagem | Estoki | espera o sistema |
| P06.F2.I02 | Reprovação por fornecedor e por produto | Estoki; cadastro do fornecedor: Singu | espera o sistema |
| P06.F2.I03 | Motivo da reprovação | Estoki | espera o sistema |
| P06.F2.I04 | Material em quarentena | Estoki | espera o sistema |
| P06.F2.I05 | Tempo de tratativa da não conformidade | Estoki (abertura) e Supply (tratativa com o fornecedor) | espera o sistema |
| P06.F2.I06 | Devolução ao fornecedor pendente | Estoki e Finance | espera o sistema |
| P06.F2.I07 | Defeito que passou pela triagem | Fast (gravação e manuseio) e Singu (reclamação de cliente) | espera o sistema |
| P06.F3.I01 | Material por etapa | Estoki, Fast e Loggi | espera o sistema |
| P06.F3.I02 | Tempo parado por etapa | Estoki e Fast | espera o sistema |
| P06.F3.I03 | Pedido completo × pedido esperando item | Estoki e Supply | espera o sistema |
| P06.F3.I04 | Material em casa de pedido atrasado | Estoki e Champions | espera o sistema |
| P06.F3.I05 | Valor imobilizado dentro de casa | Estoki; custo: Supply | espera o sistema |
| P06.F3.I06 | Idade do material sem pedido | Estoki | espera o sistema |
| P06.F3.I07 | Sobra sem dono | Estoki | espera o sistema |
| P06.F4.I01 | Acuracidade por contagem | Estoki | espera o sistema |
| P06.F4.I02 | Tamanho do desvio | Estoki | espera o sistema |
| P06.F4.I03 | Cobertura da contagem | Estoki | espera o sistema |
| P06.F4.I04 | Ajustes de saldo | Estoki | espera o sistema |
| P06.F4.I05 | Perdas por avaria interna | Estoki e Fast | espera o sistema |
| P06.F4.I06 | Extravio interno | Estoki; recompra: Supply | espera o sistema |
| P06.F4.I07 | Perda total sobre o que passou | Estoki e Finance | espera o sistema |
| P06.F5.I01 | Ocupação do espaço | Estoki | espera o sistema |
| P06.F5.I02 | Material sem endereço | Estoki | espera o sistema |
| P06.F5.I03 | Área de recebimento travada | Estoki; apoio opcional de câmera: Visão | espera o sistema |
| P06.F5.I04 | Espaço ocupado por material sem pedido | Estoki | espera o sistema |
| P06.F5.I05 | Material de embalagem, cobertura | Estoki (saldo e consumo) e Fast (consumo no manuseio) | espera o sistema |
| P06.F6.I01 | Amostras fora da empresa | Estoki; cliente e vendedor: Singu e Champions | espera o sistema |
| P06.F6.I02 | Amostras com devolução vencida | Estoki | espera o sistema |
| P06.F6.I03 | Amostra que virou pedido | Estoki e Champions | espera o sistema |
| P06.F6.I04 | Amostra a devolver ao fornecedor | Estoki e Supply | espera o sistema |
| P06.F6.I05 | Custo de amostras no mês | Estoki, Finance e Loggi/Lalamove | espera o sistema |
| P06.E.01 | Recebimentos aguardando conferência | Estoki (data prometida: Champions) | espera o sistema |
| P06.E.02 | Tempo da chegada até liberado | — | a ficha não diz |
| P06.E.03 | Material em quarentena | Estoki | espera o sistema |
| P06.E.04 | Pedidos com material parado além do prazo da etapa | — | a ficha não diz |
| P06.E.05 | Valor imobilizado dentro de casa | Estoki; custo: Supply | espera o sistema |
| P06.E.06 | Amostras com devolução vencida | Estoki | espera o sistema |
| A-P06-G0-01 | Volume recebido e não conferido | Estoki | espera o sistema |
| A-P06-G0-02 | Reprovação em pedido com prazo curto | Estoki | espera o sistema |
| A-P06-G0-03 | Volume de pedido não localizado | Estoki | espera o sistema |
| A-P06-G0-04 | Compra que não chegou | Supply | espera o sistema |
| A-P06-G0-05 | Recebimentos de ontem sem conferir | Estoki | espera o sistema |
| A-P06-G0-06 | Quarentena e devolução paradas | Estoki | espera o sistema |
| A-P06-G0-07 | Material parado além do prazo da etapa | número P06.E.04 | ligado, espera o número |
| A-P06-G0-08 | Divergência em aberto | Estoki | espera o sistema |
| A-P06-G0-09 | Fornecedor com reprovação alta | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P06-G0-10 | Amostra vencida e sobra sem dono | Estoki | espera o sistema |
| A-P06-G0-11 | Espaço e embalagem | número P06.F5.I01 | ligado, espera o número |
| A-P06-G0-12 | Ajuste manual de saldo alto | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |

## Painel 07

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P07.F1.I01 | Ordens em risco de atraso | Fast (fila e tempos) + Champions (data prometida ao cliente) | espera o sistema |
| P07.F1.I02 | Saída no prazo | Fast + Champions | espera o sistema |
| P07.F1.I03 | Fila por técnica e por máquina | Fast | espera o sistema |
| P07.F1.I04 | Idade da fila | Fast + Estoki (data de liberação da triagem) | espera o sistema |
| P07.F1.I05 | Tempo de ciclo da ordem | Fast | espera o sistema |
| P07.F1.I06 | Vai caber? Carga contra capacidade | ≈ Fast + DP (escala, férias, atestados) | espera o sistema |
| P07.F1.I07 | Pedidos urgentes encaixados | Fast | espera o sistema |
| P07.F2.I01 | Aprovação na primeira vez | Fast | espera o sistema |
| P07.F2.I02 | Retrabalho | Fast | espera o sistema |
| P07.F2.I03 | Perda de peças e custo de reposição | Fast (peças) + Supply (compra de reposição) + Finance (valor) | espera o sistema |
| P07.F2.I04 | Causa do erro | — | a ficha não diz |
| P07.F2.I05 | Erros pegos na primeira peça | Fast | espera o sistema |
| P07.F2.I06 | Reclamação do cliente por gravação | Singu (registro da reclamação) + Champions (pedido) + Finance (custo) | espera o sistema |
| P07.F2.I07 | Sobra de segurança usada | Supply + Fast | espera o sistema |
| P07.F3.I01 | Disponibilidade | Fast | espera o sistema |
| P07.F3.I02 | Desempenho | Fast | espera o sistema |
| P07.F3.I03 | Qualidade por máquina | — | a ficha não diz |
| P07.F3.I04 | Tempo de preparo (troca de serviço) | Fast | espera o sistema |
| P07.F3.I05 | Peças por hora por técnica | Fast | espera o sistema |
| P07.F3.I06 | Paradas de máquina | Fast | espera o sistema |
| P07.F3.I07 | Manutenção em dia | Fast | espera o sistema |
| P07.F4.I01 | Tempo de aprovação da arte pelo cliente | Gifts (envio e aprovação do layout) + Fuxico/Zapp (data da resposta) | espera o sistema |
| P07.F4.I02 | Rodadas de ajuste por arte | Gifts | espera o sistema |
| P07.F4.I03 | Ordens paradas aguardando arte | Fast + Gifts | espera o sistema |
| P07.F4.I04 | Ordens paradas aguardando material | Fast + Estoki | espera o sistema |
| P07.F4.I05 | Arte devolvida pela produção | Fast + Gifts | espera o sistema |
| P07.F4.I06 | Amostra ou prova física | Fast + Champions | espera o sistema |
| P07.F5.I01 | Volume terceirizado | Fast + Supply | espera o sistema |
| P07.F5.I02 | Ordens fora de casa agora | Fast + Supply | espera o sistema |
| P07.F5.I03 | Entrega no prazo e completa, por gravadora | Fast (retorno) + Estoki (conferência na volta) | espera o sistema |
| P07.F5.I04 | Qualidade por gravadora | Estoki + Fast | espera o sistema |
| P07.F5.I05 | Tempo total fora de casa | Fast + Loggi/Lalamove | espera o sistema |
| P07.F5.I06 | Custo interno contra externo | Supply + Finance + Fast | espera o sistema |
| P07.F5.I07 | Perdas cobradas da gravadora | Supply + Finance | espera o sistema |
| P07.F6.I01 | Custo de gravação por peça, real contra orçado | Fast (real) + Gifts (orçado) + Finance | espera o sistema |
| P07.F6.I02 | Pedidos em que a gravação estourou o orçado | Fast + Gifts | espera o sistema |
| P07.F6.I03 | Consumo de insumos | Fast + Supply + Finance | espera o sistema |
| P07.F6.I04 | Custo do retrabalho e das perdas no mês | Fast + Supply + Finance | espera o sistema |
| P07.F6.I05 | Horas extras da gravação | DP | espera o sistema |
| P07.F6.I06 | Produção por operador | — | a ficha não diz |
| P07.F6.I07 | Qualidade por operador | — | a ficha não diz |
| P07.E.01 | Ordens em risco de atraso | Fast (fila e tempos) + Champions (data prometida ao cliente) | espera o sistema |
| P07.E.02 | Vai caber? Carga contra capacidade dos próximos 5 dias úteis | — | a ficha não diz |
| P07.E.03 | Ordens paradas aguardando arte ou material | — | a ficha não diz |
| P07.E.04 | Aprovação na primeira vez no mês | — | a ficha não diz |
| P07.E.05 | Ordens em gravadora externa atrasadas | — | a ficha não diz |
| P07.E.06 | Custo de retrabalho e perdas no mês | ≈ Fast + Supply + Finance | espera o sistema |
| A-P07-G0-01 | Ordem que vai estourar a data | número P07.E.01 | ligado, espera o número |
| A-P07-G0-02 | Máquina parada com ordens em risco | Fast | espera o sistema |
| A-P07-G0-03 | Perda de peças que obriga a recomprar | Fast | espera o sistema |
| A-P07-G0-04 | Gravadora externa não devolveu | número P07.E.05 | ligado, espera o número |
| A-P07-G0-05 | Carga acima da capacidade | Fast | espera o sistema |
| A-P07-G0-06 | Ordem parada aguardando arte do cliente | Fast | espera o sistema |
| A-P07-G0-07 | Ordem parada aguardando material | Fast | espera o sistema |
| A-P07-G0-08 | Aprovação na primeira vez abaixo do piso | número P07.F2.I01 | ligado, espera o número |
| A-P07-G0-09 | Reclamação de cliente por gravação | número P07.F2.I06 | ligado, espera o número |
| A-P07-G0-10 | Custo de gravação acima do orçado | número P07.F6.I02 | ligado, espera o número |
| A-P07-G0-11 | Manutenção preventiva vencida | Fast | espera o sistema |

## Painel 08

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P08.F1.I01 | Entregue no prazo e completo | — | a ficha não diz |
| P08.F1.I02 | Entregue antes do evento | Champions (data do evento) e Loggi/Lalamove | espera o sistema |
| P08.F1.I03 | Dias de folga na entrega | Champions e Loggi/Lalamove | espera o sistema |
| P08.F1.I04 | Expedido no prazo | Loggi (saída) e Champions (prazo) | espera o sistema |
| P08.F1.I05 | Tempo de expedição | Fast (pronto) e Loggi/Lalamove (coleta) | espera o sistema |
| P08.F1.I06 | Tempo de coleta | Loggi | espera o sistema |
| P08.F1.I07 | Tempo total do pedido | Champions, Finance, Supply, Estoki, Fast, Loggi | espera o sistema |
| P08.F2.I01 | Entregas em risco | Loggi (previsão) e Champions | espera o sistema |
| P08.F2.I02 | Parado sem movimentação | Loggi | espera o sistema |
| P08.F2.I03 | Aguardando coleta | Fast e Loggi | espera o sistema |
| P08.F2.I04 | Tentativa de entrega sem sucesso | Loggi; endereço: Singu | espera o sistema |
| P08.F2.I05 | Entrega na primeira tentativa | Loggi | espera o sistema |
| P08.F2.I06 | Reentregas em andamento | Loggi e Champions | espera o sistema |
| P08.F2.I07 | Pedidos que só chegam com frete urgente | Champions, Fast e Loggi (prazo de transporte por destino) | espera o sistema |
| P08.F3.I01 | Entrega no prazo por transportadora | Loggi; cadastro: Singu | espera o sistema |
| P08.F3.I02 | Variação do prazo de transporte | Loggi | espera o sistema |
| P08.F3.I03 | Coleta no dia marcado, por transportadora | Loggi | espera o sistema |
| P08.F3.I04 | Avaria | Loggi (ocorrência e ressalva no comprovante) e Fast (embalagem) | espera o sistema |
| P08.F3.I05 | Extravio | Loggi | espera o sistema |
| P08.F3.I06 | Sinistro e indenização | Loggi (ocorrência) e Finance (recebimento) | espera o sistema |
| P08.F3.I07 | Resposta a ocorrência | Loggi; conversas: Zapp, Hello e Fuxico | espera o sistema |
| P08.F4.I01 | Frete sobre a receita | Finance (frete pago e receita) e Loggi/Lalamove | espera o sistema |
| P08.F4.I02 | Custo por pedido e por quilo | Loggi e Finance | espera o sistema |
| P08.F4.I03 | Frete cotado × frete cobrado | Loggi (cotação) e Finance (fatura) | espera o sistema |
| P08.F4.I04 | Frete absorvido × frete repassado | Gifts (frete do orçamento), Champions (pedido) e Finance | espera o sistema |
| P08.F4.I05 | Frete urgente | Loggi, Finance e Champions | espera o sistema |
| P08.F4.I06 | Custo de reentrega e devolução | Finance e Loggi | espera o sistema |
| P08.F4.I07 | Recuperado na conferência de fretes | Finance | espera o sistema |
| P08.F5.I01 | Comprovante de entrega recebido | Loggi/Lalamove | espera o sistema |
| P08.F5.I02 | Entregas sem comprovante | Loggi e Finance | espera o sistema |
| P08.F5.I03 | Comprovante com ressalva | Loggi | espera o sistema |
| P08.F5.I04 | Confirmação de recebimento pelo cliente | Zapp; registro: Singu | espera o sistema |
| P08.F5.I05 | Entrega marcada como feita e contestada | Loggi e Singu | espera o sistema |
| P08.F5.I06 | Aviso de envio ao cliente | Zapp e Loggi | espera o sistema |
| P08.F6.I01 | Tempo da corrida | Lalamove | espera o sistema |
| P08.F6.I02 | Custo por corrida e por quilômetro | Lalamove e Finance | espera o sistema |
| P08.F6.I03 | Corridas por motivo | Lalamove; pedido: Champions | espera o sistema |
| P08.F6.I04 | Corridas de correção | Lalamove e Fast | espera o sistema |
| P08.F6.I05 | Corridas canceladas ou sem entregador | Lalamove | espera o sistema |
| P08.F6.I06 | Corridas em horário de tarifa alta | Lalamove | espera o sistema |
| P08.E.01 | Entregas em risco | Loggi (previsão) e Champions | espera o sistema |
| P08.E.02 | Aguardando coleta | Fast e Loggi | espera o sistema |
| P08.E.03 | Em transporte | — | a ficha não diz |
| P08.E.04 | Entregue no prazo e completo (mês) | — | a ficha não diz |
| P08.E.05 | Frete do mês | — | a ficha não diz |
| P08.E.06 | Entregas sem comprovante | Loggi e Finance | espera o sistema |
| A-P08-G0-01 | Previsão de entrega depois do prazo crítico | Loggi | espera o sistema |
| A-P08-G0-02 | Volume sem movimentação em pedido com prazo curto | Loggi | espera o sistema |
| A-P08-G0-03 | Tentativa de entrega sem sucesso | Loggi | espera o sistema |
| A-P08-G0-04 | Extravio ou avaria | Loggi | espera o sistema |
| A-P08-G0-05 | Volume pronto não coletado | Loggi | espera o sistema |
| A-P08-G0-06 | Corrida urbana sem entregador | Lalamove | espera o sistema |
| A-P08-G0-07 | Entregas em risco contra a data prometida | número P08.E.01 | ligado, espera o número |
| A-P08-G0-08 | Volumes parados | número P08.F2.I02 | ligado, espera o número |
| A-P08-G0-09 | Entregas sem comprovante | número P08.E.06 | ligado, espera o número |
| A-P08-G0-10 | Fatura de frete diferente do cotado | Finance | espera o sistema |
| A-P08-G0-11 | Sinistro e ocorrência sem resposta | Loggi | espera o sistema |
| A-P08-G0-12 | Transportadora abaixo do piso | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P08-G0-13 | Frete urgente e corridas de correção altos | Promo 360: vigiar duas condições na mesma regra ("ou") | o Promo 360 calcula; falta ligar |
| A-P08-G0-14 | Entregas por pouco | Loggi | espera o sistema |

## Painel 09

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P09.F1.I01 | Clientes aguardando agora | Zapp | espera o sistema |
| P09.F1.I02 | Tempo de 1ª resposta no WhatsApp | Zapp | espera o sistema |
| P09.F1.I03 | Tempo de resposta durante a conversa | Zapp | espera o sistema |
| P09.F1.I04 | 1ª resposta por horário e dia da semana | ≈ Zapp | espera o sistema |
| P09.F1.I05 | Ligações perdidas e tempo de retorno | Hello | espera o sistema |
| P09.F1.I06 | Tempo de resposta de e-mail | Fuxico | espera o sistema |
| P09.F1.I07 | E-mails sem resposta há mais de 24 horas úteis | ≈ Fuxico | espera o sistema |
| P09.F2.I01 | Ligações feitas | Hello, cruzado com o cadastro do Singu | espera o sistema |
| P09.F2.I02 | Ligações recebidas | Hello, cruzado com o Singu | espera o sistema |
| P09.F2.I03 | Conversas ativas × passivas | ≈ Zapp | espera o sistema |
| P09.F2.I04 | E-mails enviados e recebidos | Fuxico | espera o sistema |
| P09.F2.I05 | Conversas simultâneas | Zapp | espera o sistema |
| P09.F2.I06 | Ligações tentadas sem sucesso | Hello | espera o sistema |
| P09.F2.I07 | Mensagens fora do expediente | Zapp, Hello, Fuxico e escala do DP | espera o sistema |
| P09.F3.I01 | Clientes sem contato há X dias | Singu, com Zapp, Hello e Fuxico | espera o sistema |
| P09.F3.I02 | Dias desde o último contato | Singu | espera o sistema |
| P09.F3.I03 | Contatos por cliente | Singu | espera o sistema |
| P09.F3.I04 | Canal preferido do cliente | Singu, com Zapp, Hello e Fuxico | espera o sistema |
| P09.F3.I05 | Clientes atendidos por uma pessoa só | Singu | espera o sistema |
| P09.F3.I06 | Contatos sem cadastro | Zapp, Hello, Fuxico e Singu | espera o sistema |
| P09.F4.I01 | Resumo diário por colaborador | Fator X, sobre Zapp, Hello e Fuxico | espera o sistema |
| P09.F4.I02 | Resumo sob demanda por cliente ou conversa | Fator X | espera o sistema |
| P09.F4.I03 | Promessas e pendências abertas | Fator X | espera o sistema |
| P09.F4.I04 | Reclamações detectadas | Fator X, com Champions | espera o sistema |
| P09.F4.I05 | Temas do período | Fator X | espera o sistema |
| P09.F4.I06 | Objeções na venda | Fator X, com Gifts | espera o sistema |
| P09.F4.I07 | Tom da conversa | Fator X | espera o sistema |
| P09.F5.I01 | Contato → orçamento → pedido, por canal | Zapp, Hello e Fuxico, com Gifts e Champions | espera o sistema |
| P09.F5.I02 | Tempo do primeiro contato ao orçamento enviado | Zapp, Hello ou Fuxico, com Gifts | espera o sistema |
| P09.F5.I03 | Follow-up de orçamento | — | a ficha não diz |
| P09.F5.I04 | Orçamentos parados sem retorno | Gifts e Singu | espera o sistema |
| P09.F5.I05 | Conversão por velocidade | Zapp, Gifts e Champions | espera o sistema |
| P09.F5.I06 | Proposta aberta por link | Gifts | espera o sistema |
| P09.F6.I01 | Tempo de resposta do fornecedor a cotação | Supply, com Zapp e Fuxico | espera o sistema |
| P09.F6.I02 | Pedidos de posição sem resposta | Zapp e Fuxico, com Supply e Loggi | espera o sistema |
| P09.F6.I03 | Nosso tempo de resposta ao fornecedor | Zapp e Fuxico | espera o sistema |
| P09.F6.I04 | Contatos por pedido de compra | Supply, com Zapp, Hello e Fuxico | espera o sistema |
| P09.F6.I05 | Reclamações nossas ao fornecedor | Fator X, com Supply | espera o sistema |
| P09.E.01 | Clientes aguardando agora | Zapp | espera o sistema |
| P09.E.02 | Tempo de 1ª resposta de hoje | — | a ficha não diz |
| P09.E.03 | Ligações perdidas sem retorno | — | a ficha não diz |
| P09.E.04 | E-mails de clientes sem resposta há mais de 24 horas úteis | ≈ Fuxico | espera o sistema |
| P09.E.05 | Promessas vencidas e reclamações de hoje | — | a ficha não diz |
| P09.E.06 | Clientes da carteira sem contato há mais de 60 dias | — | a ficha não diz |
| A-P09-G0-01 | Cliente aguardando 1ª resposta | Zapp | espera o sistema |
| A-P09-G0-02 | Ligação perdida sem retorno | Hello | espera o sistema |
| A-P09-G0-03 | Reclamação em pedido em andamento | número P09.F4.I04 | ligado, espera o número |
| A-P09-G0-04 | Promessa vencida ligada a prazo | Fator X | espera o sistema |
| A-P09-G0-05 | E-mails parados | número P09.E.04 | ligado, espera o número |
| A-P09-G0-06 | Orçamento sem follow-up | Gifts | espera o sistema |
| A-P09-G0-07 | Carteira sem contato | número P09.E.06 | ligado, espera o número |
| A-P09-G0-08 | Fornecedor sem responder | Supply | espera o sistema |
| A-P09-G0-09 | Sobrecarga de conversas | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P09-G0-10 | Mensagens fora do expediente | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P09-G0-11 | Contatos sem cadastro | Zapp | espera o sistema |

## Painel 10

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P10.F1.I01 | Presença do dia | DP | espera o sistema |
| P10.F1.I02 | Faltas | DP | espera o sistema |
| P10.F1.I03 | Atestados e afastamentos | DP | espera o sistema |
| P10.F1.I04 | Pontualidade | DP | espera o sistema |
| P10.F1.I05 | Reincidência de atraso | DP | espera o sistema |
| P10.F1.I06 | Taxa de absenteísmo | DP | espera o sistema |
| P10.F1.I07 | Padrão das faltas | DP | espera o sistema |
| P10.F2.I01 | Quadro de pessoal | DP | espera o sistema |
| P10.F2.I02 | Custo total por pessoa e por setor | DP, com comissão do Champions | espera o sistema |
| P10.F2.I03 | Folha sobre o faturamento | DP e Finance | espera o sistema |
| P10.F2.I04 | Receita e margem por colaborador | Finance e DP | espera o sistema |
| P10.F2.I05 | Horas extras e banco de horas | DP | espera o sistema |
| P10.F2.I06 | Rotatividade | DP | espera o sistema |
| P10.F2.I07 | Tempo para preencher vaga | DP | espera o sistema |
| P10.F3.I01 | Férias a vencer | DP | espera o sistema |
| P10.F3.I02 | Exames ocupacionais a vencer | DP | espera o sistema |
| P10.F3.I03 | Contratos de experiência a vencer | DP | espera o sistema |
| P10.F3.I04 | Documentos pendentes | DP | espera o sistema |
| P10.F3.I05 | Envios ao governo pendentes | DP | espera o sistema |
| P10.F3.I06 | Jornada fora da regra | DP | espera o sistema |
| P10.F3.I07 | Termo de ciência do monitoramento | DP | espera o sistema |
| P10.F3.I08 | Canal de aviso anônimo | — | a ficha não diz |
| P10.F4.I01 | Resumo do colaborador | DP | espera o sistema |
| P10.F4.I02 | Parágrafo mensal por IA | Fator X, sobre DP, promo-tarefas e o sistema do setor | espera o sistema |
| P10.F4.I03 | Advertências e suspensões | DP | espera o sistema |
| P10.F4.I04 | Treinamentos | DP | espera o sistema |
| P10.F4.I05 | Conversas de retorno com o gestor | DP | espera o sistema |
| P10.F5.I01 | Tarefas concluídas | promo-tarefas | espera o sistema |
| P10.F5.I02 | Tarefas no prazo | promo-tarefas | espera o sistema |
| P10.F5.I03 | Tarefas abertas e atrasadas | promo-tarefas | espera o sistema |
| P10.F5.I04 | Tempo de conclusão | ≈ promo-tarefas | espera o sistema |
| P10.F5.I05 | Retrabalho | promo-tarefas | espera o sistema |
| P10.F5.I06 | Quem delega para quem | promo-tarefas | espera o sistema |
| P10.F5.I07 | Pontualidade e tempo ativo no computador | — | a ficha não diz |
| P10.F5.I08 | Entrega real por setor | — | a ficha não diz |
| P10.F6.I01 | Linha do dia | DP, Visão, Sentinela, promo-tarefas e o sistema do setor | espera o sistema |
| P10.F6.I02 | Tempo ativo no computador | Sentinela | espera o sistema |
| P10.F6.I03 | Posto ocupado | — | a ficha não diz |
| P10.F6.I04 | Tempo fora do posto no dia | — | a ficha não diz |
| P10.F6.I05 | Ausências longas | — | a ficha não diz |
| P10.F6.I06 | Dias com ausência longa | ≈ Visão | espera o sistema |
| P10.F6.I07 | Padrões de ausência | — | a ficha não diz |
| P10.F6.I08 | Ausência contra o próprio histórico e a mediana do setor | — | a ficha não diz |
| P10.F6.I09 | Explicação registrada | — | a ficha não diz |
| P10.F7.I01 | No posto, computador parado | — | a ficha não diz |
| P10.F7.I02 | Computador ativo, posto vazio | — | a ficha não diz |
| P10.F7.I03 | Primeiro uso × entrada no ponto | — | a ficha não diz |
| P10.F7.I04 | Atividade regular demais | — | a ficha não diz |
| P10.F8.I01 | Ponto batido sem sinal de trabalho | — | a ficha não diz |
| P10.F8.I02 | Trabalho sem ponto | — | a ficha não diz |
| P10.F8.I03 | Atividade fora do expediente | — | a ficha não diz |
| P10.F8.I04 | Almoço trabalhado | — | a ficha não diz |
| P10.F8.I05 | Ponto sempre igual | — | a ficha não diz |
| P10.F9.I01 | Tarefa concluída sem rastro | — | a ficha não diz |
| P10.F9.I02 | Tarefa aberta e esquecida | — | a ficha não diz |
| P10.F9.I03 | Registro em lote | — | a ficha não diz |
| P10.F9.I04 | Muito tempo ativo, pouca entrega | — | a ficha não diz |
| P10.F9.I05 | Muita entrega, pouco tempo ativo | — | a ficha não diz |
| P10.F9.I06 | Rápido e devolvido | — | a ficha não diz |
| P10.F10.I01 | Pedido de preço sem orçamento | — | a ficha não diz |
| P10.F10.I02 | Orçamento ou pedido sem conversa no canal da empresa | — | a ficha não diz |
| P10.F10.I03 | Ligação sem registro | — | a ficha não diz |
| P10.F10.I04 | Promessa sem ação | — | a ficha não diz |
| P10.F10.I05 | Cliente esperando com gente disponível | — | a ficha não diz |
| P10.F11.I01 | Fora da lista da função | — | a ficha não diz |
| P10.F11.I02 | Sem classificação | — | a ficha não diz |
| P10.F11.I03 | Sistema da função pouco usado | — | a ficha não diz |
| P10.F12.I01 | Setor parado | — | a ficha não diz |
| P10.F12.I02 | Fila aqui, folga ali | — | a ficha não diz |
| P10.F12.I03 | Pedido parado entre etapas | — | a ficha não diz |
| P10.F12.I04 | Toque × espera | — | a ficha não diz |
| P10.F12.I05 | Voltas no pedido | — | a ficha não diz |
| P10.F12.I06 | Bastão no chão | — | a ficha não diz |
| P10.F13.I01 | Carga acima do grupo | — | a ficha não diz |
| P10.F13.I02 | Sinais somados de desgaste | — | a ficha não diz |
| P10.F13.I03 | Atividade de quem não está | — | a ficha não diz |
| P10.F13.I04 | Escalado sem trilha nenhuma | — | a ficha não diz |
| P10.F13.I05 | Relógios que não batem | — | a ficha não diz |
| P10.F14.I01 | Dia explicado | — | a ficha não diz |
| P10.F14.I02 | Cobertura por pessoa | — | a ficha não diz |
| P10.F14.I03 | Pessoas com chave única | — | a ficha não diz |
| P10.F14.I04 | Postos com dono | — | a ficha não diz |
| P10.F14.I05 | Idade do dado | — | a ficha não diz |
| P10.F14.I06 | Taxa de indício descartado | — | a ficha não diz |
| P10.F14.I07 | Indícios sem destino | — | a ficha não diz |
| P10.F14.I08 | Registro tardio | — | a ficha não diz |
| P10.F14.I09 | Diferença de relógio | — | a ficha não diz |
| P10.F14.I10 | Itens sem classificação | — | a ficha não diz |
| P10.E.01 | Presença de hoje | — | a ficha não diz |
| P10.E.02 | Afastados hoje e previsão de retorno | — | a ficha não diz |
| P10.E.03 | Obrigações vencendo em 30 dias | — | a ficha não diz |
| P10.E.04 | Tarefas atrasadas | — | a ficha não diz |
| P10.E.05 | Dia explicado e indícios para olhar | — | a ficha não diz |
| P10.E.06 | Folha sobre o faturamento | DP e Finance | espera o sistema |
| A-P10-G0-01 | Lista diária de presença | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-02 | Férias perto do prazo sem data | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-03 | Experiência vencendo sem decisão | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-04 | Exame ocupacional vencido | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-05 | Acidente de trabalho | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-06 | Descanso entre jornadas | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-07 | Setor parado com pedido em risco | — | sem dono definido |
| A-P10-G0-08 | Pedido parado entre etapas | — | sem dono definido |
| A-P10-G0-09 | Atividade de quem não está | número P10.F13.I03 | ligado, espera o número |
| A-P10-G0-10 | Reincidência de atraso | número P10.F1.I05 | ligado, espera o número |
| A-P10-G0-11 | Ausência do posto por pessoa | Visão | espera o sistema |
| A-P10-G0-12 | Indícios do cruzamento | — | sem dono definido |
| A-P10-G0-13 | Falta sem justificativa | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-14 | Atestados curtos repetidos | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-15 | Obrigações perto do prazo | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-16 | Jornada fora da regra | número P10.F3.I06 | ligado, espera o número |
| A-P10-G0-17 | Tarefa atrasada | — | sem dono definido |
| A-P10-G0-18 | Monitoramento sem dado | — | sem dono definido |
| A-P10-G0-19 | Termo de ciência pendente | Departamento Pessoal V3 | espera o sistema |
| A-P10-G0-20 | Ponto batido sem sinal de trabalho | número P10.F8.I01 | ligado, espera o número |
| A-P10-G0-21 | Trabalho sem ponto | número P10.F8.I02 | ligado, espera o número |
| A-P10-G0-22 | Atividade fora do expediente | Sentinela (hora extra do DP V3) | espera o sistema |
| A-P10-G0-23 | Almoço trabalhado | número P10.F8.I04 | ligado, espera o número |
| A-P10-G0-24 | Pedido de preço sem orçamento | número P10.F10.I01 | ligado, espera o número |
| A-P10-G0-25 | Promessa sem ação | número P10.F10.I04 | ligado, espera o número |
| A-P10-G0-26 | Programas sem classificação | Sentinela | espera o sistema |
| A-P10-G0-27 | Fila aqui, folga ali | número P10.F12.I02 | ligado, espera o número |
| A-P10-G0-28 | Voltas no pedido | número P10.F12.I05 | ligado, espera o número |
| A-P10-G0-29 | Bastão no chão | número P10.F12.I06 | ligado, espera o número |
| A-P10-G0-30 | Carga acima do grupo | número P10.F13.I01 | ligado, espera o número |
| A-P10-G0-31 | Escalado sem trilha nenhuma | número P10.F13.I04 | ligado, espera o número |
| A-P10-G0-32 | Relógios que não batem | número P10.F13.I05 | ligado, espera o número |
| A-P10-G0-33 | Demais cruzamentos por pessoa e por setor | — | não pede número |

## Painel 11

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P11.F1.I01 | Computadores com agente ativo | Sentinela (agentes) + DP (quem está ativo, de férias ou afastado) | espera o sistema |
| P11.F1.I02 | Agentes parados | Sentinela + DP | espera o sistema |
| P11.F1.I03 | Agentes com versão desatualizada | Sentinela | espera o sistema |
| P11.F1.I04 | Pessoas sem equipamento monitorado | DP + Sentinela | espera o sistema |
| P11.F1.I05 | Agente desligado ou removido | Sentinela | espera o sistema |
| P11.F1.I06 | Buracos de registro | Sentinela + DP (ponto) | espera o sistema |
| P11.F2.I01 | Violações abertas por gravidade | Sentinela | espera o sistema |
| P11.F2.I02 | Violações por tipo de regra | Sentinela | espera o sistema |
| P11.F2.I03 | Saída de arquivos para fora da empresa | Sentinela (prevenção a vazamento) | espera o sistema |
| P11.F2.I04 | Saídas bloqueadas × apenas registradas | Sentinela | espera o sistema |
| P11.F2.I05 | Acessos fora do horário | Sentinela + DP (jornada e ponto) | espera o sistema |
| P11.F2.I06 | Dispositivos desconhecidos | Sentinela | espera o sistema |
| P11.F2.I07 | Equipamento fora da área permitida | Sentinela (localização) | espera o sistema |
| P11.F3.I01 | Tempo até a primeira análise | Sentinela | espera o sistema |
| P11.F3.I02 | Tempo até o tratamento | Sentinela | espera o sistema |
| P11.F3.I03 | Violações não lidas | Sentinela | espera o sistema |
| P11.F3.I04 | Contestações abertas e prazo de resposta | Sentinela | espera o sistema |
| P11.F3.I05 | Taxa de violações derrubadas | Sentinela | espera o sistema |
| P11.F3.I06 | Regras que mais erram | Sentinela | espera o sistema |
| P11.F3.I07 | Reincidência e desfecho | Sentinela + DP (advertências) | espera o sistema |
| P11.F4.I01 | Tempo ativo | Sentinela | espera o sistema |
| P11.F4.I02 | Tempo ocioso | Sentinela + DP (jornada) | espera o sistema |
| P11.F4.I03 | Hora do primeiro e do último uso | Sentinela + DP (ponto) | espera o sistema |
| P11.F4.I04 | Aplicativos e sites de trabalho × fora do trabalho | ≈ Sentinela + DP (cargo) | espera o sistema |
| P11.F4.I05 | Aplicativos e sites sem classificação | Sentinela | espera o sistema |
| P11.F4.I06 | Pessoas online agora | Sentinela | espera o sistema |
| P11.F5.I01 | Violações e alertas procedentes nos últimos 30 dias | ≈ Sentinela | espera o sistema |
| P11.F5.I02 | Saída de arquivos acima do próprio padrão | Sentinela | espera o sistema |
| P11.F5.I03 | Acessos fora do horário no mês | Sentinela + DP | espera o sistema |
| P11.F5.I04 | Dispositivos desconhecidos conectados no mês | Sentinela | espera o sistema |
| P11.F5.I05 | Situação de atenção | DP + Singu (carteira) | espera o sistema |
| P11.F5.I06 | Ajustes de perda e divergências de recebimento ligados à pessoa | — | a ficha não diz |
| P11.F5.I07 | Pontuação aberta | ≈ Sentinela | espera o sistema |
| P11.F6.I01 | Termo de ciência assinado | DP + Sentinela | espera o sistema |
| P11.F6.I02 | Monitorados sem termo | Sentinela + DP | espera o sistema |
| P11.F6.I03 | Política publicada e atualizada | DP | espera o sistema |
| P11.F6.I04 | Retenção dos registros | Sentinela | espera o sistema |
| P11.F6.I05 | Quem consultou os registros | Sentinela (trilha de acesso) | espera o sistema |
| P11.F6.I06 | Pedidos de colaboradores sobre seus dados | DP | espera o sistema |
| P11.F7.I01 | Alertas de furto de informação por tipo | — | a ficha não diz |
| P11.F7.I02 | Alertas com segundo sinal | — | a ficha não diz |
| P11.F7.I03 | Pessoas em janela de saída com acesso sensível | — | a ficha não diz |
| P11.F7.I04 | Pedidos sem lastro | — | a ficha não diz |
| P11.F7.I05 | Tempo até olhar e até o desfecho | — | a ficha não diz |
| P11.F7.I06 | Críticos sem dono | — | a ficha não diz |
| P11.F7.I07 | Prova preservada no prazo | — | a ficha não diz |
| P11.F7.I08 | Procedência por regra e inconclusivos | — | a ficha não diz |
| P11.F7.I09 | Como cada perda foi descoberta | — | a ficha não diz |
| P11.F7.I10 | Avisos pelo canal anônimo | — | a ficha não diz |
| P11.F7.I11 | Avisos críticos por dia | — | a ficha não diz |
| P11.E.01 | Agentes ativos: X de Y | — | a ficha não diz |
| P11.E.02 | Violações e alertas de furto abertos, críticos e altos | — | a ficha não diz |
| P11.E.03 | Alertas confirmados por dois sinais nos últimos 7 dias | — | a ficha não diz |
| P11.E.04 | Saídas de arquivo para fora hoje | — | a ficha não diz |
| P11.E.05 | Violações não lidas e tempo até alguém olhar o crítico | — | a ficha não diz |
| P11.E.06 | Contestações pendentes | — | a ficha não diz |
| A-P11-G1-01 | Cópia em massa para pendrive ou HD externo | Sentinela | espera o sistema |
| A-P11-G1-02 | Envio para nuvem pessoal | Sentinela | espera o sistema |
| A-P11-G1-03 | E-mail com anexo para endereço pessoal | Fuxico | espera o sistema |
| A-P11-G1-04 | Exportação de carteira de clientes ou tabela de preços | — | sem dono definido |
| A-P11-G1-05 | Consulta em massa fora da própria carteira | Singu | espera o sistema |
| A-P11-G1-06 | Impressão em volume de lista de clientes ou preços | Sentinela | espera o sistema |
| A-P11-G1-07 | Tentativas repetidas de capturar a tela | Sentinela | espera o sistema |
| A-P11-G1-08 | Acesso de quem não devia estar trabalhando | Sentinela | espera o sistema |
| A-P11-G1-09 | Conta de desligado ainda ativa | número P13.F5.I04 | ligado, espera o número |
| A-P11-G1-10 | Janela de saída: aviso prévio ou desligamento marcado | Sentinela | espera o sistema |
| A-P11-G1-11 | Agente de monitoramento desligado ou removido | Sentinela | espera o sistema |
| A-P11-G1-12 | Dispositivo desconhecido seguido de cópia | Sentinela | espera o sistema |
| A-P11-G1-13 | Juntou e mandou | Sentinela | espera o sistema |
| A-P11-G1-14 | Senha emprestada | Sentinela | espera o sistema |
| A-P11-G1-15 | Venda que não anda | — | sem dono definido |
| A-P11-G1-16 | Pedido sem rastro do cliente | número P11.F7.I04 | ligado, espera o número |
| A-P11-G1-17 | Cancelamento depois da comissão firme | Champions | espera o sistema |
| A-P11-G1-18 | Cadastro mexido antes de pagar | — | sem dono definido |
| A-P11-G2-01 | Lançamento no estoque por quem não está presente | — | sem dono definido |
| A-P11-G3-01 | Agente ativo em equipamento de pessoa sem termo assinado | número P11.F6.I02 | ligado, espera o número |
| A-P11-G3-02 | Cobertura do agente abaixo do mínimo | Sentinela | espera o sistema |
| A-P11-G3-03 | Agente parado | número P11.F1.I02 | ligado, espera o número |
| A-P11-G3-04 | Registro guardado além do prazo da política | Sentinela | espera o sistema |
| A-P11-G4-01 | Violação crítica sem primeira análise | Sentinela | espera o sistema |
| A-P11-G4-02 | Violação alta sem tratamento | Sentinela | espera o sistema |
| A-P11-G4-03 | Contestação sem resposta | Sentinela | espera o sistema |
| A-P11-G4-04 | Regra errando demais | Sentinela | espera o sistema |
| A-P11-G4-05 | Reincidência | número P11.F3.I07 | ligado, espera o número |
| A-P11-G4-06 | Dispositivo desconhecido conectado | número P11.F2.I06 | ligado, espera o número |

## Painel 12

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P12.F1.I01 | Câmeras no ar, degradadas e fora | Visão | espera o sistema |
| P12.F1.I02 | Tempo fora do ar | Visão | espera o sistema |
| P12.F1.I03 | Gravação funcionando | Visão | espera o sistema |
| P12.F1.I04 | Dias de gravação disponíveis × exigidos | Visão | espera o sistema |
| P12.F1.I05 | Espaço em disco | Visão | espera o sistema |
| P12.F1.I06 | Áreas sem cobertura | Visão (mapa de zonas) | espera o sistema |
| P12.F1.I07 | Tempo até consertar | Visão | espera o sistema |
| P12.F2.I01 | Alertas por tipo e gravidade | Visão | espera o sistema |
| P12.F2.I02 | Alertas não lidos | Visão | espera o sistema |
| P12.F2.I03 | Tempo até reconhecer | Visão | espera o sistema |
| P12.F2.I04 | Tempo até resolver | Visão | espera o sistema |
| P12.F2.I05 | Incidentes abertos por situação | Visão | espera o sistema |
| P12.F2.I06 | Alertas sem tratamento | Visão | espera o sistema |
| P12.F2.I07 | Incidentes por local e horário | Visão | espera o sistema |
| P12.F3.I01 | Pessoas não reconhecidas | Visão + DP (cadastro) | espera o sistema |
| P12.F3.I02 | Entradas fora do horário | Visão + DP (jornada) | espera o sistema |
| P12.F3.I03 | Veículos e placas desconhecidos | Visão + Singu (transportadoras e fornecedores) | espera o sistema |
| P12.F3.I04 | Permanência em área restrita | Visão | espera o sistema |
| P12.F3.I05 | Movimento em estoque e expedição fora do horário | Visão | espera o sistema |
| P12.F3.I06 | Doca ou portão aberto sem operação | Visão + Loggi (coletas) + Estoki (recebimentos) | espera o sistema |
| P12.F3.I07 | Cargas com conferência em vídeo | Visão + Loggi + Estoki | espera o sistema |
| P12.F4.I01 | Uso de equipamento de proteção por área | Visão | espera o sistema |
| P12.F4.I02 | Minutos sem equipamento de proteção | Visão | espera o sistema |
| P12.F4.I03 | Acionamentos de pânico | Visão | espera o sistema |
| P12.F4.I04 | Pânico de teste × real | Visão | espera o sistema |
| P12.F4.I05 | Quedas e aglomeração | Visão | espera o sistema |
| P12.F4.I06 | Saída de emergência obstruída | Visão | espera o sistema |
| P12.F5.I01 | Pessoas por zona agora | Visão + DP (escala) | espera o sistema |
| P12.F5.I02 | Presença no posto | Visão + DP (ponto, escala) | espera o sistema |
| P12.F5.I03 | Tempo fora do posto ou do setor | ≈ Visão + DP | espera o sistema |
| P12.F5.I04 | Onde o setor esteve | — | a ficha não diz |
| P12.F5.I05 | Posto descoberto | Visão | espera o sistema |
| P12.F5.I06 | Fluxo por horário | Visão | espera o sistema |
| P12.F5.I07 | Primeira e última detecção do dia | Visão + DP | espera o sistema |
| P12.F6.I01 | Taxa de alarme falso | Visão | espera o sistema |
| P12.F6.I02 | Alarmes falsos por câmera por dia | Visão | espera o sistema |
| P12.F6.I03 | Taxa de reconhecimento | Visão | espera o sistema |
| P12.F6.I04 | Identificações corrigidas | Visão | espera o sistema |
| P12.F6.I05 | Câmeras sem detecção há muito tempo | Visão | espera o sistema |
| P12.F6.I06 | Alertas sem classificação | Visão | espera o sistema |
| P12.F6.I07 | Cobertura da medição | — | a ficha não diz |
| P12.F7.I01 | Estoque sem pedido | — | a ficha não diz |
| P12.F7.I02 | Pedidos conferidos esperando coleta | — | a ficha não diz |
| P12.F7.I03 | Horas de área-chave sem câmera gravando | — | a ficha não diz |
| P12.F7.I04 | Pessoas que pedem e aprovam ajuste | — | a ficha não diz |
| P12.F7.I05 | Cargas reconferidas de surpresa | — | a ficha não diz |
| P12.F7.I06 | Inventário cíclico em dia | — | a ficha não diz |
| P12.F8.I01 | Alertas de furto por tipo, zona e turno | — | a ficha não diz |
| P12.F8.I02 | Como cada perda foi descoberta | — | a ficha não diz |
| P12.F8.I03 | Tempo do fato até a descoberta | — | a ficha não diz |
| P12.F8.I04 | Perdas que nenhum alerta pegou | — | a ficha não diz |
| P12.F8.I05 | Alertas com segundo sinal | — | a ficha não diz |
| P12.F8.I06 | Avisos pelo canal anônimo | — | a ficha não diz |
| P12.F9.I01 | Tempo até olhar | — | a ficha não diz |
| P12.F9.I02 | Tempo até o desfecho | — | a ficha não diz |
| P12.F9.I03 | Críticos sem dono | — | a ficha não diz |
| P12.F9.I04 | Prova preservada no prazo | — | a ficha não diz |
| P12.F9.I05 | Apurações abertas e dias paradas | — | a ficha não diz |
| P12.F10.I01 | Perda sem explicação | — | a ficha não diz |
| P12.F10.I02 | Perda por motivo | — | a ficha não diz |
| P12.F10.I03 | Perda confirmada como furto ou fraude | — | a ficha não diz |
| P12.F10.I04 | Valor recuperado | — | a ficha não diz |
| P12.F10.I05 | Perda na gravação sem peça | — | a ficha não diz |
| P12.F11.I01 | Procedência por regra | — | a ficha não diz |
| P12.F11.I02 | Inconclusivos | — | a ficha não diz |
| P12.F11.I03 | Avisos críticos por dia | — | a ficha não diz |
| P12.F11.I04 | Risco por zona | — | a ficha não diz |
| P12.F11.I05 | Risco por turno | — | a ficha não diz |
| P12.F12.I01 | Postos críticos descobertos agora | — | a ficha não diz |
| P12.F12.I02 | Minutos de posto crítico descoberto | — | a ficha não diz |
| P12.F12.I03 | Cobertura de posto crítico | — | a ficha não diz |
| P12.F12.I04 | Maior período descoberto do dia | — | a ficha não diz |
| P12.F12.I05 | Descoberto com risco real | — | a ficha não diz |
| P12.F12.I06 | Horário em que mais descobre | — | a ficha não diz |
| P12.F13.I01 | Presentes × escalados × mínimo | — | a ficha não diz |
| P12.F13.I02 | Horas abaixo do mínimo | — | a ficha não diz |
| P12.F13.I03 | Aderência do setor à escala | — | a ficha não diz |
| P12.F13.I04 | Ausência prevista × imprevista | — | a ficha não diz |
| P12.F13.I05 | Funções de uma pessoa só | — | a ficha não diz |
| P12.F13.I06 | Fila × efetivo | — | a ficha não diz |
| P12.F14.I01 | Tempo fora do posto no dia | — | a ficha não diz |
| P12.F14.I02 | Ausências longas | — | a ficha não diz |
| P12.F14.I03 | Dias com ausência longa | — | a ficha não diz |
| P12.F14.I04 | Padrões | — | a ficha não diz |
| P12.F14.I05 | Contra o próprio histórico e a mediana do setor | — | a ficha não diz |
| P12.F14.I06 | Explicação registrada | — | a ficha não diz |
| P12.F15.I01 | Alertas disparados, suprimidos e sem dado | — | a ficha não diz |
| P12.F15.I02 | Taxa de alerta procedente | — | a ficha não diz |
| P12.F15.I03 | Alertas de ausência sem classificação | ≈ Visão | espera o sistema |
| P12.F15.I04 | Críticos por dia | — | a ficha não diz |
| P12.F15.I05 | Zonas que mais disparam | — | a ficha não diz |
| P12.F15.I06 | Conferência manual | — | a ficha não diz |
| P12.F16.I01 | Tempo até alguém assumir | — | a ficha não diz |
| P12.F16.I02 | Tempo até o posto voltar a ficar coberto | — | a ficha não diz |
| P12.F16.I03 | Críticos sem resposta | — | a ficha não diz |
| P12.F16.I04 | Alerta que não chegou a ninguém | — | a ficha não diz |
| P12.F16.I05 | Desfecho | — | a ficha não diz |
| P12.E.01 | Câmeras no ar e gravando: X de Y | — | a ficha não diz |
| P12.E.02 | Postos críticos descobertos agora | — | a ficha não diz |
| P12.E.03 | Setores abaixo do efetivo mínimo agora | — | a ficha não diz |
| P12.E.04 | Alertas e incidentes abertos, por gravidade | — | a ficha não diz |
| P12.E.05 | Perda sem explicação no mês, em reais | — | a ficha não diz |
| P12.E.06 | Acionamentos de pânico hoje | — | a ficha não diz |
| A-P12-G1-01 | Gente no estoque fora do horário | Promo 360: avaliar regra fora do expediente | o Promo 360 calcula; falta ligar |
| A-P12-G1-02 | Doca ou portão aberto sem operação | Visão | espera o sistema |
| A-P12-G1-03 | Veículo na doca sem coleta nem recebimento | Visão | espera o sistema |
| A-P12-G1-04 | Placa desconhecida que volta | Visão | espera o sistema |
| A-P12-G1-05 | Motorista ou terceiro dentro do estoque | Visão | espera o sistema |
| A-P12-G1-06 | Pedido conferido mexido antes da coleta | Visão | espera o sistema |
| A-P12-G1-07 | Permanência parada junto à doca, portão ou descarte | Visão | espera o sistema |
| A-P12-G1-08 | Saída com volume pela porta de pedestres | Visão | espera o sistema |
| A-P12-G1-09 | Câmera de área-chave tapada, virada ou desligada | Visão | espera o sistema |
| A-P12-G1-10 | Várias câmeras ou a gravação fora ao mesmo tempo | Visão | espera o sistema |
| A-P12-G1-11 | Material indo para o descarte fora da rotina | Visão | espera o sistema |
| A-P12-G1-12 | Área de alto valor acessada por quem não tem permissão | Visão | espera o sistema |
| A-P12-G1-13 | Mercadoria sozinha na doca | Visão | espera o sistema |
| A-P12-G1-14 | Carro de colaborador encostado na doca | Visão | espera o sistema |
| A-P12-G2-01 | Diferença de inventário concentrada | Estoki | espera o sistema |
| A-P12-G2-02 | Baixa de estoque sem saída física | Estoki | espera o sistema |
| A-P12-G2-03 | Carregamento sem romaneio | Visão | espera o sistema |
| A-P12-G2-04 | Romaneio sem vídeo | Visão | espera o sistema |
| A-P12-G2-05 | Volumes carregados diferentes do romaneio | Visão | espera o sistema |
| A-P12-G2-06 | Reprovado na triagem que some | Estoki | espera o sistema |
| A-P12-G2-07 | Sobra que some | Estoki | espera o sistema |
| A-P12-G2-08 | Amostra sem retorno | Estoki | espera o sistema |
| A-P12-G2-09 | Divergência de recebimento sempre com os mesmos | Estoki | espera o sistema |
| A-P12-G2-10 | Conferência sem ninguém na doca | Visão | espera o sistema |
| A-P12-G2-11 | Presença sem ponto | Visão | espera o sistema |
| A-P12-G2-12 | Perda na gravação sem peça para mostrar | Fast | espera o sistema |
| A-P12-G2-13 | Passagem entre setores não confirmada | Estoki | espera o sistema |
| A-P12-G2-14 | Saiu sem nota | — | sem dono definido |
| A-P12-G2-15 | Corrida paga sem pedido | — | sem dono definido |
| A-P12-G2-16 | Ponto cego com perda | Visão | espera o sistema |
| A-P12-G2-17 | Acúmulo na mesma zona e turno | Visão | espera o sistema |
| A-P12-G3-01 | Doca ou portão aberto sem ninguém | Visão | espera o sistema |
| A-P12-G3-02 | Veículo na doca sem conferente | Visão | espera o sistema |
| A-P12-G3-03 | Coleta na doca e expedição vazia | Visão | espera o sistema |
| A-P12-G3-04 | Máquina de gravação em uso sem operador | Visão | espera o sistema |
| A-P12-G3-05 | Setor-chave não abriu | Visão | espera o sistema |
| A-P12-G3-06 | Setor de operação vazio no expediente | Visão | espera o sistema |
| A-P12-G3-07 | Setor de escritório vazio no expediente | Visão | espera o sistema |
| A-P12-G3-08 | Dois setores-chave descobertos ao mesmo tempo | Visão | espera o sistema |
| A-P12-G3-09 | Setor zerado no almoço | Visão | espera o sistema |
| A-P12-G3-10 | Setor esvazia antes do fim do expediente | Visão | espera o sistema |
| A-P12-G4-01 | Efetivo abaixo do mínimo agora | número P12.E.03 | ligado, espera o número |
| A-P12-G4-02 | Escala de amanhã abaixo do mínimo | Departamento Pessoal V3 | espera o sistema |
| A-P12-G4-03 | Função de uma pessoa só, descoberta hoje | — | sem dono definido |
| A-P12-G4-04 | Aderência do setor à escala | Visão | espera o sistema |
| A-P12-G4-05 | Pausas sobrepostas | Visão | espera o sistema |
| A-P12-G4-06 | Fila crescendo com efetivo no mínimo | — | sem dono definido |
| A-P12-G5-01 | Ausência longa | número P12.F14.I02 | ligado, espera o número |
| A-P12-G5-02 | Tempo fora somado no dia | Visão | espera o sistema |
| A-P12-G5-03 | Ausência repetida | número P12.F14.I03 | ligado, espera o número |
| A-P12-G5-04 | Sempre no mesmo horário | Visão | espera o sistema |
| A-P12-G5-05 | Saídas em dupla | Visão | espera o sistema |
| A-P12-G5-06 | Saída antes do fim | Visão | espera o sistema |
| A-P12-G5-07 | Demora para chegar ao posto depois da batida | Visão | espera o sistema |
| A-P12-G6-01 | Pessoa em zona restrita | Visão | espera o sistema |
| A-P12-G6-02 | Presença fora do expediente | Visão | espera o sistema |
| A-P12-G6-03 | Mais gente na zona que o previsto | Visão | espera o sistema |
| A-P12-G6-04 | Pessoa de outro setor em zona de operação | Visão | espera o sistema |
| A-P12-G6-05 | Permanência prolongada em zona de passagem | Visão | espera o sistema |
| A-P12-G6-06 | Pessoa sozinha em área de risco | Visão | espera o sistema |
| A-P12-G7-01 | Bateu o ponto e não chegou ao posto | Visão | espera o sistema |
| A-P12-G7-02 | Posto vazio e computador ativo | número P10.F7.I02 | ligado, espera o número |
| A-P12-G7-03 | No posto e computador parado | número P10.F7.I01 | ligado, espera o número |
| A-P12-G7-04 | No posto sem ponto, ou depois da batida de saída | Visão | espera o sistema |
| A-P12-G7-05 | Intervalo não tirado | Visão | espera o sistema |
| A-P12-G7-06 | Ordem em andamento e bancada vazia | Visão | espera o sistema |
| A-P12-G7-07 | Cliente esperando e comercial vazio | Visão | espera o sistema |
| A-P12-G7-08 | Escalado sem nenhum sinal | Visão | espera o sistema |
| A-P12-G7-09 | Pessoa de férias, afastada ou desligada com sinal de presença | Visão (ponto e situação do DP V3) | espera o sistema |
| A-P12-G7-10 | Alerta de ausência suspenso por falta de dado | Visão | espera o sistema |
| A-P12-G8-01 | Incidente crítico sem reconhecimento | Visão | espera o sistema |
| A-P12-G8-02 | Câmera comum fora do ar | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P12-G8-03 | Dias de gravação abaixo do exigido | Visão | espera o sistema |
| A-P12-G8-04 | Disco enchendo | Visão | espera o sistema |
| A-P12-G8-05 | Câmera barulhenta | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P12-G8-06 | Câmera muda | Promo 360: avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) | o Promo 360 calcula; falta ligar |
| A-P12-G8-07 | Alertas sem classificação | número P12.F6.I06 | ligado, espera o número |
| A-P12-G9-01 | Acionamento de pânico | Visão | espera o sistema |
| A-P12-G9-02 | Uso de equipamento de proteção caindo | número P12.F4.I01 | ligado, espera o número |
| A-P12-G9-03 | Botão de pânico sem teste | Visão | espera o sistema |

## Painel 13

| Código | Nome | Origem | Situação |
|---|---|---|---|
| P13.F1.I01 | Sistemas fora do ar agora | verificação automática do próprio painel + provedor de hospedagem | espera o sistema |
| P13.F1.I02 | Minutos de interrupção em horário comercial, no mês | verificação automática do painel | espera o sistema |
| P13.F1.I03 | Tempo para perceber e tempo para voltar | painel + registro de ocorrências | espera o sistema |
| P13.F1.I04 | Ocorrências repetidas | registro de ocorrências | espera o sistema |
| P13.F1.I05 | Erros vistos pelo usuário | registro de erros de cada sistema | espera o sistema |
| P13.F1.I06 | Lentidão | registro de desempenho de cada sistema + provedor de hospedagem | espera o sistema |
| P13.F1.I07 | Chamados abertos | promo-tarefas (canal de chamados a confirmar) | espera o sistema |
| P13.F2.I01 | Ligações paradas | fila de mensagens de cada sistema | chegando |
| P13.F2.I02 | Mensagens enviadas contra entregues | sistema de origem (enviadas) + sistema de destino (confirmadas) | espera o sistema |
| P13.F2.I03 | Idade do dado mais antigo não entregue | fila de mensagens de cada sistema | chegando |
| P13.F2.I04 | Mensagens rejeitadas aguardando conserto | fila de rejeitadas de cada sistema | espera o sistema |
| P13.F2.I05 | Divergência entre o dono do dado e as cópias | sistema dono + sistemas consumidores | espera o sistema |
| P13.F2.I06 | Há quanto tempo cada sistema não manda indicador | ≈ painel + sinal de vida de cada sistema | chegando |
| P13.F2.I07 | Rotinas automáticas com falha | agendador de cada banco/sistema | chegando |
| P13.F2.I08 | Alerta que não chegou a ninguém | — | chegando |
| P13.F2.I09 | Último envio do resumo diário | — | a ficha não diz |
| P13.F3.I01 | Frequência de publicação | repositório de código + provedor de hospedagem | espera o sistema |
| P13.F3.I02 | Tempo até publicar | repositório de código + provedor de hospedagem | espera o sistema |
| P13.F3.I03 | Publicações com falha | repositório de código + registro de ocorrências | espera o sistema |
| P13.F3.I04 | Tempo de recuperação de publicação com falha | provedor de hospedagem + registro de ocorrências | espera o sistema |
| P13.F3.I05 | Publicações de emergência | repositório de código | espera o sistema |
| P13.F3.I06 | Verificações automáticas quebradas | repositório de código | espera o sistema |
| P13.F3.I07 | Aguardando sua aprovação | repositório de código + mural de tarefas dos agentes | espera o sistema |
| P13.F4.I01 | Último backup de cada banco | provedor do banco + rotina de backup externa | espera o sistema |
| P13.F4.I02 | Quanto de trabalho eu perderia | provedor do banco + rotina de backup | espera o sistema |
| P13.F4.I03 | Último teste de restauração | rotina de teste de restauração | espera o sistema |
| P13.F4.I04 | Tempo para restaurar | rotina de teste de restauração | espera o sistema |
| P13.F4.I05 | O que fica fora do backup | provedor do banco + rotina de backup | espera o sistema |
| P13.F4.I06 | Crescimento do banco | provedor do banco | espera o sistema |
| P13.F4.I07 | Backups com falha | rotina de backup | espera o sistema |
| P13.F5.I01 | Credenciais expostas | varredura automática do repositório de código | espera o sistema |
| P13.F5.I02 | Idade da pior falha conhecida | varredura automática do repositório de código | espera o sistema |
| P13.F5.I03 | Acessos de administrador | cada sistema + provedores de nuvem | espera o sistema |
| P13.F5.I04 | Contas de ex-colaboradores ativas | DP (desligamentos) cruzado com as contas de cada sistema | espera o sistema |
| P13.F5.I05 | Tentativas de login suspeitas | registro de acesso de cada sistema | espera o sistema |
| P13.F5.I06 | Contas sem verificação em duas etapas | cada sistema + provedores de nuvem | espera o sistema |
| P13.F5.I07 | Tabelas com dado exposto | verificação automática de cada banco | espera o sistema |
| P13.F6.I01 | Custo mensal por sistema | faturas dos fornecedores de nuvem + Finance (contas a pagar) + registro de acesso | espera o sistema |
| P13.F6.I02 | Custo mensal por fornecedor de nuvem | faturas dos fornecedores + Finance | espera o sistema |
| P13.F6.I03 | Custo de IA | Fator X + faturas dos fornecedores de IA | espera o sistema |
| P13.F6.I04 | Estouro contra o orçamento | faturas dos fornecedores + Finance | espera o sistema |
| P13.F6.I05 | Gasto sem uso | faturas dos fornecedores + provedor | espera o sistema |
| P13.F6.I06 | Usuários ativos por sistema | registro de acesso de cada sistema + DP (quem deveria usar) | espera o sistema |
| P13.F6.I07 | Estágio e uso de cada sistema | cadastro de sistemas do painel + registro de acesso | espera o sistema |
| P13.E.01 | Sistemas fora do ar agora | verificação automática do próprio painel + provedor de hospedagem | espera o sistema |
| P13.E.02 | Ligações paradas e idade do dado mais antigo não entregue | — | a ficha não diz |
| P13.E.03 | Backup | — | a ficha não diz |
| P13.E.04 | Segurança | — | a ficha não diz |
| P13.E.05 | Aguardando sua aprovação | repositório de código + mural de tarefas dos agentes | espera o sistema |
| P13.E.06 | Custo do mês contra o orçamento | — | a ficha não diz |
| A-P13-G0-01 | Sistema já em uso fora do ar em horário comercial | Promo 360 (monitor de sistemas) | o Promo 360 calcula; falta ligar |
| A-P13-G0-02 | Ligação entre sistemas parada | número P13.F2.I03 | chegando |
| A-P13-G0-03 | Credencial exposta | número P13.F5.I01 | ligado, espera o número |
| A-P13-G0-04 | Backup de banco em uso real sem sucesso | Promo 360 (leitura dos bancos) | o Promo 360 calcula; falta ligar |
| A-P13-G0-05 | Login suspeito em conta de administrador | Promo 360 (leitura dos acessos) | o Promo 360 calcula; falta ligar |
| A-P13-G0-06 | Gasto fora do padrão em um fornecedor | Finance | espera o sistema |
| A-P13-G0-07 | Publicação com falha que não voltou ao normal | Promo 360 (calculado por ele mesmo) | o Promo 360 calcula; falta ligar |
| A-P13-G0-08 | Sistema mudo para o painel | número P13.F2.I06 | chegando |
| A-P13-G0-09 | Rotina automática com falha | número P13.F2.I07 | chegando |
| A-P13-G0-10 | Teste de restauração vencido | — | sem dono definido |
| A-P13-G0-11 | Falha grave de segurança em componente de terceiro | número P13.F5.I02 | ligado, espera o número |
| A-P13-G0-12 | Mudança aguardando aprovação do dono | Promo 360 (calculado por ele mesmo) | o Promo 360 calcula; falta ligar |
| A-P13-G0-13 | Verificações automáticas quebradas | Promo 360 (calculado por ele mesmo) | o Promo 360 calcula; falta ligar |
| A-P13-G0-14 | Divergência entre o dono do dado e a cópia | número P13.F2.I05 | ligado, espera o número |
| A-P13-G0-15 | Banco perto do limite do plano | Promo 360 (calculado por ele mesmo) | o Promo 360 calcula; falta ligar |
| A-P13-G0-16 | Projeção de gasto acima do orçamento | número P13.F6.I04 | ligado, espera o número |
