# Painel Comercial

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - "Inativo" saiu do vocabulário do dono: usar ativo / ex-cliente / prospect; proteção de carteira de 180 dias (DD-41), não "12 meses".
> - Motivo de perda nasce no Champions (`sales.loss_reason`, hoje opcional), não no Gifts. Revisões de layout nascem no Promo Design.
> - Data do evento do cliente não existe em sistema nenhum (pergunta Q58); "folga até o evento" e "recompra do mesmo evento" dependem dela.
> - Metas já escritas pelo dono: closer R$ 400 mil e 30 pedidos por mês; conversão acima de 30%; ciclo de 5 a 7 dias; orçamento em 8 h úteis. Alçada de desconto do vendedor: 10% (DD-150).


**A pergunta que o painel responde:** estamos transformando pedidos de orçamento em pedidos fechados, rápido, no valor certo e com os clientes certos — e vamos bater a meta?

> Convenções deste painel
> - **Orçamento** = proposta enviada ao cliente com produto, quantidade, preço e layout. **Pedido de orçamento** = o momento em que o cliente pediu (WhatsApp, telefone ou e-mail). **Pedido fechado** = cliente aprovou e formalizou por e-mail.
> - Todo tempo aparece em **mediana** (o caso típico) e no **pior quarto** (o tempo que 1 em cada 4 casos ultrapassa), em horas úteis. Média não é usada para tempo: um caso extremo distorce.
> - Toda taxa aparece em **quantidade e em valor**. As duas contam histórias diferentes.
> - Cada pessoa é comparada com a própria meta, o próprio mês anterior e a média do setor. Não há placar entre vendedores.

---

## 1. Funil do orçamento — de cada 100 pedidos de orçamento, quantos viram pedido, e onde os outros ficam?

- **Pedidos de orçamento recebidos:** quantidade de solicitações de clientes no período, separadas por canal de entrada (WhatsApp, telefone, e-mail). Fonte: Zapp, Hello, Fuxico, consolidado no Gifts.
- **Orçamentos enviados:** quantidade e valor total das propostas que saíram para o cliente no período; uma revisão do mesmo orçamento não conta como novo. Fonte: Gifts.
- **Pedidos de orçamento sem resposta:** solicitações recebidas que ainda não têm orçamento enviado, em quantidade e horas paradas. Fonte: Gifts.
- **Conversão de orçamentos:** dos orçamentos enviados em um mês, quantos viraram pedido fechado, contados sobre os que já tiveram desfecho (fechado ÷ fechado + perdido), em quantidade e em valor. Fonte: Gifts e Champions.
- **Orçamentos sem decisão:** orçamentos que passaram da validade sem "sim" nem "não" do cliente, mostrados como um terceiro desfecho, separado de "perdido". Fonte: Gifts.
- **Onde o funil perde:** percentual que passa de cada etapa para a seguinte (pedido de orçamento → enviado → em negociação → aprovado → formalizado), para ver em qual etapa a queda é maior. Fonte: Gifts e Champions.
- **Motivos de perda:** distribuição dos orçamentos perdidos por motivo (preço, prazo não atendia o evento, concorrente, cliente desistiu da ação, produto indisponível, sem retorno), em quantidade e em valor; motivo é obrigatório para encerrar o orçamento. Fonte: Gifts.

## 2. Velocidade — quanto tempo o cliente espera, e quem está segurando o relógio?

- **Tempo do pedido do cliente até o orçamento enviado.** É o principal: mede da primeira mensagem pedindo orçamento até a proposta completa (com layout) sair. Fonte: Zapp, Hello, Fuxico (início) e Gifts (envio).
- **Tempo de espera pela arte:** parte do tempo acima em que o orçamento ficou parado aguardando o layout ficar pronto. Fonte: Gifts.
- **Tempo de decisão do cliente:** do orçamento enviado até o cliente aprovar ou recusar; é o relógio do cliente, mostrado separado para não ser confundido com demora interna. Fonte: Gifts.
- **Tempo da aprovação até a formalização:** do "sim" do cliente até o e-mail formal e o pedido registrado. Fonte: Gifts e Champions.
- **Ciclo completo da venda:** do pedido de orçamento até o pedido fechado, somando as etapas acima. Fonte: Gifts e Champions.
- **Folga até o evento:** dias entre a data em que o cliente pediu o orçamento e a data em que ele precisa do brinde em mãos; mostra quantos orçamentos já nascem com prazo apertado. Fonte: Gifts.
- **Ritmo de vendas:** (orçamentos em aberto × ticket médio × conversão) ÷ ciclo da venda em dias = quanto em reais o funil gera por dia; serve para acompanhar a tendência mês a mês, não como número absoluto. Fonte: Gifts e Champions.

