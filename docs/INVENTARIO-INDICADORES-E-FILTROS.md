# Promo 360 — inventário de indicadores, OKRs, filtros e alertas

Levantamento feito em 24/12/2026 sobre: a conversa do projeto (23 e 24/12; horários em UTC), `Promo_360_V1` na `main` (commit 068fb7a) e `_docs/Promo_360`. Contagens e listas das seções 4, 5 e 6 foram geradas por programa a partir das fichas e do catálogo. "Qn" = número da pergunta respondida na conversa. Caminhos sem prefixo são do repositório `~/projetos/Promo_360_V1`. O que está no banco foi lido no código das migrations; não consultei o banco de produção.

## 1. Resumo

- **Indicadores:** 719 = 77 números de entrada (os que abrem o painel) + 642 de detalhe, organizados em 98 famílias/perguntas.
- **Painéis:** 13. **OKRs:** 109 linhas escritas, nos 13 painéis, quase todas sem a meta preenchida; não aparecem na tela.
- **Alertas:** 274 (85 na hora, 145 no resumo das 8h, 10 só no painel, 34 dependem da situação). Só 4 estão ligados a um indicador no banco.
- **Filtros/recortes:** 20 definidos (seção 3). Hoje só 1 muda número de verdade: o período "Este mês" (e ainda não há dado para mostrar).
- **Situação dos dados:** só Gravação e Sistemas estão "liga em parte"; os outros 11 painéis aguardam implantação. Na última verificação registrada (24/12), nenhuma fonte estava ligada.
- **Principais lacunas:** não há botão para descer a departamento/pessoa; "semana" e "hoje" existem só no banco e "mês anterior/trimestre/ano" só na tela; comparação entre pessoas, ficha do colaborador, linha do dia e linha do pedido não foram construídas; OKRs, metas e administração não têm tela.

## 2. O que você pediu, nas suas palavras (ordem da conversa)

- **23/12 11:13** — "vamos criar um sistema com alguns dashboards para uma gestão 360º da Promo Brindes - nesses dashboards vamos ter o resumo de tudo que esta acontecendo em tempo real - esse sistema sera de uso exclusivo do diretor"
- **23/12 11:29** — "q5 - separe operações em 4 (compras, estoque, gravação, logística)"
- **23/12 11:30** — "sentinela e visão precisam integrar as informações do painel"
- **23/12 11:31** — "q6 - cada sistema alimenta os indicadores do dashboard"
- **23/12 11:32** — "q7 - opções de visualização global e detalhista"
- **23/12 11:33** — "q8 - eu usuario master, mas posso criar usuario que tenha acesso tb"
- **23/12 11:34** — "q9 - sim alerta por whatsapp e email"
- **23/12 11:35** — "q13 - informações globais e detalhadas"
- **23/12 11:44** — "preciso de qts ligações cada colaborador realizou, pra quem, qto tempo? qts ligações recebeu, de quem, preciso de tempo de resposta no whatsapp, preciso de qts mensagens ativas e qts mensagen passivas - preciso de resumos de mensagens, resume de ligações - qts orçamentos enviados, qts fechados, ticket médio por vendedor, por cliente, por ramo de atividade, preciso de qts emails enviados, qts emails recebidos, resumos dos emails, preciso de tempo de atuação no computador, preciso de margem de lucro de cada vendedor, de cada produto que foi vendido, de cada venda do pedido, de cada cliente, precisdo de custo de frete externo, custo de frete interno por produto, por pedido, preciso de resumos de todas as despesas e custos em geral, preciso de impostos pagos, preciso de ia preditiva de vendas, de impostos a pagar, de contas a pagar."
- **23/12 11:46** — "Q31 - SIM - PODEMOS TER POR COLABORADOR, POR DEPARTAMENTO, PELA EMPRESA TODA E ASSIM POR ADINATE"
- **23/12 11:47** — "EM RELAÇÃO AOS COLABORADORES, PRECISO SABER QUEM FALTOU, QUEM ESTA DE ATESTADO E QUAL O MOTIVO DO ATESTADO E UM RESUMO DESSE COLABOR NA EMPRESA TB"
- **23/12 11:48** — "PRECISO SABER QUEM CHEGOU ATRASADO E QUEM CHEGOU NO HORÁRIO, COM ALERTAS E TUDO MAIS"
- **23/12 11:48** — "PRECISO SABER DA PRODUTIVIDADE INDIVIDUAL DE CADA UM EM CADA SETOR"
- **23/12 11:49** — "CRUZAMENTO DE DADOS VISION, SENTINELA, E TAREFAS DELEGADAS"
- **23/12 11:49** — "PRECISO DO TEMPO QUE A PESSOA SAIU DA ESTAÇÃO DE TRABALHO DELA OU DO SETOR DELA"
- **23/12 11:50** — "Q34 - DE CADA EMAIL DE CADA COLABORADOR, NOSSO ECOSSIETMA PERMITE ISSO?"
- **23/12 11:57** — "q22 - preciso de mais dados kpis, okrs, etc - me ajude a melhorar pesquise sobre!"
- **23/12 11:59** — "q22 agora ficou top, aprovado!"
- **23/12 12:00** — "consegue melhorar todos os paineis para ficarem nesse padrão do q22"
- **23/12 12:14** — "q49 - por pessoa, por posto, por departamento, etc"
- **23/12 12:15** — "Q29 e Q30 — período padrão e quem ajusta metas e limites de alerta. - criar admin para isso"
- **23/12 13:20** — "q50 - somente eu e dev"
- **23/12 13:41** — "q27 - temos que ter alertas de risco de furto, de susencia do setor"
- **23/12 13:42** — "q54 - juntos e separados, eu escolho como ver"
- **23/12 13:44** — "q41 - preciso de saber dados de cada pessoa e comparativos dela com outros colaboradores"
- **23/12 14:18** — "q59 - ter um admin para gerenciar essa informação de acordo com cargo e setor, etc"
- **23/12 14:18** — "q60 - ter local para gerenciar essa informação"
- **23/12 14:20** — "q63 - eu e coordenador do setor e coordenador de RH"
- **24/12 03:35** — "procure todos as informações que consideramos relevantes e todos indices (kpis, okrs, etc) que definimos que estaria nos dashboards, procure tb os tipos de filtros que definimos, por pessoa, departamento, etc"

## 3. Filtros e recortes definidos

Situação: **funciona** (está na tela e muda o número) · **tela sem efeito** (há o controle, mas não filtra ou não calcula) · **só banco** (estrutura pronta, sem controle na tela) · **só papel**.

| # | Filtro / recorte | Onde vale (definição) | Situação | Evidência |
|---|---|---|---|---|
| F01 | Empresa emissora: juntas ou separadas, escolhida no topo (Q54) | Todo número financeiro, fiscal e de vendas. Orçamento não tem empresa; ela nasce quando o pedido fecha (Q65/Q90) | tela sem efeito: só a opção "Todas as empresas" | `src/design/SeletorEmpresa.tsx:14`; `src/casca/Casca.tsx:67` não envia a lista; `nucleo.empresa_emissora` sem carga (`supabase/migrations/20261223190100_nucleo_estrutura.sql:17`) |
| F02 | Período "Este mês" (padrão, contra mês anterior e meta — Q29) | Todos os painéis | funciona no detalhe; os números de entrada ignoram o seletor | `src/dados/useRecorte.ts:10`; `src/dados/useIndicadores.ts:47`; `api.entrada` sem período (`supabase/migrations/20261225102400_api_motor.sql`, função `api.entrada`) |
| F03 | Período "Mês anterior", "Este trimestre", "Este ano" (Q29) | Todos | tela sem efeito: o botão existe, o banco não calcula ("aguardando implantação") | `src/dados/useRecorte.ts:11-13`; `src/dados/useIndicadores.ts:46-47,164` |
| F04 | Período "Hoje" e "Esta semana" (Q29) | Todos | só banco: não há botão | `supabase/migrations/20261225100700_medida_comparacao.sql:45-61` |
| F05 | Período padrão ajustável pelo dono (Q29/Q30) | Administração | só banco (parâmetro `periodo.padrao`); sem tela | `supabase/migrations/20261223192500_carga_decisoes_do_dono.sql`; `src/administracao/Administracao.tsx` só explica |
| F06 | Comparação contra mês anterior e contra a meta (Q29) | Todos os números | só banco calcula; sem dado e sem meta a tela mostra "[SUA META]" | `20261225100700_medida_comparacao.sql:66,138`; `src/paineis/MoldeDePainel.tsx` |
| F07 | Global × detalhado (Q7, Q13) | Todos; Sentinela e Visão citados em Q13 | funciona em parte: entrada + famílias com tabela; não há botão "global/detalhista" (foi substituído pelos níveis da Q31) | `src/paineis/MoldeDePainel.tsx:179` |
| F08 | Nível empresa (consolidado) | Todos | funciona (é o que a tela mostra) | `src/dados/useRecorte.ts:18` |
| F09 | Nível departamento / setor / equipe (Q31) | Painéis 1 a 4, 6 a 13 (ver quadro abaixo) | só banco + endereço da página: não há botão para escolher nem para descer | `useRecorte.ts:74` (`descer`) não é chamado por nenhuma tela; `Topo.tsx:106-111` |
| F10 | Nível colaborador / pessoa / vendedor / operador / comprador (Q31, Q41) | Quase todos. Visão: só presença e tempo fora. Só quem tem permissão sensível vê | só banco + endereço: sem seletor de pessoa | `supabase/migrations/20261225100200_medida_recorte.sql:33-50`; `api.indicadores` recusa sem permissão (`20261225102400_api_motor.sql:129-131`) |
| F11 | Unidade (Rio Verde / São Paulo) | Operação (proposta minha na conversa; o dono não pediu) | só banco | `20261223190100_nucleo_estrutura.sql:84-86`; `medida.recorte.unidade` |
| F12 | Cliente | Comercial, Rentabilidade, Gravação, Compras | só banco | coluna `cliente` em `medida.recorte`; a tela não envia (`useIndicadores.ts:130`) |
| F13 | Ramo de atividade do cliente (dono 11:44) | Comercial, Rentabilidade, Gravação | só banco | coluna `ramo`; idem |
| F14 | Produto / categoria / material | Rentabilidade, Compras, Estoque, Gravação | só banco (só "produto") | coluna `produto`; idem |
| F15 | Fornecedor e tipo de fornecedor | Compras, Estoque | só papel | `docs/paineis/05-compras.md:55` |
| F16 | Pedido (margem, frete, linha do pedido — Q42) | Rentabilidade, Logística, Gravação | só papel | `docs/paineis/complementos/42-cruzamento-linha-do-dia.md`, seção 2.6 |
| F17 | Posto, cargo e função; turno/escala (Q49, Q59, Q60, Q61) | Pessoas, Visão, comparação | só banco como cadastro (regra por cargo/setor, escala); nenhum filtro na tela; sem tela de cadastro | `supabase/migrations/20261223192300_config_regra_posto.sql`; `20261223190400_nucleo_escala.sql` |
| F18 | Canal, técnica, máquina, transportadora, rota/UF, câmera/zona, sistema, gravidade, horário/dia | Específicos de cada painel (quadro abaixo) | só papel (aparecem como nome de indicador, não como filtro) | `docs/paineis/NN-*.md`, seção "Recortes e níveis" |
| F19 | Comparação entre pessoas: posição, média, melhor, lista ordenável, lado a lado de 2 a 4 (Q41) | Grupo padrão: mesma função/setor, ou empresa toda; mínimo 5 pessoas e 20 registros | só papel/protótipo: componente existe no catálogo de design e não está ligado; chave jurídica desligada | `src/design/ComparacaoLadoALado.tsx:48`; `src/design/catalogo/Catalogo.tsx:512`; `20261223192200_config_chave.sql:52` |
| F20 | Linha do dia da pessoa e linha do pedido (Q42) | Pessoas, Visão geral | só papel; chave `linha_do_dia_individual` desligada | `20261223192200_config_chave.sql:51`; `src/design/LinhaDoDia.tsx` não usado em painel |

Na tela também há: ordenar colunas da tabela (`src/design/TabelaIndicadores.tsx:75`), "Ir para o painel" (é navegação, não filtro), tema claro/escuro e a chave de dados de exemplo.

### 3.1 Quem pode ver (privacidade)

- **Dono (master):** tudo. **Outros usuários:** só os painéis liberados (Q14). **Desenvolvedor:** administração e Sistemas; nunca Rentabilidade nem dado sensível (Q73). Usuário nasce no Departamento Pessoal (Q52), com exceção provisória (Q76).
- **Rentabilidade e margem:** só o dono e o Coordenador Comercial (Q53); margem marcada como sensível no banco (`20261225100300_medida_valor_atual.sql:11-12`).
- **Salário, advertências e motivo médico:** só o dono.
- **Desligado até o advogado (8 chaves, só o dono liga — Q74):** onde a pessoa esteve, reconhecimento facial, tempo fora por pessoa, tela e teclas do Sentinela, resumo das ligações por IA, linha do dia individual, comparação entre pessoas, Sentinela por pessoa.
- **Acesso:** sempre com confirmação em duas etapas; leitura de dado sensível fica registrada.

Quem vê, painel a painel (texto da ficha):

