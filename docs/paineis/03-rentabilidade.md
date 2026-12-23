# Painel Rentabilidade

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - Frete interno = corrida Lalamove em São Paulo; frete externo = transportadora. A definição "interno = veículo e pessoal próprios" usada neste arquivo está ERRADA; o legado não tem veículo próprio (pergunta Q46).
> - Rateio do frete já decidido (DD-112 / R167): por peso para transportadora; por valor só quando o frete é cobrado do cliente como percentual.
> - Piso de margem já decidido (DD-150): venda abaixo de 2× o custo gera aviso, não bloqueio. Markup padrão custo × 2,15 (DD-56).
> - A margem aparece só ao Coordenador Comercial; o vendedor não vê custo (DD-150) — pergunta Q53.
> - Frete por pedido já tem evento: `frete_final.apurado` (estimado, real, cobrado, assumido = real − cobrado, piso zero).
> - Comissão: provisionada na formalização, firme 15 dias depois; único estorno é cancelamento (DD-21).


**A pergunta que o painel responde:** de cada real vendido, quanto sobra de verdade — por vendedor, cliente, ramo, produto e pedido — e onde a margem está escorrendo?

> Convenções deste painel
> - **Margem de contribuição** = o que sobra da venda depois de tirar tudo o que só existe por causa daquele pedido: impostos da venda, produto, frete de compra, gravação, manuseio, frete de entrega, comissão, custo financeiro e retrabalho. Não inclui aluguel, salários fixos e demais despesas da casa.
> - Toda margem aparece **em reais e em percentual**. Percentual sozinho não paga conta; reais sozinhos escondem venda grande e magra.
> - **Margem prevista** = a calculada no orçamento. **Margem provisória** = pedido em andamento, com parte dos custos ainda estimada. **Margem fechada** = pedido entregue, com todos os custos reais lançados. A tela sempre diz qual das três está mostrando.
> - **Frete externo** = pago a terceiros (transportadora, motoboy, corrida urbana). **Frete interno** = movimentação feita com veículo e pessoal próprios (buscar no fornecedor, levar e trazer da gravadora, entregar ao cliente). *Esta definição é uma proposta e precisa da confirmação do dono.*
> - Produto sem estoque no fornecedor não entra como ponto negativo de produto em nenhum indicador.

---

## 1. Margem — quanto sobra, e com quem sobra?

- **Margem de contribuição da empresa:** soma das margens de todos os pedidos do período, em reais e como percentual da receita líquida. Fonte: Finance, com dados de Champions, Supply, Fast e Loggi/Lalamove.
- **Margem por vendedor:** soma da margem dos pedidos de cada vendedor, em reais e percentual, contra a própria meta, o próprio mês anterior e a média da equipe. Fonte: Champions e Finance.
- **Margem por cliente e por ramo:** margem acumulada em 12 meses de cada cliente e de cada ramo de atividade, em reais e percentual. Fonte: Champions, Finance e Singu.
- **Margem por produto vendido:** receita do produto menos todos os custos atribuídos a ele (compra, frete rateado, gravação), somando todos os pedidos em que apareceu. Fonte: Champions, Supply e Fast; cadastro do Gifts.
- **Margem por item do pedido:** a mesma conta para cada linha de cada pedido, para achar a linha que dá prejuízo escondida dentro de um pedido que parece bom. Fonte: Champions, Supply e Fast.
- **Margem típica por pedido:** a margem do pedido do meio (mediana), em reais, ao lado da média; a diferença entre as duas mostra o quanto poucos pedidos grandes puxam o resultado. Fonte: Champions e Finance.
- **Distribuição dos pedidos por faixa de margem:** quantos pedidos e quanto de receita caem em cada faixa (negativa, até o piso, do piso à meta, acima da meta). Fonte: Champions e Finance.

## 2. Cascata do pedido — entre o preço de tabela e o que sobra, onde vai cada pedaço?

