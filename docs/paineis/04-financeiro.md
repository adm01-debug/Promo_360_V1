# Painel Financeiro

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - Análise de crédito: 2 h úteis (RN-07), não 4 h. Inadimplência: 15 dias (RN-09), não 30.
> - Três empresas emissoras: todo número com visão consolidada e por empresa (Q54). Regime tributário não está escrito; a consulta ao contador não foi enviada.
> - Dado real hoje no painel da VPS (cerca de 5.256 parcelas contra cerca de 20 títulos no Finance); a migração só leva títulos em aberto (Q51).
> - Bloco "Controles" antifraude proposto (Q56).


**A pergunta que o painel responde:** tenho dinheiro para atravessar as próximas semanas, estou recebendo o que vendi, e a empresa está dando lucro depois de pagar tudo, inclusive o governo?

> Como ler este painel: todo número de dinheiro aparece em três estados, sempre separados e com cores diferentes.
> **Realizado** (já entrou ou saiu do banco) · **Lançado** (título, boleto, guia ou folha já registrados, com data: é fato, não previsão) · **Previsto** (estimativa do Fator X, sempre em faixa "de–até", nunca um número só).

---

## 1. Caixa — tenho dinheiro para atravessar as próximas semanas?

- **Caixa disponível:** soma dos saldos de todas as contas bancárias e aplicações com resgate imediato, conferidos com o extrato do dia; não entra limite de crédito nem dinheiro bloqueado em garantia. Fonte: Finance.
- **Caixa livre:** caixa disponível menos o que já tem dono nos próximos 30 dias (impostos apurados e ainda não pagos, folha, comissões a pagar e fornecedores de pedidos já fechados). É o número honesto: mostra quanto sobra de verdade. Fonte: Finance (títulos e impostos), DP (folha), Champions (comissão), Supply (compras comprometidas).
- **Dias de caixa:** caixa disponível dividido pela saída média diária dos últimos 90 dias; responde "se nada entrar a partir de hoje, por quantos dias pago as contas". Fonte: Finance.
- **Fluxo de caixa das próximas 13 semanas:** para cada semana, saldo inicial + recebimentos esperados − pagamentos esperados = saldo final; semanas 1 a 4 saem dos títulos lançados (ajustando a data pelo atraso habitual de cada cliente), semanas 5 a 13 saem da previsão em faixa. Toda semana a mais antiga sai e entra uma nova. Fonte: Finance (lançado), Fator X (previsto).
- **Semana mais apertada:** a semana, entre as 13, em que o saldo final previsto é o menor, com o valor e a distância até o caixa mínimo definido pelo dono. Fonte: Finance, Fator X.
- **Acerto da previsão:** diferença entre o que foi previsto e o que aconteceu na semana passada, em valor e percentual, por categoria (recebimentos, fornecedores, folha, impostos). Mostra em quais categorias a previsão merece confiança. Fonte: Fator X, Finance.
- **Endividamento:** saldo devedor de empréstimos, financiamentos, antecipações de boletos e uso de limite, com a parcela mensal e o custo de juros do mês em valor. Fonte: Finance.

## 2. A receber — o cliente está pagando o que comprou?

- **A receber total e vencido:** soma dos boletos em aberto, separando "a vencer" de "vencido", em valor e quantidade de títulos. Fonte: Finance.
- **Vencidos por idade:** o valor vencido dividido em faixas de atraso (1–15, 16–30, 31–60, 61–90, mais de 90 dias), com a lista de clientes de cada faixa. Quanto mais velha a faixa, menor a chance de receber. Fonte: Finance.
- **Inadimplência:** valor vencido há mais de 30 dias dividido pelo total faturado a prazo nos últimos 12 meses. Ao lado, as **perdas do ano:** o que foi dado como perdido, em valor. Fonte: Finance.
- **Atraso médio além do prazo:** média, em dias, entre a data de vencimento e a data em que o cliente realmente pagou (títulos pagos no período). É melhor que o "prazo médio de recebimento" porque não muda quando as vendas sobem ou descem. Fonte: Finance.
- **Prazo médio de recebimento:** dias, em média, entre emitir a nota e o dinheiro entrar (contas a receber ÷ faturamento do período × dias do período). Fica como referência, lido junto com o atraso médio. Fonte: Finance.
- **Cobrança do mês:** do que venceu no mês, quanto foi recebido, em percentual e valor; o que não entrou vira lista de cobrança. Fonte: Finance.
- **Concentração dos recebíveis:** quanto do "a receber" está nos 5 maiores clientes e a fatia do maior deles; um cliente grande atrasando pode sozinho derrubar a semana. Fonte: Finance, Singu (cliente e ramo).

