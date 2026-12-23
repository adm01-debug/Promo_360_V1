# Painel Comunicação

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - 1ª resposta: 15 e 30 min em horário comercial (regra do Zapp); a RN-16 fala em 1 h útil — confirmar qual vale. Não 60 min.
> - O Fuxico só rastreia e-mail enviado; a leitura do Gmail (DD-74) não está construída. O Fator X não está ligado a Zapp, Hello nem e-mail; os resumos existentes estão dentro do Zapp e do Hello.
> - Atendimento real hoje no Whaticket e no celular; telefonia no Bitrix (Q51). Alertas do painel são pedidos ao Zapp, não enviados direto.


Algum cliente ou fornecedor está esperando resposta agora, quem está falando com quem, e o que foi dito e prometido nessas conversas?

Vale para TODOS os colaboradores que falam com cliente ou fornecedor por ligação, WhatsApp ou e-mail da empresa, não só para um setor de atendimento. Mede velocidade, volume, cobertura e conteúdo. Não mede "resolução" nem "encerramento".

Três definições usadas em todo o painel:

- **Conversa:** sequência de mensagens com o mesmo contato sem silêncio maior que 24 horas (valor inicial, ajustável). Passado esse silêncio, a próxima mensagem abre uma conversa nova.
- **Ativa × passiva:** conversa ativa é a que o colaborador iniciou; passiva é a que o cliente ou fornecedor iniciou e o colaborador respondeu. O mesmo vale para ligação (feita × recebida) e e-mail (enviado sem ser resposta × resposta).
- **Tempo contado só no expediente:** todo tempo de resposta conta apenas as horas da escala do colaborador (Fonte da escala: DP). Mensagem que chega às 19h começa a contar às 8h do dia seguinte.

---

## 1. Velocidade — tem cliente esperando?

- **Clientes aguardando agora:** quantas conversas de WhatsApp têm a última mensagem do cliente sem resposta humana, com o tempo de espera de cada uma, da mais antiga para a mais nova. Fonte: Zapp.
- **Tempo de 1ª resposta no WhatsApp:** tempo entre a primeira mensagem do cliente em uma conversa nova e a primeira resposta de uma pessoa (resposta automática não conta), mostrado como mediana e como percentual respondido dentro do alvo. Fonte: Zapp.
- **Tempo de resposta durante a conversa:** mediana do tempo entre cada mensagem do cliente e a resposta seguinte do colaborador, depois da primeira resposta. Mostra quem responde rápido no início e depois some. Fonte: Zapp.
- **Tempo de 1ª resposta por horário e dia da semana:** a mesma medida de 1ª resposta, quebrada por hora do dia e dia da semana, para achar os buracos (almoço, início da manhã, sexta à tarde). Fonte: Zapp.
- **Ligações perdidas e tempo de retorno:** quantas ligações recebidas não foram atendidas (ninguém atendeu ou quem ligou desistiu), quantas foram retornadas e em quanto tempo, e quantas continuam sem retorno. Fonte: Hello.
- **Tempo de resposta de e-mail:** tempo entre o e-mail recebido de cliente ou fornecedor e a resposta enviada na mesma conversa, em mediana e percentual respondido em até 4 horas úteis e em até 24 horas úteis. Fonte: Fuxico.
- **E-mails sem resposta há mais de 24 horas:** lista de e-mails de clientes e fornecedores (não internos, não automáticos) que estão sem resposta há mais de 24 horas úteis, com dono e dias parados. Fonte: Fuxico.

## 2. Volume e esforço — quem fala com quem, e quanto?

