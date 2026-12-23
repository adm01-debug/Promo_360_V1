# Painel Estoque (recebimento, triagem e material em casa)

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - Prazos por etapa valem como regra (DD-159): aceite 15 min, recebimento 4 h, triagem 8 h, manuseio 8 h, expedição 24 h; estoque sem pedido 30 dias.
> - O Estoki não registra tempo parado por setor; a expedição é do Estoki.


**Pergunta que o painel responde:** o material de cada pedido já chegou, está conferido e está andando — ou está parado em algum canto, com defeito, sem dono ou sumido?

> Ponto de partida do desenho: a empresa compra casada ao pedido. Então "estoque" aqui não é prateleira de produto para vender; é **material de pedido em trânsito dentro de casa** (chegou → conferido → aguardando gravação → gravado → aguardando expedição), mais o que sobra dessa passagem: sobras, devoluções, reprovados, amostras/mostruário e material de embalagem. Por isso o painel mede **tempo parado por etapa e por pedido**, e não giro de estoque.

---

## Família 1 — Recebimento: o que chegou já está liberado para o pedido andar?

- **Tempo da chegada até liberado para a próxima etapa:** horas entre o registro da chegada do volume e a conclusão da conferência com o material liberado para gravação (ou para expedição, quando não há gravação); mostra a mediana e o pior caso de cada dez (para a média não esconder os atrasados). Fonte: Estoki.
- **Recebimentos aguardando conferência:** quantidade de volumes e de pedidos que já chegaram e ainda não foram conferidos, com as horas paradas de cada um e os dias que faltam para a data prometida ao cliente. Fonte: Estoki (data prometida: Champions).
- **Recebido no dia, conferido no dia:** de tudo o que chegou até o horário de corte, quanto por cento terminou o dia conferido. Fonte: Estoki.
- **Divergência pedido de compra × nota fiscal × contagem física:** percentual de recebimentos em que pelo menos um dos três não bate (quantidade, produto, cor/modelo ou valor), separado por tipo: faltou, sobrou, veio trocado, nota errada. Fonte: Estoki (contagem), Supply (pedido de compra), Finance (nota fiscal).
- **Recebimento com documento correto:** percentual de entregas de fornecedor que chegaram com nota fiscal e dados que permitem dar entrada sem correção. Fonte: Estoki e Finance.
- **Chegada no dia combinado:** percentual de compras que chegaram na data prevista pelo fornecedor, e os dias de atraso das que não chegaram. Fonte: Supply (data prevista) e Estoki (data real). *Detalhe por fornecedor fica no painel Compras; aqui aparece só o efeito na doca.*
- **Chegadas previstas para hoje e amanhã:** quantidade de compras com chegada prevista, para o setor se preparar, e quantas das previstas para ontem não vieram. Fonte: Supply.

## Família 2 — Qualidade na entrada: o que chega presta para gravar?

- **Reprovação na triagem:** unidades reprovadas dividido por unidades conferidas, e também lotes com alguma reprovação dividido por lotes conferidos (os dois números, porque um lote grande bom esconde vários pequenos ruins). Fonte: Estoki.
- **Reprovação por fornecedor e por produto:** a mesma conta, aberta por fornecedor e por produto, sempre com a quantidade conferida ao lado (com poucas entregas, um caso só distorce o percentual). Fonte: Estoki; cadastro do fornecedor: Singu.
- **Motivo da reprovação:** quantidade por motivo — risco/amassado, cor ou modelo diferente do pedido, defeito de funcionamento, sujeira, embalagem violada, quantidade a menor — para separar defeito do fornecedor de dano de transporte. Fonte: Estoki.
- **Material em quarentena:** volumes, unidades e valor do material reprovado que aguarda decisão, com dias parados e o pedido de cliente afetado. Fonte: Estoki.
- **Tempo de tratativa da não conformidade:** dias entre a reprovação e a solução fechada (troca recebida, crédito concedido ou devolução coletada), separando o tempo até o **primeiro retorno do fornecedor** do tempo até a solução. Fonte: Estoki (abertura) e Supply (tratativa com o fornecedor).
- **Devolução ao fornecedor pendente:** quantidade e valor do material reprovado que já deveria ter voltado ao fornecedor e continua na empresa, e o valor de crédito ou reposição ainda não recebido. Fonte: Estoki e Finance.
- **Defeito que passou pela triagem:** quantidade de problemas de produto descobertos depois — na gravação, na embalagem ou pelo cliente — em material que a triagem aprovou. É a medida de quanto a triagem deixa escapar. Fonte: Fast (gravação e manuseio) e Singu (reclamação de cliente).

