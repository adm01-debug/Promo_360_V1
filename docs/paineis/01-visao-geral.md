# Painel Visão geral

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - Jornada do pedido: o crédito vem ANTES da formalização e a nota sai ANTES do despacho. Hoje o Champions tem 5 status e nenhuma etapa de produção devolve status; a jornada por etapa depende disso.
> - Tarefa atrasada chega à direção com +2 dias (risco iminente com +3), não 5.
> - Resumo das 8h herda o "Resumo Diario Executivo" do legado (7 números) e os avisos de entregas paradas, contas da semana e "entregue sem faturamento".
> - Todo número financeiro precisa de recorte por empresa (três emissoras) — pergunta Q54.


**A pergunta que o painel responde:** o que precisa de mim agora, a empresa vai bater o mês, e em que área devo olhar primeiro?

> Princípio da tela: exceção primeiro, resultado depois, detalhe só por clique. Tudo cabe em uma tela, sem rolar no computador. Cada número aparece sempre com a comparação (meta, mês anterior ou limite) — número sozinho não diz se está bom ou ruim.

---

## Bloco 1 — "Precisa da sua atenção" (topo da tela)

**O que é:** a lista curta do que exige decisão ou ação do dono hoje. Não é lista de tudo que está fora do normal: o que a área resolve sozinha aparece no semáforo (bloco 5), não aqui.

### O que entra

Um item só entra se passar nos três testes:

1. **É real e está acontecendo agora** (não é oscilação de um minuto: a condição precisa durar o tempo mínimo definido no alerta).
2. **Tem consequência medida:** cliente com data de evento em risco, dinheiro em risco (valor), obrigação legal vencendo ou pessoa/segurança.
3. **Precisa de alguém acima da área:** a área não consegue resolver sozinha, ou já passou do prazo que tinha para resolver.

Origem dos itens: os alertas "críticos" de cada painel (Comercial, Financeiro, Compras, Estoque, Gravação, Logística, Comunicação, Pessoas, Sentinela, Visão, Sistemas) e as tarefas delegadas vencidas no promo-tarefas.

### O que cada item mostra

Uma linha, sempre no mesmo formato: **o que aconteceu · quanto está em jogo (valor e/ou nº de pedidos) · até quando (dias até a data do evento ou do vencimento) · quem é o responsável · há quanto tempo está aberto** · botão "abrir no sistema dono" · botão "delegar" (cria tarefa no promo-tarefas).

### Ordem

1. **Prazo do cliente:** pedidos com data de evento em risco, do evento mais próximo para o mais distante.
2. **Caixa e obrigação legal:** semana com saldo abaixo do mínimo, imposto ou folha vencendo sem saldo.
3. **Dinheiro em jogo:** demais itens, do maior valor para o menor.
4. **Empate:** o que está aberto há mais tempo sobe.

### Limites

- **No máximo 7 itens visíveis** (sugestão inicial; ajustável). O excedente fica em "ver todos (N)", com o contador sempre à vista.
- **Um item por causa, não por sintoma:** fornecedor atrasado que afeta 6 pedidos = 1 item ("6 pedidos, R$ X, evento mais próximo em 4 dias"), não 6.
- **Sem repetição entre canais:** o que foi por WhatsApp como crítico aparece na lista marcado "avisado às hh:mm", não gera segundo aviso.
- **Lista vazia é o estado desejado:** mostra "Nada precisa de você agora" com a hora da última verificação.

### Quando some

- **Resolvido na origem:** a condição deixou de existir no sistema dono. É o único jeito de sumir de vez.
- **Delegado:** vira tarefa com dono e data; sai da lista e vai para "em acompanhamento". Volta sozinho se a data passar ou a situação piorar.
- **Adiado pelo dono ("ver de novo em...")**: some até a data escolhida; volta antes se o valor ou o risco aumentar.
- **Nunca some por "marcar como lido".** Ver não é resolver.

### Higiene (para a lista não virar ruído)