Cada degrau aparece em reais e como percentual do preço de tabela, para a empresa, e pode ser aberto por vendedor, cliente, ramo, produto e pedido.

- **Preço de tabela e desconto concedido:** valor do pedido pelo preço cheio do catálogo e a diferença até o preço fechado com o cliente. Fonte: Gifts e Champions.
- **Impostos sobre a venda:** tributos destacados na nota fiscal do pedido; o que sobra depois deles é a **receita líquida**. Fonte: Finance.
- **Custo do produto e frete de compra:** valor pago ao fornecedor pelos itens, pela nota de compra, mais o frete para trazê-los, rateado entre os itens. Fonte: Supply e Finance.
- **Gravação e manuseio:** custo da personalização (interna ou em gravadora externa) e de montagem e embalagem do pedido. Fonte: Fast; gravadora externa pela nota no Finance.
- **Frete de entrega:** frete pago para levar o pedido ao cliente, menos o frete cobrado do cliente. Fonte: Loggi, Lalamove e Finance.
- **Comissão e custo financeiro:** comissão do vendedor gerada pelo pedido, mais o custo do prazo dado ao cliente e das tarifas de cobrança (boleto, antecipação). Fonte: Champions e Finance.
- **Retrabalho e perdas:** custo de regravar, repor peça reprovada na conferência ou reenviar; o que sobra depois deste degrau é a **margem de contribuição**. Fonte: Fast, Estoki e Supply.

## 3. Prevista contra realizada — a margem prometida no orçamento chegou ao fim do pedido?

- **Erosão de margem:** margem prevista no orçamento menos margem fechada do pedido, em reais e em pontos percentuais, só para pedidos já entregues. Fonte: Gifts (prevista) e Finance (fechada).
- **Causas da erosão:** a diferença acima repartida por causa — custo de compra maior que o cotado, frete maior que o cotado, frete urgente, retrabalho, desconto dado depois do orçamento, custo não previsto. Fonte: Supply, Loggi/Lalamove, Fast, Champions.
- **Variação do custo de compra:** preço pago ao fornecedor menos preço considerado no orçamento, por produto e fornecedor. Fonte: Supply e Gifts.
- **Custo de urgência:** valor gasto a mais com frete expresso e compra de urgência para cumprir o prazo do evento, e em quantos pedidos. Fonte: Supply, Loggi e Lalamove.
- **Custo de retrabalho:** valor gasto com regravação, reposição e reenvio, como percentual da receita, com o motivo. Fonte: Fast, Estoki e Supply.
- **Pedidos com margem negativa:** quantidade, receita e prejuízo somado dos pedidos que fecharam abaixo de zero, com a causa principal de cada um. Fonte: Finance.
- **Pedidos abaixo do piso:** quantidade e receita dos pedidos que fecharam com margem abaixo do piso definido pela direção, separando os que já nasceram assim no orçamento dos que caíram no caminho. Fonte: Gifts e Finance.

## 4. Frete — quanto o frete come da venda, e quanto disso o cliente paga?

- **Frete total sobre a receita:** soma de frete de compra, frete de entrega e frete interno ÷ receita líquida. Fonte: Supply, Loggi, Lalamove e Finance.
- **Frete externo:** valor pago a transportadoras, motoboys e corridas urbanas, separado em compra (do fornecedor até nós), entre etapas (ida e volta da gravadora) e entrega (até o cliente). Fonte: Supply, Loggi e Lalamove.
- **Frete interno por pedido e por produto:** custo das saídas com veículo próprio (motorista, combustível, manutenção) repartido pelos pedidos atendidos em cada saída e, dentro do pedido, pelos produtos. Fonte: a definir — hoje nenhum sistema da lista registra as saídas do veículo próprio (ver Armadilhas).
- **Frete por pedido e por produto:** frete total atribuído a cada pedido e a cada item, pelo critério de rateio escolhido. Fonte: Supply, Loggi, Lalamove.
- **Recuperação de frete:** frete cobrado dos clientes ÷ frete de entrega pago; abaixo de 100% a empresa está bancando a diferença. Fonte: Champions (cobrado) e Loggi/Lalamove/Finance (pago).
- **Frete urgente:** percentual do gasto de frete que foi com modalidade expressa ou corrida de última hora, e os pedidos que o causaram. Fonte: Loggi e Lalamove.
- **Frete cotado contra frete pago:** diferença entre o frete previsto no orçamento e o frete da fatura, por transportadora e por rota. Fonte: Gifts, Loggi e Finance.