## Família 3 — Material parado: onde o pedido está encalhado dentro de casa?

- **Material por etapa:** quantidade de pedidos, unidades e valor em cada parada — aguardando conferência, em quarentena, aguardando gravação, em gravação externa, aguardando embalagem, aguardando expedição. Fonte: Estoki, Fast e Loggi.
- **Tempo parado por etapa:** dias (ou horas) que o material de cada pedido está na etapa atual, comparado com o tempo normal daquela etapa; lista dos que passaram do normal, ordenada pelos dias que faltam para a data prometida. Fonte: Estoki e Fast.
- **Pedido completo × pedido esperando item:** quantidade de pedidos em que parte do material já chegou e está parada esperando o restante, e há quantos dias. Fonte: Estoki e Supply.
- **Material em casa de pedido atrasado:** valor do material que está dentro da empresa e pertence a pedidos cuja data prometida já venceu ou vence em até 2 dias úteis. Fonte: Estoki e Champions.
- **Valor imobilizado dentro de casa:** soma do custo de tudo o que está fisicamente na empresa, dividido em "de pedido em andamento" e "sem pedido" (sobras, devoluções, amostras, embalagem). Fonte: Estoki; custo: Supply.
- **Idade do material sem pedido:** valor e quantidade por faixa de dias desde a entrada ou desde o último uso — até 30, 31 a 60, 61 a 90, 91 a 180, mais de 180 dias. Movimentação interna de um lugar para outro não zera a idade. Fonte: Estoki.
- **Sobra sem dono:** unidades e valor de material que não está ligado a nenhum pedido, cliente ou responsável (sobra de compra a maior, sobra de gravação, devolução de cliente sem destino definido). Fonte: Estoki.

## Família 4 — Acuracidade: o que o sistema diz bate com o que está na prateleira?

- **Acuracidade por contagem:** dos itens (ou posições) contados na contagem rotativa, quantos por cento tinham no físico exatamente o saldo do sistema. Conta por item, não por valor total (em valor, sobra de um item esconde falta de outro). Fonte: Estoki.
- **Tamanho do desvio:** quando não bate, a diferença em unidades e em valor, separando falta de sobra. Lido junto com o indicador acima. Fonte: Estoki.
- **Cobertura da contagem:** percentual dos itens e posições contados no mês em relação ao planejado, e a data da última contagem de cada área. Fonte: Estoki.
- **Ajustes de saldo:** quantidade e valor dos acertos manuais de estoque no período, com quem fez e o motivo informado. Fonte: Estoki.
- **Perdas por avaria interna:** unidades e valor de material danificado dentro da empresa (queda, manuseio, armazenagem), por etapa onde ocorreu. Fonte: Estoki e Fast.
- **Extravio interno:** quantidade de volumes ou itens de pedido que não foram encontrados quando procurados, tempo gasto até achar, e quantos nunca apareceram (viraram recompra). Fonte: Estoki; recompra: Supply.
- **Perda total sobre o que passou:** valor de avarias, extravios e ajustes negativos dividido pelo valor de material recebido no período. Fonte: Estoki e Finance.

## Família 5 — Espaço e organização: dá para achar e dá para receber mais?

- **Ocupação do espaço:** posições ocupadas dividido por posições utilizáveis, por área (recebimento, quarentena, aguardando gravação, expedição, sobras, embalagem). Fonte: Estoki.
- **Material sem endereço:** quantidade de volumes que estão na empresa sem posição registrada (no chão, no corredor, "em algum lugar"). Fonte: Estoki.
- **Área de recebimento travada:** horas no dia em que a área de chegada ficou acima do limite de ocupação, impedindo novas conferências. Fonte: Estoki; apoio opcional de câmera: Visão.
- **Espaço ocupado por material sem pedido:** percentual das posições tomado por sobras, devoluções e reprovados antigos. Fonte: Estoki.
- **Material de embalagem — cobertura:** para cada item de embalagem (caixas, sacos, fitas, etiquetas), dias de consumo que o saldo atual cobre, e quantos itens estão abaixo do mínimo. Fonte: Estoki (saldo e consumo) e Fast (consumo no manuseio).