## 3. Resultado e meta — vamos bater a meta, e de onde vem o que falta?

- **Realizado contra a meta:** valor dos pedidos fechados no mês ÷ meta do mês, por empresa, equipe e vendedor, com a linha de "onde deveríamos estar hoje" pelo dia útil. Fonte: Champions.
- **Falta para a meta e cobertura:** valor que falta para a meta comparado ao valor dos orçamentos em aberto multiplicado pela conversão histórica do próprio vendedor; mostra se o que está na mesa é suficiente. Fonte: Champions e Gifts.
- **Ticket médio e ticket típico:** valor total dos pedidos ÷ número de pedidos (média) e o valor do pedido do meio (mediana), por vendedor, por cliente e por ramo de atividade. Fonte: Champions; ramo vem do Singu.
- **Pedidos fechados por vendedor:** quantidade e valor, contra a própria meta, o próprio mês anterior e a média da equipe. Fonte: Champions.
- **Fechado × faturado:** valor dos pedidos fechados no mês ao lado do valor efetivamente faturado (nota fiscal emitida) no mês; a diferença é o que está em produção. Fonte: Champions e Finance.
- **Previsão de vendas (30, 60 e 90 dias):** estimativa em faixa (mínimo, provável, máximo) calculada pela IA a partir do histórico de pedidos, dos orçamentos em aberto e do calendário; só liga com 3 meses ou mais de histórico. Fonte: Fator X.
- **Acerto da previsão:** diferença entre o que a previsão indicou e o que de fato fechou, e em quantos meses o realizado caiu dentro da faixa. Fonte: Fator X e Champions.

## 4. Carteira de clientes — a base está crescendo, voltando a comprar ou se concentrando?

- **Clientes ativos, novos e reativados:** ativos = compraram pelo menos uma vez nos últimos 12 meses; novos = primeira compra no período (com o percentual da receita que veio deles); reativados = voltaram a comprar depois de mais de 12 meses sem pedido. Fonte: Champions e Singu.
- **Clientes inativos e em risco:** inativos = sem pedido há mais de 12 meses; em risco = passaram do intervalo habitual de compra deles sem novo pedido. Fonte: Champions e Singu.
- **Recompra em 12 meses:** dos clientes que compraram no mesmo período do ano anterior, quantos compraram de novo. Fonte: Champions.
- **Recompra do mesmo evento:** clientes que compraram para um evento ou data no ano passado e ainda não têm orçamento aberto para a edição deste ano, com a data se aproximando. Fonte: Champions e Gifts.
- **Concentração da receita:** percentual da receita dos últimos 12 meses que vem do maior cliente, dos 5 maiores e dos 10 maiores, e o mesmo por ramo. Fonte: Champions e Singu.
- **Classificação da carteira (recência, frequência e valor):** cada cliente em um de quatro grupos — compra muito e recente, compra muito e sumiu, compra pouco e recente, compra pouco e sumiu — pela data do último pedido, número de pedidos e valor em 12 meses. Fonte: Champions e Singu.
- **Categorias por cliente:** em quantas categorias de produto cada cliente comprou em 12 meses, com a lista dos clientes de maior valor que compram uma categoria só — a oportunidade mais direta de vender outra. Fonte: Champions e Gifts.

## 5. Atuação e calendário — a carteira está sendo trabalhada antes das datas que importam?

