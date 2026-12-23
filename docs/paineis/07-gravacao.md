# Painel Gravação

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - Perda de peças: 2% (RN-13), não 3%. Laser: 24 h (DD-159).
> - O Fast não tem tempo padrão por técnica, capacidade nem causa do erro, e a técnica está fundida num campo só. Tempo padrão por técnica é do Gifts (a construir). Leitura pronta hoje: API `erp-api` do Fast.
> - Rodadas e revisões de arte nascem no Promo Design, que hoje não registra versão, fila nem marcos de horário.


**A pergunta que o painel responde:** o que está na gravação vai sair certo, de primeira e a tempo do evento do cliente — e onde está travando?

> Como ler: "gravação" aqui cobre toda a personalização (laser, tampografia, serigrafia, UV digital, transfer, bordado, hot stamping), feita dentro de casa ou em gravadora externa, mais o manuseio e a embalagem. "Ordem" é o serviço de gravação de um item de um pedido.

---

## 1. Prazo — o que está na gravação vai sair a tempo do evento do cliente?

- **Ordens em risco de atraso:** quantas ordens têm data de término prevista (posição na fila + tempo de preparo + tempo de gravação + manuseio) posterior à data em que precisam sair para a expedição; em quantidade, valor e dias de estouro. É o principal número do painel: mostra o atraso antes de ele acontecer. Fonte: Fast (fila e tempos) + Champions (data prometida ao cliente).
- **Saída no prazo:** das ordens concluídas no período, percentual que saiu da gravação até a data combinada com a expedição, contado sobre a data ORIGINAL (reprogramação não "zera" o atraso). Fonte: Fast + Champions.
- **Fila por técnica e por máquina:** ordens e peças aguardando, convertidas em horas de trabalho (peças ÷ peças por hora da técnica + preparo), para cada técnica e cada máquina. Fonte: Fast.
- **Idade da fila:** dias desde que a ordem ficou pronta para gravar (material recebido e arte aprovada) até hoje, com a ordem mais antiga em destaque. Fonte: Fast + Estoki (data de liberação da triagem).
- **Tempo de ciclo da ordem:** dias entre a chegada da ordem à gravação e a saída para a expedição, separado em quatro pedaços — esperando liberação (arte/material), esperando na fila, gravando, manuseio/embalagem. Mostra que quase sempre o tempo é espera, não máquina. Fonte: Fast.
- **Carga contra capacidade dos próximos dias — vai caber?** Para cada dia dos próximos 10 dias úteis e cada técnica: horas de trabalho já comprometidas ÷ horas disponíveis (máquinas em condição de uso × turnos × operadores escalados). Acima de 100% = não cabe; decide-se hoje entre hora extra, gravadora externa ou renegociar com o cliente. Fonte: Fast + DP (escala, férias, atestados).
- **Pedidos urgentes encaixados:** quantas ordens furaram a fila no período e quantas ordens normais atrasaram por causa disso. Fonte: Fast.

## 2. Qualidade — sai certo de primeira?

