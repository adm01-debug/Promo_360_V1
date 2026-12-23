# Painel Logística (expedição, transportadoras, corrida urbana e entrega)

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - Expedição: 24 h (DD-159). Definições de atrasado, em risco e parado no transporte já escritas no manual (anexo TAREFAS-KANBAN-CALENDARIO).
> - A data-limite de despacho não existe no Loggi nem no Estoki; a data do evento do cliente não existe em sistema nenhum (Q58).
> - Rateio do frete: DD-112. Frete interno = Lalamove em São Paulo. O "92% no prazo" da tela do Loggi é número fixo, não serve de fonte.


**Pergunta que o painel responde:** o que saiu vai chegar antes do evento do cliente — e quanto isso está custando?

> Ponto de partida do desenho: o prazo do cliente é quase sempre a data de um evento. Então a régua não é "a transportadora cumpriu o prazo dela", e sim **o cliente teve o material em mãos antes do evento**. O painel mede três prazos separados — o prometido ao cliente, o do evento e o da transportadora — porque cada um aponta um culpado e uma ação diferente.

---

## Família 1 — Prazo: o cliente recebeu quando precisava?

- **Entregue no prazo e completo, contra a data prometida ao cliente:** pedidos entregues até a data prometida no fechamento **e** com a quantidade toda, dividido pelo total de pedidos entregues. A data de referência é a **primeira** data prometida; se foi renegociada, o pedido aparece como "renegociado", não como "no prazo". Fonte: Champions (data prometida e quantidade) e Loggi/Lalamove (data real de entrega).
- **Entregue antes do evento:** pedidos entregues até a data do evento do cliente (com a folga definida pelo dono), dividido pelos pedidos que têm evento informado. É o número que decide se o cliente volta. Fonte: Champions (data do evento) e Loggi/Lalamove.
- **Dias de folga na entrega:** dias entre a entrega real e a data do evento, por pedido; mostra quantos chegaram com 0 ou 1 dia de folga (chegou, mas por pouco). Fonte: Champions e Loggi/Lalamove.
- **Expedido no prazo:** pedidos que saíram da empresa até a data de saída necessária para cumprir a promessa, dividido pelo total expedido. Separa atraso interno de atraso da transportadora. Fonte: Loggi (saída) e Champions (prazo).
- **Tempo de expedição:** horas entre "gravação e embalagem prontas" e "volume entregue à transportadora ou ao motoboy". Fonte: Fast (pronto) e Loggi/Lalamove (coleta).
- **Tempo de coleta:** horas entre o pedido de coleta e a coleta feita; e percentual de coletas feitas no dia marcado. Fonte: Loggi.
- **Tempo total do pedido:** dias do pedido fechado até a entrega, aberto por etapa (crédito, compra, chegada, triagem, gravação, embalagem, expedição, transporte), para ver onde o prazo foi gasto. Fonte: Champions, Finance, Supply, Estoki, Fast, Loggi.

## Família 2 — Risco: o que vai dar problema antes de dar?

- **Entregas em risco:** pedidos em transporte cuja previsão da transportadora cai depois da data prometida ao cliente; e, em destaque, os que caem depois da data do evento. Fonte: Loggi (previsão) e Champions.
- **Parado sem movimentação:** volumes sem atualização de rastreio há mais tempo que o limite, com a filial ou cidade onde pararam. Fonte: Loggi.
- **Aguardando coleta:** volumes prontos que ainda não saíram, com horas paradas e a hora-limite para sair hoje. Fonte: Fast e Loggi.
- **Tentativa de entrega sem sucesso:** entregas com tentativa frustrada, pelo motivo (destinatário ausente, endereço errado, recusa, local fechado), separando o que é erro de cadastro nosso do que é falha da transportadora. Fonte: Loggi; endereço: Singu.
- **Entrega na primeira tentativa:** entregas concluídas na primeira tentativa dividido pelo total de entregas. Fonte: Loggi.
- **Reentregas em andamento:** quantidade de pedidos em segunda ou terceira tentativa e os dias de folga que restam até o evento. Fonte: Loggi e Champions.
- **Pedidos que só chegam com frete urgente:** pedidos ainda dentro da empresa em que o transporte normal já não alcança a data prometida — a decisão de pagar aéreo/expresso precisa ser tomada hoje. Fonte: Champions, Fast e Loggi (prazo de transporte por destino).