- **Cobertura da carteira:** percentual dos clientes ativos de cada vendedor que tiveram pelo menos um contato registrado nos últimos 60 dias. Fonte: Singu (histórico de interações).
- **Orçamentos sem retorno ao cliente:** orçamentos enviados há mais de 3 dias úteis sem nenhum contato de acompanhamento registrado, em quantidade e valor. Fonte: Gifts e Singu.
- **Clientes da carteira sem contato:** clientes ativos sem nenhuma interação há mais de 90 dias, ordenados pelo valor comprado em 12 meses. Fonte: Singu.
- **Carga por vendedor:** quantidade de orçamentos em aberto e de clientes ativos por vendedor, para ver sobrecarga ou carteira ociosa. Fonte: Gifts e Singu.
- **Calendário de datas e eventos:** valor em orçamento e em pedido fechado para cada data comemorativa ou evento dos próximos 90 dias (fim de ano, datas do agro, assembleias e campanhas de cooperativas, convenções), contra o que foi vendido para a mesma data no ano anterior. Fonte: Gifts e Champions.
- **Antecedência dos pedidos:** com quantos dias antes do evento os clientes costumam pedir orçamento, por ramo; indica quando começar a procurar cada cliente. Fonte: Gifts.
- **Peso de cada mês no ano:** percentual da receita anual que cada mês representa, para ajustar meta e equipe ao pico. Fonte: Champions.

## 6. Preço, arte e comissão — quanto custa fechar cada venda?

- **Desconto concedido:** diferença entre o preço de tabela e o preço fechado, em valor e percentual, por vendedor, cliente e ramo. Fonte: Gifts.
- **Vendas abaixo do piso de margem:** quantidade e valor dos pedidos fechados com margem prevista abaixo do piso definido pela direção, e quem autorizou. Fonte: Gifts e Champions.
- **Revisões de layout por orçamento:** número de versões de arte até a aprovação; separado em orçamentos que fecharam e que não fecharam. Fonte: Gifts.
- **Trabalho de arte em orçamento perdido:** quantidade de layouts feitos para orçamentos que não viraram pedido, por cliente e por vendedor. Fonte: Gifts.
- **Orçamentos por pedido fechado:** quantos orçamentos cada cliente pede para cada pedido que fecha; identifica quem usa a empresa só para cotar preço. Fonte: Gifts e Champions.
- **Comissão:** valor de comissão gerado no mês por vendedor e quanto ela representa da margem dos pedidos dele. Fonte: Champions.

---

## Na tela de entrada

Seis números, nesta ordem:

1. **Realizado contra a meta do mês** (com a marca de onde deveríamos estar hoje) — é a pergunta que o dono faz primeiro.
2. **Tempo do pedido do cliente até o orçamento enviado** (mediana e pior quarto) — é o que a empresa controla e o que mais pesa quando o prazo do cliente está amarrado a um evento.
3. **Conversão de orçamentos** (em quantidade e em valor) — mostra se o esforço de orçar está virando venda.
4. **Orçamentos em aberto** (quantidade e valor) e **quanto disso está sem retorno ao cliente** — é o dinheiro na mesa e a lista de ação de hoje.
5. **Ticket médio** contra o mês anterior — separa "vendemos menos" de "vendemos menor".
6. **Previsão de 30 dias em faixa** — só aparece depois de 3 meses de histórico; antes disso o espaço mostra "aguardando histórico".

Por que esses: três medem o resultado (meta, conversão, ticket), dois medem o que dá para agir hoje (tempo de orçamento, orçamentos sem retorno) e um olha para a frente (previsão). Carteira, calendário, descontos e comissão abrem por clique.

## Alertas

**Crítico — WhatsApp na hora**
- Pedido de orçamento sem orçamento enviado há mais de **1 dia útil**. (Limite inicial; ajustável.)
- Pedido de orçamento com **evento em menos de 10 dias** e ainda sem orçamento enviado há mais de **4 horas úteis**.
- Orçamento entre os **10% de maior valor** do trimestre sem nenhum contato de acompanhamento há **3 dias úteis**.
- Pedido prestes a ser fechado com **margem prevista abaixo do piso** sem autorização registrada.
- Cliente entre os **10 maiores** que passou de **1,5 vez** o intervalo habitual de compra sem novo orçamento.

**Resumo diário das 8h**
- Pedidos de orçamento sem orçamento enviado há mais de **4 horas úteis**.
- Orçamentos que vencem nos próximos **3 dias** sem resposta do cliente.
- Vendedor mais de **15 pontos percentuais abaixo** de onde a meta deveria estar no dia útil.
- Conversão do mês **10 pontos percentuais abaixo** da média dos 3 meses anteriores.
- Clientes que compraram para um evento no ano passado, com o evento em **menos de 60 dias**, sem orçamento aberto.
- Concentração: um cliente passando de **10%** da receita de 12 meses, ou os 5 maiores passando de **25%**.
- Motivo de perda "outros/sem motivo" acima de **15%** dos orçamentos perdidos (o dado está sendo mal preenchido).
- Orçamento com mais de **3 revisões de layout** ainda sem aprovação.
- Previsão: realizado do mês fora da faixa prevista por **2 meses seguidos** (a previsão precisa de revisão).