## 3. Crédito — para quem estou vendendo a prazo, e com que risco?

- **Tempo da análise de crédito:** horas entre o pedido formalizado pelo cliente e a decisão de crédito. Cada hora aqui sai do prazo do evento do cliente. Fonte: Finance, Champions.
- **Fila de análise de crédito:** pedidos aguardando decisão, em quantidade, valor e horas paradas. Fonte: Finance.
- **Limite de crédito usado, por cliente:** boletos em aberto + pedidos em produção ainda não faturados, divididos pelo limite aprovado do cliente. Fonte: Finance, Champions.
- **Clientes acima do limite ou com boleto vencido e pedido novo em andamento:** lista com valor exposto; é onde o risco cresce sem ninguém decidir. Fonte: Finance, Champions.
- **Vendas liberadas por exceção:** pedidos aprovados fora da regra de crédito (limite estourado, cliente em atraso), em quantidade e valor, com quem autorizou. Fonte: Finance.
- **Perda por cliente novo x cliente antigo:** valor vencido há mais de 90 dias separado entre clientes no primeiro pedido e clientes recorrentes. Diz se a análise de crédito de entrada está funcionando. Fonte: Finance, Singu.

## 4. A pagar — o que vai sair, quando, e o que ainda não está lançado?

- **A pagar em 7 e em 30 dias:** soma dos títulos lançados com vencimento nos próximos 7 e 30 dias, por tipo (fornecedor, folha, imposto, frete, gravadora externa, comissão, despesas fixas). É fato. Fonte: Finance.
- **A pagar vencido:** o que a empresa deixou passar do vencimento, em valor e dias, com juros e multa estimados. Fonte: Finance.
- **Previsão de contas a pagar em 30, 60 e 90 dias:** o lançado (fato) + a estimativa do que ainda vai ser lançado (compras dos pedidos em carteira, despesas recorrentes, folha), em faixa "de–até". As duas parcelas aparecem separadas. Fonte: Finance (lançado), Supply e Champions (carteira), Fator X (estimativa).
- **Compras comprometidas ainda sem título:** valor das compras já emitidas ao fornecedor cujo boleto ainda não chegou ao financeiro. É a saída que mais pega de surpresa. Fonte: Supply, Finance.
- **Comissões a pagar:** comissão já devida (pedido faturado e, se essa for a regra, recebido) e comissão a formar (pedidos em andamento), por vendedor. Fonte: Champions, Finance.
- **Prazo médio de pagamento:** dias, em média, entre receber a nota do fornecedor e pagar (contas a pagar ÷ compras do período × dias do período). Fonte: Finance.
- **Dias de dinheiro empatado por pedido:** para cada pedido, dias entre o pagamento ao fornecedor e o recebimento do cliente. Como a empresa só compra depois de vender, este é o ciclo financeiro real: não há estoque parado, há pedido em produção financiado pelo caixa. Média do mês e os 10 piores pedidos. Fonte: Finance, Supply, Champions.

## 5. Resultado — a empresa está dando lucro?

- **Faturamento:** soma das notas fiscais emitidas no período, já descontadas notas canceladas e devoluções; por dia, mês e acumulado do ano. Fonte: Finance.
- **Resultado do mês em uma coluna (DRE gerencial):** faturamento − impostos sobre a venda = receita líquida; − custo do produto, gravação, frete e comissão = **margem de contribuição**; − despesas fixas (folha, aluguel, sistemas, administrativo) = **resultado operacional (EBITDA)**; − juros, depreciação e impostos sobre o lucro = **lucro líquido**. Cada linha em valor e em percentual do faturamento, contra o mês anterior e o orçamento. Fonte: Finance.
- **Margem do mês:** margem de contribuição dividida pela receita líquida. Fonte: Finance (o detalhe por pedido, cliente e produto fica no painel Rentabilidade).
- **Ponto de equilíbrio:** despesas fixas do mês divididas pela margem de contribuição em percentual; é o faturamento que paga todas as contas. O painel mostra o valor e **em que dia do mês ele foi atingido** (ou quanto falta). Fonte: Finance.
- **Despesas e custos por categoria:** tudo o que saiu no mês agrupado em poucas categorias (produto, gravação, frete, pessoal, comissão, impostos, ocupação, sistemas, financeiras, outras), em valor, percentual do faturamento e variação contra o mês anterior. Clique abre os lançamentos. Fonte: Finance.
- **Despesas por centro de custo contra o orçamento:** gasto de cada área contra o orçado, com o desvio em valor; só aparecem em destaque as áreas fora do orçamento. Fonte: Finance.
- **Despesas fixas sobre o faturamento:** despesas fixas ÷ faturamento, mês a mês. Subindo sem o faturamento subir junto é o sinal mais cedo de aperto. Fonte: Finance.