- **Ligações feitas:** quantidade por colaborador, para quem (cliente, fornecedor, transportadora ou número não identificado), duração de cada uma e tempo total falado no dia. Fonte: Hello, cruzado com o cadastro do Singu.
- **Ligações recebidas:** quantidade por colaborador, de quem, duração, e quantas foram atendidas × perdidas. Fonte: Hello, cruzado com o Singu.
- **Mensagens e conversas ativas × passivas:** quantas conversas o colaborador iniciou e quantas respondeu no período, e a proporção entre as duas, por pessoa. Fonte: Zapp.
- **E-mails enviados e recebidos:** quantidade por colaborador, separando clientes, fornecedores e internos. E-mail interno só é contado: não é lido nem resumido. Fonte: Fuxico.
- **Conversas simultâneas:** maior número de conversas de WhatsApp abertas ao mesmo tempo por colaborador em cada hora do dia. Serve para ver sobrecarga, não para cobrar. Fonte: Zapp.
- **Ligações tentadas sem sucesso:** quantas ligações feitas não foram atendidas pelo outro lado ou duraram menos de 20 segundos, por colaborador. Separa esforço de conversa de verdade. Fonte: Hello.
- **Mensagens fora do expediente:** quantas mensagens, ligações e e-mails o colaborador enviou ou atendeu fora da escala dele, por pessoa e por semana. Fonte: Zapp, Hello, Fuxico e escala do DP.

## 3. Carteira — algum cliente ficou sem contato?

- **Clientes sem contato há X dias:** quantos clientes ativos da carteira não tiveram nenhum contato real (ligação atendida, conversa com resposta ou e-mail individual) nos últimos 30, 60 e 90 dias, com o valor comprado por cada um nos últimos 12 meses. Disparo em massa não conta. Fonte: Singu, com Zapp, Hello e Fuxico.
- **Dias desde o último contato:** para cada cliente, quantos dias se passaram desde o último contato real, e quem fez. Fonte: Singu.
- **Contatos por cliente:** quantos contatos reais cada cliente teve no mês, por canal, comparado ao mês anterior. Fonte: Singu.
- **Canal preferido do cliente:** por qual canal o cliente mais inicia conversa e mais responde (WhatsApp, telefone ou e-mail). Fonte: Singu, com Zapp, Hello e Fuxico.
- **Clientes atendidos por uma pessoa só:** quantos clientes relevantes só falaram com um único colaborador nos últimos 6 meses. Se essa pessoa sai ou adoece, o cliente fica órfão. Fonte: Singu.
- **Contatos sem cadastro:** quantas conversas e ligações foram com números ou e-mails que não estão ligados a nenhum cliente ou fornecedor cadastrado. Sem isso, todos os outros números da carteira ficam subestimados. Fonte: Zapp, Hello, Fuxico e Singu.

## 4. Conteúdo — o que foi dito e prometido?

Tudo nesta família vem de resumos feitos por IA sobre conversas com clientes e fornecedores. Cada item abre a conversa original no sistema dono, para conferência.

- **Resumo diário por colaborador:** um parágrafo por pessoa com o que ela tratou no dia com clientes e fornecedores, em ligações, WhatsApp e e-mail: assuntos, pedidos envolvidos, pendências que ficaram. Fonte: Fator X, sobre Zapp, Hello e Fuxico.
- **Resumo sob demanda por cliente ou conversa:** ao clicar em um cliente, pedido ou conversa, o histórico resumido do que foi combinado, por ordem de data. Fonte: Fator X.
- **Promessas e pendências abertas:** compromissos que o colaborador assumiu na conversa ("mando o orçamento até amanhã", "confirmo o prazo hoje"), com responsável e data prometida, e quantos passaram da data sem que uma mensagem posterior cumpra o combinado. Fonte: Fator X.
- **Reclamações detectadas:** conversas em que o cliente reclama de prazo, qualidade, preço ou atendimento, com o trecho que motivou a marcação e o pedido ligado. Fonte: Fator X, com Champions.
- **Temas do período:** do que os clientes mais falaram (orçamento novo, posição de pedido, arte, atraso, boleto, troca), em quantidade de conversas por tema. Fonte: Fator X.
- **Objeções na venda:** motivos citados pelo cliente para não fechar (preço, prazo, produto indisponível, concorrente), por quantidade de conversas. Fonte: Fator X, com Gifts.
- **Tom da conversa:** marcação de conversas com sinal de irritação ou urgência do cliente. É um indício para o dono abrir a conversa, não uma nota. Fonte: Fator X.