## Família 3 — Transportadora: quem entrega e quem falha?

- **Entrega no prazo por transportadora:** entregas feitas dentro do prazo que **a própria transportadora** informou na contratação, dividido pelo total de entregas dela; aberto por estado e região de destino, sempre com a quantidade de entregas ao lado. Fonte: Loggi; cadastro: Singu.
- **Variação do prazo de transporte:** dias reais de transporte menos dias prometidos pela transportadora, por rota; mostra a que é constante e a que é imprevisível. Fonte: Loggi.
- **Coleta no dia marcado, por transportadora:** coletas feitas na data combinada dividido pelas coletas pedidas; e pedidos de coleta recusados ou não atendidos. Fonte: Loggi.
- **Avaria:** entregas com avaria registrada dividido pelo total de entregas, separando avaria de transporte de avaria por embalagem nossa. Fonte: Loggi (ocorrência e ressalva no comprovante) e Fast (embalagem).
- **Extravio:** entregas com extravio total ou parcial dividido pelo total de entregas. Fonte: Loggi.
- **Sinistro e indenização:** valor reclamado, valor recebido e dias entre a reclamação aberta e o pagamento, por transportadora; e quanto do valor reclamado ainda está em aberto. Fonte: Loggi (ocorrência) e Finance (recebimento).
- **Resposta a ocorrência:** tempo entre a ocorrência registrada e o primeiro retorno da transportadora; e percentual de problemas em que **ela avisou antes** de nós ou o cliente descobrirmos. Fonte: Loggi; conversas: Zapp, Hello e Fuxico.

## Família 4 — Custo: o frete está comendo a margem?

- **Frete sobre a receita:** total gasto com frete de entrega no mês dividido pela receita faturada dos pedidos entregues. Fonte: Finance (frete pago e receita) e Loggi/Lalamove.
- **Custo por pedido e por quilo:** frete total dividido pelo número de pedidos expedidos e pelo peso cobrado, por transportadora e por região — só comparar cargas parecidas. Fonte: Loggi e Finance.
- **Frete cotado × frete cobrado:** diferença entre o valor cotado na contratação e o valor da fatura da transportadora, em reais e em percentual, por motivo (peso ou cubagem diferente, taxa adicional, reentrega, devolução, cobrança duplicada). Fonte: Loggi (cotação) e Finance (fatura).
- **Frete absorvido × frete repassado:** do frete pago, quanto foi cobrado do cliente no pedido e quanto ficou com a empresa; e a diferença entre o frete estimado no orçamento e o frete real. Fonte: Gifts (frete do orçamento), Champions (pedido) e Finance.
- **Frete urgente:** quantidade de envios aéreos/expressos, o custo a mais em relação ao frete normal e **quem causou** a urgência (venda com prazo curto, atraso de compra, de gravação ou de expedição). Fonte: Loggi, Finance e Champions.
- **Custo de reentrega e devolução:** valor pago em reentregas, devoluções e armazenagem na transportadora, por motivo. Fonte: Finance e Loggi.
- **Recuperado na conferência de fretes:** valor de cobranças indevidas contestadas e valor efetivamente devolvido ou abatido. Fonte: Finance.

## Família 5 — Comprovação: dá para provar que entregou, e o cliente confirma?