## 6. Impostos — quanto o governo leva e o que vence?

> O painel não assume o regime da empresa (Simples Nacional, Lucro Presumido ou Lucro Real). Ele lê do Finance quais tributos são apurados e mostra só esses. A contabilidade confirma regras e alíquotas.

- **Impostos pagos:** soma das guias pagas no mês e no ano, por tributo (ICMS, ICMS por substituição tributária, diferencial de alíquota entre estados, PIS/Cofins ou CBS, IRPJ/CSLL ou guia única do Simples, encargos da folha). Fonte: Finance.
- **Carga tributária sobre o faturamento:** total de impostos do mês (pagos + apurados a pagar) dividido pelo faturamento do mesmo mês. Aberta em duas partes: impostos sobre a venda e impostos sobre o lucro e a folha. Fonte: Finance.
- **Impostos a pagar já apurados:** guias emitidas ou valores fechados pela contabilidade, com data de vencimento. É fato. Fonte: Finance.
- **Previsão de impostos em 30, 60 e 90 dias:** estimativa calculada sobre o faturamento realizado e a carteira de pedidos, usando a carga efetiva dos últimos meses, em faixa "de–até". Aparece separada do que já está apurado. Fonte: Fator X, Finance.
- **Calendário de vencimentos:** linha do tempo dos próximos 45 dias com cada guia, valor e status (a pagar, paga, vencida). As datas vêm do cadastro do Finance, porque variam por tributo, estado e município. Fonte: Finance.
- **Imposto de venda para outros estados:** valor de diferencial de alíquota e de substituição tributária gerado pelas vendas interestaduais, por estado de destino. Costuma ser recolhido em guia separada e fora do preço calculado pelo vendedor. Fonte: Finance.
- **Multas e juros de impostos:** o que foi pago a mais por atraso ou erro, no mês e no ano. O objetivo é zero. Fonte: Finance.

## 7. Controle — posso confiar nesses números?

- **Conciliação bancária pendente:** lançamentos do extrato ainda sem correspondência no sistema (e o contrário), em quantidade, valor e dias do mais antigo. Enquanto houver pendência, o "caixa disponível" é aproximado. Fonte: Finance.
- **Data da última conciliação, por conta.** Fonte: Finance.
- **Pedidos entregues sem nota emitida:** quantidade, valor e dias desde a entrega. Dinheiro que nem começou a contar prazo. Fonte: Loggi/Lalamove (entrega), Finance (nota).
- **Notas emitidas sem boleto e boletos sem nota:** quantidade e valor. Fonte: Finance.
- **Lançamentos sem categoria ou sem centro de custo:** quantidade e valor; acima de um limite, o resumo de despesas deixa de ser confiável. Fonte: Finance.
- **Dia do fechamento do mês:** em que dia útil o mês anterior ficou fechado (tudo lançado e conciliado). Fonte: Finance.

---

## Na tela de entrada

Seis números, da esquerda para a direita, na ordem em que o dono pergunta:

1. **Caixa disponível e dias de caixa** — "tenho dinheiro hoje?"
2. **Semana mais apertada das próximas 13** (saldo previsto e distância do mínimo) — "e daqui a pouco?"
3. **A receber: total e vencido** (com o percentual de inadimplência) — "estão me pagando?"
4. **A pagar em 7 e em 30 dias** (com impostos destacados) — "o que sai agora?"
5. **Faturamento do mês e margem do mês**, com o marcador do ponto de equilíbrio — "estou ganhando dinheiro?"
6. **Impostos: pagos no mês + a pagar nos próximos 30 dias** (apurado e previsto separados) — "quanto é do governo?"

Por que esses: os quatro primeiros são sobrevivência (caixa quebra empresa lucrativa), o quinto é resultado, o sexto é a conta que mais costuma surpreender. O restante (aging, crédito, DRE completa, despesas por centro de custo, calendário de impostos, conciliação) abre por clique.

---

## Alertas