## 5. Conversão — conversa vira orçamento e pedido?

- **Contato → orçamento → pedido, por canal:** de cada 100 conversas novas iniciadas por clientes em cada canal, quantas geraram orçamento e quantas geraram pedido, em quantidade e valor. Fonte: Zapp, Hello e Fuxico, com Gifts e Champions.
- **Tempo do primeiro contato ao orçamento enviado:** horas úteis entre a primeira mensagem do cliente pedindo preço e o envio do orçamento. Fonte: Zapp, Hello ou Fuxico, com Gifts.
- **Follow-up de orçamento feito ou não:** dos orçamentos enviados, quantos tiveram pelo menos um contato do vendedor depois do envio, em até 2 dias úteis, e quantos não tiveram nenhum. Fonte: Gifts, com Zapp, Hello e Fuxico.
- **Orçamentos parados sem retorno:** orçamentos em aberto em que o último contato foi nosso e o cliente não respondeu há mais de X dias, em quantidade e valor. Fonte: Gifts e Singu.
- **Conversão por velocidade:** taxa de orçamento que vira pedido, separada por faixa de tempo de 1ª resposta (até 10 min, até 1 h, até 4 h, mais que isso). Mostra, com dado nosso, quanto a demora custa. Fonte: Zapp, Gifts e Champions.
- **Proposta aberta por link:** das propostas enviadas com link rastreável, quantas foram abertas e quantas vezes. Vale só para link clicado, não para "e-mail aberto" (ver Armadilhas). Fonte: Gifts.

## 6. Fornecedores e transportadoras — eles respondem a tempo?

- **Tempo de resposta do fornecedor a cotação:** horas úteis entre o pedido de preço ou de disponibilidade e a resposta do fornecedor, em mediana por fornecedor. Fonte: Supply, com Zapp e Fuxico.
- **Pedidos de posição sem resposta:** quantas perguntas nossas a fornecedor, gravadora externa ou transportadora ("quando embarca?", "onde está a carga?") estão sem resposta há mais de 4 horas úteis. Fonte: Zapp e Fuxico, com Supply e Loggi.
- **Nosso tempo de resposta ao fornecedor:** mediana do tempo que nossa equipe leva para responder fornecedor e transportadora. Demora nossa também atrasa o pedido. Fonte: Zapp e Fuxico.
- **Contatos por pedido de compra:** quantas mensagens e ligações foram necessárias por pedido de compra, por fornecedor. Fornecedor que exige muita cobrança custa tempo da equipe. Fonte: Supply, com Zapp, Hello e Fuxico.
- **Reclamações nossas ao fornecedor:** conversas em que a nossa equipe reclama de atraso, erro ou falta, por fornecedor. Fonte: Fator X, com Supply.

---

## Na tela de entrada

1. **Clientes aguardando agora** (quantidade e maior espera). É o único número em que agir neste minuto salva um pedido.
2. **Tempo de 1ª resposta de hoje** (mediana e percentual dentro do alvo), comparado à semana passada. É a medida que o dono definiu para atendimento.
3. **Ligações perdidas sem retorno.** Quem liga e não é atendido costuma não ligar de novo.
4. **E-mails de clientes sem resposta há mais de 24 horas.** O pedido é formalizado por e-mail; e-mail parado é pedido parado.
5. **Promessas vencidas e reclamações detectadas hoje.** É onde a IA mostra o que nenhum contador mostra.
6. **Clientes da carteira sem contato há mais de 60 dias,** com o valor que compraram no último ano. É a venda que se perde em silêncio.

Volume (quantas ligações, quantas mensagens) fica de fora da tela de entrada de propósito: é contexto para entender os outros números, não sinal para agir.

## Alertas