- **1. Visão geral:** O dono, que é o usuário master. Outros colaboradores só se o dono liberar, com confirmação em duas etapas e registro de acesso (Q8, Q14, Q52). O número de margem desta tela precisa seguir a restrição da Q53 (ver divergências).
- **2. Comercial:** O dono; outros colaboradores só se o dono liberar (Q8, Q14). Os números de margem, custo e piso deste painel ficam só para o dono e o Coordenador Comercial; o vendedor não vê custo (Q53). O comparativo entre pessoas só aparece para quem o dono liberar (Q41).
- **3. Rentabilidade:** Só o dono e o Coordenador Comercial, sem liberação para outros usuários (Q53). O vendedor não vê custo nem margem.
- **4. Financeiro:** O dono; outros colaboradores só se o dono liberar, com confirmação em duas etapas e registro de acesso (Q8, Q14). A margem do mês que aparece aqui precisa seguir a restrição da Q53 (ver divergências).
- **5. Compras:** O dono (usuário master). Outros colaboradores só enxergam este painel se o dono liberar; todo usuário nasce no cadastro do Departamento Pessoal, entra com confirmação em duas etapas e tem o acesso registrado.
- **6. Estoque:** O dono (usuário master). Outros colaboradores só enxergam este painel se o dono liberar; todo usuário nasce no cadastro do Departamento Pessoal, entra com confirmação em duas etapas e tem o acesso registrado.
- **7. Gravação:** O dono (usuário master). Outros colaboradores só enxergam este painel se o dono liberar; todo usuário nasce no cadastro do Departamento Pessoal, entra com confirmação em duas etapas e tem o acesso registrado.
- **8. Logística:** O dono (usuário master). Outros colaboradores só enxergam este painel se o dono liberar; todo usuário nasce no cadastro do Departamento Pessoal, entra com confirmação em duas etapas e tem o acesso registrado.
- **9. Comunicação:** O dono (master). Outros usuários só se o dono liberar este painel; todo usuário nasce no DP e entra com confirmação em duas etapas. Números por colaborador e comparação entre pessoas só para quem o dono liberar, nunca em tela coletiva.
- **10. Pessoas:** O dono (master). Outros usuários só se o dono liberar. Salário, advertências e motivo médico ficam só para o master. Lista com nomes, lado a lado, linha do dia individual e indícios por pessoa: só o master. Coordenador liberado vê só o próprio time, em faixa, sem posição. Nunca em tela coletiva.
- **11. Sentinela:** Só o dono (usuário master), e só depois do termo de ciência assinado por todos. Outra pessoa só se o dono liberar, com confirmação em duas etapas e registro de acesso. Alertas de risco de furto e a pontuação por pessoa vão só ao dono (e a quem ele designar para apurar).
- **12. Visão:** O dono (usuário master). Coordenador que o dono liberar vê só o próprio setor, sem nenhum dado por pessoa. Tudo que é por pessoa fica só com o dono, e só depois do termo de ciência e do parecer do advogado. O aviso de posto crítico descoberto chega por WhatsApp e e-mail ao dono, ao coordenador do setor e ao coordenador de RH, sem dar acesso ao painel. Alertas de risco de furto vão só ao dono.
- **13. Sistemas:** O dono (usuário master). Outra pessoa só se o dono liberar, com confirmação em duas etapas e registro de acesso. A área de administração fica só com o dono e o desenvolvedor.

### 3.2 Recortes prometidos em cada painel (texto dos documentos; nenhum virou filtro na tela)

**01. Visão geral** (`docs/paineis/01-visao-geral.md`)

- **Empresa → área → colaborador:** o semáforo e a jornada descem por clique até a pessoa responsável pela etapa. No nível da pessoa, sempre contra a própria meta, o próprio mês anterior e a média do setor — nunca em lista ordenada do melhor para o pior.
- **Cliente e ramo de atividade:** faturamento, orçamentos abertos, pedidos em risco (cooperativas, bancos, agro, saúde).
- **Pedido:** cada número da jornada abre a lista de pedidos da etapa.
- **Vendedor, fornecedor, transportadora, gravadora:** filtros da jornada.
- **Tempo:** hoje · semana · mês · 12 meses · mesmo período do ano anterior.

O filtro escolhido vale para a tela toda e fica visível no topo, para ninguém ler número filtrado achando que é da empresa inteira.

---

**02. Comercial** (`docs/paineis/02-comercial.md`)

- **Níveis:** empresa → equipe comercial → vendedor. Em cada indicador o vendedor aparece contra a própria meta, o próprio mês anterior e a média da equipe.
- **Cliente:** cliente individual, grupo econômico (cooperativa central e singulares), porte, cliente novo × recorrente, tempo de casa.
- **Ramo de atividade:** cooperativa de crédito, cooperativa de saúde, agro, banco e demais ramos.
- **Produto:** categoria, produto, fornecedor, tipo de gravação.
- **Orçamento e pedido:** faixa de valor, canal de entrada (WhatsApp, telefone, e-mail), com ou sem evento com data, folga até o evento.
- **Tempo:** dia, semana, mês, trimestre, mesmo período do ano anterior, data comemorativa ou evento.
- **Desce até:** o orçamento ou pedido individual, com botão que abre o sistema dono (Gifts, Champions ou Singu).

**03. Rentabilidade** (`docs/paineis/03-rentabilidade.md`)

- **Níveis:** empresa → equipe comercial → vendedor (margem, desconto, erosão). Para custos de operação: empresa → setor (compras, gravação, expedição).
- **Cliente:** cliente, grupo econômico (cooperativa central e singulares), ramo de atividade, porte, novo × recorrente.
- **Produto:** categoria, produto, item do pedido, fornecedor, tipo de gravação, gravação interna × externa.
- **Pedido:** faixa de valor, com ou sem urgência, com ou sem retrabalho, com data de evento, região de entrega, transportadora e modalidade.
- **Estado da margem:** prevista, provisória, fechada.
- **Tempo:** mês, trimestre, 12 meses móveis, mesmo período do ano anterior.
- **Desce até:** o pedido e a linha do pedido, com a cascata completa e botão que abre o sistema dono (Champions, Finance, Supply, Fast, Loggi).

**04. Financeiro** (`docs/paineis/04-financeiro.md`)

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

**05. Compras** (`docs/paineis/05-compras.md`)

Empresa → comprador. Por fornecedor, por produto, por pedido do cliente, por tipo de fornecedor (importadora, gravadora, fabricante, distribuidor).

**06. Estoque** (`docs/paineis/06-estoque.md`)

- **Níveis:** empresa → setor (recebimento/triagem, almoxarifado, amostras) → colaborador (conferente, responsável pela tratativa). No nível colaborador, cada pessoa aparece contra a própria meta, o próprio mês anterior e a média do setor — sem placar entre pessoas.
- **Fornecedor:** reprovação, divergência de nota, chegada no dia, tempo de retorno em não conformidade.
- **Produto e família de produto:** reprovação, avaria interna, sobra.
- **Pedido:** linha do tempo do material dentro de casa (chegou, conferido, liberado, gravado, embalado, expedido) com o tempo em cada parada.
- **Cliente e ramo de atividade:** material parado e em quarentena por cliente; amostras por cliente.
- **Etapa e local físico:** área, posição.
- **Tipo de material:** de pedido em andamento, sobra, devolução de cliente, reprovado, amostra/mostruário, embalagem.
- **Tempo:** hoje, semana, mês, e comparação com o mês anterior.
- Cada item da lista tem botão que abre o registro no sistema dono (Estoki, Supply, Finance, Fast).

**07. Gravação** (`docs/paineis/07-gravacao.md`)

- **Níveis:** empresa → setor de gravação (e manuseio) → técnica → máquina → operador.
- **Recortes:** técnica de gravação; máquina; interna × externa; gravadora; cliente; ramo de atividade do cliente; produto e material (o mesmo logo se comporta diferente em metal, plástico, tecido); vendedor (arte, urgências, orçado × real); pedido; tamanho do lote (pequeno, médio, grande); urgente × normal; causa do erro.
- **Descida típica:** número da entrada → técnica → máquina → lista de ordens → ordem, com botão que abre o sistema dono (Fast, Champions, Gifts, Supply).

**08. Logística** (`docs/paineis/08-logistica.md`)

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

**09. Comunicação** (`docs/paineis/09-comunicacao.md`)

- **Níveis:** empresa → departamento → colaborador. No nível colaborador, cada pessoa aparece contra a própria meta, o próprio mês anterior e a mediana do setor. Não há lista ordenada do melhor ao pior.
- **Canal:** WhatsApp, telefone, e-mail.
- **Com quem:** cliente, fornecedor, transportadora, gravadora externa, interno (só contagem), não identificado.
- **Sentido:** ativa × passiva.
- **Tempo:** agora, hoje, semana, mês; hora do dia e dia da semana; dentro × fora do expediente.
- **Cliente:** cliente, ramo de atividade, faixa de valor comprado, vendedor dono da carteira.
- **Pedido e orçamento:** cada conversa ligada ao orçamento ou pedido de que trata.
- **Fornecedor:** por fornecedor e por pedido de compra.
- **Tema:** assunto classificado pela IA.

**10. Pessoas** (`docs/paineis/10-pessoas.md`)

- **Níveis:** empresa → setor → colaborador. No nível colaborador, sempre contra a própria meta, o próprio mês anterior e a mediana do setor.
- **Setor:** comercial, atendimento, arte e layout, compras, estoque e triagem, gravação, expedição, financeiro, administrativo.
- **Tempo:** agora, hoje, semana, mês, 12 meses; dia da semana e hora do dia.
- **Vínculo e tempo de casa:** experiência, até 1 ano, 1 a 3 anos, mais de 3 anos.
- **Tipo de ausência:** falta sem justificativa, atestado (por tipo e duração), falta legal, férias, licença.
- **Gestor:** quem delega e quem responde.
- **Tarefa e pedido:** cada tarefa ou ordem de serviço ligada ao pedido do cliente, quando houver.
- **Fonte do sinal:** ponto, câmera, computador, tarefa — para o dono ver de onde veio cada indício.

**11. Sentinela** (`docs/paineis/11-sentinela.md`)

- **Níveis:** empresa → departamento → colaborador → equipamento.
- **Recortes:** gravidade; tipo de regra; canal de saída (pendrive, nuvem pessoal, e-mail pessoal); dentro × fora da jornada; local (sede, externo, fora da cerca); função/cargo; situação da pessoa (ativa, férias, afastada, aviso prévio); período (hoje, semana, mês, comparado ao mês anterior).
- **Comparações permitidas:** a pessoa contra a própria média e contra a média do setor ou da função. Sem lista ordenada de pessoas.
- **Descida:** número → lista (nome, tipo, local, horário) → botão que abre o item no Sentinela.

**12. Visão** (`docs/paineis/12-visao.md`)

- **Níveis:** empresa → departamento/zona → colaborador (só presença e tempo fora do setor) → câmera.
- **Recortes:** câmera; zona/área; tipo e gravidade do alerta; dentro × fora do expediente; faixa de horário e dia da semana; turno; tipo de pessoa (colaborador, visitante, prestador, não reconhecida); pedido/expedição e transportadora (conferência de carga).
- **Comparações permitidas:** a pessoa contra a própria média e contra a média do setor. Segurança do trabalho é sempre por área e turno, nunca por pessoa. Sem lista ordenada de pessoas.
- **Descida:** número → lista (câmera, tipo, local, horário) → botão que abre o item no Visão.

**13. Sistemas** (`docs/paineis/13-sistemas.md`)

- **Níveis:** empresa (todos os sistemas) → sistema → componente (banco, telas, rotinas automáticas, ligações). Onde houver pessoa (acessos, contas, uso): empresa → departamento → colaborador.
- **Recortes:** sistema; estágio (em construção, em implantação, em uso); criticidade para a operação (para o pedido se cair? sim/não); fornecedor de nuvem; ligação (origem → destino); dono do dado; tipo de ocorrência; horário comercial × fora de horário; agente/origem da mudança; departamento usuário.
- **Descida típica:** número da entrada → lista de sistemas com semáforo → sistema → item (ocorrência, fila, backup, conta), com botão que abre o sistema ou o fornecedor dono do item.

## 4. OKRs

Há lista, não só menção: **109 linhas** nas fichas (`docs/paineis/fichas/NN.json`, campo `okrs`). Nos painéis 6 a 10 cada linha é "objetivo — um resultado-chave", e várias linhas repetem o objetivo.

- Meta: `[SUA META]` = em branco por decisão sua, para fixar depois de 3 meses de medição. Metas já escritas: orçamento em 8 horas úteis, conversão acima de 30%, ciclo de 5 a 7 dias, vendedor R$ 400 mil e 30 pedidos/mês, crédito em 2 horas úteis, perda de gravação até 2%.
- Aprovação: você aprovou o formato (Q22, "agora ficou top") e as fichas em bloco ("1", 23/12 15:10). **Nenhum OKR foi aprovado um a um.**
- Na tela: cada painel mostra os seus objetivos e resultados-chave, com [SUA META] em cinza. Meta numérica e percentual atingido só nos três resultados-chave com meta já escrita e indicador de mesmo nome (`config.okr_meta`, depois de aplicada a migration 20261229). Ainda não há tela para preencher meta (etapa 228).

### 1. Visão geral (4)
- Entregar todo pedido antes do evento do cliente: entregas no prazo em [SUA META]% dos pedidos; tempo total do pedido em [SUA META] dias; pedidos em 'entrega em risco' em [SUA META] por mês.
- Crescer com margem: faturar [SUA META] no trimestre; margem de contribuição em [SUA META]% ou mais; orçamentos que viram pedido em [SUA META]%.
- Responder o cliente mais rápido que a concorrência: primeira resposta em [SUA META] minutos no horário comercial; do pedido de orçamento ao orçamento enviado em [SUA META] horas.
- Dormir tranquilo com o caixa: dias de caixa acima de [SUA META] em todas as semanas; valor vencido há mais de 15 dias em [SUA META]% do faturado a prazo; tempo médio de um item na lista de atenção abaixo de [SUA META] dia(s).

### 2. Comercial (4)
- Responder antes do concorrente: tempo do pedido do cliente até o orçamento enviado, em mediana, em 8 horas úteis (meta já escrita pelo dono); pior quarto desse tempo em [SUA META] horas úteis; zerar pedidos de orçamento sem resposta há mais de [SUA META] dia útil.
- Fechar mais do que já é orçado: conversão de orçamentos acima de 30% (meta já escrita pelo dono); orçamentos sem decisão em [SUA META]% dos enviados; motivo de perda preenchido em [SUA META]% dos perdidos.
- Fazer a carteira comprar de novo: recompra em 12 meses em [SUA META]%; trazer de volta [SUA META] ex-clientes no trimestre; cobertura da carteira em [SUA META]%.
- Crescer sem depender de poucos: bater [SUA META]% da meta de vendas do trimestre; receita do maior cliente abaixo de [SUA META]% do total; [SUA META] categorias compradas em média pelos 50 maiores clientes.

### 3. Rentabilidade (4)
- Entregar a margem que foi vendida: perda de margem em [SUA META] pontos percentuais; custo de urgência e retrabalho em [SUA META]% da receita; margem fechada lançada em até [SUA META] dias após a entrega em 100% dos pedidos.
- Parar de vender com prejuízo: pedidos com margem negativa em [SUA META] por mês; pedidos abaixo do piso em [SUA META]% da receita.
- Fazer o frete deixar de comer a margem: frete total em [SUA META]% da receita líquida; recuperação de frete em [SUA META]%; frete urgente em [SUA META]% do gasto de frete.
- Elevar a margem da carteira: margem de contribuição da empresa em [SUA META]%; desconto médio sobre o preço de tabela em [SUA META]%; [SUA META] clientes 'grandes e magros' levados à margem média ou acima.