- **Itens abertos agora** e **tempo médio até sair da lista** (da entrada até resolvido ou delegado). Fonte: Promo 360, promo-tarefas.
- **Alertas que dispararam e ninguém fez nada:** revisão mensal; alerta que tocou várias vezes sem gerar ação tem o limite ajustado ou é removido. Fonte: Promo 360.
- **Avisos críticos por WhatsApp na semana:** se passar de 5 por semana (sugestão inicial), os limites estão frouxos e precisam de revisão. Fonte: Promo 360.

---

## Bloco 2 — Faturamento do mês contra a meta, com projeção de fechamento

Uma barra só, com quatro marcas:

- **Faturado até hoje:** soma das notas emitidas no mês, sem canceladas e devoluções. Fonte: Finance.
- **Já garantido para o mês:** faturado + pedidos fechados com entrega e nota previstas até o último dia do mês. É fato comprometido, não previsão. Fonte: Champions (carteira e datas), Finance.
- **Projeção de fechamento:** "já garantido" + estimativa do que ainda fecha e fatura dentro do mês (orçamentos abertos × a taxa histórica de fechamento, respeitando o prazo de produção), sempre em faixa "de–até". Fonte: Fator X, Gifts (orçamentos), Champions.
- **Meta do mês** e **onde deveria estar hoje:** meta × (dias úteis decorridos ÷ dias úteis do mês). Fonte: Champions.

Leituras de apoio, em letra pequena:
- **Diferença para a meta:** meta − projeção (ponto central da faixa), em valor. É o número que o dono administra.
- **Ritmo necessário:** quanto precisa ser faturado por dia útil restante para bater a meta, ao lado do ritmo médio dos dias já decorridos.
- **O que mudou desde ontem:** pedidos que entraram, pedidos cuja entrega escorregou para o mês seguinte.

Regra: meta e projeção nunca se misturam. A projeção não é "puxada" para perto da meta e a meta não muda no meio do mês sem registro.

---

## Bloco 3 — Quatro números

1. **Caixa disponível e dias de despesa cobertos:** saldo conferido das contas ÷ saída média diária dos últimos 90 dias. Ao lado, selo "conciliado até dd/mm". Fonte: Finance.
2. **Margem do mês:** margem de contribuição (receita líquida − custo do produto, gravação, frete e comissão) ÷ receita líquida, contra a meta e o mês anterior. Fonte: Finance.
3. **Orçamentos abertos em valor:** soma dos orçamentos enviados e ainda sem resposta, com a quantidade e quantos estão há mais de 3 dias sem retorno ao cliente. Fonte: Gifts, Zapp/Fuxico (último contato).
4. **Pedidos com entrega em risco:** pedidos cuja data prevista de entrega, somando o tempo que ainda falta em cada etapa, passa da data do evento do cliente (ou deixa menos de 2 dias de folga), em quantidade e valor. Fonte: Champions, Supply, Estoki, Fast, Loggi/Lalamove.

Por que esses quatro: dois olham para trás e para o caixa (caixa, margem) e dois olham para frente (orçamentos abertos = faturamento das próximas semanas; entrega em risco = cliente que pode ser perdido). Sem os dois últimos, a tela só confirmaria o que já aconteceu.

---

## Bloco 4 — Jornada do pedido por etapa

Uma faixa horizontal com as etapas na ordem em que o pedido anda. Cada etapa é um cartão.

**O que cada cartão mostra (igual para todas as etapas):**
- **Quantidade** de pedidos parados na etapa agora.
- **Valor** somado desses pedidos.
- **Dias na etapa:** média e o mais antigo.
- **Fora do tempo esperado:** quantos passaram do tempo-padrão da etapa (definido pelo dono).
- **Com prazo em risco:** quantos, se continuarem nesse ritmo, não chegam antes do evento do cliente.
- **Entrou × saiu hoje:** se entra mais do que sai, a fila está crescendo.

**Etapas e o que olhar em cada uma:**