## 5. Custo de servir — quais clientes e pedidos dão mais trabalho do que margem?

- **Custo de servir por cliente:** soma do que o cliente consome além do produto — layouts feitos, orçamentos que não fecharam, entregas fracionadas, retrabalho, urgências, prazo de pagamento longo e atraso — em reais, em 12 meses. Fonte: Gifts, Fast, Loggi/Lalamove e Finance.
- **Margem do cliente depois do custo de servir:** margem de contribuição do cliente menos o custo de servir; é o número que ordena a curva abaixo. Fonte: Finance, com os dados acima.
- **Curva de lucro acumulado:** clientes em ordem do mais lucrativo ao menos lucrativo, com o lucro somando até o pico e depois caindo; mostra quantos clientes constroem o lucro e quantos devolvem parte dele. Fonte: Finance.
- **Pedidos pequenos:** quantidade de pedidos cuja margem em reais fica abaixo do custo médio de processar um pedido (orçar, comprar, receber, gravar, faturar e cobrar), e de quais clientes são. Fonte: Champions e Finance.
- **Margem por faixa de valor do pedido:** margem em reais e percentual por faixa de tamanho do pedido. Fonte: Champions e Finance.
- **Clientes grandes e magros:** clientes entre os 20 maiores em receita com margem abaixo da média da empresa. Fonte: Champions, Finance e Singu.

## 6. Mix — que produto, fornecedor e gravação constroem ou destroem a margem?

- **Margem por categoria de produto:** margem em reais e percentual de cada categoria, e a participação de cada uma na receita. Fonte: Champions, Supply e Gifts.
- **Margem por fornecedor:** margem dos produtos comprados de cada fornecedor, já descontados frete de compra, variação de preço e perdas de triagem. Fonte: Supply, Estoki e Finance.
- **Margem por tipo de gravação:** margem dos pedidos por técnica de personalização, separando gravação interna de gravadora externa. Fonte: Fast e Finance.
- **Efeito de mix:** quanto da variação da margem do mês veio de vender mais ou menos de categorias de margem alta, separado do efeito de preço e do efeito de volume. Fonte: Champions e Finance.
- **Produtos que vendem muito e deixam pouco:** produtos entre os 20 mais vendidos em receita com margem abaixo do piso. Fonte: Champions, Supply e Gifts.
- **Compra pelo fornecedor mais caro:** pedidos em que o mesmo produto existia em outro fornecedor homologado por preço menor, e a diferença em reais. Fonte: Supply e Gifts.

---

## Na tela de entrada

Seis números, nesta ordem:

1. **Margem de contribuição do mês,** em reais e percentual, contra o mês anterior — a resposta direta à pergunta do painel.
2. **Erosão de margem** (prevista menos fechada) dos pedidos entregues no mês — mostra se o que foi vendido está chegando ao caixa como foi prometido.
3. **Pedidos com margem negativa** (quantidade e prejuízo somado) — é a lista de hoje; cada item abre o pedido.
4. **Frete total sobre a receita** e **recuperação de frete** — o custo que mais oscila fora do controle do vendedor.
5. **Desconto médio concedido** sobre o preço de tabela — o primeiro degrau da cascata e o que mais depende de decisão interna.
6. **Custo de urgência e retrabalho somados** sobre a receita — o preço de atrasar e de errar.