### 4. Financeiro (5)
- Nunca ser surpreendido pelo caixa: dias de caixa acima de [SUA META] em todas as semanas do trimestre; erro da previsão de recebimentos abaixo de [SUA META]% toda semana; [SUA META] semanas com saldo real abaixo do caixa mínimo.
- Receber mais rápido o que já foi vendido: atraso médio além do prazo em [SUA META] dias; valor vencido há mais de 15 dias em [SUA META]% do faturado a prazo; tempo entre a entrega e a nota em [SUA META] dia(s).
- Decidir crédito sem atrasar o pedido: análise de crédito em 2 horas úteis (prazo já escrito pelo dono); vendas liberadas por exceção em [SUA META] por mês.
- Fechar o mês cedo e pagar ao governo só o devido: fechar o mês até o [SUA META]º dia útil, com conciliação em dia; zerar multas e juros de impostos no trimestre; simulação de caixa de 2027 com a nova regra de impostos revisada pela contabilidade até [SUA META].
- Ter previsão em que dá para confiar: ficha tributária das três empresas preenchida e validada pelo contador até [SUA META]; diferença entre imposto estimado e apurado em [SUA META]%; erro das entradas de caixa em janela de 4 semanas em [SUA META]%.

### 5. Compras (3)
- Comprar mais rápido: reduzir o tempo do pedido fechado até a compra emitida para [SUA META] dias.
- Fornecedores confiáveis: levar a entrega no prazo e completa a [SUA META]% e a reprovação na triagem abaixo de [SUA META]%.
- Proteger a margem: atingir [SUA META]% de economia realizada sobre o custo cotado.

### 6. Estoque (10)
- Nenhum pedido espera na porta: tempo da chegada até liberado em [SUA META] horas na mediana e [SUA META] horas no pior caso de cada dez.
- Nenhum pedido espera na porta: fechar [SUA META]% dos dias com tudo o que chegou até o horário de corte já conferido.
- Defeito de fornecedor não chega ao cliente: tratativa da não conformidade em [SUA META] dias.
- Defeito de fornecedor não chega ao cliente: defeitos que passam pela triagem em no máximo [SUA META] casos por mês.
- Defeito de fornecedor não chega ao cliente: reprovação dos fornecedores acima do limite baixando para [SUA META]%.
- O sistema diz a verdade: [SUA META]% de itens com saldo exato na contagem rotativa.
- O sistema diz a verdade: no máximo [SUA META] volumes sem endereço ao fim de cada dia.
- O sistema diz a verdade: extravios internos em no máximo [SUA META] ocorrências por mês.
- Nada fica parado sem dono: valor de material sem pedido além de 30 dias reduzido para R$ [SUA META].
- Nada fica parado sem dono: amostras com devolução vencida reduzidas para [SUA META] unidades.

### 7. Gravação (11)
- Nenhum pedido perde a data por causa da gravação: saída no prazo, contra a data original, de [SUA META]%.
- Nenhum pedido perde a data por causa da gravação: [SUA META]% das ordens em risco identificadas com pelo menos [SUA META] dias de antecedência.
- Nenhum pedido perde a data por causa da gravação: tempo de ciclo da ordem reduzido para [SUA META] dias.
- Gravar certo de primeira: aprovação na primeira vez de [SUA META]%.
- Gravar certo de primeira: perda de peças abaixo de [SUA META]% das peças gravadas (a regra do dono hoje aceita até 2%).
- Gravar certo de primeira: custo mensal de retrabalho e perdas abaixo de R$ [SUA META].
- Parar de esperar: tempo de aprovação da arte pelo cliente (mediana) de [SUA META] horas.
- Parar de esperar: dias de ordem parada aguardando arte ou material reduzidos em [SUA META]%.
- Parar de esperar: artes devolvidas pela produção abaixo de [SUA META]%.
- Terceirizar por decisão, não por aperto: entrega no prazo e completa das gravadoras de [SUA META]%.
- Terceirizar por decisão, não por aperto: terceirização por falta de capacidade abaixo de [SUA META]% das peças.

### 8. Logística (11)
- Nenhum cliente fica sem o brinde no evento: [SUA META]% de pedidos entregues antes do evento (quando a data do evento existir).
- Nenhum cliente fica sem o brinde no evento: [SUA META]% de pedidos entregues no prazo e completos contra a primeira data prometida.
- Nenhum cliente fica sem o brinde no evento: no máximo [SUA META] pedidos por mês entregues com 0 ou 1 dia de folga.
- O que ficou pronto sai no mesmo dia: tempo de expedição de [SUA META] horas (a regra do dono hoje dá até 24 horas).
- O que ficou pronto sai no mesmo dia: [SUA META]% de coletas feitas no dia marcado.
- Frete sob controle: frete em [SUA META]% da receita.
- Frete sob controle: frete urgente em [SUA META]% do frete total.
- Frete sob controle: conferir 100% das faturas de frete contra a cotação e recuperar R$ [SUA META] em cobranças indevidas no trimestre.
- Transportadoras que cumprem: [SUA META]% dos envios em transportadoras com entrega no prazo acima de [SUA META]% na rota.
- Transportadoras que cumprem: avaria e extravio em [SUA META]% das entregas.
- Transportadoras que cumprem: comprovante de entrega em até [SUA META] dias em [SUA META]% das entregas.

### 9. Comunicação (9)
- Nenhum cliente esperando — responder [SUA META]% das conversas novas de WhatsApp em até [SUA META] minutos, dentro do expediente.
- Nenhum cliente esperando — retornar [SUA META]% das ligações perdidas em até [SUA META] minutos.
- Nenhum cliente esperando — reduzir os e-mails de clientes sem resposta há mais de 24 horas para [SUA META] por dia.
- Orçamento rápido e acompanhado — reduzir o tempo do primeiro contato ao orçamento enviado para [SUA META] horas úteis.
- Orçamento rápido e acompanhado — fazer follow-up em [SUA META]% dos orçamentos em até 2 dias úteis.
- Carteira inteira em contato — reduzir os clientes ativos sem contato há mais de 60 dias para [SUA META]% da carteira.
- Carteira inteira em contato — reduzir os contatos sem cadastro para [SUA META]% das conversas.
- O que se promete, se cumpre — reduzir as promessas vencidas para [SUA META] por semana.
- O que se promete, se cumpre — reduzir as reclamações detectadas por 100 pedidos para [SUA META].

### 10. Pessoas (24)
- Equipe presente e pontual — reduzir a taxa de absenteísmo sem atestado para [SUA META]%.
- Equipe presente e pontual — elevar as entradas no horário para [SUA META]%.
- Equipe presente e pontual — reduzir para [SUA META] o número de pessoas com 3 ou mais atrasos no mês.
- Zero passivo trabalhista evitável — nenhuma férias fora do prazo; todas marcadas com pelo menos [SUA META] dias de antecedência.
- Zero passivo trabalhista evitável — zero exame ocupacional vencido e zero envio ao governo fora do prazo.
- Zero passivo trabalhista evitável — reduzir as ocorrências de jornada fora da regra para [SUA META] por mês.
- Cada setor entrega no prazo — elevar as tarefas concluídas no prazo para [SUA META]%.
- Cada setor entrega no prazo — reduzir o retrabalho para [SUA META]% das tarefas.
- Cada setor entrega no prazo — cada setor atinge a meta da sua medida principal (gravação: perda de [SUA META]%; expedição: [SUA META]% no dia planejado; arte: [SUA META]% aprovadas na primeira versão).
- Equipe estável e que se paga — reduzir as saídas a pedido para [SUA META] no trimestre e as saídas antes de 90 dias para [SUA META].
- Equipe estável e que se paga — manter a folha sobre o faturamento em até [SUA META]%.
- Equipe estável e que se paga — preencher vagas em até [SUA META] dias.
- Dado em que se pode confiar — elevar o dia explicado para [SUA META]% da jornada.
- Dado em que se pode confiar — 100% dos colaboradores com chave única em todos os sistemas e [SUA META]% dos postos com dono.
- Dado em que se pode confiar — manter a idade do dado abaixo de [SUA META] minutos em todas as fontes.
- Pedido que não espera — reduzir os pedidos parados além do prazo da etapa para [SUA META] por dia.
- Pedido que não espera — elevar a parcela de tempo de toque na etapa mais lenta para [SUA META]%.
- Pedido que não espera — reduzir os pedidos com volta de etapa para [SUA META]%.
- Indício que vale a pena olhar — dar destino a [SUA META]% dos indícios em até 2 dias úteis.
- Indício que vale a pena olhar — reduzir a taxa de indício descartado para [SUA META]%.
- Indício que vale a pena olhar — manter no máximo 7 indícios abertos na tela de entrada.
- Jornada dentro da regra — reduzir as horas de atividade fora do expediente sem lançamento para [SUA META] por semana.
- Jornada dentro da regra — zerar os dias de trabalho sem ponto.
- Jornada dentro da regra — reduzir para [SUA META] as pessoas com carga acima do grupo por 3 semanas.

### 11. Sentinela (8)
- Confiar no que o monitoramento mostra — agentes ativos em [SUA META]% dos equipamentos; no máximo [SUA META] agentes parados há mais de 24 horas úteis; zero equipamento monitorado sem termo assinado.
- Tratar rápido o que é grave — primeira análise de violação crítica (mediana) em [SUA META] horas; violações altas e críticas abertas há mais de 1 dia útil em [SUA META].
- Menos alarme falso, mais alarme útil — taxa de violações derrubadas de [VALOR ATUAL] para [SUA META]%; revisar as [SUA META] regras que mais erram por mês; responder contestações em até [SUA META] dias úteis.
- Fechar as portas de saída da informação — arquivos enviados a destinos pessoais em [SUA META] por mês; pessoas reincidentes no mesmo tipo de violação em [SUA META].
- Saber rápido do furto de informação — tempo do fato até a descoberta em [SUA META] dias (mediana); [SUA META]% das perdas confirmadas descobertas por alerta, e não por acaso ou reclamação.
- Responder sempre — todo alerta crítico olhado em até [SUA META] minutos (limite inicial: 10); [SUA META]% dos alertas com desfecho em até [SUA META] dias úteis; prova preservada em 100% das apurações.
- Alerta em que se confia — procedência dos críticos em [SUA META]%; [SUA META]% dos alertas classificados; no máximo [SUA META] avisos críticos por dia ao dono.
- Perder menos — zero pedido formalizado sem aprovação do cliente localizável.

### 12. Visão (12)
- Enxergar e gravar sempre — [SUA META]% das câmeras no ar e gravando (áreas-chave: [SUA META]%); conserto de câmera de área-chave em [SUA META] horas; [SUA META] dias de gravação em 100% das câmeras.
- Responder rápido ao que importa — reconhecer incidente crítico (mediana) em [SUA META] minutos; alertas não lidos há mais de 24 horas em [SUA META].
- Alerta de câmera em que se pode confiar — alarme falso de [VALOR ATUAL] para [SUA META]%; [SUA META]% dos alertas classificados; nenhuma câmera acima de [SUA META] falsos por dia.
- Proteger carga e pessoas — vídeo localizável em [SUA META]% das expedições; zero minuto de doca aberta sem operação fora do expediente; equipamento de proteção em [SUA META]% nas áreas obrigatórias.
- Furto: saber rápido — tempo do fato até a descoberta em [SUA META] dias (mediana); [SUA META]% das perdas descobertas por alerta ou inventário; áreas-chave gravando em [SUA META]% do tempo.
- Furto: responder sempre — todo crítico olhado em até [SUA META] minutos (limite inicial: 10); [SUA META]% com desfecho em até [SUA META] dias úteis; prova preservada em 100% das apurações.
- Furto: alerta em que se confia — procedência dos críticos em [SUA META]%; [SUA META]% classificados (abaixo de 80% vira aviso); no máximo [SUA META] avisos críticos por dia.
- Furto: perder menos — perda sem explicação em [SUA META]% do valor movimentado; zero baixa sem foto e segundo nome; [SUA META]% das cargas reconferidas de surpresa.
- Nenhum posto crítico descoberto com risco real — minutos descobertos por semana em [SUA META]; zero 'doca aberta sem ninguém' e 'máquina em uso sem operador'; posto coberto de novo em [SUA META] minutos (mediana).
- Cada setor com o efetivo que o dia pede — horas abaixo do mínimo em [SUA META] por semana; saber na véspera em [SUA META]% dos casos; substituto cadastrado para [SUA META] funções de uma pessoa só.
- Alerta de ausência em que se confia — no máximo [SUA META] críticos por semana; [SUA META]% classificados; procedência de [VALOR ATUAL] para [SUA META]%; medição cobrindo [SUA META]% da jornada nas zonas-chave.
- Indício vira conversa, não punição — explicação registrada em [SUA META]% dos indícios em 2 dias úteis; zero advertência ou desconto vindo direto do painel; 100% dos monitorados com termo vigente.

### 13. Sistemas (4)
- A operação nunca para por causa de sistema — no máximo [SUA META] minutos de interrupção em horário comercial por mês; [SUA META]% dos problemas percebidos pelo alarme antes do usuário; no máximo [SUA META] ocorrências repetidas por trimestre.
- Nenhum dado se perde entre os sistemas nem em desastre — [SUA META] bancos com backup de menos de 24 horas e restauração testada no trimestre; dado não entregue há no máximo [SUA META] minutos; [SUA META] divergências na conferência diária.
- Fechar as portas abertas — credenciais expostas trocadas em até [SUA META] horas e nenhuma pendente no fim do trimestre; [SUA META] contas de ex-colaboradores ativas depois do dia do desligamento; [SUA META]% dos administradores com duas etapas.
- Mudar com segurança e gastar com controle — publicações com falha abaixo de [SUA META]%; espera por aprovação do dono abaixo de [SUA META] dias úteis; gasto dentro de [SUA META]% do orçamento e gasto sem uso abaixo de R$ [SUA META].

## 5. Indicadores por painel

Fonte: `docs/paineis/catalogo/entrada.json` e `indicadores.json`. A definição completa de cada um está no catálogo.

### 1. Visão geral — 6 de entrada + 58 de detalhe = 64
Pergunta do painel: O que precisa de mim agora, a empresa vai bater o mês e em que área devo olhar primeiro? Estado: aguardando implantação.

**Números de entrada**