| # | Etapa | Começa quando → termina quando | Atenção especial | Fonte |
|---|---|---|---|---|
| 1 | Orçamento aberto | pedido de orçamento chega → orçamento enviado ao cliente | tempo até a primeira resposta e até o envio do orçamento | Zapp, Hello, Fuxico, Gifts |
| 2 | Aguardando o cliente | orçamento enviado → cliente aprova (arte e preço) e formaliza por e-mail | dias sem contato; a espera é do cliente, mas o relógio do evento corre | Gifts, Fuxico |
| 3 | Análise de crédito | pedido formalizado → crédito decidido | horas paradas | Finance |
| 4 | Aguardando compra | crédito aprovado → compra emitida ao fornecedor | cada dia aqui sai do prazo do cliente | Supply |
| 5 | Aguardando fornecedor | compra emitida → mercadoria recebida | atraso contra a data prometida pelo fornecedor | Supply, Estoki |
| 6 | Recebimento e triagem | mercadoria chega → conferida e liberada | reprovados na conferência (voltam para compra) | Estoki |
| 7 | Gravação | liberada → gravada (interna ou em gravadora externa) | fila por máquina/gravadora; retrabalho | Fast |
| 8 | Manuseio e embalagem | gravada → pronta para sair | — | Fast |
| 9 | Expedição | pronta → coletada | coleta agendada × realizada | Loggi, Lalamove |
| 10 | Em transporte | coletada → entregue | previsão da transportadora × data do evento | Loggi, Lalamove |
| 11 | Entregue, sem nota | entregue → nota emitida | dinheiro que ainda não começou a contar prazo | Finance |
| 12 | Faturado, a receber | nota emitida → pago | vencidos | Finance |

**Gargalo do dia:** a etapa com a maior soma de "dias além do tempo esperado × valor dos pedidos", destacada com uma moldura. É um destaque só — não se pintam três etapas ao mesmo tempo.

**Regra do pedido velho no começo:** pedido com poucos dias de folga que ainda está nas etapas 1 a 5 é mais grave do que o mesmo pedido na etapa 9. Por isso o risco é calculado pela folga até o evento, não só pelos dias parados.

**Tempo total do pedido:** do pedido formalizado até a entrega, em dias (mediana do mês), ao lado de **entregas antes da data do evento** (percentual do mês). São os dois números-resumo da faixa.

---

## Bloco 5 — Semáforo de cada área, com um número-chave

### Regra de cor (a mesma para as 12 áreas)

- **Verde:** número-chave dentro da meta e nenhum alerta crítico aberto. Ninguém de fora da área precisa agir.
- **Amarelo:** número-chave fora da meta dentro da margem de tolerância (sugestão inicial: até 10% pior que a meta), ou alerta aberto que a própria área está tratando. Exige, por escrito, causa, ação e data de reavaliação. **Amarelo não fica parado:** depois de 5 dias úteis sem voltar ao verde, vira vermelho.
- **Vermelho:** número-chave além da tolerância, ou qualquer alerta crítico aberto, ou algo que depende de decisão do dono. Todo vermelho tem um item correspondente em "Precisa da sua atenção". Vermelho é pedido de decisão, não bronca.
- **Cinza:** sem dado confiável (sistema ainda em implantação, fonte sem atualizar ou medição desligada por falta do termo de ciência). **Sem dado nunca é verde.**

Regras complementares:
- A cor é calculada, nunca escolhida por alguém da área.
- A cor da área nunca é melhor que a do seu pior alerta crítico.
- Para evitar pisca-pisca, a cor só muda depois de a condição se manter por um período mínimo (sugestão: 30 minutos para números do dia; 1 dia para números do mês).
- Cada cartão mostra: cor · número-chave · meta · seta contra a semana anterior · quantidade de alertas abertos. Clique abre o painel da área.
- Todas as metas são [SUA META] até existir histórico.

### Número-chave de cada área