- **Aprovação na primeira vez:** peças aprovadas na conferência sem nenhum retoque ÷ peças gravadas. É diferente de "aprovado no final": peça consertada conta como falha aqui, porque o conserto consumiu tempo e material. Fonte: Fast.
- **Retrabalho:** peças (e ordens) que precisaram ser regravadas ou retocadas ÷ total gravado, com as horas gastas refazendo. Fonte: Fast.
- **Perda de peças e custo de reposição:** peças inutilizadas na gravação ÷ peças gravadas, e o valor em reais para repor (produto + frete de urgência + nova gravação). Acompanhar também como percentual do faturamento. Fonte: Fast (peças) + Supply (compra de reposição) + Finance (valor).
- **Causa do erro — arte ou operação?** Cada retrabalho e cada perda classificado em: erro de arte/layout (arquivo, cor, medida, posição aprovada errada), erro de operação (ajuste, registro, posição, cura), defeito do produto que passou na triagem, defeito da gravadora externa, erro de informação do pedido. Mostra onde agir: no vendedor/arte, no operador, na triagem ou no fornecedor. Fonte: Fast (registro da causa) + Gifts (arte aprovada).
- **Erros pegos na primeira peça:** quantas falhas foram barradas na conferência da primeira peça (antes de rodar o lote) contra quantas só apareceram no fim ou no cliente. Quanto mais cedo pega, menos peça se perde. Fonte: Fast.
- **Reclamação do cliente por gravação:** pedidos entregues com reclamação ligada à personalização (cor, posição, falha, descascou, logo errado) ÷ pedidos entregues, com o custo de cada caso (refazer, desconto, frete). Fonte: Singu (registro da reclamação) + Champions (pedido) + Finance (custo).
- **Sobra de segurança usada:** quantas peças a mais foram compradas como margem de perda e quantas foram de fato consumidas, por técnica e por produto. Calibra a margem em vez de chutar. Fonte: Supply + Fast.

## 3. Eficiência — as máquinas rendem o que podem?

> A indústria resume isso num índice chamado OEE (eficiência global do equipamento) = disponibilidade × desempenho × qualidade. Aqui os três aparecem **separados, nunca multiplicados num percentual único**: o número composto esconde qual dos três está ruim, e numa operação sob encomenda, com muita troca de serviço, ele pune a máquina justamente por fazer o que o negócio pede.

- **Disponibilidade:** das horas em que a máquina estava programada para trabalhar, quantas ela esteve de fato em condição de gravar (programado − paradas não planejadas) ÷ programado. Fonte: Fast.
- **Desempenho:** peças por hora realmente produzidas ÷ peças por hora padrão daquela técnica naquele tipo de produto (o padrão é por serviço, não uma média da máquina). Fonte: Fast.
- **Qualidade:** o mesmo "aprovação na primeira vez" da família 2, visto por máquina. Fonte: Fast.
- **Tempo de preparo (troca de serviço):** minutos entre a última peça boa de um serviço e a primeira peça boa do seguinte, por técnica, comparado ao tempo padrão. Medido à parte, como tempo planejado — não como "máquina parada". Fonte: Fast.
- **Peças por hora por técnica:** peças boas ÷ horas de gravação (sem contar preparo nem espera de aprovação), por técnica e faixa de tamanho de lote. Fonte: Fast.
- **Paradas de máquina:** número de paradas, horas paradas e motivo (quebra, falta de insumo, falta de operador, aguardando arte, aguardando material), por máquina. Fonte: Fast.
- **Manutenção em dia:** manutenções preventivas feitas ÷ programadas, e dias desde a última quebra de cada máquina. Fonte: Fast.

## 4. Arte e aprovação — o que está parado esperando alguém?

- **Tempo de aprovação da arte pelo cliente:** horas entre o envio do layout e a aprovação formal, por cliente e por vendedor; em mediana e nos 10% piores casos. Esse tempo sai do prazo do cliente, mas é ele quem consome — precisa estar visível para o vendedor cobrar. Fonte: Gifts (envio e aprovação do layout) + Fuxico/Zapp (data da resposta).
- **Rodadas de ajuste por arte:** quantas versões do layout foram enviadas até aprovar. Muitas rodadas = pedido mal levantado na venda. Fonte: Gifts.
- **Ordens paradas aguardando arte:** quantidade, valor e dias parados de ordens com material já recebido e sem arte final aprovada. Fonte: Fast + Gifts.
- **Ordens paradas aguardando material:** quantidade, valor e dias parados de ordens com arte aprovada e produto ainda não liberado pela triagem (não chegou, chegou incompleto ou reprovado). Fonte: Fast + Estoki.
- **Arte devolvida pela produção:** artes aprovadas que a gravação devolveu por não serem executáveis (arquivo em baixa qualidade, cor impossível na técnica, área maior que a permitida) ÷ artes recebidas. Fonte: Fast + Gifts.
- **Amostra ou prova física:** quantas ordens tiveram prova física, tempo entre pedir e o cliente aprovar, e percentual aprovado na primeira prova. Fonte: Fast + Champions.