- **Faturamento do mês contra a meta** — Uma barra com faturado, já garantido, previsão em faixa e meta do mês.
- **Caixa disponível e dias de despesa cobertos** — Saldo conferido das contas dividido pela saída média diária dos últimos 90 dias, com o selo de conciliação.
- **Margem do mês** — Margem de contribuição sobre a receita líquida, contra a meta e o mês anterior.
- **Orçamentos abertos em valor** — Soma dos orçamentos enviados e sem resposta, com a quantidade e quantos estão há mais de 3 dias sem retorno ao cliente.
- **Pedidos com entrega em risco** — Pedidos cuja previsão de entrega passa do prazo ou deixa menos de 2 dias de folga, em quantidade e valor.
- **Semana mais apertada do caixa** — A semana, entre as próximas 13, com o menor saldo previsto, e a data em que o caixa cruza o mínimo.

**Todos os demais, por pergunta**

- *O que precisa da minha decisão hoje?* (9): Lista 'Precisa da sua atenção' · Linha de cada item · Tarefas delegadas vencidas · Avisos herdados do resumo antigo · Em acompanhamento · Itens abertos agora · Tempo médio até sair da lista · Alertas que tocaram sem ação · Avisos críticos por WhatsApp na semana
- *Vamos bater o mês?* (7): Faturado até hoje · Já garantido para o mês · Previsão de fechamento · Meta do mês e onde deveria estar hoje · Diferença para a meta · Ritmo necessário · O que mudou desde ontem
- *Como estão o caixa, a margem e o que vem pela frente?* (5): Caixa disponível e dias de despesa cobertos · Margem do mês · Orçamentos abertos em valor · Pedidos com entrega em risco · Semana mais apertada do caixa
- *Em que etapa os pedidos estão parados?* (10): Etapas da jornada · Quantidade na etapa · Valor na etapa · Dias na etapa · Fora do tempo esperado · Com prazo em risco · Entrou e saiu hoje · Gargalo do dia · Tempo total do pedido · Entregas no prazo
- *Qual área precisa de atenção?* (13): Regra de cor · Comercial · Rentabilidade · Financeiro · Compras · Estoque · Gravação · Logística · Comunicação · Pessoas · Sentinela · Visão · Sistemas
- *Como o ano está indo contra a meta?* (5): Faturamento mensal contra a meta · Mesmo mês do ano anterior · Acumulado do ano contra a meta acumulada · Média móvel de 3 meses · Meses que bateram a meta
- *O que chega no resumo das 8h?* (9): A linha mais importante do dia · Precisa da sua decisão hoje · O mês até aqui · Os números de entrada · Ontem · Hoje · Semáforo · Gargalo da jornada · Em acompanhamento

### 2. Comercial — 6 de entrada + 41 de detalhe = 47
Pergunta do painel: Estamos transformando pedidos de orçamento em pedidos fechados, rápido, no valor certo e com os clientes certos, e vamos bater a meta? Estado: aguardando implantação.

**Números de entrada**

- **Realizado contra a meta do mês** — Valor dos pedidos fechados no mês sobre a meta, com a marca de onde deveria estar hoje.
- **Tempo do pedido do cliente até o orçamento enviado** — Da primeira mensagem até a proposta completa, em mediana e pior quarto, em horas úteis.
- **Conversão de orçamentos** — Orçamentos que viraram pedido sobre os que já tiveram desfecho, em quantidade e em valor.
- **Orçamentos em aberto e sem retorno** — Quantidade e valor na mesa, e quanto disso está sem retorno ao cliente.
- **Ticket médio** — Valor médio do pedido contra o mês anterior, sempre com a mediana ao lado.
- **Vendas nos próximos 30 dias e cobertura da meta** — Previsão em faixa, ligada desde o dia 1 só com fatos, e se o que está na mesa cobre o que falta.

**Todos os demais, por pergunta**

- *De cada 100 pedidos de orçamento, quantos viram pedido, e onde os outros ficam?* (7): Pedidos de orçamento recebidos · Orçamentos enviados · Pedidos de orçamento sem resposta · Conversão de orçamentos · Orçamentos sem decisão · Onde o funil perde · Motivos de perda
- *Quanto tempo o cliente espera, e quem está segurando o relógio?* (7): Tempo do pedido do cliente até o orçamento enviado · Tempo de espera pela arte · Tempo de decisão do cliente · Tempo da aprovação até a formalização · Ciclo completo da venda · Folga até o evento · Ritmo de vendas
- *Vamos bater a meta, e de onde vem o que falta?* (7): Realizado contra a meta · Falta para a meta e cobertura · Ticket médio e ticket típico · Pedidos fechados por vendedor · Fechado e faturado · Previsão de vendas em 30, 60 e 90 dias · Acerto da previsão
- *A base de clientes está crescendo, voltando a comprar ou se concentrando?* (7): Clientes ativos, novos e ex-clientes que voltaram · Ex-clientes e clientes em risco · Recompra em 12 meses · Recompra do mesmo evento · Concentração da receita · Classificação da carteira · Categorias por cliente
- *A carteira está sendo trabalhada antes das datas que importam?* (7): Cobertura da carteira · Orçamentos sem retorno ao cliente · Clientes da carteira sem contato · Carga por vendedor · Calendário de datas e eventos · Antecedência dos pedidos · Peso de cada mês no ano
- *Quanto custa fechar cada venda?* (6): Desconto concedido · Vendas abaixo do piso · Revisões de layout por orçamento · Trabalho de arte em orçamento perdido · Orçamentos por pedido fechado · Comissão

### 3. Rentabilidade — 6 de entrada + 40 de detalhe = 46
Pergunta do painel: De cada real vendido, quanto sobra de verdade, por vendedor, cliente, ramo, produto e pedido, e onde a margem está escorrendo? Estado: aguardando implantação.

**Números de entrada**

- **Margem de contribuição do mês** — O que sobra da venda depois de tudo o que só existe por causa do pedido, em reais e percentual, contra o mês anterior.
- **Perda de margem** — Margem prevista no orçamento menos a margem fechada dos pedidos entregues no mês.
- **Pedidos com margem negativa** — Quantidade e prejuízo somado dos pedidos que fecharam abaixo de zero; cada item abre o pedido.
- **Frete total sobre a receita e recuperação de frete** — Quanto o frete come da venda e quanto disso o cliente paga.
- **Desconto médio concedido** — Diferença média entre o preço de tabela e o preço fechado com o cliente.
- **Custo de urgência e retrabalho** — Gasto com frete expresso, compra urgente, regravação e reenvio, somado, sobre a receita.

**Todos os demais, por pergunta**

- *Quanto sobra, e com quem sobra?* (7): Margem de contribuição da empresa · Margem por vendedor · Margem por cliente e por ramo · Margem por produto vendido · Margem por item do pedido · Margem típica por pedido · Distribuição por faixa de margem
- *Entre o preço de tabela e o que sobra, onde vai cada pedaço?* (7): Preço de tabela e desconto concedido · Impostos sobre a venda · Custo do produto e frete de compra · Gravação e manuseio · Frete de entrega · Comissão e custo financeiro · Retrabalho e perdas
- *A margem prometida no orçamento chegou ao fim do pedido?* (7): Perda de margem · Causas da perda · Variação do custo de compra · Custo de urgência · Custo de retrabalho · Pedidos com margem negativa · Pedidos abaixo do piso
- *Quanto o frete come da venda, e quanto disso o cliente paga?* (7): Frete total sobre a receita · Frete externo · Frete interno por pedido e por produto · Frete por pedido e por produto · Recuperação de frete · Frete urgente · Frete cotado contra frete pago
- *Quais clientes e pedidos dão mais trabalho do que margem?* (6): Custo de servir por cliente · Margem do cliente depois do custo de servir · Curva de lucro acumulado · Pedidos pequenos · Margem por faixa de valor do pedido · Clientes grandes e magros
- *Que produto, fornecedor e gravação constroem ou destroem a margem?* (6): Margem por categoria de produto · Margem por fornecedor · Margem por tipo de gravação · Efeito de mix · Produtos que vendem muito e deixam pouco · Compra pelo fornecedor mais caro

### 4. Financeiro — 6 de entrada + 51 de detalhe = 57
Pergunta do painel: Tenho dinheiro para atravessar as próximas semanas, estou recebendo o que vendi e a empresa dá lucro depois de pagar tudo, inclusive o governo? Estado: aguardando implantação.

**Números de entrada**

- **Caixa disponível e dias de caixa** — Saldo conferido das contas e por quantos dias ele paga as contas se nada entrar.
- **Semana mais apertada das próximas 13** — Menor saldo previsto, a distância até o caixa mínimo e a data em que o caixa cruza o mínimo.
- **A receber: total e vencido** — Boletos em aberto, quanto já venceu e o percentual de inadimplência.
- **A pagar em 7 e em 30 dias** — O que já está lançado mais o que ainda vai ser lançado, com os impostos em destaque.
- **Faturamento e margem do mês** — Notas emitidas e margem de contribuição, com o marcador do ponto de equilíbrio.
- **Impostos: pagos no mês e a pagar em 30 dias** — Guias pagas e o que vem, separado em guia emitida, apurado e estimado.

**Todos os demais, por pergunta**

- *Tenho dinheiro para atravessar as próximas semanas?* (7): Caixa disponível · Caixa livre · Dias de caixa · Fluxo de caixa das próximas 13 semanas · Semana mais apertada · Acerto da previsão · Endividamento
- *O cliente está pagando o que comprou?* (7): A receber total e vencido · Vencidos por idade · Inadimplência · Atraso médio além do prazo · Prazo médio de recebimento · Cobrança do mês · Concentração dos recebíveis
- *Para quem estou vendendo a prazo, e com que risco?* (6): Tempo da análise de crédito · Fila de análise de crédito · Limite de crédito usado por cliente · Clientes acima do limite ou em atraso com pedido novo · Vendas liberadas por exceção · Perda por cliente novo e antigo
- *O que vai sair, quando, e o que ainda não está lançado?* (7): A pagar em 7 e em 30 dias · A pagar vencido · Previsão de contas a pagar em 30, 60 e 90 dias · Compras comprometidas ainda sem título · Comissões a pagar · Prazo médio de pagamento · Dias de dinheiro empatado por pedido
- *A empresa está dando lucro?* (7): Faturamento · Resultado do mês em uma coluna · Margem do mês · Ponto de equilíbrio · Despesas e custos por categoria · Despesas por centro de custo contra o orçamento · Despesas fixas sobre o faturamento
- *Quanto o governo leva e o que vence?* (7): Impostos pagos · Carga tributária sobre o faturamento · Impostos a pagar em três estados · Previsão de impostos em 30, 60 e 90 dias · Calendário de vencimentos · Imposto de venda para outros estados · Multas e juros de impostos
- *Posso confiar nesses números?* (6): Conciliação bancária pendente · Data da última conciliação por conta · Pedidos entregues sem nota emitida · Notas sem boleto e boletos sem nota · Lançamentos sem categoria ou centro de custo · Dia do fechamento do mês
- *Bloco Controles: alguma venda, comissão ou desconto saiu da regra?* (4): Pedido formalizado sem pagamento · Comissão sobre pedido cancelado · Desconto acima da alçada · Venda abaixo de 2 vezes o custo

### 5. Compras — 5 de entrada + 16 de detalhe = 21
Pergunta do painel: A compra está protegendo a margem e o prazo do cliente? Estado: aguardando implantação.

**Números de entrada**

- **Tempo do pedido fechado até a compra emitida** — Dias úteis entre o cliente fechar o pedido e a compra sair para o fornecedor. Cada dia aqui sai do prazo do cliente.
- **Fila aguardando compra** — Pedidos fechados que ainda não viraram compra: quantidade, valor e dias parados.
- **Entrega no prazo e completa** — Percentual das compras que chegaram na data prometida pelo fornecedor e com a quantidade toda.
- **Economia realizada** — Diferença entre o preço cotado no orçamento e o preço efetivamente pago, em reais e em percentual.
- **Reprovação na triagem** — Quanto do material de cada fornecedor chega com defeito ou diferente do pedido.

**Todos os demais, por pergunta**

- *Custo — a compra está protegendo a margem?* (4): Economia realizada · Variação de preço · Custo comprado sobre o faturamento · Compras de urgência
- *Prazo — a compra está atrasando o pedido?* (4): Tempo do pedido fechado até a compra emitida · Fila aguardando compra · Compras aguardando aprovação · Tempo de resposta das cotações
- *Fornecedor — quem entrega e quem falha?* (5): Entrega no prazo e completa, por fornecedor · Prazo prometido contra prazo real, por fornecedor · Reprovação na triagem, por fornecedor · Divergência entre pedido, recebimento e nota · Concentração
- *Controle — a compra segue as regras?* (3): Compras com cotação comparada · Compras fora do fluxo · Quem pediu e quem aprovou

### 6. Estoque — 6 de entrada + 38 de detalhe = 44
Pergunta do painel: O material de cada pedido já chegou, está conferido e está andando, ou está parado em algum canto, com defeito, sem dono ou sumido? Estado: aguardando implantação.

**Números de entrada**

- **Recebimentos aguardando conferência** — Quantos volumes chegaram e ainda não foram conferidos, e o mais antigo em horas. Prazo da regra: 4 horas.
- **Tempo da chegada até liberado** — Horas entre o volume chegar e ficar liberado para a próxima etapa (mediana da semana).
- **Material em quarentena** — Material reprovado esperando decisão: volumes, valor e quantos pedidos de cliente estão travados por isso.
- **Pedidos com material parado além do prazo da etapa** — Pedidos cujo material passou do prazo da etapa em que está, com a etapa onde parou.
- **Valor imobilizado dentro de casa** — Custo de tudo o que está fisicamente na empresa, com a fatia sem pedido em destaque.
- **Amostras com devolução vencida** — Amostras emprestadas que passaram da data de retorno: quantidade e valor.

**Todos os demais, por pergunta**