- **Comprovante de entrega recebido:** entregas com comprovante assinado (nome, documento, data e hora) disponível dividido pelo total de entregas; e dias entre a entrega e a chegada do comprovante. Fonte: Loggi/Lalamove.
- **Entregas sem comprovante:** lista de entregas marcadas como concluídas há mais tempo que o limite e ainda sem comprovante — sem ele não se discute avaria nem se cobra o cliente com segurança. Fonte: Loggi e Finance.
- **Comprovante com ressalva:** entregas em que o recebedor anotou avaria, falta ou volume violado; cada uma abre tratativa. Fonte: Loggi.
- **Confirmação de recebimento pelo cliente:** das entregas concluídas, quantas tiveram resposta do cliente à mensagem "chegou tudo certo?", e quantas respostas apontaram problema (faltou, veio danificado, endereço/pessoa errada). Fonte: Zapp; registro: Singu.
- **Entrega marcada como feita e contestada:** casos em que a transportadora deu baixa e o cliente diz que não recebeu. Fonte: Loggi e Singu.
- **Aviso de envio ao cliente:** percentual de pedidos expedidos em que o cliente recebeu o código de rastreio e a previsão em até 1 hora após a saída. Mede velocidade do aviso. Fonte: Zapp e Loggi.

## Família 6 — Corrida urbana: o motoboy resolve rápido e a preço justo?

- **Tempo da corrida:** minutos entre a solicitação e a entrega, separado em espera pelo entregador e deslocamento. Fonte: Lalamove.
- **Custo por corrida e por quilômetro:** valor pago dividido pelo número de corridas e pela distância. Fonte: Lalamove e Finance.
- **Corridas por motivo:** quantidade e custo por finalidade — entrega a cliente, ida e volta de gravadora externa, busca em fornecedor, amostra, **correção de erro** (levar o que faltou, trocar o que foi errado). Fonte: Lalamove; pedido: Champions.
- **Corridas de correção:** quantidade e custo das corridas que só existiram por falha (item esquecido, endereço errado, retrabalho de gravação). Fonte: Lalamove e Fast.
- **Corridas canceladas ou sem entregador:** solicitações que não foram atendidas ou foram canceladas, e o atraso gerado. Fonte: Lalamove.
- **Corridas em horário de tarifa alta:** percentual de corridas pedidas em horário de pico ou em cima da hora, com o custo a mais. Fonte: Lalamove.

---

## Na tela de entrada

Seis números, com cor e clique para a lista:

1. **Entregas em risco** — pedidos cuja previsão passa da data prometida, com destaque para os que passam do evento. É o único número em que agir hoje ainda salva o cliente.
2. **Aguardando coleta** — volumes prontos e parados, com o mais antigo em horas. Atraso que ainda é nosso e ainda tem conserto.
3. **Em transporte** — total, com quantos estão parados sem movimentação. Troca o "em transporte" simples da proposta inicial: o total sozinho não pede ação; o parado pede.
4. **Entregue antes do evento (mês)** — percentual. É a versão do "entregue no prazo" que importa neste negócio; ao clicar abre "no prazo e completo contra a data prometida" e "no prazo da transportadora".
5. **Frete do mês** — valor e percentual da receita, com a fatia de frete urgente em destaque.
6. **Entregas sem comprovante** — quantidade acima do limite de dias. Protege a cobrança e a discussão de avaria.

## Alertas

**Crítico — WhatsApp na hora**
- Pedido com **previsão de entrega depois da data do evento** do cliente.
- Volume **sem movimentação há mais de 24 horas úteis** em pedido com evento em até 5 dias.
- **Tentativa de entrega sem sucesso** em pedido com evento em até 3 dias.
- **Extravio ou avaria** registrados em qualquer pedido (abre também a contagem do prazo de reclamação).
- Volume pronto **não coletado até o horário-limite** do dia quando a data prometida depende dessa saída.
- Corrida urbana de entrega a cliente **sem entregador após 20 minutos** ou cancelada.

**Resumo diário das 8h**
- Entregas em risco contra a data prometida (mesmo sem risco para o evento).
- Volumes parados sem movimentação **há mais de 48 horas**.
- Entregas concluídas **há mais de 5 dias sem comprovante**.
- Fatura de frete com diferença **acima de 5% ou R$ 30** sobre o cotado (o que for maior).
- Sinistros abertos **há mais de 30 dias** sem pagamento; ocorrência **sem retorno da transportadora há mais de 1 dia útil**.
- Transportadora com entrega no prazo **abaixo de 90% no mês** e pelo menos 15 entregas.
- Frete urgente do mês **acima de 10% do frete total**; corridas de correção **acima de 10% das corridas** da semana.
- Pedidos entregues com **0 ou 1 dia de folga** antes do evento (quase-perdas de ontem).