## Família 6 — Amostras e mostruário: o que saiu vai voltar?

- **Amostras fora da empresa:** quantidade e valor de amostras e peças de mostruário emprestadas, por cliente, por vendedor e por fornecedor de origem. Fonte: Estoki; cliente e vendedor: Singu e Champions.
- **Amostras com devolução vencida:** quantidade e valor das que passaram da data combinada de retorno, e há quantos dias. Fonte: Estoki.
- **Amostra que virou pedido:** das amostras enviadas no período, quantas foram seguidas de pedido fechado daquele cliente para aquele produto. Fonte: Estoki e Champions.
- **Amostra a devolver ao fornecedor:** amostras recebidas de fornecedor com obrigação de devolução ou de pagamento, e o prazo de cada uma. Fonte: Estoki e Supply.
- **Custo de amostras no mês:** valor de amostras compradas, não devolvidas e baixadas como perda, mais o frete de ida e volta. Fonte: Estoki, Finance e Loggi/Lalamove.

---

## Na tela de entrada

Seis números, todos com cor (verde/amarelo/vermelho) e clique para a lista:

1. **Recebimentos aguardando conferência** — quantidade e o mais antigo em horas. É onde o pedido para sem ninguém perceber.
2. **Tempo da chegada até liberado** (mediana da semana). É o "termômetro" do setor; as referências de mercado falam em horas, não em dias.
3. **Material em quarentena** — volumes, valor e quantos pedidos de cliente estão travados por isso. Cada item aqui é um prazo de cliente em risco.
4. **Pedidos com material parado além do normal** — quantidade, com a etapa onde estão. Troca o "itens parados há mais de 60 dias" da proposta inicial: num negócio sob encomenda, 60 dias é tarde demais; o que importa é parado *além do normal da etapa* e perto da data do cliente.
5. **Valor imobilizado dentro de casa** — total, com a fatia "sem pedido" em destaque. Substitui o "valor em estoque" simples: o número que pede ação é o que não tem pedido.
6. **Amostras com devolução vencida** — quantidade e valor. Dinheiro que some em silêncio.

Acuracidade, espaço e embalagem ficam no segundo nível: mudam devagar e não pedem ação diária.

## Alertas

**Crítico — WhatsApp na hora**
- Volume recebido e **não conferido há mais de 4 horas úteis** de pedido com data prometida em até 5 dias úteis.
- **Reprovação na triagem** de material de pedido com data prometida em até 7 dias úteis (qualquer quantidade): já nasce com a lista de quem precisa agir (compras, vendedor).
- **Volume de pedido não localizado** depois de 2 horas de procura.
- Compra com **chegada prevista vencida há 1 dia útil** em pedido com data prometida em até 7 dias úteis.

**Resumo diário das 8h**
- Recebimentos de ontem que não terminaram o dia conferidos.
- Quarentena parada **há mais de 3 dias úteis** sem retorno do fornecedor; devolução ao fornecedor pendente **há mais de 10 dias**.
- Material parado em qualquer etapa **acima de 2 vezes o tempo normal** da etapa.
- Divergência pedido × nota × contagem aberta **há mais de 2 dias úteis**.
- Fornecedor com reprovação **acima de 5% das unidades no mês** e pelo menos 5 entregas conferidas.
- Amostra com devolução vencida **há mais de 7 dias**; sobra sem dono **há mais de 30 dias**.
- Ocupação de qualquer área **acima de 85%**; item de embalagem com **menos de 7 dias** de cobertura.
- Ajuste manual de saldo **acima de R$ 500** em um único lançamento (valor inicial; ajustar ao porte).

Todos os limites são valores iniciais, ajustáveis pelo dono.

## OKRs

**Objetivo 1 — Nenhum pedido espera na porta.**
- Reduzir o tempo da chegada até liberado para gravação para [SUA META] horas (mediana) e [SUA META] horas no pior caso de cada dez.
- Fechar [SUA META]% dos dias com tudo o que chegou até o horário de corte já conferido.