**Crítico — WhatsApp na hora**

| O que dispara | Limite inicial (ajustável) |
|---|---|
| Alguma das próximas 4 semanas com saldo previsto abaixo do caixa mínimo | caixa mínimo = [SUA META]; sugestão inicial: valor de 1 folha + impostos do mês |
| Dias de caixa abaixo do piso | menos de 15 dias |
| Imposto ou folha vencendo sem saldo previsto para pagar | vencimento em até 3 dias úteis |
| Guia de imposto vencida e não paga | 1 dia de atraso |
| Cliente entre os 5 maiores saldos com boleto vencido | mais de 7 dias de atraso |
| Pedido novo liberado para cliente com boleto vencido ou acima do limite, sem autorização registrada | qualquer ocorrência |
| Pedido parado na análise de crédito com data de evento próxima | mais de 4 horas úteis parado |

**Resumo diário das 8h**

| O que entra | Limite inicial (ajustável) |
|---|---|
| Boletos que venceram ontem e não foram pagos | todos, somados em uma linha, com os 3 maiores |
| Títulos a pagar hoje e amanhã | todos, somados |
| Inadimplência acima do limite | mais de 3% do faturado a prazo em 12 meses |
| Concentração: um cliente com fatia alta do "a receber" | mais de 20% |
| Conciliação bancária atrasada | pendência com mais de 3 dias úteis |
| Pedido entregue sem nota | mais de 2 dias úteis |
| Centro de custo estourando o orçamento | mais de 10% acima no acumulado do mês |
| Previsão de caixa errando muito | erro acima de 15% em recebimentos por 2 semanas seguidas |
| Multa ou juros de imposto pagos | qualquer valor |
| Compras emitidas sem título lançado | mais de 5 dias |

Regra de agrupamento: vários boletos do mesmo cliente viram um item só; o item some quando a condição deixa de existir no Finance, não quando alguém "marca como visto".

---

## OKRs

**Objetivo 1 — Nunca ser surpreendido pelo caixa.**
- Manter os dias de caixa acima de [SUA META] dias em todas as semanas do trimestre.
- Fechar toda semana com erro da previsão de recebimentos abaixo de [SUA META]%.
- Zerar as semanas em que o saldo real ficou abaixo do caixa mínimo ([SUA META] ocorrências).

**Objetivo 2 — Receber mais rápido o que já foi vendido.**
- Reduzir o atraso médio além do prazo para [SUA META] dias.
- Reduzir o valor vencido há mais de 30 dias para [SUA META]% do faturado a prazo.
- Reduzir o tempo entre a entrega e a emissão da nota para [SUA META] dia(s).

**Objetivo 3 — Decidir crédito sem atrasar o pedido.**
- Reduzir o tempo da análise de crédito para [SUA META] horas úteis.
- Reduzir as vendas liberadas por exceção para [SUA META] por mês.

**Objetivo 4 — Fechar o mês cedo e pagar ao governo só o devido.**
- Fechar o mês até o [SUA META]º dia útil, com conciliação em dia.
- Zerar multas e juros de impostos no trimestre.
- Ter a simulação de caixa de 2027 com a nova regra de impostos pronta e revisada pela contabilidade até [SUA META].

---

## Recortes e níveis

- **Empresa → departamento (centro de custo) → colaborador:** despesas, comissão, exceções de crédito autorizadas, tempo de análise de crédito, pendências de conciliação por responsável. Sempre cada pessoa contra a própria meta, o próprio mês anterior e a média do setor; sem placar.
- **Cliente e ramo de atividade do cliente:** a receber, vencido, atraso médio, limite usado, concentração, perdas. Ramo importa: cooperativas, bancos e agro têm ritos de pagamento diferentes.
- **Pedido:** dias de dinheiro empatado, imposto de venda interestadual, comissão.
- **Fornecedor:** a pagar, prazo médio de pagamento, compras sem título.
- **Tributo e estado de destino:** impostos pagos, a pagar e previstos.
- **Conta bancária:** saldo, conciliação.
- **Tempo:** dia, semana (13 semanas), mês, acumulado do ano, mesmo mês do ano anterior.
- **Estado do número:** realizado · lançado · previsto (filtro presente em todas as telas de dinheiro).

Cada item tem o botão "abrir no Finance" (ou no sistema dono). O painel só lê.

---

## Armadilhas