## OKRs

**Objetivo 1 — Responder antes do concorrente.**
- Reduzir o tempo do pedido do cliente até o orçamento enviado (mediana) para [SUA META] horas úteis.
- Reduzir o pior quarto desse tempo para [SUA META] horas úteis.
- Zerar os pedidos de orçamento sem resposta há mais de [SUA META] dia útil.

**Objetivo 2 — Fechar mais do que já é orçado.**
- Elevar a conversão de orçamentos (em valor) para [SUA META]%.
- Reduzir os orçamentos sem decisão para [SUA META]% dos enviados.
- Ter motivo de perda preenchido em [SUA META]% dos orçamentos perdidos.

**Objetivo 3 — Fazer a carteira comprar de novo.**
- Elevar a recompra em 12 meses para [SUA META]%.
- Reativar [SUA META] clientes inativos no trimestre.
- Elevar a cobertura da carteira (clientes ativos com contato em 60 dias) para [SUA META]%.

**Objetivo 4 — Crescer sem depender de poucos.**
- Bater [SUA META]% da meta de vendas do trimestre.
- Manter a receita do maior cliente abaixo de [SUA META]% do total.
- Elevar para [SUA META] o número médio de categorias compradas pelos 50 maiores clientes.

## Recortes e níveis

- **Níveis:** empresa → equipe comercial → vendedor. Em cada indicador o vendedor aparece contra a própria meta, o próprio mês anterior e a média da equipe.
- **Cliente:** cliente individual, grupo econômico (cooperativa central e singulares), porte, cliente novo × recorrente, tempo de casa.
- **Ramo de atividade:** cooperativa de crédito, cooperativa de saúde, agro, banco e demais ramos.
- **Produto:** categoria, produto, fornecedor, tipo de gravação.
- **Orçamento e pedido:** faixa de valor, canal de entrada (WhatsApp, telefone, e-mail), com ou sem evento com data, folga até o evento.
- **Tempo:** dia, semana, mês, trimestre, mesmo período do ano anterior, data comemorativa ou evento.
- **Desce até:** o orçamento ou pedido individual, com botão que abre o sistema dono (Gifts, Champions ou Singu).

## Armadilhas

- **Conversão depende do que entra na conta.** Se toda consulta de preço conta como orçamento, a taxa despenca e engana; se só contam os "quentes", ela infla. Defina uma vez o que é orçamento (proposta formal enviada) e meça sempre sobre orçamentos com desfecho, por mês de envio. Orçamentos recentes ainda em aberto não entram na conta, e orçamento que venceu em silêncio ("sem decisão") fica separado de "perdido": um é problema de acompanhamento, o outro de preço ou prazo.
- **"Preço" é o motivo de perda mais fácil de marcar.** O motivo registrado pelo vendedor tende a proteger o vendedor. Um levantamento de fornecedor de software comparou o motivo no sistema com entrevista do comprador e achou coincidência em só 15% dos casos (dado de fornecedor, apenas indicativo). Confira por amostra os orçamentos grandes perdidos.
- **Ticket médio geral quase não diz nada.** Um pedido de canetas para um evento e um kit de fim de ano para uma cooperativa inteira diferem em dezenas de vezes. Olhe sempre a mediana ao lado da média e o ticket por ramo e por tipo de pedido.
- **Velocidade sem validade é ilusão.** Orçamento enviado rápido mas sem layout, com preço errado ou que precisa ser refeito não é orçamento. O relógio só para quando sai a proposta completa; e o número de revisões aparece ao lado.
- **Não há "3 vezes a meta" universal.** A regra de ter em aberto três vezes o que falta para a meta pressupõe fechar 1 em cada 3. A cobertura necessária é 1 ÷ a conversão do próprio vendedor.
- **Previsão com pouco histórico não enxerga sazonalidade.** Com 3 meses a IA projeta tendência, não fim de ano. A faixa só passa a refletir o ciclo anual depois de 12 a 18 meses de dados; até lá, a tela deve dizer isso junto do número.