Crítico (WhatsApp na hora):

- **Cliente aguardando 1ª resposta há mais de 60 minutos dentro do expediente.** Limite inicial: 60 min.
- **Ligação perdida de cliente sem retorno há mais de 2 horas úteis.** Limite inicial: 2 h.
- **Reclamação detectada em cliente com pedido em andamento.** Limite inicial: qualquer uma.
- **Promessa com data vencida ligada a prazo de entrega ou a orçamento com evento marcado.** Limite inicial: venceu a data e não houve mensagem posterior.

Resumo diário das 8h:

- **E-mails de clientes e fornecedores sem resposta há mais de 24 horas úteis.**
- **Orçamentos enviados sem nenhum follow-up em 2 dias úteis.**
- **Clientes ativos sem contato há mais de 60 dias** (a lista, ordenada pelo valor comprado).
- **Fornecedor sem responder cotação ou posição há mais de 24 horas úteis.**
- **Colaborador com mais de 8 conversas simultâneas por mais de 1 hora** (sinal de sobrecarga).
- **Colaborador com mensagens fora do expediente em 3 ou mais dias da semana** (sinal de sobrecarga e de risco trabalhista).
- **Mais de 10% das conversas do dia com contatos sem cadastro.**

Todos os limites são valores iniciais, ajustáveis.

## OKRs

**Objetivo 1 — Nenhum cliente esperando.**
- Responder [SUA META]% das conversas novas de WhatsApp em até [SUA META] minutos, dentro do expediente.
- Retornar [SUA META]% das ligações perdidas em até [SUA META] minutos.
- Reduzir os e-mails de clientes sem resposta há mais de 24 horas para [SUA META] por dia.

**Objetivo 2 — Orçamento rápido e acompanhado.**
- Reduzir o tempo do primeiro contato ao orçamento enviado para [SUA META] horas úteis.
- Fazer follow-up em [SUA META]% dos orçamentos em até 2 dias úteis.

**Objetivo 3 — Carteira inteira em contato.**
- Reduzir os clientes ativos sem contato há mais de 60 dias para [SUA META]% da carteira.
- Reduzir os contatos sem cadastro para [SUA META]% das conversas.

**Objetivo 4 — O que se promete, se cumpre.**
- Reduzir as promessas vencidas para [SUA META] por semana.
- Reduzir as reclamações detectadas por 100 pedidos para [SUA META].

## Recortes e níveis

- **Níveis:** empresa → departamento → colaborador. No nível colaborador, cada pessoa aparece contra a própria meta, o próprio mês anterior e a mediana do setor. Não há lista ordenada do melhor ao pior.
- **Canal:** WhatsApp, telefone, e-mail.
- **Com quem:** cliente, fornecedor, transportadora, gravadora externa, interno (só contagem), não identificado.
- **Sentido:** ativa × passiva.
- **Tempo:** agora, hoje, semana, mês; hora do dia e dia da semana; dentro × fora do expediente.
- **Cliente:** cliente, ramo de atividade, faixa de valor comprado, vendedor dono da carteira.
- **Pedido e orçamento:** cada conversa ligada ao orçamento ou pedido de que trata.
- **Fornecedor:** por fornecedor e por pedido de compra.
- **Tema:** assunto classificado pela IA.

## Armadilhas

1. **Média esconde a espera longa, e relógio corrido pune quem não devia.** Um cliente que esperou 6 horas some em uma média de 4 minutos. Use mediana e percentual dentro do alvo, e mostre sempre a lista dos casos fora do alvo. Conte só o tempo dentro da escala do colaborador: mensagem das 22h respondida às 8h05 é resposta em 5 minutos. Resposta automática ("olá, já vamos atender") não é 1ª resposta.