## 5. Gravação externa — quando terceirizo, quem entrega e quem falha?

- **Volume terceirizado:** percentual das peças e do valor de gravação feito fora, por técnica e por motivo (técnica que não temos, falta de capacidade, preço, prazo). Fonte: Fast + Supply.
- **Ordens fora de casa agora:** quantidade, valor, com qual gravadora, data combinada de retorno e dias de atraso. Fonte: Fast + Supply.
- **Entrega no prazo e completa, por gravadora:** ordens devolvidas na data combinada, com a quantidade certa ÷ ordens enviadas. Fonte: Fast (retorno) + Estoki (conferência na volta).
- **Qualidade por gravadora:** peças reprovadas na conferência de retorno ÷ peças recebidas, e quantas ordens voltaram para refazer. Fonte: Estoki + Fast.
- **Tempo total fora de casa:** dias entre a saída do produto e o retorno aprovado, incluindo o transporte de ida e volta — é o tempo que realmente sai do prazo do cliente. Fonte: Fast + Loggi/Lalamove.
- **Custo interno contra externo:** custo por peça na gravadora (preço + transporte de ida e volta + conferência + perdas) contra o custo por peça da mesma técnica feita em casa (insumo + mão de obra + preparo). Só vale comparar quando houver capacidade interna livre naquele dia; sem capacidade, a comparação é contra o custo do atraso. Fonte: Supply + Finance + Fast.
- **Perdas cobradas da gravadora:** valor das peças estragadas fora ÷ valor efetivamente ressarcido ou abatido. Fonte: Supply + Finance.

## 6. Custo e equipe — a gravação cabe no orçado, e cada um rende contra a própria meta?

- **Custo de gravação por peça, real contra orçado:** (insumos + horas de operador + preparo + perdas + gravadora externa) ÷ peças boas entregues, comparado ao valor de gravação que o vendedor pôs no orçamento; por técnica e por pedido. Fonte: Fast (real) + Gifts (orçado) + Finance.
- **Pedidos em que a gravação estourou o orçado:** quantidade e valor dos pedidos cujo custo real de gravação passou do orçado em mais de 10%, com o motivo (retrabalho, urgência, terceirização não prevista, lote pequeno). Fonte: Fast + Gifts.
- **Consumo de insumos:** gasto com tinta, clichê, tela, fita, linha, solvente por peça gravada, por técnica, contra o mês anterior. Fonte: Fast + Supply + Finance.
- **Custo do retrabalho e das perdas no mês:** soma em reais de horas refeitas + peças repostas + fretes de urgência causados por erro na gravação. Fonte: Fast + Supply + Finance.
- **Horas extras da gravação:** horas extras ÷ horas normais do setor, e em quais dias ocorreram (casar com "carga contra capacidade"). Fonte: DP.
- **Produção por operador contra a própria meta:** peças boas e ordens concluídas por operador, comparadas à meta dele, ao mês anterior dele e à média do setor — por técnica, porque técnicas diferentes não se comparam. Nunca em lista ordenada. Fonte: Fast + DP.
- **Qualidade por operador contra a própria meta:** aprovação na primeira vez das ordens de cada operador contra a meta e o mês anterior dele. Lido sempre junto com a produção: produzir muito e errar muito não é bom resultado. Fonte: Fast.

---

## Na tela de entrada