| Área | Número-chave | Como se calcula | Por que este | Fonte |
|---|---|---|---|---|
| **Comercial** | Vendas fechadas no mês contra a meta | valor dos pedidos fechados no mês ÷ meta proporcional aos dias úteis decorridos | é o que alimenta o faturamento das próximas semanas | Champions |
| **Rentabilidade** | Margem de contribuição do mês | (receita líquida − custo do produto, gravação, frete e comissão) ÷ receita líquida | vender muito sem margem não paga a conta | Finance, Champions |
| **Financeiro** | Dias de caixa | caixa disponível ÷ saída média diária dos últimos 90 dias | caixa é o que quebra empresa lucrativa | Finance |
| **Compras** | Tempo do pedido fechado até a compra emitida | mediana, em dias, dos pedidos do mês | cada dia parado sai do prazo do cliente | Supply, Champions |
| **Estoque** | Recebimentos aguardando triagem fora do prazo | quantidade de recebimentos parados há mais que o tempo-padrão de conferência | é onde o pedido some de vista entre fornecedor e gravação | Estoki |
| **Gravação** | Pedidos na gravação com prazo em risco | quantidade (e valor) de pedidos na etapa cuja folga até o evento é menor que o tempo que falta | junta fila e prazo num número só | Fast |
| **Logística** | Entregas antes da data do evento | entregas do mês feitas até a data combinada ÷ total de entregas do mês | atraso = pedido e cliente perdidos | Loggi, Lalamove, Champions |
| **Comunicação** | Tempo de primeira resposta | mediana, em minutos, entre a mensagem/ligação do cliente e a primeira resposta humana, no horário comercial de hoje | regra do dono: atendimento mede velocidade | Zapp, Hello, Fuxico |
| **Pessoas** | Ausências não programadas hoje | pessoas ausentes sem férias/folga registrada ÷ pessoas escaladas hoje | diz se a operação do dia está de pé | DP |
| **Sentinela** | Alertas de risco abertos | quantidade de alertas de uso indevido ou de computador sem sinal ainda não tratados | medida simples e clara; nada de "produtividade %" | Sentinela |
| **Visão (câmeras)** | Alertas de câmera sem tratamento | quantidade de alertas (zona restrita, posto vazio além do limite) abertos há mais de 30 minutos | mede se o alerta gera ação, não se a câmera "viu" | Visão |
| **Sistemas** | Sistemas com dado atrasado | quantidade de sistemas-fonte cuja última atualização passou do limite de 1 minuto (ou fora do ar) | se a fonte atrasa, todo o painel mente | Promo 360 (monitor das fontes) |

Sentinela e Visão ficam **cinza** para cada colaborador até o termo de ciência (LGPD) estar assinado.

---

## Bloco 6 — Faturamento de 12 meses contra a meta

- **Barras mensais de faturamento com a linha da meta,** dos últimos 12 meses fechados mais o mês atual (este com a faixa de projeção). Fonte: Finance, Champions.
- **Mesmo mês do ano anterior,** como marca discreta em cada barra — brinde é sazonal (fim de ano, datas de cooperativas, feiras), e comparar com o mês passado engana.
- **Acumulado do ano contra a meta acumulada,** em valor e percentual. Fonte: Finance, Champions.
- **Média móvel de 3 meses,** para enxergar tendência sem o ruído de um pedido grande. Fonte: Finance.
- **Meses que bateram a meta nos últimos 12** (contagem simples). Fonte: Finance, Champions.

---

## Na tela de entrada

Como este painel **é** a tela de entrada, vale a regra de ocupação:

1. "Precisa da sua atenção" — até 7 linhas.
2. Faturamento do mês: 1 barra com 4 marcas.
3. Quatro números.
4. Jornada: 12 cartões pequenos, 1 gargalo destacado.
5. Semáforo: 12 cartões.
6. Gráfico de 12 meses.

Tudo acima da dobra no computador; no celular, a ordem é a mesma, de cima para baixo, e os blocos 4 a 6 ficam recolhidos. Nada pisca, nada usa mais de um sinal de destaque (um único marcador vermelho para "olhe aqui"). No rodapé: "dados atualizados às hh:mm:ss" e a lista de fontes atrasadas, se houver.