Todos os limites são valores iniciais, ajustáveis pelo dono.

## OKRs

**Objetivo 1 — Nenhum cliente fica sem o brinde no evento.**
- Atingir [SUA META]% de pedidos entregues antes do evento.
- Atingir [SUA META]% de pedidos entregues no prazo e completos contra a primeira data prometida.
- Reduzir para [SUA META] por mês os pedidos entregues com 0 ou 1 dia de folga.

**Objetivo 2 — O que ficou pronto sai no mesmo dia.**
- Reduzir o tempo de expedição (pronto → entregue à transportadora) para [SUA META] horas.
- Atingir [SUA META]% de coletas feitas no dia marcado.

**Objetivo 3 — Frete sob controle.**
- Manter o frete em [SUA META]% da receita.
- Reduzir o frete urgente para [SUA META]% do frete total.
- Conferir 100% das faturas de frete contra a cotação e recuperar R$ [SUA META] em cobranças indevidas no trimestre.

**Objetivo 4 — Transportadoras que cumprem e respondem.**
- Concentrar [SUA META]% dos envios em transportadoras com entrega no prazo acima de [SUA META]% na rota.
- Reduzir avaria e extravio para [SUA META]% das entregas.
- Ter comprovante de entrega em até [SUA META] dias em [SUA META]% das entregas.

## Recortes e níveis

- **Níveis:** empresa → setor (expedição) → colaborador (quem expediu, quem tratou a ocorrência). Cada pessoa contra a própria meta, o próprio mês anterior e a média do setor — sem placar entre pessoas.
- **Transportadora** e **modalidade** (rodoviário fracionado, aéreo/expresso, corrida urbana, retirada pelo cliente).
- **Destino:** estado, região, capital × interior, rota.
- **Cliente e ramo de atividade** (cooperativas, agro, bancos etc.).
- **Pedido:** linha do tempo completa (pronto, coletado, em trânsito, tentativa, entregue, comprovante).
- **Vendedor:** urgências geradas por prazo curto vendido; frete orçado × real.
- **Fornecedor / gravadora externa:** urgências de frete causadas por atraso de origem.
- **Motivo:** de atraso, de tentativa sem sucesso, de cobrança a mais, de corrida.
- **Tempo:** hoje, semana, mês, comparação com o mês anterior.
- Cada item abre o registro no sistema dono (Loggi, Lalamove, Finance, Champions).

## Armadilhas

1. **"No prazo" contra qual data?** Não existe definição única: em pesquisa com 24 grandes empresas, 67% preferiam medir contra a data pedida pelo cliente, e o restante contra a data marcada ou a data confirmada pelo vendedor. Medir contra data já renegociada faz o indicador ficar bonito enquanto o cliente fica sem o material. Por isso o painel fixa a **primeira data prometida** e a **data do evento**, e mostra renegociados à parte.
2. **Prazo da transportadora cumprido não é cliente atendido.** Se o pedido saiu tarde, a transportadora cumpre o prazo dela e o brinde chega depois do evento. "Expedido no prazo" e "entregue no prazo" precisam aparecer separados para o atraso ter dono certo.
3. **"Completo" muda tudo conforme a régua.** No mesmo exemplo de entrega parcial, a conta por unidade dá 90%, por item dá 66% e por pedido dá 0%. Em brinde para evento, pedido incompleto é pedido que falhou: a régua aqui é **por pedido**, e isso deve estar escrito na tela.
4. **Índice único de "pedido perfeito" é percentual composto.** A fórmula clássica multiplica quatro percentuais (no prazo × completo × sem avaria × documento certo) e o resultado não diz onde está o problema. Pela regra do dono, o painel mostra os componentes, não o produto.
5. **Média geral e poucas entregas escondem e inventam problemas.** Uma transportadora com 94% no geral pode estar em 71% numa rota específica; e com doze entregas um caso ruim vira percentual alarmante. Sempre por rota, com a quantidade ao lado e mínimo de entregas para alertar.
6. **Nem toda avaria é da transportadora, nem toda cobrança a mais é erro.** Avaria por embalagem nossa não pode pesar na transportadora; diferença de fatura pode ser reentrega causada por endereço errado nosso. Sem guardar a cotação, o peso considerado e a ocorrência, não há como conferir.
7. **Custo por pedido sem reentrega, devolução e corrida de correção é custo pela metade.** E comparar custo entre transportadoras só vale para cargas parecidas (peso, volume, destino).
8. **Entregar muito antes também é problema?** Em entrega para evento, não — mas para cliente com janela de recebimento (portaria, agendamento) a entrega fora do combinado gera recusa e reentrega. O painel registra recusa por "fora do horário/sem agendamento" como motivo próprio.