1. **Faturamento não é dinheiro em conta — e isso piora em 2027.** Nota emitida conta como faturamento no dia, mas o boleto entra semanas depois. A partir de 2027 a CBS substitui PIS e Cofins, e a regra de pagamento dividido (o imposto é separado no momento em que o cliente paga) começa de forma gradual: parte do valor recebido deixa de passar pelo caixa. Quem usa o dinheiro do imposto para girar até o vencimento perde esse fôlego. Por isso o painel mostra **caixa livre**, já descontado o imposto apurado.
2. **Prazo médio de recebimento engana sozinho.** Ele é saldo dividido por vendas: cai quando as vendas sobem e sobe quando as vendas caem, mesmo que os clientes paguem igual. Pode cair enquanto o vencido cresce. Por isso o indicador principal é o **atraso médio além do prazo** e a tabela de vencidos por idade; e não se troca a fórmula no meio do caminho.
3. **Ciclo financeiro de livro não serve para quem compra sob encomenda.** A fórmula clássica soma dias de estoque, e os números de mercado são de empresas que estocam. Aqui o estoque é quase zero e o que consome caixa é o pedido em produção. Medir por pedido (data em que paguei o fornecedor → data em que o cliente me pagou) é o que mostra o problema real.
4. **Previsão em número único vira promessa.** Previsão que acerta no total pode esconder dois erros grandes que se anulam (recebimento a mais, imposto a menos). Sempre em faixa, sempre separada do lançado, e com o acerto medido por categoria toda semana.
5. **Saldo de banco sem conciliação é palpite.** Depósito não identificado, boleto pago em duplicidade e tarifa não lançada distorcem caixa, inadimplência e despesas ao mesmo tempo. O selo "conciliado até dd/mm" fica ao lado do caixa.
6. **Margem do mês misturando regimes de tempo.** Nota de um mês com custo do produto lançado no outro produz margem alta num mês e baixa no seguinte. A margem tem de casar receita e custo do mesmo pedido.
7. **Inadimplência "média" esconde concentração.** 2% de inadimplência espalhada em 40 clientes pequenos é rotina; os mesmos 2% em um cliente só é um risco. Sempre ler o percentual ao lado dos 5 maiores saldos.
8. **Carga tributária comparada com a "do vizinho".** O percentual depende do regime, do estado de destino e do mix de produtos. Serve para comparar a empresa com ela mesma mês a mês e para alimentar a previsão, não como nota.

---

## Referências de mercado

Tudo abaixo é **referência externa**, não meta. As metas ficam como [SUA META] até existir histórico próprio.

- **Reserva de caixa de pequenas empresas (EUA):** a empresa típica tinha **17,6 dias de caixa** em 2025, numa base de 2,1 milhões de pequenas empresas correntistas. Fonte: JPMorganChase, citado pelo Coleman Report (22/06/2026). Não há abertura por atacado/distribuição na fonte lida.
- **Ciclo financeiro em atacado e indústria:** "60 a 100 dias é normal", com a maior parte em estoque. Fonte: Smartbooks. Medianas por setor (empresas grandes e médias de capital aberto): varejo geral +28 dias, bens de consumo eletrônicos +58, indústria +88, vestuário +110. Fonte: Basis Report (atualizado em 22/12/2026). **Ressalva:** empresas que estocam; para venda sob encomenda o número esperado é bem menor.
- **Atraso além do prazo:** ficar a 3–5 dias do melhor prazo possível (com venda a 30 dias) é descrito como "muito bom". Fonte: 9ci.
- **Margem de distribuidores de brindes (EUA):** margem média de **34,8%** (subindo de 33,4%), relatório Estado do Setor 2022 da ASI; a fonte não diz textualmente se é bruta, mas outra publicação da ASI fala em margem bruta média de 35% em 2017. Mercado americano; não vale como alvo para o Brasil.
- **Inadimplência de empresas no Brasil:** mais de **9 milhões de CNPJs negativados** e **R$ 229,9 bilhões** em dívidas em maio/2026 (recorde); comércio = 32,3% das empresas negativadas; dívida média de R$ 25.494 por CNPJ. Fonte: Serasa Experian, via Brasil 61 (07/07/2026). É contexto para apertar a análise de crédito, não taxa de comparação direta.
- **Concentração de clientes:** costuma ser sinalizada quando um cliente passa de **10% do faturamento** e vira problema sério a partir de **20%**; não existe limite universal. Fontes: 37th & Moss; Evidence Communications.
- **Tributos federais no Lucro Presumido, comércio (exemplo de cálculo):** PIS 0,65% + Cofins 3% + IRPJ (15% sobre 8% do faturamento) + CSLL (9% sobre 12%) = **5,93% do faturamento**, sem contar ICMS e adicionais. Fonte: Contabilidade Vittoria Vanin. Serve só para explicar a conta; a alíquota real vem da contabilidade.
- **Simples Nacional:** limite de receita anual de empresa de pequeno porte de **R$ 4,8 milhões** (LC 123/2006, art. 3º, II — lido no texto da lei). ICMS por substituição tributária e diferencial de alíquota em compras interestaduais ficam **fora da guia única** (art. 13, §1º, XIII) e o teto para ICMS/ISS dentro do Simples seria de R$ 3,6 milhões — **estes dois últimos pontos não foram lidos no texto literal; confirmar com a contabilidade.**
- **Reforma tributária — calendário:** 2026 fase de testes (CBS 0,9% e IBS 0,1%, sem recolhimento para quem cumpre as obrigações); **2027–2028 a CBS passa a ser cobrada e substitui PIS e Cofins**; 2029–2032 ICMS e ISS diminuem gradualmente; 2033 o IBS substitui ICMS e ISS. Pagamento dividido previsto para começar no 2º semestre de 2027, opcional e entre empresas. Alíquota de referência da CBS para 2027 calculada pelo TCU em 11,3% (outubro/2026), ainda dependente de fixação pelo Senado. Fonte: InfoMoney (09/11/2026). Outra fonte (e-Auditoria) diz que a data de início do pagamento dividido não está fixada — **tratar como incerto**.