- *Recebimento — o que chegou já está liberado para o pedido andar?* (7): Tempo da chegada até liberado · Recebimentos aguardando conferência · Recebido no dia, conferido no dia · Divergência pedido de compra × nota × contagem · Recebimento com documento correto · Chegada no dia combinado · Chegadas previstas para hoje e amanhã
- *Qualidade na entrada — o que chega presta para gravar?* (7): Reprovação na triagem · Reprovação por fornecedor e por produto · Motivo da reprovação · Material em quarentena · Tempo de tratativa da não conformidade · Devolução ao fornecedor pendente · Defeito que passou pela triagem
- *Material parado — onde o pedido está encalhado dentro de casa?* (7): Material por etapa · Tempo parado por etapa · Pedido completo × pedido esperando item · Material em casa de pedido atrasado · Valor imobilizado dentro de casa · Idade do material sem pedido · Sobra sem dono
- *Acuracidade — o que o sistema diz bate com o que está na prateleira?* (7): Acuracidade por contagem · Tamanho do desvio · Cobertura da contagem · Ajustes de saldo · Perdas por avaria interna · Extravio interno · Perda total sobre o que passou
- *Espaço e organização — dá para achar e dá para receber mais?* (5): Ocupação do espaço · Material sem endereço · Área de recebimento travada · Espaço ocupado por material sem pedido · Material de embalagem, cobertura
- *Amostras e mostruário — o que saiu vai voltar?* (5): Amostras fora da empresa · Amostras com devolução vencida · Amostra que virou pedido · Amostra a devolver ao fornecedor · Custo de amostras no mês

### 7. Gravação — 6 de entrada + 41 de detalhe = 47
Pergunta do painel: O que está na gravação vai sair certo, de primeira e a tempo da data prometida ao cliente, e onde está travando? Estado: liga em parte.

**Números de entrada**

- **Ordens em risco de atraso** — Ordens cujo término previsto cai depois da data em que precisam sair para a expedição: quantidade e valor.
- **Vai caber? Carga contra capacidade dos próximos 5 dias úteis** — Horas de trabalho já comprometidas contra horas disponíveis, por técnica. Acima de 100% não cabe.
- **Ordens paradas aguardando arte ou material** — Ordens que não podem começar porque falta arte aprovada ou produto liberado: quantidade e dias.
- **Aprovação na primeira vez no mês** — Peças aprovadas na conferência sem nenhum retoque, sobre as peças gravadas.
- **Ordens em gravadora externa atrasadas** — Ordens fora de casa que passaram da data combinada de retorno.
- **Custo de retrabalho e perdas no mês** — Reais gastos com horas refeitas, peças repostas e fretes de urgência causados por erro na gravação.

**Todos os demais, por pergunta**

- *Prazo — o que está na gravação vai sair a tempo?* (7): Ordens em risco de atraso · Saída no prazo · Fila por técnica e por máquina · Idade da fila · Tempo de ciclo da ordem · Vai caber? Carga contra capacidade · Pedidos urgentes encaixados
- *Qualidade — sai certo de primeira?* (7): Aprovação na primeira vez · Retrabalho · Perda de peças e custo de reposição · Causa do erro · Erros pegos na primeira peça · Reclamação do cliente por gravação · Sobra de segurança usada
- *Eficiência — as máquinas rendem o que podem?* (7): Disponibilidade · Desempenho · Qualidade por máquina · Tempo de preparo (troca de serviço) · Peças por hora por técnica · Paradas de máquina · Manutenção em dia
- *Arte e aprovação — o que está parado esperando alguém?* (6): Tempo de aprovação da arte pelo cliente · Rodadas de ajuste por arte · Ordens paradas aguardando arte · Ordens paradas aguardando material · Arte devolvida pela produção · Amostra ou prova física
- *Gravação externa — quando terceirizo, quem entrega e quem falha?* (7): Volume terceirizado · Ordens fora de casa agora · Entrega no prazo e completa, por gravadora · Qualidade por gravadora · Tempo total fora de casa · Custo interno contra externo · Perdas cobradas da gravadora
- *Custo e equipe — a gravação cabe no orçado, e como cada um rende?* (7): Custo de gravação por peça, real contra orçado · Pedidos em que a gravação estourou o orçado · Consumo de insumos · Custo do retrabalho e das perdas no mês · Horas extras da gravação · Produção por operador · Qualidade por operador

### 8. Logística — 6 de entrada + 40 de detalhe = 46
Pergunta do painel: O que saiu vai chegar ao cliente na data prometida, e quanto isso está custando? Estado: aguardando implantação.

**Números de entrada**

- **Entregas em risco** — Pedidos em transporte cuja previsão da transportadora cai depois da data prometida ao cliente.
- **Aguardando coleta** — Volumes prontos que ainda não saíram, com o mais antigo em horas. Prazo da regra para expedir: 24 horas.
- **Em transporte** — Total de volumes a caminho, com quantos estão parados sem movimentação.
- **Entregue no prazo e completo (mês)** — Pedidos entregues até a primeira data prometida e com tudo. Vira 'entregue antes do evento' quando a data do evento existir.
- **Frete do mês** — Valor gasto com frete e quanto isso representa da receita, com a fatia de frete urgente em destaque.
- **Entregas sem comprovante** — Entregas dadas como feitas há mais dias que o limite e ainda sem comprovante assinado.

**Todos os demais, por pergunta**

- *Prazo — o cliente recebeu quando precisava?* (7): Entregue no prazo e completo · Entregue antes do evento · Dias de folga na entrega · Expedido no prazo · Tempo de expedição · Tempo de coleta · Tempo total do pedido
- *Risco — o que vai dar problema antes de dar?* (7): Entregas em risco · Parado sem movimentação · Aguardando coleta · Tentativa de entrega sem sucesso · Entrega na primeira tentativa · Reentregas em andamento · Pedidos que só chegam com frete urgente
- *Transportadora — quem entrega e quem falha?* (7): Entrega no prazo por transportadora · Variação do prazo de transporte · Coleta no dia marcado, por transportadora · Avaria · Extravio · Sinistro e indenização · Resposta a ocorrência
- *Custo — o frete está comendo a margem?* (7): Frete sobre a receita · Custo por pedido e por quilo · Frete cotado × frete cobrado · Frete absorvido × frete repassado · Frete urgente · Custo de reentrega e devolução · Recuperado na conferência de fretes
- *Comprovação — dá para provar que entregou, e o cliente confirma?* (6): Comprovante de entrega recebido · Entregas sem comprovante · Comprovante com ressalva · Confirmação de recebimento pelo cliente · Entrega marcada como feita e contestada · Aviso de envio ao cliente
- *Corrida urbana (frete interno, Lalamove em São Paulo) — resolve rápido e a preço justo?* (6): Tempo da corrida · Custo por corrida e por quilômetro · Corridas por motivo · Corridas de correção · Corridas canceladas ou sem entregador · Corridas em horário de tarifa alta

### 9. Comunicação — 6 de entrada + 38 de detalhe = 44
Pergunta do painel: Algum cliente ou fornecedor está esperando resposta agora, quem está falando com quem, e o que foi dito e prometido nessas conversas? Estado: aguardando implantação.

**Números de entrada**

- **Clientes aguardando agora** — Conversas de WhatsApp com a última mensagem do cliente sem resposta de uma pessoa, e a maior espera.
- **Tempo de 1ª resposta de hoje** — Mediana e percentual respondido dentro do alvo, comparado à semana passada; conta só o horário de trabalho.
- **Ligações perdidas sem retorno** — Ligações de clientes que ninguém atendeu e que ainda não foram retornadas.
- **E-mails de clientes sem resposta há mais de 24 horas úteis** — E-mails de clientes e fornecedores parados, com dono e dias sem resposta.
- **Promessas vencidas e reclamações de hoje** — Compromissos assumidos na conversa que passaram da data e conversas em que o cliente reclama, lidos por IA.
- **Clientes da carteira sem contato há mais de 60 dias** — Clientes ativos sem contato real, com o valor que compraram nos últimos 12 meses.

**Todos os demais, por pergunta**

- *Velocidade — tem cliente esperando?* (7): Clientes aguardando agora · Tempo de 1ª resposta no WhatsApp · Tempo de resposta durante a conversa · 1ª resposta por horário e dia da semana · Ligações perdidas e tempo de retorno · Tempo de resposta de e-mail · E-mails sem resposta há mais de 24 horas úteis
- *Volume e esforço — quem fala com quem, e quanto?* (7): Ligações feitas · Ligações recebidas · Conversas ativas × passivas · E-mails enviados e recebidos · Conversas simultâneas · Ligações tentadas sem sucesso · Mensagens fora do expediente
- *Carteira — algum cliente ficou sem contato?* (6): Clientes sem contato há X dias · Dias desde o último contato · Contatos por cliente · Canal preferido do cliente · Clientes atendidos por uma pessoa só · Contatos sem cadastro
- *Conteúdo — o que foi dito e prometido?* (7): Resumo diário por colaborador · Resumo sob demanda por cliente ou conversa · Promessas e pendências abertas · Reclamações detectadas · Temas do período · Objeções na venda · Tom da conversa
- *Conversão — conversa vira orçamento e pedido?* (6): Contato → orçamento → pedido, por canal · Tempo do primeiro contato ao orçamento enviado · Follow-up de orçamento · Orçamentos parados sem retorno · Conversão por velocidade · Proposta aberta por link
- *Fornecedores e transportadoras — eles respondem a tempo?* (5): Tempo de resposta do fornecedor a cotação · Pedidos de posição sem resposta · Nosso tempo de resposta ao fornecedor · Contatos por pedido de compra · Reclamações nossas ao fornecedor

### 10. Pessoas — 6 de entrada + 88 de detalhe = 94
Pergunta do painel: Quem veio, quem faltou e por quê, quanto a equipe custa, o que cada pessoa entregou no setor dela, e o que está para vencer e virar multa? Estado: aguardando implantação.

**Números de entrada**

- **Presença de hoje** — Escalados × presentes, com os nomes de quem faltou, de quem está de atestado e de quem atrasou.
- **Afastados hoje e previsão de retorno** — Quem está afastado, por tipo de afastamento, e até quando precisa ser coberto.
- **Obrigações vencendo em 30 dias** — Férias, exames, contratos de experiência e banco de horas perto do prazo; evita multa e pagamento em dobro.
- **Tarefas atrasadas** — Total e por setor; é a medida de entrega que vale para todo mundo.
- **Dia explicado e indícios para olhar** — Percentual da jornada com alguma fonte dizendo o que aconteceu, e os indícios confirmados por duas fontes (no máximo 7).
- **Folha sobre o faturamento** — Custo total de pessoal do mês dividido pelo faturamento, contra os últimos 12 meses.

**Todos os demais, por pergunta**

- *Presença e pontualidade — quem veio, quem faltou, quem atrasou?* (7): Presença do dia · Faltas · Atestados e afastamentos · Pontualidade · Reincidência de atraso · Taxa de absenteísmo · Padrão das faltas
- *Quadro, custo e movimentação — quanto custa a equipe e quem entra e sai?* (7): Quadro de pessoal · Custo total por pessoa e por setor · Folha sobre o faturamento · Receita e margem por colaborador · Horas extras e banco de horas · Rotatividade · Tempo para preencher vaga
- *Obrigações e risco trabalhista — o que vence e vira multa ou processo?* (8): Férias a vencer · Exames ocupacionais a vencer · Contratos de experiência a vencer · Documentos pendentes · Envios ao governo pendentes · Jornada fora da regra · Termo de ciência do monitoramento · Canal de aviso anônimo
- *Ficha e desenvolvimento — quem é cada pessoa na empresa?* (5): Resumo do colaborador · Parágrafo mensal por IA · Advertências e suspensões · Treinamentos · Conversas de retorno com o gestor
- *Produtividade e tarefas — cada um entrega o que o setor precisa?* (8): Tarefas concluídas · Tarefas no prazo · Tarefas abertas e atrasadas · Tempo de conclusão · Retrabalho · Quem delega para quem · Pontualidade e tempo ativo no computador · Entrega real por setor
- *Linha do dia — ponto, câmera, computador, tarefa e conversa contam a mesma história?* (9): Linha do dia · Tempo ativo no computador · Posto ocupado · Tempo fora do posto no dia · Ausências longas · Dias com ausência longa · Padrões de ausência · Ausência contra o próprio histórico e a mediana do setor · Explicação registrada
- *Presença × computador — quem está no posto está trabalhando, e vice-versa?* (4): No posto, computador parado · Computador ativo, posto vazio · Primeiro uso × entrada no ponto · Atividade regular demais
- *Ponto × o resto — o ponto retrata o dia?* (5): Ponto batido sem sinal de trabalho · Trabalho sem ponto · Atividade fora do expediente · Almoço trabalhado · Ponto sempre igual
- *Tarefa × atividade × entrega — o que foi marcado aconteceu?* (6): Tarefa concluída sem rastro · Tarefa aberta e esquecida · Registro em lote · Muito tempo ativo, pouca entrega · Muita entrega, pouco tempo ativo · Rápido e devolvido
- *Conversa × sistemas — o que se falou virou registro?* (5): Pedido de preço sem orçamento · Orçamento ou pedido sem conversa no canal da empresa · Ligação sem registro · Promessa sem ação · Cliente esperando com gente disponível
- *Uso de programas — o computador é usado no trabalho da função?* (3): Fora da lista da função · Sem classificação · Sistema da função pouco usado
- *Linha do pedido — onde o pedido espera, e por quê?* (6): Setor parado · Fila aqui, folga ali · Pedido parado entre etapas · Toque × espera · Voltas no pedido · Bastão no chão
- *Carga e dado — alguém está sobrecarregado, e o dado presta?* (5): Carga acima do grupo · Sinais somados de desgaste · Atividade de quem não está · Escalado sem trilha nenhuma · Relógios que não batem
- *Qualidade do cruzamento — dá para confiar no que a tela mostra?* (10): Dia explicado · Cobertura por pessoa · Pessoas com chave única · Postos com dono · Idade do dado · Taxa de indício descartado · Indícios sem destino · Registro tardio · Diferença de relógio · Itens sem classificação

### 11. Sentinela — 6 de entrada + 50 de detalhe = 56
Pergunta do painel: A informação da empresa está saindo por onde não devia, as regras de uso do computador estão sendo seguidas e dá para confiar no que o monitoramento mostra? Estado: aguardando implantação.

**Números de entrada**

- **Agentes ativos: X de Y** — Computadores com o agente funcionando, do total em uso. Vem primeiro: sem cobertura, zero alerta não quer dizer nada.
- **Violações e alertas de furto abertos, críticos e altos** — O que pede decisão hoje. O clique abre a lista com nome, tipo, local e horário.
- **Alertas confirmados por dois sinais nos últimos 7 dias** — Alertas que outro sistema confirmou. Um sinal é indício; dois sinais é o que vale abrir primeiro.
- **Saídas de arquivo para fora hoje** — Arquivos que foram para pendrive, nuvem pessoal ou e-mail pessoal. É o risco que não se desfaz depois.
- **Violações não lidas e tempo até alguém olhar o crítico** — Quantas ninguém abriu, a idade da mais antiga e a demora (mediana e pior caso). Mede se o alerta tem dono.
- **Contestações pendentes** — Colaboradores esperando resposta sobre uma violação, e quantas já passaram do prazo.