## Referências de mercado

*Referências externas; a maioria vem de operações maiores ou de outros países e de blogs de fornecedores. Servem de norte, **não são meta**.*

| Indicador | Referência | Fonte |
|---|---|---|
| Pedidos expedidos no prazo planejado | 99,5% ou mais no grupo dos 20% melhores armazéns | Pesquisa WERC DC Measures 2026, via white paper da Yale |
| Entrega no prazo e completa — faixas citadas | distribuição B2B e indústria 88–95%; abaixo de 85% indica problema de sistema | Glossário General Mind (sem fonte primária indicada) |
| Falhas de prazo/quantidade × avaria (bens de consumo, EUA) | falhas de "no prazo e completo" de 20 a 30%; avarias de 2 a 5% em não perecíveis | McKinsey, *Defining on-time, in-full in the consumer sector* |
| Definição preferida de "no prazo" | 67% preferem a data pedida pelo cliente; 79% usam um indicador único de prazo e quantidade | McKinsey / Trading Partner Alliance (24 empresas) |
| Tolerância de entrega antecipada proposta | 1 dia antes, medido até o fim do dia útil | McKinsey (mesmo estudo) |
| Metas usuais em avaliação de transportadora de carga fracionada | coleta no prazo 95%; entrega no prazo 95%; variação de prazo até 0,5 dia; ocorrências abaixo de 3%; reclamações abaixo de 0,5% dos envios; indenização resolvida em 30 dias | Blog GoodShip (referência de fornecedor, EUA) |
| Frequência de avaliação de transportadora | pontuar todo mês, revisar com a transportadora a cada trimestre; 8 a 12 indicadores | Blog M2 Logistics |
| Falha na primeira tentativa (comércio eletrônico) | 8% das entregas; custo médio de US$ 17,20 por falha | Pesquisa Loqate citada pela OneRail (dado com cerca de 5 anos, sem definição de "falha") |
| Custo logístico sobre a receita líquida — Brasil | 9,5% em média entre mais de 100 grandes empresas industriais e varejistas (2026); varia de 3% a 19,8% conforme o setor. É custo logístico total, não só frete | Estudo ILOS citado pelo portal Modais em Foco |
| Custo logístico sobre o faturamento — Brasil (dado antigo) | 12,37% (pesquisa com 130 empresas, publicada em 2018) | "Fundação Cabral" na grafia da página (presumivelmente Fundação Dom Cabral — não conferido na fonte original), citada por O Carreteiro/Fetranspar |
| Lei brasileira — atraso | mercadoria não entregue em 30 dias corridos após a data combinada pode ser considerada perdida (Lei 11.442/2007, art. 10, parágrafo único) | Texto da lei no Planalto |
| Lei brasileira — ressalva | a responsabilidade da transportadora cessa quando o destinatário recebe "sem protestos ou ressalvas" (art. 9º, parágrafo único); ela responde por atraso "quando houver prazo pactuado" (art. 7º, II) | Texto da lei no Planalto |