2. **Volume não é resultado, e número cobrado é número fabricado.** Quando quantidade de ligações ou de mensagens vira alvo, a equipe aprende a produzir a quantidade: ligações curtas, mensagens quebradas em três, "bom dia" para a carteira inteira. Por isso volume fica como contexto, sem meta e sem placar, e o contato só conta na carteira se for real (ligação atendida, conversa com resposta). A regra do dono de não medir "encerramento" protege do mesmo problema: quem é cobrado por encerrar, encerra cedo.

3. **Resumo, promessa e tom vêm de IA: são indício, não fato.** A pesquisa sobre esse tipo de ferramenta trata próximos passos e objeções como as extrações mais confiáveis, e sentimento como a menos confiável. Todo item da família 4 precisa mostrar o trecho que o gerou e abrir a conversa original. Nenhuma advertência ou cobrança deve sair só do resumo. Antes de confiar, compare por duas semanas uma amostra de resumos com as conversas reais.

4. **"E-mail aberto" não quer dizer que o cliente leu.** Programas de e-mail (o da Apple é o mais conhecido) carregam as imagens sozinhos, o que marca como aberto um e-mail que ninguém abriu; e outros bloqueiam a imagem, o que marca como não aberto um e-mail lido. Rastreie o clique no link da proposta e a resposta do cliente, nunca a abertura.

5. **O painel só pode ler o que é da empresa, com aviso prévio, e só o necessário.** O que a pesquisa jurídica mostra:
   - E-mail corporativo: o Tribunal Superior do Trabalho (TST) admite o monitoramento desde 2005 (processo RR-613/2000), quando é ferramenta de trabalho e o controle é "moderado, generalizado e impessoal"; em 2020 (RR 1347-42.2014.5.12.0059) confirmou que a prova obtida assim é lícita.
   - E-mail pessoal e WhatsApp pessoal: não. Em 2022 o TST limitou até a quebra judicial de e-mail pessoal aos dados de registro (data, hora, contas), sem conteúdo. Em 2026 (1ª Turma, RR 1000119-34.2021.5.02.0322) anulou uma justa causa porque a empresa leu o WhatsApp pessoal da empregada aberto no computador da empresa: "não é dado ao empregador ler conversas privadas de seus empregados sem autorização". Consequência prática: o painel só enxerga números de WhatsApp, ramais e contas de e-mail que são da empresa e geridos por ela. Conversa pessoal em equipamento da empresa fica fora.
   - Base legal na Lei Geral de Proteção de Dados (LGPD): consentimento do empregado é base fraca, porque ele não tem liberdade real de recusar. As bases usadas são execução do contrato de trabalho, exercício regular de direito e legítimo interesse, este com avaliação escrita de finalidade, necessidade e equilíbrio. O termo de ciência que o dono já exige cumpre o dever de transparência; ele informa, não "autoriza". A Autoridade Nacional de Proteção de Dados (ANPD), em seu guia de legítimo interesse, dá como exemplo de tratamento NÃO admitido o software que registra tudo o que o empregado digita e usa a webcam para medir produtividade.
   - Ligação gravada e resumida: exige aviso prévio a quem trabalha e a quem está do outro lado da linha, finalidade definida e prazo de guarda; gravação oculta tende a ser prova ilícita. Não encontrei orientação oficial da ANPD específica sobre resumo de chamada por IA: tratar como NÃO VERIFICADO e validar com advogado antes de ligar.
   - A regra já decidida (resumo só de conversas com clientes e fornecedores; e-mail interno só contado) é exatamente o que o princípio da necessidade pede. Mantenha.

6. **Medir fora do expediente serve para proteger, não para cobrar.** A Súmula 428 do TST diz que dar celular ao empregado não gera, por si só, sobreaviso; mas há condenações por horas extras e por dano moral quando a empresa exige resposta ou cobra meta por WhatsApp fora do horário. O painel não deve mostrar "tempo de resposta fora do expediente" como desempenho, nem gerar alerta que leve o gestor a cobrar resposta à noite. O indicador de mensagens fora do expediente existe para enxergar sobrecarga e passivo trabalhista.

## Referências de mercado