**Todos os demais, por pergunta**

- *Cobertura — dá para confiar nos outros números?* (6): Computadores com agente ativo · Agentes parados · Agentes com versão desatualizada · Pessoas sem equipamento monitorado · Agente desligado ou removido · Buracos de registro
- *Segurança da informação — a informação está saindo ou correndo risco?* (7): Violações abertas por gravidade · Violações por tipo de regra · Saída de arquivos para fora da empresa · Saídas bloqueadas × apenas registradas · Acessos fora do horário · Dispositivos desconhecidos · Equipamento fora da área permitida
- *Tratamento e contestações — resolve-se a tempo, e o sistema está acertando?* (7): Tempo até a primeira análise · Tempo até o tratamento · Violações não lidas · Contestações abertas e prazo de resposta · Taxa de violações derrubadas · Regras que mais erram · Reincidência e desfecho
- *Uso do computador — como o equipamento é usado no dia a dia?* (6): Tempo ativo · Tempo ocioso · Hora do primeiro e do último uso · Aplicativos e sites de trabalho × fora do trabalho · Aplicativos e sites sem classificação · Pessoas online agora
- *Risco por pessoa — onde olhar primeiro? (componentes abertos, sem nota única)* (7): Violações e alertas procedentes nos últimos 30 dias · Saída de arquivos acima do próprio padrão · Acessos fora do horário no mês · Dispositivos desconhecidos conectados no mês · Situação de atenção · Ajustes de perda e divergências de recebimento ligados à pessoa · Pontuação aberta
- *Conformidade — o monitoramento está de pé perante a lei?* (6): Termo de ciência assinado · Monitorados sem termo · Política publicada e atualizada · Retenção dos registros · Quem consultou os registros · Pedidos de colaboradores sobre seus dados
- *Risco de furto de informação — alguém está levando dado da empresa, e alguém já olhou?* (11): Alertas de furto de informação por tipo · Alertas com segundo sinal · Pessoas em janela de saída com acesso sensível · Pedidos sem lastro · Tempo até olhar e até o desfecho · Críticos sem dono · Prova preservada no prazo · Procedência por regra e inconclusivos · Como cada perda foi descoberta · Avisos pelo canal anônimo · Avisos críticos por dia

### 12. Visão — 6 de entrada + 97 de detalhe = 103
Pergunta do painel: As câmeras estão enxergando e gravando, os alertas são atendidos, o patrimônio e as pessoas estão protegidos — e há algum posto que não pode ficar vazio e está vazio agora? Estado: aguardando implantação.

**Números de entrada**

- **Câmeras no ar e gravando: X de Y** — Diz se o resto do painel vale, com as áreas-chave sem cobertura agora (entradas, docas, estoque, expedição).
- **Postos críticos descobertos agora** — Quantos, quais e há quantos minutos, com a soma de minutos do dia. Mostra zero em verde; nunca some.
- **Setores abaixo do efetivo mínimo agora** — 'X de Y setores', com presentes × escalados × mínimo de cada um, já descontados férias, atestados e folgas.
- **Alertas e incidentes abertos, por gravidade** — Críticos em destaque e quantos foram confirmados por dois sinais nos últimos 7 dias. É o que pede decisão hoje.
- **Perda sem explicação no mês, em reais** — Soma das diferenças de inventário e das baixas de estoque sem saída física comprovada.
- **Acionamentos de pânico hoje** — Sempre visível, mesmo zerado.

**Todos os demais, por pergunta**

- *Saúde das câmeras — a empresa está enxergando e gravando?* (7): Câmeras no ar, degradadas e fora · Tempo fora do ar · Gravação funcionando · Dias de gravação disponíveis × exigidos · Espaço em disco · Áreas sem cobertura · Tempo até consertar
- *Incidentes e resposta — os alertas estão sendo atendidos?* (7): Alertas por tipo e gravidade · Alertas não lidos · Tempo até reconhecer · Tempo até resolver · Incidentes abertos por situação · Alertas sem tratamento · Incidentes por local e horário
- *Acesso, perímetro e patrimônio — quem entra, e o que acontece fora do horário?* (7): Pessoas não reconhecidas · Entradas fora do horário · Veículos e placas desconhecidos · Permanência em área restrita · Movimento em estoque e expedição fora do horário · Doca ou portão aberto sem operação · Cargas com conferência em vídeo
- *Segurança do trabalho — as pessoas estão protegidas?* (6): Uso de equipamento de proteção por área · Minutos sem equipamento de proteção · Acionamentos de pânico · Pânico de teste × real · Quedas e aglomeração · Saída de emergência obstruída
- *Presença e ocupação — quem está no posto?* (7): Pessoas por zona agora · Presença no posto · Tempo fora do posto ou do setor · Onde o setor esteve · Posto descoberto · Fluxo por horário · Primeira e última detecção do dia
- *Qualidade da IA — dá para confiar nos alertas?* (7): Taxa de alarme falso · Alarmes falsos por câmera por dia · Taxa de reconhecimento · Identificações corrigidas · Câmeras sem detecção há muito tempo · Alertas sem classificação · Cobertura da medição
- *Furto, exposição — quanto está em risco agora?* (6): Estoque sem pedido · Pedidos conferidos esperando coleta · Horas de área-chave sem câmera gravando · Pessoas que pedem e aprovam ajuste · Cargas reconferidas de surpresa · Inventário cíclico em dia
- *Furto, detecção — a empresa descobre sozinha?* (6): Alertas de furto por tipo, zona e turno · Como cada perda foi descoberta · Tempo do fato até a descoberta · Perdas que nenhum alerta pegou · Alertas com segundo sinal · Avisos pelo canal anônimo
- *Furto, resposta — alguém olha, e a tempo?* (5): Tempo até olhar · Tempo até o desfecho · Críticos sem dono · Prova preservada no prazo · Apurações abertas e dias paradas
- *Furto, perda apurada — quanto se perdeu, e por quê?* (5): Perda sem explicação · Perda por motivo · Perda confirmada como furto ou fraude · Valor recuperado · Perda na gravação sem peça
- *Furto, qualidade do alerta e fila — dá para confiar, e onde olhar primeiro?* (5): Procedência por regra · Inconclusivos · Avisos críticos por dia · Risco por zona · Risco por turno
- *Cobertura de posto — os postos que não podem ficar vazios ficaram cobertos?* (6): Postos críticos descobertos agora · Minutos de posto crítico descoberto · Cobertura de posto crítico · Maior período descoberto do dia · Descoberto com risco real · Horário em que mais descobre
- *Efetivo × escala — há gente suficiente em cada setor, em cada horário?* (6): Presentes × escalados × mínimo · Horas abaixo do mínimo · Aderência do setor à escala · Ausência prevista × imprevista · Funções de uma pessoa só · Fila × efetivo
- *Ausência individual — indício para conversar, nunca veredito (só o dono, depois do termo e do advogado)* (6): Tempo fora do posto no dia · Ausências longas · Dias com ausência longa · Padrões · Contra o próprio histórico e a mediana do setor · Explicação registrada
- *Qualidade do alerta de ausência — dá para confiar no que toca?* (6): Alertas disparados, suprimidos e sem dado · Taxa de alerta procedente · Alertas de ausência sem classificação · Críticos por dia · Zonas que mais disparam · Conferência manual
- *Resposta ao alerta de ausência — quando toca, alguém resolve?* (5): Tempo até alguém assumir · Tempo até o posto voltar a ficar coberto · Críticos sem resposta · Alerta que não chegou a ninguém · Desfecho

### 13. Sistemas — 6 de entrada + 44 de detalhe = 50
Pergunta do painel: Os sistemas da empresa estão de pé, conversando entre si, protegidos e dentro do orçamento — e o que depende de mim para destravar? Estado: liga em parte.

**Números de entrada**

- **Sistemas fora do ar agora** — Quantos e quais, com os minutos de interrupção em horário comercial no mês. Zero é o estado normal.
- **Ligações paradas e idade do dado mais antigo não entregue** — Sistema no ar com integração parada é a falha que ninguém vê até o pedido sumir.
- **Backup** — O banco com a cópia mais antiga e o banco há mais tempo sem teste de restauração.
- **Segurança** — Senhas e chaves expostas ainda sem troca, e contas de ex-colaboradores ainda ativas.
- **Aguardando sua aprovação** — Mudanças que só o dono libera, em quantidade e dias de espera. É o único número que depende só dele.
- **Custo do mês contra o orçamento** — Gasto de nuvem e IA até hoje, com projeção para o fim do mês.

**Todos os demais, por pergunta**

- *Disponibilidade e experiência — os sistemas estão de pé e quem usa sente isso?* (7): Sistemas fora do ar agora · Minutos de interrupção em horário comercial, no mês · Tempo para perceber e tempo para voltar · Ocorrências repetidas · Erros vistos pelo usuário · Lentidão · Chamados abertos
- *Integrações e avisos — os sistemas conversam, o dado chega inteiro e o aviso chega a alguém?* (9): Ligações paradas · Mensagens enviadas contra entregues · Idade do dado mais antigo não entregue · Mensagens rejeitadas aguardando conserto · Divergência entre o dono do dado e as cópias · Há quanto tempo cada sistema não manda indicador · Rotinas automáticas com falha · Alerta que não chegou a ninguém · Último envio do resumo diário
- *Mudanças nos sistemas — as correções e novidades chegam rápido e sem quebrar?* (7): Frequência de publicação · Tempo até publicar · Publicações com falha · Tempo de recuperação de publicação com falha · Publicações de emergência · Verificações automáticas quebradas · Aguardando sua aprovação
- *Dados e backup — se algo se perder hoje, quanto eu recupero e em quanto tempo?* (7): Último backup de cada banco · Quanto de trabalho eu perderia · Último teste de restauração · Tempo para restaurar · O que fica fora do backup · Crescimento do banco · Backups com falha
- *Segurança — tem porta aberta?* (7): Credenciais expostas · Idade da pior falha conhecida · Acessos de administrador · Contas de ex-colaboradores ativas · Tentativas de login suspeitas · Contas sem verificação em duas etapas · Tabelas com dado exposto
- *Custo e uso — quanto custa manter e quem está usando?* (7): Custo mensal por sistema · Custo mensal por fornecedor de nuvem · Custo de IA · Estouro contra o orçamento · Gasto sem uso · Usuários ativos por sistema · Estágio e uso de cada sistema

## 6. Metas, semáforo, alertas e avisos

- **Metas:** definidas pelo dono na administração, por mês, trimestre ou ano (vale a mais específica). Metas comerciais vêm do Champions. Sem meta, o banco devolve "sem meta", nunca percentual (`20261225100700_medida_comparacao.sql:138-185`).
- **Semáforo:** cinza = sem dado; amarelo = até 10% pior que a meta (proposta inicial); amarelo vira vermelho depois de 5 dias úteis.
- **"Precisa da sua atenção":** no máximo 7 itens, um por causa.
- **Canais:** WhatsApp e e-mail (Q9). Na hora só o crítico; o resto no resumo diário das 8h, dias úteis (Q15).
- **Silêncio:** alerta novo aparece só no painel por 2 a 4 semanas; você libera um a um (Q67/Q79, referência 8 acertos em 10). Segurança física vale desde o primeiro dia.
- **Destinatários:** posto crítico descoberto: você, coordenador do setor e coordenador de RH (Q63). Furto: você; sem leitura em 10 min, Danila (Financeiro); em 30 min o painel marca "ninguém viu" (Q78). Erro de integração: TI (Q68).
- **Limites iniciais ajustáveis:** entrega em risco a 2 dias; conta vencida há mais de 7 dias; cliente sem resposta 15 min (grave 30 min, Q82); sistema fora há mais de 5 min; volume não localizado 2h; envio parado 24h úteis (Q85); saída do posto até 5 min é ignorada (Q43).
- **Envio real:** as funções de envio ainda não foram publicadas (faltam a porta do Zapp e a sua aprovação do texto do resumo).

| Painel | Alertas | Na hora | Resumo 8h | Só no painel | Depende |
|---|---|---|---|---|---|
| 1. Visão geral | 5 | 5 | 0 | 0 | 0 |
| 2. Comercial | 20 | 6 | 13 | 1 | 0 |
| 3. Rentabilidade | 13 | 4 | 9 | 0 | 0 |
| 4. Financeiro | 26 | 9 | 12 | 5 | 0 |
| 5. Compras | 4 | 1 | 3 | 0 | 0 |
| 6. Estoque | 12 | 4 | 8 | 0 | 0 |
| 7. Gravação | 11 | 4 | 7 | 0 | 0 |
| 8. Logística | 14 | 6 | 8 | 0 | 0 |
| 9. Comunicação | 11 | 4 | 7 | 0 | 0 |
| 10. Pessoas | 33 | 8 | 24 | 1 | 0 |
| 11. Sentinela | 29 | 12 | 14 | 1 | 2 |
| 12. Visão | 80 | 15 | 32 | 2 | 31 |
| 13. Sistemas | 16 | 7 | 8 | 0 | 1 |
| **Total** | **274** | **85** | **145** | **10** | **34** |

**Alertas por pessoa** (só você vê; nascem desligados, atrás de `tempo_fora_por_pessoa`) — 7: Ausência longa · Tempo fora somado no dia · Ausência repetida · Sempre no mesmo horário · Saídas em dupla · Saída antes do fim · Demora para chegar ao posto depois da batida. Há outros alertas do catálogo que falam de uma pessoa (ex.: Sentinela e Pessoas) e não estão marcados assim no banco — ver lacuna L18.

**Nomes de todos os alertas, por painel**