**Não verificado:** prazo para reclamar de avaria não aparente (10 dias) e prescrição de 1 ano para pedir reparação apareceram só em resumo de busca e em trecho não literal da lei — confirmar com o jurídico antes de virar regra de alerta. Limites de indenização (arts. 14 e 15) também não foram lidos no texto literal.

Não foi encontrado benchmark publicado de **entrega antes do evento**, de **frete sobre a receita** ou de **avaria** específico do mercado de brindes promocionais; a prática do setor encontrada é só de método: planejar de trás para frente a partir do evento do cliente (envio, produção, aprovação da arte) e dar ao cliente uma data-limite para fechar o pedido.

## Fontes

Lidas (página aberta e conteúdo conferido):
- McKinsey — *Defining 'on-time, in-full' in the consumer sector* (lidas 6 de 10 páginas): https://www.mckinsey.com/~/media/McKinsey/Business%20Functions/Operations/Our%20Insights/Defining%20ontime%20infull%20in%20the%20consumer%20sector/Defining-on-time-in-full-in-the-consumer-sector.pdf
- Yale / WERC — DC Measures 2026: https://www.yale.com/4a4034/globalassets/coms/yale/north-america/documents/white-papers/yal-1558_werc2026updates_improvingdcmetricswhitepaper.pdf
- General Mind — *OTIF: meaning, formula & benchmarks*: https://www.generalmind.com/glossary/otif
- User Solutions — *On-Time Delivery Metric: formula and benchmarks*: https://usersolutions.com/blog/on-time-delivery-kpi
- GoodShip — *LTL Carrier Scorecard: 12 metrics*: https://www.goodship.io/blog/ltl-carrier-scorecard
- M2 Logistics — *Carrier Scorecard*: https://www.m2logistics.com/carrier-scorecard/
- Tecnovia — *Indicador de desempenho: a performance de entrega da transportadora*: https://blog.tecnovia.com.br/indicador-de-desempenho-a-performance-de-entrega-da-transportadora-2
- Abbiamo — *Auditoria de frete: custos que aparecem depois da entrega*: https://blog.abbiamolog.com/blog/auditoria-de-frete-no-ecommerce-como-identificar-custos-depois-da-entrega/
- Cass Information Systems — *5 Top Dangers in Freight Invoice Audit and Payment*: https://www.cassinfo.com/freight/5-top-dangers-in-freight-invoice-audit-and-payment
- Base — *KPI logístico: 11 indicadores*: https://base.com/pt-BR/blog/kpi-logistico-11-indicadores-para-medir-e-melhorar-a-operacao-do-e-commerce/
- Modais em Foco — *Custos logísticos devem atingir R$ 2,2 tri no Brasil em 2026* (estudo ILOS): https://www.modaisemfoco.com.br/noticias/custos-logisticos-devem-atingir-rs-22-tri-no-brasil-em-2026
- Fetranspar / O Carreteiro — custo logístico sobre o faturamento (2018): https://www.fetranspar.org.br/imprimir/?pag=https://www.fetranspar.org.br/giro-pelo-setor/o-carreteiro-custo-logistico-chega-a-r-155-bilhoes-no-brasil/
- Onfleet — *What a Failed Delivery Actually Costs*: https://onfleet.com/blog/cost-of-failed-deliveries-last-mile/
- OneRail — *How Does Bad Delivery Service Affect a Business?*: https://www.onerail.com/how-does-bad-delivery-service-affect-a-business-the-cost-is-more-than-you-think/
- commonsku — *Holiday Rush Tips for Promo Distributors*: https://commonsku.com/articles/5-ways-to-make-the-most-of-holiday-rush
- Lei nº 11.442/2007 (texto literal lido até o art. 13-A): https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11442.htm

Vista só no resumo da busca (usada apenas para a fórmula do "pedido perfeito" na seção Armadilhas): https://www.klipfolio.com/kpis/supply-chain/perfect-order-rate

Tentadas e **não lidas** (não usadas no texto): sdcexec.com / APQC (acesso recusado), dhl.com — KPIs de logística no Brasil (tempo esgotado), promogator.com (acesso recusado).