1. **Ordens em risco de atraso** (quantidade e valor) — é o único número que pede ação hoje; os outros explicam por quê.
2. **Vai caber? Carga contra capacidade dos próximos 5 dias úteis,** por técnica — antecipa a decisão de hora extra ou terceirização.
3. **Ordens paradas aguardando arte ou material** (quantidade e dias) — a maior parte do atraso nasce antes da máquina, e destravar depende de vendedor, cliente ou compras, não da gravação.
4. **Aprovação na primeira vez no mês** — a medida mais limpa de qualidade; retrabalho e perda derivam dela.
5. **Ordens em gravadora externa atrasadas** — risco que o dono não enxerga no chão da própria fábrica.
6. **Custo de retrabalho e perdas no mês, em reais** — traduz a qualidade em dinheiro.

"Saída no prazo" fica um clique abaixo: é resultado do que já passou; os seis acima mostram o que ainda dá para mudar.

## Alertas

| O que sobe | Limite inicial (ajustável) | Canal |
|---|---|---|
| Ordem com término previsto depois da data de saída para a expedição | qualquer ordem, estouro ≥ 1 dia | WhatsApp na hora |
| Máquina parada sem previsão, com ordens em risco na fila dela | parada > 2 horas | WhatsApp na hora |
| Perda de peças em uma ordem que obriga a recomprar produto | perda > 3% do lote ou qualquer perda que deixe a entrega incompleta | WhatsApp na hora |
| Gravadora externa não devolveu na data combinada | 1 dia de atraso | WhatsApp na hora |
| Carga acima da capacidade em alguma técnica | > 100% em qualquer dos próximos 5 dias úteis | resumo das 8h |
| Ordem parada aguardando arte do cliente | > 2 dias úteis | resumo das 8h (com o vendedor responsável) |
| Ordem parada aguardando material | > 2 dias úteis | resumo das 8h |
| Aprovação na primeira vez da semana abaixo do piso | < 95% no setor ou queda de 3 pontos em uma técnica | resumo das 8h |
| Reclamação de cliente por gravação | qualquer caso | resumo das 8h |
| Custo de gravação acima do orçado | > 10% no pedido | resumo das 8h |
| Manutenção preventiva vencida | > 7 dias de atraso | resumo das 8h |

## OKRs

**Objetivo 1 — Nenhum pedido perde o evento do cliente por causa da gravação.**
- Saída no prazo (contra a data original) de [SUA META]%.
- Ordens identificadas como "em risco" com pelo menos [SUA META] dias de antecedência: [SUA META]%.
- Tempo de ciclo da ordem reduzido para [SUA META] dias.

**Objetivo 2 — Gravar certo de primeira.**
- Aprovação na primeira vez de [SUA META]%.
- Perda de peças abaixo de [SUA META]% das peças gravadas.
- Custo mensal de retrabalho e perdas abaixo de R$ [SUA META].

**Objetivo 3 — Parar de esperar: destravar arte e material mais cedo.**
- Tempo de aprovação da arte pelo cliente (mediana) de [SUA META] horas.
- Dias de ordem parada aguardando arte ou material reduzidos em [SUA META]%.
- Artes devolvidas pela produção abaixo de [SUA META]%.

**Objetivo 4 — Terceirizar por decisão, não por aperto.**
- Entrega no prazo e completa das gravadoras externas de [SUA META]%.
- Terceirização por falta de capacidade (não por técnica) abaixo de [SUA META]% das peças.

## Recortes e níveis

- **Níveis:** empresa → setor de gravação (e manuseio) → técnica → máquina → operador.
- **Recortes:** técnica de gravação; máquina; interna × externa; gravadora; cliente; ramo de atividade do cliente; produto e material (o mesmo logo se comporta diferente em metal, plástico, tecido); vendedor (arte, urgências, orçado × real); pedido; tamanho do lote (pequeno, médio, grande); urgente × normal; causa do erro.
- **Descida típica:** número da entrada → técnica → máquina → lista de ordens → ordem, com botão que abre o sistema dono (Fast, Champions, Gifts, Supply).

## Armadilhas