- **1. Visão geral** — Pedido que não chega no prazo · Caixa abaixo do mínimo · Área em vermelho sem dono · Sistema-fonte fora do ar · Item envelhecendo na lista de atenção
- **2. Comercial** — Pedido de orçamento sem resposta · Orçamento urgente parado · Orçamento grande sem acompanhamento · Venda abaixo do piso sem autorização · Grande cliente sumindo · Meta do mês em risco · Meta do mês em atenção · Pedidos de orçamento parados · Orçamentos vencendo · Vendedor abaixo do ritmo · Conversão em queda · Recompra de evento sem orçamento · Concentração de receita · Motivo de perda mal preenchido · Arte sem fim · Previsão precisa de revisão · Cobertura da meta insuficiente · Previsão de 30 dias em queda · Data comemorativa fraca · Mês dependente de um negócio
- **3. Rentabilidade** — Pedido nascendo com prejuízo · Margem caindo no caminho · Compra mais cara que o orçado · Retrabalho em pedido grande · Entregue com prejuízo ou abaixo do piso · Frete pesado no pedido · Recuperação de frete baixa · Frete pago acima do cotado · Cliente grande e magro · Desconto subindo · Perda de margem alta · Margem sem fechar · Custo subindo sem reajuste
- **4. Financeiro** — Caixa abaixo do mínimo · Data em que o caixa cruza o mínimo · Dias de caixa abaixo do piso · Imposto ou folha sem saldo · Guia de imposto vencida · Grande cliente em atraso · Pedido novo para cliente em atraso · Crédito parado · Imposto acima do provisionado · Boletos vencidos ontem · A pagar hoje e amanhã · Inadimplência acima do limite · Concentração do a receber · Conciliação atrasada · Pedido entregue sem nota · Centro de custo estourando · Previsão de caixa errando muito · Multa ou juros de imposto · Compra sem título · Recebimento da semana fraco · Saídas concentradas · Caixa não aguenta atraso geral · Cliente que costuma atrasar com pedido alto · Perda esperada alta · Pico de dinheiro empatado · Perto de mudar de faixa de imposto
- **5. Compras** — Compra aguardando aprovação · Pedido fechado sem compra emitida · Atraso de fornecedor que ameaça o cliente · Divergência fora da tolerância
- **6. Estoque** — Volume recebido e não conferido · Reprovação em pedido com prazo curto · Volume de pedido não localizado · Compra que não chegou · Recebimentos de ontem sem conferir · Quarentena e devolução paradas · Material parado além do prazo da etapa · Divergência em aberto · Fornecedor com reprovação alta · Amostra vencida e sobra sem dono · Espaço e embalagem · Ajuste manual de saldo alto
- **7. Gravação** — Ordem que vai estourar a data · Máquina parada com ordens em risco · Perda de peças que obriga a recomprar · Gravadora externa não devolveu · Carga acima da capacidade · Ordem parada aguardando arte do cliente · Ordem parada aguardando material · Aprovação na primeira vez abaixo do piso · Reclamação de cliente por gravação · Custo de gravação acima do orçado · Manutenção preventiva vencida
- **8. Logística** — Previsão de entrega depois do prazo crítico · Volume sem movimentação em pedido com prazo curto · Tentativa de entrega sem sucesso · Extravio ou avaria · Volume pronto não coletado · Corrida urbana sem entregador · Entregas em risco contra a data prometida · Volumes parados · Entregas sem comprovante · Fatura de frete diferente do cotado · Sinistro e ocorrência sem resposta · Transportadora abaixo do piso · Frete urgente e corridas de correção altos · Entregas por pouco
- **9. Comunicação** — Cliente aguardando 1ª resposta · Ligação perdida sem retorno · Reclamação em pedido em andamento · Promessa vencida ligada a prazo · E-mails parados · Orçamento sem follow-up · Carteira sem contato · Fornecedor sem responder · Sobrecarga de conversas · Mensagens fora do expediente · Contatos sem cadastro
- **10. Pessoas** — Lista diária de presença · Férias perto do prazo sem data · Experiência vencendo sem decisão · Exame ocupacional vencido · Acidente de trabalho · Descanso entre jornadas · Setor parado com pedido em risco · Pedido parado entre etapas · Atividade de quem não está · Reincidência de atraso · Ausência do posto por pessoa · Indícios do cruzamento · Falta sem justificativa · Atestados curtos repetidos · Obrigações perto do prazo · Jornada fora da regra · Tarefa atrasada · Monitoramento sem dado · Termo de ciência pendente · Ponto batido sem sinal de trabalho · Trabalho sem ponto · Atividade fora do expediente · Almoço trabalhado · Pedido de preço sem orçamento · Promessa sem ação · Programas sem classificação · Fila aqui, folga ali · Voltas no pedido · Bastão no chão · Carga acima do grupo · Escalado sem trilha nenhuma · Relógios que não batem · Demais cruzamentos por pessoa e por setor
- **11. Sentinela** — *Furto de informação:* Cópia em massa para pendrive ou HD externo · Envio para nuvem pessoal · E-mail com anexo para endereço pessoal · Exportação de carteira de clientes ou tabela de preços · Consulta em massa fora da própria carteira · Impressão em volume de lista de clientes ou preços · Tentativas repetidas de capturar a tela · Acesso de quem não devia estar trabalhando · Conta de desligado ainda ativa · Janela de saída: aviso prévio ou desligamento marcado · Agente de monitoramento desligado ou removido · Dispositivo desconhecido seguido de cópia · Juntou e mandou · Senha emprestada · Venda que não anda · Pedido sem rastro do cliente · Cancelamento depois da comissão firme · Cadastro mexido antes de pagar | *Cruzado (parte do computador ou da conta do usuário):* Lançamento no estoque por quem não está presente | *Cobertura e conformidade do monitoramento:* Agente ativo em equipamento de pessoa sem termo assinado · Cobertura do agente abaixo do mínimo · Agente parado · Registro guardado além do prazo da política | *Tratamento das violações:* Violação crítica sem primeira análise · Violação alta sem tratamento · Contestação sem resposta · Regra errando demais · Reincidência · Dispositivo desconhecido conectado
- **12. Visão** — *Furto físico:* Gente no estoque fora do horário · Doca ou portão aberto sem operação · Veículo na doca sem coleta nem recebimento · Placa desconhecida que volta · Motorista ou terceiro dentro do estoque · Pedido conferido mexido antes da coleta · Permanência parada junto à doca, portão ou descarte · Saída com volume pela porta de pedestres · Câmera de área-chave tapada, virada ou desligada · Várias câmeras ou a gravação fora ao mesmo tempo · Material indo para o descarte fora da rotina · Área de alto valor acessada por quem não tem permissão · Mercadoria sozinha na doca · Carro de colaborador encostado na doca | *Cruzado de furto (parte de câmera, estoque ou expedição):* Diferença de inventário concentrada · Baixa de estoque sem saída física · Carregamento sem romaneio · Romaneio sem vídeo · Volumes carregados diferentes do romaneio · Reprovado na triagem que some · Sobra que some · Amostra sem retorno · Divergência de recebimento sempre com os mesmos · Conferência sem ninguém na doca · Presença sem ponto · Perda na gravação sem peça para mostrar · Passagem entre setores não confirmada · Saiu sem nota · Corrida paga sem pedido · Ponto cego com perda · Acúmulo na mesma zona e turno | *Posto ou setor descoberto:* Doca ou portão aberto sem ninguém · Veículo na doca sem conferente · Coleta na doca e expedição vazia · Máquina de gravação em uso sem operador · Setor-chave não abriu · Setor de operação vazio no expediente · Setor de escritório vazio no expediente · Dois setores-chave descobertos ao mesmo tempo · Setor zerado no almoço · Setor esvazia antes do fim do expediente | *Efetivo:* Efetivo abaixo do mínimo agora · Escala de amanhã abaixo do mínimo · Função de uma pessoa só, descoberta hoje · Aderência do setor à escala · Pausas sobrepostas · Fila crescendo com efetivo no mínimo | *Individual (só o dono; só depois do termo e do advogado; nunca na hora):* Ausência longa · Tempo fora somado no dia · Ausência repetida · Sempre no mesmo horário · Saídas em dupla · Saída antes do fim · Demora para chegar ao posto depois da batida | *Presença indevida:* Pessoa em zona restrita · Presença fora do expediente · Mais gente na zona que o previsto · Pessoa de outro setor em zona de operação · Permanência prolongada em zona de passagem · Pessoa sozinha em área de risco | *Cruzado de ausência (ponto, computador, tarefa, escala):* Bateu o ponto e não chegou ao posto · Posto vazio e computador ativo · No posto e computador parado · No posto sem ponto, ou depois da batida de saída · Intervalo não tirado · Ordem em andamento e bancada vazia · Cliente esperando e comercial vazio · Escalado sem nenhum sinal · Pessoa de férias, afastada ou desligada com sinal de presença · Alerta de ausência suspenso por falta de dado | *Câmeras, gravação e resposta:* Incidente crítico sem reconhecimento · Câmera comum fora do ar · Dias de gravação abaixo do exigido · Disco enchendo · Câmera barulhenta · Câmera muda · Alertas sem classificação | *Segurança do trabalho:* Acionamento de pânico · Uso de equipamento de proteção caindo · Botão de pânico sem teste
- **13. Sistemas** — Sistema já em uso fora do ar em horário comercial · Ligação entre sistemas parada · Credencial exposta · Backup de banco em uso real sem sucesso · Login suspeito em conta de administrador · Gasto fora do padrão em um fornecedor · Publicação com falha que não voltou ao normal · Sistema mudo para o painel · Rotina automática com falha · Teste de restauração vencido · Falha grave de segurança em componente de terceiro · Mudança aguardando aprovação do dono · Verificações automáticas quebradas · Divergência entre o dono do dado e a cópia · Banco perto do limite do plano · Projeção de gasto acima do orçamento

## 7. Outras informações relevantes

### 7.1 Fontes e estado por painel

- **1. Visão geral** (aguardando implantação): Finance (notas, caixa, a receber, margem); Champions (pedidos, metas, datas); Gifts (orçamentos); Supply (compras); Estoki (recebimento e triagem); Fast (gravação e manuseio); Loggi e Lalamove (expedição e entrega); Zapp, Hello e Fuxico (contato com o cliente); Departamento Pessoal (ausências); Sentinela e Visão (alertas); Fator X (previsões guardadas e texto do resumo das 8h); Quadro de tarefas dos sistemas donos (tarefas delegadas); Promo 360 (monitor das fontes e da própria lista de atenção). A operação real ainda roda fora dos sistemas novos e o Promo 360 não recebe dado de nenhum deles; leitura pronta hoje só a do Fast e o aviso de status do Loggi. A jornada por etapa depende de o Champions passar a receber o status de cada etapa (hoje tem 5 status).
- **2. Comercial** (aguardando implantação): Champions (pedidos fechados, metas, comissão, motivo de perda); Gifts (orçamentos); Promo Design (versões de layout); Singu (cliente, ramo, histórico de contatos); Zapp, Hello e Fuxico (momento em que o cliente pediu o orçamento); Finance (faturado); Fator X (previsões guardadas). O atendimento real ainda está no sistema antigo e o Champions tem só dados de teste; o Promo 360 não recebe dado de nenhum sistema. Motivo de perda ainda é opcional no Champions e a data do evento não existe em sistema nenhum.
- **3. Rentabilidade** (aguardando implantação): Finance (receita líquida, impostos da venda, custos lançados); Champions (pedidos, desconto, comissão, frete cobrado); Gifts (preço de tabela e margem prevista no orçamento); Supply (custo de compra e frete de compra); Fast (gravação, manuseio e retrabalho); Estoki (perdas na triagem); Loggi e Lalamove (frete de entrega e corridas); Singu (cliente e ramo de atividade). Nenhum sistema publica margem hoje, e compras e frete reais ainda estão no sistema antigo. Falta também uma chave comum de pedido para juntar venda, compra, gravação e frete do mesmo pedido.
- **4. Financeiro** (aguardando implantação): Finance (caixa, títulos a receber e a pagar, notas, impostos, conciliação); Champions (pedidos em carteira, comissão); Supply (compras emitidas); Departamento Pessoal (folha e encargos); Loggi e Lalamove (data da entrega); Singu (cliente e ramo); Fator X (previsões guardadas); Contador (regime e ficha tributária de cada empresa). O financeiro real ainda está no sistema antigo (cerca de 5.256 parcelas contra cerca de 20 títulos de teste no Finance) e o Finance não publica contas a receber nem caixa. O regime tributário das três empresas não está escrito e a consulta ao contador não foi enviada.
- **5. Compras** (aguardando implantação): Supply (compras, cotações, aprovações); Estoki (chegada e triagem); Champions (pedido fechado e data prometida ao cliente); Finance (nota fiscal, valor pago, faturamento); Gifts (preço cotado no orçamento). As compras de verdade ainda acontecem no sistema antigo (cerca de 3.350 itens lá contra 34 pedidos no Supply), e o painel não lê o sistema antigo. Além disso o Supply hoje marca pagamento como pago sozinho, o que falsearia os números.
- **6. Estoque** (aguardando implantação): Estoki (recebimento, triagem, saldo, posições, amostras, expedição); Supply (pedido de compra, data prevista, tratativa com fornecedor); Finance (nota fiscal e valores); Fast (gravação e manuseio); Champions (pedido e data prometida ao cliente); Singu (fornecedor, cliente, reclamações); Loggi e Lalamove (frete de amostras); Visão (apoio opcional de câmera na área de recebimento). O Estoki ainda não registra tempo parado por setor nem as quantidades aprovadas e reprovadas na triagem, e não controla amostra, sobra e saída para gravação. A operação real segue fora dos sistemas novos, que o painel não lê.
- **7. Gravação** (liga em parte): Fast (ordens, fila, máquinas, gravação e manuseio); Champions (pedido e data prometida ao cliente); Promo Design (layout, rodadas e aprovação da arte); Gifts (valor de gravação do orçamento e tempo padrão por técnica); Estoki (liberação da triagem e conferência de retorno); Supply (gravadora externa e compra de reposição); Finance (custos); Singu (reclamação de cliente); Departamento Pessoal (escala, férias, atestados, horas extras); Loggi e Lalamove (transporte de ida e volta da gravadora); Zapp e Fuxico (data da resposta do cliente). O Fast é o único sistema com dado real e leitura pronta hoje. Mas ele não tem tempo padrão por técnica, capacidade nem causa do erro, e guarda a técnica misturada num campo só; por isso 'vai caber?', desempenho e causa do erro ficam esperando.
- **8. Logística** (aguardando implantação): Loggi (transportadoras, coleta, rastreio, ocorrências, cotação de frete); Lalamove (corridas urbanas em São Paulo); Estoki (expedição e saída do volume); Champions (pedido, data prometida e, no futuro, data do evento); Finance (frete pago, faturas, receita, indenizações); Fast (volume pronto e embalagem); Gifts (frete estimado no orçamento); Singu (endereço, cadastro de transportadora, registro do cliente); Zapp, Hello e Fuxico (avisos e conversas com cliente e transportadora); Supply (etapa de compra no tempo total do pedido). O frete e as entregas de verdade ainda estão no sistema antigo, que o painel não lê; o Loggi novo está sem movimento e o '92% no prazo' da tela dele é número fixo. Faltam ainda a data-limite de despacho e a data do evento, que não existem em sistema nenhum.
- **9. Comunicação** (aguardando implantação): Zapp (WhatsApp da empresa); Hello (telefone da empresa); Fuxico → Singu (e-mail corporativo; integração a construir); Singu (clientes, fornecedores e transportadoras); Fator X (resumos e leituras por IA); Gifts e Champions (orçamentos e pedidos); Supply e Loggi (compras e transporte); DP V3 (escala de trabalho de cada colaborador). O atendimento real ainda corre no Whaticket e no celular, e a telefonia no Bitrix; o painel só lê os sistemas novos. Faltam ainda a leitura do Gmail pelo Fuxico, a ligação do Fator X com Zapp, Hello e e-mail, e a porta de envio de alertas do Zapp.
- **10. Pessoas** (aguardando implantação): DP V3 (pessoas, ponto, escala, faltas, afastamentos, custo, obrigações, posto de cada um); Quadro de tarefas de cada sistema (tarefas delegadas); Sentinela (computador ativo ou parado, programa em uso); Visão (posto ocupado e pessoas na zona do setor, sem identificar rosto); Zapp e Hello (conversa e ligação em curso); Champions, Gifts, Promo Design, Supply, Estoki, Fast, Loggi e Finance (entrega de cada setor e etapas do pedido); Fator X (resumos por IA). O DP está com dados de demonstração e sem porta de saída; o quadro de tarefas não publica criação nem quem delegou; não há chave única da pessoa entre os sistemas. O Visão não tem posto individual nem a regra dos 5 minutos, e a trava do termo de ciência ainda está a construir no Sentinela e no Visão.
- **11. Sentinela** (aguardando implantação): Sentinela (agentes, violações, contestações, uso do computador); Departamento Pessoal V3 (jornada, ponto, férias, afastamento, aviso prévio, desligamento, termo de ciência); Singu (carteira de clientes, cadastros); Champions, Supply, Finance e Loggi (pedido, compra, nota, entrega, comissão); Gifts e Fuxico (exportações e e-mail: a verificar); Estoki (lançamentos de estoque). O Sentinela está sem nenhuma regra cadastrada e sem coleta desde agosto; a tela de indicadores atual mostra número fictício. A trava do termo de ciência ainda vai ser construída e o DP não tem porta de saída para ponto, férias e desligamento.
- **12. Visão** (aguardando implantação): Visão (câmeras, zonas, placas, alertas); Departamento Pessoal V3 (escala e turnos por setor, ponto, férias, afastamentos, posto de cada pessoa, quem cobre quem); Estoki (romaneio, recebimento, inventário, ajustes); Loggi e Lalamove (coletas e corridas); Fast (ordens de gravação); Sentinela (computador ativo ou parado); Zapp (conversa de cliente sem resposta); Finance (nota fiscal, frete pago, valor recuperado); Singu (placas de transportadoras e fornecedores); Administração do Promo 360 (efetivo mínimo, postos críticos, regras por cargo e setor). O Visão tem 6 câmeras no total, não guarda vídeo, não tem posto individual nem a regra dos 5 minutos, não lê a escala do DP e não envia nada a outro sistema; a tela atual mostra número fictício. Nenhum alerta de furto ou de ausência funciona hoje, e nada por pessoa liga antes do termo de ciência e do parecer do advogado.
- **13. Sistemas** (liga em parte): Verificação automática do próprio Promo 360 (teste de acesso e sinal de vida de cada sistema); Provedores de hospedagem e de banco de dados (backup, tamanho, publicações); Repositório de código (publicações, testes automáticos, varredura de senhas e falhas); Fila de mensagens entre os sistemas (kit de eventos); Registro de erros, desempenho e acesso de cada sistema; Departamento Pessoal V3 (desligamentos, quem deveria usar cada sistema); Finance (contas a pagar e orçamento de nuvem); Fator X (custo de IA); Zapp (entrega dos alertas e do resumo diário); Faturas dos fornecedores de nuvem e de IA. Teste de acesso, backup, publicações e faturas vêm de provedores e do repositório e podem ligar assim que o Promo 360 existir. Integrações, entrega de alertas, chamados, registro de ocorrências e estágio de cada sistema ainda não têm porta de saída ou não têm dono.