Referência externa, não meta. Quase todas vêm de pesquisas com pedidos de contato pela internet, feitas por empresas que vendem ferramentas de atendimento; use como ordem de grandeza.

- **Tempo de resposta a um novo contato, empresas brasileiras (maioria B2B):** 12,2% respondem em menos de 10 minutos; 21,7% entre 11 e 60 minutos; 32,9% em algumas horas; 15,5% em mais de um dia; 17,8% não sabem. Pesquisa Ramper com mais de 1.900 empresas, citada pelo Canaltech.
- **Efeito da demora:** empresas que tentaram contato em até 1 hora tiveram quase 7 vezes mais chance de qualificar o contato do que as que esperaram mais uma hora; a média de resposta entre 2.241 empresas americanas foi de 42 horas (Oldroyd, McElheran e Elkington, Harvard Business Review, 2011). A chance de qualificar cai cerca de 21 vezes entre responder em 5 e em 30 minutos (estudo InsideSales/Oldroyd). Números citados por fonte secundária (Capstone Outreach); o artigo original da HBR não abriu os dados na página consultada.
- **Setor de brindes (EUA):** distribuidores associados à ASI relatam alvo de 30 minutos a 1 hora para responder pedido de orçamento, mesmo que só confirmando o recebimento; 47% dos compradores B2B colocam "conseguir orçamento e resposta com facilidade" acima de outros fatores, inclusive preço (pesquisa KLA Partners citada pela ASI, 2015). Não encontrei pesquisa da ASI ou da PPAI que meça o tempo de orçamento esperado pelo comprador.
- **Resposta de e-mail:** em 16 bilhões de e-mails de 2 milhões de pessoas, metade das respostas saiu em até 47 minutos e cerca de 90% em até um dia; quem recebe mais e-mails responde a uma fração menor deles (USC e Yahoo Labs, 2015; os tempos vêm da cobertura de imprensa do estudo).
- **Ligações não atendidas:** em centrais de atendimento, 5% a 8% de chamadas abandonadas é o intervalo típico (Geckoboard, TechTarget); pesquisa ContactBabel 2024 com 225 centrais: média 8,4%, mediana 6,0% (citado por Ainora). Em pequenas empresas sem central, compilação de dados de fornecedores aponta de 25% a 60% de ligações não atendidas, com definições diferentes entre as fontes (PCN, 2026) — direção, não medida.
- **Conversas simultâneas:** mediana de 2,4 conversas de chat ao mesmo tempo por atendente (relatório Velaro 2026, dado de fornecedor).
- **Frequência de contato por importância do cliente:** exemplo de régua — clientes principais: último contato real há no máximo 7 dias; intermediários: 14 a 21 dias; demais: 30 a 45 dias (Umbrex). Não é pesquisa de mercado, é modelo de consultoria.
- **Follow-up:** em estudo de cliente oculto com empresas B2B, cada contato recebeu em média 1,45 tentativa de ligação e 1,56 e-mail, e 13% nunca tiveram retorno (Belkins, citado em busca). O número popular "80% das vendas exigem 5 follow-ups" não tem estudo confiável por trás: não usar.

## Fontes

Páginas lidas:

- https://canaltech.com.br/marketing/so-12-das-empresas-respondem-primeiro-contato-do-cliente-diz-estudo-214488/
- https://www.capstoneoutreach.com/speed-to-lead
- https://pcnanswers.com/missed-call-revenue-study/
- https://umbrex.com/resources/company-analysis/sales/account-touch-frequency/
- https://members.asicentral.com/news/newsletters/promogram/september-2015/counselor-commentary-the-need-for-speed/
- https://arxiv.org/abs/1504.00704
- https://www.conjur.com.br/2022-out-09/tst-limita-quebra-sigilo-mail-pessoal-empregado/
- https://www.conjur.com.br/2022-out-11/rony-vainzof-data-loss-prevention-justica-trabalho2/
- https://www.conjur.com.br/2026-jul-20/acesso-indevido-a-whatsapp-e-prova-invalida-para-justa-causa/
- https://www.migalhas.com.br/depeso/327743/impactos-da-lgpd-no-monitoramento-de-empregados
- https://ambitojuridico.com.br/monitoramento-de-empregados-e-lgpd-quais-sao-os-limites/
- https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_legitimo_interesse.pdf (Exemplo 7)
- https://hbr.org/2011/03/the-short-life-of-online-sales-leads (página consultada sem os dados do estudo)