1. **Um OEE único e a meta de 85%.** O "85% de classe mundial" nasceu na indústria automobilística japonesa dos anos 1970, para produção repetitiva em grande volume; a própria fonte de referência do índice diz que não é padrão universal e que o certo é melhorar o próprio número. Em operação com muita troca de serviço, o cálculo padrão conta a troca como máquina parada e usa uma velocidade média que não serve para serviços diferentes — chega a dar mais de 100% em serviço fácil. Por isso: três componentes separados, padrão de velocidade por serviço, e preparo medido à parte.
2. **Máquina ocupada não é pedido no prazo.** Cobrar ocupação alta leva a adiantar serviço fácil e deixar o difícil (e urgente) para trás, e enche o setor de serviço em andamento. A medida que manda é a ordem sair na data; a ocupação é diagnóstico. Estudos de tempo em centenas de oficinas de estamparia mostram menos de 30% do tempo efetivamente imprimindo — o resto é preparo, espera e troca; é aí que está o ganho.
3. **"Aprovado no final" esconde a fábrica oculta.** Se a peça consertada entra como boa, o número de qualidade fica bonito e o custo some. Medir sempre "aprovado de primeira".
4. **Peças por hora lida sozinha e no painel da máquina.** A velocidade que a máquina mostra não é a produção real; e cobrar só velocidade faz o erro subir. Ler sempre junto com aprovação na primeira vez, e nunca comparar técnicas ou tamanhos de lote diferentes.
5. **Culpar a gravação pelo atraso que nasceu antes.** Se o relógio da gravação começa quando o pedido fecha, o setor responde pelo atraso da arte e do material. O relógio do setor começa quando a ordem fica PRONTA para gravar; o tempo anterior é medido à parte, com dono próprio.
6. **Percentual de perda em lote pequeno engana.** Uma peça perdida em 24 é 4%; em 500, 0,2%. Ver sempre percentual junto com quantidade e valor, e avaliar tendência por técnica, não ordem a ordem. E reprogramar a data de uma ordem não pode apagar o atraso: o prazo se mede contra a data original.

## Referências de mercado

*(Referência externa — não é meta. Quase tudo vem de estamparia de camisetas e gráficas nos EUA; não encontrei número publicado específico para tampografia, laser, bordado ou para o mercado brasileiro de brindes.)*

- **Perda de peças na estamparia (serigrafia):** o setor aceita de 1% a 3%; 2% é citado como referência razoável e 3% já é considerado alto. Fonte: Printavo.
- **Margem de perda declarada por estamparias:** 2% por arte (3% em peça fornecida pelo cliente) em uma; 3% (5% em tecidos sintéticos) em outra. Fonte: políticas publicadas de duas estamparias, vistas no resumo da busca (Superior Ink, All County Apparel).
- **Tolerância de quantidade em brindes (EUA):** prática de entregar até 5% a mais e até 10% a menos é descrita como comum. Fonte: Print & Promo / PPAI, vistos no resumo da busca.
- **Indicadores mais usados por gráficas nos EUA (pesquisa da associação do setor):** tempo/perda de acerto de máquina, custo das perdas, disponibilidade de máquina sobre horas planejadas e entrega no prazo e completa. A mesma fonte recomenda três números para a empresa: entrega no prazo e completa, custo do trabalho perdido como % das vendas, reclamações de clientes. Fonte: Printing Industries of America (printing.org).
- **OEE:** 85% "classe mundial" = 90% disponibilidade × 95% desempenho × 99% qualidade; a maioria das fábricas fica perto de 60%, e há mais empresas abaixo de 45% do que acima de 85%. Fonte: oee.com (Vorne).
- **Faixas para operação sob encomenda (job shop):** entrega no prazo 85–95%; aprovação de primeira 85–95%; cumprimento da programação 75–90%; perda 3–8%; OEE 55–70%; horas extras 8–15%. Fonte: User Solutions — **tabela sem fonte primária declarada; usar só como ordem de grandeza.**
- **Tempo de preparo:** em operações com muita troca, o preparo consome 20% a 30% do dia. Fonte: Shoplogix. Programas de troca rápida documentados reduziram o tempo de troca em média 94% (ex.: de 90 para menos de 5 minutos). Fonte: Lean Production.
- **Ocupação real:** a maioria das estamparias opera com menos de 30% do tempo efetivamente imprimindo (estudos de tempo atribuídos a Mark Coudray). Fonte: Bella+Canvas.
- **Velocidade na serigrafia de camisetas:** médias de 400 peças/hora em máquina automática e 60 em manual; preparo estimado em 5 minutos por tela que, medido, deu perto de 8. Fonte: InkSoft, visto no resumo da busca (página original fora do ar).
- **Prazo para reclamar com o fornecedor de gravação:** janelas típicas de 7 a 14 dias após a entrega. Fonte: Zigaflow (fornecedor de software; afirmação própria).