## Referências de mercado

Todas são **referência externa**, de mercados e amostras diferentes do nosso. Nenhuma é meta.

**Distribuidores de brindes (Estados Unidos e Canadá)**
- Margem bruta por porte do distribuidor: 34% a 36% em 2026 e 33% a 39% em 2025. Fonte: PPAI, pesquisa "State of Growth – Distributor Benchmarking", edições 2026 e 2025.
- Tamanho médio do pedido por porte: entre 1.820 e 3.476 (2026) e entre 1.906 e 3.653 (2025); a página não indica a moeda, presumivelmente dólares. Fonte: PPAI, mesmas pesquisas.
- Receita vinda de clientes novos: 8% a 20% conforme o porte (2026); 11% a 31% (2025). Quanto menor o distribuidor, maior a dependência de cliente novo. Fonte: PPAI, mesmas pesquisas.
- Margem bruta média dos distribuidores: 36% em 2022 (máxima recente 36,5% em 2018; 33,4% em 2020). Número mediano de pedidos por distribuidor: recorde de 350 em 2019. Fonte: ASI, Counselor State of the Industry 2023 e 2021.
- Canadá: margem bruta média de 38% (2023), 36% (2024) e 35% (2025). Fonte: ASI, resultado de busca — página não lida.
- Em 2025, 88% dos distribuidores aumentaram preços, em média 11%; 47% cresceram, 18% ficaram estáveis e 35% caíram. Fonte: ASI (via compilação de terceiros lida).
- Pedidos com prazo de até 5 dias: 37% dos pedidos dos fornecedores em 2019; cerca de um quarto em 2022; voltando a subir em 2023. Fonte: ASI, State of the Industry 2024.

**Retenção e carteira**
- Retenção mediana de clientes no atacado: 44% ao ano — a mais baixa entre 11 setores B2B (média geral ~72,5%). Fonte: CustomerGauge; tamanho da amostra não informado.
- Concentração: um cliente acima de 10% da receita, ou os 5 maiores acima de 25%, é tratado como sinal de alerta em análise de crédito. Fonte: Corporate Finance Institute (regra prática, não específica de distribuidores), resultado de busca.

**Velocidade de resposta**
- Empresas que tentam contato com o interessado em até 1 hora têm quase 7 vezes mais chance de qualificá-lo do que as que tentam 1 hora depois; tempo médio de resposta observado: 42 horas. Estudo com 1,25 milhão de contatos em 42 empresas. Fonte: Harvard Business Review, "The Short Life of Online Sales Leads" (2011) — número obtido por fontes secundárias, texto original não lido; refere-se a contatos pela internet e a "qualificar", não a "fechar".

**Brasil**
- 75% das empresas não bateram a meta de vendas em 2025; maior dor citada: aumentar a conversão (26% dos respondentes); melhorar o tempo do primeiro contato (12%). Amostra: 1.445 respondentes de vários setores. Fonte: RD Station, Panorama de Marketing e Vendas 2026.
- Mercado brasileiro de brindes: R$ 3,1 bilhões em 2024. Fonte: pesquisa "Setor Brindeiro no Brasil – 2024", citada pela imprensa (instituição responsável não identificada na matéria lida).

**Números que circulam, mas não têm método — não usar como meta**
- "Conversão de orçamento em pedido de 35% a 55% para distribuidores de brindes" (página de consultoria que declara os próprios números como ilustrativos).
- "Orçamento respondido em menos de 4 horas ganha; em mais de 24 horas perde" (sem estudo por trás).
- "67% dos orçamentos morrem" e "48% dos vendedores nunca fazem acompanhamento" (repetidos entre blogs de fornecedores, sem origem verificável).
- A pesquisa encontrou duas fontes afirmando explicitamente que **não existe referência pública confiável** de conversão nem de tempo de orçamento para distribuidores: a linha de base tem de ser a nossa.

## Fontes