---

## Fontes

Páginas lidas na íntegra:
- https://www.atlar.com/blog/how-to-build-a-13-week-cash-flow-forecast
- https://www.basisreport.com/resources/cash-conversion-cycle-by-industry-sector-benchmarks
- https://consulteiconsultoria.com.br/blog/prazos-medios-tenha-muito-cuidado-com-esses-indicadores/
- https://contabilidadevittoriavanin.com.br/lucro-presumido/
- https://brasil61.com/n/inadimplencia-das-empresas-segue-em-nivel-recorde-e-dividas-alcancam-r-229-9-bilhoes-bras2616661
- https://colemanreport.com/main-street-monday-small-business-cash-reserves-average-18-days-says-jpmorganchase/
- https://asicentral.com/press-releases/asi-s-2022-state-of-the-industry-report-delivers-a-strategic-game-plan-for-success/
- https://certifiedmarketing.com/understanding-gross-and-net-profit-margins-for-promotional-products-distributors/
- https://www.infomoney.com.br/guias/reforma-tributaria-guia-completo-sobre-ibs-cbs-e-o-que-muda/
- https://www.e-auditoria.com.br/blog/split-payment-reforma-tributaria-o-que-e-como-funciona/
- https://www.contabeis.com.br/artigos/81076/como-preparar-o-caixa-da-empresa-para-a-nova-fase-da-reforma-tributaria/
- https://registercontabil.com.br/equilibrio-financeiro/
- https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm (lida em parte: art. 3º no texto literal; art. 13 só em resumo)

Consultadas pelo trecho retornado na busca (não lidas na íntegra):
- https://www.transformance.ai/blog-posts/dso-vs-add-cei-best-possible-dso
- https://www.corcentric.com/blog/rising-dso-these-accounts-receivable-metrics-reveal-the-real-cause/
- https://www.9ci.com/articles/cei-Collection-Effectiveness-Index-ADD-Best-Possible-DSO-Average-Days-Delinquent
- https://smartbooks.ai/en/articles/cash-conversion-cycle-formula
- https://wayflyer.com/blog/ecommerce-cash-conversion-cycle-working-capital-management
- https://www.growthforce.com/blog/13-week-cash-flow-forecast/
- https://members.asicentral.com/news/magazines/counselor/soi-2018/soi-2018-the-margin-myth-in-the-promo-industry/
- https://www.37thandmoss.com/post/customer-concentration-risk-how-to-diversify-revenue-sources-prior-to-a-business-sale
- https://www.evidencecommunications.com/feeds/blog/preparing-company-sale-concentrated-revenue

Tentadas sem sucesso (nada foi usado delas): sigaofisco.com.br (site fora do ar), calendário de obrigações em PDF da Syspel (ilegível), agenda da RS Contábil (sem as datas mensais). **Por isso este painel não traz dias fixos de vencimento de impostos: eles vêm do cadastro do Finance e da contabilidade.**