Encontradas nas buscas (dado tirado do trecho mostrado pela busca, página não lida inteira):

- https://blog.sendspark.com/speed-to-lead-b2b-sales
- https://ainora.lt/blog/customer-hold-time-statistics-abandonment-2026
- https://www.geckoboard.com/resources/kpi-examples/call-abandonment-rate/
- https://www.techtarget.com/news/How-to-calculate-abandoned-call-rate-for-a-contact-center/856016/
- https://v20.velaro.com/blog/live-chat-benchmarks-2026.html
- https://www.livechat.com/success/first-response-time-live-chat/
- https://belkins.io/blog/sales-follow-up-statistics.md
- https://www.usecarly.com/blog/sales-follow-up-statistics/
- https://www.smithsonianmag.com/smart-news/computer-scientists-looked-16-billion-emails-and-here-what-they-learned-180954971/
- https://www.weforum.org/stories/industries-in-depth/9-facts-about-the-way-we-use-email/
- https://postmarkapp.com/blog/how-apples-mail-privacy-changes-affect-email-open-tracking
- https://www.twilio.com/en-us/blog/insights/apple-mail-privacy-protection
- https://mailchimp.com/help/apple-privacy-faq/
- https://www.ibm.com/think/topics/conversation-intelligence
- https://blog.hubspot.com/sales/call-intelligence-software
- https://learn.microsoft.com/dynamics365/sales/view-and-understand-call-summary
- https://www.zendesk.com/blog/sales/sales-performance-metrics/activity-metrics-killing-sales/
- https://customerthink.com/on-measures-metrics-kpis/
- https://jus.com.br/artigos/12881/o-monitoramento-do-e-mail-corporativo-e-a-restricao-a-privacidade-do-empregado
- https://www2.senado.leg.br/jspui/bitstream/id/61648/1/noticia.htm
- https://www.migalhas.com.br/quentes/374647/tst-impoe-limites-para-quebra-de-sigilo-de-e-mail-pessoal-de-empregado
- https://www.migalhas.com.br/depeso/378390/whatsapp-web-qual-o-limite-do-controle-de-uso-pelos-colaboradores
- https://www.migalhas.com.br/quentes/379994/empresa-e-condenada-por-ler-conversas-de-whatsapp-de-trabalhador
- https://ambitojuridico.com.br/a-empresa-pode-gravar-audio-dos-funcionarios/
- https://jus.com.br/artigos/29724/monitoramento-de-empregados-a-luz-da-lei-do-sac-servico-de-atendimento-ao-consumidor
- https://www.migalhas.com.br/depeso/320755/whatsapp-e-jornada-de-trabalho
- https://conexaotrabalho.portaldaindustria.com.br/noticias/detalhe/trabalhista/-geral/tst-nao-configura-sobreaviso-o-simples-uso-de-celular-pelo-empregado/
- https://www.migalhas.com.br/quentes/413701/banco-pagara-hora-extra-a-superior-por-uso-de-celular-no-fim-de-semana
- https://www.abcdacomunicacao.com.br/pesquisa-revela-que-apenas-12-das-empresas-respondem-o-primeiro-contato-de-um-potencial-cliente-em-menos-de-10-minutos/
- https://planergy.com/blog/vendor-management-kpis/
- https://automa.net/blog/2836/spare-parts-supplier-performance-kpis
- https://www.ppai.org/media-hub/ppai-research-distributors-balancing-speed-and-creativity-for-end-buyer-priorities/