Por que esses: o primeiro diz quanto sobrou; os outros cinco são os cinco lugares por onde a margem escapa (pedido que nasce ruim, pedido que piora no caminho, frete, desconto, urgência e erro). Cliente, produto, fornecedor, gravação e cascata completa abrem por clique.

## Alertas

**Crítico — WhatsApp na hora**
- Pedido **prestes a ser fechado com margem prevista negativa**.
- Pedido em andamento cuja margem provisória caiu **mais de 10 pontos percentuais** em relação à prevista (ainda dá tempo de agir).
- Custo de compra de um item **mais de 10% acima** do considerado no orçamento em pedido já fechado com o cliente.
- Retrabalho lançado em pedido com valor acima de **[valor a definir pelo dono; inicial sugerido: os 10% maiores pedidos do trimestre]**.

**Resumo diário das 8h**
- Pedidos entregues ontem com **margem fechada negativa** ou **abaixo do piso**.
- Pedidos com frete total acima de **10% da receita do pedido**.
- Recuperação de frete do mês abaixo de **70%**.
- Frete pago **mais de 15% acima** do frete cotado, por transportadora.
- Cliente entre os **20 maiores** com margem de 12 meses abaixo do piso.
- Vendedor com desconto médio do mês **5 pontos percentuais acima** da própria média dos 3 meses anteriores.
- Erosão de margem do mês acima de **3 pontos percentuais**.
- Pedidos entregues há mais de **10 dias** ainda sem margem fechada (falta lançar algum custo).
- Produto com custo de compra subindo **mais de 5%** em relação à compra anterior e preço de tabela sem reajuste.

Todos os limites são iniciais e ajustáveis; o piso de margem é definido pelo dono.

## OKRs

**Objetivo 1 — Entregar a margem que foi vendida.**
- Reduzir a erosão de margem (prevista menos fechada) para [SUA META] pontos percentuais.
- Reduzir o custo de urgência e retrabalho para [SUA META]% da receita.
- Ter margem fechada lançada em até [SUA META] dias após a entrega em 100% dos pedidos.

**Objetivo 2 — Parar de vender com prejuízo.**
- Reduzir os pedidos com margem negativa para [SUA META] por mês.
- Reduzir os pedidos abaixo do piso para [SUA META]% da receita.

**Objetivo 3 — Fazer o frete deixar de comer a margem.**
- Reduzir o frete total para [SUA META]% da receita líquida.
- Elevar a recuperação de frete para [SUA META]%.
- Reduzir o frete urgente para [SUA META]% do gasto de frete.

**Objetivo 4 — Elevar a margem da carteira.**
- Elevar a margem de contribuição da empresa para [SUA META]%.
- Reduzir o desconto médio sobre o preço de tabela para [SUA META]%.
- Levar [SUA META] dos clientes "grandes e magros" para margem igual ou acima da média.

## Recortes e níveis

- **Níveis:** empresa → equipe comercial → vendedor (margem, desconto, erosão). Para custos de operação: empresa → setor (compras, gravação, expedição).
- **Cliente:** cliente, grupo econômico (cooperativa central e singulares), ramo de atividade, porte, novo × recorrente.
- **Produto:** categoria, produto, item do pedido, fornecedor, tipo de gravação, gravação interna × externa.
- **Pedido:** faixa de valor, com ou sem urgência, com ou sem retrabalho, com data de evento, região de entrega, transportadora e modalidade.
- **Estado da margem:** prevista, provisória, fechada.
- **Tempo:** mês, trimestre, 12 meses móveis, mesmo período do ano anterior.
- **Desce até:** o pedido e a linha do pedido, com a cascata completa e botão que abre o sistema dono (Champions, Finance, Supply, Fast, Loggi).

## Armadilhas