**Objetivo 2 — Defeito de fornecedor não chega ao cliente nem trava o prazo.**
- Reduzir o tempo de tratativa da não conformidade (da reprovação à solução) para [SUA META] dias.
- Reduzir os defeitos que passam pela triagem e aparecem na gravação ou no cliente para [SUA META] casos por mês.
- Baixar a reprovação na triagem dos fornecedores acima do limite para [SUA META]%.

**Objetivo 3 — O sistema diz a verdade sobre o que está em casa.**
- Atingir [SUA META]% de itens com saldo exato na contagem rotativa.
- Zerar material sem endereço: no máximo [SUA META] volumes ao fim de cada dia.
- Reduzir extravios internos para [SUA META] ocorrências por mês.

**Objetivo 4 — Nada fica parado sem dono.**
- Reduzir o valor de material sem pedido com mais de 90 dias para R$ [SUA META].
- Reduzir amostras com devolução vencida para [SUA META] unidades.

## Recortes e níveis

- **Níveis:** empresa → setor (recebimento/triagem, almoxarifado, amostras) → colaborador (conferente, responsável pela tratativa). No nível colaborador, cada pessoa aparece contra a própria meta, o próprio mês anterior e a média do setor — sem placar entre pessoas.
- **Fornecedor:** reprovação, divergência de nota, chegada no dia, tempo de retorno em não conformidade.
- **Produto e família de produto:** reprovação, avaria interna, sobra.
- **Pedido:** linha do tempo do material dentro de casa (chegou, conferido, liberado, gravado, embalado, expedido) com o tempo em cada parada.
- **Cliente e ramo de atividade:** material parado e em quarentena por cliente; amostras por cliente.
- **Etapa e local físico:** área, posição.
- **Tipo de material:** de pedido em andamento, sobra, devolução de cliente, reprovado, amostra/mostruário, embalagem.
- **Tempo:** hoje, semana, mês, e comparação com o mês anterior.
- Cada item da lista tem botão que abre o registro no sistema dono (Estoki, Supply, Finance, Fast).

## Armadilhas

1. **Giro de estoque e "dias de estoque" não servem aqui.** São indicadores de quem compra para revender da prateleira. Em compra casada ao pedido, o número certo é tempo parado por etapa. Mostrar giro levaria a conclusões erradas.
2. **Acuracidade tem mais de uma conta e cada uma dá um número diferente.** Um estudo acadêmico brasileiro simulou o mesmo estoque e obteve, conforme a forma de medir e a tolerância aceita, de 28% a 11% de itens com saldo errado — com desvio médio de só 5% em quantidade. Medir só em valor total ou só por percentual médio esconde o problema; a recomendação do estudo é usar duas medidas juntas (quantos itens divergem + tamanho do desvio). O painel deve dizer qual conta usa e não trocar no meio do caminho.
3. **Média de tempo esconde os casos que perdem o cliente.** Dez recebimentos conferidos em 1 hora e um esquecido por 3 dias dão uma média "boa". Mostrar sempre a mediana e o pior caso de cada dez, e a lista dos parados agora.
4. **Reprovação baixa pode ser triagem frouxa.** Se a reprovação na entrada cai e o defeito descoberto na gravação ou pelo cliente sobe, a triagem está deixando passar. Os dois números precisam estar lado a lado. E conferência por amostragem não garante o lote: a regra de amostragem só decide aceitar ou rejeitar, não mede a qualidade do lote inteiro — e funciona mal em lotes pequenos (abaixo de cerca de 150 unidades) e para defeito estético sem critério escrito.
5. **Percentual por fornecedor com poucas entregas engana.** Um lote ruim em três entregas vira "33% de reprovação". Mostrar sempre a quantidade de entregas ao lado e só alertar acima de um mínimo.
6. **Ocupação alta não é eficiência.** As referências dos melhores armazéns falam em 90% de uso, mas as fontes também registram que, passando de cerca de 85–90%, a movimentação trava e o recebimento atrasa. Aqui, espaço cheio de sobra e reprovado antigo é sintoma, não mérito.
7. **Produto indisponível no fornecedor não entra como nota ruim** de produto nem de recebimento (regra do dono). O painel mede o que chegou, não o que o fornecedor não tinha.

## Referências de mercado

*Referências externas, de operações de armazém de grande porte e em sua maioria dos Estados Unidos. Servem de norte, **não são meta** para esta empresa.*