---

## Alertas

Este painel não cria alertas próprios de negócio: ele junta os críticos dos outros painéis. Os alertas próprios são sobre a saúde do conjunto.

**Crítico — WhatsApp na hora**

| O que dispara | Limite inicial (ajustável) |
|---|---|
| Pedido com entrega prevista depois da data do evento do cliente | folga menor que 0 dias, confirmada por 30 minutos |
| Semana com saldo de caixa previsto abaixo do mínimo | nas próximas 4 semanas |
| Área em vermelho sem responsável ou sem ação registrada | 2 horas úteis |
| Sistema-fonte fora do ar ou sem atualizar | mais de 15 minutos em horário comercial |
| Item em "Precisa da sua atenção" envelhecendo | aberto há mais de 2 dias úteis sem delegar nem resolver |

Regras do WhatsApp crítico: um aviso por causa (agrupado); só em horário comercial, exceto segurança e sistema fora do ar; cada aviso traz o que é, quanto vale, até quando e o link que abre o sistema dono; se o número de avisos passar de 5 por semana, revisar os limites.

**Resumo diário das 8h** — ver seção própria abaixo.

---

## Resumo diário das 8h (WhatsApp e e-mail)

Leitura de até 5 minutos, uma tela de celular por bloco. Regra de corte: **não entra linha que não mude o que o dono faz hoje.**

1. **A linha mais importante do dia** — uma frase só. Ex.: "3 pedidos (R$ X) com evento até sexta estão parados aguardando fornecedor."
2. **Precisa da sua decisão hoje** — no máximo 3 itens, cada um com: o que, quanto, até quando, quem. Decisões pendentes há mais de 48 horas vêm marcadas.
3. **O mês até aqui** — faturado, já garantido, projeção em faixa, diferença para a meta e ritmo necessário por dia útil.
4. **Os quatro números** — caixa e dias cobertos, margem do mês, orçamentos abertos, pedidos com entrega em risco; cada um com a seta contra ontem.
5. **Ontem** — pedidos fechados (quantidade e valor), notas emitidas, entregas feitas e atrasadas, boletos que venceram sem pagamento.
6. **Hoje** — entregas previstas, contas e impostos que vencem, coletas agendadas, ausências já conhecidas.
7. **Semáforo** — só as áreas em amarelo, vermelho ou cinza, com o número-chave. Área verde não é listada ("as outras 9 áreas estão verdes").
8. **Gargalo da jornada** — a etapa destacada, com quantidade, valor e o pedido mais antigo.
9. **Em acompanhamento** — tarefas delegadas que vencem hoje ou já venceram.

Cada linha termina com o link que abre o item no painel. O texto é montado pelo Fator X a partir dos números do painel (ele resume, não inventa número); no rodapé, a hora de corte dos dados. O e-mail leva o mesmo conteúdo. O resumo não leva anexo nem planilha: o detalhe fica no painel.

---

## OKRs da empresa

**Objetivo 1 — Entregar todo pedido antes do evento do cliente.**
- Elevar as entregas antes da data do evento para [SUA META]% dos pedidos.
- Reduzir o tempo total do pedido (formalizado → entregue) para [SUA META] dias.
- Reduzir os pedidos que entram em "entrega em risco" para [SUA META] por mês.

**Objetivo 2 — Crescer com margem.**
- Faturar [SUA META] no trimestre.
- Manter a margem de contribuição em [SUA META]% ou mais.
- Elevar a parcela de orçamentos que viram pedido para [SUA META]%.

**Objetivo 3 — Responder o cliente mais rápido que a concorrência.**
- Reduzir o tempo de primeira resposta para [SUA META] minutos no horário comercial.
- Reduzir o tempo entre o pedido de orçamento e o orçamento enviado para [SUA META] horas.

**Objetivo 4 — Dormir tranquilo com o caixa.**
- Manter os dias de caixa acima de [SUA META] dias em todas as semanas.
- Reduzir o valor vencido há mais de 30 dias para [SUA META]% do faturado a prazo.
- Manter o tempo médio de um item em "Precisa da sua atenção" abaixo de [SUA META] dia(s).