- **Margem bruta boa pode esconder prejuízo.** A margem "preço menos custo do produto" ignora frete, gravação, comissão, urgência e o trabalho que o cliente dá. Os estudos de distribuição mostram clientes e pedidos com margem bruta saudável que perdem dinheiro depois do custo de servir. Por isso o painel trabalha com margem de contribuição e mostra a cascata inteira.
- **O prejuízo mora na linha, mas a decisão é sobre o conjunto.** Um pedido positivo pode carregar itens deficitários sustentados por um item bom — por isso existe a margem por item. Só que pedido pequeno de cliente lucrativo no ano pode valer a pena, e cliente que "dá prejuízo" nem sempre deve ser cortado: a literatura recomenda primeiro olhar para dentro (refação de arte, entrega fracionada) e renegociar condições (pedido mínimo, frete, prazo).
- **O critério de rateio do frete muda a resposta.** O mesmo frete de 100 repartido por quantidade, por peso ou por valor dá custos diferentes para o mesmo item (num exemplo de manual de sistema de gestão, a mesma linha recebe 20, 40 ou 25). Escolha um critério (sugestão: peso ou volume), escreva na tela qual é e não troque no meio do ano. E o frete de entrega entra pelo valor líquido (pago menos cobrado do cliente); se o cobrado for somado à receita, a margem percentual cai sem nada ter piorado.
- **Margem em tempo real é provisória.** A nota do fornecedor, a fatura da transportadora e o retrabalho chegam depois da venda. Mostrar margem "fechada" antes de todos os custos entrarem faz o mês parecer melhor do que foi. Comparar prevista com realizada só vale para pedido entregue e com custos lançados.
- **Percentual sem reais (e reais sem percentual) enganam.** Um vendedor com 45% de margem em pedidos pequenos pode contribuir menos do que outro com 28% em contratos grandes. E o vendedor medido só em reais aprende a dar desconto para salvar o pedido. Sempre os dois lado a lado.
- **Frete interno hoje não tem registro.** Nenhum dos sistemas listados guarda as saídas do veículo próprio (quem saiu, para quais pedidos, quantos quilômetros). Sem isso, "frete interno por pedido" seria um rateio inventado. Enquanto o registro não existir, o painel deve mostrar esse campo como "sem dado" — não como zero.

## Referências de mercado

Todas são **referência externa**, de outros países, portes e formas de calcular. Nenhuma é meta. Atenção: os números de brindes abaixo são de **margem bruta** (preço menos custo do produto), sempre maior que a margem de contribuição deste painel.

**Distribuidores de brindes (Estados Unidos e Canadá)**
- Margem bruta por porte do distribuidor: 34% a 36% (2026); 33% a 39% (2025). Fonte: PPAI, "State of Growth – Distributor Benchmarking" 2026 e 2025.
- Margem bruta média: 36% em 2022 (máxima recente de 36,5% em 2018); 33,4% em 2020, quando a venda de itens de margem baixa derrubou quase 3 pontos. Fonte: ASI, Counselor State of the Industry 2023 e 2021.
- Custo fixo para processar um pedido: cerca de 100 a 150 dólares; pela experiência do autor, a maioria dos pedidos abaixo de 500 dólares perde dinheiro; após analisar a rentabilidade por pedido, o resultado típico é cerca de 20% menos pedidos, 5% menos faturamento e lucro maior. Fonte: ASI, artigo de opinião de executivo do setor (2019) — relato de experiência, não pesquisa.
- Em 2025, cerca de 30% dos maiores distribuidores relataram erosão de margem, atribuída a aumento de custo de compra e resistência do cliente a reajuste. Fonte: PPAI 100 Distributor Sales Insights (set/2025) — resultado de busca; o arquivo não pôde ser lido.