**Páginas lidas**
- PPAI Magazine, julho/2026 — State of Growth 2026 Distributor Benchmarking: https://flipbook.ppai.org/2026-07-01/28/
- PPAI Magazine, julho/2025 — Distributor Benchmarking: The State of Growth 2025: https://flipbook.ppai.org/2025-07-01/39/
- ASI — SOI 2023: Order Values' Sharp Increases Cause for Optimism: https://members.asicentral.com/news/web-exclusive/august-2023/soi-2023-order-values-sharp-increases-cause-for-optimism/
- ASI — SOI 2021: Distributors Feel Margin Squeeze: https://members.asicentral.com/news/magazines/counselor/soi-2021/soi-2021-distributors-feel-margin-squeeze/
- ASI — State of the Industry 2024: Rush Orders Back on the Rise: https://members.asicentral.com/news/strategy/july-2024/state-of-the-industry-rush-orders-back-on-the-rise
- Print & Promo Marketing — Counselor State of the Industry 2026: Distributor Snapshots (só o resumo é aberto): https://printandpromomarketing.com/article/counselor-state-of-the-industry-2026-distributor-snapshots/
- CCB Imprint — Promotional Products Statistics 2026 (compilação de dados ASI e PPAI): https://www.ccbimprint.com/statistics/promotional-products-statistics
- Elogic — Quote-to-Order Cycle Time 2026: scorecard e ausência de benchmark: https://elogic.co/blog/quote-to-order-cycle-time-manufacturing-scorecard/
- Pulse RevOps — KPIs de vendas para distribuição de brindes (números ilustrativos): https://pulserevops.com/knowledge/ik0016
- Facilisgroup — How to Manage 10+ Promo Sales Reps: https://facilisgroup.com/growth-lab/manage-10-promo-sales-reps/
- Umbrex — Loss Reason Distribution: https://umbrex.com/resources/company-analysis/sales/loss-reason-distribution/
- CustomerGauge — Average Customer Retention Rate by Industry: https://customergauge.com/blog/average-customer-retention-rate-by-industry
- Bain & Company — Is That Customer Worth Your Time?: https://www.bain.com/insights/is-that-customer-worth-your-time
- Alexander Group — Should Salespeople Be Paid on Profits?: https://www.alexandergroup.com/insights/sales-compensation-should-salespeople-be-paid-on-profits/
- RD Station — Panorama de Marketing e Vendas 2026, ciclo 2025–2026: https://www.rdstation.com/pesquisas/panoramas-rd-station/edicao-2026/vendas/ciclo-2025-2026/
- ABC da Comunicação — Mercado de brindes corporativos mantém ritmo de crescimento: https://www.abcdacomunicacao.com.br/mercado-de-brindes-corporativos-mantem-ritmo-de-crescimento-no-brasil-e-no-mundo/

**Vistas apenas no resultado da busca (não lidas por inteiro)**
- Harvard Business Review / BYU ScholarsArchive — The Short Life of Online Sales Leads: https://scholarsarchive.byu.edu/facpub/9711
- Corporate Finance Institute — Customer Concentration: https://corporatefinanceinstitute.com/resources/risk-management/customer-concentration/
- ASI — Infographic: Key Sales Figures in Canadian Promo: https://members.asicentral.com/news/strategy/october-2026/infographic-key-sales-figures-in-canadian-promo/
- Outreach — Sales pipeline coverage ratio: https://outreach.io/resources/blog/sales-pipeline-coverage-ratio
- HubSpot — Sales velocity: https://blog.hubspot.com/sales/sales-velocity
- Kimberley Kasper — Beyond 3x-4x: pipeline coverage with the right context: https://kimberleykasper.substack.com/p/beyond-3x-4x-how-to-use-pipeline
- PredictHQ — Forecasts troubleshooting (mínimo de 18 meses de histórico): https://docs.predicthq.com/getting-started/guides/forecasts-api-guides/troubleshooting
- Perspective AI — Closed-lost reasons: why your CRM is wrong: https://getperspective.ai/blog/closed-lost-reasons-why-your-crm-is-wrong/markdown
- Elogic — Repeat Purchase Rate Benchmarks: https://elogic.co/blog/repeat-purchase-rate-benchmarks/
- Agendor — Indicadores de desempenho em vendas: https://www.agendor.com.br/blog/indicadores-de-desempenho-vendas
- Econodata — Métricas e KPIs em vendas B2B: https://www.econodata.com.br/blog/metricas-e-kpis-vendas
- Printavo — Use proofs to save money (política de revisões de arte): https://www.printavo.com/blog/use-proofs-save-money-in-your-screen-printing-business/
- Zigaflow — Quote conversion rate: https://zigaflow.com/resources/glossary/quote-conversion-rate