### 7.2 Previsões

Uma previsão só para a empresa, calculada uma vez e guardada no Fator X; painel, Champions e Finance mostram o mesmo número (Q66). Previstas nas fichas (não aparecem na tela):

- **Visão geral:** Fechamento do mês · Orçamentos grandes: sim ou não · Semana mais apertada do caixa · Pedidos com entrega em risco · O que mudou na previsão desde ontem · Cartão padrão e página 'posso confiar?'
- **Comercial:** Fechamento do mês · Cobertura da meta pela carteira · Vendas em 30, 60 e 90 dias · Chance de fechar de cada orçamento · Orçamentos grandes: sim ou não · Clientes que deveriam ter recomprado · Calendário de datas · Divisão por empresa emissora · Cartão padrão e página 'posso confiar?'
- **Financeiro:** A receber pela data provável · A pagar em 30, 60 e 90 dias · Caixa em 13 semanas e semana mais apertada · Cenários de caixa · Risco de atraso de pagamento por cliente · Perda esperada por idade do vencido · Comissões a pagar · Dinheiro empatado pela carteira de pedidos · Impostos a pagar em 30, 60 e 90 dias · Distância até a próxima faixa ou limite do regime · Cartão padrão e página 'posso confiar?'
- **Gravação:** Ordens em risco de atraso — data de término prevista de cada ordem (fila + preparo + gravação + manuseio) contra a data de saída. Projeção por regra, não por IA. · Vai caber? — carga contra capacidade dos próximos 10 dias úteis, por técnica. Só liga quando houver tempo padrão e capacidade cadastrados.
- **Logística:** Entregas em risco — previsão de chegada informada pela transportadora contra a data prometida. É projeção por regra, não por IA. · Pedidos que só chegam com frete urgente — prazo de transporte por destino contra a data prometida, para decidir hoje.
- **Visão:** Disco de gravação — dias estimados até encher, no ritmo atual. · Escala de amanhã — às 16h da véspera, quais setores ficarão abaixo do efetivo mínimo.
- **Sistemas:** Custo de nuvem e IA — projeção para o fim do mês pelo ritmo atual, por fornecedor, contra o orçamento. · Banco de dados — data estimada em que cada banco atinge o limite do plano contratado.

### 7.3 Cruzamentos e decisões de negócio

- Cruzamento Visão × Sentinela × tarefas × ponto × conversas (dono, 23/12 11:49; Q42): catálogo em `docs/paineis/complementos/42-cruzamento-linha-do-dia.md`. Indício nunca vira advertência automática; regra com mais de 30% de descarte é revista.
- Risco de furto e ausência de setor: `complementos/27a-risco-de-furto.md` e `27b-ausencia-do-setor.md` (Q27).
- O painel só enxerga (Q4): não grava nem reprocessa; cada sistema reprocessa a própria fila. Atualização de 1 em 1 minuto (Q3). Uso no computador (Q2). Sistema separado (Q11).
- Sem veículo próprio (Q46): frete interno = corridas Lalamove em São Paulo.
- Atendimento mede velocidade, não encerramento; sem percentual composto inventado; produto sem estoque no fornecedor não é ponto negativo (`docs/BRIEF.md`).
- Monitoramento de pessoa só liga após termo de ciência e parecer (LGPD). Texto de resumo por IA guardado 30 dias (Q81); vídeo 30 dias (Q89), ambos a confirmar com o advogado.
- Painel não exporta nem baixa dados.

## 8. Lacunas

### 8.1 Falado na conversa e diferente (ou ausente) no que existe

- **L01 Períodos.** Conversa: hoje, semana, mês, trimestre, ano (Q29). Tela: este mês, mês anterior, trimestre, ano. Banco: este mês, semana, hoje. Só "este mês" existe nos dois (`useIndicadores.ts:47`; `20261225100700_medida_comparacao.sql:45-61`).
- **L02 Entrada não segue filtro.** Conversa: recorte vale para a tela inteira. Banco: `api.entrada` não recebe empresa, período nem nível (`20261225102400_api_motor.sql`); confirmado também na auditoria de design de 24/12.
- **L03 Descer até a pessoa.** Conversa: "por colaborador, por departamento, pela empresa toda" (Q31). Tela: não há botão nem lista; `descer` nunca é chamado (`useRecorte.ts:74`).
- **L04 Empresa separada.** Conversa: "juntos e separados, eu escolho" (Q54). Tela: só "Todas"; os nomes das empresas não foram cadastrados.
- **L05 Comparar pessoas.** Conversa: "dados de cada pessoa e comparativos dela com outros colaboradores" (Q41). Fichas: excluem tempo ativo, presença e volume de mensagens/ligações das listas, exigem grupo de 5 e amostra de 20, lista com nomes só para o dono. Levantei o conflito na conversa e você não respondeu especificamente.
- **L06 E-mail de cada colaborador (Q34).** Conversa: "já vão ser integrados ao ecossistema". Documentos: os indicadores existem, mas a integração das caixas não foi construída e a decisão registrada no manual cobre só e-mail de clientes e fornecedores.
- **L07 Resumos (mensagens, ligações, e-mails).** Conversa: pedidos em 11:44. Catálogo: há "Resumo diário por colaborador" e "Resumo sob demanda"; não há indicador separado de resumo de ligações ou de e-mails; depende do Fator X (não ligado) e da chave `resumo_ia_ligacoes` desligada.
- **L08 Tempo fora da estação.** Conversa: "tempo que a pessoa saiu da estação ou do setor". Fichas: "Tempo fora do posto" (Pessoas e Visão); a visão por pessoa e o "onde esteve" nascem desligados; a proposta de tratar como "tempo em posto" ficou marcada como a confirmar.
- **L09 Frete interno "por produto e por pedido".** Existe (P03.F4.I03), mas cobre só corridas Lalamove em São Paulo; outros custos internos de movimentação não entram.
- **L10 Ficha do colaborador ("um resumo desse colaborador na empresa").** Catálogo: "Resumo do colaborador" (P10.F4.I01). Não há página nem função `ficha_colaborador`, prometida no plano (ESPINHA §3.5).
- **L11 Linha do dia, linha do pedido e página "posso confiar?".** Aprovadas/planejadas; não construídas.
- **L12 Posto, cargo e setor gerenciáveis (Q59, Q60).** Há tabelas, não há tela. O cadastro de turnos no DP foi assumido e nunca confirmado.
- **L13 Itens menores.** "Máquina ligada sem operador" não está nos alertas de Gravação; etapas da jornada (Q86) e definições do módulo Controles (Q87) ainda pedem conferência.

### 8.2 Documentado, mas você nunca aprovou explicitamente

- **L14 OKRs:** aprovados só em bloco (formato Q22 e o "1" final); nenhum um a um.
- **L15 "Onde tive de escolher" (23 pontos da página de aprovação):** o "1" de 23/12 15:10 foi interpretado como aprovação geral; os pontos não foram respondidos um a um. Inclui: entrada com 6 números em 12 painéis quando a regra era 5 (há só a aprovação da Q75: 5 em destaque + "ver todos").
- **L16 Confirmações presumidas:** Q23, Q24, Q25, Q40, Q45, Q47, Q48 foram dadas como respondidas pelo manual, "salvo se você disser o contrário"; não houve "de acordo" expresso. Segurança física no primeiro dia (Q67) e cadastro de turnos (Q60) também foram presumidos.
- **L17 Valores propostos por mim:** semáforo amarelo em 10%, 5 dias úteis para virar vermelho, grupo mínimo 5, amostra 20, 7 itens em "atenção", tela sai após 30 min sem uso.

### 8.3 Sem fonte de dado, sem ligação ou sem proteção hoje

- **L18 Proteção de dado de pessoa incompleta no banco:** número por pessoa já exige permissão de dado sensível (`20261225100200_medida_recorte.sql:33-49`, `100300:61-63`). Falta marcar os indicadores de salário/folha, advertência e atestado como sensíveis (só margem está marcada, `100300:11`): totais por empresa ou departamento ficam visíveis a quem tem o painel. No nível pessoa, qualquer uma das três permissões libera todos os números por pessoa, e a chave de comparação entre pessoas não é checada. Ainda não há dado carregado.
- **L19 Fontes:** nenhum sistema ligado; 11 de 13 painéis aguardam implantação. Só 21 dos 719 indicadores têm unidade e fonte preenchidas (`catalogo/atributos.json`).
- **L20 Alertas:** 270 dos 274 não estão ligados a um indicador; ficam cadastrados e não são avaliados.
- **L21 Gravação:** o Fast entrega hoje 1 dos 6 números de entrada ("Aprovação na primeira vez").
- **L22 Sem dono no ecossistema:** data do evento do cliente, chamados de TI, estágio de cada sistema, capacidade, chave única de pessoa e de pedido; o Visão tem 6 câmeras e sem vídeo.
- **L23 Administração:** período padrão, metas, OKRs, limites, tolerâncias, destinatários e permissões têm (em parte) banco, mas a tela só explica.
- **L24 Resumo diário:** aprovado em 24/12, às 7h, com "Notas emitidas" = Faturamento e "Contas da semana" = A pagar em 7 e 30 dias.

### 8.4 Filtros prometidos e não construídos

- **L25** Departamento/setor e pessoa (seletor e descida por clique).
- **L26** Cliente, ramo, produto, unidade: colunas no banco, sem controle na tela.
- **L27** Fornecedor, pedido, canal, técnica, máquina, transportadora, rota, câmera/zona, sistema, turno, cargo: só nos documentos.
- **L28** Hoje e semana (botões); cálculo de mês anterior, trimestre e ano; empresas separadas; comparação lado a lado; linha do dia e do pedido.

### 8.5 Documentos desatualizados

- **L29** As fichas 11 e 12 ainda dizem que o substituto do alerta de furto está "a confirmar"; a Q78 já definiu (Danila, Financeiro).
- **L30** `docs/MELHORIAS-E-DECISOES.md` ainda abre dizendo que o sistema não foi criado, e a cópia em `_docs/Promo_360` difere da do repositório (vale a do repositório).