**Distribuição em geral**
- Frete (de compra especial, de entrega e de envio direto) representava historicamente 2% a 5% da receita de um distribuidor típico, com tendência de dobrar para 4% a 10%. Fonte: NAW (associação americana de atacadistas-distribuidores), 2021.
- Recuperação de frete: distribuidor típico recupera cerca de 70% do frete; filial média, 75% ou menos; os melhores, 120% a 140%. Fonte: NAW, 2021.
- Em um estudo com 10 distribuidores, o grupo que atacou as linhas de pedido deficitárias aumentou o lucro operacional de 20,5 para 31,5 milhões de dólares; o grupo que não agiu caiu de 47,4 para 27,5 milhões. Fonte: ASA Review, artigo do fundador de uma empresa de análise de rentabilidade (2026) — fornecedor do serviço; alguns percentuais do artigo não batem com os valores apresentados.
- Os 20% de clientes mais lucrativos costumam gerar entre 150% e 300% do lucro total; os demais empatam ou consomem parte dele. Fonte: Kaplan e Narayanan (2001), citado por fontes secundárias — artigo original não lido.

**Preço**
- Aumento de 1% no preço, com volume igual, eleva o lucro operacional em cerca de 8% (média de 1.500 grandes empresas americanas); queda de 1% reduz na mesma proporção. Fonte: McKinsey, "The power of pricing" (2003).
- Cerca de 30,5% das empresas usam lucro como medida na remuneração de vendedores, contra 85% que usam faturamento. Fonte: Alexander Group, pesquisa de 2021.

**Brasil**
- Custos logísticos (transporte, armazenagem e estoque) representam em média 9,5% da receita líquida; de 3% (tecnologia) a 19,8% (materiais de construção). Amostra: mais de 100 grandes indústrias e varejistas. Fonte: ILOS, 2026 — empresas muito maiores que a nossa e inclui mais do que frete.

**Qualidade**
- Gráficas líderes têm perdas com refação abaixo de 1% das vendas. Fonte: Printing Industries of America, 2018 (a média do setor não é informada).

**O que a pesquisa não encontrou**
- Nenhuma referência pública de margem de contribuição por pedido, de frete sobre a receita ou de margem por tipo de gravação para distribuidores de brindes — nem no Brasil nem fora. A linha de base terá de ser a nossa.

## Fontes

**Páginas lidas**
- PPAI Magazine, julho/2026 — State of Growth 2026 Distributor Benchmarking: https://flipbook.ppai.org/2026-07-01/28/
- PPAI Magazine, julho/2025 — Distributor Benchmarking: The State of Growth 2025: https://flipbook.ppai.org/2025-07-01/39/
- ASI — SOI 2023: Order Values' Sharp Increases Cause for Optimism: https://members.asicentral.com/news/web-exclusive/august-2023/soi-2023-order-values-sharp-increases-cause-for-optimism/
- ASI — SOI 2021: Distributors Feel Margin Squeeze: https://members.asicentral.com/news/magazines/counselor/soi-2021/soi-2021-distributors-feel-margin-squeeze/
- ASI — Commentary: How Distributors Can Increase Profitability (2019): https://members.asicentral.com/news/web-exclusive/march-2019/commentary-how-distributors-can-increase-profitability/
- ASI — State of the Industry 2024: Rush Orders Back on the Rise: https://members.asicentral.com/news/strategy/july-2024/state-of-the-industry-rush-orders-back-on-the-rise
- ASI — In-House Decoration: The Pros & Cons (2023): https://members.asicentral.com/news/how-to/march-2023/in-house-decoration-the-pros-cons/
- NAW — The Growing Impact of Freight Recovery: https://www.naw.org/the-growing-impact-of-freight-recovery-intelligent-sales-and-profit-acceleration-14/
- ASA — It's Not a Small Order Problem: The Silent Crisis Killing Distributor Profits: https://www.asa.net/News/News/its-not-a-small-order-problem-the-silent-crisis-killing-distributor-profits
- Grant Thornton — Slow the soaring cost to serve in distribution: https://www.grantthornton.com/insights/articles/transportation/2024/slow-the-soaring-cost-to-serve-in-distribution
- McKinsey — The power of pricing (2003; lido em resumo gerado pela ferramenta de leitura): https://www.mckinsey.com/capabilities/growth-marketing-and-sales/our-insights/the-power-of-pricing
- Alexander Group — Should Salespeople Be Paid on Profits?: https://www.alexandergroup.com/insights/sales-compensation-should-salespeople-be-paid-on-profits/
- Boyer & Associates — From Quote to Cash: Why Print Profitability Breaks Down After the Estimate: https://www.boyerassoc.com/blog/from-quote-to-cash-why-print-profitability-breaks-down-after-the-estimate/
- FTI Consulting — A Quantifiable Approach to Price-Volume-Mix Analysis: https://www.fticonsulting.com/en/canada/insights/white-papers/quantifiable-approach-price-volume-mix-analysis
- Sage 100 — Allocating Landed and Freight Costs (exemplo de rateio): https://help-sage100.na.sage.com/2021/Subsystems/PO/POConcept/Allocating_Landed_and_Freight_Costs.htm
- Printing Industries of America — Are there industry standards for rework and spoiled work?: https://www.printing.org/content/2018/03/28/are-there-industry-standards-for-rework-and-spoiled-work
- Agência Infra — Gastos com logística devem atingir R$ 2,2 tri em 2026, diz ILOS: https://agenciainfra.com/blog/gastos-com-logistica-devem-atingir-r-22-tri-em-2026-diz-ilos/