---

## Recortes e níveis

- **Empresa → área → colaborador:** o semáforo e a jornada descem por clique até a pessoa responsável pela etapa. No nível da pessoa, sempre contra a própria meta, o próprio mês anterior e a média do setor — nunca em lista ordenada do melhor para o pior.
- **Cliente e ramo de atividade:** faturamento, orçamentos abertos, pedidos em risco (cooperativas, bancos, agro, saúde).
- **Pedido:** cada número da jornada abre a lista de pedidos da etapa.
- **Vendedor, fornecedor, transportadora, gravadora:** filtros da jornada.
- **Tempo:** hoje · semana · mês · 12 meses · mesmo período do ano anterior.

O filtro escolhido vale para a tela toda e fica visível no topo, para ninguém ler número filtrado achando que é da empresa inteira.

---

## Armadilhas

1. **Lista de atenção que só cresce.** Excesso de avisos ensina a ignorá-los; aviso bom é o que é real, urgente e pede uma ação. Por isso há teto de itens, agrupamento por causa e revisão mensal dos alertas que tocaram sem gerar ação. Corrigir o alerta é melhor do que só afrouxar o limite.
2. **Semáforo "melancia": verde por fora, vermelho por dentro.** Acontece quando a cor é escolhida por quem tem medo de reportar vermelho, ou quando falta dado e a tela assume que está tudo bem. Antídotos: limites definidos antes, cor calculada, cinza para "sem dado", e vermelho tratado como pedido de decisão.
3. **Amarelo eterno.** Área que mora no amarelo deixa de ser lida. Amarelo tem prazo e vira vermelho.
4. **Projeção por regra de três.** "Faturado até hoje ÷ dias decorridos × dias do mês" funciona em negócio de venda diária regular; aqui o faturamento vem em blocos, amarrado às datas de evento, e um pedido grande distorce tudo. A projeção parte da carteira com data de entrega, e sempre em faixa.
5. **Tela que só olha para trás.** Faturamento, margem e caixa confirmam o passado. Sem números que avisam antes (orçamentos abertos, pedidos em risco, dias parados por etapa), o dono descobre o problema quando não dá mais tempo. Regra prática: para cada resultado, um ou dois números que o antecedem.
6. **Muitos números = nenhum.** Uma fonte consultada resume: "se você tem 40 indicadores, você tem zero". A visão geral tem 4 números, 12 cores e 1 gargalo; o resto mora nos painéis de área.
7. **Média da jornada esconde o pedido preso.** A média de dias por etapa fica bonita com 20 pedidos rápidos e 1 parado há 12 dias. O cartão mostra sempre o mais antigo e a contagem dos que passaram do tempo esperado.
8. **Índice composto de "saúde da empresa".** Somar áreas num percentual único (ou "produtividade %") contraria a regra do dono e esconde justamente a área ruim. Cada área tem um número com definição clara.
9. **Confiar na tela com a fonte parada.** Se um sistema parou de atualizar, o número antigo parece atual. Por isso a hora do dado aparece sempre e a área vira cinza quando a fonte atrasa.

---

## Referências de mercado

Tudo abaixo é **referência externa**, não meta.