## Fontes

Lidas na íntegra:
- https://blog.bellacanvas.com/the-metrics-and-kpis-every-print-shop-should-track/
- https://printavo.com/blog/how-to-deal-with-spoilage
- https://shoplogix.com/standard-oee-fails/
- https://printing.org/content/2020/04/28/we-dont-measure-anything-other-than-our-financial-performance-what-else-should-we-be
- https://www.oee.com/world-class-oee/
- https://www.parsec-corp.com/blog/metrics-for-monitoring-production-schedule-health
- https://www.education.sanmar.com/decorator-relations/a-job-well-done-avoid-these-5-errors-to-prevent-reprints/
- https://zigaflow.com/industry-resources/defects-reprints-supplier-claims-promotional-merchandise-distributors
- https://www.leanproduction.com/smed/
- https://usersolutions.com/blog/manufacturing-kpis-guide
- https://members.asicentral.com/news/strategy/october-2026/3-printing-horror-stories-and-how-to-avoid-them/

Consultadas pelo resumo da busca (página não aberta ou indisponível):
- https://www.inksoft.com/?p=25041 (redireciona; conteúdo original fora do ar)
- https://www.aptean.com/en/insights/blog/7-kpis-your-print-shop-should-be-monitoring
- https://www.printandpromomarketing.com/longform/over-it-revisiting-promo-industry-overruns-debate/ (erro 404 ao abrir)
- https://flipbook.ppai.org/2017-11-01/15/
- https://superior-ink.helpscoutdocs.com/article/56-returns-defects
- https://all-county-apparel.helpscoutdocs.com/article/30-spoilage-allowance
- https://www.ppai.org/media-hub/question-an-order-went-wrong-am-i-to-blame
- https://tractian.com/blog/oee e https://tractian.com/en/blog/world-class-oee
- https://netsuite.com/portal/resource/articles/erp/manufacturing-kpis-metrics.shtml
- https://nulogy.com/?p=17210
- https://www.deltek.com/en/manufacturing/qms/quality-metrics
- https://oxmaint.com/industries/steel-plant/common-oee-mistakes-in-manufacturing
- https://secotools.com/article/122447
- https://isixsigma.com/dictionary/hidden-factory-the
- https://www.fabrico.io/cs/blog/yield-vs-first-pass-yield/
- https://www.rocsoft.com/blogs/in-plant-insights/delays-are-not-always-from-your-equipment/
- https://c2.uw.edu/printing-copying/request-a-printing-copying-job/proofing-policy/
- https://dev.to/beefedai/designing-supplier-scorecards-and-kpis-for-continuous-improvement-2l2m
- https://ris.utwente.nl/ws/files/6505331/Zijm96capacity.pdf
- https://www.smartsheet.com/content/rough-cut-capacity-planning
- https://beancount.io/blog/2026/11/16/make-or-buy-decisions-incremental-analysis-relevant-costs-guide.md
- https://members.asicentral.com/news/how-to/march-2023/in-house-decoration-the-pros-cons/
- https://edisciplinas.usp.br/mod/resource/view.php?id=3280651 (tampografia, material didático)