**Vistas apenas no resultado da busca (não lidas por inteiro)**
- Wikipedia — Customer profitability (curva de lucro acumulado; Kaplan e Narayanan, 2001): https://en.wikipedia.org/wiki/Customer_profitability_analysis
- Pragmatic Institute — Maximizing Profitability with a Whale Curve: https://www.pragmaticinstitute.com/resources/articles/product/maximizing-profitability-with-a-whale-curve/
- Harvard Business School Working Knowledge — A Balanced Scorecard Approach to Measure Customer Profitability: https://www.library.hbs.edu/working-knowledge/a-balanced-scorecard-approach-to-measure-customer-profitability
- PPAI — PPAI 100 Distributor Sales Insights, setembro/2025 (arquivo ilegível pela ferramenta): https://www.ppai.org/wp-content/uploads/2025/10/PPAI-100-Distributor-Sales-Insights-September-2025.pdf
- Pricefx — Freight Cost Recovery (%) (definição do indicador): https://knowledge.pricefx.com/accelerators-documentation-2/latest/accelerators/agents-accelerator/business-user-reference-agents/configure-deployed-agents-agents/definition-step-agents/measures-best-practices-agents/freight-cost-recovery
- Umbrex — Price Leak Diagnostics: https://umbrex.com/resources/frameworks/pricing-frameworks/price-leak-diagnostics/
- Vendavo — The Price Waterfall: A Diagnostic for Finding and Fixing Margin Leakage: https://www.vendavo.com/all/the-power-of-the-price-waterfall/
- NetSuite — Entering Landed Cost on a Transaction: https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_N2418831.html
- Bling — Dashboard Margem por Pedido (fórmula da margem de contribuição; acesso negado na leitura): https://ajuda.bling.com.br/hc/pt-br/articles/35658275718551-Dashboard-Margem-por-Pedido
- Cursa — Ticket médio, mix e unit economics em vendas B2B: https://cursa.app/pt/pagina/ticket-medio-mix-e-unit-economics-em-vendas-b2b-online
- Printreach — Why "More Jobs" Doesn't Always Mean More Profit in Your Print Shop: https://printreach.com/why-more-jobs-doesnt-always-mean-more-profit-in-your-print-shop/
- APQC — Expedited costs as a percentage of freight cost (medida existe; valores sob login): https://www.apqc.org/what-we-do/benchmarking/open-standards-benchmarking/measures/expedited-costs-percentage-freight
- Modern Distribution Management / NAW — The Flaws in Using Gross Margin as a Business Performance Benchmark (página não abriu): https://www.mdm.com/article/featured/featured-blog/the-flaws-in-using-gross-margin-as-a-business-performance-benchmark/