- **Quantidade de avisos que interrompem:** menos de **5 por semana** por serviço é citado como alvo em desenho de alertas de operação de sistemas; e todo aviso que interrompe deve ser "acionável, urgente e real". Fonte: DevOps Beast (curso de desenho de alertas). É prática de TI, adaptada aqui para avisos de negócio.
- **Três destinos para um alerta:** interromper agora · virar tarefa para o horário comercial · ficar só no painel. Fonte: DevOps Beast. Foi a base da divisão WhatsApp na hora / resumo das 8h / só semáforo.
- **Agrupar e remover alertas:** agrupar alertas da mesma causa, suprimir os dependentes e remover os que disparam sem gerar ação; revisar periodicamente pelos que mais disparam. Fonte: incident.io.
- **Quantos indicadores acompanhar:** revisar **3 a 5** indicadores antecedentes por semana; para cada resultado, **1 a 2** indicadores que o antecedem, 1 de resultado, um dono e um gatilho de decisão. Fonte: Cognativ.
- **Árvore de indicadores:** no topo um resultado (receita, margem, caixa); desce até cada folha ter um dono e uma alavanca; "um nó, uma medida, um dono"; todo indicador com um contrapeso ("melhorar X sem piorar Y"); revisar a estrutura duas vezes por ano e os números toda semana. Fonte: Rubansi.
- **Semáforo com regra escrita:** verde = ninguém de fora age; amarelo = risco que a equipe resolve, com causa, ação e data; vermelho = não entrega sem decisão de fora; a cor geral nunca é melhor que a pior dimensão; sem amarelo permanente. Fonte: TeamBoard.
- **Meta × projeção:** meta é onde se decidiu chegar; projeção é onde se chega se nada mudar; administra-se a diferença, em revisão semanal com data de corte fixa; erro comum é empurrar a projeção para perto da meta. Fonte: Strataflow.
- **Idade do item em andamento:** o tempo que um item está aberto é indicador antecedente (o tempo de ciclo só existe para o que já terminou); item velho no começo do fluxo é risco, a mesma idade perto do fim costuma ser aceitável. Fonte: Scrum.org (Yuval Yeret).
- **Resumo diário executivo:** uma página, leitura de 5 a 15 minutos; começa pelo item mais importante; 3 a 5 itens prioritários e 3 ações; cortar toda linha que não muda o que a pessoa faz nas próximas horas; destacar decisões paradas há mais de 48 horas. Fonte: Otto.
- **Painel em uma tela só e com poucos sinais de alerta:** painel é exibição em tela única para acompanhar o que acontece; entre os erros listados estão "condições de alerta demais", "alertas que não se distinguem" e "falta de contexto" para o número. Fonte: Stephen Few (trecho do documento retornado pela busca; o PDF original não pôde ser lido — a lista completa dos 13 erros **não foi verificada**).

Não foi encontrado, com fonte confiável, benchmark numérico de "quantos itens cabem numa lista de atenção" nem de desenho de painel específico para distribuidoras de brindes. Os limites de 7 itens, 10% de tolerância e 5 dias de amarelo são propostas iniciais, ajustáveis.

---

## Fontes

Páginas lidas na íntegra:
- https://rubansi.com/blog/kpi-trees-connect-metrics-to-the-business/
- https://teamboard.sa/en/resources/rag-status-project-management
- https://www.cognativ.com/research/kpi-design-for-transformation-leading-vs-lagging-indicators/
- https://incident.io/hubs/on-call/dealing-with-alert-fatigue-head-on
- https://devopsbeast.com/courses/observability-fundamentals/observability-in-practice/alert-design
- https://strataflow.co/en/conteudo/sales-forecast-vs-sales-target
- https://www.ottohq.app/blog/executive-daily-briefing
- https://www.scrum.org/resources/blog/4-key-flow-metrics-and-how-use-them-scrums-events
- https://www.thedataschool.co.uk/elnisa-marques/information-dashboard-design-effective-visual-communication-data-stephen-book-review/ (resenha curta; pouco aproveitada)

Consultadas pelo trecho retornado na busca (não lidas na íntegra):
- https://www.scribd.com/document/340374205/Dashboard-Design-WhitePaper-StephenFew-pdf
- https://usfractionalcfo.com/revenue-forecasting-methods-models-and-best-practices/
- https://signoz.io/blog/alert-fatigue/
- https://www.onpage.com/fight-alert-fatigue/
- https://blog.7ai.com/how-to-reduce-alert-fatigue

Tentadas sem sucesso (nada foi usado delas): PDF "Common Pitfalls in Dashboard Design" em perceptualedge.com (ilegível), artigo no Medium sobre painel executivo (acesso negado).