| Indicador | Referência | Fonte |
|---|---|---|
| Tempo da chegada até guardado e registrado | menos de 3,1 horas nas operações do grupo dos 20% melhores | Pesquisa WERC DC Measures 2026, citada no white paper da Yale |
| Recebimentos de fornecedor com documento correto | 99% ou mais no grupo dos 20% melhores (igual em 2025 e 2026); o indicador subiu da 30ª para a 8ª posição entre os mais acompanhados | WERC DC Measures 2026, via Yale |
| Capacidade média utilizada | 90% ou mais no grupo dos 20% melhores | WERC DC Measures 2026, via Yale |
| Acuracidade de saldo por posição | 99,5% ou mais no grupo dos melhores | WERC DC Measures 2025, citada pela CognitOps (não conferida na fonte original) |
| Tempo da chegada até guardado — operações comuns | "muitos centros de distribuição rodam de 4 a 8 horas; os líderes, 2 a 4 horas" | Blog da ASC Software (sem fonte primária indicada) |
| Ocupação saudável | 80% a 90%; acima de ~90% aumentam congestionamento e atraso na guarda | Blog da ASC Software (sem fonte primária indicada) |
| Acuracidade de estoque — "boa prática" citada no Brasil | acima de 95% | Blog Logschool (sem fonte primária indicada) |
| Critério usual de aceitação em inspeção por amostragem | defeito crítico: zero; defeito grave: nível 1,0 a 2,5; defeito leve: 2,5 a 4,0 (norma ISO 2859-1) | Guia da HK Sommet (empresa de inspeção) |
| Faixas de idade para material parado | 0–30, 31–90, 91–180, 181–360, 361+ dias | Guia da Rapid Inventory |
| Prioridade dos indicadores em 2026 | indicadores de recebimento (tempo da chegada até guardado; documento correto) ganharam importância entre os 12 mais usados | WERC DC Measures 2026, via Yale |

Não foi encontrado benchmark publicado e confiável de **reprovação na entrada**, **tempo de tratativa com fornecedor** ou **controle de amostras** específico do mercado de brindes promocionais; por isso esses itens ficam sem número de referência.

## Fontes

Lidas (página aberta e conteúdo conferido):
- Yale / WERC — *Benchmarking and improving distribution center metrics* (DC Measures 2026): https://www.yale.com/4a4034/globalassets/coms/yale/north-america/documents/white-papers/yal-1558_werc2026updates_improvingdcmetricswhitepaper.pdf
- CognitOps — *Warehouse KPIs: metrics, formulas and benchmarks*: https://cognitops.com/warehouse-kpis-advanced-strategies/
- ASC Software — *12 Warehouse KPIs With Formulas, Benchmarks and Dashboards* (leitura parcial): https://ascsoftware.com/blog/warehouse-kpis
- BeWacher — *KPIs de centro de distribuição*: https://bewacher.ai/br/conhecimento/kpis-de-centro-de-distribuicao
- Kaizen Solutions — *KPIs de WMS: como escolher indicadores no armazém*: https://kaizensolutions.com.br/kpis-de-wms-como-escolher-indicadores-no-armazem/
- Logistics Bureau — *KPIs for Your Warehouse: How to Choose and Use Them*: https://www.logisticsbureaugroup.com/kpis-for-your-warehouse-how-to-choose-and-use-them/
- Favaretto, F. — *Administração de estoques: diferentes formas de medição da acuracidade* (Produto & Produção, UFRGS, 2012; lidas 7 de 11 páginas): https://seer.ufrgs.br/index.php/ProdutoProducao/article/download/19322/18699/116927
- Logschool — *Acuracidade de Estoque: o que é, como medir*: https://logschool.com.br/acuracidade-de-estoque-o-que-e-como-medir-e-dicas-de-acoes-para-sua-manutencao/
- HK Sommet — *AQL sampling explained*: https://www.hksommet.com/guides/aql-sampling
- Rapid Inventory — *Stock Expiry and Obsolescence Management Guide*: https://rapidinventory.com/blog/stock-expiry-obsolescence-management-guide
- Xorosoft — *20 Essential Inventory KPIs*: https://xorosoft.com/master-your-inventory-management-with-these-20-essential-kpis/

Tentadas e **não lidas** (não usadas no texto): evaluationshub.com (acesso recusado), gqinterim.com (limite de acessos), producaoonline.org.br — artigo sobre contagem cíclica (arquivo sem texto extraível).
