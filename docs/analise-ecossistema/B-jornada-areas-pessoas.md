# Frente B — Jornada do pedido, áreas e pessoas: o que o manual do ecossistema diz ao Promo 360

Data: 23/12/2026. Material lido: `~/projetos/Promo_Ecossistema/ECOSSISTEMA/` (capítulos 00, 03, 04, 05 e C; anexos de organograma, acessos, tarefas, automação e a pasta `planos-tarefas/`; os dois guias de leitura).

**Como este arquivo está montado.** Cada seção tem duas camadas:
- **Consolidado** — a resposta curta, juntando todo o material.
- **Detalhe por material** — as tabelas completas, uma por arquivo lido, com a evidência linha a linha.

**Limites que valem para o arquivo inteiro.**
- Só leitura de arquivos. Nenhum banco, código, serviço ou internet foi consultado.
- As marcas [CONSTRUÍDO], [PARCIAL], [A CONSTRUIR] e [DEFEITO] são as do manual. Não foram conferidas.
- O manual é de 06 a 22/12/2026 e não conhece o Promo 360 (decidido em 23/12).
- Nenhum sistema está em produção (00:107; LP:23). Tabela vazia não é falha.
- "(inferência)" marca o que é dedução minha ou de um leitor; o resto é "o material diz".
- Pessoas aparecem só por cargo; primeiro nome só em papel de gestão, como o manual faz.
- Segredos: nenhum valor foi copiado. Onde há segredo está anotado na seção 8.

**Siglas das evidências.**

| Sigla | Arquivo |
|---|---|
| 00 | `capitulos/00-CAPA-E-VISAO-GERAL.md` |
| 03 ou J | `capitulos/03-JORNADA-DO-PEDIDO.md` |
| 04 | `capitulos/04-DEPARTAMENTOS.md` |
| 05 | `capitulos/05-COLABORADORES.md` |
| C | `capitulos/C-PAPEIS-E-FRONTEIRAS.md` |
| ORG | `anexos/ORGANOGRAMA.md` |
| GA | `anexos/GESTAO-DE-ACESSOS.md` |
| TKC | `anexos/TAREFAS-KANBAN-CALENDARIO.md` |
| APE | `anexos/AUTOMACAO-POR-ETAPA.md` |
| PBS | `anexos/planos-tarefas/PROCESSOS-BITRIX24-POR-SISTEMA.md` |
| MPT | `anexos/planos-tarefas/tarefas200/motor-promo-tarefas.md` |
| PLANO ou P200 | `anexos/planos-tarefas/PLANO-200-ETAPAS-TAREFAS.md` |
| P300 | `anexos/planos-tarefas/PLANO-300-ETAPAS-TASK-GIFTS.md` |
| LP | `LEIA-PRIMEIRO-AGENTES-IA.md` |
| MD ou MELHORIAS | `_docs/Promo_360/MELHORIAS-E-DECISOES.md` |
| P01, P01v | `_docs/Promo_360/paineis/01-visao-geral.md` |
| P10, P10p, 10 | `_docs/Promo_360/paineis/10-pessoas.md` |

## Os 12 achados que mais mudam o projeto

| # | Tipo | Achado | Evidência |
|---|---|---|---|
| 1 | CONTRADIÇÃO | O manual inteiro ainda diz "painel de diretoria = módulo Diretoria do Champions (DD-08, 13/12/2026)". A Q11 (23/12) é mais recente e vale. O manual precisa ser corrigido para ninguém construir o painel duas vezes. | 00:347; 05:17, 05:56; 04:104; P200:2758-2777; MD:27 |
| 2 | GAP | A jornada por etapa não tem fonte hoje. O Champions tem 5 status de pedido; os 19 status por evento são [A CONSTRUIR]; os eventos de produção não saem do sistema dono. | 03:141; 03:113-135; 00:339; J:1777, J:1829, J:2214 |
| 3 | GAP | Não existe um lugar único de tarefas. O `promo-tarefas` é um módulo copiado em cada sistema, sem uso em produção (0 tarefas, cerca de 8 perfis). A base comum de produtividade do painel Pessoas não tem dado nem histórico. | P300:3, P300:13, P300:4301; MPT:170; PLANO:311-314, PLANO:101 |
| 4 | RESPONDE Q40 | O manual já dá a "entrega" e a régua de cada função (tabela na seção 0-B) e a fórmula de tarefas: concluídas no prazo, em horas úteis, sem contar a tarefa que a pessoa cria para si. | 04:217, 04:243, 04:301, 04:480; 05:196-220; P300:2813, P300:4096 |
| 5 | RESPONDE Q23, Q24, Q25 | O dono já fixou o tempo-padrão por etapa: aceite 15 min; recebimento 4 h; triagem 8 h; laser 24 h; manuseio 8 h; expedição 24 h; estoque sem pedido 30 dias (plano-D51; regra desde 21/12/2026, DD-159). | 05:213-214; J:1788, J:1824, J:2059, J:2110, J:1799; TKC:318 |
| 6 | RESPONDE Q45 / CONTRADIÇÃO | No uso real, frete "interno" é a corrida Lalamove em São Paulo e "externo" é transportadora. O painel escreveu "interno = veículo próprio". Veículo próprio não tem sistema nem registro (Q46 segue aberta). | J:1557, J:1597, J:2200; APE:460; 04:340; P200:55 |
| 7 | RESPONDE Q47 e Q48 (em parte) | Piso de margem: abaixo de 2× o custo vira aviso ao Coordenador Comercial, sem bloqueio (DD-150, 14/12/2026). Rateio: quando a cotação junta pedidos, o frete é rateado pelo valor de cada item (V5-16); fora isso, "rateio sem decisão". | 04:216; 03:166; 03:270; J:2477 |
| 8 | CONTRADIÇÃO | Os 9 setores do painel Pessoas não batem com a estrutura real. Faltam Manuseio e Embalagem (11 contas, o maior time), Logística (3) e Tecnologia (7). "Atendimento" não existe como departamento. Arte são dois times. Expedição é do Estoki. | 04:15-44, 04:436, 04:337, 04:94-98; ORG:39-62 |
| 9 | CONTRADIÇÃO | A ordem da jornada no painel está errada em dois pontos: o crédito vem antes da formalização; a nota fiscal sai antes do despacho ("sem nota ninguém despacha"). "Entregue, sem nota" só vale no modo remessa. | TKC:332; APE:334-338; J:2224, J:2229, J:2366 |
| 10 | CONTRADIÇÃO (ponto legal) | O painel diz que o Sentinela "não registra o que foi digitado". O fluxo ativo do legado lê o texto digitado, manda a uma IA externa e gera PDF público. A matriz de acessos só libera Sentinela e Visão à Diretoria, e depois do termo assinado. | 04:558; C:163; GA:467; MD:210 |
| 11 | RESPONDE Q50 | O manual já tem o molde de "administrador parcial": Dono tudo; coordenação só o próprio time; Diretora Financeira no financeiro; DP/RH na Central de Acessos; TI técnico sem dado de negócio. Exportar é zero para todos, inclusive diretoria. | GA:404-411, GA:468, GA:542; 04:124 |
| 12 | INSIGHT | O diretor já recebia: resumo diário por WhatsApp com 7 indicadores, entregas paradas às 8h, risco de atraso, contas da semana toda segunda 07h, "entregue sem faturamento" semanal, ranking anual e 20 maiores clientes. Vários estão com erro ou sem herdeiro. | 04:563, 04:1122, 04:713, 04:660; 05:224-236; J:2297, J:2302; P200:47 |

## 0. Perguntas específicas desta frente

### 0-A. Jornada do pedido (P01 a P45 e P32b)

**Consolidado.**
- A tabela passo a passo (dono, evento de entrada e de saída, prazo, o que medir, estado) está no detalhe abaixo: P01–P22 em "Jornada, 1ª metade" e P22–P45 em "Jornada, 2ª metade".
- Dono do pedido: Champions (DD-01; LP:18). Cada sistema devolve status a ele — hoje isso é [A CONSTRUIR] (00:339; 03:141).
- Nenhuma integração foi exercitada de ponta a ponta (00:241, 00:340; C:364-380).
- O movimento real ainda roda no legado: Bitrix, n8n, planilhas e painel da VPS (LP:24; J:1421, J:2439). Como o Promo 360 lê só os sistemas novos, o painel fica sem movimento real até o corte do legado (inferência).

**Passos sem marcação própria** (evento ou status de passagem), segundo a leitura da 2ª metade:

| Passo | O que falta | Evidência |
|---|---|---|
| P30 (armazenar aguardando gravação) | Sem robô, sem regra de tarefa; o status só existe na tabela-alvo | J:1858, J:1862, J:126 |
| P32b (gravação externa) | Sem regra de tarefa; "enviada" e "retornou" só na tabela-alvo | J:2029, J:128 |
| P41 (conferir e pagar o frete) | Sem evento próprio; reusa `pagamento.solicitado`; "CT-e conferido" não tem nome | J:2459 |
| P44 (comissão) | Só `comissao.apurada`; sem coluna e sem regra numerada | J:2587, J:2592 |
| P45 (pós-venda) | Tem entrada, não tem saída marcada | parte 2, S0 |
| P26 e P27 (frete de entrada) | Têm evento, mas nenhuma regra de tarefa nem prazo | J:1661, J:1736 |

Na 1ª metade (P01–P22) todos os passos têm marca de estado no índice do capítulo (03:65-102), mas as regras de tarefa 10 a 14 e 18 têm prazo só como "proposta".

**De-para das 12 etapas do painel (P01:99-112) com o manual** — os pontos a corrigir:

| Etapa do painel | O que o manual diz | Evidência |
|---|---|---|
| Análise de crédito "depois de formalizado" | Crédito vem antes: Validar dados → Crédito → Aguardando formalização → Formalizado | TKC:332; APE:334-338 |
| Formalização (fonte "Gifts, Fuxico") | É do Champions; só vale "APROVADO" vindo do e-mail corporativo do contato (RN-24). O evento ainda não existe | PLANO:267, PLANO:851-856; 04:216 |
| Arte e layout | É do Promo Design (Criação e Fechamento de O.S.), não do Gifts nem do Fast | 04:90-91; PLANO:1086-1165 |
| Gravação externa | Fica no Supply, não no Fast | PLANO:1374 |
| Expedição (fonte "Loggi, Lalamove") | Expedição – Saída é quadro do Estoki | 04:98; J:2110 |
| "Entregue, sem nota" | A nota de saída vem antes do despacho. Depois da entrega vem a NF de venda (até 3 dias) e o boleto, só no modo remessa | J:2224, J:2366; 04:481, 04:497 |
| Faltam no painel | Fechamento de O.S., pagamento ao fornecedor, primeira peça, manuseio, frete de entrada, pós-venda, comissão | 03:65-102 |

**O que dá para medir por etapa** (quantidade, valor, dias parados, gargalo): só depois dos eventos de passagem existirem. Hoje dá para contar dentro de cada sistema, sem ligação com o pedido do Champions (04:352, 04:463; C:249-256).

### 0-B. Departamentos e funções reais

**Lista real.** Duas contagens convivem (04:9-13; ORG:39-62; GA:164-189):
- Taxonomia do dono para 2026: 23 grupos de trabalho (24 com Contabilidade, que é externa).
- Bitrix ao vivo em 06/12/2026: 27 departamentos, 58 contas ativas. Uma pessoa pode estar em mais de um; a soma não fecha em 58.
- Referência antiga: set/2024, 23 pessoas em Rio Verde e 28 em São Paulo = 51 (ORG:15). Nomes de 2026: NÃO VERIFICADOS (ORG:5, ORG:297).
- O organograma real não está em nenhum sistema novo; o DP V3 tem departamentos de demonstração (ORG:248, ORG:259; 04:537).

**Contas ativas por departamento** (Bitrix, 06/12/2026; 04:15-44):

| Departamento | Contas ativas | Polo | Sistema | Observação |
|---|---|---|---|---|
| Diretoria (raiz) | 4 | RV | Champions, Finance | Sem painel próprio |
| Comercial – Closer | 10 (8 executivos + diretor) | RV | Champions, Singu | Coordenação comercial acumulada pelo diretor (DD-33, 14/12/2026) |
| Comercial – SDR | 0 | RV | Champions | Cargo vago |
| Inteligência de Dados | 0 | RV | Lux → Singu | Cargo vago |
| Arte – Criação | 2 | RV | Design | 1 designer atende 2 times de venda |
| Arte – Final (Fechamento de O.S.) | 1 | RV | Design | |
| Compras | 3 | RV | Supply | Sem chefe marcado |
| Logística | 3 | RV | Loggi, Lalamove | |
| Estoque e Triagem | 2 | SP | Estoki | Sem chefe marcado |
| Expedição – Entrada | 3 | SP | Estoki | As mesmas 3 pessoas da Saída (04:389) |
| Expedição – Saída | 3 | SP | Estoki | |
| Gravação | 2 + Serigrafia 2, Laser 3, Tampografia 0, DTF 1 | SP | Fast | |
| Manuseio e Embalagem | 11 | SP | Fast | 10 contas de embalador, 4 paradas há mais de 90 dias (04:451) |
| Financeiro – Contas a Pagar | 2 | RV | Finance | Mesma chefe dos três |
| Financeiro – Faturamento e CR | 4 | RV | Finance | |
| Auditoria, Gestão de Produtividade e Patrimônio (Controladoria) | 1 | RV | Finance | |
| Departamento Pessoal | 1 | RV | DP V3 | |
| RH | 1 | RV | DP V3 | |
| Tecnologia e Processos | 7 | RV | Fator X, Sentinela, Visão | Um deles faz prospecção |
| Manutenção, Conservação, Limpeza | 0 | SP/RV | Fast (TPM) | Sem titular |
| Marketing, Importação, Catálogo | não existem | — | — | Sem quadro definido |

**Os 9 setores do painel batem?** Batem em parte (detalhe em "Departamentos", S0.3):

| Setor do painel | Veredito |
|---|---|
| Comercial | Bate para Closer. SDR e Inteligência têm entrega diferente e estão vazios |
| Atendimento | **Sobra.** Não é departamento; é um canal feito por vendas, financeiro, logística e compras (04:202) |
| Arte e layout | **Separar** em Criação (8 h úteis por mockup) e Fechamento de O.S. (mesmo dia). Fonte: Design |
| Compras | Bate |
| Estoque e triagem | Bate; "recebimentos conferidos" é entrega da Expedição – Entrada |
| Gravação | Bate; recorte por técnica já existe |
| Expedição | **Separar Logística.** Expedição = Estoki; Logística = Loggi e Lalamove |
| Financeiro | Bate como grupo; recortar em Contas a Pagar, Faturamento/CR e Controladoria |
| Administrativo | Bate para DP e RH |
| **Faltam** | Manuseio e Embalagem (11), Logística (3), Tecnologia e Processos (7), Controladoria (1) |

**"Entrega" de cada função e medida de produtividade (Q40).** Tabela completa, função por função, no detalhe "Departamentos", S0.4. Resumo da régua que o manual já dá:

| Função | Entrega | Régua já escrita | Evidência |
|---|---|---|---|
| Closer | Orçamento, pedido, carteira | R$ 400 mil e 30 pedidos por mês (confirmada 22/12/2026); orçamento em 4/24/48 h; conversão acima de 30% | 05:70; 04:217, 04:220, 04:229 |
| SDR | Lead aquecido | 1º contato em 1 h útil; alerta no 10º dia, volta no 15º (RN-20) | 05:196-220; 04:198 |
| Designer | Mockup por item | 8 h úteis (RN-16); 1ª versão aprovada acima de 60%; menos de 3 ciclos | 04:243, 04:220 |
| Arte-finalista | O.S. fechada | Mesmo dia útil (DD-65, DD-159) | 04:276 |
| Comprador | Cotação e ordem | 8 h úteis (RN-16); compra no mesmo dia | 04:301, 04:312 |
| Logística | Frete e entrega | No prazo 94–95%; peso cobrado até 5% de diferença; frete mais barato em 85% — propostas | 04:350 |
| Expedição – Entrada | Volume conferido | Aceite 15 min; conferência 4 h | 04:380 |
| Triagem | Lote triado | 8 h; divergência até 2% ao mês | 04:398 |
| Gravação | O.S. gravada | Perda até 2% (RN-13); laser 24 h | 04:419 |
| Manuseio | Pedido embalado | 8 h; START/STOP por tarefa (a construir) | 04:439, 04:445 |
| Expedição – Saída | Pedido coletado | 24 h; até a data-limite de despacho | 04:461, 04:468 |
| Crédito e Faturamento | Crédito, NF, boleto | Crédito em 2 h úteis; NF de venda até 3 dias após a entrega | 04:480, 04:497 |
| Contas a Pagar | Pagamento | Aprovação em 2 h úteis | 04:524 |

### 0-C. Diretor, dono e papéis de gestão (Q50)

| Papel (como o manual usa) | Candidato a | Deve ver | Não deve ver | Evidência |
|---|---|---|---|---|
| Dono / Diretor (Joaquim) — acumula a coordenação comercial | Master | Tudo. Único que libera "quebrar o vidro" | Exportar em lote (zero para todos) | GA:404-411, GA:468; 05:22, 05:68; MD:24 |
| Diretora Financeira (Danila) — alçada acima de R$ 5.000 (DD-43); chefia Contas a Pagar, Faturamento/CR e Controladoria | Administradora dos painéis Financeiro e Rentabilidade (inferência) | Financeiro com valores; 2ª aprovação de regra que mexe com dinheiro | Sentinela e Visão (matriz: só Diretoria) | 05:18, 05:57; GA:404-411; 04:476, 04:502 |
| Coordenador de Tecnologia e Processos (Abner) — hoje "acesso total" no Bitrix | Administrador técnico | Painel Sistemas; configuração técnica | Dado de negócio (DD-96); Sentinela/Visão só técnico e depois do termo | 04:122; GA:462-467 |
| DP / RH | Operador de usuários (Central de Acessos, revisão mensal) | Ponto, férias, ocorrências; salário | — | GA:18-19; 04:556 |
| Coordenadores de área (Compras, Logística, Criação, Arte Final, Estoque/Triagem, Expedição, Gravação, Manuseio) | Usuário criado pelo master, restrito ao próprio departamento | Tarefas, prazos e pessoas do próprio time; ponto e ocorrências dos subordinados | Salário; outros departamentos; monitoramento | GA:404-411, GA:462-464; TKC:271 |
| Closer | Usuário comum, se entrar | Só a própria carteira (DD-95) | Custo e margem (vendedor não vê custo) | 04:124, 04:231; 03:166 |

Regras que valem para qualquer usuário do Promo 360:
- A pessoa é sempre o colaborador do DP V3, nunca um login local (TKC:146; MPT:25; P300:2588-2590).
- Login Google próprio com 2ª etapa, sem conta compartilhada (05:181). Cerca de 30 contas ainda usam Gmail genérico e precisam de conta Workspace antes (GA:211; plano-D36).
- 9 departamentos estão sem chefe marcado; a visão "chefe vê o time" depende de preencher isso (GA:192; 04:123).
- Quem edita regra de alerta: coordenador do time dono e TI; regra sensível só com 2ª aprovação; toda mudança grava quem e por quê (TKC:192; APE:93-95).

### 0-D. Tarefas, kanbans e robôs

- **Decisão-base (DD-88, 06/12/2026):** cada sistema tem seu módulo Tarefas + Kanban + Calendário, do componente único `promo-tarefas`. A tarefa vive no sistema dono; o Zapp mostra "Minhas tarefas" de todos (TKC:8-32; LP:27).
- **Quadros por departamento:** 21 quadros em 12 sistemas, com as colunas de cada um — tabela completa no detalhe "Tarefas e automação", S0.4.
- **Robôs:** 122 linhas de robô: 12 construídas, 1 sem teste, 47 parciais, 57 a construir, 4 com defeito. 80 automáticas, 34 com gente, 8 físicas (04:107; APE:548). O motor de robôs por coluna não existe no código; só "evento cria tarefa" e "evento conclui tarefa" (MPT:66-71, MPT:220-224).
- **Regras gatilho → tarefa:** 31 regras; 0 construídas, 1 sem teste, 13 parciais, 17 a construir (04:107). Regras 32 a 41 na fila, entre elas a tarefa avulsa do diretor (TKC:356-367).
- **Prazo por prioridade (orçamento):** ALTA 4 h, MÉDIA 24 h, BAIXA 48 h (DEC-06, 13/12/2026) (04:229; APE:324).
- **Os quatro prazos da RN-16:** 1º contato 1 h útil; cotação 8 h úteis; layout 8 h úteis; crédito 2 h úteis (05:196-220).
- **Hora útil:** segunda a sexta, 08h–18h, fuso de São Paulo, sem feriado; feriados vêm do DP V3 (DEC-02) (MPT:85; C:153).
- **Régua de tarefa:** prestes a vencer (2 dias antes) → hoje → vencido (+1) → atrasado (+2, avisa coordenador e direção) → risco iminente (+3) → +10, +15, +30 dias (05:219; TKC:286). No código a régua tem 14 níveis e nada envia o alerta (MPT:204, MPT:213).
- **Limites do quadro:** no máximo 3 em "Fazendo"; 15 em "A fazer"; 5 em "Aguardando" (MPT:180).
- **Tarefas avulsas do diretor:** 107 delegadas no Bitrix de 01/10 a 05/12/2026 (05:11; 04:116).
- **Pontos por tarefa (Task Gifts):** no prazo soma, atrasada perde por dia, antecipada dá bônus. Nenhum valor aprovado pelo dono (TKC:291; P300:922-927).

### 0-E. Postos e locais

| Tema | O que o material diz | Evidência |
|---|---|---|
| Unidades | Dois polos: escritório em Rio Verde (GO) e operação/fábrica em São Paulo (SP). Sem filial cadastrada no motor de tarefas | 00:147; ORG:11, ORG:26-27; LP:15; PBS:538 |
| Endereço físico (rua, número) | **Não encontrado** em nenhum arquivo da frente | — |
| Quem trabalha onde | RV: comercial, artes, compras, logística, financeiro, DP/RH, tecnologia, diretoria. SP: estoque e triagem, expedição, gravação, manuseio, manutenção | 04:50-76 |
| Prédio de SP | Subsolo: serigrafia, tampografia, laser, costura, fornos. Térreo: recebimento, triagem (6 bancadas), estoques, expedição (EXP 01–03, BOX 01–16), refeitório. 1º andar: manuseio. 2º andar: aplicação, hot stamping, digital, prensa, sublimação. Planejamento 2024–2025, conferir no local | 04:365 |
| Postos de trabalho | Cerca de 50 estações de gravação em 15 tipos (outra fonte: cerca de 45). Manuseio: 16 bancadas, seladoras, shrink, flow-pack. Expedição: 6 bancadas de contagem. Cadastro no Fast [A CONSTRUIR] | TKC:85; PBS:617; 04:415, 04:440, 04:422 |
| Expediente | Padrão 08h–18h, segunda a sexta. O motor não tem expediente por time, turno ou pessoa | TKC:83; MPT:87 |
| Jornada (sistema antigo de RH; confirmar) | 44 h semanais, 8h48 por dia; sábado é hora extra; tolerância de 10 min na entrada e na saída | 04:537 |
| Turnos da fábrica | Previstos 05:30–14:00 e 14:00–22:30, com quadro mínimo por turno. Se ainda vale: NÃO VERIFICADO | 04:417 |
| Reuniões fixas | 08:20 diretoria; 08:30–09:12 conversas de 5 min vendedor × coordenadores | 05:56, 05:74; 04:171 |
| Câmeras e uniforme | Uniforme com cor por setor "ajuda a ver pela câmera quem está fora do setor". Câmera geral por setor e por bancada. Câmera no acesso aos banheiros: pendência jurídica | 04:367-368 |
| Pausa | Lanche de 10 min por setor; outro andar só com autorização | 05:192 |

### 0-F. Gestão de acessos — o que impõe ao Promo 360

| Regra do manual | Efeito no Promo 360 | Evidência |
|---|---|---|
| DP V3 é a fonte única de pessoas; Central de Acessos no DP V3 (DD-99); eventos `acesso.provisionar`, `acesso.alterado`, `acesso.revogar` | Usuário criado pelo master precisa apontar para um colaborador do DP e ser revogado quando ele sai. O Promo 360 entra como 15º sistema da matriz | GA:18-19; 04:124; APE:528-529 |
| Componente `promo-acessos` [A CONSTRUIR] | Não há hoje onde ler "quem vê o quê". O Promo 360 terá cadastro próprio até lá | GA:341-352; MPT:92 |
| Níveis 0 / P / D / DS / A / T / NEG / +prazo | Molde pronto para "vê só o liberado": próprio, departamento, departamento e subordinados, tudo, negado | GA:341-352 |
| Sentinela e Visão: todos 0; TI técnico só depois do termo (RN-36); Diretoria total | Painéis Sentinela e Visão não podem ser liberados a usuário criado sem decisão nova do dono | GA:467 |
| Salário: TI negado; chefe vê ponto, férias e ocorrências sem salário | Painel Pessoas precisa de campo "ver valores" separado | GA:462-464 |
| Exportar ou baixar em lote: 0 para todos, inclusive diretoria (DD-97) | Sem botão de exportar; resumo sem anexo | GA:468, GA:542; LP:42 |
| Auditoria só de inclusão, guardada 5 anos | O registro de quem viu o quê segue esse padrão | GA:417 |
| Só 3 de 14 sistemas checam se a pessoa está ativa; nenhum tem permissão por etapa nem "ver valores" | O Promo 360 não pode herdar permissão dos sistemas donos; decide sozinho | GA:280-282 |
| "Quebrar o vidro" só com liberação do dono (DD-96) | Molde para acesso excepcional | GA:404-411; 04:560 |
| Login Google com 2ª etapa; cerca de 30 contas com Gmail genérico | Pré-requisito do login em 2 etapas da Q14 | 05:181; GA:211 |


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


#### S0.1 Jornada do pedido — passo a passo (46 passos: P01–P45 + P32b)

Fonte da coluna "estado": índice dos passos (03:65-102). Todos os 46 passos têm marcação; não há passo sem marca neste trecho. Eventos: os nomes da malha (Parte 7) e de `contratos/registro.json` prevalecem sobre os do capítulo (03:139).

| Passo | Nome | Sistema dono | Evento/status de ENTRADA | Evento/status de SAÍDA | Prazo / SLA | O que o painel pode medir | Estado | Evidência |
|---|---|---|---|---|---|---|---|---|
| P01 | Achar empresa-alvo (ICP) | Lux → Singu | não encontrado (busca no Lux) | `empresa.icp_encontrada` | não encontrado | qtd de empresas enviadas; duplicados (221 CNPJs em dobro) | [PARCIAL]; envio Lux→Singu [A CONSTRUIR] | 03:149 |
| P02 | Carteira e rodízio | Singu | `empresa.icp_encontrada` (inferência) | `carteira.atribuida` | lead novo: gestor distribui à mão (RN-06); parado 15 dias volta ao gestor, alerta no 10º dia (RN-20); vendedor desligado: 48 h (RN-19); disputa: 24 h (plano-D39); teto 100 empresas/semana (DD-152) | empresas por vendedor; paradas >10 e >15 dias; "não ativado" (33.284); % ativos (comprou em 6 meses, DD-41) | [PARCIAL] | 03:150 |
| P03 | Prospecção ativa | Singu · Hello · Zapp | `carteira.atribuida` (inferência) | `interacao.registrada` | até 500 msg/dia por número, 200 destinatários; meta antiga de 1.000 ligações/dia não reaproveitar | toques por vendedor e canal; empresas sem interação | [PARCIAL]; Hello→Singu [A CONSTRUIR] | 03:151 |
| P04 | Lead entra | Singu (Champions Leads) | contato do cliente (site, WhatsApp, portal) | `lead.criado` | distribuir em 1 h útil (Regra 3) | leads por origem; leads sem dono; tempo até distribuir | [PARCIAL]; Regra 3 [A CONSTRUIR] | 03:152; 03:604-636 |
| P05 | Primeiro atendimento | Singu · Hello · Zapp | `lead.criado` | `interacao.registrada`, `atendimento.encerrado` | 1 h útil (RN-16); conversa parada >3 dias entra na ronda do gestor; janelas de horário RN-17 | tempo de 1ª resposta; leads fora do prazo; conversas paradas; colunas Novo/Atribuído/Em contato/Convertido/Descartado | [PARCIAL]; monitor do Champions usa 24 h, não 1 h | 03:153; 03:664 |
| P06 | Oportunidade | Champions | lead convertido | oportunidade no funil `/pipeline` | não encontrado | qtd e valor por etapa do funil | [PARCIAL]; não lê o Singu | 03:165 |
| P07 | Montar orçamento | Gifts | pedido de orçamento (coluna Solicitações) | orçamento montado (`ORC-AAAAMMDD-NNNN`) | 4/24/48 h por prioridade Alta/Média/Baixa (DEC-06); desconto acima da alçada: 2 h úteis (Regra 7) | orçamentos em montagem; fora do prazo por prioridade; descontos aguardando aprovação; margem abaixo de 2× | [PARCIAL]; aprovação de desconto [DEFEITO] | 03:161; 03:166; 03:723-777 |
| P08 | Layout / mockup | Design | `layout.solicitado` | `layout.aprovado_coordenacao` | 8 h úteis (RN-16); alerta 4 h sem designer; 2 h antes do fim → designer | fila de layouts; fora do prazo; layouts por designer | [PARCIAL]; fila e SLA [A CONSTRUIR] | 03:167; 03:794-802 |
| P09 | Revisão do layout | Design | `layout.entregue` | `layout.correcao` / `mockup.aprovado` | revisão da coordenação 2 h; dúvida do executivo 4 h (DD-84); rodadas sem limite, contador informativo (RN-23) | nº de rodadas por orçamento; motivos de correção; % aprovado na 1ª versão | [A CONSTRUIR]; `mockup.aprovado` [PARCIAL] (grava e não avisa) | 03:168; 03:837-841 |
| P10 | Proposta pronta | Gifts → Champions | mockups aprovados | `orcamento.enviado` (com itens) | não encontrado | propostas geradas; propostas que não chegaram ao Champions | [DEFEITO] (vai ao banco antigo, só cabeçalho) | 03:169; 03:874 |
| P11 | Envio ao cliente | Gifts (envio) + Zapp | proposta pronta | status `sent`; `orcamento.enviado` | validade 7 dias, só reduz (RN-05, DD-149) | propostas enviadas por canal; enviadas hoje | [PARCIAL] | 03:170; 03:906 |
| P12 | Negociação / follow-up | Champions + Zapp | `orcamento.enviado` | toques da cadência | 4 h, 24 h, 48 h; aviso no 5º dia; para no 7º (plano-D3, DD-151); parado 3 dias úteis → tarefa | toques feitos × devidos; propostas sem toque; propostas a vencer | [PARCIAL]; Fuxico conta "enviado" sem enviar [DEFEITO] | 03:171; 03:938-942 |
| P13 | Decisão do cliente | Champions + Zapp | fim da negociação | `orcamento.aprovado` / `orcamento.perdido` | fim da validade = "recusado" | 3 finais: aprovado, declinado (motivo obrigatório), recusado (sem resposta); motivos Valor, Prazo, Atendimento, Desistiu | [PARCIAL]; motivo de perda opcional hoje | 03:172; 03:974; 03:983 |
| P14 | Converter em pedido | Champions | `orcamento.aprovado` | `pedido.criado` | não encontrado | pedidos por tipo (padrão, evento, urgente, amostra, reposição); valor | [PARCIAL]; itens perdem técnica/local/cores | 03:200 |
| P15 | Validar cadastro | Champions lendo Singu | `pedido.criado` | cadastro completo | completar dados: 4 h úteis (Regra 12, proposta) | pedidos presos por cadastro; % sem IE/CNPJ | [A CONSTRUIR] | 03:201; 03:1057 |
| P16 | Crédito | Finance (Contas a Receber) | `credito.solicitado` | `credito.decidido` | 2 h úteis (RN-16); reprovado → negociar antecipado em 4 h úteis (Regra 10) | fila de análise; fora do prazo; % aprovado; reprovados | [PARCIAL] (160 análises de teste, nenhuma decidida) | 03:202; 03:1097-1098 |
| P17 | Formalizar com o cliente | Champions | `credito.decidido` (aprovado) | `pedido.formalizado` | mesmo dia útil (Regra 11, proposta) | pedidos aguardando formalização; data que conta para meta, ranking e comissão (RN-02, RN-25) | [A CONSTRUIR] | 03:203; 03:1136 |
| P18 | Separar itens | Champions | `pedido.formalizado` | `pedido.item.criado` (item com grupo de produção) | não encontrado | itens por grupo de produção; itens sem grupo; itens presos (284) | [PARCIAL]; pacote sem valor e sem prazo [DEFEITO] | 03:204; 03:1171 |
| P19 | Títulos a receber e data-limite de despacho | Finance · Loggi | `pedido.formalizado` | títulos lançados; data-limite definida; `boleto.emitido` | 1 dia útil para cada (Regras 13 e 14, proposta) | pedidos sem data-limite; sinal pendente; títulos por vencer | [A CONSTRUIR] | 03:205; 03:1224-1225 |
| P20 | Fechar O.S. | Design (Artes–Fechamento) | `os.aberta` / `os.em_fechamento` | `os.fechada`; depois `os.aceita` / `os.devolvida` (Fast) | mesmo dia útil (DD-65); Fast aceita ou devolve em 4 h úteis (Regra 18) | O.S. na fila (Programado/Urgente/Diário); devolvidas; fora do prazo | [PARCIAL]; prioridade ao Fast sempre "alta" [DEFEITO] | 03:215; 03:1264-1273 |
| P21 | Solicitação / cotação de compra | Supply | `pedido.item.criado` | `compra.em_cotacao` → fornecedor selecionado | cotação 8 h úteis (RN-16); alçada: até R$ 2.500 sozinha; até R$ 10.000 em 4 h; até R$ 50.000 em 12 h; acima em 24 h (DD-135/146) | itens aguardando cotação; fora do prazo; aprovações de alçada pendentes; nota do fornecedor | [PARCIAL] (284 itens parados) | 03:216; 03:1327; 03:1337 |
| P22 | Ordem de compra | Supply | fornecedor selecionado | `compra.emitida` | prazo conta do aceite do fornecedor; após a compra o cliente não cancela (RN-11) | OCs emitidas; valor comprado; OCs sem aceite | [PARCIAL]; pagamento criado dentro do Supply [DEFEITO] | 03:217; 03:1392-1393 |
| P23 | Pagar fornecedor | Finance (Contas a Pagar) | `pagamento.solicitado` | `pagamento.efetuado` | PIX em 24 h + videochamada; lista toda segunda 07h (DD-42); analista até R$ 5.000, acima Diretora Financeira (DD-43) | pagamentos pendentes; por alçada; atrasados | [PARCIAL] | 03:218 |
| P24 | Acompanhar produção do fornecedor | Supply | `compra.emitida` | `compra.producao`, `compra.primeira_peca_pronta`, `compra.atraso` | status normal / risco / atrasado | compras em risco e atrasadas; primeira peça pendente | [PARCIAL] | 03:219 |
| P25 | Liberar coleta | Supply → Loggi | produção concluída | `compra.coleta_autorizada` | não encontrado | materiais aguardando liberação de coleta | [A CONSTRUIR] | 03:220 |
| P26 | Frete de entrada | Loggi · Lalamove | `compra.coleta_autorizada` | `frete.entrada.selecionado`, `corrida.solicitar` | corrida até R$ 150 na Grande SP sem aprovação (DD-13, DD-66) | corridas e custo por mês; fretes de entrada em aberto | [PARCIAL] | 03:228 |
| P27 | Coleta e trânsito de entrada | Loggi · Lalamove | corrida/coleta solicitada | `coleta.realizada`, `coleta.em_transito` → `chegou_expedicao` | transportadora 2–5 dias (linha do tempo) | coletas em trânsito; dias em trânsito | [PARCIAL] | 03:229; 03:376 |
| P28 | Recebimento | Estoki (Expedição–Entrada) | `chegou_expedicao` | `recebimento.conferido` / `recebimento.divergencia` | chegada <30 min; conferência <1 h; divergência <4 h; máx 4 h (plano-D51) | volumes recebidos; divergências; tempo de recebimento | [PARCIAL] | 03:249; 03:235; 03:377 |
| P29 | Triagem | Estoki | `recebimento.conferido` | `triagem.ok` / `triagem.reprovada` (`triagem.divergencia`) | 8 h (plano-D51); ocorrência com fornecedor comunicada em 4 h úteis; fornecedor responde em 24 h úteis, 48 h → diretor (plano-D53) | fila da triagem; % divergência (meta até 2%/mês); ocorrências abertas | [PARCIAL]; aprovar não muda status hoje | 03:250 |
| P30 | Armazenar | Estoki | `triagem.ok` | `estoque.armazenado` | meta: achar pedido em 10 s | pedidos armazenados aguardando gravação | [PARCIAL]; reserva [A CONSTRUIR] | 03:251; 03:237-245 |
| P31 | Agendar gravação | Fast | `os.aceita` + `estoque.armazenado` (inferência) | `gravacao.agendada` | reserva em blocos de 30 min | fila por tipo (Programada/Urgente/Diária); ~650 ordens; 50 postos em 15 tipos | [PARCIAL] | 03:252 |
| P32 | Gravar | Fast | `gravacao.agendada` | `gravacao.setup_aprovado`, `gravacao.primeira_peca_pronta`, `gravacao.iniciada`, `gravacao.concluida`, `gravacao.perda` | laser 24 h (plano-D51); perdas até 2% (RN-13) | ordens em gravação; pausadas; % perda; atrasadas | [PARCIAL]; primeira peça [A CONSTRUIR] | 03:253; 03:235 |
| P32b | Gravação externa | Supply | O.S. externa | `gravacao_externa.enviada` → `coleta.realizada` | praticado: mediana 3 dias úteis, 90% até 10 | itens em gravadora externa; dias fora | [A CONSTRUIR]; sem regra de tarefa | 03:254; 03:368; 03:454 |
| P33 | Manuseio | Fast | `gravacao.concluida` | `manuseio.iniciado`, `manuseio.concluido` | 8 h (plano-D51) | fila do manuseio; tempo por ordem | [PARCIAL]; START/STOP [A CONSTRUIR] | 03:255 |
| P34 | Pedido completo / romaneio | Estoki (Expedição–Saída) | `manuseio.concluido` | `pedido.completo` + `romaneio.pronto` | expedição 24 h (plano-D51) | pedidos completos aguardando despacho; parciais (DD-63) | [PARCIAL]; sem vínculo com o Champions | 03:256 |
| P35 | Frete de saída | Loggi | `manuseio.concluido` (Regra 27) | `frete.selecionado` | não encontrado | cotações em aberto; custo de frete por pedido; rateio por valor do item (V5-16) | [PARCIAL] | 03:270 |
| P36 | Nota fiscal | Finance (hoje Painel VPS + Bling) | `pedido.completo` | `nf.autorizada` | aviso às 20 h; NF de venda até 3 dias após a entrega (modo remessa) | NFs do dia; "entregue sem faturamento" | [PARCIAL]; emissão no Finance desligada | 03:271; 03:262-266 |
| P37 | Despacho | Estoki | `nf.autorizada` | `pedido.despachado` | data-limite de despacho (definida em P19) | despachados hoje; despachos após a data-limite | [PARCIAL] | 03:272 |
| P38 | Rastreio | Loggi | `pedido.despachado` | `entrega.status` | "atrasado" = dias úteis desde o CT-e acima do prazo cotado; "parado" = >48 h sem evento | em transporte; atrasados; parados | [PARCIAL] (só Rodonaves e Melhor Envio automáticos) | 03:273; 03:309 |
| P39 | Entrega | Loggi | `entrega.status` | `pedido.entregue` | reentrega RN-14 | entregues; entregas parciais; reentregas | [PARCIAL]; parcial/total [A CONSTRUIR] | 03:274 |
| P40 | Cobrança / recebimento | Finance (Contas a Receber) | `boleto.emitido` | `titulo.pago` / `titulo.vencido` | boleto 14 dias após entrega completa (RN-10); régua: lembrete → vence hoje → vencido 1/3/7 dias → negociação → jurídico | a receber; vencidos por faixa; inadimplentes | [PARCIAL]; régua [CONSTRUÍDO, SEM TESTE] | 03:327; 03:382 |
| P41 | Conferir e pagar frete | Loggi → Finance | fatura da transportadora | `pagamento.solicitado` | diferença >R$ 500 → Financeiro | cotado × cobrado; diferenças; custo real da corrida | [A CONSTRUIR] | 03:328; 03:310 |
| P42 | Pós-venda | Champions | `pedido.entregue` | `posvenda.realizado` | não encontrado (RN-26) | pós-vendas feitos × devidos; NPS | [PARCIAL] | 03:326 |
| P43 | Ocorrência pós-entrega | Champions → Estoki → Supply | reclamação | `ocorrencia.aberta` | não encontrado | ocorrências abertas por tipo | [PARCIAL] | 03:329 |
| P44 | Comissão | Champions → DP/Finance | `pedido.formalizado` | `comissao.apurada` → `comissao.paga` | provisionada na formalização; consolida em 15 dias (RN-02/plano-D10); apuração todo dia 1; 4% (DD-143); base sem frete (RN-01) | comissão provisionada × consolidada | [DEFEITO] (gera em `won`) | 03:330 |
| P45 | Ativar/atualizar carteira | Singu | NF de venda | `registrar_pedido_erp` | não encontrado | clientes ativados por pedido | [PARCIAL] (função nunca chamada) | 03:331; 03:318 |

**Os 19 status que o vendedor deve ver no Champions** (o funil "oficial" do pedido): 1 pedido criado; 2 crédito decidido; 3 formalizado; 4 O.S. em fechamento/fechada/aceita/devolvida; 5 compra em cotação/emitida; 6 pagamento efetuado; 7 produção do fornecedor/primeira peça/atraso; 8 coleta autorizada/em trânsito; 9 recebido/triagem; 10 armazenado; 11 gravação (agendada → concluída); 12 gravação externa; 13 manuseio; 14 pedido completo; 15 NF autorizada; 16 despachado/status de entrega; 17 entregue; 18 boleto/título pago/vencido; 19 pós-venda/ocorrência (03:113-135).

**Estado hoje:** o retorno de status ao Champions é [A CONSTRUIR]. O pedido só tem pendente → confirmado → em preparo → enviado → entregue (+ cancelado) e o status de crédito. Nenhum código grava "em preparo", "enviado" ou "entregue" (03:141).

**Quatro caminhos de produto** (mudam o funil): pronta-entrega liso; fabricado liso; fabricado personalizado (sinal até 50%, RN-21; primeira peça, DD-39; saldo após triagem); gravação terceirizada (03:104-111).

#### S0.2 Linha do tempo em dias (3.10)

O manual marca esta tabela como "NÃO VERIFICADO como medição real" (03:366).

| Momento | Passos | Tempo máximo citado | Evidência |
|---|---|---|---|
| Dia 0 | P13–P15 | — | 03:370-382 |
| Dia 0–1 | P16–P19 | crédito 2 h úteis | 03:370-382; 03:384 |
| Dia 1–2 | P20 em paralelo com P21–P23 | cotação 8 h úteis; O.S. no mesmo dia útil | 03:370-382 |
| Dia 2–5 | P24–P27 | transportadora 2–5 dias | 03:376 |
| Dia 5–6 | P28 → P29 → P30 | chegada <30 min; conferência <1 h; divergência <4 h; recebimento máx 4 h; triagem 8 h | 03:377 |
| Dia 6–12 | P31–P33 | laser 24 h; manuseio 8 h | 03:370-382 |
| Dia 12–13 | P34–P37 | expedição 24 h | 03:370-382 |
| Dia 13–21 | P38–P39 | — | 03:370-382 |
| Entrega + até 3 dias | P42; NF de venda e boleto | 3 dias | 03:370-382 |
| Entrega completa + 13 dias | aviso de boleto | — | 03:370-382 |
| Entrega completa + 14 dias | vencimento (RN-10) | — | 03:382 |

Outros números da seção:

- Prazo ao cliente não tem número fixo: é política configurável (DD-154). "21 a 30 dias" e os 15 dias do n8n deixam de valer (03:368).
- Praticado: mediana de 15–16 dias corridos (11–12 úteis); só 30% dos pedidos levam 21 dias ou mais. Gravadora externa: mediana de 3 dias úteis, 90% até 10 (03:368).
- Quatro prazos internos (RN-16): lead 1 h · cotação 8 h · layout 8 h · aprovação do Finance 2 h, todos em horas úteis. Estourou → alerta ao gestor e status "Atrasado" (03:384).
- Avisos fixos (DD-42): segunda 07h (contas a pagar); semanal "entregue sem faturamento" — [A CONSTRUIR] (03:386).
- Régua de prazo de toda tarefa: prestes a vencer (2 dias antes) → hoje → vencido (+1, avisa o coordenador) → atrasado (+2, coordenador e diretor) → risco iminente (+3). [A CONSTRUIR] (03:388).
- Tempos máximos por setor (plano-D51, proposta): recebimento 4 h, triagem 8 h, laser 24 h, manuseio 8 h, expedição 24 h (03:235).
- Metas de referência v1.4 (07/11/2025): orçamento montado em 15–30 min; 1º layout em 24–48 h; aprovação na 1ª versão >60%, técnica >70%; menos de 3 ciclos; conversão >30%; aprovação financeira >80%; ciclo total do orçamento 5–7 dias; arte de kit 30–45 min, logo novo 60–90 min (03:161).
- Prazo de gravação por técnica (`tempo_producao_dias`): laser UV/CO2 3; maioria 5; decalque/emborrachado 10; heat transfer 15 (03:174-192).

#### S0.3 Variações que mudam o funil (3.9)

| Variação | Efeito no funil | Evidência |
|---|---|---|
| Cliente recorrente | P16 automático (ativo, sem atraso, dentro do limite, consulta ≤90 dias) | 03:335-362; 03:202 |
| Cliente novo ou reativado | sinal 30/50/100% caso a caso (DD-28) antes da produção | 03:335-362; 03:202 |
| Crédito reprovado | volta ao vendedor: negociar pagamento antecipado | 03:335-362; 03:1098 |
| Cancelamento (RN-11) | registra em que fase cancelou e o custo já gasto; após a compra o cliente não cancela | 03:335-362; 03:217 |
| Pedido de mudança | gera nova versão; aprovado pelo Coordenador de Compras | 03:335-362; 03:204 |
| Produto em falta | volta à compra | 03:335-362 |
| Item sem grupo de produção | trava (DD-61); hoje passa em silêncio no legado | 03:335-362; 03:1156 |
| Tipo de pedido (padrão, evento, urgente, amostra, reposição) | muda prioridade e filas | 03:200; 03:335-362 |
| Amostra | precisa de aprovação do Diretor | 03:335-362 |
| Portal Sicoob | entra direto em P14 (DD-19); venda à ordem em CONFLITO | 03:335-362 |
| Várias filiais | descartado (DD-06); fluxos n8n ainda ativos contra a decisão | 03:335-362; 03:1157-1159 |
| Retirada (FOB) | vale como entrega; pula P38 | 03:335-362 |
| Pedido incompleto | entrega parcial (DD-63) | 03:335-362; 03:256 |
| Sem gravação | pula P31–P32 | 03:335-362 |
| Perda acima da sobra | volta a P26 (nova compra/coleta) | 03:335-362 |
| Máquina parada | vai para gravadora externa (P32b) | 03:335-362 |
| Reentrega | repete P38–P39 (RN-14) | 03:335-362; 03:274 |
| Conserto interno, aéreo/importação, condição de pagamento do fornecedor, defeito pós-entrega, insumos internos (Finance, RN-32) | ramos próprios | 03:335-362 |

#### S0.4 Departamentos e funções reais

O material diz (departamentos que aparecem no índice dos passos, 03:65-102):

| Departamento / função | Passos | "Entrega" da função (o que o manual descreve) | Evidência |
|---|---|---|---|
| Comercial – Inteligência | P01 | empresas-alvo enviadas ao Singu | 03:65-102; 03:149 |
| Coordenação comercial | P02, P45 | carteira distribuída; leads distribuídos em 1 h útil; descontos aprovados em 2 h úteis; política de frete (DD-153) | 03:150; 03:166; 03:604-636 |
| SDR | P03–P05 | prospecção; nenhum SDR cadastrado hoje | 03:150-153 |
| Closer (executivo de vendas) | P05–P07, P10–P14, P17, P42 | 1º contato em 1 h útil; follow-up; formalização; pós-venda | 03:65-102; 03:664; 03:942; 03:1136 |
| Artes – Criação (coordenação + designers) | P08–P09 | mockup em 8 h úteis; revisão em 2 h | 03:167; 03:802; 03:841 |
| Artes – Fechamento (arte-final) | P20 | O.S. fechada no mesmo dia útil | 03:215; 03:1271 |
| Compras (analista + coordenador) | P21–P22, P24, P32b | cotação em 8 h úteis; compra emitida; define a ordem das filas de Artes, Triagem e Manuseio no fim do dia anterior | 03:211; 03:216 |
| Financeiro – Contas a Receber | P16, P40 | crédito em 2 h úteis; cobrança | 03:202; 03:327 |
| Financeiro – Contas a Pagar | P23, P41 | pagamentos; conferência de frete | 03:218; 03:328 |
| Financeiro – Faturamento | P19, P36 | títulos; NF | 03:205; 03:271 |
| Logística | P19, P26–P27, P35, P38–P39, P41 | data-limite de despacho; fretes; rastreio | 03:205; 03:228; 03:270 |
| Expedição – Entrada | P28 | recebimento em até 4 h | 03:249 |
| Estoque e Triagem | P29–P30 | triagem em 8 h; divergência até 2%/mês | 03:250 |
| Gravação | P31–P32 | gravação; perdas até 2% | 03:252-253 |
| Manuseio | P33 | manuseio em 8 h | 03:255 |
| Expedição – Saída | P34, P37 | pedido completo; despacho em 24 h | 03:256; 03:272 |
| Gestão Administrativa | P35 | aprova frete de saída | 03:270 |
| Tecnologia e Processos | — | coordenação citada num robô do Bitrix | 03:1320 |

- Quantas pessoas por departamento: não encontrado nesta parte.
- Postos de gravação: 50 postos em 15 tipos (03:252).
- O painel 10-pessoas usa 9 setores (P10p:209). O manual separa mais fino: Artes em Criação e Fechamento; Financeiro em três; Expedição em Entrada e Saída; Logística e Manuseio como áreas próprias; Comercial em Inteligência, SDR, Closer e Coordenação (inferência a partir de 03:65-102).

#### S0.5 Gestão

| Papel | Quem (cargo; primeiro nome quando o manual usa para identificar) | O que decide / vê | Evidência |
|---|---|---|---|
| Diretor (dono) | nome não encontrado nesta parte | aprova amostra; recebe escalada de ocorrência com fornecedor após 48 h; recebe tarefa "atrasada" (+2 dias) | 03:335-362; 03:250; 03:388 |
| Diretora Financeira | Danila | decisão final de crédito; pagamento acima de R$ 5.000, sem teto; observadora das ordens de compra no Bitrix | 03:202; 03:218; 03:1383 |
| Diretor comercial | nome não encontrado | pode decidir homologação de fornecedor (junto ou no lugar do coord. de compras) | 03:1330 |
| Coordenador comercial | nome não encontrado | distribui lead; decide disputa em 24 h; aprova desconto acima de 10%; define política de frete; opera o Lux (RN-27) | 03:149-150; 03:166 |
| Coord. de Criação (Artes) | Heloisa | distribui mockups aos designers; revisa layout | 03:788; 03:802 |
| Coord. de Arte-Final | Matheus | fecha O.S. | 03:1255; 03:1271 |
| Coordenador de Compras | nome não encontrado | alçada de compra; aprova pedido de mudança; ordena filas; homologa fornecedor | 03:204; 03:211; 03:216 |
| Coordenador de Logística | nome não encontrado | baixa por perda até R$ 500 (plano-D55); recebe aviso de carga parada ≥3 dias | 03:235; 03:310 |
| Coord. de Gravação | nome não encontrado | aceita ou devolve O.S. | 03:1273 |
| Analista de crédito / financeiro | Larissa | análise de crédito e cadastro em 2 h úteis | 03:1045; 03:1097 |
| Analista financeiro (faturamento) | Clarkson | recebe o cartão de NF no Bitrix | 03:1164 |
| Coord. Tecnologia e Processos | Abner | notificado por robô de cotação (texto copiado por engano) | 03:1320 |

Quem vê o quê (regra do manual, C6-D-08): vendedor só a própria carteira; DP vê colaboradores; Compras vê fornecedores; Logística vê transportadoras (03:150). Gestor vê todas as conversas; ninguém vê a conversa do outro (03:153). Vendedor não vê custo (DD-150, 03:166). Valor de cobrança só para o Financeiro na cópia do Zapp (03:1224).

#### S0.6 Tarefas, kanbans e robôs

**Motor:** robôs por etapa no repositório `promo-tarefas` (DEC-01). Alvo: 122 robôs e 31 regras gatilho → tarefa. A tarefa aparece no sistema do time e em "Minhas tarefas" do Zapp (DD-88). Toques manuais caem de ~158 para ~37 (−77%, estimativa do manual) (03:454).

**Legado medido:** Bitrix com 458 funis, 3.227 etapas, 246 com automação em 107 funis; 54 processos apagados; só 1 robô cria tarefa (03:412-426). n8n com 305 fluxos: 137 ativos, 117 desligados, 51 arquivados (03:430).

**Quadros e colunas (alvo) vistos nesta parte:**

| Sistema · quadro | Colunas citadas | Evidência |
|---|---|---|
| Singu · Carteira | (RB-224; colunas não detalhadas) | 03:530-566 |
| Champions · Leads | Novo / Atribuído / Em contato / Convertido / Descartado (motivo obrigatório) | 03:639-687 |
| Champions · Funil de vendas | Oportunidade / Orçamento em montagem (Gifts) / Proposta enviada / Negociação / Aprovado pelo cliente / Perdido | 03:690-777; 03:906; 03:938; 03:973-974 |
| Champions · Pedido | Validar dados / Crédito / Reprovado financeiro / Aguardando formalização / Formalizado / Em produção | 03:1049; 03:1090-1091; 03:1130; 03:1171; 03:1215 |
| Gifts · Orçamentos | Solicitações / Fazendo / Solicitação de layout / Revisão de layout / Correção de layout / Revisão PDF / Enviar | 03:723-777; 03:794; 03:834-835; 03:873-874 |
| Design · Criação | Aguardando fila / Fila–prioridades / Em criação / Aprovação coordenador / Enviado ao vendedor / Aprovado pelo cliente | 03:795-798; 03:836-837 |
| Design · Fechamento de O.S. | Solicitações / Programado–Urgente–Diário / Realizando (única coluna sem robô) / Aprovação compras / Finalizado | 03:1263-1267 |
| Supply · Compras | Solicitações / Cotação / Fornecedor selecionado / Ordem emitida | 03:1327-1329; 03:1393 |
| Finance · Contas a Receber | Análise de crédito / Emitir cobrança / Pago / Inadimplente | 03:1092-1093; 03:1216-1217 |
| Loggi · Logística | Solicitações | 03:1218 |
| Fast · Gravação | (aceitar ou devolver O.S.) | 03:1273 |

**Regras gatilho → tarefa (as que caem em P01–P22):**

| Regra | Gatilho | Tarefa | Quem recebe | Prazo | Estado | Evidência |
|---|---|---|---|---|---|---|
| 3 | `lead.criado` | Distribuir lead | Coordenador comercial | 1 h útil | [A CONSTRUIR] | 03:604-636 |
| 4 | lead atribuído | Primeiro contato com {empresa} | Closer | 1 h útil | [PARCIAL] (monitor em 24 h) | 03:664 |
| 5 | `layout.solicitado` | Criar layout/mockup — um por produto | Coord. de Criação → designer | 8 h úteis | [A CONSTRUIR] | 03:802 |
| 6 | `layout.entregue` | Revisar layout e enviar ao cliente | Closer | revisão 2 h / dúvida 4 h | [A CONSTRUIR] | 03:841 |
| 7 | desconto acima da alçada | Aprovar desconto | Coordenador comercial | 2 h úteis | [PARCIAL] | 03:723-777 |
| 8 | `orcamento.enviado` | Follow-up do orçamento | Closer | 4/24/48 h; aviso 5º dia; para no 7º | [PARCIAL] | 03:942 |
| 9 | `credito.solicitado` | Analisar crédito | Analista de crédito | 2 h úteis | [PARCIAL] | 03:1097 |
| 10 | `credito.decidido` reprovado | Negociar pagamento antecipado | Closer | 4 h úteis (proposta) | [CONSTRUÍDO, SEM TESTE] só o evento | 03:1098 |
| 11 | `credito.decidido` aprovado | Formalizar por e-mail corporativo | Closer | mesmo dia útil (proposta) | [A CONSTRUIR] | 03:1136 |
| 12 | `pedido.criado` com cadastro incompleto | Completar dados de faturamento e entrega | Closer | 4 h úteis (proposta) | [A CONSTRUIR] | 03:1057 |
| 13 | `pedido.formalizado` | Emitir boleto, cobrar sinal, lançar títulos | Contas a Receber | 1 dia útil (proposta) | [A CONSTRUIR] | 03:1224 |
| 14 | `pedido.formalizado` | Definir data-limite de despacho | Logística | 1 dia útil (proposta) | [A CONSTRUIR] | 03:1225 |
| 15 | `os.aberta` | Fechar O.S. do item | Coord. de Arte-Final | mesmo dia útil | [A CONSTRUIR] | 03:1271 |
| 16 | item liberado | Cotar e comprar (+2% ou +3%) | Analista de Compras | 8 h úteis | [PARCIAL] | 03:1337 |
| 17 | `os.fechada` | Liberar compra do fabricado | Analista de Compras | mesmo dia útil | [PARCIAL] (desligado de propósito em 03/12) | 03:1272 |
| 18 | `os.fechada` | Aceitar ou devolver O.S. | Coord. de Gravação | 4 h úteis (proposta) | [PARCIAL] | 03:1273 |

Passos sem regra de tarefa nos anexos: P01, P02, P03, P06, P10, P11, P13, P14, P18, P22 (03:459-527; 03:530-601; 03:690-720; 03:879; 03:911; 03:979; 03:1014; 03:1176; 03:1399). "Revisão de Layout" existe sem número de regra — NÃO VERIFICADO no manual (03:803).

**Prazo por prioridade:** só o orçamento tem prazo por prioridade explícito: Alta 4 h, Média 24 h, Baixa 48 h (DEC-06, 13/12/2026) (03:161). Para tarefas em geral vale a régua de 5 degraus (03:388).

**Indicadores de tarefa que o painel pode montar** (inferência a partir das regras acima): tarefas abertas por regra; vencidas por degrau da régua; tempo médio por regra × prazo; tarefas por pessoa e por quadro.

#### S0.7 Postos e locais

- Tudo passa por São Paulo; não há entrega direta fornecedor → cliente (03:5).
- 50 postos de gravação em 15 tipos (03:252); 16 boxes na expedição (03:256).
- Endereços, unidades, turnos e quem trabalha em qual posto: não encontrado nesta parte.

#### S0.8 Gestão de acessos

- Lux: só coordenador comercial e inteligência (RN-27) (03:149).
- Carteira: vendedor só vê a própria; cada área vê só o seu tipo de cadastro (03:150).
- Cópia de tarefa no Zapp: decisões sensíveis ficam travadas fora do sistema dono — aprovar/reprovar crédito e mudar limite (03:1097); aceitar ou devolver O.S. (03:1273).
- Riscos registrados: no Finance, papel revogado continua valendo e não há segundo fator (FA-06) (03:1109); cadastro sem controle de quem altera (FA-05) (03:1067); webhooks do n8n sem senha (03:1081; 03:1198).
- Quem entra na área de administração do Promo 360: não encontrado nesta parte.


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


#### S0.1 Jornada do pedido — P22 a P45 (25 passos, contando o P32b)

Sistema dono e estado geral vêm do índice (J:81-102). Eventos, prazos e estados vêm da seção 3.11.

| Passo | Nome | Sistema dono | Marca de ENTRADA | Marca de SAÍDA | Prazo/SLA escrito | O que o painel pode medir | Estado |
|---|---|---|---|---|---|---|---|
| P22 | Ordem de compra | Supply | coluna "Fornecedor selecionado" (J:1392) | `compra.emitida` (#15) e, na coluna "Ordem emitida", `pagamento.solicitado` (#16) (J:1392-1393) | R-16: cotar e comprar em 8 h úteis (J:1412). Legado avisava "aguardando compra há mais de 24 horas" (J:1371) | fila aguardando compra, horas até a OC, OCs emitidas (qtd/valor), cancelamentos com motivo | [PARCIAL]; pagamento criado dentro do Supply = [DEFEITO] (J:1393) |
| P23 | Pagar fornecedor | Finance | `pagamento.solicitado` (#16) → coluna "Solicitação (urgente/diária)" (J:1469) | `pagamento.efetuado` (#17) com comprovante (J:1473) | Alçada e travas (ver S2). Enviar comprovante: 4 h úteis, proposta (J:1509). Saldo do fabricado: vencimento da parcela, retido com ocorrência aberta (J:1510). Prazo da regra 1: cortado no manual (J:1508) | fila por coluna (aguardando gatilho, validar chave, aguardando aprovação, pagar, pago, não realizado), valor a pagar, bloqueios por trava, pagamentos "não realizado" por motivo | [PARCIAL] (J:83); várias travas [A CONSTRUIR] (J:1478-1483) |
| P24 | Produção no fornecedor | Supply | `pagamento.efetuado` (#17) → "Pago pelo Finance"; prazo de produção conta do aceite (J:1466) | `compra.primeira_peca_pronta` (#23) e depois "Liberado para coleta" (J:1564, J:1602) | Faixas Normal / Risco / Atrasado (J:1563). Aprovar primeira peça: 4 h úteis, proposta (J:1570) | compras em produção por faixa, dias de atraso do fornecedor, primeira peça aguardando aprovação | [PARCIAL]; alerta por data [CONSTRUÍDO] (`kanbanSla.ts`), cobrança pelo Zapp [A CONSTRUIR] (J:1563) |
| P25 | Liberar coleta | Supply → Loggi | coluna "Liberado para coleta" (J:1602) | `compra.coleta_autorizada` (#18) → Loggi "Solicitações" (J:1602-1603) | "Planejar coleta (modal)": 4 h úteis, proposta (J:1608). Importadora só depois do pagamento integral (J:1602) | compras prontas aguardando coleta, horas até planejar | [A CONSTRUIR] (J:85, J:1602) |
| P26 | Escolha do modal | Loggi (Lalamove) | `compra.coleta_autorizada` em "Solicitações" (J:1603) | `frete.selecionado` (#27) (J:1655) | Sem regra de tarefa (J:1661). Cotação Lalamove vence em 5 min (J:1710) | cotações abertas, frete cotado, transportadora escolhida, exceções ("nenhuma atende") | [PARCIAL]: ranking [CONSTRUÍDO]; a escolha não grava nem avisa (J:1655-1656) |
| P27 | Coleta e transporte de entrada | Loggi · Lalamove | `corrida.solicitada` (#19) / "Coleta agendada" (J:1728, J:1730) | `coleta.realizada` (#20) ao Estoki; Lalamove `COMPLETED` + foto (J:1741, J:1730) | Sem regra de tarefa (J:1736). Regras Lalamove: cancelar só até 5 min; acima de R$ 150 a coordenação aprova (J:1745) | coletas agendadas × realizadas, corridas canceladas, taxa de urgência, custo da corrida | [PARCIAL]; Lalamove [CONSTRUÍDO] (J:1728-1731) |
| P28 | Receber em SP | Estoki | `coleta.realizada` (#20) → "Em trânsito" (J:1777) | `recebimento.conferido` (#21) (J:1780) | Aceite 15 min (RN-35); conferência 4 h (plano-D51; regra desde 21/12/2026, DD-159) (J:1788). Divergência: comunicar OCF em 4 h úteis (J:1789) | volumes em trânsito, recebimentos fora de 4 h, divergências (falta/sobra), "100 % auditado" | [PARCIAL]: estado só interno (J:1780); entrada pelo evento [A CONSTRUIR] (J:1777) |
| P29 | Triagem / CQ | Estoki | `recebimento.conferido` (#21) → filas Programada/Urgente/Diária (J:1824) | `triagem.ok` (#22) ou reprovada (troca/conserto) (J:1827-1828) | 8 h (plano-D51; DD-159) (J:1824, J:1835) | lotes aguardando triagem fora de 8 h, aprovadas × reprovadas, motivo da reprovação, repescagens | [PARCIAL]; `triagem.ok` inexistente = [A CONSTRUIR] (J:1829) |
| P30 | Armazenagem / reserva | Estoki | — (só o espelho do Champions alcança o passo, J:1866) | — | RB-108: estoque sem pedido 30 dias (J:1877); RB-107: alerta de aceite em 15 min e 1 h, contagem cega diária (J:1876) | tempo armazenado aguardando gravação, estoque sem pedido | [PARCIAL] no índice (J:88); sem robô nem regra de tarefa (J:1862, J:1871) |
| P31 | Agendar gravação | Fast | `os.fechada` (#13) → "Na fila"; `triagem.ok` (#22) → "No jeito" (J:1913-1914) | coluna "Agendado" (máquina e horário; `fim_previsto`, `recurso_id`) (J:1915, J:1922) | Agendar: 1 dia útil, proposta (J:1922). Aceitar ou devolver O.S.: regra 18 (J:1921) | O.S. aguardando aceite, paradas por material, carga × agenda por máquina | [PARCIAL]; agenda e trava de conflito [CONSTRUÍDO]; gatilho pelo evento [A CONSTRUIR] (J:1915-1917, J:1922) |
| P32 | Gravação interna | Fast | `gravacao.iniciada` (J:1971) | `gravacao.concluida` (#24) (J:1973) | Coluna "Atrasado" ao vencer o fim previsto (J:1974). Perda aceita 2 % (RN-13) (J:1972, J:1990) | ordens em produção, atrasadas, perdas %, primeira peça aprovada/reprovada com motivo | [PARCIAL]: evento só interno; aviso de atraso não existe (J:1973-1974) |
| P32b | Gravação externa | Supply | — (só cotação por técnica, J:2023) | — | RB-076 prevê "no prazo/risco/atraso" (J:2034); gatilho de pagamento = coleta liberada (J:2024) | nada hoje | [A CONSTRUIR] (J:90, J:2029) |
| P33 | Manuseio e embalagem | Fast | `gravacao.concluida` (#24) ou, para item liso, `triagem.ok` → "Fila" (J:2058) | `manuseio.concluido` (#25) (J:2060) | 8 h (plano-D51; DD-159) (J:2059, J:2064) | fila do manuseio, fora de 8 h, checklist de embalagem | [PARCIAL]: só interno (J:2060) |
| P34 | Pedido completo / romaneio | Estoki | `manuseio.concluido` (#25) → "Liberado para expedição" (J:2101) | `pedido.completo`; depois da NF, `romaneio.pronto` (#28) (J:2103, J:2210) | Expedição 24 h (plano-D51; DD-159) (J:2110) | pedidos aguardando contagem, incompletos ("mix incompleto"), prontos aguardando NF | [PARCIAL]; contagem e soma de caixas [A CONSTRUIR] (J:2102-2103) |
| P35 | Frete de saída | Loggi | `manuseio.concluido` (#25) em "Solicitações" (J:2146) | `frete.selecionado` (#27) (J:2148) | "Programar a expedição": 24 h (J:2154) | cotações de saída, frete cotado, escolha | [PARCIAL] (J:2147-2148) |
| P36 | Documento fiscal de saída | Finance (hoje Painel da VPS + Bling) | `pedido.completo` → "Solicitações de NF" (J:2211) | `nf.autorizada` (#26) (J:2214) | Regra 28: "proposta mesmo dia…" (cortado no manual, J:2229). Alerta às 20 h se a NF ainda é cancelável (J:2214, J:2223). Legado: "NF pendente há 3 dias ou mais" (J:2389) | pedidos aguardando NF, horas até emitir, NF com erro, NF canceladas com motivo | índice [PARCIAL] (J:94); no Finance V2 [A CONSTRUIR], emissão desligada de propósito (J:2215) |
| P37 | Despacho | Estoki | `nf.autorizada` (#26) (portão) (J:2267-2268) | bipe na coleta → `pedido.despachado` (#29) (J:2266) | Data-limite de despacho (regra 14) (J:2274) | prontos em box aguardando coleta, despachados fora da data-limite | [PARCIAL]; portão [A CONSTRUIR] (J:2268) |
| P38 | Rastreio | Loggi | `pedido.despachado` (#29) (J:2264) | `entrega.status` em Normal / Risco / Atrasado até a entrega (J:2313, J:2298) | Rastreio a cada 2 h no anexo (J:2313) × a cada 30 min no cartão RB-135 (J:2324) | entregas em trânsito por faixa, paradas, previsão × data | [PARCIAL] (J:2313) |
| P39 | Entrega / comprovante | Loggi | status "Entregue" com comprovante (J:2361) | `pedido.entregue` (#30) (J:2361) | Pós-venda e envio de NF/boleto: 1 dia útil, proposta (J:2366). Atraso se mede em dias úteis (J:2343) | entregas no prazo / antes / com atraso, quem recebeu, comprovante com foto | [PARCIAL]: "entregue" só dentro de Loggi/Lalamove/Estoki (J:2360) |
| P40 | NF de venda, boleto e cobrança | Finance | `pedido.entregue` → "Enviar ao cliente" (J:2412); títulos por vencimento (J:2409) | `titulo.pago` (#31) (J:2411) | Régua DD-42: 1 dia antes, no dia, atraso 1/3/7/30/60 → inadimplente (J:2430, J:2674) | a receber por faixa, vencidos, inadimplentes, entregues sem faturamento | [PARCIAL]; inadimplente, pago e envio ao cliente [A CONSTRUIR] (J:2410-2412) |
| P41 | Pagar e conferir frete | Loggi → Finance | CT-e recebido × cotação, coluna "Frete a pagar" (J:2459) | `pagamento.solicitado` de frete → fluxo do P23 (J:2459-2460) | não encontrado; alçada para frete NÃO VERIFICADO (J:2465) | frete cotado × cobrado, divergências de CT-e | [A CONSTRUIR] (J:98, J:2459) |
| P42 | Pós-venda | Champions | `pedido.entregue` (#30) (J:2495) | tarefa de pós-venda fechada / NPS respondido; estados "Negócio fechado" e "Cliente declinou" (J:2496, J:2506) | 1 dia útil, proposta (J:2501) | pós-vendas pendentes, NPS, nota baixa | [PARCIAL] (J:2495-2496) |
| P43 | Ocorrências / trocas | Champions → Estoki → Supply | `ocorrencia.aberta` (J:2543); divergência (#21) (J:2530) | `pedido.cancelado` (#33) quando há cancelamento (J:2529); fechamento da OCF: não encontrado | Comunicar OCF 4 h úteis (J:2530); OCF com prazo 24/48 h (J:2548) | ocorrências abertas por tipo, saldo retido, trocas × consertos × devoluções, créditos com fornecedor | [PARCIAL]; sem registro de OCF (J:2530); exclusão de pedido cancelado = [DEFEITO] (J:2531) |
| P44 | Comissão | Champions (→ DP/Finance) | `comissao.apurada` (#32) (J:2587) | pagamento pelo quadro Contas a Pagar (J:2587, J:2592) | não encontrado | comissão apurada × paga | [DEFEITO] no índice (J:101); sem coluna de robô (J:2587) |
| P45 | Recompra / carteira | Singu | `singu.carteira.transferida`; avisos de 90/60/30/15 dias (J:2631) | não encontrado (o ciclo recomeça) | Avisos 90/60/30/15 dias; teto de 100 por semana (J:2625) | carteira protegida, proteções vencendo, clientes em rodízio | [PARCIAL]; rodízio [CONSTRUÍDO, SEM TESTE] (J:2625-2626) |

**Passos sem marcação nenhuma (evento/status próprio) nesta parte:**
- **P30** — sem robô, sem regra de tarefa, sem fluxo n8n (J:1858, J:1862, J:1871). O status "Armazenado aguardando gravação/manuseio" (`estoque.armazenado`) só aparece na tabela-alvo de status (J:126).
- **P32b** — sem regra de tarefa (J:2029) e sem robô além da cotação (J:2023). Os eventos `gravacao_externa.enviada` / "retornou" só estão na tabela-alvo (J:128).
- **P41** — não tem evento próprio; reusa `pagamento.solicitado` (J:2459). O momento "CT-e conferido" não tem nome de evento.
- **P44** — só `comissao.apurada`; sem coluna, sem regra numerada (J:2587, J:2592).
- **P45** — tem entrada, não tem saída marcada.
- **P26 e P27** — têm evento, mas nenhuma regra de tarefa nem prazo (J:1661, J:1736).

#### S0.2 Departamentos e funções reais (o que aparece em P22–P45)

| Departamento / setor | Função citada | Quantas pessoas | "Entrega" da função (candidata a medida) | Evidência |
|---|---|---|---|---|
| Financeiro – Contas a Pagar | Analista Financeiro (Clarkson) | não encontrado | pagamentos feitos no vencimento, com comprovante; fila "aguardando aprovação" | J:1471, J:1510 |
| Financeiro | Diretora Financeira (Danila; em outras linhas "Coord.…", cortado) | 1 | aprovações acima de R$ 5.000; estornos | J:1383, J:1485, J:1510, J:2538 |
| Financeiro – Faturamento | (sem nome) | não encontrado | NF emitida no mesmo dia; NF de venda e boleto enviados após a entrega | J:2229, J:2419 |
| Financeiro – Contas a Receber | (sem nome) | não encontrado | cobrança pela régua, baixa e conciliação | J:2420-2421 |
| Compras | Analista de Compras (Engel); "comprador da OC" | não encontrado | cotar e comprar em 8 h úteis; comprovante ao fornecedor; acompanhar fornecedor; comunicar OCF em 4 h | J:1556, J:1412, J:1509, J:1571, J:1789 |
| Logística / Compras (coordenação) | Coordenadora (Amanda; cargo cortado "Coord.…") — responsável por acompanhamento de pedidos e Lalamove | 1 | planejar coleta em 4 h; programar expedição em 24 h; rastreio | J:1556, J:1597, J:1608, J:2154 |
| Expedição – Entrada | Coord. Expedição-Entrada (Gabriel) | não encontrado | receber e conferir volumes (aceite 15 min, conferência 4 h) | J:1707, J:1788 |
| Estoque e Triagem | Coord. Triagem (Thais) | não encontrado | triar e fazer o CQ em 8 h | J:1817, J:1835 |
| Gravação | Coord. Gravação (Deive) | não encontrado | aceitar/devolver O.S.; agendar em 1 dia útil; primeira peça; perdas | J:1897, J:1921-1922, J:1982 |
| Manuseio e Embalagem | "time próprio, separado da gravação"; times Manu 01–10 | não encontrado (10 times) | manusear, embalar e montar kit em 8 h, com checklist | J:2064, J:2071 |
| Expedição – Saída | (sem nome) | não encontrado | conferir pedido completo, separar volumes, despachar na data-limite | J:2110, J:2274 |
| Comercial | Closer; coordenador comercial; "Gestão Administrativa" | vendedores: listas fixas de 9, 8 e 2 (Série B) nas campanhas | pós-venda em 1 dia útil; aprovar primeira peça; proteger cliente | J:2565, J:2570, J:2575, J:2501, J:1570, J:2631, J:2119 |
| Artes – Criação | Coord. de Criação | não encontrado | aprovar primeira peça do fornecedor (4 h úteis) | J:1570 |
| Tecnologia e Processos | Coord. Tecnologia e Processos (Abner) — aprovador de pagamentos no Bitrix (papel revogado) | 1 | — (a validação de chave e a aprovação saem da TI) | J:1452, J:1470 |
| Fast | "líderes técnicos" (editam a ficha técnica) | não encontrado | ficha técnica Produto × Técnica | J:1930 |
| Sem cargo no manual | Larissa — responsável por Créditos de Fornecedores | — | créditos com fornecedor | J:2525 |

Quantidade de pessoas por setor: **não encontrado nesta parte** (o manual remete ao `anexos/ORGANOGRAMA.md`, J:11).

#### S0.3 Gestão — quem decide e quem vê o quê

| Papel | Pode | Não pode / limite | Evidência |
|---|---|---|---|
| Diretora Financeira | aprova pagamento acima de R$ 5.000; faz estorno; observa toda OC e crédito de fornecedor | — | J:1485, J:2538, J:1383, J:2525 |
| Analista Financeiro | aprova e paga até R$ 5.000 (soma do dia do mesmo fornecedor) | acima disso, só a Diretora | J:1485, J:1492 |
| Compras | pede pagamento, envia comprovante ao fornecedor, faz a videochamada de troca de chave (DEC-19, 13/12/2026) | nunca aprova pagamento; não vê a visão do Financeiro | J:1486, J:1493, J:1476 |
| Coordenador comercial | único que decide cancelamento de pedido depois da compra; recebe NPS baixo | robô nunca cancela sozinho | J:2529, J:2533, J:2496 |
| Coord. de Gravação | aceita ou devolve O.S.; confirma a agenda com 1 clique | — | J:1913, J:1915 |
| Gestão Administrativa | aprova expedição/faturamento parcial pedido pelo vendedor | — | J:2119 |
| Coordenação (Lalamove) | aprova corrida acima de R$ 150 | — | J:1745 |
| Quem não é do Financeiro | — | valor e dados de fornecedor de tarefa do Financeiro não aparecem (`campos_visiveis` por papel) | J:1503 |
| "Diretoria" / "gestores" (legado) | recebiam aviso de orçamento estourado, risco de atraso e entrega confirmada | — | J:2659, J:2302, J:2343 |

Diretor/dono pelo nome: **não encontrado nesta parte**.

#### S0.4 Tarefas, kanbans e robôs

**Quadros e colunas do alvo (por sistema):**

| Quadro (sistema) | Colunas citadas | Evidência |
|---|---|---|
| Compras (Supply) | Cotação · Fornecedor selecionado · Ordem emitida · Pago pelo Finance · Em produção no fornecedor · Primeira peça · Liberado para coleta · Pendências/OCF · Cancelamento solicitado | J:2023, J:1392-1393, J:1466, J:1563-1564, J:1602, J:1776, J:2531 |
| Contas a Pagar (Finance) | Futuras/aguardando gatilho · Solicitação (urgente/diária) · Validar chave · Aguardando aprovação · Pagar · Pago · Não realizado · Arquivado | J:1468-1475 |
| Contas a Receber (Finance) | Aguardando → vence na semana → vence hoje → vencido 1/3/7… · Inadimplente · Pago | J:2409-2411 |
| Faturamento (Finance) | Solicitações de NF · Validação · Emissão · NF emitida · Enviar ao cliente · (agenda semanal) | J:2211-2214, J:2412-2413 |
| Logística (Loggi) | Solicitações · Cotação · Transporte selecionado · Coleta agendada · Coletado · Em trânsito (normal/risco/atrasado) · Entregue · Frete a pagar | J:1603, J:1654-1655, J:1728-1729, J:2313, J:2361, J:2459 |
| Corridas (Lalamove) | Solicitações → Agrupar pedidos → Cotação e pedido → Encontrando… → Entregue | J:1730 |
| Expedição – Entrada (Estoki) | Em trânsito · Remessa recebida · Divergência · Conferido | J:1777-1780 |
| Triagem (Estoki) | Programada/Urgente/Diária · Em triagem · Relatório final · Aprovadas · Reprovadas | J:1824-1828 |
| Expedição – Saída (Estoki) | Liberado para expedição · Contagem · Pedido completo · Aguardando NF · Box/pronto para coleta · Coletado | J:2101-2103, J:2210, J:2265-2266 |
| Gravação (Fast) | Na fila · No jeito · Agendado · Em produção · Finalizado · Atrasado | J:1913-1915, J:1971-1974 |
| Manuseio (Fast) | Fila · Em manuseio · Finalizado | J:2058-2060 |
| Pedido (Champions) | Em produção (P19–P33) · Expedido · Entregue · Pós-venda · Cancelamento solicitado | J:1391, J:2264, J:2360, J:2496, J:2529 |
| Carteira (Singu) | Prospect → Em rodízio → Na carteira, protegida → Proteção vencendo… | J:2625 |

**Regras "evento → tarefa" (DD-88) desta faixa:**

| Regra | Gatilho | Tarefa | Quem recebe | Prazo | Estado | Evidência |
|---|---|---|---|---|---|---|
| 1 | `pagamento.solicitado` | "Pagar fornecedor — OC, parcela" | Financeiro – Contas a Pagar | cortado no manual | — | J:1508 |
| 2 | `pagamento.efetuado` | "Enviar comprovante ao fornecedor pelo Zapp (uma vez)" | comprador da OC | 4 h úteis (proposta) | [A CONSTRUIR] | J:1509 |
| 18 | `os.fechada` | "Aceitar ou devolver O.S." | Coord. de Gravação | ver P20 (fora desta faixa) | [PARCIAL] | J:1921 |
| 19 | `compra.primeira_peca_pronta` | "Aprovar primeira peça" | Closer + Coord. de Criação | 4 h úteis (proposta) | [A CONSTRUIR] | J:1570 |
| 20 | `compra.coleta_autorizada` | "Planejar coleta (modal)" | Logística | 4 h úteis (proposta) | [A CONSTRUIR] | J:1608 |
| 21 | `coleta.realizada` | "Receber e conferir volumes da OC" | Expedição – Entrada | aceite 15 min; conferência 4 h | [A CONSTRUIR] (evento) | J:1788 |
| 22 | `recebimento.conferido` com divergência | "Comunicar OCF ao fornecedor" | comprador da OC | 4 h úteis | [PARCIAL] | J:1789 |
| 23 | `recebimento.conferido` | "Triar e fazer o CQ do lote" | Estoque e Triagem | 8 h | [PARCIAL] | J:1835 |
| 24 | `triagem.ok` (fabricado) | "Pagar saldo do fabricado" | Analista / Diretora Financeira | vencimento da parcela | [A CONSTRUIR] | J:1510, J:1836 |
| 25 | `triagem.ok` | "Agendar gravação (máquina e horário)" | Coord. de Gravação | 1 dia útil (proposta) | [A CONSTRUIR] (evento) | J:1922 |
| 26 | `gravacao.concluida` | "Manusear, embalar e montar kit" | Manuseio e Embalagem | 8 h | [PARCIAL] | J:2064 |
| 27 | `manuseio.concluido` | "Conferir pedido completo e separar volumes" + "Programar a expedição" | Expedição – Saída / Logística | 24 h | [PARCIAL] | J:2110, J:2154 |
| 28 | `pedido.completo` | "Faturar e emitir NF" | Financeiro – Faturamento | "mesmo dia…" (cortado) | — | J:2229 |
| 29 | `nf.autorizada` | "Despachar pedido" + "Contratar e acompanhar transporte" | Expedição – Saída / Logística | data-limite de despacho | [A CONSTRUIR] | J:2274 |
| 30 | `pedido.entregue` | "Pós-venda: confirmar entrega e pedir NPS" + "Enviar NF de venda e boleto" | Closer / Faturamento e Contas a Receber | 1 dia útil (proposta) | [PARCIAL] | J:2366 |
| 31 | `aviso.financeiro.boleto` | "Cobrar boleto — cliente" | Contas a Receber + vendedor da carteira | 1 dia antes, no dia, cada dia de atraso | [PARCIAL] | J:2420 |
| fila 32–41 | `fornecedor.chave_pix.trocada`, `gravacao.perdas`, `ocorrencia.aberta`, `comissao.apurada`, `singu.carteira.transferida` | "Validar chave por videochamada", "Repor peças", tarefa a Compras e Estoque, "Pagar comissão", "Proteger cliente" | Financeiro/Compras · Compras · Compras e Estoque · Financeiro · Closer | não encontrado | — | J:1511, J:1981, J:2543, J:2592, J:2631 |

Tarefas de quadro sem número: "Acompanhar o fornecedor" (J:1571), "Rastreio" (J:2319), "Baixa e conciliação" (J:2421), "Entregues sem faturamento (relatório semanal)" (J:2422), "Pagar frete" (J:2465), "Contas a pagar da semana (segunda, 07 h)" e "Boleto a pagar vencendo" (J:1512).

**Adoção do promo-tarefas por sistema (cartões):** Finance RB-024 (J:1524) · Supply RB-025 (J:1407) · Fast RB-120 (J:1938) · Estoki RB-121 (J:1800) · Loggi RB-122 (J:1614) · Singu RB-224 (J:2636).

**Prazo por prioridade (legado, P07):** Alta 4 h · Média 24 h · Baixa 48 h para o orçamento sair da fila; sem prioridade = Média; estourou, avisa o responsável e a diretoria (J:2659).

**Robôs do legado que criam tarefa:** só um em todo o CRM — "Executar Triagem" (J:1818). O resto do Bitrix move cartão e manda mensagem.

#### S0.5 Postos e locais

| Item | O que o manual traz | Evidência |
|---|---|---|
| Estúdios de gravação | Silk Têxtil ST01–ST09 (9) · Silk Vinílico/UV Plano SVP01–05 · Rotativo SVR01–05 · Fiber Laser FB01–04 · Laser CO2 LC01–02 · Laser UV LUV01 · Tampografia TP01–04 · Hot Stamping HS01 · Prensa Térmica PRT-01–11 · Silk Decalque SD01 | J:1957-1966 |
| Máquinas | 50 estações em 15 tipos (Booking do Bitrix) — carga inicial "a conferir no chão de fábrica"; ainda não estão na tabela `machines` do Fast | J:1923, J:1936, J:2671 |
| Manuseio | times Manu 01–10; boxes de entrada e saída do manuseio | J:2071, J:2073 |
| Estoque | box de entrada, box de saída, quarentena; requisição por setor e estúdio | J:1796-1797, J:2118, J:1933 |
| Unidades | matriz em SP recebe tudo (destino "sempre endereço de estoque"); existe funil "Despachar Material — Filial" e etapa "Chegou — Filial Destino" | J:1612, J:2665, J:2142, J:2353 |
| Empresas | 3 empresas compradoras/emissoras (3 contas Bling); uma emite por SP e outra por RR | J:1406, J:2182, J:2200 |
| Horários | sincronizações 7h–19h seg–sex (J:1443, J:1549); rastreio 8h–23h (J:2303); programação do manuseio 16h–17h30 (J:1893); alerta de entregas paradas 8h (J:2297); contas da semana segunda 07h (J:1512) | — |
| Turnos, endereço das unidades, quem trabalha em qual posto | não encontrado nesta parte | — |

#### S0.6 Gestão de acessos

| Tema | O que o manual diz | O que impõe ao Promo 360 | Evidência |
|---|---|---|---|
| Sistema que paga | Finance sem revogação de papel nem MFA (FA-06) | confirmação em duas etapas e registro de acesso já decididos (Q14) são coerentes (inferência) | J:1533, J:2436 |
| Dados financeiros | valor e dados de fornecedor só para quem é do Financeiro; SPA de pagamentos visível só ao Financeiro | painel Financeiro e detalhe de pagamento precisam de permissão própria, não só "liberar painel" (inferência) | J:1503, J:1539 |
| Segregação | quem pede não aprova (`check_workflow_sod` só no Supply) | — | J:1486 |
| Entradas sem senha | PIX, baixa, NF, pedido a fornecedor e rastreio disparados por webhook sem autenticação (FA-27) | o painel não deve consumir esses webhooks do legado (inferência) | J:1422, J:1538, J:2246, J:2440 |
| Segredos | o manual descreve chaves escritas dentro de fluxos n8n (valores mascarados no texto: `<mascarado>`) — há menção a segredo em J:1374-1377, J:1433-1445, J:1548-1549, J:1630-1634, J:1690-1700, J:2182-2194, J:2296-2303. Nenhum valor aparece. | — | — |
| Google Workspace, login, papel local | não encontrado nesta parte | — | — |



#### ▸ Departamentos (04, inteiro)


#### S0.1 JORNADA DO PEDIDO

Este capítulo **não descreve os passos um a um** (isso está na Parte 3 do manual, fora desta parte). Ele só diz **qual departamento e qual sistema cuida de cada faixa de passos** (04:50-76) e cita eventos, prazos e estados ao falar de cada departamento. A tabela abaixo é o que esta parte permite afirmar.

| Passo(s) | Departamento (nº da taxonomia) | Sistema dono | Evento/status de ENTRADA e SAÍDA citados aqui | Prazo/SLA citado | O que o painel pode medir | Estado |
|---|---|---|---|---|---|---|
| P01 | Inteligência de Dados (#1) | Lux → Singu | Saída: empresa + contatos cadastrados no Singu, com origem obrigatória (04:157, 04:160) | Lotes de 50 empresas por vendedor (04:167) | Cadastros ÷ empresas analisadas (04:166) | [PARCIAL]; envio ao Singu [A CONSTRUIR] (04:172) |
| P03 | SDR (#2) | Champions (Leads) | Entrada: lead Novo → Atribuído → Em contato → Convertido/Descartado (04:88) | Distribuir em 1 h útil; 1º contato 1 h útil; alerta no 10º dia; volta ao gestor no 15º (RN-20) (04:188, 04:198) | % de leads distribuídos em 1 dia útil (04:170) | [A CONSTRUIR]/[PARCIAL] (monitor padrão 24 h) (04:198) |
| P02, P05–P18, P42–P45 | Closer (#3) | Champions; Singu (carteira) | Funil: Oportunidade → Orçamento em montagem → Proposta enviada → Negociação → Aprovado pelo cliente / Perdido. Pedido: Validar dados → Crédito → … → Formalizado → Em produção → Expedido → Entregue → Pós-venda (04:88, 04:214) | Orçamento por prioridade 4 h / 24 h / 48 h (DEC-06) (04:209, 04:229); orçamento vale 7 dias (RN-05) (04:216); negociação parada 3 dias úteis vira tarefa (04:229) | Tempo de orçamento, conversão, motivo de perda, meta | Pipeline, conversão, metas e ranking [CONSTRUÍDO]; motivo de perda [PARCIAL]; formalização por e-mail [A CONSTRUIR]; orçamento do Gifts, desconto e comissão [DEFEITO] (04:225) |
| P08–P09 | Artes – Criação (#4) | Design | Aguardando fila → Em criação → Aprovação coordenador → Enviado ao vendedor → Aprovado pelo cliente (04:90) | Mockup em 8 h úteis (RN-16), alertas em 4 h e 8 h; cada correção reinicia o prazo (04:243, 04:247) | Tempo até 1ª prova; nº de rodadas | Editor [CONSTRUÍDO]; fila, aprovação e prazo [A CONSTRUIR] — Design não tem quadro (04:252, 04:256) |
| P20 | Fechamento de O.S. (#5) | Design | Saída: `os.fechada` (04:629) | No mesmo dia útil em que o pedido é liberado (DD-65, DD-159) (04:276, 04:284-285) | O.S. fechadas no dia | [PARCIAL]; `os.fechada` [A CONSTRUIR] (04:629); prioridade enviada ao Fast sempre "alta" [DEFEITO] (04:280) |
| P21–P25, P32b, P43 | Compras (#6) | Supply | Solicitações → Cotação → Fornecedor selecionado → Ordem emitida → Pago pelo Finance → Em produção no fornecedor → Primeira peça → Liberado para coleta (04:92) | Cotação em 8 h úteis (RN-16) (04:301); pedido entra em produção no mesmo dia (04:312); item sem compra há mais de 24 h = alerta (04:651, 04:1156) | Pedido fechado → compra emitida; fila aguardando compra | [PARCIAL]; eventos de saída do Supply [A CONSTRUIR] (04:320) |
| P23, P41 | Contas a Pagar (#12) | Finance | `pagamento.solicitado` → `pagamento.efetuado` (04:523) | Aprovar em 2 h úteis (04:524) | Pago na data; fila de aprovação | Alçada [CONSTRUÍDO]; eventos [A CONSTRUIR] (04:519, 04:523) |
| P16, P19, P36, P40 | Faturamento e Contas a Receber (#13) | Finance | `credito.decidido` (04:709); `nf.autorizada` (#26) (04:467); `titulo.pago` (#31) (04:492) | Crédito em 2 h úteis (RN-16) (04:480); NF de venda até 3 dias após a entrega (04:481, 04:811) | Horas por análise; entregue sem NF | Crédito [PARCIAL]; conta a receber nascendo da venda [A CONSTRUIR]; NF no Finance [A CONSTRUIR] (04:488) |
| P25–P27, P35, P38–P39, P19 (data-limite) | Logística (#7 e #15) | Loggi Flow; Lalamove (corridas SP) | Coleta agendada → Coletado → Em trânsito (normal/risco/atrasado) → Entregue → Frete a pagar; `pedido.entregue` (#30); `entrega.status` (04:93, 04:356, 04:662) | Rastreio a cada 2 h (04:356); cotação Lalamove vale 5 min (04:340) | No prazo × atrasado × em risco; frete cotado × cobrado | [PARCIAL]; data-limite de despacho e nota do frete [A CONSTRUIR] (04:352) |
| P28 | Expedição – Recebimento (#9) | Estoki | Em trânsito → Remessa recebida → Divergência → Conferido; `recebimento.conferido` (#21) (04:94, 04:387) | Aceite em 15 min; no máximo 4 h no recebimento (plano-D51, DD-159) (04:380, 04:388) | Horas da chegada à conferência | [PARCIAL]; evento só interno (04:387) |
| P29–P31 | Estoque e Triagem (#8) | Estoki | Em triagem → Relatório final → Aprovadas/Reprovadas; `triagem.ok` (#22) (04:95, 04:404) | No máximo 8 h na triagem (04:398) | Horas na triagem; divergência | Formulário [CONSTRUÍDO]; `triagem.ok` [A CONSTRUIR] (04:400, 04:404) |
| P31–P32 | Gravação (#14) | Fast Gravações | Na fila → No jeito → Agendado → Em produção → Finalizado; exceções Pausado, Atrasado, Retrabalho; `gravacao.concluida` (#24) (04:96, 04:425-426) | Laser no máximo 24 h (04:419); aceitar O.S. em 4 h e agendar em 1 dia útil (propostas) (04:427) | Perda, atraso, retrabalho | Fila [CONSTRUÍDO]; postos reais, primeira peça e aviso de perda [A CONSTRUIR]; evento só interno (04:422, 04:426) |
| P33 | Manuseio e Embalagem (#16) | Fast | Fila → Em manuseio (checklist) → Finalizado; `manuseio.concluido` (#25) (04:97, 04:449) | No máximo 8 h (04:439) | START/STOP por tarefa | Tarefa com checklist [CONSTRUÍDO]; START/STOP [A CONSTRUIR] (04:445) |
| P34, P37 | Expedição – Saída (#10) | Estoki | Liberado → Contagem → Pedido completo → Aguardando NF → Box → Coletado; `pedido.completo`, `pedido.despachado` (04:98, 04:467) | No máximo 24 h na expedição (04:461) | Saiu no dia planejado; aguardando coleta | Picking e romaneio [CONSTRUÍDO] sem vínculo com o pedido do Champions (04:463) |
| P44 | DP (#18) | DP V3 | `comissao.apurada` (#32) → folha (04:522, 04:537) | Não encontrado nesta parte | — | Comissão [DEFEITO] na origem (04:225) |

**Passos sem marcação nesta parte:** P04, P06, P07, P10–P15, P17, P22, P24, P30, P32b, P42, P43 e P45 aparecem só como número dentro de uma faixa ou numa linha de fluxo n8n; o capítulo não dá para eles evento de entrada/saída nem prazo próprio. **Os tempos máximos por setor (DD-159, 21/12/2026) são a melhor "régua" pronta para a jornada:** recebimento 4 h, triagem 8 h, laser 24 h, manuseio 8 h, expedição 24 h (04:380, 04:398, 04:419, 04:439, 04:461).

**Atenção para o Bloco 4 do painel Visão geral** (jornada em 12 etapas, 01:99-112): os eventos de produção (`recebimento.conferido`, `gravacao.concluida`, `manuseio.concluido`) existem **só dentro do sistema dono** e não saem para fora (04:387, 04:426, 04:449). O painel não consegue montar a jornada ponta a ponta enquanto isso não sair.

#### S0.2 DEPARTAMENTOS E FUNÇÕES REAIS

**De onde vem o número:** Bitrix ao vivo em 06/12/2026: 27 departamentos e 58 usuários ativos; uma pessoa pode estar em mais de um (04:9). A taxonomia de 2026 tem 23 departamentos de operação (24 na planilha oficial, com Contabilidade) (04:13). O manual diz que a lista definitiva deve vir do DP V3 (RN-31), que hoje está com **estrutura de demonstração** (04:9, 04:537).

| Departamento real | Polo | Pessoas ativas (Bitrix) | Quem lidera | Cargos | Sistema | Quadro (kanban) | O que ENTREGA | Prazo e meta que o manual já define | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| Diretoria (raiz) | RV | 4 | Diretor (Joaquim); Diretora Financeira (Danila) | Diretoria | Champions e Finance como apoio | Nenhum | Decisão; 107 tarefas avulsas delegadas de 01/10 a 05/12 | — | 04:16, 04:76, 04:116 |
| Inteligência de Dados (#1) | RV | 0 | Ninguém | Analista de Inteligência de Dados, LDR | Lux → Singu | Não está na DD-88 | Empresa + contatos cadastrados | Indicador diário = cadastros ÷ empresas analisadas; meta pendente | 04:153, 04:166 |
| SDR (#2) | RV | 0 | Ninguém | Assistente de Vendas – SDR | Champions | Leads | Lead aquecido passado ao closer | Meta do SDR: decisão pendente | 04:184, 04:192 |
| Comercial – Closer (#3) | RV | 10 no Bitrix; 8 executivos + Diretor | Diretor acumula a coordenação comercial (DD-33) | Executivo de Vendas – Closer (Jr/Pl/Sr), Coordenador de Vendas | Champions, Gifts, Singu | Funil e Pedido | Orçamento, pedido formalizado, carteira ativa | **R$ 400 mil/mês e 30 pedidos/mês por vendedor (confirmada em 22/12/2026)**; orçamento em 4/24/48 h | 04:18, 04:124, 04:207, 04:217 |
| Artes – Criação (#4) | RV | 2 | Coordenadora (Heloisa) | Coordenador(a) de Criação, Designers | Design | Criação | Mockup/layout por item | 8 h úteis (RN-16) | 04:239, 04:243 |
| Artes – Fechamento de O.S. (#5) | RV | 1 | Arte-finalista (Matheus) | Coordenador(a) de Fechamento, Arte-finalistas | Design | Fechamento O.S. | O.S. fechada por item | Mesmo dia útil | 04:266, 04:276 |
| Compras (#6) | RV | 3 | Coordenadora (Amanda), não marcada como chefe | Coordenador(a), Analista/Comprador, Assistente, Auxiliar | Supply | Compras | Cotação, ordem de compra, acompanhamento | Cotação em 8 h úteis; 250–400 itens e 130–200 pedidos por mês | 04:292, 04:301, 04:323 |
| Logística (#7 e #15) | RV | 3 | Coordenadora (Andressa) | Coordenador(a), Assistente de Compras-Logística | Loggi, Lalamove | Logística e Corridas | Frete cotado, data-limite de despacho, entrega acompanhada | Metas propostas: no prazo ≥ 94–95%; peso cobrado até 5% acima; frete mais barato ≥ 85% | 04:336-337, 04:350 |
| Estoque e Triagem (#8) | SP | 2 | Coordenadora (Thais), não marcada como chefe | Coordenador(a), Especialistas de Triagem, Analista de CQ, Estoquista | Estoki | Triagem | Material triado e quantidade liberada | 8 h na triagem; divergência até 2% ao mês | 04:395, 04:398 |
| Expedição – Recebimento (#9) | SP | 3 (as mesmas pessoas da Saída) | Coordenador (Gabriel) | Coordenador(a) de Expedição (Entrada), Auxiliares, Ajudante | Estoki | Exp. Entrada | Volumes conferidos sem abrir | Aceite 15 min; 4 h no recebimento | 04:377, 04:380, 04:389 |
| Expedição – Saída (#10) | SP | 3 (as mesmas da Entrada) | Coordenador (Wesley) | Coordenador(a) de Expedição (Saída), Auxiliares | Estoki | Exp. Saída | Pedido contado, etiquetado e coletado | 24 h na expedição | 04:458, 04:461 |
| Controladoria / "Auditoria, Gestão de Produtividade e Patrimônio" (#11) | RV | 1 | Diretora Financeira (Danila) | Controladoria | Finance | — | Auditoria transversal e patrimônio | Patrimônio [A CONSTRUIR] | 04:27, 04:542, 04:515 |
| Fin. Contas a Pagar (#12) | RV | 2 | Diretora Financeira (Danila) | Contas a Pagar, Analista | Finance | Contas a Pagar | Pagamento auditado e pago com comprovante | Aprovar em 2 h úteis; agenda toda segunda 07h | 04:502, 04:524 |
| Fin. Faturamento e Contas a Receber (#13) | RV | 4 | Diretora Financeira (Danila) | Faturamento e CR, Analista de crédito | Finance | CR e Faturamento | Crédito decidido, NF, boleto, cobrança | Crédito em 2 h úteis; NF até 3 dias após a entrega | 04:476, 04:480, 04:481 |
| Gravação (#14) | SP | 2 + Serigrafia 2, Laser 3, DTF 1, Tampografia 0 | Coordenador (Deive) | Coordenador(a), Líderes de setor, Técnicos por técnica, Ajudantes | Fast | Gravação | O.S. gravada, com perdas registradas | Perda até 2% (RN-13); laser 24 h | 04:31-35, 04:413, 04:419 |
| Manuseio e Embalagem (#16) | SP | 11 (10 contas "Embalador a Mão", 4 paradas há mais de 90 dias) | Coordenadora (Ana Maria) | Coordenador(a), Líder, Operadores de Seladora e Shrink, Embaladores | Fast | Manuseio | Pedido manuseado e embalado, com checklist | 8 h no manuseio | 04:436, 04:439, 04:451 |
| Marketing (#17) | — | Não existe | — | — | Sem sistema | Sem quadro | Feito por Tecnologia e por Artes | — | 04:543 |
| DP (#18) | RV | 1 | Sob RH | DP | DP V3 | Admissão, Desligamento, Ausências, Vales | Ponto conferido, folha fechada | Fechamento mensal; relatório de horas toda segunda | 04:537 |
| RH – Gestão de Talentos (#19) | RV | 1 | — | RH | DP V3, Match, Multiplixe, Task Gifts | — | Recrutamento, avaliação, PDI, onboarding | Avaliação aos 15, 30, 60 e 90 dias | 04:538, 04:537, 04:559 |
| Tecnologia e Processos (#20) | RV | 7 | Coordenador (Abner), não marcado como chefe | Coordenação, prospecção (Gabriel) e outros | Fator X, Sentinela, Visão | Fila de acessos no DP V3 | Sistemas, infraestrutura, acessos | Rotina de TI [A CONSTRUIR] | 04:539, 04:123 |
| Manutenção (#21) | SP | 0 | Sem titular | — | Fast (TPM) | Sem quadro | Revisão bimestral | — | 04:540, 04:372 |
| Limpeza (#22) | RV/SP | 0 | — | — | DP V3 (checklist, DEC-14) | Checklist | Checklist diário | — | 04:541, 04:561 |
| Importação (#23) | — | Não existe | — | — | Sem sistema | Sem quadro | — | Indicadores só planejados | 04:544 |
| Catálogo e Produtos | — | Não existe no Bitrix | Dono do processo a definir | — | Gifts | — | — | — | 04:545 |
| Contabilidade | — | Externa | — | — | — | — | — | — | 04:546 |

Não são departamento, são situação da pessoa: "Terceirizados – Free Lance" (1) e "Ex-Colaboradores" (2 contas ainda ativas) (04:10 da tabela em 04:15-44; 04:123).

**Soma por departamento não fecha em 58:** há pessoa em mais de um (a Diretora Financeira está em 5) (04:9, 04:525); as 3 pessoas da Expedição aparecem em Entrada e em Saída (04:389).

#### S0.3 Os 9 setores do painel Pessoas batem com a estrutura real?

Resposta curta: **batem em parte.** 5 dos 9 correspondem a departamento real; 1 não existe como departamento; 3 juntam ou separam coisas que a empresa organiza de outro jeito; e 4 times reais ficam sem linha.

| Setor do painel (10:67-130) | Estrutura real | Veredito |
|---|---|---|
| Comercial | Closer (10) + SDR (0) + Inteligência de Dados (0) | Bate para Closer. SDR e Inteligência têm entrega diferente (lead aquecido; cadastro) e hoje estão vazios (04:46, 04:153, 04:184) |
| Atendimento | **Não existe como departamento** em nenhuma das duas listas (04:15-44) | **Sobra como setor.** (inferência) É um canal, feito por closers, financeiro, logística e compras: de 474 "leads" de 01/11 a 05/12, 473 eram ligações de número desconhecido — vendas 246, financeiro 142, logística 59, compras 20 (04:202). Deve virar recorte por pessoa/departamento, não setor |
| Arte e layout | Dois times: Criação (2) e Fechamento de O.S. (1), com quadro, chefe e prazo diferentes (04:239, 04:266) | **Falta separar.** Criação = 8 h úteis por mockup; Fechamento = O.S. no mesmo dia. Fonte é o Design, não "Gifts, promo-tarefas, Fast" (10:83; 04:90-91) |
| Compras | Compras (3) | Bate (04:292) |
| Estoque e triagem | Estoque e Triagem (2). O recebimento é de outro time: Expedição – Recebimento (04:376-377) | Bate, mas "recebimentos conferidos" (10:98) é entrega da Expedição – Entrada, não da Triagem |
| Gravação | Gravação com 4 subsetores (Serigrafia, Laser, Tampografia, DTF) (04:31-35) | Bate; recorte por técnica já existe |
| Expedição (fontes "Fast, Loggi, Lalamove") | Expedição – Saída e – Entrada são do **Estoki** (04:94, 04:98). **Logística** é outro departamento (3 pessoas, em Rio Verde, no Loggi) (04:337) | **Falta separar Logística; fonte errada.** Expedição = Estoki. Logística = Loggi/Lalamove |
| Financeiro | Contas a Pagar (2), Faturamento e CR (4), Controladoria (1), mesma chefe (04:28-30) | Bate como grupo; convém recortar nos 3 |
| Administrativo | DP (1) e RH (1) (04:537-538) | Bate para DP/RH |

**O que falta no painel (times reais sem linha):**
- **Manuseio e Embalagem — 11 pessoas, o maior time da empresa**, com coordenadora própria e quadro próprio "separado da gravação" (04:97, 04:436).
- **Logística** — 3 pessoas (04:337).
- **Tecnologia e Processos** — 7 pessoas (04:539).
- **Controladoria** — 1 pessoa (04:542). Manutenção e Limpeza: 0 pessoas hoje (04:540-541).

**O que sobra:** "Atendimento" como setor.

#### S0.4 Medida de produtividade proposta por função

Tudo nesta tabela é **(inferência)**: parte da "entrega" e do prazo que o manual descreve. Nenhuma linha é meta aprovada, salvo onde indicado.

| Função | Entrega descrita no manual | Medida proposta (inferência) | Régua que o manual já dá | Fonte do dado | Dá para medir hoje? |
|---|---|---|---|---|---|
| Analista de Inteligência de Dados / LDR | Empresa + contatos no Singu | Cadastros ÷ empresas analisadas, por dia; lotes de 50 entregues | Indicador já definido; meta pendente (04:166) | Lux, Singu | Não: ninguém no cargo; envio ao Singu [A CONSTRUIR] (04:172) |
| SDR | Lead aquecido ao closer | Leads com 1º contato em 1 h útil; leads passados ao closer; leads devolvidos no 15º dia | 1 h útil; 10º e 15º dia (04:198) | Champions | Não: ninguém no cargo (04:184) |
| Closer | Orçamento, pedido, carteira | Vendas e nº de pedidos contra a meta; % de orçamentos dentro de 4/24/48 h; conversão; carteira ativa (compra a cada 6 meses) | **R$ 400 mil e 30 pedidos por mês (aprovada 22/12)**; conversão > 30%; ciclo total 5–7 dias (04:217, 04:220, 04:216) | Champions, Singu | Em parte: metas e ranking [CONSTRUÍDO]; orçamento do Gifts [DEFEITO] (04:225) |
| Designer (Criação) | Mockup por item | Mockups entregues; % dentro de 8 h úteis; aprovados na 1ª versão; rodadas por arte | 8 h úteis; 1ª versão aprovada > 60%; menos de 3 ciclos (04:243, 04:220) | Design | Não: fila e prazo [A CONSTRUIR] (04:256) |
| Arte-finalista (Fechamento) | O.S. fechada | O.S. fechadas no mesmo dia útil ÷ O.S. liberadas no dia | Mesmo dia útil (04:276) | Design | Não: `os.fechada` [A CONSTRUIR] (04:629) |
| Comprador | Cotação e ordem de compra | % de cotações em 8 h úteis; pedidos comprados no mesmo dia; itens sem compra há mais de 24 h; OCF por fornecedor | 8 h úteis; mesmo dia; 24 h (04:301, 04:312, 04:1156) | Supply | Em parte: recepção [CONSTRUÍDO]; eventos de saída [A CONSTRUIR] (04:320) |
| Analista de Logística | Frete cotado e entrega acompanhada | % entregue no prazo; % com o frete mais barato escolhido; diferença peso cotado × cobrado | 94–95%; ≥ 85%; até 5% — **propostas, a confirmar** (04:350) | Loggi, Lalamove | Em parte: cotação avulsa sem vínculo com pedido (04:352) |
| Auxiliar de Expedição (Entrada) | Volumes conferidos | Volumes recebidos; % aceitos em 15 min; % conferidos em 4 h; divergências abertas | 15 min; 4 h (04:380) | Estoki | Em parte: conferência [CONSTRUÍDO]; bip por setor [A CONSTRUIR] (04:383) |
| Especialista de Triagem | Material triado | Lotes triados; % em 8 h; divergência do mês; defeito que escapou | 8 h; divergência até 2% ao mês (04:398) | Estoki | Em parte: formulário [CONSTRUÍDO]; aprovar não move nada (04:400) |
| Técnico de Gravação (por técnica) | O.S. gravada | Peças por hora entre START e fim; perda %; O.S. no prazo; retrabalho | Perda até 2% (RN-13); laser 24 h (04:419) | Fast | Em parte: fila [CONSTRUÍDO]; postos reais e capacidade [A CONSTRUIR]; **Fast grava 5% de perda aceita** (04:422, 04:431) |
| Embalador / Operador (Manuseio) | Pedido manuseado | Peças por hora entre START e STOP, por pessoa e bancada; % em 8 h; checklist completo | 8 h; START/STOP por tarefa é desenho do dono (04:439) | Fast | Não: START/STOP [A CONSTRUIR] (04:445) |
| Auxiliar de Expedição (Saída) | Pedido contado e coletado | Pedidos expedidos; % em 24 h; % saídos até a data-limite de despacho | 24 h (04:461); data-limite (04:468) | Estoki | Em parte: picking e romaneio sem vínculo com o pedido (04:463) |
| Analista de crédito / Faturamento | Crédito, NF, boleto | % de crédito em 2 h úteis; NF emitidas até 3 dias após a entrega; "entregue sem NF" em aberto | 2 h úteis; 3 dias (04:480, 04:497) | Finance | Não: NF no Finance [A CONSTRUIR]; cobrança real em planilha (04:488) |
| Analista de Contas a Pagar | Pagamento feito | % aprovado em 2 h úteis; pagos na data; devolvidos por erro | 2 h úteis (04:524) | Finance | Em parte: alçada [CONSTRUÍDO] (04:519) |
| Controladoria | Auditoria | Auditorias concluídas por tipo antes do pagamento | 11 tipos de auditoria de saída (04:529) | Finance | Não: [A CONSTRUIR] (04:529) |
| DP | Ponto e folha | Fechamento na data; relatório de horas toda segunda; atestados validados | Calendário do DP (04:537) | DP V3 | Não: DP V3 com estrutura de demonstração (04:537) |
| RH | Recrutamento e avaliação | Avaliações de experiência feitas aos 15/30/60/90 dias | 04:537 | DP V3 | [PARCIAL] (04:538) |
| TI | Acessos e infraestrutura | Acessos criados/revogados no mesmo dia; rotina diária cumprida | Revogar no mesmo dia (04:537); rotina (04:539) | DP V3, Sentinela | Não: [A CONSTRUIR] (04:539) |
| Coordenador (qualquer área) | Decisão e fila do time | Tempo de resposta às escaladas; cartões "Bloqueado" em aberto; itens do time fora do prazo | Régua responsável → coordenador → direção (04:113) | promo-tarefas | Não: adoção [A CONSTRUIR] (04:80) |

#### S0.5 GESTÃO

| Tema | O que o material diz | Evidência |
|---|---|---|
| Painel da diretoria | "Nenhum painel" hoje. No Bitrix havia "Gestão de Resultados e Metas/KPI (não configurado)" e o funil 42 "Visão 360º" | 04:547 |
| Rotina do Diretor (2024–2025; confirmar 2026) | Domingo monta a lista de tarefas da semana de cada colaborador (Task Gifts); sábado alinha com líderes; 1:1 semanal com cada líder e mensal com cada colaborador; em SP reunião diária curta do coordenador com o setor | 04:547 |
| Rotina da manhã | 08:20 reunião de diretoria; 08:30–09:12 conversas de 5 min do vendedor com cada coordenação; 09:20 Compras × Gravação | 04:171 |
| O que chega à diretoria | Só exceção: escalada da régua e a 2ª aprovação de robô sensível (DEC-19); "passa a ter um painel de exceções" | 04:104, 04:563 |
| Quem coordena o comercial | O Diretor acumula (DD-33, 14/12) | 04:124 |
| Chefias em falta | 9 departamentos com gente e sem chefe; 3 com coordenador por cargo mas não marcado | 04:123 |
| Gestão vê o quê do time | Chefe vê ponto, férias e ocorrências dos subordinados, sem salário (proposta) | 04:556 |
| Estruturas propostas | "Gestão da Qualidade e Produtividade", Sucesso do Cliente, Feiras, Licitações (DD-87, 13/12) | 04:550 |

#### S0.6 TAREFAS, KANBANS E ROBÔS

- **Modelo (DD-88, 06/12/2026):** cada sistema tem um mini módulo Tarefas + Kanban + Calendário; o gatilho cria a tarefa; o colaborador vê no sistema do dia a dia e no Zapp ("Minhas tarefas", que é cópia — em conflito vale o sistema dono). Componente único `promo-tarefas` [PARCIAL]; adoção em cada sistema [A CONSTRUIR] (04:80).
- **Quadros por time:** tabela em 04:86-105 (colunas reproduzidas em S0.1). Sem quadro definido: Marketing, Importação, Manutenção (04:103). Inteligência de Dados fora da DD-88 (04:89).
- **Placar:** 122 robôs em 21 quadros de 12 sistemas — 12 construídos, 1 sem teste, 47 parciais, 57 a construir, 4 com defeito. Das 31 regras "gatilho → tarefa": **0 construídas**, 1 sem teste, 13 parciais, 17 a construir (04:107).
- **Regras que valem para todo quadro:** tarefa vai para o cargo, não para o nome (04:115); nada é apagado (RN-36) (04:112); aviso fora do expediente espera a próxima hora útil (04:113); feriados e horas úteis têm fonte única no DP V3 (DEC-02) (04:113); Task Gifts só lê tarefa concluída/cancelada para pontos (04:114).
- **Bitrix real:** 246 etapas com automação em 107 funis; 350 funis vazios; o único robô que cria tarefa é o da Triagem; os cartões das SPAs são de teste e não migram (04:118).
- **Tarefa avulsa:** 107 delegadas pela diretoria e coordenações de 01/10 a 05/12/2026 (04:116). É a única base real de "tarefas delegadas" hoje.
- **n8n é o "ERP escondido":** 305 fluxos, 137 ativos (04:130, 04:1216).

#### S0.7 POSTOS E LOCAIS

| Item | O que o material diz | Evidência |
|---|---|---|
| Polos | Rio Verde (comercial, artes, compras, logística, financeiro, DP/RH, TI, diretoria) e São Paulo (triagem, expedição, gravação, manuseio, manutenção) | 04:50-76 |
| Prédio SP | Subsolo: serigrafia, tampografia, laser, fornos, costura. Térreo: recebimento (Studio Recebe 01–05), triagem (bancadas 01–06), estoques, expedição (EXP 01–03, BOX 01–16). 1º andar: manuseio. 2º andar: aplicação, hot stamping, digital, prensa, sublimação. **Planejamento 2024–2025; conferir no local** | 04:365 |
| Postos de manuseio e expedição | Manuseio: 16 bancadas, 6 seladoras manuais, 6 shrink manuais, 3 shrink automáticas, 3 flow-pack. Expedição: 6 bancadas de contagem, 3 estúdios, balança | 04:440 |
| Máquinas de gravação | Cerca de 50 postos em 15 tipos (Fiber FB01–04, CO2, UV, Silk têxtil ST01–09, Tampografia TP01–04, Prensa PRT-01–11 etc.). Cadastro dos postos reais no Fast [A CONSTRUIR]. Planilha diz 5 fiber, Bitrix diz 4 | 04:415-416, 04:422 |
| Endereço de estoque | Rua 1–2 · Módulo 1–30 · Andar A–D | 04:366 |
| Uniforme por setor | Manuseio verde 1, Expedição azul-marinho, Gravação verde 2, Triagem roxo — "ajuda a ver pela câmera quem está fora do setor" (confirmar se está em uso) | 04:367 |
| Câmeras | Geral por setor e por bancada ou máquina; TV para cada coordenador; "detecção de ausência ligada ao painel de produtividade". **Câmera no acesso aos banheiros não entra como regra: pendência jurídica** | 04:368 |
| Turnos da Gravação | 05:30–14:00 e 14:00–22:30 no plano da mudança. Se ainda vale: NÃO VERIFICADO | 04:417 |
| Custódia | Bip por setor; coletor com crachá por sessão, trava após 5 min; contagem cega diária | 04:370-371 |
| Quantas câmeras por posto | Não encontrado nesta parte | — |

#### S0.8 GESTÃO DE ACESSOS

| Item | O que o material diz | Evidência |
|---|---|---|
| Hoje no Bitrix | CRM com 3 papéis; Administrador = Diretor, Coordenador de TI, Diretora Financeira e 2 usuários de sistema. 20 de 23 seções de Automação sem papel | 04:122 |
| Sujeira de contas | 2 contas ativas em Ex-Colaboradores; 10 ativas paradas há mais de 90 dias; 8 genéricas/robô; cerca de 30 com Gmail genérico | 04:123 |
| Proposta | Matriz única para 14 sistemas na Central de Acessos do DP V3 (DD-99); `promo-acessos` [A CONSTRUIR]; revisão mensal pelo DP/RH | 04:124, 04:556 |
| Regras | Closer vê só a carteira própria (DD-95); TI não vê dado de negócio (DD-96); exportar desligado para todos (DD-97); falta a lista de contas a desativar e de chefes (DD-98) | 04:124 |
| Salário | Com valores só para RH/DP; Contas a Pagar vê para pagar; negado à TI; chefe não vê | 04:556 |
| Risco | Todas as integrações entram como o usuário do Diretor; só uma pessoa tem acesso à produção bancária (FA-55) | 04:560 |


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


#### S0.1 Jornada do pedido (passos P01…P45 que esta parte descreve)

O passo é marcado nesta parte por **evento da malha** (entrada/saída) e por **coluna de quadro**. Prazo = prazo da
tarefa que o passo gera (horas úteis). "Estado" é o do material.

| Passo | Nome (como aparece) | Sistema dono | Marca de ENTRADA → SAÍDA | Prazo escrito | O que o painel pode medir | Estado | Evidência |
|---|---|---|---|---|---|---|---|
| P01 | Cadastro de empresa / fornecedor | Singu | `empresa.icp_captada` (#2) → `empresa.criada`/`cliente.atualizado` (#3) | não encontrado | fila de cadastro, duplicados, homologações pendentes | [A CONSTRUIR] (Singu sem fila de saída) | APE:513-518 |
| P02 / P45 | Carteira e proteção do cliente | Singu | Prospect → Em rodízio → Na carteira → Proteção vencendo → volta ao rodízio | avisos a 90, 60, 30 e 15 dias; teto de 100 por semana | clientes com proteção vencendo, por vendedor | rodízio [CONSTRUÍDO, SEM TESTE]; avisos [A CONSTRUIR] | APE:520; TKC:359 |
| P04–P05 | Lead novo → distribuir | Champions | `lead.criado` (#1) → `lead.atribuido` | "Distribuir lead" **1 h útil** (DD-159) | leads na fila do gestor, idade do mais antigo | [A CONSTRUIR] (`lead.criado` tem 0 ocorrências) | TKC:324; APE:313 |
| P05 | Primeiro contato | Champions | `lead.atribuido` → campo "qualificado" | **1 h útil** (RN-16); vencido → coordenador; 10º dia → alerta; 15º dia → volta à fila | leads sem 1º contato dentro de 1 h; leads devolvidos à fila | [PARCIAL] (monitor com padrão de 24 h) | TKC:325; APE:314 |
| P06 | Lead convertido → oportunidade | Champions | coluna Convertido → cartão no Funil | não encontrado | conversões por closer | [A CONSTRUIR] | APE:316, 323 |
| P07 | Montagem do orçamento | Gifts | criação (número `ORC-AAAAMMDD-NNNN`) → `orcamento.enviado` | sair da fila por prioridade: **ALTA 4 h, MÉDIA 24 h, BAIXA 48 h** (vazio = MÉDIA); desconto acima da alçada: aprovar em **2 h úteis** | orçamentos na fila por prioridade, fora do prazo; descontos aguardando aprovação | número [CONSTRUÍDO]; prazo [A CONSTRUIR]; desconto [PARCIAL] | APE:324, 349-350; TKC:328; PBS:165, 169 |
| P08 | Layout / mockup | Design | `layout.solicitado` (#5) → `layout.entregue` | **8 h úteis** (RN-16); **4 h** sem designer → alerta à coordenação; 2 h antes do fim → designer | artes na fila, sem designer, fora do prazo; um cartão por produto | [A CONSTRUIR] (Design não tem quadro nem prazo no código) | TKC:326; APE:363-365 |
| P09 | Revisão do layout e aprovação do cliente | Champions / Design | `layout.entregue` → `mockup.aprovado` (#6) | revisão da coordenação **2 h úteis**; dúvida do executivo **4 h úteis** | layouts aguardando revisão; aguardando cliente; correções (motivo obrigatório) | [A CONSTRUIR]; aprovação pelo link grava e não avisa ninguém [PARCIAL] | TKC:327; APE:352-353, 367-368 |
| P10–P11 | PDF da proposta e envio ao cliente | Gifts | Revisão PDF → `orcamento.enviado` (#7) | não encontrado | orçamentos enviados (quantidade e valor) | [DEFEITO] (integração aponta para o banco antigo) | APE:354-355 |
| P11–P12 | Proposta enviada, follow-up e negociação | Champions | `orcamento.enviado` → `orcamento.aprovado` (#8) ou Perdido | follow-up **4 h / 24 h / 48 h** conforme prioridade; aviso no **5º dia**; para no **7º** (RN-05); negociação parada **3 dias úteis** → tarefa | orçamentos abertos por idade; sem follow-up; parados na negociação | cadência [PARCIAL]; inatividade [CONSTRUÍDO] | TKC:329; APE:325-326 |
| P13–P14 | Aprovado pelo cliente → pedido criado | Champions | `orcamento.aprovado` (#8) → pedido com número `NEG` | não encontrado | orçamentos fechados; perdidos com motivo | numeração [CONSTRUÍDO]; evento só por clique do vendedor [PARCIAL] | APE:327-328 |
| P15 | Validar dados do pedido | Champions (cadastro no Singu) | `pedido.criado` com cadastro incompleto → completo | **4 h úteis** (DD-159) | pedidos parados por cadastro incompleto | [A CONSTRUIR] (pedido sem endereço de entrega) | TKC:333; APE:334 |
| P16 | Análise de crédito | Finance | `credito.solicitado` (#10) → `credito.decidido` (#11) | **2 h úteis** (RN-16); reprovado → negociar antecipado em **4 h úteis** | fila de crédito, horas paradas, aprovados × reprovados | ida [CONSTRUÍDO], volta [CONSTRUÍDO, SEM TESTE]; fila sem prazo [PARCIAL]; "reprovado" sem fluxo | TKC:330-331; APE:335-336, 490 |
| P17 | Formalização por e-mail corporativo | Champions | `credito.decidido` (aprovado) → `pedido.formalizado` (#9) | **mesmo dia útil** (DD-159); "pode fechar" no WhatsApp não formaliza (RN-24) | pedidos aprovados aguardando formalização | [A CONSTRUIR] | TKC:332; APE:337, 543 |
| P18–P21 | Formalizado → desdobra em cobrança, O.S., compra, data-limite | Champions emite | `pedido.formalizado` (#9) → eventos de cada área | — | pedidos formalizados no dia; quais áreas já receberam | [PARCIAL] (só o Supply recebe, 1 evento por item, sem valor) | APE:338 |
| P19 | Cobrar o sinal e lançar títulos | Finance (Contas a Receber) | `pedido.formalizado` → `titulo.pago` (#31) | **1 dia útil** (DD-159); produção só com o sinal pago | sinais emitidos, aguardando, vencidos; pedidos travados por sinal | [A CONSTRUIR] na `main` (PRs abertas) | TKC:334; APE:491, 494 |
| P19 | Definir data-limite de despacho | Loggi | `pedido.formalizado` → data gravada | **1 dia útil** (DD-159) | pedidos sem data-limite de despacho | [A CONSTRUIR] | TKC:335 |
| P20 | Fechar a O.S. (arte-final) | Design | `os.aberta` (#12) → `os.fechada` (#13) | **mesmo dia útil** (DD-159) | O.S. abertas, fora do prazo, aguardando aprovação de Compras | [A CONSTRUIR]; `os.fechada` [PARCIAL] | TKC:336; APE:374-378 |
| P21 | Cotar e comprar | Supply | item recebido (#9) → `compra.emitida` (#15) | cotação **8 h úteis** (RN-16); liberar compra do fabricado no **mesmo dia útil** | fila aguardando compra; tempo do pedido fechado até a compra emitida | [PARCIAL] — "284 itens parados na triagem" | TKC:337-338; APE:386-388 |
| P22 | Ordem de compra emitida ao fornecedor | Supply | `compra.emitida` → `pagamento.solicitado` (#16) | não encontrado | OCs emitidas (quantidade e valor) | [DEFEITO] (o Supply cria o pagamento dentro dele mesmo) | APE:389 |
| P23 | Pagamento ao fornecedor | Finance (Contas a Pagar) | `pagamento.solicitado` (#16) → `pagamento.efetuado` (#17) | aprovação **2 h úteis** (RN-16); pagamento no vencimento da parcela; comprovante ao fornecedor em **4 h úteis** | parcelas por coluna (futuras, solicitadas, aguardando aprovação, pagar, pago, não realizado, bloqueado: motivo) | [A CONSTRUIR]; alçada [PARCIAL] | TKC:322-323; APE:474-482 |
| P24 | Produção no fornecedor e primeira peça | Supply | Pago → `compra.primeira_peca_pronta` (#23) | faixas Normal / Risco / Atrasado; aprovar primeira peça em **4 h úteis** | compras em risco e atrasadas por fornecedor | alerta por data [CONSTRUÍDO]; primeira peça [A CONSTRUIR] | TKC:340; APE:391-392 |
| P25 | Liberado para coleta | Supply → Loggi | `compra.coleta_autorizada` (#18) | planejar coleta em **4 h úteis** | coletas a planejar | [A CONSTRUIR] | TKC:341; APE:393 |
| P26 | Cotação e escolha do frete (entrada) | Loggi | Solicitações → `frete.selecionado` (#27) | não encontrado | cotações abertas; sem transportadora que atenda | ranking [CONSTRUÍDO]; escolha não grava nem avisa [PARCIAL] | APE:458-459 |
| P27 | Coleta agendada e coletado | Loggi / Lalamove | Coleta agendada → `coleta.realizada` (#20) | não encontrado | coleta agendada × realizada | Lalamove [CONSTRUÍDO]; conferência na coleta [CONSTRUÍDO]; transportadora NÃO VERIFICADO | APE:460-461 |
| P28 | Recebimento e conferência | Estoki (Expedição – Entrada) | `coleta.realizada` (#20) → `recebimento.conferido` (#21) | aceite **15 min** (RN-35); conferência **4 h úteis**; OCF ao fornecedor em **4 h úteis** | recebimentos aguardando conferência fora do prazo; divergências | [A CONSTRUIR] para o evento; aviso de divergência por e-mail [PARCIAL] | TKC:342-343; APE:425-428 |
| P29 | Triagem e controle de qualidade | Estoki | `recebimento.conferido` → `triagem.ok` (#22) | **8 h úteis** (DD-159) | lotes na triagem, reprovados, aprovados | [PARCIAL] (estado só interno); `triagem.ok` [A CONSTRUIR] | TKC:344; APE:434-438 |
| P29→P23 | Saldo do fabricado liberado | Finance | `triagem.ok` → `pagamento.efetuado` | vencimento da parcela; retido se houver ocorrência aberta (RN-34) | saldos retidos por ocorrência | [A CONSTRUIR] | TKC:345 |
| P30 | Armazenagem | Estoki | **sem marcação nesta parte** (só aparece na faixa "P28–P30") | não encontrado | — | não encontrado | APE:563 |
| P31 | Aceitar a O.S. e agendar a gravação | Fast | `os.fechada` + `triagem.ok` → job com máquina e horário | aceitar ou devolver O.S. **4 h úteis**; agendar **1 dia útil** | O.S. aguardando aceite; ordens "no jeito" sem agenda; carga × capacidade | agenda e trava [CONSTRUÍDO]; evento [A CONSTRUIR] | TKC:339, 346; APE:403-405 |
| P32 | Gravação | Fast | `gravacao.iniciada` → `gravacao.concluida` (#24) | não encontrado (prazo de primeira peça e O.S. no Fast pendentes no APE:628) | em produção, pausado, atrasado, retrabalho; perdas | [A CONSTRUIR] / [PARCIAL] (só interno) | APE:406-409 |
| P32b | Gravação externa (gravadora pela técnica) | Supply (cotação) | **sem marcação própria** (só "P21, P32b" na cotação) | não encontrado | — | [A CONSTRUIR] | APE:387 |
| P33 | Manuseio e embalagem | Fast (quadro Manuseio, time próprio) | `gravacao.concluida` → `manuseio.concluido` (#25) | **8 h úteis** (DD-159) | fila de manuseio; checklist de embalagem pendente | [PARCIAL] (só interno) | TKC:347; APE:415-417 |
| P34 | Conferir pedido completo | Estoki (Expedição – Saída) | `manuseio.concluido` → `pedido.completo` | expedição **24 h** (DD-159) | pedidos em contagem; "não lacre a caixa" | [PARCIAL] | TKC:348; APE:444-446 |
| P35 | Programar a expedição (frete, coleta, romaneio) | Loggi | `manuseio.concluido` → `frete.selecionado` / `romaneio.pronto` (#28) | **24 h** (DD-159) | expedições a programar | [PARCIAL] / [A CONSTRUIR] | TKC:348; APE:457-459 |
| P36 | Faturar e emitir NF | Finance (Faturamento) | `pedido.completo` → `nf.autorizada` (#26) | **mesmo dia útil** (DD-159); alerta às **20 h** se a NF ainda pode ser cancelada (FI-38) | pedidos aguardando NF (portão); tempo até a NF | [A CONSTRUIR] (emissão desligada no V2) | TKC:349; APE:447, 500-503 |
| P37 | Despacho | Estoki + Loggi | `nf.autorizada` → `pedido.despachado` (#29) | data-limite de despacho (regra 14) | prontos aguardando coleta; despachados no dia | [A CONSTRUIR] / [PARCIAL] | TKC:350; APE:340, 448-449 |
| P38 | Em transporte | Loggi | Coletado → Entregue, com faixas normal / risco / atrasado | rastreio a cada **2 h** | entregas em risco e atrasadas | [PARCIAL] | APE:462 |
| P39 | Entregue | Loggi / Lalamove | comprovante → `pedido.entregue` (#30) | — | entregas feitas | [PARCIAL] ("entregue" só dentro de Loggi, Lalamove e Estoki) | TKC:351; APE:463 |
| P40 | Cobrança, baixa e conciliação | Finance (Contas a Receber) | `aviso.financeiro.boleto` → `titulo.pago` (#31) | aviso **1 dia antes, no dia e a cada dia de atraso** (DD-42); colunas "vencido 1 / 3 / 7 dias" | a receber por coluna de vencimento; inadimplentes | régua agendada, sem Zapp e sem tarefa [PARCIAL] | TKC:352; APE:492-494 |
| P41 | Pagar o frete | Loggi → Finance | CT-e × cotação: igual → `pagamento.solicitado` de frete; diferente → tarefa | não encontrado | fretes a pagar; divergência cotado × cobrado | [A CONSTRUIR] | APE:464; TKC:302 |
| P42 | Pós-venda e NPS | Champions | `pedido.entregue` → tarefa concluída | **1 dia útil** (DD-159); nota baixa → tarefa ao closer e ao coordenador | pós-vendas pendentes; notas baixas | [PARCIAL] | TKC:351; APE:341-342 |
| P43 | Ocorrência, troca, cancelamento | Supply / Estoki / Champions | `ocorrencia.aberta` / `pedido.cancelado` (#33) | não encontrado | ocorrências abertas por fornecedor; cancelamentos com motivo | [A CONSTRUIR]; exclusão de pedido cancelado no Supply [DEFEITO] | TKC:360; APE:343, 394-395, 438 |
| P44 | Comissão | Finance | `comissao.apurada` (#32) → pagamento | não encontrado | comissões a pagar | regra na fila, não feita | TKC:358; APE:484 |

**Passos SEM marcação (evento ou status) nesta parte:** P03 (só na faixa "P03–P13", APE:558), P30 (armazenagem),
P32b (gravação externa — só uma menção na cotação), P44 (só uma regra futura). P18 aparece apenas como faixa
"P18–P21". A lista completa dos 45 passos está em outra parte do manual, não nestes quatro arquivos.

**Estado geral da marcação:** quase nenhum evento existe hoje. Da malha: 47 eventos, **28 [A CONSTRUIR]**, 15
[PARCIAL], 2 [DEFEITO], 1 [CONSTRUÍDO], 1 [CONSTRUÍDO, SEM TESTE] (APE:4). Das 31 regras gatilho → tarefa:
0 [CONSTRUÍDO], 1 [CONSTRUÍDO, SEM TESTE], 13 [PARCIAL], 17 [A CONSTRUIR] (TKC:354). Dos robôs por coluna: 122
linhas em 21 quadros de 12 sistemas — 12 [CONSTRUÍDO], 47 [PARCIAL], 57 [A CONSTRUIR], 4 [DEFEITO] (APE:548).

**Como os 12 cartões da jornada do painel (P01:99-112) casam com o manual** (inferência minha sobre a
correspondência; os fatos são do manual):

| Cartão do painel | Passos do manual | Observação |
|---|---|---|
| 1 Orçamento aberto | P04–P10 | o manual separa fila do orçamento (por prioridade), layout (8 h) e revisão |
| 2 Aguardando o cliente | P11–P13 | cadência 4/24/48 h, 5º e 7º dia |
| 3 Análise de crédito | P16 | **no manual o crédito vem ANTES da formalização** — ver S5 item 1 |
| 4 Aguardando compra | P20–P21 | para fabricado personalizado, a O.S. fecha antes da compra (TKC:336) |
| 5 Aguardando fornecedor | P22–P27 | inclui pagamento (P23), primeira peça e coleta |
| 6 Recebimento e triagem | P28–P29 | aceite 15 min, conferência 4 h, triagem 8 h |
| 7 Gravação | P31–P32 | aceitar O.S. 4 h, agendar 1 dia |
| 8 Manuseio e embalagem | P33 | time próprio, 8 h |
| 9 Expedição | P34–P37 | **dono é o Estoki**, com portão "Aguardando NF" — ver S5 item 2 |
| 10 Em transporte | P38 | rastreio a cada 2 h |
| 11 Entregue, sem nota | P39–P40 | no manual a NF sai antes do despacho; depois da entrega vai "NF de venda e boleto" |
| 12 Faturado, a receber | P40 | colunas por vencimento, vencido 1/3/7 dias |

#### S0.2 Departamentos e funções reais

Times e sistema onde cada um trabalha (decisão do dono, 06/12/2026 — TKC:12-23):

| Time | Sistema do dia a dia | Quadros de tarefa (TKC:300-312) |
|---|---|---|
| Comercial (SDR, closer, coordenação) | Promo Champions V2.1 | Comercial (Leads, Funil de vendas, Pedido — APE:309-343) |
| Financeiro | Promo Finance V2 | **três quadros:** Contas a Pagar, Contas a Receber (inclui crédito e cobrança), Faturamento |
| Compras | Promo Supply V2 | Compras |
| Artes | Promo Design V2 | Criação · Fechamento de O.S. |
| Gravação | Fast Gravações V2 | Gravação |
| Manuseio e embalagem (**time próprio, separado da gravação**) | Fast Gravações V2 | Manuseio |
| Expedição, estoque e triagem | Estoki V2 | Expedição Entrada · Triagem · Expedição Saída |
| Logística | Loggi Flow V2 (Lalamove V2 por dentro) | Logística |
| RH e Departamento Pessoal | Departamento Pessoal V3 | DP / RH |
| Todos | Zapp Web V2 | "Minhas tarefas" de todos os sistemas |

Funções citadas e a **entrega** de cada uma (o que sobra para a pessoa depois dos robôs — candidata a medida de
produtividade). Quantidade de pessoas por função: **não encontrado nesta parte**.

| Função / cargo | Entrega (o que a pessoa produz) | Evidência |
|---|---|---|
| Diretor | Delega tarefas avulsas (107 desde 01/10 no Bitrix), recebe escaladas, dá a 2ª aprovação de robô sensível | APE:575, 15 |
| Diretora Financeira (Danila) | Aprova pagamento acima de R$ 5.000; troca de chave PIX; estorno | APE:578; TKC:322 |
| Analista Financeiro (Clarkson) | Um movimento por parcela até R$ 5.000; cobrança só do inadimplente. No legado: ~9 toques por parcela e 731 ligações de cobrança desde 01/11 | APE:577 |
| Analista de crédito (Larissa) | Decisões de crédito em até 2 h úteis | APE:579; TKC:330 |
| Financeiro – Faturamento | NF emitida no mesmo dia útil; envio de NF de venda e boleto | TKC:304, 349 |
| Coordenador comercial | Distribui leads (fila única, RN-06), aprova desconto acima da alçada, decide cancelamento | TKC:324, 328; APE:248 |
| Closer | Primeiro contato, follow-up, formalização, completar cadastro, aprovar primeira peça, pós-venda | TKC:325-333, 340, 351; APE:583 |
| SDR | citado só como parte do time Comercial | TKC:14 |
| Coord. de Criação (Heloisa) | Distribui a fila de layout, aprova layout, aprova primeira peça | TKC:326, 340; APE:581 |
| Designer | Layout/mockup por produto em 8 h úteis | TKC:326 |
| Coord. de Arte-Final | Fecha a O.S. do item no mesmo dia útil | TKC:336 |
| Analista de Compras | Cotação em 8 h úteis; compra; comprovante ao fornecedor; OCF | TKC:337-338, 323, 343 |
| Coord. de Compras | Escolhe o fornecedor do fabricado; homologa fornecedor (ou o diretor comercial) | APE:580, 516 |
| Coord. de Gravação | Aceita ou devolve O.S. (4 h), confirma agenda (1 dia), aprova primeira peça. No legado pedia informação a vendas (28 tarefas), arte-final (9) e compras (8) | TKC:339, 346; APE:582 |
| Gravação (operação) | Gravar, registrar perdas, primeira peça | APE:564 |
| Manuseio e Embalagem | Manusear, embalar, montar kit, com checklist de embalagem (8 h) | TKC:347 |
| Expedição – Entrada | Aceitar remessa (15 min), bipar e conferir volumes (4 h) | TKC:342 |
| Estoque e Triagem | Triar e fazer o CQ do lote (8 h) | TKC:344 |
| Expedição – Saída | Conferir pedido completo, contar e lacrar, despachar depois da NF | TKC:348, 350; APE:585 |
| Logística | Data-limite de despacho, planejar coleta, programar expedição, exceções de frete e atraso | TKC:335, 341, 348; APE:584 |
| Coord. TI/Processos | No legado validava chave PIX e recebia alertas de recebimento e expedição; com os robôs "nada de rotina" | APE:576 |
| DP / TI | Criar e revogar acessos em ~15 sistemas (confirmar) | APE:586 |

Divisão de quem decide nos robôs: **AUTO 80 (66 %) · GENTE 34 (28 %) · FÍSICO 8 (7 %)** (APE:548). Num
pedido-padrão de 2 itens, os toques manuais caem de ~158 para ~37; dos 37, ~19 são decisões e ~15 atos físicos —
**estimativa, não medição** (APE:567).

#### S0.3 Gestão

| Papel | Pode ver / fazer | Não pode | Evidência |
|---|---|---|---|
| Colaborador | Vê as tarefas em que é responsável | — | TKC:271 |
| Coordenador do time | Vê as tarefas do seu time; edita as regras e os robôs do seu quadro pela tela; reatribui responsável; muda prazo de tarefa criada por regra (com motivo); desfaz execução de robô até 24 h | Não muda as travas, a lista de funções nem os eventos | TKC:192, 264-265, 271; APE:95-96, 145 |
| Diretoria | Vê todas as tarefas | — | TKC:271 |
| Diretora Financeira / diretor | 2ª aprovação para ligar robô "sensível" (dinheiro; o resto com o diretor) — **proposta** | — | APE:15, 627 |
| TI | Edita regras e robôs junto com o coordenador | — | TKC:192; APE:95 |
| Quem não é do Financeiro | Na cópia da tarefa vê só título, prazo, estado, ids e link | Valor e dados de fornecedor de tarefa do Financeiro | TKC:274; APE:263 |
| Compras | — | Não aprova pagamento nem vê a visão do Financeiro (DD-43) | TKC:258; APE:219 |

**O que o código faz hoje (MPT), diferente do desenho:**
- Só três níveis de permissão: responsável ou criador; **chefe imediato** do responsável; fila sem dono do meu
  departamento (MPT:92). "Visão de departamento inteiro/todos depende do futuro `acesso_pode` do promo-acessos"
  (MPT:92). Não há chefe de 2º nível nem diretoria (MPT:94).
- Configuração de quadros, colunas e regras é **só pela TI** (service_role); não há tela (MPT:93; PBS:636).
- Só quem criou ou o chefe do responsável muda o prazo; em tarefa de regra, só o chefe (MPT:97).

**Quem recebe o aviso por faixa de atraso** (desenho): prestes a vencer (2 dias antes) → responsável; hoje e
vencido → também o coordenador; atrasado (+2 dias) e risco iminente (+3) → **também a direção**; +10, +15 e +30
dias → coordenador e direção; estourar um dos quatro prazos da RN-16 → gestor da área (TKC:286).

#### S0.4 Tarefas, kanbans e robôs

**Decisão-base (DD-88, 06/12/2026):** cada sistema tem um mini módulo de tarefas; o gatilho cria a tarefa para o
próximo colaborador; componente único `promo-tarefas` copiado em cada sistema; "Minhas tarefas" de todos no Zapp
(TKC:8-10, 27-32). A tarefa vive no sistema dono; o Zapp guarda cópia; em conflito o dono vence (TKC:29).

**Quadros e colunas** (desenho do APE §3; total: 122 linhas de robô em 21 quadros de 12 sistemas — APE:548):

| Sistema | Quadro | Colunas | Evidência |
|---|---|---|---|
| Champions | Leads | Novo (fila do gestor) · Atribuído · Em contato · Convertido · Descartado | APE:313-317 |
| Champions | Funil de vendas | Oportunidade · Orçamento em montagem · Proposta enviada · Negociação · Aprovado pelo cliente · Perdido | APE:323-328 |
| Champions | Pedido | Validar dados · Crédito · Reprovado financeiro · Aguardando formalização · Formalizado · Em produção · Expedido · Entregue · Pós-venda · Cancelamento solicitado | APE:334-343 |
| Gifts | Orçamentos | Solicitações · Fazendo · Solicitação de layout · Revisão de layout · Correção de layout · Revisão PDF · Enviar | APE:349-355 |
| Design | Criação | Aguardando fila · Fila / prioridades · Em criação · Aprovação coordenador · Enviado ao vendedor · Aprovado pelo cliente | APE:363-368 |
| Design | Fechamento de O.S. | Solicitações · Programado / Urgente / Diário · Realizando · Aprovação compras · Finalizado | APE:374-378 |
| Supply | Compras | Solicitações · Cotação · Fornecedor selecionado · Ordem emitida · Pago pelo Finance · Em produção no fornecedor · Primeira peça · Liberado para coleta · Pendências / OCF · Cancelamento solicitado | APE:386-395 |
| Fast | Gravação | Na Fila · No Jeito · Agendado · Em Produção · Finalizado; exceções Pausado, Atrasado, Retrabalho (com limite por coluna) | APE:399-409; TKC:56 |
| Fast | Manuseio | Fila · Em manuseio · Finalizado | APE:415-417 |
| Estoki | Expedição – Entrada | Em trânsito · Remessa recebida · Divergência · Conferido | APE:425-428 |
| Estoki | Triagem | Programada / Urgente / Diária · Em triagem · Relatório final · Aprovadas · Reprovadas | APE:434-438 |
| Estoki | Expedição – Saída | Liberado para expedição · Contagem · Pedido completo · Aguardando NF · Box / pronto para coleta · Coletado | APE:444-449 |
| Loggi | Logística | Solicitações · Cotação · Transporte selecionado · Coleta agendada · Coletado · Em trânsito (normal / risco / atrasado) · Entregue · Frete a pagar | APE:457-464 |
| Lalamove | Corridas | Solicitações · Agrupar pedidos · Cotação e pedido · Encontrando motorista · A caminho · Coletado · Entregue | APE:466 |
| Finance | Contas a Pagar | Futuras / aguardando gatilho · Solicitação (urgente / diária) · Validar chave · Aguardando aprovação · Pagar · Pago · Não realizado · Arquivado (+ "Bloqueado: motivo") | APE:474-481; PBS:452-456 |
| Finance | Contas a Receber | Análise de crédito · Emitir cobrança · Aguardando → vence na semana → vence hoje → vencido 1/3/7 dias · Inadimplente · Pago | APE:490-494 |
| Finance | Faturamento | Solicitações de NF · Validação · Emissão · NF emitida · Enviar ao cliente | APE:500-504 |
| Singu | Cadastro e homologação | Entrada · Consulta CNPJ · Verificar duplicidade · Homologação (fornecedor) · Cadastrado / Já existia / Pendência | APE:513-518 |
| Singu | Carteira | Prospect · Em rodízio · Na carteira, protegida · Proteção vencendo · Ex-cliente | APE:520 |
| DP V3 | Admissão · Desligamento · Ausências/férias · Vales | etapas com checklist; aprovação chefe → RH → diretor | APE:526-531 |

Sistemas **sem** quadro de tarefas hoje: Design (só o painel), Lalamove, Hello, Visão, Fator X; Sentinela tem um
quadro genérico "sem dado"; Task Gifts não tem quadro (TKC:67-70).

**Status e regras do cartão** (iguais em todos): `backlog`, `todo`, `doing`, `waiting`, `done`, `cancelled`
(TKC:150; MPT:41). "Aguardando" exige motivo (TKC:151; MPT:41). Limite de cartões: "Fazendo" no máximo 3 (duro);
"A fazer" 15 e "Aguardando" 5 (suaves) (MPT:180). Prioridade: `low`, `medium`, `high`, `urgent` + etiquetas
Urgente, Alta prioridade, Atrasado, Evento (TKC:152).

**Robôs (gatilho → condições → ações)**, desenho do motor (APE:13-14): gatilhos G1 entrar na coluna, G2 sair,
G3 criar cartão, G4 mudar campo, G5 vencer prazo, G6 receber evento, G7 agenda, G8 botão (APE:40-47). Ações A1–A13:
mudar campo, mover, criar tarefa, emitir evento, mensagem pelo Zapp, função de negócio, esperar, se/senão,
atribuir, pedir aprovação, bloquear, avisar/escalar, gerar documento (APE:55-67).
**No código o motor de robôs por coluna não existe** (PBS:18, 628; MPT:235). O que existe é só "evento →
criar tarefa" e "evento → concluir tarefa" (MPT:66-71).

**As 31 regras gatilho → tarefa** estão na tabela da jornada (S0.1): origem → evento → tarefa → responsável → prazo
(TKC:320-352). Regras 32 a 41 na fila: comissão, proteção de carteira, ocorrência, criar/revogar acessos, validar
chave PIX, contas da semana (segunda, 07 h), repor peças, revisão de layout, recorrentes por cargo e **tarefa
avulsa humana (a delegação do diretor)** (TKC:356-367).

**Prazos por prioridade:**
- Orçamento sair da fila: ALTA 4 h, MÉDIA 24 h, BAIXA 48 h; sem prioridade = MÉDIA (APE:324; PBS:165).
- Follow-up do orçamento: 4 h / 24 h / 48 h conforme a prioridade (TKC:329).
- Nos quadros, "Urgente" vira prioridade `urgent`, não coluna (PBS:204, 299).

**SLA e o que é "atrasada":**
- Prazo sempre em **horas úteis**: segunda a sexta, 08:00–18:00, fuso de São Paulo, pulando feriado (MPT:85;
  TKC:153). Se a lista de feriados estiver vazia, conta **horas corridas** (MPT:85).
- Régua de prazos (Parte 5.11 do manual): prestes a vencer (2 dias antes), hoje, vencido, atrasado (+2 dias),
  risco iminente (+3), +10, +15 e +30 dias (TKC:102, 286). No código a régua tem 14 níveis e calcula quem alertar,
  **mas nada envia o alerta** (MPT:204, 213, 238).
- Evento `tarefa.atrasada`: tarefa aberta com prazo vencido, publicado **uma vez por dia útil**, às 08:15 de
  Brasília (MPT:106-107).
- `atraso_horas_uteis`: vai nos eventos de conclusão e cancelamento, medido contra o prazo anterior (MPT:102).
- Estourar um dos quatro prazos da RN-16 → item "Atrasado" na linha do tempo do pedido (TKC:286).
- Outras definições locais: Supply — vencida = vermelho; até 48 h = amarelo; sem data, conta a idade do cartão
  (TKC:59). Estoki — status de tarefa inclui "bloqueada" e "atrasada" (TKC:64). Fast — coluna de exceção "Atrasado"
  ao vencer o fim previsto (APE:409).

**Campos e eventos do motor que um painel pode ler:**

| O quê | Conteúdo | Estado no código | Evidência |
|---|---|---|---|
| Tabela `tarefas` | sistema, tipo, título, responsável (colaborador do DP), time, criado_por (nulo = regra), quadro, coluna, status, motivo de espera, prioridade, etiquetas, prazo, SLA em horas úteis, início/fim previsto, recurso, origem do evento, pedido/item/O.S./compra, regra, versão, datas (criada, iniciada, concluída, status mudou) | modelo pronto; **nenhum sistema usa ainda** (a fonte da tabela `tarefas` "NÃO existe ainda") | MPT:37-51, 170 |
| `tarefa_eventos` | histórico por sequência: criada, concluída, cancelada, atualizada, com autor | local, por sistema | MPT:34, 79 |
| `tarefa.concluida` v2 / `tarefa.cancelada` v2 | ids da tarefa e do colaborador; sistema dono, versão, título, tipo, **origem (regra / própria / atribuída)**, prazo, concluída em, **atraso em horas úteis** | publicados; destinos: Task Gifts e Zapp | MPT:101-102, 146-148, 152 |
| `tarefa.reaberta` v1 | idem | publicado | MPT:150 |
| `tarefa.atrasada` v1 | uma por tarefa vencida por dia útil | publicado; destinos: Task Gifts e Zapp | MPT:143 |
| `tarefa.criada` v1 / `tarefa.atualizada` v1 | contrato existe | **nenhum produtor publica** | MPT:103, 144, 149 |
| `tarefa.delegada` | — | sem contrato e sem gravação | MPT:212 |
| API `listar` | abertas + fechadas dos últimos 30 dias, **só por responsável** (não lista fila do time nem quadro), limite 500 | pronta | MPT:112 |
| Números na tela do módulo | Atrasadas, Para hoje, Fazendo x/3, Concluídas em 7 dias, Tempo médio (lead e ciclo) — **pessoais** | prontos; "sem relatório de time" | MPT:194, 233 |

**Indicadores de tarefa que o material já nomeia:** tarefas concluídas no prazo, atrasadas, concluídas antes do
prazo (pontuação do Task Gifts: no prazo soma, atrasada perde pontos por dia, antecipada dá bônus — TKC:291);
"painel de exceções por quadro: robôs mortos, cartões bloqueados por trava, esperas vencidas" (APE:133);
envelhecimento do cartão em dias na coluna (MPT:185).

#### S0.5 Postos e locais

| Tema | O que a parte traz | Evidência |
|---|---|---|
| Parque de máquinas | **50 estações** do Booking do Bitrix em 15 tipos, a cadastrar em `machines` no Fast [A CONSTRUIR]. Outra fonte do manual diz ~45 postos — "conferir no chão de fábrica" | TKC:85, 279; PBS:617 |
| Estúdios (nomes dos funis por máquina) | ST01–09, SVP01–05, SVR01–05, FB01–04, LC01–02, LUV01, TP01–04, HS01, PRT-01–11, SD01, CM01–03, SC01–02, AP01–03, FN01–04; Manuseio Manu 01–10 | PBS:285, 287 |
| Agenda por máquina | Fast agenda por máquina, dia e horário, e o banco recusa dois jobs na mesma máquina no mesmo horário [CONSTRUÍDO]; horário é texto sem fuso; falta o horário útil de cada máquina | TKC:76, 85 |
| Expediente | Bitrix: 8h–18h, segunda a sexta. Motor: 08:00–18:00 fixo, sem expediente por time, turno ou pessoa, sem feriado estadual/municipal por filial | TKC:83; MPT:87, 247 |
| Turnos | DP V3 tem telas de turnos (`CalendarioMensal`/`Semanal`); conteúdo não descrito | TKC:81 |
| Unidade | "operação SP" (onda 4); **sem filial** — "descartado até haver filial" | TKC:381; PBS:538 |
| Box | "Endereço de box" na Expedição – Saída (Box 1510); dono em aberto entre Estoki e Loggi | APE:448; PBS:610 |
| Canais | Telefonia: 5 linhas (Hello V3); WhatsApp Linha 44 (Zapp V2) | PBS:532 |
| Limpeza | funis de segunda a sábado; fora do escopo | PBS:539 |
| Endereços, matriz, gravadoras externas, operador logístico, quem trabalha onde | **não encontrado nesta parte** | — |

#### S0.6 Gestão de acessos

| Regra | O que impõe a um sistema novo | Evidência |
|---|---|---|
| A pessoa é sempre o **colaborador do DP V3**, "nunca o usuário de login local"; a ligação login → colaborador é a tabela `acesso_usuario` | Todo usuário do Promo 360 deve apontar para um colaborador do DP; conta inativa ou vencida = sem acesso | TKC:146; MPT:25, 91 |
| Time e cargo vêm do DP V3; o perfil do Zapp vem do cargo (RN-30) | Níveis "departamento" e "colaborador" do painel usam a taxonomia de departamentos do DP | TKC:147, 271 |
| Visão por papel depende do futuro `promo-acessos` (`acesso_pode`) | Não existe hoje um lugar único que diga "coordenador vê o time, diretoria vê tudo" | MPT:92 |
| `colaborador.criado` → criar acessos em todos os sistemas; `colaborador.desligado` → revogar, transferir carteira e redistribuir tarefas | O Promo 360 entra na lista de sistemas que recebem criação e revogação de acesso; hoje o disparo existe sem assinante [PARCIAL] / [A CONSTRUIR] | APE:528-529; MPT:160-161 |
| Chamada entre sistemas assinada (HMAC), segredo guardado no serviço, nunca no código | Vale para o canal de entrada dos indicadores | TKC:272; MPT:124, 128 |
| Tabela nova nasce com GRANT + RLS + policies; sem DELETE | Idem para o banco do Promo 360 | TKC:138; MPT:93 |
| "Nenhum robô exporta, baixa ou manda lista" (K4); nunca dado pessoal ou financeiro em URL (K8) | Avisos e links do painel não carregam nome, telefone, valor ou chave na URL; resumo sem anexo | APE:262, 266 |
| Google Workspace | Só a integração do Zapp com o Google Agenda e a "pasta no Drive" da admissão; **regra de login por Google não encontrada nesta parte** | TKC:78, 278; PBS:507 |



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


#### S0.1 Jornada do pedido

O plano não descreve a jornada passo a passo; ele cita os passos (P01…P45, P32b) na linha "Rotina/departamento"
de cada etapa. Abaixo, só os passos citados na faixa lida. "Entrada/saída" é o evento ou a coluna do quadro que o
plano usa para abrir e fechar a tarefa. Todos os estados são do plano (a construir / parcial).

| Passo | Nome (como o plano cita) | Sistema dono | Marca de ENTRADA | Marca de SAÍDA | Prazo escrito | O que um painel mede ali | Estado | Evidência |
|---|---|---|---|---|---|---|---|---|
| P01 | Captação de empresa ICP e cadastro manual em 7 passos | Singu V2 (com Lux V2) | `empresa.icp_captada` (evento #2 do Lux, a construir) ou cadastro manual; cartão em "A cadastrar" | cartão em "Cadastrado"; Singu emite `empresa.criada` / `cliente.atualizado` | não definido pelo dono; só existe o indicador diário "cadastros / empresas analisadas" | empresas na fila de cadastro, dias paradas, duplicidades pendentes | [A CONSTRUIR] | PLANO:603-617 |
| P02 | Rodízio de carteira e proteção | Singu V2 | `singu.carteira.transferida` (rodada semanal) | `interacao.registrada` da empresa | 7 dias para o primeiro contato; teto 100 empresas/semana; 20 protegidas por 6 meses; 6 meses para ativar (DD-41/RN-03) | carteira por vendedor, empresas sem primeiro contato, proteção vencendo em 90/60/30/15 dias | [PARCIAL] | PLANO:667-681 |
| P03 | Prospecção ativa (SDR) | Champions V2.1 | carteira transferida ao SDR ou lista do coordenador | `lead.atribuido` ao closer (lead aquecido) | **não definido na doc** (intervalo da cadência também não) | prospecções abertas, checklist "Preparar abordagem" feito, leads entregues ao closer | [A CONSTRUIR] | PLANO:747-762 |
| P04 | Distribuição de lead da fila única | Champions V2.1 (evento do Singu) | `lead.criado` (a construir) → cartão em "Leads a distribuir" | `lead.atribuido` | 1 h útil (proposta) | leads sem dono, tempo até distribuir | [A CONSTRUIR] | PLANO:715-728, PLANO:252 |
| P05 | Atendimento, 1º contato e conversa | Champions V2.1 | `lead.atribuido` (a construir) | conclusão manual com resultado; interação vai ao Singu (DD-45) | 1 h útil (RN-16); lead parado: alerta no 10º dia, volta à fila no 15º (RN-20) | 1º contato no prazo, leads parados 10/15 dias, conversas paradas > 3 dias | [PARCIAL] | PLANO:730-745 |
| P06 | Abrir oportunidade | Champions V2.1 | cartão "Convertido" no quadro Leads | `orcamento.criado` (já no registro) | não definido | oportunidades abertas sem orçamento | [PARCIAL] | PLANO:764-779 |
| P09 | Revisão do layout pelo closer | Champions V2.1 / Gifts V4 | `layout.entregue` (a construir) | `orcamento.enviado` (a construir) | 2 h / 4 h úteis, pendente DD-84 | horas entre layout entregue e proposta enviada | [PARCIAL] | PLANO:781-796, PLANO:1043 |
| P11 | Envio da proposta | Gifts V4 → Champions | cartão em "Enviar ao cliente" | `orcamento.enviado` aceito pelo Champions | conferir PDF: sem prazo definido nas fontes | orçamentos prontos não enviados | [PARCIAL] | PLANO:1051-1066 |
| P12 | Negociação e follow-up | Champions V2.1 | `orcamento.enviado` | `orcamento.aprovado`, `orcamento.perdido` ou 7º dia | toques em 4 h, 24 h e 48 h úteis; aviso no 5º dia; validade 7 dias (RN-05) | orçamentos abertos por idade, toques feitos, vencidos sem resposta | [PARCIAL] | PLANO:508, PLANO:789-790 |
| P13 | Decisão do cliente / pipeline parado | Champions V2.1 | cartão em "Follow-up de orçamento" | "Aprovado pelo cliente" ou "Perdido" (motivo obrigatório) | cartão parado 3 dias úteis gera tarefa; tarefa de 1 dia útil (proposta) | negociações paradas, motivo de perda | [PARCIAL] | PLANO:770-773 |
| P14 | Converter orçamento em pedido | Champions V2.1 | cartão "Aprovado pelo cliente" | `pedido.criado` | não definido | orçamentos aprovados ainda sem pedido | [A CONSTRUIR] | PLANO:815-829 |
| P15 | Validar dados cadastrais e de faturamento | Champions V2.1 (correção no Singu) | `pedido.criado` com cadastro incompleto | cartão passa a "Formalizar pedido" (trava de coluna) | 4 h úteis (proposta) | pedidos travados por cadastro incompleto | [A CONSTRUIR] | PLANO:823 |
| P16 | Análise de crédito da 1ª venda | Finance V2 decide; Champions espelha | `credito.solicitado` (a construir; "a doc diz que já existe no Finance, conferir") | `credito.decidido` (a construir) | 2 h úteis (RN-16); reprovado: 4 h úteis (proposta) para negociar antecipado | pedidos aguardando crédito, horas paradas, reprovados | [PARCIAL] | PLANO:283-286, PLANO:831-845 |
| P17 | Formalizar o pedido por e-mail | Champions V2.1 | `credito.decidido` = aprovado | `pedido.formalizado` (**não existe no registro**; `pedido.criado` já se descreve como "formalizado") | mesmo dia útil (proposta); só vale "APROVADO" de e-mail corporativo de contato ativo (RN-24); WhatsApp não formaliza (trava K7) | pedidos aguardando formalização; data de formalização = marco de meta e comissão | [A CONSTRUIR] | PLANO:847-861 |
| P18 | Desagrupar em itens e pedido de mudança | Champions V2.1 | `pedido.formalizado` | conclusão manual; mudança aprovada emite `pedido.alterado` (já no registro) | não definido | pedidos formalizados não desagrupados; mudanças pendentes | [A CONSTRUIR] | PLANO:863-879 |
| P24 | Acompanhamento da produção e primeira peça | Supply V2 (aprovação no Champions e Design) | `pagamento.efetuado` → coluna "Em produção no fornecedor" | `compra.primeira_peca_pronta` (a construir) → `primeira_peca.aprovada`; depois `compra.coleta_autorizada` | cor pelo prazo do fornecedor; aprovar 1ª peça em 4 h úteis (proposta) ou 8 h úteis (DD-100, recomendação) | compras em risco/atrasadas, 1ª peça aguardando aprovação | [PARCIAL] | PLANO:1353-1368, PLANO:1511 |
| P32b | Gravação terceirizada | Supply V2 (quadro Compras) | `os.fechada` com destino gravadora externa (regra nova proposta) | `compra.emitida` e depois coleta liberada | cotar em 8 h úteis (RN-16); +2%/+3% (DD-44) | itens em gravadora externa, prazo da gravadora, exceções de entrega direta | [A CONSTRUIR] — "hoje não há regra de tarefa nem nada no Supply sobre gravadora" | PLANO:1370-1385 |
| P34 | Pedido incompleto no manuseio | Fast V2 | quantidade insuficiente depois da repescagem | manual | na hora | pedidos incompletos por perda | [PARCIAL] | PLANO:1546 |
| P42 | Pós-venda e NPS | Champions V2.1 | `pedido.entregue` (já no registro) | manual com resultado obrigatório ("negócio fechado" ou "cliente declinou") | 1 dia útil (proposta) | pós-vendas feitos no prazo, NPS baixo, recompra aberta | [PARCIAL] | PLANO:896-911 |
| P43 | Cancelamento de pedido **e também** "Ocorrências, trocas e devoluções" (o plano usa P43 para os dois) | Champions V2.1 decide; Fast, Estoki, Finance executam | `pedido.cancelado` (já no registro) / `ocorrencia.cliente.aberta` (evento novo, a registrar) | todas as tarefas-filhas concluídas → "Cancelado com custo apurado" / "Resolvida" | setores: 4 h úteis (proposta, NÃO VERIFICADO); Finance: 1 dia útil; decisão da reclamação: a definir pelo dono | cancelamentos em aberto por setor, custo de cada cancelamento, reclamações por motivo | [PARCIAL] / [A CONSTRUIR] | PLANO:798-813, PLANO:948-963 |
| P44 | Comissão | Champions V2.1 apura; Finance e DP V3 pagam | formalização (provisão) | `comissao.apurada` (#32) no dia 1 | provisão na formalização; firme após 15 dias; estorno se cair depois (RN-02) | comissão provisionada × consolidada × estornada | [A CONSTRUIR] | PLANO:913-929 |
| P45 | Recompra / "Proteger cliente" | Singu V2 / Champions V2.1 | aviso de proteção (evento #40, a construir) ou pós-venda com oportunidade | compra registrada (`registrar_pedido_erp`) ou `orcamento.criado` | avisos a 90, 60, 30 e 15 dias do fim da proteção | clientes com proteção vencendo, recompras abertas | [PARCIAL] | PLANO:674, PLANO:906 |

**Passos sem marcação nenhuma nesta faixa** (o plano diz que falta o evento ou não define a marca):
- P03 (prospecção): sem evento de entrada próprio e sem prazo (PLANO:754-757).
- P15: falta "um evento de pedido aberto (ou um campo 'cadastro completo')"; `pedido.criado` não traz IE, endereços nem modo fiscal (PLANO:819).
- P17: `pedido.formalizado` não existe no registro; "é preciso fixar um nome só" (PLANO:851).
- P32b: nenhuma regra de tarefa hoje (PLANO:1374).
- Montagem do orçamento (entre P06 e P09): o disparo "orçamento aberto em rascunho" não tem evento; nome a definir, ex.: `orcamento.solicitado` (PLANO:1006-1009).
- Espelho "Em produção" do pedido: `coleta.realizada` só vai ao Estoki, o Champions não é destino; e o motor ainda não move cartão por evento para coluna que não seja a de concluída (PLANO:885).
- Passos P07, P08, P10, P19–P23, P25–P32, P33, P35–P41: **não citados na faixa lida** (ficam nos blocos B4–B8, lidos por outro agente, ou não aparecem).

#### S0.2 Departamentos e funções reais

O plano **não traz quantidade de pessoas por função** (não encontrado). Traz papéis e a entrega de cada um.

| Departamento / time | Função (papel) | Titular? | Entrega (o que produz) — candidata a medida | Evidência |
|---|---|---|---|---|
| Comercial – Inteligência de Dados | Analista de Inteligência de Dados | "sem titular: fila do time" | empresas cadastradas com ficha mínima; duplicidades decididas; parecer "é ICP?" em 7 dias; lotes de 50 empresas por vendedor; lista de expositores de feira | PLANO:610, PLANO:693-694, PLANO:938 |
| Comercial – SDR | SDR (Assistente de Vendas) | "sem titular" | prospecções com checklist de 7 itens; passos de cadência; registros de interação do dia; leads aquecidos entregues | PLANO:754-758 |
| Comercial – Closer | Closer / vendedor | não informado | 1º contato em 1 h útil; orçamentos montados; revisão de layout; follow-ups; pedidos formalizados; pós-venda no dia útil seguinte | PLANO:737, PLANO:788-789, PLANO:854, PLANO:903 |
| Comercial – coordenação | Coordenador comercial / gestor comercial | **cargo vago (DD-33); até nomear, o diretor** | leads distribuídos em 1 h útil; descontos decididos em 2 h úteis; disputas de carteira em 24 h; cancelamentos; apuração de comissões no dia 1 | PLANO:719, PLANO:691, PLANO:922, PLANO:1032 |
| Comercial | Diretor comercial | não informado | aprova margem abaixo de 2x; aval de homologação provisória | PLANO:1027, PLANO:1597 |
| Arte – Criação | Designer (departamento Arte-Criação) | não informado | um mockup por item em 8 h úteis por rodada; nº de rodadas | PLANO:1105-1108 |
| Arte – Criação | Coordenador(a) de Criação | não informado | distribuição de layouts; "Revisão de Layout" em 2 h úteis; aprova 1ª peça | PLANO:1141, PLANO:888 |
| Arte – Fechamento de O.S. | Arte-finalista; Coordenador de Arte-Final | não informado | O.S. fechadas no mesmo dia útil com ficha técnica completa | PLANO:1174, PLANO:1191 |
| Compras | Analista de Compras / Comprador | não informado | cotações em 8 h úteis; OCs emitidas no dia; comprovante enviado; OCF comunicada em 4 h úteis | PLANO:1276, PLANO:1327, PLANO:1345, PLANO:1395 |
| Compras | Coordenador de Compras | não informado | escolha do fornecedor com critério (DD-128); aprovações por alçada; rotina diária e cronograma até 17h30 | PLANO:1306, PLANO:1293, PLANO:1412-1413 |
| Financeiro | Analista financeiro; analista de crédito; filas Contas a Pagar, Contas a Receber, Faturamento | não informado | pagamentos aprovados em 2 h úteis; crédito decidido em 2 h úteis; NF no mesmo dia | PLANO:270, PLANO:285, PLANO:436 |
| Financeiro | Diretora Financeira | existe (papel citado) | aprova pagamento acima de R$ 5.000; estornos | PLANO:434, PLANO:807 |
| Gravação (SP) | Coordenador de Gravação | não informado | aceite da O.S. em 4 h úteis; agenda por máquina; um dos que mais delegam tarefa avulsa | PLANO:1444, PLANO:1478, PLANO:1493 |
| Gravação (SP) | Técnico da máquina; técnico de telas; líderes técnicos; supervisor | não informado | START/STOP da O.S., quantidade gravada, perdas com categoria e foto | PLANO:1496, PLANO:1526, PLANO:1560-1562 |
| Gravação / Manutenção | Especialista de Manutenção | "hoje sem titular" | checklists de manutenção por máquina | PLANO:1576 |
| Manuseio e Embalagem (SP) | Embalador; Coordenador de Manuseio | não informado | kits manuseados com checklist; contagem e perdas | PLANO:1543-1546 |
| Logística | fila Logística | não informado | data-limite de despacho; coleta planejada | PLANO:269, PLANO:272 |
| Estoque | fila Expedição Saída; fila Trocas e devoluções (Estoki) | não informado | expedição bloqueada no cancelamento; devolução triada | PLANO:806, PLANO:956 |
| Administração | "Gestão Administrativa" | não informado | aprova expedição/faturamento parcial | PLANO:874 |
| Produtos / Catálogo | responsável pelo catálogo | "cargo a nomear" | exceções de carga, imagem, NCM tratadas | PLANO:1075 |
| TI / dados | Encarregado de dados (DPO) | "cargo ainda a nomear (DD-108)" | resposta a pedido de titular em 15 dias corridos | PLANO:630 |

Observação para o painel Pessoas: o **Manuseio é time próprio, separado da Gravação (DD-88 b)** (PLANO:1540); a
Arte tem dois times (Criação e Fechamento de O.S.) (PLANO:985); e Inteligência de Dados é time do Comercial
(PLANO:613). O painel Pessoas lista 9 setores e não tem nenhum desses três como setor próprio (P10:209).

#### S0.3 Gestão

| Papel | O que o plano diz | Evidência |
|---|---|---|
| Diretor | É quem mais delega tarefa avulsa (junto com a coordenação de Gravação): 107 avulsas no Bitrix desde 01/10. Cobre o coordenador comercial enquanto o cargo está vago. Recebe aviso de atraso a partir de +2 dias. | PLANO:161, PLANO:719, PLANO:481 |
| Diretora Financeira | Aprova pagamento acima de R$ 5.000 e estorno; 2ª aprovação de regra que mexe com dinheiro (proposta DEC-19). | PLANO:434, PLANO:224 |
| Sócio | Último degrau da alçada de compra (R$ 10 mil a 50 mil sem decisão em 12 h). | PLANO:1290, PLANO:1294 |
| Coordenador do time | Dono do quadro: configura colunas, limites e regras; recebe avisos de atraso (hoje e +1); vê o time e a fila sem dono. | PLANO:224, PLANO:480, PLANO:532 |
| Chefe imediato | Vem do DP V3 (`chefe_id`); recebe tarefas de quem sai; é o único além do criador que muda o prazo. | PLANO:174, PLANO:561, PLANO:532 |

Quem vê o quê no motor de tarefas:
- A tarefa é lida por: responsável, criador, chefe imediato e fila do departamento (regra de acesso do banco). Colaborador de outro departamento não vê (PLANO:86, PLANO:90).
- Observador vê e comenta, não edita (PLANO:161, PLANO:167).
- Escopos de tela: "Minhas", "Do meu time", "Fila sem dono", "Da minha equipe"; departamento inteiro e diretoria passam pelo `acesso_pode` do promo-acessos (PLANO:532).
- Trava K5: valor e dados de fornecedor em tarefa do Financeiro ficam escondidos de quem não é do Financeiro — **sem etapa própria no plano** (PLANO:45).
- "Exportar desligado para todos" conflita com a exportação CSV/Excel da etapa A-38: decisão do dono (PLANO:45, PLANO:588).

#### S0.4 Tarefas, kanbans e robôs

**Motor (bloco A).** Seis status fixos: backlog, todo, doing, waiting, done, cancelled; cada coluna de qualquer
quadro aponta para um deles, então prazo, robô e pontos valem igual em todos (PLANO:99, PLANO:110, PLANO:125).
Quadro padrão: Caixa de entrada → A fazer → Fazendo → Aguardando → Concluído → Perdido/Cancelado (PLANO:125).
Uma tabela `tarefas` **por sistema**, com cópia de todas em "Minhas tarefas" do Zapp (PLANO:82-86, PLANO:311-314).

**Quadros por sistema (faixa lida):**

| Sistema | Quadro | Colunas (status do motor) | Estado | Evidência |
|---|---|---|---|---|
| Singu V2 | Cadastro | A cadastrar (backlog) → Validar dados (doing) → Duplicidade/pendência (waiting) → Cadastrado (done) → Já existia (cancelled) | a construir | PLANO:609 |
| Singu V2 | Carteira | Prospect (backlog) → Em rodízio (todo) → Na carteira, protegida (doing) → Proteção vencendo (waiting) → Ex-cliente/volta ao rodízio (done) | parcial | PLANO:673 |
| Singu ou Supply/Loggi | Homologação | Validar → Em checagem → Risco de fraude → Homologado → Não homologado | decisão pendente | PLANO:643 |
| Champions V2.1 | Leads | Leads a distribuir → Primeiro contato → Em atendimento → Convertido → Perdido/sem qualidade | a construir | PLANO:721 |
| Champions V2.1 | Funil de vendas | Oportunidade → Orçamento em montagem (Gifts) → Follow-up de orçamento → Aprovado pelo cliente → Perdido | parcial | PLANO:770 |
| Champions V2.1 | Pedido | Completar cadastro → Aguardando crédito → Reprovado financeiro → Formalizar pedido → Em produção (espelho) → Pós-venda → Pendências → Concluído → Cancelado (9 colunas) | a construir | PLANO:821 |
| Gifts V4 | Orçamentos | Fila → Montando → Aguardando layout → Revisar layout → Correção de layout → Revisar PDF → Enviar ao cliente → Enviado → Perdido (9 colunas) | a construir | PLANO:993 |
| Gifts V4 | Catálogo (proposta) | A tratar → Em tratamento → Aguardando fornecedor ou aprovação → Resolvido → Descartado | a construir | PLANO:1074 |
| Design V2 | Criação | Aguardando distribuição → Fila do designer → Em criação → Correção → Aprovação da coordenação → Enviado ao vendedor/cliente → Aprovado pelo cliente → Reprovado (8 colunas) | a construir | PLANO:1092 |
| Design V2 | TIME / ARTES | Aguardando → Em andamento → Revisão pendente → Concluída | a construir | PLANO:1092 |
| Design V2 | Fechamento de O.S. | Solicitações → Programado → Diário → Realizando → Correção → Aprovação de Compras → Finalizado → Cancelada | a construir | PLANO:1173 |
| Supply V2 | Compras | Solicitações de compra → Alinhar com o comercial → Cotando → Escolher fornecedor → Emitir OC → Aguardando pagamento (Finance) → Em produção no fornecedor → Aprovar peça piloto → Liberado para coleta → Pendências → Cancelado (11 colunas) | parcial | PLANO:1244 |
| Supply V2 | Time Compras | Compra pendente → Materiais comprados → Gravação pendente → Aprovar fechamento → Concluída → Pendências → Cancelada | a construir | PLANO:1260 |
| Fast V2 | Gravação (raia por máquina) | Agendar → Agendado → Em gravação → Aprovar peça piloto → Finalizado (aguarda coleta) → Coletado → Pendências | parcial | PLANO:1446 |
| Fast V2 | Manuseio (raia por bancada) | Fila → Em manuseio → Aprovar peça piloto → Contagem → Liberado para coleta | parcial | PLANO:1542 |
| Todos | Aprovações (um por sistema) | Para decidir → Pedido de informação → Decidido → Cancelado | a construir | PLANO:421 |
| Zapp | Minhas tarefas (todas as origens) | padrão de 5 colunas | parcial | PLANO:576 |

**Robôs e automação que geram tarefa** (gatilho → tarefa → responsável → prazo): ver tabela completa em S2.
Tipos de gatilho do motor: entrar/sair de coluna (G1/G2), evento recebido (G6), tempo parado, data de um campo,
agenda fixa (G7) e botão no cartão (G8) (PLANO:323, PLANO:361, PLANO:377, PLANO:393). Robô que falha 5 vezes fica
"morto" e vira tarefa do coordenador (PLANO:323-325).

**Prazos por prioridade e régua:**
- Montar orçamento: ALTA 4 h úteis, MÉDIA ou sem prioridade 24 h, BAIXA 48 h — **pendente da DEC-06** (PLANO:1006).
- Régua de atraso de toda tarefa com prazo: aviso ao responsável 2 dias antes; no dia e no dia seguinte, responsável + coordenador; com +2 dias entra a direção; +3 vira "risco iminente"; depois +10, +15 e +30 (PLANO:477-481). Se o "+1 dia" pula fim de semana: NÃO VERIFICADO, decisão do dono (PLANO:477).
- Limite pessoal: 3 tarefas em "Fazendo" (PLANO:136).
- Expediente padrão de contagem: 08h–18h, segunda a sexta; passará a ser por time e turno, com feriado regional vindo do DP V3 (PLANO:213).

**Indicadores de tarefa que o motor permite** (nenhum pronto): tarefas por status, por coluna e por quadro; no
prazo × atrasadas e faixa da régua; motivo de perda/cancelamento por quadro ("relatório de perdas por quadro");
motivo de espera; delegações (quem → quem); decisões de aprovação com autor, data e motivo; tempo gasto
(cronômetro opcional); resumo por pessoa (paradas, em execução, concluídas, pendências); execuções de robô
mortas (PLANO:123, PLANO:149, PLANO:161, PLANO:419, PLANO:477, PLANO:532, PLANO:323).

#### S0.5 Postos e locais

| Tema | O que o plano diz | Evidência |
|---|---|---|
| Unidades | "Gravação (SP)", "Manuseio e Embalagem (SP)", "Manuseio SP"; "filiais" com feriado municipal próprio. Endereços: não encontrado. | PLANO:215, PLANO:1450, PLANO:1547, PLANO:1417 |
| Turnos | Gravação tem turno; exemplo de teste "turno 18h–02h". O expediente real por time/turno ainda não está cadastrado (vem do DP V3, PR DP #1045 aberta). | PLANO:213-217 |
| Expediente | Hoje fixo 08h–18h seg–sex no motor; calendário do Bitrix só com feriados 01/01, 04/07, 01/11, 25/12. | PLANO:213, PLANO:216 |
| Horários de rotina | SDR: agenda às 8h e 17h, ligações a partir das 08:20. Compras: rotina na abertura e cronograma das 16h às 17h30. Premiação: aprovação até 17:50, resultado 18:00. Contas da semana: segunda 07h. | PLANO:756, PLANO:1412-1413, PLANO:923, PLANO:381 |
| Máquinas (postos da Gravação) | Estúdios ST01–09, SVP01–05, SVR01–05, FB01–04, LC01–02, LUV01, TP01–04, HS01, PRT-01–11, SD01, CM01–03, SC01–02, AP01–03, FN01–04. **A doc se contradiz: 50 estações em 15 tipos × cerca de 45 postos**; conferir no chão de fábrica. | PLANO:1460 |
| Bancadas do Manuseio | Manu 01–10 (SPA que "nunca recebeu cartão"). | PLANO:1540, PLANO:1548 |
| Agenda | Blocos de 30 minutos por máquina, sem conflito; raia por máquina, sala ou veículo. | PLANO:1490, PLANO:545 |
| Gravadoras externas e operador logístico | Citados como destino (gravadora externa; coleta "interna SP/externa"); sem nomes nem endereços. | PLANO:1374, PLANO:1394 |

#### S0.6 Gestão de acessos

| Ponto | O que o plano diz | O que impõe ao Promo 360 | Evidência |
|---|---|---|---|
| Papéis | Regras apontam para PAPEL, nunca para pessoa; papéis vêm do promo-acessos, cargo e chefe do DP V3. | O recorte "por colaborador" do painel tem de usar o colaborador do DP e o papel do promo-acessos, não nome solto. | PLANO:174 |
| Dados ainda não ligados | `acesso_usuario.chefe_id` existe mas não é alimentado pelos eventos `colaborador.*` e `acesso.*`. | Hierarquia (quem é chefe de quem) ainda não está disponível nos sistemas. | PLANO:174 |
| Leitura | Acesso pelo banco: responsável, criador, chefe, fila do departamento; diretoria via `acesso_pode`. | O Promo 360 precisa de um papel de leitura próprio (o dono/master) reconhecido por cada sistema. | PLANO:86, PLANO:532 |
| Configuração | Ação "Robôs/Configurar" para o coordenador; escrita hoje só por conta de serviço; registro de quem mudou o quê; desfazer em 24 h. | Modelo pronto para a área de administração do painel (quem altera limite, com registro). | PLANO:224 |
| Saída/troca de cargo/férias | Tarefas são transferidas sozinhas (desligado → chefe; férias → substituto com prazo). | Série histórica por pessoa muda de dono; o painel deve mostrar a transferência, não "sumiço". | PLANO:559-563 |
| Google Workspace / login | **não encontrado nesta parte.** | — | — |



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


#### S0.1 Jornada do pedido

A numeração P01…P45 **quase não aparece nesta parte**. O plano organiza por sistema (B4, B5…), não por passo. A única citação direta é **P43** (cancelamento; ocorrências, trocas e devoluções) em P200:3388–3389. A tabela abaixo segue a ordem da jornada, com a etapa do plano no lugar do número P (o juntador faz o casamento com P01…P45).

| Trecho da jornada | Etapa do plano | Sistema dono | Entrada (evento/status) | Saída (evento/status) | Prazo escrito | O que o painel mede ali | Estado | Evidência |
|---|---|---|---|---|---|---|---|---|
| Retirada pelo cliente (FOB) e expedição parcial | 100 (B4-01) | Estoki / Loggi (Expedição Saída) | pedido pronto para retirada | retirada confirmada | 24 h (plano-D51, pendente); quem aprova parcial é pendente (DD-63/DEC-16) | pedidos aguardando retirada, parciais aguardando aprovação | [A CONSTRUIR] | P200:1627–1642 |
| Recebimento do material | 101 (B4-02) | Estoki (quadro Expedição Entrada) | `coleta.realizada` | `recebimento.conferido` | aceite 0,25 h útil (15 min, RN-35); conferência 4 h úteis; sem aceite em 1 h vira pendência do Coordenador de Expedição Entrada | volumes aguardando aceite, tempo até conferir, pendências | [A CONSTRUIR] | P200:1644–1657 |
| Divergência no recebimento | 102 (B4-03) | Estoki / Supply | `recebimento.conferido` com divergência | divergência tratada / OCF respondida | tratar 4 h úteis; OCF 4 h úteis; reclamação SPOT 7 dias úteis | divergências abertas, idade, por fornecedor | [A CONSTRUIR] | P200:1659–1672 |
| Triagem e controle de qualidade | 103 (B4-04) | Estoki (quadro Triagem) | `recebimento.conferido` | `triagem.ok` ou reprovado (motivo de lista de 9) | 8 h úteis (plano-D51, pendente); até 4 repescagens | fila de triagem, reprovação por motivo, repescagens | [A CONSTRUIR] | P200:1674–1688 |
| Conserto e trocas/devoluções | 104 (B4-05) | Estoki | reprovado na triagem | consertado / devolvido | máximo 2 rodadas de conserto | itens em conserto, rodadas, devoluções | [A CONSTRUIR] | P200:1690–1703 |
| Armazenagem e reserva | 105 (B4-06) | Estoki | `triagem.ok` | volume endereçado (etiqueta QR VOL-AAMM-NNNNNN) | estoque sem pedido: alerta em 30 dias | material sem pedido, idade | [A CONSTRUIR] | P200:1705–1719 |
| Custódia entre setores (bip) | 106 (B4-07) | Estoki | bip de saída | bip de aceite | aceite 15 min → tarefa; 1 h → supervisor; OCI 24 h; permanência: recebimento 4 h, triagem 8 h, expedição 24 h, estoque sem pedido 30 dias (DEC-13/plano-D51, pendente) | **tempo parado por etapa**, volumes sem aceite | [A CONSTRUIR] | P200:1721–1735 |
| Inventário | 107 (B4-08) | Estoki | agenda diária (06:30/06:45/07:00) | contagem conferida | contagem cega diária de 10 volumes por setor; baixa por perda até R$ 500 Coordenador de Logística, acima diretor (plano-D55) | acuracidade, perdas, baixas por alçada | [A CONSTRUIR] | P200:1737–1752 |
| Expedição de saída (pedido completo) | 108 (B4-09) | Estoki / Loggi | `manuseio.concluido` | `pedido.completo` (contrato **não existe hoje**) e `romaneio.pronto` | conferir pedido completo em 24 h úteis | pedidos aguardando conferência, completos no dia | [A CONSTRUIR] | P200:1754–1768 |
| Portão "Aguardando NF" e despacho | 109 (B4-10) | Loggi | `nf.autorizada` | `pedido.despachado` | prazo = data-limite de despacho | pedidos prontos sem NF, despacho no prazo, coletas futura/diária/atrasada | [A CONSTRUIR] | P200:1770–1784 |
| Quadro Logística (data-limite) | 110 (B4-11) | Loggi | pedido entra na Logística | data-limite definida | 8 h úteis (proposta) | cor normal / risco / atrasado por pedido | [A CONSTRUIR] | P200:1786–1798 |
| Planejar coleta e escolher modal | 111 (B4-12) | Loggi | pedido a coletar | coleta planejada | 4 h úteis; validade da cotação (Lalamove 5 min, Braspress 23h59) | coletas a planejar, cotações vencidas | [A CONSTRUIR] | P200:1800–1814 |
| Coleta (inclui frete interno, transporte próprio) | 112 (B4-13) | Loggi | coleta planejada | `coleta.realizada` | não encontrado | coletas do dia, atrasadas | [A CONSTRUIR] | P200:1816–1830 |
| Programar expedição e cotar frete | 113 (B4-14) | Loggi | pedido a expedir | cotação aprovada | 24 h úteis; 3 melhores cotações; teto do frete pago pela Promo; ligação diária 08h às transportadoras | frete cotado, aprovações pendentes | [A CONSTRUIR] | P200:1832–1846 |
| Entrega em trânsito (risco/atraso) | 114 (B4-15) | Loggi | `pedido.despachado` | `pedido.entregue` | risco = 2 dias antes da data prometida; atrasado = dias úteis desde o CT-e > prazo cotado; parado = mais de 48 h sem evento; vigia a cada 2 h | **entregas em risco, atrasadas e paradas** | [A CONSTRUIR] | P200:1848–1862 |
| Comprovante de entrega | 115 (B4-16) | Loggi | entrega informada | `pedido.entregue` com comprovante obrigatório | não encontrado | entregues sem comprovante | [A CONSTRUIR] | P200:1864–1876 |
| Ocorrências de transporte | 116 (B4-17) | Loggi | ocorrência (lista fechada de tipos) | ocorrência resolvida | sinistro Total Express 15 dias corridos; extravio 90; reentrega paga por quem errou (RN-14) | ocorrências por tipo e transportadora | [A CONSTRUIR] | P200:1878–1894 |
| Conferir CT-e × cotação × boleto | 117 (B4-18) | Loggi / Finance | fatura de frete | conferido | diferença acima de R$ 500 avisa Financeiro; tolerância 10% pendente (Q55) | frete cotado × cobrado | [A CONSTRUIR] | P200:1896–1910 |
| Corridas urbanas | 118–120 (B4-19..21) | Lalamove V2 | `corrida.solicitada` (a registrar) | `corrida.status` (a registrar) + POD | aprovação de corrida/taxa de urgência acima de R$ 150 (DD-13, recomendação); vigia a cada 2 min, escala em 5 min | ~20 coletas por dia útil na Grande SP; corridas atrasadas | [A CONSTRUIR] | P200:1912–1958 |
| Sinal e crédito | 127–128 (B5-07/08) | Finance | `credito.solicitado` | `credito.decidido` (a registrar em A-16) | análise 2 h úteis (RN-16); produção só com sinal pago | crédito aguardando, pedidos parados por sinal | 127 [PARCIAL], 128 [A CONSTRUIR] | P200:2068–2099; 3243 |
| Pagamento ao fornecedor | 121–123, 181 | Finance (paga), Supply (pede), Singu (chave PIX) | `pagamento.solicitado` → `conta_pagar.criada` | `conta_pagar.liberada` → `pagamento.efetuado` | aprovação 2 h úteis (RN-16); troca de chave PIX 24 h + videochamada | contas aguardando aprovação, tempo de aprovação, bloqueios | 122 e 181 [PARCIAL]; demais [A CONSTRUIR] | P200:1967–2014; 3058–3073 |
| Faturamento | 130–131, 179 | Finance | `pedido.completo` (venda na saída) ou `pedido.entregue` (remessa + venda após entrega) | `nf.autorizada` | NF no mesmo dia útil, alerta 20 h (B5-10); NF de venda até 3 dias úteis após a entrega; boleto 14 dias; cancelamento em 24 h | **entregue sem faturamento**, NF bloqueada por NCM | [A CONSTRUIR] | P200:2118–2150; 3029–3039 |
| Cobrança | 129 (B5-09) | Finance | título emitido | `titulo.pago` | régua D-1, D0, diário (DD-42); faixas vencido 1/3/7/30/60; inadimplente em 15 dias (RN-09) | vencidos por idade, inadimplentes | [PARCIAL] | P200:2101–2116 |
| Pós-venda | 180 (D-05) | Champions | `pedido.entregue` com comprovante | pós-venda concluído (manual) | sem prazo na doc | pós-vendas abertos por vendedor | [A CONSTRUIR] | P200:3048–3049 |
| Cancelamento (P43) | 51 (troca da revisão) | vários | `pedido.cancelado` (existe; destinos Design, Supply, Fast, Estoki, Loggi, Lalamove) | — | — | Financeiro **não** é destino; Fast, Estoki e Finance não criam tarefa | lacuna declarada | P200:3388 |
| Ocorrência, troca e devolução do cliente (P43, RN-26) | 60 (troca da revisão) | Champions | closer abre ocorrência | — | decisão caso a caso pelo gestor comercial, com fotos | não há etapa que crie a decisão nem ligue a Estoki, Supply e Loggi | lacuna declarada | P200:3389 |

**Passos sem marcação nenhuma (evento/status) segundo esta parte:**
- `pedido.completo` — contrato não existe (P200:1767).
- `corrida.solicitada` e `corrida.status` — a registrar (P200:1912–1924).
- `credito.decidido`, cotação respondida e `layout.entregue` — a registrar (P200:3241–3243).
- `comissao.apurada` — fora do registro (P200:2016–2034; 2342–2359).
- `funcionario.ausencia` (RB-174) — não existe no registro (P200:2305–2321).
- `lead.criado` e `lead.atribuido` — a criar (P200:3215, 3218–3219).
- `frete.cotado`, frete contratado, `compra.cancelada`, `compra.cancelamento_recusado` — a criar (P200:3050–3051).
- `integracao.falhou` — a criar (P200:3016).
- `zapp.sla.estourado` — a registrar (P200:2459–2481).
- qualquer `email.*` — não há no registro (P200:2563–2579).
- `acesso.aplicado` — não existe no registro (P200:2247–2266).
- evento de contratação (processo seletivo) — não existe (P200:2396–2413).
- mudança de prazo de tarefa: `tarefa.atualizada` v1 está no registro mas **sem produtor** (P200:2833–2846; 3350).
- Cerca de 15 regras previstas estão "travadas por evento que ainda não existe" (P200:3318).

#### S0.2 Departamentos e funções reais

Quantidade de pessoas por função: **não encontrado nesta parte**. O que há são cargos, quadros e a entrega de cada um.

| Departamento / setor | Cargos citados | Entrega (candidata a medida de produtividade) | Evidência |
|---|---|---|---|
| Expedição Entrada | Coordenador de Expedição Entrada; conferentes | volumes aceitos em 15 min; conferência em 4 h úteis; divergências tratadas | P200:1644–1672 |
| Triagem | fila da Triagem; reprovado vai ao Coordenador de Compras | lotes triados em 8 h úteis; reprovação por motivo; repescagens | P200:1674–1688 |
| Estoque / Inventário | Coordenador de Logística (alçada de perda até R$ 500) | contagem cega diária (10 volumes por setor); acuracidade | P200:1737–1752 |
| Expedição Saída | fila Expedição Saída | pedidos completos conferidos em 24 h úteis; romaneio | P200:1754–1784 |
| Logística | Coordenador de Logística | data-limite definida, coleta planejada (4 h úteis), entregas no prazo, ocorrências tratadas, frete cotado × cobrado | P200:1786–1910 |
| Financeiro – Contas a Pagar | Analista financeiro (alçada até R$ 5.000); Diretora Financeira (acima) | pagamentos aprovados em 2 h úteis; auditoria por checklist; levantamento dias 01/10/20 | P200:1982–1997; 3062–3066; 3364–3381 |
| Financeiro – Crédito e Cobrança | fila Contas a Receber | crédito decidido em 2 h úteis; régua de cobrança; relatório semanal de inadimplência | P200:2068–2116; 3373 |
| Financeiro – Faturamento | fila do Faturamento (analista financeiro) | NF no mesmo dia / até 3 dias úteis após entrega; relatório semanal "entregue sem faturamento" | P200:2118–2150; 3032 |
| Financeiro – Controladoria / Fiscal | — | conciliação (periodicidade NÃO DEFINIDA); fechamento mensal DRE; apuração no 1º dia útil | P200:2152–2203 |
| DP / RH | Coordenador de RH (Gestão de pessoas); fila DP/RH | admissão (validação de mesa 16 h úteis), acessos (8 h úteis), desligamento, atestado, folha, férias | P200:2228–2359 |
| Comercial | Coordenador comercial; gestor comercial (fila única RN-06); vendedor dono da carteira; closer; SDR | 1º contato com lead em 1 h útil; follow-up de proposta 4 h/24 h/48 h; pós-venda | P200:2459–2481; 2563–2603; 3218–3219; 3240 |
| Compras | Coordenador de Compras; comprador da OC | cotação em 8 h úteis; compra emitida após O.S. fechada (alerta de compra pendente > 24 h) | P200:3097–3098; 3241 |
| Artes | Coordenador de design / de Artes | layout em 8 h úteis (alertas em 4 h e 8 h); revisão de arte 8 h úteis | P200:3082; 3242 |
| Gravação / Manuseio | — | agenda de gravação fica no Fast; 43 chamadas da peça piloto em 10 funis | P200:3000; 3046 |
| TI | Coordenador de TI; administrador do Bitrix e do n8n | reprocessar integração em 30 min; rotina diária/semanal/mensal/trimestral/semestral; higiene de acessos | P200:2724–2742; 2989–2990; 3016–3018 |
| Portaria / operadores de câmera | operadores (operação 24 h) | alertas de câmera tratados com código de resolução | P200:2724–2742 |
| Limpeza | — | rotina de segunda a sábado (DIV-E08) | P200:2361–2377 |
| Diretoria | Diretor Geral; Diretora Financeira | decisões, aprovações, cortes do Bitrix, 1:1 | P200:2758–2777; 3155 |

Fichas de cargo: existem **16 fichas de cargo de 2024**, planilha do dono ("00 - Tarefas - Padrão.xlsx"), com tarefas da semana, tarefas gerais e rotina diária. Viram tarefas recorrentes por cargo: Comercial no Champions, Financeiro no Finance, Compras no Supply, Artes no Design, Gravação no Fast e RH/DP no DP V3 (P200:2899, 2907).

Departamentos na ordem de corte do Bitrix: Financeiro Contas a Pagar, Compras, Artes, Estoque/Expedição, Gravação/Manuseio, Logística, Financeiro (receber e faturar), DP, Comercial, Cadastros, telefonia e leads (P200:3152). Há também "Ex-Colaboradores" como departamento do Bitrix com 2 contas ainda ativas (P200:2987).

#### S0.3 Gestão

| Papel | O que faz / decide | Evidência |
|---|---|---|
| Diretor Geral (dono) | monta no domingo a lista da semana de cada colaborador (rotina de 2024–2025, **a confirmar para 2026**); revisa e delega avulsas até segunda 10:00; 1:1 semanal com líderes; 1:1 mensal com cada colaborador (feedback no DP V3); sábado alinhamento com líderes; decide prazo curto, amostra e fornecedor provisório até R$ 5.000; autoriza cada corte do Bitrix; recebe consolidado mensal de cancelamentos, prazos alterados e aprovações fora do tempo; 2ª aprovação de robô (o que não for dinheiro, proposta DEC-19); recebe aviso do "quebrar o vidro" | P200:2758–2777; 2899; 2905; 2953; 3155; 3291; 3307 |
| Diretora Financeira | aprova pagamento acima de R$ 5.000; aprova premiação do Comercial depois do Coordenador comercial; 2ª aprovação de papel com dinheiro e de robô que mexe em dinheiro; dona do prazo RN-16 de 2 h do Finance | P200:2935; 2952; 3066; 3243; 3291 |
| Coordenador de cada time | olha o painel de SLA na 1ª hora útil; recebe relatório semanal de atrasos e esperas (segunda 07h); trata "aguardando" vencido; olha o painel de exceções todo dia; confere tarefas migradas; treina o time no corte | P200:3244; 3257–3259; 3290; 3127; 3173 |
| Chefe imediato | único (com o criador) que muda prazo; aprova prorrogação; revisa reaberturas a partir da 3ª; revisa contestação de pontos; recebe contestação de alerta do Sentinela/Visão | P200:2833–2846; 2886; 2967; 3305; 2724–2742 |
| Coordenador de RH | classifica peso de tipo de tarefa; analisa possível conluio; relatório semanal de pares recíprocos; relatório mensal de contestações | P200:2872; 2887–2888; 2969 |
| Coordenação comercial | **sem titular (DD-33)** | P200:47 |

O que cada um pode ver: a régua é "responsável, depois coordenador, depois direção" (P200:3245). A direção recebe cópia só das faixas +2/+3 do relatório semanal (P200:3259). Regra de visibilidade por papel para um painel de diretoria: **não encontrado nesta parte**.

#### S0.4 Tarefas, kanbans e robôs

**Motor.** `promo-tarefas`, copiado em cada sistema; a pessoa vê tudo em "Minhas tarefas" do Zapp (P200:3335). Status do motor: backlog, todo, doing, waiting, done, cancelled. O quadro principal ainda desenha 5 colunas fixas (P200:3079).

**Quadros desta parte (colunas → status):**

| Quadro | Sistema | Colunas | Evidência |
|---|---|---|---|
| Expedição Entrada, Triagem, Armazenagem, Inventário, Expedição Saída | Estoki | detalhadas nas etapas 101–109 | P200:1644–1784 |
| Logística (quadro único, 8 colunas) | Loggi | cor normal / risco / atrasado | P200:1786–1798 |
| Corridas | Lalamove V2 | — | P200:1912–1924 |
| Contas a Pagar | Finance | Pedido recebido → Dados incompletos → Aguardando aprovação → Aprovado - a pagar → Pagando → Pago com comprovante → Recusado/cancelado | P200:3064 |
| Faturamento | Finance | Aguardando entrega → NF a emitir → Pendência de NCM → Emitida → Cancelada | P200:3031 |
| DP / Admissão (9 colunas, 5 fases) | DP V3 | — | P200:2228–2245 |
| DP / Atestado | DP V3 | Notificação → Digitalização → Validação manual → Inconsistência → Validado | P200:2323–2340 |
| DP / Acessos | DP V3 | Pedido de papel → Aguardando 2ª aprovação → Concedido com prazo → Negado | P200:2950 |
| Diretoria | a definir (DD-08) | — | P200:2758–2777 |
| Premiação do Comercial | Champions | Apurado → Aguardando aprovação → Enviado ao DP → Recusado | P200:2934 |
| Leads / Distribuição | Champions | Novo lead → Distribuído → Em atendimento → Aguardando cliente → Virou orçamento → Perdido | P200:3217 |
| Pós-venda | Champions | Entregue → Contato de pós-venda → Aguardando cliente → Concluído → Cancelado | P200:3048 |
| TIME / ARTES | Design | Aguardando → Em andamento → Revisão Pendente → Concluída → Cancelada | P200:3081 |
| TIME / COMPRAS | Supply | Compra pendente → Materiais comprados → Gravação pendente → Aprovar Fechamento → Concluída → Pendências → Cancelada | P200:3081 |
| Rotina do cargo (um por time) | sistema dono do cargo | A fazer → Fazendo → Aguardando → Concluída → Cancelada | P200:2901 |
| Contestações de pontos | Task Gifts | Aberta → Em análise → Aguardando informação → Decidida → Retirada | P200:2966 |
| Integrações / Falhas | TI | Nova falha → Reprocessando → Aguardando sistema externo → Resolvida → Descartada | P200:3015 |
| Incidentes de integração | TI | Alerta aberto → Em tratamento → Aguardando dono → Resolvido → Encerrado sem ação | P200:3352 |
| Exceções de robôs e regras (um por quadro) | todos | Morto/bloqueado → Em tratamento → Aguardando TI → Reprocessado → Descartado | P200:3287 |
| Corte do Bitrix | TI / Diretoria | Preparando → Em modo sombra → Em paralelo (2 semanas) → Pronto para corte → Cortado (7 dias) → Voltou atrás → Concluído | P200:3154 |
| Coluna "Bloqueado: motivo" | todo quadro com trava | status waiting | P200:3272 |

**Prazos de tarefa (régua única).** 14 faixas: sem prazo, este mês, em 2 semanas, próxima semana, esta semana, prestes a vencer (D-2), amanhã (D-1), hoje (D0), vencido (+1), atrasado (+2), risco iminente (+3), +10, +15, +30. Atraso em dias úteis: 1, 2, 3–9, 10–14, 15–29, 30+ (P200:2848–2862). Conta em horas úteis, com os feriados do DP V3 (P200:3238). A régua foi desenhada pelo dono na planilha "00 - Prazos de Tarefas.xlsx" e **nunca foi automatizada** (P200:3246).

**Os 4 prazos máximos do dono (RN-16):** lead 1 h, cotação 8 h, layout 8 h, aprovação do Finance 2 h (P200:2868; 3238). **Prazo por prioridade: não encontrado** — o plano trabalha por faixa de vencimento e por tipo de tarefa, não por prioridade. A lista de prioridades (low/medium/high/critical → urgent) é decisão pendente (P200:2909).

**Indicadores de tarefa que o plano prevê (Bloco E):**

| Indicador | Recorte | Estado | Evidência |
|---|---|---|---|
| Tarefas abertas por faixa da régua | sistema, quadro, time | [PARCIAL] — hoje só os KPIs pessoais "Atrasadas" e "Para hoje" | P200:3238 |
| % no prazo dos 4 prazos RN-16 + lista dos estourados | Comercial, Compras, Artes, Financeiro | [PARCIAL] | P200:3238–3248 |
| Vencidas com dias úteis de atraso, cargo e origem | sistema, quadro, time | [PARCIAL] | P200:3255 |
| "Aguardando" por motivo (cliente, fornecedor, aprovação, outro time, documento) e por tempo parado | quadro | [PARCIAL] — motivo hoje é texto livre | P200:3255 |
| Tarefas sem movimento há mais de 3 dias úteis | responsável | [PARCIAL] | P200:3258 |
| Resumo por pessoa e departamento: paradas, em execução, concluídas, pendências | pessoa, departamento | [PARCIAL] | P200:3260 |
| Carga por pessoa e tempo de ciclo | cabem na visão do chefe (A-34) e no painel E-01; sem etapa própria | não previsto como etapa | P200:3393 |
| Execuções de robô: mortas, bloqueadas, esperas vencidas | quadro | [PARCIAL] | P200:3285 |
| Aprovações (quem, valor, alçada, tempo de resposta), mudanças de prazo, cancelamentos por motivo | sistema | [PARCIAL] — histórico guarda só o prazo novo; cancelamento aceita motivo vazio | P200:3303 |
| Adoção: tarefas criadas por semana e por origem (regra, atribuída, própria, avulsa); regras ativas × previstas; quadros configurados × desenhados; robôs ligados × catálogo de 122 | sistema | [PARCIAL] | P200:3318 |
| Uso restante de cada funil do Bitrix (cartões novos, avulsas, leads) | área, semanal | [PARCIAL] | P200:3318 |
| Saúde da malha de eventos: fila por destino, erros, mortas, idade da mais antiga, sem consumidor, sem produtor | sistema | [PARCIAL] — a visão existe e ninguém lê | P200:3350 |

**Robôs e automação que geram tarefa:**
- Varredura diária 08:15 em dia útil publica `tarefa.atrasada` com `dias_uteis_atraso`, uma vez por dia (P200:2818–2831). [PARCIAL]
- Vigia de entregas a cada 2 h (P200:1848–1862); vigia de corridas a cada 2 min (P200:1944–1958).
- Tarefa "Destravar" quando o "aguardando" passa do limite (proposta: 2 dias úteis) (P200:3257).
- Tarefa "Desbloquear" quando uma trava do sistema dono barra o cartão (P200:3273). [A CONSTRUIR]
- Tarefa "Reprocessar integração" em 30 min quando a entrega falha (P200:3016–3017). [A CONSTRUIR]
- Recorrência por cargo (diária 08:00, semanal segunda 08:00, mensal 1º dia útil) — **o motor ainda não gera recorrência** (P200:2899, 2902–2904). [A CONSTRUIR]
- No Bitrix só existem as escaladas dos robôs 4810 e 4852; o 4852 "Prazo e Cobrança" **nunca rodou** (P200:3246). O BizProc 4810 tinha SLA de layout 4 h/24 h (P200:2874).
- Hoje há "6 mecanismos de tarefas" paralelos: Champions (1.554 tarefas e 3 rotinas), Singu, Estoki, Fast, Supply, Gifts, Fuxico, Loggi, Lux, Sentinela (/projects), Hello (retornos), kanbans do DP (P200:3335, 3394).

**Pontuação (Task Gifts).** Só pontua tarefa de origem regra ou atribuída; tarefa própria vale zero; reaberta estorna (P200:2801–2816). Valor = faixa × peso do tipo × multiplicador do cargo, com bônus quando cumpre o prazo RN-16 (P200:2870–2871). Teto diário por pessoa; trava contra conluio (menos de 10 min entre criar e concluir, proposta) (P200:2883–2887). `task_scores` tem **0 linhas** (P200:2786–2799).

#### S0.5 Postos e locais

| Item | O que a parte diz | Evidência |
|---|---|---|
| Horário comercial | segunda a sexta, 8h–18h (base do SLA do Zapp) | P200:2466 |
| Semana útil da tarefa | 40 h úteis = até sexta 18:00; tarefas da semana nascem segunda 08:00 | P200:2903 |
| Aviso fora do expediente | aviso interno vai para a próxima hora útil | P200:2483–2503 |
| Limpeza | segunda a sábado (DIV-E08) | P200:2361–2377 |
| Portaria / câmeras | operação 24 h | P200:2724–2742 |
| Sedes | servidores "RV" e "SP"; "monitoramento diário das sedes no Visão" | P200:2724–2742 |
| Corridas urbanas | ~20 coletas por dia útil na Grande SP | P200:1912–1924 |
| Filiais | área descartada (DD-06); SPA 2274 ainda ativa, a desligar | P200:3110 |
| Máquinas | 50 recursos do Booking (My Place) são máquinas do Fast | P200:2434–2450 |
| Gravadoras externas | entrega direta na gravadora externa é exceção (DD-62); acerto mensal com cada gravadora antes de pagar | P200:3390; 3368 |
| Endereços, turnos, quem trabalha onde | **não encontrado nesta parte** | — |

#### S0.6 Gestão de acessos

| Regra | Número / definição | Evidência |
|---|---|---|
| Criar acessos na admissão | 8 h úteis | P200:2247–2266 |
| Revogar no desligamento | no mesmo dia; automático em menos de 5 min (RB-161) | P200:2247–2266 |
| Conta parada | mais de 90 dias → suspensa | P200:2247–2266; 2987 |
| Revisão de acessos | mensal, pelo chefe, em 7 dias | P200:2247–2266 |
| "Quebrar o vidro" | acesso total por pouco tempo (ex.: 2 h), aviso ao dono pelo Zapp, revisão obrigatória depois | P200:2948; 2953 |
| Papel sensível (administrador, pagamento/alçada, tirar bloqueio, **ligar exportação**) | só com 2ª pessoa aprovando; quem pediu não aprova; Diretora Financeira para dinheiro, diretoria para administrador | P200:2948; 2952 |
| Onde mora | Central de Acessos no DP V3 (`promo-acessos`); eventos `acesso.provisionar` / `acesso.revogar` | P200:2247–2266; 2951 |
| Situação hoje | acesso manual em ~15 sistemas; `acesso.aplicado` não existe | P200:2247–2266 |
| Perfil por cargo | perfil do Zapp por cargo (RN-30) | P200:2247–2266 |
| Termo de ciência (RN-36) | assinado por cada usuário no dia do corte de cada área (8 h úteis) | P200:3168; 3174 |
| Bitrix hoje | administrador parcial por seção, sem 2ª aprovação; integrações rodam com a credencial do Diretor; contas genéricas e 2 contas ativas de ex-colaboradores | P200:2955; 2987; 2992 |
| Login, Google Workspace | **não encontrado nesta parte** | — |

O que isso impõe ao Promo 360 (inferência): o papel de "quem entra no painel e na administração" deve ser pedido e concedido pela Central de Acessos do DP V3, com 2ª aprovação por ser papel sensível, e o colaborador precisa do termo RN-36 assinado antes de aparecer em painel de monitoramento.



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


#### JORNADA DO PEDIDO

Nada encontrado nesta parte. O trecho lido não descreve nenhum passo P01…P45/P32b, nem evento ou status de pedido.
O único vínculo com pedido é indireto: a tarefa pode carregar uma referência (`ref_tipo`/`ref_id`, do tipo uuid) ao
objeto de negócio que a originou (P300:350, 2374, 2404).

#### DEPARTAMENTOS E FUNÇÕES REAIS

| Item | O que o material diz | Evidência |
|---|---|---|
| Fichas de cargo | Existem **16 fichas de cargo de 2024** no manual; seriam a carga inicial dos modelos de tarefa por cargo | P300:105 |
| Onde está o conteúdo das fichas | No manual, capítulo `05-COLABORADORES.md:190` ("Ficha do cargo"), **não neste plano** | P300:108 |
| Modelos de tarefa por cargo cadastrados | **Zero.** `position_task_templates` tem 0 linhas e nunca teve gerador | P300:107, 1774, 1936 |
| Cargos e vínculos pessoa-cargo no Task Gifts | Zero cargos; `user_positions` com 0 linhas | P300:81, 1951 |
| Pessoas no Task Gifts | Cerca de 8 perfis | P300:13 |
| Quantas pessoas por cargo ou departamento | Não encontrado nesta parte | — |
| Sistemas que terão quadro de time com rotina de cargo | Champions, Finance, Supply, Design, Fast, DP V3 (e Zapp para "Minhas tarefas") | P300:1659, 1718, 1778 |
| Dono do cargo e do vínculo pessoa-cargo | Departamento Pessoal V3, fonte única | P300:1717, 1971 |
| Dono do departamento da pessoa | DP V3, fonte única | P300:1956 |

**A "entrega" de cada função (candidata a medida de produtividade):** o plano **não lista** o que cada cargo entrega.
Ele define só a forma: cada cargo terá "rotinas" cadastradas pelo coordenador do time, e cada rotina vira tarefa recorrente
com um tipo no formato `rotina_cargo:{nome}` — o único exemplo escrito é `rotina_cargo:conferencia_diaria` (P300:1802, 1806).

Campos de cada rotina de cargo (P300:1746, 1846):

| Campo | Significado | Serve ao painel como |
|---|---|---|
| título, descrição | o que a pessoa faz | nome da entrega |
| cargo (lista do DP V3) | quem recebe | recorte por função |
| frequência (diária, semanal, mensal) | quando nasce | quantidade esperada por período |
| prazo em horas úteis | até quando | "no prazo" × "atrasada" |
| prioridade (baixa, média, alta, urgente) | urgência | ordenação |
| duração estimada em minutos | esforço previsto, só informativo; não vira prazo nem ponto | carga prevista (inferência) |
| checklist (com item obrigatório e opção "em ordem") | passos | qualidade da execução |
| tipo (`rotina_cargo:…`) | o que é a tarefa | chave para agrupar a entrega |

Outros tipos de tarefa que o plano nomeia e que também são "entrega" medível por pessoa (P300:2329):
`acao_pdi`, `acao_1on1`, `acao_plano_5w2h`, `acao_postmortem`, `responder_feedback_360`.

#### GESTÃO

| Papel | O que pode | O que não pode | Evidência |
|---|---|---|---|
| Dono | Aprova valores de pontos, faixas, tetos, sistema dono de cada estrutura | — | P300:36-65 |
| Diretores (dois, distintos) | Um edita a tabela de faixas, **outro diretor diferente** aprova | Quem editou não aprova a própria edição | P300:1437, 1441-1442, 1635 |
| Chefe imediato do responsável | Muda prazo; confere, devolve e rejeita tarefa; recebe a contestação de pontos; vê o extrato do time | "Qualquer gestor" não revisa: só o chefe imediato | P300:957, 2018, 2023, 1527, 1561 |
| Quem pediu a tarefa (criador) | Aceita, devolve ou rejeita a entrega; muda o conteúdo do checklist | O responsável nunca confere a própria entrega | P300:2018, 2213 |
| Coordenador do time | Cadastra as rotinas do cargo no sistema do time; recebe aviso de cargo sem ocupante; muda modelo e regra | Colaborador comum não vê a ação | P300:1846, 1851, 1854, 1772 |
| Coordenador de RH | Recebe a contestação quando foi o chefe quem criou ou prorrogou a tarefa | — | P300:1531 |
| RH ou direção | Aprovam o ajuste de pontos proposto pelo chefe | Autor e beneficiado não aprovam | P300:1516, 1531 |
| Responsável pela tarefa | Conclui; marca e desmarca checklist; contesta linha do próprio extrato | Não muda prazo, não renomeia item, não vê extrato de colega | P300:2213, 1561, 1564 |
| Admin de TI | Hoje é o único que vê ações de postmortem | — | P300:2445 |

Quem é o diretor/dono pelo nome: não encontrado nesta parte.

#### TAREFAS, KANBANS E ROBÔS

| Tema | O que o material diz | Evidência |
|---|---|---|
| Situações da tarefa (colunas) | `backlog`, `todo`, `doing`, `waiting`, `done`, `cancelled`. "Atraso é medida, não situação" | P300:636 |
| Prioridades | `low`, `medium`, `high`, `urgent`; "critical" chega sempre como "urgent" | P300:124, 2330 |
| Pendência de prioridade | Falta decidir como as listas do Vision360, do Projeto 2026 e de Eisenhower encaixam nos 4 níveis (pendência A187) | P300:124, 1653 |
| Origem da tarefa | `propria` (criada para si), `regra` (nasceu de robô/regra), `atribuida` (outra pessoa pediu). Origem ausente conta como própria | P300:661-666, 1002 |
| Horário útil | 08h–18h, segunda a sexta, sem feriado, fuso de São Paulo | P300:1012, 1673 |
| Prazo das rotinas (proposta, pendente do dono) | Diária: 10 h úteis (fim do expediente do dia). Semanal: 40 h úteis (sexta 18:00). Mensal: conforme a ficha do cargo | P300:1668 |
| Quando a rotina nasce | Semana começa na segunda; mensal no 1º dia útil do mês; diária só em dia útil | P300:1732 |
| Robô de rotinas | Gerador por cargo: uma tarefa por ocupante ativo, uma por série × pessoa × período | P300:1772-1777, 1762 |
| Cargo sem ocupante | A rotina cai na fila do time e nasce a tarefa "Cargo {cargo} sem ocupante" para o coordenador | P300:1776 |
| Robô de atraso | Varredura diária `tarefas_varrer_atrasos` (agendada no banco) publica `tarefa.atrasada` com `dias_uteis_atraso`; sem evento em fim de semana e feriado | P300:1351, 1471-1472, 1775 |
| Régua de atraso (6 faixas, por dia útil) | dia 1 "vencido"; dia 2 "atrasado"; 3 a 9 "risco iminente"; 10 a 14; 15 a 29; 30 ou mais | P300:1347, 1427 |
| Ressalva da régua | A régua atual do `promo-tarefas` conta dias de calendário; o código marca como NÃO VERIFICADO se deveria pular fim de semana | P300:1351 |
| Conferência de quem pediu | Estados do aceite: não exige, pendente, aceita, implícita (automática), rejeitada. Prazo recomendado para aceite automático: 2 dias úteis | P300:1988, 2037, 2052 |
| Retrabalho | Contador `retrabalhos` por tarefa; cada devolução soma 1 e exige motivo de 10+ caracteres | P300:2037, 2052 |
| Dupla aprovação | Pagamentos e liberações acima do limite (a decidir) exigem 2 pessoas diferentes; trilha não se apaga | P300:2123, 2128 |
| Robôs de pacote | Fator de clima ruim, risco NR-1 alto ou manifestação da ouvidoria abrem um pacote de tarefas encadeadas; um pacote vivo por fator e área | P300:2340, 2430-2435 |
| Quadro novo previsto | "Contestações de pontos" (revisão de desconto pelo chefe) | P300:1530 |
| Filtros já previstos no quadro | "overdue" (vencidas) e "Para conferir" | P300:2093, 2389 |
| Indicadores de tarefa que já existem no módulo | `workItemAggregates` / `TasksKpiStrip` (contagem de abertas e pendentes) | P300:1575 |
| Legado Bitrix | 107 tarefas avulsas abertas a migrar uma única vez no corte; sem sincronia ao vivo | P300:152, 352, 369 |
| Legado n8n | Fluxo `cerebro-pend-bx01`: transforma pendências do Cérebro em tarefas do Bitrix **para o dono**; destino passa a ser o `promo-tarefas` | P300:134, 138 |
| Robôs do Task Gifts que saem | 15 jobs agendados; 4 afetados (postmortem vencido às 09:00 UTC, relatório mensal, ranking, limpeza) | P300:224, 2462 |
| Avisos de tarefa | "Aguardando conferência", "conferência vencendo" (1 dia útil antes) e "devolvida"; respeitam o horário de expediente | P300:2142 |

#### POSTOS E LOCAIS

Só o horário: expediente de 08:00 a 18:00, de segunda a sexta, fuso de São Paulo (P300:1012, 1673).
Endereços, unidades, gravadoras, operador logístico, turnos e quem trabalha onde: não encontrado nesta parte.

#### GESTÃO DE ACESSOS

| Regra | Evidência |
|---|---|
| Pessoa é identificada pelo colaborador do DP V3 (`dp_colaborador_id`), **nunca pelo e-mail** ("muda e se repete") | P300:498, 705, 710 |
| Evento de pessoa ainda não ligada ao DP fica "sem dono", em espera; não se perde e não pontua | P300:705, 713 |
| A cópia local de acesso (`acesso_usuario`) tem departamento e chefe; ganhará `cargo_id` e `cargo`. O dono dessa tabela será o `promo-acessos` | P300:1712, 1716 |
| Cargo novo chega pelo evento `colaborador.criado/atualizado` do DP V3 | P300:1716 |
| Leitura: cada um lê a própria linha; o gestor lê o time; escrita só pelo servidor | P300:724, 1561 |
| Um sistema só fala das próprias tarefas (evento do Finance citando tarefa do Supply é recusado) | P300:740, 743 |
| Nada de crédito, dano ou avanço por tarefa vindo do navegador | P300:800, 905 |
| Papel "gestor genérico" é descartado; vale chefe imediato (campo `chefe_id`) | P300:2011, 2022 |

O que isso impõe a um sistema novo (inferência): o Promo 360 deve usar o mesmo identificador de pessoa do DP V3 para
juntar tarefa, ponto, presença e computador; e-mail não serve de chave. Google Workspace e papel local: não encontrado nesta parte.



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


#### JORNADA DO PEDIDO
Nada encontrado nesta parte. O material não descreve nenhum passo P01…P45/P32b, nem status de pedido.
Única ponta que toca a jornada: o tipo de tarefa `cotar_item` do Supply, usado como exemplo de missão
("Concluir 10 tarefas de cotação no Supply até 20/12") (P300:3607, P300:3787, P300:3795). Não há SLA de pedido.

#### DEPARTAMENTOS E FUNÇÕES REAIS

| Tema | O que o material diz | Evidência |
|---|---|---|
| Lista de departamentos | Não encontrada nesta parte. Só "departamento" genérico (guerra de departamentos, missão de departamento, ranking por departamento) | P300:3084, P300:3315 |
| De onde vêm cargo e vínculo | Cargo e vínculo pessoa × cargo **vêm do DP V3**; as tabelas `positions` e `user_positions` do Task Gifts são descartadas | P300:4671, P300:4673 |
| Departamento e chefe de cada pessoa | O promo-tarefas guarda `acesso_usuario` com `departamento_id` e `chefe_id` | P300:4671 |
| Quantas pessoas | Não há contagem por cargo. Só: cerca de 8 perfis no Task Gifts, enquanto "tarefas serão concluídas por todos os colaboradores do DP" | P300:13, P300:4633 |
| "Entrega" candidata a medida | Tarefa de regra ou atribuída, concluída no prazo, por tipo de tarefa. Tipos citados: `cotar_item` (Supply), `acao_pdi`, `acao_postmortem` (time de TI) | P300:3109, P300:3607, P300:50, P300:55 |
| Cargo no motor de tarefas | `acesso_usuario` tem colaborador, departamento e chefe; **cargo ainda não tem coluna** | P300:4760 |
| Rotina por cargo | "Modelo de tarefa por cargo" do Task Gifts vira regra recorrente no sistema dono (bloco RT-05, fora desta parte) | P300:24, P300:4672 |

#### GESTÃO

| Papel | O que pode / não pode | Evidência |
|---|---|---|
| Dono | Decide valores, pesos, faixas e liga cada jogo; assina relatório de 14 dias antes de religar textos | P300:3095, P300:3503 |
| Diretoria | Recebe no dia 1 o relatório executivo mensal (ações de incidente: total, concluídas, atrasadas) | P300:4031 |
| Administrador | Edita modelo de qualquer time; recebe o aviso do relatório mensal; vê o painel de alertas de PDI | P300:4156, P300:4039, P300:4895 |
| Gestor | Vê ranking dos departamentos que lidera; vê painel de alto potencial e sucessão; vê risco de saída (churn). Não edita ponto direto | P300:3319, P300:3360, P300:3425, P300:4564 |
| Coordenador do time | Cria e altera modelo e regra de tarefa do próprio time (ação "Robôs/Configurar" do promo-acessos); vê taxa de conclusão por pessoa do time | P300:2705, P300:4156, P300:2809 |
| Chefe do responsável | Único, além de quem criou, que muda o prazo de uma tarefa | P300:2740, P300:4462 |
| Colaborador | Vê só o próprio departamento no ranking; vê o próprio extrato e pode contestar; não declara progresso de missão; perfil não admin recebe 403 no churn | P300:3319, P300:3315, P300:3807, P300:3428 |

Limites de exposição já escritos:
- Feed de colegas nunca mostra título nem cliente da tarefa (P300:3215).
- Para a IA vai só tipo e sistema da tarefa, sem título nem dado de cliente (P300:3439-3440).
- Contagem de conquistas: leitura só do próprio, do gestor e do admin (P300:3731).

#### TAREFAS, KANBANS E ROBÔS

| Item | O que o material diz | Evidência |
|---|---|---|
| Onde a tarefa vive | Em cada sistema dono, pelo promo-tarefas copiado (vendor-sync com trava de hash). Não é um banco único | P300:3, P300:4237, P300:4301 |
| Colunas/status | backlog, todo, doing, waiting, done, cancelled | P300:4670 |
| Origem da tarefa | `propria` (criada para si), `atribuida` (por outra pessoa), `regra` (robô) | P300:2784, P300:3109 |
| Eventos | tarefa.criada, tarefa.delegada, tarefa.atualizada, tarefa.concluida v2, tarefa.cancelada v2, tarefa.reaberta v1, tarefa.atrasada v1 | P300:2994, P300:2679, P300:4359 |
| Prazo | SLA em horas úteis; expediente padrão 08h–18h (10 h úteis por dia) | P300:2735-2743 |
| Robô de atraso | `tarefas_varrer_atrasos`, pg_cron às 08:15; publica um tarefa.atrasada por dia útil | P300:4458-4463 |
| Robôs que criam tarefa | Regras por evento (`regras_tarefa`, sem agenda ainda); pacotes de plano de ação: clima ruim, risco NR-1 alto, manifestação de ouvidoria | P300:4672, P300:54 |
| Prazo legal NR-1 | Crítico 30 dias, alto 60, moderado 90 | P300:4141 |
| Checklist | Item obrigatório pendente trava o Concluir | P300:2755 |
| Telas de acompanhamento | Quadro e lista (WorkItemCard), painel da tarefa, faixa de KPIs (TasksKpiStrip), visão do time com resumo por pessoa (A-34), painéis de SLA (E-01) e de atrasos (E-02), "Minhas tarefas" no Zapp (A-37, RB-026) | P300:2768, P300:2812, P300:2824-2828, P300:4373-4377 |
| Indicadores de tarefa | kpis(), tempo médio até concluir (avgLeadTimeDays), "começou e não fechou", conclusões por dia, taxa de conclusão por pessoa | P300:2797, P300:2799, P300:2813, P300:2828 |
| Prazos por prioridade | Não encontrado nesta parte (decisão 105/106 pendente: "crítica" → "urgente"; diária 10 h úteis, semanal 40 h úteis) | P300:46-47 |
| Robôs do Task Gifts (jobs) | check-overdue-postmortems (09:00 UTC, 1 alerta por dia), exec-monthly-report-generation, refresh-leaderboard-cache (a cada 5 min), cleanup-idempotency-keys (a cada 2 h), troca semanal de chave de API | P300:4639, P300:4716, P300:4696, P300:4640, P300:4749 |
| Entrega de evento entre sistemas | Fila de saída com até 7 tentativas por destino | P300:4727 |
| Legado Bitrix | 107 tarefas avulsas do Bitrix a migrar (etapa 185); integrações Bitrix do Task Gifts já removidas | P300:4739, P300:4738 |
| Atraso antigo × novo | O Task Gifts media atraso em horas corridas (descartado); o motor mede em horas úteis, 08h–18h, segunda a sexta, sem feriado | P300:4930 |

#### POSTOS E LOCAIS
Nada encontrado nesta parte sobre endereços, unidades ou quem trabalha onde. Só horários:
- Expediente padrão do motor de tarefas: 08h às 18h (P300:2743).
- Fuso de São Paulo para período de missão (P300:3686).
- O Task Gifts tem expediente por departamento (`attendance_settings`), mas o plano diz que **não** deve ser a fonte; a fonte de calendário e ausência é o DP V3 (P300:3377, P300:4629).

#### GESTÃO DE ACESSOS

| Ponto | O que impõe a um sistema novo | Evidência |
|---|---|---|
| Identidade da pessoa | Colaborador é o do DP V3: responsável da tarefa = colaborador do DP V3; eventos tarefa.* levam `dp_colaborador_id`; vínculo pela matrícula do DP, não por e-mail (o e-mail "perdia quem não casava") | P300:2588-2590, P300:4746, P300:4938 |
| Permissão de configurar | Ação "Robôs/Configurar" do promo-acessos; coordenação do time dono ou administrador | P300:4156 |
| Quem escreve número | Só o servidor grava ponto e progresso; nada vindo do navegador conta | P300:4564, P300:3627, P300:3762 |
| Visão por departamento | RPC de ranking com regra: cada um vê o próprio departamento, gestor vê os que lidera | P300:3319 |
| Entrada de evento entre sistemas | Evento assinado (HMAC com carimbo de tempo, falha fechada), segredo por sistema em variável de ambiente; há nome de variável de segredo em P300:4362 (valor não aparece) | P300:4362, P300:4748, P300:4940 |
| Chaves de API antigas | Tela "Chaves de API" do Task Gifts serve a uma API de tarefas que não existe mais; será removida | P300:4749 |
| Google Workspace, login | Não encontrado nesta parte | — |



## 1. Respostas a perguntas em aberto

### Consolidado

| Pergunta | O material responde? | Resposta | Evidência |
|---|---|---|---|
| **Q23 Estoque** | Em parte | Tempo-padrão já fixado: aceite 15 min (RN-35); recebimento 4 h; triagem 8 h; expedição 24 h; estoque sem pedido 30 dias (RB-108). Meta de divergência até 2% ao mês. Contagem cega diária de 10 volumes. O painel tirou "60 dias"; o manual usa 30 | 05:213-214; J:1788, J:1799, J:1824; 04:398, 04:371 |
| **Q24 Gravação** | Em parte | Perda aceita 2% (RN-13) — o Fast grava 5% [DEFEITO]. Laser 24 h; manuseio 8 h. Primeira peça em toda O.S. (DD-39). O relógio começa com O.S. aceita e material liberado pela triagem. Aceitar O.S. em 4 h e agendar em 1 dia útil são propostas. Causa do erro em categorias: não encontrada | 04:419, 04:431; J:1972, J:1997, J:1913-1914; TKC:339, TKC:346 |
| **Q25 Logística** | Em parte | Atrasado = passou da data prometida; risco = previsão da transportadora cai depois da data prometida; parado = mais de 48 h. Atraso em dias úteis. Metas propostas: 94–95% no prazo, peso até 5%, frete mais barato em 85%. Data-limite de despacho definida pela Logística em 1 dia útil | 04:802, 04:350; P200:1848-1862; J:2325, J:2343; TKC:335 |
| **Q27 Sentinela e Visão** | Quase nada | Sentinela registra telas e teclas (C:163). Matriz de acesso: só Diretoria. Termo de ciência antes de registrar leituras. O legado manda relatório diário às 19h com "nota abaixo de 60". Classificação de alerta: não encontrada | C:163; GA:467; 05:181; P200:2724-2742 |
| **Q28 Sistemas** | Em parte | O plano descreve painéis de SLA, atrasos, exceções de robô, adoção por sistema e saúde da malha de eventos — todos parciais. Casos reais para o painel: rotina do Fast com erro por 2 meses e auditoria dizendo "íntegro"; 52 checagens de saúde sem dono; fila que marca "morto" após 5 falhas | P200:3234-3362; J:1943, J:2172; APE:111-117 |
| **Q36 Previsões** | Em parte | Linha de base de prazo: mediana de 15–16 dias corridos; 30% dos pedidos com 21 dias ou mais; gravadora externa 3 dias úteis. Prazo padrão ao cliente 21–30 dias. Padrão honesto do Task Gifts: menos de 10 dias úteis de amostra = "sem histórico". Volume real por mês: não medido | 03:366-368; ORG:230; P300:3335; APE:569 |
| **Q40 Produtividade** | Sim, em boa parte | Base comum: tarefas atribuídas concluídas no prazo, em horas úteis; tarefa criada para si não conta; férias e feriado não contam como atraso. Entrega por função: tabela da seção 0-B. Hoje sem dado | P300:2813, P300:4096, P300:3380; 04 (S0.4) |
| **Q41 Comparação** | Sim — e conflita | O ecossistema já compara pessoas: ranking de vendas no Champions (conta na formalização, RN-25) e ranking, liga e desconto de pontos no Task Gifts. O Promo 360 decidiu "sem lista do melhor ao pior" (mais recente). Convivem se o ranking ficar como jogo fora do painel | 03:203; P300:3315-3320; TKC:291 |
| **Q42 Cruzamento** | Em parte | A tarefa tem hora de início, de conclusão e de mudança de status; não há tempo gasto por tarefa. Cruzamento já decidido: ausência do DP tira o dia da conta de atraso. Ponto duplicado entre Sentinela e DP | MPT:50, MPT:232; P300:3380; P200:70 |
| **Q45 Frete interno × externo** | Sim — diverge do painel | Uso real: "interno" = corrida Lalamove em São Paulo, entre endereços da Promo; "externo" = transportadora; "PRÓPRIO" = sem transportadora na nota. O manual divide ainda em frete de entrada e de saída | J:1557, J:1597, J:2200; APE:460; 03:228-229 |
| **Q46 Dono do frete interno** | Confirma a falta | Nenhum sistema registra saída de veículo próprio. O dono natural é o Loggi (inferência dos leitores). Carteira pré-paga da Lalamove está fora de sistema | P200:55, P200:1816-1830; J:2470, J:2477; MPT:251 |
| **Q47 Piso de margem** | Sim, em parte | Abaixo de 2× o custo: aviso ao Coordenador Comercial, não bloqueio (DD-150, 14/12/2026). Markup padrão ×2,15; sugerido ×2,50. Os 2,2× são do regulamento de carteira de 2025 | 04:216, 04:218; 03:166, 03:174-192 |
| **Q48 Rateio do frete** | Em parte | Quando a cotação junta pedidos: rateio pelo valor de cada item (V5-16). Regra geral: "sem decisão" (FA-12). Comissão é sobre a venda sem frete (RN-01) | 03:270, 03:330; J:2477 |
| **Q50 Administração** | Sim (molde) | Administrador parcial já desenhado: ver seção 0-C | GA:404-411 |

**Seção 6 "Não verificado" do MELHORIAS.**

| Item | O que o material diz | Evidência |
|---|---|---|
| Campos nos sistemas donos | Não, na maioria. Champions não recebe status de produção; Fast registra perda mas não a causa em categorias; Estoki registra divergência só de quantidade; tarefas com modelo pronto e sem uso | 03:141; J:1975; APE:297-298; MPT:170 |
| Custo de hospedagem e IA | Não encontrado | — |
| Câmeras por posto | Não encontrado. Só o desenho: câmera geral por setor e por bancada ou máquina | 04:368 |
| Onde nasce o motivo de perda | Champions (funil, coluna Perdido; lista Valor, Prazo, Atendimento, Desistiu; hoje opcional). Antes do envio, também no Gifts | 03:172; 04:225; PLANO:991-995 |
| Onde nascem as revisões de layout | Promo Design (versões numeradas, motivo de lista fixa, contador de rodadas — RN-23) | 03:167-168; 04:247 |
| Data do evento do cliente | **Não existe como campo.** Existe o tipo de pedido "evento" e a data-limite de despacho (P19, [A CONSTRUIR]) | 03:205; PLANO:822 |
| Referência de mercado | O manual traz metas internas do processo de orçamento (v1.4) e linhas de base do Bitrix | 04:220, 04:170 |
| Limites de alerta são propostas | Vários já têm número com dono: ver seção 2 | — |

**Seção 4 "Pontos legais" do MELHORIAS.**

| Ponto | O que o material diz | Evidência |
|---|---|---|
| Termo de ciência | Regra geral: termo antes de registrar leituras (RN-36). Em outros trechos a RN-36 é citada como "nada se apaga, registro só de inclusão". Conferir o texto no anexo de regras (fora desta frente) | 05:181; GA:467; APE:18; J:2534 |
| Reconhecimento facial | Não encontrado nesta frente | — |
| Tempo fora do setor | Desenho do dono liga "detecção de ausência" ao painel de produtividade e usa uniforme por setor. Câmera no acesso aos banheiros: pendência jurídica. Ocorrência interna é histórico no DP, "não punição automática" | 04:367-368, 04:371 |
| Motivo do atestado | Fluxo: aviso → digitalização → validação manual do DP → ajuste do ponto. Nada sobre diagnóstico | 04:557 |
| Leitura de e-mail | Formalização só por e-mail corporativo (RN-24); toda interação fica no Singu para sempre (DD-45) | 03:203, 03:151 |
| Captura de digitação e tela | O legado faz: lê sites e texto digitado, manda a IA externa, PDF público por link (FA-48). O Sentinela novo registra telas e teclas | 04:558; C:163 |
| WhatsApp pessoal | Rotina de TI: nenhum celular pessoal ligado aos sistemas | 04:539 |
| Gravação de ligações | Voz guardada para sempre (DD-101). Áudio como prova de advertência só depois de validar com o jurídico | 04:146, 04:537 |
| Cobrança fora do expediente | Aviso interno fora do expediente fica para a próxima hora útil, salvo urgente. Cliente: transacional 7h–21h; marketing seg–sex 8h–18h (RN-17) | TKC:287; 05:185; P300:4392 |
| Base legal | Não encontrado. Não há análise trabalhista sobre tirar ponto ou ranquear | P300:1527-1531 |
| Acesso fora do horário | Não encontrado como regra. Vínculo dos vendedores (CLT → PJ) pendente, o que afeta ponto | 05:78 |
| Avaria no transporte | Só prazos de contrato: Total Express 15 dias corridos e 90 de extravio; SPOT 7 dias úteis. Os "10 dias e 1 ano" não aparecem | 04:341; 03:312 |
| Impostos | Conflito aberto de modo fiscal (RN-18 × plano-D16). NF de transporte = ¼ do valor. Consulta ao contador pronta e não enviada | 03:201; J:2218-2244; LP:86 |
| Advertência com prova de câmera | Desenho do dono: advertência verbal → escrita → suspensão, com prova do Visão ou do Sentinela e ciência no DP. A Q43 aprovou "sem advertência automática" — compatível, desde que a advertência siga manual | 04:537; MD:44 |


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


| Pergunta | O que esta parte responde | Regra | Evidência |
|---|---|---|---|
| Q23 (Estoque) | Parcial. Dá os eventos e tempos: recebimento 4 h, triagem 8 h, divergência até 2%/mês, contagem cega de 10 volumes/dia, achar pedido em 10 s. Reserva de estoque ainda não existe. | plano-D51, RN-33/35 | 03:235-251 |
| Q24 (Gravação) | Parcial. Filas Programada/Urgente/Diária; ~650 ordens; 50 postos em 15 tipos; perdas até 2%; laser 24 h; status "pausada" existe; primeira peça a construir; prazo por técnica 3/5/10/15 dias. | RN-13, DD-39, plano-D51 | 03:252-253; 03:174-192 |
| Q25 (Logística) | Parcial. Definições prontas: "atrasado" e "parado"; avisos propostos (atraso ≥1 dia → vendedor; parada ≥3 dias → Coord. Logística; fatura com diferença >R$ 500 → Financeiro); só Rodonaves e Melhor Envio rastreiam sozinhos; ~80% dos envios Melhor Envio com peso divergente. | DD-13, DD-66, V5-16 | 03:273; 03:288; 03:309-310 |
| Q27 (Sentinela e Visão) | Não tratado nesta parte, salvo: alerta do Sentinela no n8n torna PDF público (N-16). | — | 03:449 |
| Q28 (Sistemas) | Parcial. O manual dá o estado de construção por passo e os riscos de arquitetura (FA) por passo; servem de base para o painel Sistemas. | — | 03:65-102; 03:141 |
| Q36 (previsões) | Parcial. Há linha de base para prever prazo: mediana 15–16 dias corridos, 30% ≥21 dias; gravadora externa mediana 3 dias úteis. Marcado como não medido nos sistemas novos. | DD-154 | 03:366-368 |
| Q40 (como medir produtividade) | Parcial. O manual mede entrega por prazo de tarefa (régua de 5 degraus) e por regra gatilho → tarefa; ocorrência interna vai ao DP V3 como histórico, não punição. | RN-16 | 03:388; 03:237-245 |
| Q41 (comparação entre pessoas) | Parcial. Meta e ranking de vendas contam na data da formalização. Nada sobre ranking fora do comercial. | RN-25 | 03:203 |
| Q42 (cruzamento) | Não encontrado nesta parte. | — | — |
| Q45 (frete externo × interno) | Parcial. O manual só descreve frete pago a terceiros: transportadora, Melhor Envio e corrida Lalamove. Não descreve veículo próprio. A divisão do manual é outra: frete de ENTRADA (fornecedor → Promo, P26–P27) e de SAÍDA (Promo → cliente, P35–P39). | DD-13, DD-66 | 03:228-229; 03:270 |
| Q46 (frete interno sem dono) | Parcial. Nenhum registro de veículo próprio. Corrida urbana é do Lalamove (7.740 corridas, ~400/mês, R$ 536 mil de set/2024 a mar/2026). Recarga e pagamento a motorista de aplicativo viram pedido de pagamento ao Finance. (inferência) O "frete interno" do painel pode ser, na prática, a corrida urbana de terceiros, que já tem dono: Lalamove + Finance. | — | 03:228-229; 03:328 |
| Q47 (piso de margem) | Responde em parte. Margem mínima = 2× o custo; abaixo disso é AVISO, não bloqueio; vendedor não vê custo. Markup padrão 115% (×2,15); sugerido ×2,50. Cobertura de férias: margem ≥2,2×. Gravação: mínimo R$ 1,50/peça. | DD-150, DD-56 | 03:166; 03:174-192; 03:150 |
| Q48 (rateio do frete) | Responde em parte. Quando uma cotação junta pedidos, o frete é rateado pelo VALOR de cada item. Comissão: base sem frete. | V5-16, RN-01 | 03:270; 03:330 |
| Q50 (quem entra na administração) | Não encontrado nesta parte. | — | — |

**Seção 6 "Não verificado" (MD:243-249):**

| Item | O que esta parte diz | Evidência |
|---|---|---|
| Campos nos sistemas donos (MD:243) | Confirma o risco para a jornada: o Champions não recebe status de produção; a aprovação da triagem não muda status; primeira peça e START/STOP do manuseio não existem. Fast "causa do erro" e "tempo padrão": não encontrado nesta parte. | 03:141; 03:250; 03:253; 03:255 |
| Custo de hospedagem e IA (MD:244) | Não encontrado. | — |
| Câmeras por posto (MD:245) | Não encontrado. | — |
| Onde nascem motivo de perda, revisões de layout e data do evento (MD:246) | **Motivo de perda:** nasce no Champions (funil `/pipeline`, coluna Perdido e botão "Rejeitar"); lista fechada Valor/Prazo/Atendimento/Desistiu; hoje é opcional (RB-042 torna obrigatório). **Revisões de layout:** nascem no Design (versões numeradas, motivo de correção de lista fixa, contador de rodadas RN-23); o Gifts só espelha o estado do mockup. **Data do evento do cliente:** não encontrado como campo; o que existe é o tipo de pedido "evento", "material de evento" marcado na compra (RB-075) e a DATA-LIMITE DE DESPACHO definida pela Logística em P19. A atribuição "ao Gifts por dedução" não se confirma. | 03:172; 03:974; 03:983; 03:167-168; 03:200; 03:205; 03:1411 |
| Referência de mercado (MD:247) | O manual traz referências internas, não de mercado: metas v1.4 e linha de base do Bitrix. | 03:161; 03:155 |
| Limites iniciais de alerta são propostas (MD:248) | O manual tem números com dono para vários deles (ver S2 e S5). | 03:384; 03:388 |
| Documento só no disco (MD:249) | Fora do escopo desta parte. | — |

**Seção 4 "Pontos legais" (MD:201-218):**

| Ponto | O que esta parte diz | Evidência |
|---|---|---|
| Avaria e prescrição no transporte (MD:216) | O manual dá prazos CONTRATUAIS de transportadora, não o texto da lei: sinistro Total Express em 15 dias corridos / 90 dias, resposta em 3 dias úteis; reclamação SPOT em 7 dias úteis. Os "10 dias e 1 ano" não aparecem nesta parte. | 03:312; 03:249 |
| Cobrança fora do expediente (MD:213) | Mensagem a cliente tem janela: transacional 7h–21h; marketing seg–sex 8h–18h (RN-17). Para cobrança de colaborador fora do horário: não encontrado. | 03:153 |
| Leitura de e-mail corporativo (MD:209) | Toda interação fica no Singu para sempre (DD-45); formalização só por e-mail corporativo do contato (RN-24). Fuxico marca "enviado" sem enviar [DEFEITO]. | 03:151; 03:203; 03:171 |
| Gravação e resumo de ligações (MD:212) | Hello → Singu ainda [A CONSTRUIR]. | 03:151 |
| Tempo fora do setor (MD:207) | Ocorrência interna (OCI) registrada no DP V3 como histórico, não punição. | 03:237-245 |
| Impostos (MD:217) | Conflito aberto de modo fiscal (plano-D16 × RN-18): remessa + venda após entrega × venda na saída. | 03:201; 03:262-266 |
| Demais pontos (termo de ciência, biometria, atestado, Sentinela, WhatsApp pessoal, base legal, acesso fora do horário, reforma) | Não encontrado nesta parte. | — |


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


| Pergunta | A parte responde? | O que diz | Evidência |
|---|---|---|---|
| **Q23 Estoque** | Em parte | O manual já tem o "tempo normal da etapa": recebimento 4 h, triagem 8 h, expedição 24 h, estoque sem pedido 30 dias (RB-108; plano-D51; DD-159 de 21/12/2026). Aceite em 15 min e 1 h (RN-35, RB-107). Triagem por amostragem AQL, repescagem até 4. | J:1799, J:1788, J:1876, J:1825, J:1840 |
| **Q24 Gravação** | Em parte | Perda aceita 2 % (RN-13; o código do Fast usa 5 % — FA-50). Primeira peça em toda O.S. (DD-39/40), com motivo de reprovação (RB-114). "Atrasado" = venceu o fim previsto. Relógio começa com O.S. aceita ("Na fila") e material liberado ("No jeito" por `triagem.ok`). Manuseio 8 h. | J:1972, J:1997, J:1989, J:1974, J:1913-1914, J:2059 |
| **Q25 Logística** | Em parte | Faixas Normal/Risco/Atrasado pela data prevista (RB-136). Atraso conta em dias úteis (o n8n contava em corridos: defeito). Data-limite de despacho nasce do pedido formalizado (RB-086, R-14). Reentrega RN-14. Entrega multidestino sem sistema (FA-51). | J:2325, J:2343, J:1667, J:2373, J:2378 |
| **Q28 Sistemas** | Em parte | Casos reais para o painel: crons do Fast com erro 401 por 2 meses com auditoria dizendo "íntegro"; Frenet 401 em 122 checagens sem dono; gateway Rodonaves fora em 28 checagens; renovação do token Bling falha sem avisar ninguém. | J:1943, J:2172, J:2334, J:2194 |
| **Q40 Produtividade** | Em parte | As regras de tarefa dão a "entrega" de cada função com prazo (S0.4). | J:1508-1510, J:1788-1789, J:1835, J:2064, J:2110 |
| **Q45 Frete interno × externo** | **Sim — e diverge do painel** | No legado, "interno" = corrida urbana em São Paulo pela Lalamove ("Interno São Paulo (Lalamove)"); "externo" = transportadora. Existe um terceiro valor: frete "PRÓPRIO", gravado na NF quando não há transportadora. | J:1557, J:1597, J:2200, J:2203 |
| **Q46 Dono do frete interno** | Não | Nenhum sistema citado para veículo próprio. O pedido de pagamento da Logística cobre "frete, corrida, bônus, reembolso" (RB-093). Carteira pré-paga da Lalamove está fora de sistema. | J:2470, J:2477 |
| **Q47 Piso de margem** | Não | não encontrado nesta parte | — |
| **Q48 Rateio do frete** | Não (confirma que falta) | "Rateio sem decisão" (FA-12); "frete e rateio só no painel" da VPS (FA-26). O cartão RB-146 prevê centro de custo por negócio e por item. | J:2477, J:1681, J:2472 |
| Q27, Q36, Q41, Q42, Q50 | Não | não encontrado nesta parte | — |

**Seção 6 "Não verificado":**

| Item | O que a parte mostra | Evidência |
|---|---|---|
| Fast registra causa do erro e tempo padrão? | Perdas: registro existe (`production_losses`), a regra não. Motivo de reprovação da primeira peça: cartão RB-114, [A CONSTRUIR]. Tempo previsto: `fim_previsto` vai para a tarefa quando a ordem ganha máquina e horário. Causa do erro em 5 categorias (arte, operação, produto, gravadora, informação): **não encontrado**. | J:1975, J:1989, J:1922 |
| Onde nasce a data do evento do cliente? | "Material de evento marcado na compra" (Supply, RB-075) e "material de evento escrito no pedido" (regra do Bitrix). Data do evento como campo: **não encontrado nesta parte**. | J:1411, J:2665 |
| Motivo de perda e revisões de layout | 6 motivos padronizados de correção de layout no legado (RB1-B01/B02). Motivo de perda: não encontrado nesta parte. | J:2661 |
| Classificação de alerta no Sentinela e no Visão | não encontrado nesta parte | — |

**Seção 4 "Pontos legais":**

| Ponto | O que a parte mostra | Evidência |
|---|---|---|
| Impostos | Natureza da operação depende de empresa emissora × UF × modo fiscal, a homologar com o contador; enquanto o conflito RN-18 × plano-D16 estiver aberto, a emissão não é automática. Modelo "fatura em RR, despacha em SP" já teve mercadoria retida (FA-11). | J:2218, J:2238, J:2244, J:2287 |
| Avaria no transporte | Extravio Rodonaves (códigos 80–85) e peça com defeito "só na prática" (FA-29). Prazos legais: não encontrado. | J:2555 |
| Cobrança / mensagem fora do expediente | Para o cliente: só pelo Zapp, modelo aprovado, janela e opt-out (trava-K3). Para colaborador: não encontrado nesta parte. | J:2269, J:2415 |
| Termo de ciência (RN-36) | Nesta parte a RN-36 aparece ligada a "nada é excluído; histórico permanente" (J:2534). Não confirma o sentido usado no Promo 360 — conferir na fonte das RN. | J:2534 |



#### ▸ Departamentos (04, inteiro)


| Pergunta | O que esta parte responde | Evidência |
|---|---|---|
| Q45 — frete externo e interno | **Interno** = movimentação entre endereços da Promo (fornecedor, gravadora parceira, depósito, expedição), feita por corrida Lalamove em SP. **Externo** = transportadora até o cliente, cuidado pela Logística/Loggi. Compra CIF ou FOB tem sempre destino num endereço da Promo; "não existe entrega direta ao cliente" (o nome "interno/externo" com essa divisão é do legado Bitrix) | 04:303, 04:338, 04:340 |
| Q46 — frete interno sem sistema dono | Tem dono: **Lalamove V2, chamado pelo Loggi** (DD-12), [CONSTRUÍDO, SEM TESTE]; a ligação Loggi → Lalamove está [A CONSTRUIR]. Custo real da corrida = cotação + urgência + espera + ajudante + cancelamento + pedágio. Veículo próprio: não encontrado nesta parte | 04:340, 04:352, 04:667-669 |
| Q47 — piso de margem | O manual tem dois números: margem abaixo de **2× o custo** gera aviso ao Coordenador Comercial, sem bloquear (DD-150, 14/12); e **≥ 2,2×** no regulamento de carteira de 2025 (para dividir venda em férias). O mais recente é o DD-150 | 04:216, 04:218 |
| Q48 — rateio do frete | Regra de rateio: **não encontrada nesta parte.** O que há: comissão é % sobre a venda **sem frete** (RN-02); política de frete é configurável (DD-153); toda cotação de saída é aprovada pela Gestão Administrativa (DD-13); no orçamento, CIF = frete grátis | 04:216, 04:341, 04:795 |
| Q40, Q41, Q42 (produtividade, comparação, cruzamento) | O manual já dá a régua por função (S0.4) e o desenho do dono para o cruzamento: uniforme por setor + câmera por bancada + "detecção de ausência ligada ao painel de produtividade" + START/STOP por tarefa no Manuseio. Advertência sempre com prova e nunca automática | 04:367-368, 04:439, 04:537, 04:371 |
| Q23, Q24, Q25, Q27, Q28, Q36, Q50 | Nada encontrado nesta parte | — |

**Itens da seção 6 de MELHORIAS-E-DECISOES ("Não verificado"):**

| Item | O que esta parte diz | Evidência |
|---|---|---|
| Onde nasce o **motivo de perda** | No **Champions** (/pipeline, desde 02/12), [PARCIAL] e opcional. Não é no Gifts. O alvo é motivo obrigatório: Valor, Prazo, Atendimento, Desistiu da compra | 04:225, 04:214 |
| Onde nascem as **revisões de layout** | No **Design** (Criação), não no Gifts. Rodadas sem limite (RN-23), cada uma reinicia o prazo, e vira relatório de retrabalho por vendedor e por cliente. Fila e prazo [A CONSTRUIR] | 04:247, 04:256 |
| Onde nasce a **data do evento** | Não encontrado. O que existe é a **data-limite de despacho**, uma só por pedido, definida pela Logística e cujo dono é o Champions; [A CONSTRUIR] | 04:336, 04:975, 04:1149 |
| **Causa do erro** no Fast | Fast tem "Pausado" com motivo e "Retrabalho" como exceção; campo de causa estruturado: não encontrado. Aviso de perda [A CONSTRUIR] | 04:419, 04:425, 04:431 |
| **Tempo padrão** no Fast | Não encontrado. Só há "tempo de criação padrão 15 min", que é do Design. Capacidade por posto [A CONSTRUIR] | 04:239, 04:422 |
| Quantas câmeras por posto | Não encontrado; só a regra "geral por setor e por bancada ou máquina" | 04:368 |

**Itens da seção 4 ("Pontos legais"):**

| Ponto | O que esta parte diz | Evidência |
|---|---|---|
| Termo de ciência (RN-36) | É **pré-condição** para qualquer medida disciplinar com prova de câmera ou computador | 04:537 |
| Captura de digitação no Sentinela | Fluxo n8n "SENTINELA" **ativo** lê os sites e **o texto digitado**, manda a uma IA externa, dá nota de 0 a 100 e gera PDF aberto por link. O manual marca como dependente de decisão de LGPD do dono (FA-48) | 04:558, 04:1079, 04:1204 |
| Tempo fora do setor | Desenho do dono liga câmera ao painel de produtividade; registro de ocorrência é histórico, "não punição automática" | 04:368, 04:371 |
| Câmera em banheiro | Não entra como regra: pendência jurídica | 04:368 |
| Áudio | Só depois de validar com o jurídico | 04:537 |
| Motivo do atestado | Fluxo é aviso → digitalização → validação manual pelo DP → ajuste manual do ponto. Campo "motivo": não encontrado | 04:557 |
| Reconhecimento facial | Não encontrado nesta parte | — |
| Pedido de titular (LGPD) | Entra pelo Singu, resposta em 15 dias; nada é apagado (DD-155) | 04:539 |


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


Só as que esta parte toca.

| Pergunta | A parte responde? | Regra / texto | Evidência |
|---|---|---|---|
| **Q23 (Estoque)** | **Em parte.** Dá o "tempo normal da etapa" que o painel pede | aceite da remessa **15 min** (RN-35); conferência **4 h úteis**; triagem e CQ **8 h úteis**; OCF ao fornecedor **4 h úteis**; expedição **24 h** (DD-159, 21/12/2026). Colunas dos três quadros do Estoki | TKC:318, 342-344, 348; APE:425-449 |
| **Q24 (Gravação)** | **Em parte.** | aceitar ou devolver O.S. **4 h úteis**; agendar **1 dia útil**; manuseio **8 h úteis**. "No jeito" = material disponível depois de `triagem.ok` — bate com "o relógio começa com arte aprovada e material liberado". Perdas: acima de 2 % o gravador repõe ou abate; ajustada − perdas < pedido → pausado e reposição. Agenda por máquina existe; causa do erro: **não encontrado** | TKC:339, 346-347; APE:404-409 |
| **Q25 (Logística)** | **Em parte.** | data-limite de despacho definida em 1 dia útil; rastreio a cada 2 h; faixas normal / risco / atrasado; "CT-e × cotação" (frete cotado contra cobrado); expedição em 24 h | TKC:335, 348; APE:462, 464 |
| **Q27 (Sentinela e Visão)** | **Não.** Só diz que Visão não tem quadro de tarefas e o Sentinela tem um quadro genérico sem dado | — | TKC:67, 70 |
| **Q28 (Sistemas)** | **Em parte.** | fila de saída com nova tentativa e "morto" após 5 falhas, com alerta; visão `evento_fila_saude`; "painel de exceções por quadro"; Design, Fast e Estoki têm 0 rotinas agendadas | APE:111-112, 117, 130, 133; MPT:115 |
| **Q36 (previsões)** | **Não.** Único dado: "o volume real de pedidos por mês é NÃO MEDIDO" | — | APE:569 |
| **Q40 (como medir produtividade)** | **Em parte.** Confirma a base comum por tarefas e dá a entrega por função | eventos `tarefa.concluida` com atraso em horas úteis e origem; lista "o que sobra para gente" por fase e por papel; Task Gifts pontua conclusão no prazo | MPT:102, 152; APE:556-586; TKC:291 |
| **Q41 (comparação entre pessoas)** | **Toca.** O manual mantém pontuação por tarefa no Task Gifts (gamificação) — ver S5 item 6 | "concluída no prazo soma; atrasada perde pontos por dia… concluída antes do prazo dá bônus" | TKC:291 |
| **Q42 (o que o cruzamento mostra)** | **Em parte.** A trilha "tarefas" tem carimbos de hora | `iniciada_em`, `concluida_em`, `status_mudou_em`, histórico com autor; **não há** controle de tempo gasto por tarefa | MPT:50, 79, 232 |
| **Q45 (frete externo × interno)** | **Toca e diverge.** No manual, coleta "interna" = corrida do **Lalamove**; e "frete PRÓPRIO" = pedido sem transportadora | "Transportadora: agenda pela API…; interna: `pedir_corrida` no Lalamove"; "só gravam 'frete PRÓPRIO' quando não há transportadora" | APE:460, 447 |
| **Q46 (dono do frete interno)** | **Confirma o gap.** Nenhum sistema registra saída de veículo próprio nesta parte. Há só o campo `recurso_id` da tarefa ("máquina, sala, veículo"), sem tela nem lógica | — | TKC:155; MPT:251 |
| **Q47 (piso de margem)** | **Não.** Só existe "desconto acima da alçada" (valor da alçada não está nesta parte) | — | TKC:328 |
| **Q48 (rateio do frete)** | **Não.** Vizinho: NF de transporte com valor = ¼ do valor (DD-30) | — | APE:242; PBS:486 |
| **Q50 (quem entra na administração)** | **Dá o padrão do manual:** quem edita regra é o coordenador do time dono e a TI; regra sensível só liga com 2ª aprovação (proposta); toda mudança grava quem mudou e por quê | — | TKC:192; APE:93-95 |
| **Seção 6 — "cada sistema dono já registra os campos?"** | **Em parte, pelo estado declarado.** Fast registra perdas (regra não); Estoki registra divergência só de quantidade; tarefas: modelo pronto e sem uso | — | APE:297-298; MPT:170 |
| **Seção 6 — onde nasce o motivo de perda** | **Responde.** Nos dois: Champions (coluna Perdido do funil, motivo obrigatório, [PARCIAL]) e Gifts (lista Valor, Prazo, Atendimento, Desistiu). Como "Gifts monta → Champions acompanha", a perda depois do envio nasce no **Champions** (inferência) | — | APE:328; PBS:88, 159 |
| **Seção 6 — onde nascem as revisões de layout** | **Responde.** Quadro Orçamentos do Gifts (coluna "Correção de layout", motivo obrigatório) e quadro Criação do **Design**. Contagem de rodadas: não encontrado | — | APE:353, 363-368; PBS:155 |
| **Seção 6 — data do evento do cliente** | **Não encontrado.** A parte só tem "data-limite do pedido", "data-limite de entrega" (Champions) e "data-limite de despacho" (Loggi), mais a etiqueta "Evento" | — | TKC:152, 280, 335 |
| **Seção 4 — termo de ciência (RN-36)** | **Diverge na referência.** Nesta parte, RN-36 é "tudo fica registrado sem poder apagar" — ver S5 item 9 | — | APE:18, 135-137 |
| **Seção 4 — cobrança fora do expediente** | **Responde para aviso interno.** "Aviso fora do expediente do colaborador fica para a próxima hora útil, exceto para o que é urgente"; a janela RN-17 é a do cliente | — | TKC:287 |
| **Seção 4 — impostos** | **Toca.** O legado tinha o funil "Impostos a Vencer"; natureza da operação depende de tabela homologada com o contador | — | PBS:594; APE:235 |

Sem resposta nesta parte: custo de hospedagem e IA; câmeras por posto; reconhecimento facial; motivo do atestado;
leitura de e-mail; captura de tela e digitação; WhatsApp pessoal; gravação de ligações; avaria e prescrição.



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


| Pergunta / item | A parte responde? | O que diz | Evidência |
|---|---|---|---|
| **Q24 (Gravação)** | Em parte | Dá a estrutura real: um quadro com raia por máquina; relógio começa com `triagem.ok` (material liberado) e O.S. aceita; START/STOP por O.S.; motivo de atraso, retrabalho ou cancelamento; perdas com categoria e foto; limite de perda 2% (RN-13; o código do Fast usa 5%); 1ª peça com aprovador e hora. Tudo a construir ou parcial. | PLANO:1444, PLANO:1490-1496, PLANO:1523-1528, PLANO:1507 |
| **Q23 (Estoque)** | Pouco | "Alertas diários de estoque (mínimo, vencimento, gargalo) sem tarefa"; reserva e etiqueta do estoque de presentes sem tarefa; prazos do plano-D51 pendentes. Detalhe no bloco B4 (outra parte). | PLANO:54 |
| **Q25 (Logística)** | Pouco | "Fretes internos (transporte próprio) sem tarefa"; alçada de pagamento de frete NÃO VERIFICADA; limites de aviso de frete são proposta. Detalhe no bloco B4. | PLANO:55-56 |
| **Q27 (Sentinela e Visão)** | Pouco | O legado tinha "bot do Bitrix24 no relatório diário (n8n 246/247)" e "SPA 1276 Rotina/Backup"; ponto duplicado com o DP V3 (decidir dono). | PLANO:70 |
| **Q28 (Sistemas)** | Em parte | O motor terá registro de execução de robôs, execuções "mortas", validação de contrato de evento (modos avisar/exigir) e fila de integração com reprocessamento — matéria-prima do painel Sistemas. "Registro de execução, SLA, adoção e saúde" ficam nas etapas E-01..E-08 (outra parte). | PLANO:45, PLANO:299, PLANO:323, PLANO:1219 |
| **Q40 (como medir produtividade)** | Em parte | A base comum do painel Pessoas (tarefas concluídas, no prazo, atrasadas, retrabalho, quem delega para quem) **depende do bloco A**, que não está construído. Regra do motor: tarefa criada para si mesmo é "própria" e não pontua; a recebida de outro é "atribuída" e pontua. Tempo gasto é opcional e sem efeito em pontos. Cada função tem entrega com prazo definido (ver S0.2 e S2). | PLANO:149, PLANO:161, PLANO:86 |
| **Q41 (comparação entre pessoas)** | Em parte (contra) | O legado e o plano têm ranking: BizProc 4758 "ranking"; metas, ranking, premiação diária/semanal, bolão e campeonato do Comercial; pontuação de tarefas no Task Gifts (bloco C). Ver S5. | PLANO:397, PLANO:917, PLANO:22 |
| **Q42 (o que o cruzamento mostra)** | Em parte | A trilha "tarefas" da linha do dia terá: histórico da tarefa com autor (criada, movida, concluída), START/STOP da O.S. por técnico e máquina, agenda por recurso (início e fim previstos) e decisões com data. | PLANO:149, PLANO:154, PLANO:1496, PLANO:545 |
| **Q45 (frete externo × interno)** | Indício | A coleta é classificada como "interna SP/externa" na liberação de coleta; e a cobertura fala em "fretes internos (transporte próprio)". Coerente com a leitura do painel. | PLANO:1394, PLANO:55 |
| **Q46 (dono do frete interno)** | Confirma o gap | "Fretes internos (transporte próprio) sem tarefa" na coluna "fica de fora" do Loggi. Há uma peça candidata: recurso do tipo "veículo" com agenda no motor (raia por veículo na Logística). (inferência: o Loggi é o candidato natural.) | PLANO:55, PLANO:545, PLANO:549 |
| **Q47 (piso de margem)** | **Responde em parte** | Já existe piso escrito: **margem abaixo de 2x exige aprovação do diretor comercial (RN-04)**; desconto acima da alçada exige o coordenador/gestor comercial em 2 h úteis. O limite de desconto diverge: Gifts usa 5%/10% (`approval_required_above`), a jornada fala 15% — a confirmar. | PLANO:423, PLANO:1023-1032 |
| **Q48 (rateio do frete)** | Não | não encontrado. | — |
| **Q50 (quem entra na administração)** | Modelo | O plano propõe para o motor: coordenador configura; regra sensível só vale com 2ª aprovação (Diretora Financeira para dinheiro, diretor para o resto — proposta DEC-19, a confirmar); registro de quem mudou; desfazer em 24 h. | PLANO:224-226 |
| **Q36 (previsões)** | Não | não encontrado. | — |
| **§6 — causa do erro e tempo padrão no Fast** | Em parte | Previstos: motivo de atraso/retrabalho/cancelamento, perdas com categoria, motivo da 1ª peça reprovada, START/STOP. Tempo padrão: não encontrado. Estado: parcial / a construir. | PLANO:1496, PLANO:1512, PLANO:1526 |
| **§6 — onde nasce o motivo de perda** | **Responde** | Em dois lugares: no **Gifts** antes do envio (quadro Orçamentos → "Perdido": Valor, Prazo, Atendimento, Desistiu) e no **Champions** depois do envio (Funil de vendas → "Perdido", com concorrente) e no descarte de lead. Orçamento expirado: motivo "expirado" ou "sem resposta" ainda não está na lista fechada (decisão do dono). | PLANO:991-995, PLANO:773, PLANO:723, PLANO:790, PLANO:1060 |
| **§6 — onde nascem as revisões de layout** | **Responde** | No **Promo Design V2** (rodada `r` do mockup, contador de reprovações por item, RN-23) e, do lado do vendedor, no Gifts (coluna "Correção de layout" com motivo da lista RB1-A05). Não é só no Gifts. | PLANO:250, PLANO:1154, PLANO:991 |
| **§6 — onde nasce a data do evento do cliente** | Não | Só o **tipo** de pedido "evento" e "urgente" no Champions e o "evento abaixo do prazo mínimo". Campo de data do evento: não encontrado. `os.aberta` nem traz o campo de urgência. | PLANO:822, PLANO:872, PLANO:1175 |
| **§4 — Termo de ciência (RN-36)** | Divergência de referência | Aqui "RN-36" aparece como "registro só de inclusão de quem mudou o quê", não como termo de ciência. Conferir no manual qual é o texto da RN-36. | PLANO:224 × MELH:205 |
| **§4 — Cobrança fora do expediente** | Regra a favor | Aviso interno de tarefa fora do expediente fica para a próxima hora útil, exceto urgente; janela de mensagem RN-17 (só implícita). | PLANO:462, PLANO:45 |
| **§4 — Avaria no transporte (prazos)** | Dado diferente | Reclamação à transportadora "antes do prazo da transportadora (ex.: 15 dias corridos)"; ao fornecedor SPOT: 7 dias úteis. O painel fala em 10 dias (não conferido na lei). | PLANO:958, PLANO:952 × MELH:216 |
| **§4 — dados pessoais** | Regras | Trava K4: só dado profissional de decisores; pedido de titular (LGPD) em 15 dias corridos, só depois da DD-108/DD-51; DPO a nomear; consulta Escavador de candidato "sem parecer jurídico". | PLANO:612, PLANO:630, PLANO:59 |



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


| Pergunta | A parte responde? | O que diz | Evidência |
|---|---|---|---|
| **Q23 Estoque** | Parcial | Confirma a opção por "tempo parado por etapa": o Estoki ganha tempos de permanência por etapa (recebimento 4 h, triagem 8 h, expedição 24 h, estoque sem pedido 30 dias). **São proposta: DEC-13/plano-D51 estão pendentes.** Reprovação na triagem tem lista fechada de 9 motivos. Acuracidade vem da contagem cega diária. Tudo a construir; "alertas diários de estoque sem tarefa". | P200:54; 1674–1688; 1721–1752 |
| **Q24 Gravação** | Pouco | B3 fica na outra parte. Aqui: agenda de gravação fica no Fast; os agendamentos de silk do Bitrix são descartados; passagem de turno e rastreabilidade de lote já existem como telas do Fast. | P200:3046; 3390 |
| **Q25 Logística** | Sim, em boa parte | Definições prontas para o painel: risco = 2 dias antes da data prometida; atrasado = dias úteis desde o CT-e acima do prazo cotado; parado = mais de 48 h sem evento; cor normal/risco/atrasado; ocorrências com lista fechada; frete cotado × cobrado (aviso acima de R$ 500; tolerância 10% pendente, Q55). Tudo a construir. **Não há** régua de "data do evento do cliente" nem regra de "data renegociada" nesta parte. | P200:1786–1798; 1848–1910 |
| **Q27 Sentinela e Visão** | Parcial | O desenho prevê: alerta → tarefa; contestação ao chefe imediato; código de resolução do alerta de câmera (falso positivo, duplicado, teste); veredito de detecção (verdadeiro, falso positivo, falso negativo — `event_review_verdict`). Relatório diário do Sentinela às 19h, seg–sex, com **nota abaixo de 60** marcada como urgente. Tudo a construir. "Ponto duplicado com o DP V3 (decidir dono)". | P200:70; 2724–2742 |
| **Q28 Sistemas** | Sim, em boa parte | Bloco E dá os indicadores: saúde da malha de eventos (fila por destino, erros, mortas, idade da mais antiga), alerta em 30 min, incidente repetido 7 dias vira tarefa, alarme "0 mensagens em N horas" (N não definido), 52 health checks sem dono, painel de adoção e de corte do Bitrix. Hoje nenhum fluxo avisa falha. | P200:3013; 3350–3362; 3318 |
| **Q36 Previsões** | Não | Só há previsão operacional: lista de entregas da semana (segunda 07h), contas a pagar e receber da semana (segunda 07h). | P200:1848–1862; 2050–2066 |
| **Q40 Como medir produtividade** | Sim, a base comum | Tarefas concluídas, no prazo e atrasadas saem dos eventos `tarefa.concluida` v2, `tarefa.atrasada` v1 (com `dias_uteis_atraso`), `tarefa.reaberta` v1, com `origem` (regra, atribuída, própria), `tipo`, `sistema_dono` e `dp_colaborador_id`. Entrega por setor = os tipos de tarefa de regra (ex.: `cotar_item`, `criar_layout`, `pagar_fornecedor`, `primeiro_contato`) e os 4 prazos RN-16. Regra do dono embutida: **tarefa própria não conta**. | P200:2786–2831; 2868; 3238 |
| **Q41 Comparação entre pessoas** | Parcial | O plano compara por pontos (Task Gifts), com peso por tipo e multiplicador por cargo, teto diário e extrato contestável. Não define comparação para painel de diretor. Risco de leitura: `task_scores` tem 0 linhas e a pontuação inteira está a construir. | P200:2786–2799; 2864–2893; 2960–2974 |
| **Q42 O que o cruzamento mostra** | Parcial | Cruzamentos que o plano já usa: prova do Sentinela/Visão em medida disciplinar (com termo de ciência prévio e validação jurídica do áudio); relatório semanal de pares recíprocos, reaberturas e prorrogações repetidas; resumo por pessoa e departamento. | P200:2268–2285; 2888; 3260 |
| **Q45 Frete externo × interno** | Confirma a leitura | O plano trata "fretes internos (transporte próprio)" como rotina separada dentro da Logística; os externos são transportadoras (Braspress, Total Express…) e corridas (Lalamove). | P200:1816–1830; 1912–1924 |
| **Q46 Dono do frete interno** | Sim: aponta o Loggi, mas vazio | "Loggi: fretes internos (transporte próprio) **sem tarefa**; alçada de pagamento de frete NÃO VERIFICADA". Ou seja, o processo aparece na rotina da Logística (Loggi), mas não há etapa, evento nem registro de saída do veículo. | P200:55; 1816–1830 |
| **Q47 Piso de margem** | Não com número | Só há: desconto acima de 15% pede aprovação em 2 h úteis (RN-04) e "margem abaixo de 2x" vai ao diretor comercial (RN-04). Piso de margem em % : não encontrado. | P200:2543–2561; 3388 |
| **Q48 Rateio do frete** | Não | Só a regra de peso para cotar: peso unitário × quantidade + 3 kg. Critério de rateio por item: não encontrado. | P200:1832–1846 |
| **Q50 Quem entra na administração** | Parcial | Não nomeia pessoas. Dá o molde: papel sensível com 2ª aprovação (diretoria para administrador), pedido pela Central de Acessos do DP V3, "quebrar o vidro" com aviso ao dono. | P200:2948–2957 |

**Seção 6 "Não verificado":**

| Item | O que a parte traz | Evidência |
|---|---|---|
| Classificação de alerta no Sentinela e no Visão | Existe no desenho (código de resolução; veredito de detecção), **a construir**. | P200:2724–2742 |
| Registro de ocorrências e estágio de cada sistema | Painel de adoção por sistema e quadro "Corte do Bitrix" dão o estágio; quadros "Integrações / Falhas" e "Incidentes de integração" dão as ocorrências. Parcial / a construir. | P200:3015; 3154; 3318; 3352 |
| Causa do erro e tempo padrão no Fast | Não tratado aqui (B3 é da outra parte). | — |
| Os limites iniciais de alerta são propostas | O plano dá números com fonte para vários (ver S2), mas muitos também estão como "proposta". | S2 |
| Em qual sistema nasce o motivo de perda | O quadro Leads do Champions fecha em "Perdido" com "motivo de perda" manual — indica o **Champions** para a perda de lead, não o Gifts. | P200:3217–3219 |

**Seção 4 "Pontos legais":**

| Ponto | O que a parte traz | Evidência |
|---|---|---|
| Termo de ciência (RN-36) | Assinado por cada usuário no dia do corte de cada área; sem termo, a área não é desligada do Bitrix. Medida disciplinar com prova do Sentinela/Visão exige termo de ciência de monitoramento prévio. | P200:3168; 3174; 3178; 2268–2285 |
| Gravação e resumo de ligações por IA | "Jurídico valida uso de áudio" antes de usar como prova. | P200:2268–2285 |
| Cobrança fora do expediente | Aviso interno fora do expediente vai para a próxima hora útil. | P200:2483–2503 |
| Motivo do atestado | Quadro do atestado tem validação manual; prazo de validar "a definir pelo dono". Regra sobre diagnóstico: não encontrado. | P200:2323–2340 |
| Acesso fora do horário | não encontrado | — |
| Avaria e prescrição no transporte | Prazos operacionais citados: sinistro Total Express 15 dias corridos, extravio 90 dias; reclamação SPOT 7 dias úteis. Os prazos legais (10 dias, 1 ano): não encontrado. | P200:1659–1672; 1878–1894 |
| Tempo fora do setor por pessoa | Sem câmera em banheiro: não tratado nesta parte. | — |



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


| Pergunta | A parte responde? | O que diz | Evidência |
|---|---|---|---|
| **Q40** — como medir produtividade | **Parcial.** Dá o molde e a base comum; não dá o conteúdo por cargo | Base comum possível: tarefas concluídas (creditadas e não estornadas), no prazo × atrasadas, número de retrabalhos, abertas em atraso. "Tarefa própria conta à parte e **não entra no índice de desempenho**". Entrega por função = rotinas do cargo (`rotina_cargo:…`), ainda sem nenhuma cadastrada; o conteúdo está nas 16 fichas de cargo do manual | P300:1182, 1571-1576, 1802, 105, 108 |
| **Q41** — comparação entre pessoas | **Toca.** | O ecossistema já prevê comparar pessoas no Task Gifts: ranking por departamento, liga, guerra entre departamentos, índice de alto potencial e selos (3/10/25 ações de PDI). Há também um índice de desigualdade (Gini) dos pontos. O painel Pessoas diz "não existe lista do melhor ao pior" | P300:1951, 1817, 1192-1196, 1588-1594 |
| **Q42** — o que o cruzamento mostra | **Toca.** | Dois sinais prontos para cruzar: (a) pares que criam tarefas um para o outro só para ganhar pontos (regra C-07); (b) tarefa concluída traz hora de conclusão, criador e origem, o que permite conferir contra presença e computador | P300:675, 720 |
| **Q50** — quem entra na área de administração | **Toca, por analogia.** | Padrão já aprovado no desenho: mudar régua que afeta todos exige duas pessoas (quem edita e um diretor diferente que aprova), com trilha de quem, quando e por quê, sem efeito retroativo | P300:1437-1442 |
| Q23, Q24, Q25, Q27, Q28, Q36, Q45, Q46, Q47, Q48 | Não | Nada sobre estoque, gravação, logística, Sentinela, Visão, sistemas, previsões, frete ou margem | — |

#### Seção 6 "Não verificado"

| Item | O que a parte mostra | Evidência |
|---|---|---|
| "Se cada sistema dono já registra os campos que os indicadores exigem" (tarefas) | **Já no contrato 0.15.1 [feito]:** atraso em horas úteis, origem, versão. **A fazer:** criador da tarefa, data de criação, motivo da devolução, número de retrabalhos, situação do aceite | P300:659-668, 673-683, 2063-2071 |
| Histórico disponível | Nenhum: 0 tarefas em produção no Task Gifts | P300:13 |

#### Seção 4 "Pontos legais"

| Ponto legal do Promo 360 | O que a parte traz | Evidência |
|---|---|---|
| Qualquer análise trabalhista ou de LGPD sobre **tirar pontos por atraso**, ranquear ou penalizar | **Nenhuma.** Não há menção a CLT, LGPD, advogado, jurídico ou sindicato nas linhas 1–2533 (busca por termo confirmou, além da leitura) | — |
| Cobrança fora do expediente | Avisos de tarefa "respeitam o horário de expediente"; fim de semana e feriado não descontam ponto | P300:2142, 1472 |
| Decisão automática sobre a pessoa (LGPD art. 20, citado no painel Pessoas) | O desconto é automático, mas há revisão humana: o colaborador contesta a linha, o chefe revisa com prazo, e RH ou direção aprovam o ajuste | P300:1527, 1531 |
| Afastamento | "Férias não descontam" é um dos 6 cenários a ensaiar antes de ligar | P300:1817 |
| Identificação da pessoa | Só pelo cadastro do DP V3, nunca por e-mail | P300:498 |



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


| Pergunta | A parte responde? | O que diz | Evidência |
|---|---|---|---|
| **Q40** — como medir produtividade | Responde em parte (base comum de tarefas) | Definições prontas: taxa de conclusão por pessoa = concluídas ÷ atribuídas no período, só tarefa atribuída por outra pessoa; "começou e não fechou"; taxa no prazo em horas úteis; ritmo real por pessoa por dia útil. Regra transversal: tarefa criada para si mesma não entra em indicador nem em ponto | P300:2813-2814, P300:2799, P300:4096, P300:3330-3335 |
| **Q41** — comparação entre pessoas | Responde: já existe comparação, como **jogo**, no Task Gifts | Ranking por tarefa (por pessoa e por departamento), liga semanal com subida e descida, guerra de departamentos, índice de alto potencial e sucessão. Visibilidade: cada um vê o próprio departamento; gestor vê os que lidera. O Promo 360 decidiu "sem lista do melhor ao pior" — ver S5 | P300:3315-3320, P300:4632, P300:3180, P300:3390 |
| **Q42** — o que o cruzamento mostra | Responde em parte | A tarefa traz `started_at` e `completed_at`, o que permite a trilha "tarefa em andamento" da linha do dia. Já há um cruzamento DP × tarefa decidido: dia de férias, afastamento ou pós-desligamento não conta como atraso | P300:2798, P300:3380 |
| **Q36** — previsões | Toca | O Task Gifts já tem previsão de risco de saída por IA (churn), só para admin e gestor. Padrão de previsão honesta: amostra com menos de 10 dias úteis devolve "sem histórico"; valor fixo só como reserva, com aviso na tela | P300:3420-3428, P300:3335, P300:3350 |
| **Q50** — quem entra na área de administração | Toca | Precedente no ecossistema: configuração de regra e modelo é da coordenação do time dono (ação "Robôs/Configurar" do promo-acessos) ou do administrador; os demais só leem | P300:4156 |
| **Q28** — Sistemas | Toca | Indicadores de saúde que já existem como ideia: "sistemas na versão nova ÷ total" do promo-tarefas; "vigia dos jobs"; painel de saúde com idade do cache; job que falha 12 vezes por dia dispara o vigia | P300:4308, P300:4640, P300:3304 |
| Q23, Q24, Q25, Q27, Q45, Q46, Q47, Q48 | Não | Nada sobre estoque, gravação, logística, Sentinela/Visão, frete ou margem | — |

**Seção 6 "Não verificado" — o que a parte esclarece**

| Item | O que diz | Evidência |
|---|---|---|
| "Se cada sistema dono já registra os campos que os indicadores exigem" (tarefas) | Não, ainda. O WorkItem do front não traz responsável nem origem (só `created_by`); a origem é calculada no banco. Não existe `tarefa_participantes`. Nada entrega aviso de tarefa hoje. Produção com 0 tarefas | P300:2813, P300:2783, P300:2979, P300:13 |
| "Estágio de cada sistema" | promo-tarefas: VERSION 0.15.1 e package.json 0.10.0 (desencontro); CI não roda os testes de banco | P300:4232, P300:4200 |

**Seção 4 "Pontos legais" — o que a parte toca**

| Ponto | O que diz | Evidência |
|---|---|---|
| Cobrança fora do expediente | Aviso de tarefa fora do expediente vai para a próxima hora útil; janela de silêncio por pessoa adia e nunca descarta; só o aviso marcado "urgente" fura o silêncio | P300:2964, P300:2969, P300:4392 |
| Decisão automática sobre a pessoa (inferência: LGPD art. 20) | Débito de pontos por atraso é automático, mas todo lançamento fica em extrato que a pessoa vê e pode contestar (contestação com 2º aprovador); penalidade só pelo servidor e nunca negativa | P300:3315, P300:4768, P300:4932 |
| Dados de ausência | Ninguém perde ponto em dia de férias ou afastamento; ausência vem do DP V3 | P300:3375-3380 |
| Exposição entre colegas | Feed sem título nem cliente; dado de tarefa no churn só para admin/gestor | P300:3215, P300:3425 |
| Termo de ciência, biometria, tempo fora, atestado, e-mail, WhatsApp pessoal | Não encontrado nesta parte | — |



## 2. Regras e decisões do dono que o painel precisa obedecer

### Consolidado — números candidatos a limite de alerta e a definição

| Assunto | Regra | Código | Evidência |
|---|---|---|---|
| 1º contato com o lead | 1 h útil | RN-16 | 05:196-220 |
| Cotação de compra | 8 h úteis | RN-16 | 04:301 |
| Layout (mockup) | 8 h úteis; alertas em 4 h e 8 h; cada correção reinicia | RN-16, RN-23 | 04:243, 04:247 |
| Crédito | 2 h úteis | RN-16 | 04:480 |
| Orçamento por prioridade | 4 h / 24 h / 48 h | DEC-06 | 04:229 |
| Follow-up do orçamento | 4 h, 24 h, 48 h; aviso no 5º dia; para no 7º | plano-D3, DD-151 | 04:224, 04:229 |
| Validade da proposta | 7 dias | RN-05 | 04:216 |
| Lead parado | alerta no 10º dia; volta ao gestor no 15º | RN-20 | 05:196-220 |
| Carteira de quem saiu | redistribuir em 48 h | RN-19 | 05:196-220 |
| Carteira | cliente ativo = compra a cada 6 meses; 20 empresas protegidas; teto 100 por semana | DD-41, DD-152 | 04:216, 04:234 |
| Desconto | vendedor até 10% (ajustável); acima, Coordenador Comercial em 2 h úteis | DD-150 | 04:216 |
| Margem | abaixo de 2× o custo = aviso | DD-150 | 04:216 |
| Meta do closer | R$ 400 mil e 30 pedidos por mês | confirmada 22/12/2026 | 05:70; 04:217 |
| Meta e ranking | contam na data da formalização | RN-25 | 04:216 |
| Formalizado | só "APROVADO" do e-mail corporativo do contato | RN-24 | PLANO:851-856 |
| Comissão | 4%; provisionada na formalização, consolidada em 15 dias; base sem frete | DD-32, RN-01, RN-02 | 05:160; 04:216 |
| Tempo por setor | aceite 15 min; recebimento 4 h; triagem 8 h; laser 24 h; manuseio 8 h; expedição 24 h; estoque sem pedido 30 dias | RN-35, plano-D51, DD-159 | 05:213-214 |
| O.S. fechada | no mesmo dia útil em que o pedido é liberado | DD-65, DD-159 | 04:276 |
| Perda na gravação | até 2% | RN-13 | 04:419 |
| Sobra na compra | +2%; +3% em vidro e porcelana | DD-44 | 04:299 |
| Divergência na triagem | até 2% ao mês | — | 04:398 |
| Tolerâncias de conferência | quantidade ±3%; unitário ±R$ 0,50; total ±R$ 50; atraso até 2 dias | DD-136 | 05:257 |
| Alçada de pagamento | até R$ 5.000 analista; acima só a Diretora Financeira; sem teto | DD-43 | 05:18; LP:28 |
| Alçada de compra | até R$ 2.500 sozinha; até R$ 10.000 coordenador; até R$ 50.000 coordenador + diretor; acima Diretora Financeira | DD-135 | 04:322 |
| Fornecedor | nota 0–100; abaixo de 50 bloqueia; responde em 24 h úteis | DD-137, plano-D53 | 04:303 |
| NF de venda | até 3 dias após a entrega; mais de 3 dias = urgente | R-N1-01 | 04:481, 04:497 |
| Cobrança | vencido 1, 3 e 7 dias; depois inadimplente | — | 04:478 |
| Boleto | 14 dias à vista; até 3x só acima de R$ 5.000; vencido há 15 dias = só antecipado | RN-07 a RN-10 | 04:480 |
| Vale | até 30% do salário, 1 por mês; pede dia 14, recebe dia 15 | RN-15, DD-102 | 04:512 |
| Prazo ao cliente | sem número fixo; política configurável (padrão antigo 21–30 dias) | DD-154 | 04:216; ORG:230 |
| Régua de tarefa | 2 dias antes · hoje · +1 · +2 (direção) · +3 · +10 · +15 · +30 | Parte 5.11 | 05:219 |
| Mensagem ao cliente | transacional 7h–21h; marketing seg–sex 8h–18h | RN-17 | 05:185 |
| Reuniões e relatórios fixos | segunda 07h contas da semana; semanal "entregue sem faturamento"; vendas do dia à direção | DD-42 (todos a construir) | 05:224-236 |
| Dado em um banco só | cada dado tem um dono; ninguém copia | DD-03 | C:26-31 |
| Nada sai do sistema | sem exportar, baixar, copiar ou imprimir | DD-07, DD-97 | LP:42 |
| Histórico | nenhuma interação é apagada | DD-45, DD-155 | LP:20 |


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


| Regra | Número / definição | Painel que usa | Evidência |
|---|---|---|---|
| RN-16 | lead 1 h · cotação 8 h · layout 8 h · crédito 2 h (horas úteis); estourou → "Atrasado" e alerta ao gestor | Visão geral, Comercial, Compras, Financeiro, Pessoas | 03:384 |
| DEC-06 (13/12/2026) | orçamento montado em 4/24/48 h por prioridade | Comercial, Visão geral | 03:161 |
| plano-D3, DD-151 | follow-up 4 h, 24 h, 48 h; aviso no 5º dia; para no 7º; cada toque medido | Comercial, Comunicação | 03:161; 03:171 |
| RN-05, DD-149 | validade da proposta 7 dias, só pode reduzir | Comercial | 03:170 |
| RN-20 | conta parada 15 dias volta ao gestor; alerta no 10º dia | Comercial | 03:150 |
| RN-06 | lead novo é distribuído à mão pelo gestor | Comercial | 03:150 |
| DD-41 | ativo = comprou nos últimos 6 meses; ex-cliente; prospect | Comercial, Visão geral | 03:150 |
| DD-152 | teto de 100 empresas por semana no rodízio | Comercial | 03:150 |
| DD-150 | alçada de desconto padrão 10%; margem abaixo de 2× = aviso, não bloqueio; vendedor não vê custo | Rentabilidade, Comercial | 03:166 |
| DD-56 | markup 115% (×2,15); sugerido ×2,50; mínimo ×2,0 | Rentabilidade | 03:174-192 |
| DD-153 | política de frete configurável pelo Coordenador Comercial; tabela de 05/11/2026 é só rascunho | Rentabilidade, Logística | 03:166 |
| DD-154 | prazo ao cliente sem número fixo; política configurável | Visão geral, Logística | 03:368 |
| RN-07..10, DD-28 | crédito: sinal 30/50/100% caso a caso; boleto 14 dias; 3x só acima de R$ 5.000; vencido ≥15 dias só antecipado; produção só com sinal pago | Financeiro | 03:202; 03:1215 |
| RN-24 | formalização só por e-mail corporativo; "pode fechar" no WhatsApp não vale | Comercial | 03:203; 03:1132 |
| RN-02, RN-25 | comissão nasce na formalização; meta e ranking contam nessa data | Comercial, Pessoas | 03:203 |
| RN-01, DD-143, plano-D10 | comissão 4%, base sem frete, consolida em 15 dias, apura dia 1 | Comercial, Rentabilidade | 03:330 |
| RN-11 | após a compra o cliente não cancela; registrar fase e custo do cancelamento | Visão geral, Rentabilidade | 03:217; 03:335-362 |
| DD-65 (13/12/2026) | O.S. e compra no mesmo dia útil | Compras, Gravação | 03:205; 03:1264 |
| DD-135, DD-146 | alçada de compra em 3 faixas com prazo de 4/12/24 h | Compras | 03:216 |
| DD-137 | nota do fornecedor: pontualidade 30%, qualidade na triagem 25%, preço 20%, rapidez 15%, flexibilidade 10%; abaixo de 50 bloqueia | Compras | 03:216 |
| RN-22 | fornecedor provisório: R$ 5.000, 15 dias | Compras | 03:216 |
| DD-43 | pagamento: analista até R$ 5.000; acima, Diretora Financeira | Financeiro | 03:218 |
| DD-42 | segunda 07h lista de contas a pagar; relatório semanal "entregue sem faturamento" | Financeiro, Visão geral | 03:218; 03:271; 03:386 |
| plano-D51 (proposta) | recebimento 4 h, triagem 8 h, laser 24 h, manuseio 8 h, expedição 24 h | Estoque, Gravação, Logística, Visão geral | 03:235 |
| plano-D53 | ocorrência com fornecedor: resposta em 24 h úteis; 48 h → diretor | Compras, Estoque | 03:250 |
| plano-D55 | baixa por perda: Coord. Logística até R$ 500 | Estoque | 03:235 |
| RN-13 | perdas de gravação até 2% | Gravação | 03:253 |
| RN-23 | rodadas de layout sem limite; contador só informativo | Comercial, Pessoas | 03:168 |
| DD-13, DD-66 | corrida até R$ 150 na Grande SP sem aprovação | Logística | 03:228; 03:313 |
| V5-16 | frete rateado pelo valor de cada item | Rentabilidade | 03:270 |
| Definição | "atrasado" = dias úteis desde o CT-e acima do prazo cotado; "parado" = >48 h sem evento | Logística, Visão geral | 03:309 |
| Régua de tarefa | 2 dias antes → hoje → +1 (coordenador) → +2 (coordenador e diretor) → +3 risco iminente | Pessoas, Visão geral | 03:388 |
| RN-17 | mensagem a cliente: transacional 7h–21h; marketing seg–sex 8h–18h | Comunicação | 03:153 |
| DD-45 | toda interação fica no Singu para sempre | Comunicação | 03:151 |
| DD-88 | toda tarefa tem cópia em "Minhas tarefas" do Zapp | Pessoas | 03:454 |
| C6-D-08 | cada um vê só o seu: vendedor a própria carteira etc. | todos (níveis de acesso) | 03:150 |
| RN-27 | Lux só para coordenador comercial e inteligência | Comercial | 03:149 |
| DD-06 | entrega em várias filiais descartada | Logística | 03:1157 |
| DD-63 | pedido incompleto pode sair parcial | Logística, Estoque | 03:256 |


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


| Regra | Número / definição exata | Painel que usa | Evidência |
|---|---|---|---|
| R-16 | Cotar e comprar em **8 h úteis** | Compras, Visão geral (etapa 4) | J:1412 |
| Legado (aviso) | "Aguardando compra há mais de **24 horas**" | Compras | J:1371 |
| RB-070 / RB2-01 | Compra **+2 %**; vidro e porcelana **+3 %**; vale para gravação externa | Compras, Rentabilidade | J:1408, J:2664 |
| trava-F5 (DD-34) | Fatura-se a quantidade do pedido formalizado; o +2 % é compra, não faturamento | Rentabilidade, Financeiro | J:2220 |
| DD-43 / trava-D5 | Alçada: **até R$ 5.000** analista financeiro; **acima**, só a Diretora Financeira; conta o total da OC e a **soma do dia** do mesmo fornecedor | Financeiro | J:1485, J:1492 |
| DD-43 / trava-D12 | Teto de **R$ 3.000** do Bitrix está **revogado**; não há teto de valor | Financeiro | J:1452, J:1499, J:2653 |
| trava-D6 | Quem pediu não aprova; Compras nunca aprova | Financeiro | J:1486, J:1493 |
| trava-D3/D4 | PIX só na chave cadastrada e validada; titular = CNPJ; troca de chave: **24 h** de espera **e** videochamada gravada | Financeiro, Compras | J:1478-1480, J:1491 |
| trava-D2 | Fornecedor provisório: só na entrega, **até R$ 5.000**, **15 dias** | Compras, Financeiro | J:1481 |
| RN-21 / DD-48 / trava-D7 | Sinal do fabricado **até 50 %**; saldo só depois da triagem aprovada; liso: recebimento conferido; gravação externa: coleta liberada; importadoras (XBZ/SPOT): integral antes | Financeiro, Compras | J:1494, J:1510 |
| RN-34 / trava-D8 | Ocorrência com fornecedor aberta retém o saldo | Financeiro, Compras | J:1495 |
| trava-D10 | Valor pago = valor da parcela, tolerância zero (proposta) | Financeiro | J:1497 |
| DD-43 / trava-K6 | Comprovante ao fornecedor **uma vez só**, pelo Compras; prazo **4 h úteis** (proposta) | Compras | J:1504, J:1509 |
| trava-C6 | Pagamento enviado não se cancela: vira estorno = novo pagamento com a Diretora Financeira | Financeiro | J:2538 |
| DD-39 / DD-40 | Primeira peça aprovada antes do lote, em toda O.S.; cliente aprova junto quando marcado; aprovar em **4 h úteis** (proposta) | Compras, Gravação | J:1565, J:1570 |
| RB1-C08 | Fabricado sob medida: **3 aprovações** antes do lote (tecido, gravação, primeira peça) | Compras | J:2667 |
| Regra 20 | Planejar coleta em **4 h úteis** (proposta) | Logística | J:1608 |
| DD-62 / RB-083 | Compra SPOT **abaixo de R$ 499,99** → a Promo coleta; destino sempre o estoque | Logística, Compras | J:1612, J:2665 |
| DD-30 / trava-F10 | NF de transporte (simples remessa) = **¼** do valor | Financeiro, Logística | J:1654, J:1657 |
| Regra de escolha | Frete: **o mais barato dentro do prazo**; se nenhum atende, tarefa à logística | Logística | J:1655 |
| RB-094 | Lalamove: cancelar só **até 5 min**; corrida **acima de R$ 150** a coordenação aprova; cotação vence em **5 min** | Logística | J:1745, J:1710 |
| DEC-11 | Corridas mínimas do motorista sem aprovação: hoje **50** no código, **100** no Bitrix, **70** no manual — sem número único | Logística | J:1673 |
| RN-35 | Aceite do recebimento em **15 min**; alerta em 15 min e **1 h**; contagem cega diária | Estoque | J:1788, J:1876 |
| plano-D51 / DD-159 (21/12/2026) | Tempo por setor: **recebimento 4 h · triagem 8 h · manuseio 8 h · expedição 24 h** | Estoque, Gravação, Logística, Visão geral (tempo esperado da etapa) | J:1788, J:1824, J:2059, J:2110 |
| RB-108 | Estoque sem pedido: **30 dias** | Estoque | J:1799 |
| Regra 22 / RB-102 | Comunicar OCF ao fornecedor em **4 h úteis**; OCF com prazo **24/48 h** | Compras, Estoque | J:1789, J:1842 |
| RB-100 | Triagem com repescagem **até 4**; 9 motivos de reprovação | Estoque | J:1840, J:2669 |
| RN-33 / trava-O1 / plano-D19 | Material não anda sem bipe; tudo passa pelo estoque (fornecedor não entrega direto na gravadora) | Estoque | J:1781, J:1783 |
| R-07 / trava-O2 | Chegou menos: motorista retido; chegou mais: não finaliza; igual: "100 % auditado" | Estoque | J:1778, J:1782 |
| Regra 25 | Agendar gravação em **1 dia útil** (proposta) | Gravação | J:1922 |
| RN-13 / trava-O4 | Perda aceita **2 %**; acima, o gravador repõe ou abate; ajustada − perdas ≥ pedido, senão lote parado e "Repor peças" | Gravação | J:1972, J:1990 |
| trava-O6 | Uma máquina, um horário | Gravação | J:1917 |
| R-08 / trava-O3 | Contagem menor que o pedido → "não lacre a caixa" | Estoque, Logística | J:2104 |
| R-09 / trava-F2 | NF só com pedido completo e conferido | Financeiro | J:2106 |
| trava-F9 (regras 28–29) | **Portão:** sem `nf.autorizada`, ninguém despacha | Logística, Estoque | J:2224 |
| FI-38 / trava-F8 | Cancelar NF só pelo Faturamento, com motivo; alerta às **20 h** se ainda cancelável | Financeiro | J:2223 |
| trava-F7 | Uma NF por pedido:remessa | Financeiro | J:2222 |
| Regra 14 / RB-086 | Data-limite de despacho nasce do pedido formalizado; é o prazo do despacho | Logística, Visão geral | J:1667, J:2274 |
| RB-136 | Entrega em 3 faixas: **Normal / Risco / Atrasado**, pela data prevista | Logística, Visão geral | J:2325 |
| Definição | Atraso de entrega conta em **dias úteis** | Logística | J:2343 |
| Regra 30 | Pós-venda e envio de NF/boleto em **1 dia útil** após a entrega (proposta) | Comercial, Financeiro | J:2366 |
| DD-42 / RB-142 | Régua de cobrança: **1 dia antes, no dia, atraso de 1, 3, 7, 30 e 60 dias** → inadimplente; inadimplente bloqueia novo crédito | Financeiro | J:2430, J:2674, J:2410 |
| Conciliação | Tolerância **R$ 1,00** (n8n) × **R$ 0,50** (Finance) — decisão do dono pendente; juros **2 % + 0,1 %/dia** | Financeiro | J:2387 |
| Legado | Prazo de **45 dias** para 3 clientes grandes (só no legado) | Financeiro | J:2441 |
| RB-144 | Avisos "contas a pagar e a receber da semana": **segunda, 07 h** | Financeiro | J:1528, J:1512 |
| RN-11 / trava-C1 a C3 | Depois da compra criada o cliente não cancela; exceção só pelo coordenador comercial; motivo obrigatório; nada é excluído; sinal pago vira nota de crédito | Comercial, Financeiro | J:2533-2535 |
| DD-41 / plano-D39 | Carteira: avisos de proteção a **90/60/30/15 dias**; teto de **100 por semana**; regra do dono citada: vendedor protege **20 empresas por 6 meses** | Comercial | J:2625, J:2616 |
| RN-06 / plano-D8 | Só ligação de **entrada** de número desconhecido vira lead (473 de 474 leads de 01/11 a 05/12 eram ligações, não clientes novos) | Comercial, Comunicação | J:2657 |
| RB2-06 | Orçamento sai da fila em **4 h / 24 h / 48 h** conforme prioridade Alta/Média/Baixa (depende de pergunta ao dono); não é o follow-up | Comercial | J:2659 |
| RN-16 | SLA da arte: **8 h úteis** (vence os avisos de 4 h e 24 h corridas do Bitrix) | Comercial | J:2653, J:2661 |
| RB2-04 | Um mockup por produto; orçamento só volta quando todos estão aprovados | Comercial | J:2661 |
| RB1-A04 | Prazo de entrega conta da aprovação do pedido **e** do layout | Comercial, Logística | J:2660 |
| trava-K3 | Aviso ao cliente só pelo Zapp, com modelo aprovado, janela e opt-out | Comunicação | J:2269 |
| Regra geral | Regra do dono vence regra do Bitrix | todos | J:2653 |
| Limite externo | SPOT aceita **22 chamadas/dia**; o legado fazia 48 autenticações/dia | Sistemas | J:1548 |



#### ▸ Departamentos (04, inteiro)


| Regra | Número / definição | Painel que usa | Evidência |
|---|---|---|---|
| Meta do closer | R$ 400 mil/mês e 30 pedidos/mês por vendedor (confirmada 22/12/2026) | Comercial, Pessoas | 04:217 |
| Comissão | 4% sobre a venda sem frete; provisiona na formalização, consolida em 15 dias (RN-01, RN-02) | Comercial, Rentabilidade | 04:216-217, 04:221 |
| Meta e ranking contam na formalização (RN-25) | Não na proposta nem na entrega | Comercial | 04:216 |
| Cliente ativo | Comprou ao menos 1 vez a cada 6 meses; 20 empresas protegidas por 6 meses; avisos 90/60/30/15 dias; teto de 100 por semana (DD-41, DD-152) | Comercial | 04:216, 04:1147 |
| Prazo do orçamento | ALTA 4 h, MÉDIA 24 h, BAIXA 48 h (DEC-06); orçamento vale 7 dias (RN-05) | Comercial | 04:229, 04:216 |
| Desconto | Alçada do vendedor 10% (ajustável); acima, Coordenador Comercial (DD-150) | Comercial, Rentabilidade | 04:216 |
| Margem mínima | Abaixo de 2× o custo = aviso, não bloqueio (DD-150) | Rentabilidade | 04:216 |
| Prêmios | Regra do n8n confirmada em 22/12 (DD-55): só o 1º do dia (≥ R$ 50 mil = R$ 200; ≥ R$ 100 mil = R$ 400); ativação acima de R$ 5 mil = R$ 100; semanal R$ 200 mil = R$ 1.000. O ranking ao vivo não mostra nomes | Comercial, Pessoas | 04:1144, 04:1146, 04:1152 |
| Mockup e cotação | 8 h úteis (RN-16) | Comercial, Compras, Pessoas | 04:243, 04:301 |
| Crédito e aprovação de pagamento | 2 h úteis (RN-16) | Financeiro | 04:480, 04:524 |
| O.S. | Fechada no mesmo dia útil (DD-65, DD-159) | Pessoas | 04:276 |
| Tempo máximo por setor (DD-159, 21/12) | Recebimento 4 h; triagem 8 h; laser 24 h; manuseio 8 h; expedição 24 h | Visão geral (jornada), Estoque, Gravação, Logística | 04:380, 04:398, 04:419, 04:439, 04:461 |
| Perda na gravação | Até 2% (RN-13) | Gravação | 04:419 |
| Sobra de compra | +2% (maioria), +3% vidros e porcelanas (DD-44); coordenador confere acima de 10% | Compras | 04:299-300 |
| Divergência na triagem | Até 2% ao mês | Estoque | 04:398 |
| Alçada de compra (DD-135) | Até R$ 2.500 sozinha; até 10.000 coordenador; até 50.000 coordenador + diretor; acima Diretora Financeira | Compras | 04:322 |
| Alçada de pagamento (DD-43) | Até R$ 5.000 analista; acima só a Diretora Financeira | Financeiro | 04:502 |
| Nota do fornecedor (DD-137) | Pontualidade 30%, qualidade na triagem 25%, preço 20%, resposta 15%, flexibilidade 10%; abaixo de 50 bloqueia | Compras | 04:303 |
| Atraso e risco de entrega | Atrasado = passou da data prometida; Risco = previsão da transportadora cai depois da data prometida; no alvo, em dias úteis | Logística, Visão geral | 04:802, 04:806 |
| NF de venda | Depois da entrega: mais de 3 dias sem NF = urgente; 0 a 3 = atenção (R-N1-01, DEC-04) | Financeiro | 04:497, 04:811 |
| Inadimplência | Faixas: a vencer, 1–30, 31–60, 61–90, mais de 90 dias (N4-R1); quadro: vencido 1, 3 e 7 dias | Financeiro | 04:1167, 04:100 |
| Avisos automáticos (DD-42) | O Finance gera e o Zapp entrega: segunda 07h (a pagar e a receber da semana); "entregue sem faturamento" semanal à direção | Financeiro, Visão geral | 04:484 |
| Vale | Até 30% do salário, 1 por mês (RN-15) | Pessoas | 04:512 |
| Jornada e tolerância | 44 h semanais, 8h48 por dia; sábado é hora extra; **tolerância de 10 min** na entrada e na saída (sistema antigo de RH; confirmar) | Pessoas | 04:537 |
| Feriado e hora útil | Fonte única no DP V3 (DEC-02) | Todos os que contam horas úteis | 04:113, 04:555 |
| Disciplina | Gradativa; toda advertência com prova e ciência; termo de ciência antes; nada automático | Pessoas, Visão, Sentinela | 04:537, 04:371 |
| Tarefa é do cargo | Não do nome | Pessoas | 04:115 |
| Dado é do sistema dono | Um sistema não mexe no banco do outro; em conflito vale o sistema dono | Todos | 04:80, 04:112 |
| Nenhuma informação sai | Sem exportar; PDF público contraria (DD-07) | Todos | 04:597, 04:1177 |
| Acesso | Closer vê só a própria carteira (DD-95); TI sem dado de negócio (DD-96); salário só RH/DP | Todos (recorte por pessoa) | 04:124, 04:556 |
| Segunda aprovação (DEC-19) | Dinheiro: Diretora Financeira; resto: diretor | Visão geral (fila de aprovações) | 04:109-110 |


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


| Regra | Número / definição exata | Painel que usa | Evidência |
|---|---|---|---|
| DD-88 | Cada sistema tem seu módulo de tarefas; componente único `promo-tarefas`; tarefas de todos aparecem no Zapp | Pessoas, Visão geral | TKC:8-10, 27 |
| DD-88 pt. 3 | A tarefa vive no sistema dono; em conflito o dono vence; decide um número de versão, não a data | Sistemas | TKC:29 |
| DD-88 pt. 5 | Feriados e horas úteis: fonte única no **DP V3** | todos (dias úteis) | TKC:31, 281 |
| DD-88 pt. 6 | Avisos saem **sempre pelo Zapp** | alertas | TKC:32, 283 |
| Horas úteis | segunda a sexta, 08:00–18:00, São Paulo, pula feriado | todos | MPT:85 |
| RN-16 | Primeiro contato do lead **1 h útil**; layout **8 h úteis**; análise de crédito **2 h úteis**; cotação de compra **8 h úteis**; aprovação de pagamento **2 h úteis** | Comercial, Financeiro, Compras | TKC:322, 325-326, 330, 337 |
| DD-159 (21/12/2026) | Os 20 prazos que eram proposta viraram regra: distribuir lead 1 h; comprovante 4 h; revisão de layout 2 h / dúvida 4 h; crédito reprovado 4 h; formalizar no mesmo dia útil; completar cadastro 4 h; cobrar sinal 1 dia útil; data-limite de despacho 1 dia útil; fechar O.S. mesmo dia útil; liberar compra do fabricado mesmo dia útil; aceitar O.S. 4 h; primeira peça 4 h; planejar coleta 4 h; conferência 4 h; triagem 8 h; agendar gravação 1 dia útil; manuseio 8 h; expedição 24 h; faturar mesmo dia útil; pós-venda 1 dia útil | Jornada (tempo-padrão por etapa) | TKC:318, 322-351 |
| RN-35 | Aceite da remessa em **15 min** | Estoque | TKC:342 |
| RN-05 | Follow-up 4 h / 24 h / 48 h; aviso no **5º dia**; para no **7º** | Comercial | TKC:329 |
| DD-151 (14/12/2026) | Toques de WhatsApp e e-mail da cadência saem sozinhos; só a ligação vira tarefa | Comercial, Comunicação | TKC:329 |
| DD-147 (14/12/2026) | Quem emite `orcamento.enviado` é o Gifts | Comercial | TKC:329 |
| Prazo por prioridade do orçamento | ALTA 4 h · MÉDIA 24 h · BAIXA 48 h | Comercial | APE:324; PBS:165 |
| Lead parado | 10º dia → alerta; 15º dia → volta à fila | Comercial | APE:314 |
| Negociação parada | 3 dias úteis → tarefa ao closer | Comercial | APE:326 |
| RN-06 | Lead entra em fila única; quem distribui é o coordenador comercial | Comercial | TKC:324 |
| RN-24 | Formalização só por e-mail corporativo do contato; "pode fechar" no WhatsApp não é formalização | Comercial (definição de "formalizado") | TKC:332; APE:265 |
| RN-07..09 | Produção só com o sinal pago | Jornada | APE:339 |
| DD-28 (14/12/2026) | Percentual do sinal definido pelo Financeiro na análise de crédito | Financeiro | TKC:334 |
| DD-43 | Alçada de pagamento: **até R$ 5.000** analista financeiro; **acima**, a Diretora Financeira; vale sobre o total da OC e a soma do dia do mesmo fornecedor; Compras não aprova | Financeiro | TKC:322; APE:218-219 |
| A8 / D12 | Sem teto de valor; o teto de R$ 3.000 do Bitrix está revogado | Financeiro | APE:225; PBS:620 |
| DD-48 (06/12/2026) | Saldo (2º 50 %) do fabricado só depois da triagem aprovada no Estoki | Financeiro, Compras | TKC:345 |
| RN-34 | Saldo retido enquanto houver ocorrência aberta do fornecedor | Financeiro, Compras | TKC:345; APE:221 |
| D4 | Troca de chave PIX: 24 h de espera **e** videochamada gravada | Financeiro | APE:217 |
| D2 | Fornecedor provisório: só na entrega, até R$ 5.000, 1 compra, 15 dias | Compras | APE:215 |
| DD-42 | Cobrança do boleto 1 dia antes, no dia e em atraso; relatório semanal "entregues sem faturamento" | Financeiro | TKC:303-304, 352 |
| FI-38 | Alerta às 20 h se a NF ainda pode ser cancelada | Financeiro | TKC:349 |
| F9 (portão) | Sem `nf.autorizada`, Estoki e Loggi não despacham | Jornada, Logística | TKC:304; APE:241 |
| DD-30 | NF de transporte com valor = ¼ do valor | Logística, Rentabilidade | APE:242 |
| DEC-04 (06/12/2026) | Modo fiscal escolhido sempre pelo vendedor, campo obrigatório | Financeiro | APE:625; PBS:619 |
| Tiragem | Compra com +2 % (+3 % em vidro e porcelana); a NF segue o pedido, não a tiragem | Compras, Rentabilidade | TKC:337; APE:237 |
| RN-13 | Perdas acima de 2 %: o gravador repõe ou abate | Gravação | APE:407 |
| RN-11 / C1 | Depois de `compra.criada` o cliente não cancela; exceção só pelo coordenador comercial; nada é excluído | Comercial | APE:248-249 |
| RN-33 / O1 | Material não anda sem bipe; tudo passa pelo estoque | Estoque | APE:272, 278 |
| RN-17 | Mensagem ao cliente só na janela de horário, com modelo aprovado e respeito ao opt-out | alertas (só os externos) | APE:59, 261 |
| RN-36 (como usada aqui) | Registro que não se apaga; execuções guardadas 5 anos | Sistemas | APE:18, 137 |
| RN-30 | Quem vê: colaborador as suas; coordenador as do time; diretoria todas | níveis do painel | TKC:271 |
| Régua de prazos (Parte 5.11) | prestes a vencer (2 dias antes) · hoje · vencido · atrasado (+2 dias) · risco iminente (+3) · +10 · +15 · +30 | Pessoas, Visão geral | TKC:102, 286 |
| Limites de trabalho em andamento | "Fazendo" máx. 3; "A fazer" 15; "Aguardando" 5 | Pessoas (sobrecarga) | MPT:180 |
| "Pronto" de cada onda | PR mergeada + deploy + uma tarefa real criada pelo gatilho e vista no sistema dono e no Zapp | Sistemas (estágio) | TKC:373 |
| DD-91 | Kanbans do Bitrix são especificação; nenhum dado migra | histórico do painel | PBS:16 |
| DD-90 | Legado não se conserta | Sistemas | APE:266, 634 |
| Princípio | "Não se cria tarefa lendo o banco do outro sistema"; "um sistema nunca mexe no banco do outro" | forma de alimentar o painel | TKC:206; APE:18 |

**Propostas ainda não decididas (não são regra):** 2ª aprovação para robô sensível (APE:15, 627); modo ensaio de 5
dias úteis (APE:143); escolha automática de fornecedor e transportadora até certo valor (APE:626); quem faz a
videochamada da troca de chave (DEC-19, APE:629); feriados e expediente com o DP V3 como dono único (TKC:405);
continuidade do Task Gifts (TKC:407).



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


| Regra | Número / definição | Painel que usa | Evidência |
|---|---|---|---|
| RN-16 — 1º contato com lead | 1 h útil; "vence os 15 min, 8 h e 24 h que hoje convivem no Champions" | Comunicação, Comercial | PLANO:734-737 |
| Distribuir lead | 1 h útil (proposta) | Comercial | PLANO:722 |
| RN-20 — lead parado | alerta no 10º dia; volta à fila no 15º (dias corridos) | Comercial | PLANO:739 |
| RN-06 — o que é lead | só ligação de entrada de número que o Singu não conhece; ligação de saída a fornecedor/transportadora nunca é lead | Comercial, Comunicação | PLANO:719 |
| DEC-06 (pendente) — montar orçamento | ALTA 4 h, MÉDIA/sem prioridade 24 h, BAIXA 48 h úteis | Comercial | PLANO:1006 |
| RN-05 — validade e follow-up | toques em 4 h, 24 h e 48 h úteis; aviso no 5º dia; proposta vale 7 dias; sem resposta vira "Perdido – sem resposta" | Comercial | PLANO:508, PLANO:789-790 |
| Negociação parada | 3 dias úteis sem andar gera tarefa | Comercial, Visão geral | PLANO:772 |
| RN-04 — desconto e margem | desconto acima da alçada (15% na jornada; 5%/10% no Gifts) → gestor comercial em 2 h úteis (CH-81); **margem < 2x → diretor comercial** | Rentabilidade, Comercial | PLANO:423, PLANO:1026-1032 |
| Motivos de perda | lista fechada: Valor, Prazo, Atendimento, Desistiu (da compra); concorrente registrado | Comercial | PLANO:123, PLANO:773, PLANO:991 |
| RN-16 — mockup | 8 h úteis por item, reinicia a cada rodada; avisos: 4 h sem designer (coordenação), 24 h (coordenação e diretoria), 2 h antes do fim (designer) | Comercial (relógio "espera pela arte"), Pessoas | PLANO:1105, PLANO:1121-1127 |
| DD-84 (pendente) — revisão de layout | coordenação 2 h úteis; closer 2 h / 4 h úteis | Comercial | PLANO:1141, PLANO:788 |
| RN-23 — reprovações | sem limite; na 3ª reprovação do mesmo item a coordenação é acionada; link de aprovação expira em 7 dias | Comercial, Pessoas (arte) | PLANO:1154-1160 |
| RN-16 — análise de crédito | 2 h úteis | Financeiro, Visão geral (etapa 3) | PLANO:285 |
| RN-24 / trava K7 — "formalizado" | só quando o cliente responde "APROVADO" de e-mail corporativo de contato ativo no Singu; "pode fechar" no WhatsApp não formaliza; e-mail pessoal exige liberação do coordenador | Comercial, Visão geral | PLANO:851-856 |
| RN-02 — comissão e meta | formalização é o marco da provisão da comissão **e da meta**; firme 15 dias depois; estorno se cair depois; apuração aprovada todo dia 1 | Comercial, Financeiro, Pessoas | PLANO:851, PLANO:917-922 |
| RN-11 — cancelamento | depois da compra ao fornecedor o cliente não cancela; só o coordenador comercial decide, com motivo; nada é apagado; sinal vira nota de crédito; robô nunca cancela | Comercial, Financeiro | PLANO:917 |
| Fechar O.S. | fim do mesmo dia útil (DD-65 / C2-10, a confirmar) | Gravação, Pessoas (arte) | PLANO:1174 |
| DD-43 — alçada de pagamento | até R$ 5.000 analista financeiro; acima, Diretora Financeira; soma do dia por fornecedor; quem pediu não aprova; aprovação em 2 h úteis (RN-16). Regra antiga do Bitrix: R$ 3.000 | Financeiro | PLANO:434-441 |
| DD-135 — alçada de compra | até R$ 2.500 passa sozinha; 2.500–10.000 Coord. de Compras (4 h → diretor); 10.000–50.000 coordenador + diretor (12 h → sócio); acima de 50.000, 3 cotações; evento até R$ 10.000 e repetido com variação < 5% passam com aviso | Compras | PLANO:1290-1295 |
| RN-16 — cotação | 8 h úteis; 3 a 5 fornecedores secundários; vencedor escolhido pelo Coord. de Compras com critério gravado (DD-128) | Compras | PLANO:1276, PLANO:1306-1312 |
| Emitir OC | mesmo dia útil da escolha (DD-65, recomendação); sincronia XBZ/SPOT a cada 30 min | Compras | PLANO:1324-1327 |
| RN-21 / DD-48 — pagamento do fabricado | sinal de até 50%; saldo só depois da triagem aprovada; importadoras: integral antes | Financeiro, Compras | PLANO:1341 |
| Comprovante ao fornecedor | uma única vez, 4 h úteis (proposta) (DD-43) | Compras | PLANO:1341-1345 |
| DD-44 — tiragem | +2%; +3% em vidro e porcelana; mínimo 1 peça a mais; arredondamento ainda a decidir | Compras, Gravação, Rentabilidade | PLANO:1273, PLANO:1283 |
| OCF | comunicar em 4 h úteis (C5-E1-11); sem resposta em 24 h úteis → coordenador; 48 h → diretor; tratar ocorrência 24/48 h (RB-102); DD-129 parte boa do lote | Compras, Estoque | PLANO:1395-1397 |
| RN-13 — perda na gravação | até 2% aceita; acima, o gravador repõe ou abate. **O código do Fast usa 5%** | Gravação, Rentabilidade | PLANO:1523 |
| DD-39 / DD-40 / DD-100 — primeira peça | aprovada com foto pelo vendedor e coordenador de Criação (e cliente quando marcado) antes do lote; prazo 4 h úteis (proposta) ou 8 h úteis (DD-100, recomendação) | Gravação, Compras | PLANO:885-888, PLANO:1507-1511 |
| Aceite e agenda da gravação | aceitar/devolver O.S. em 4 h úteis (proposta); agendar em 1 dia útil (DD-100: mesmo dia útil); só o Coord. de Gravação agenda (RB1-B07) | Gravação | PLANO:1447, PLANO:1478, PLANO:1493 |
| Manuseio | 8 h (plano-D51, pendente) | Gravação / Logística | PLANO:1543 |
| Cronograma | fechado pelo Coord. de Compras entre 16h e 17h30; ordem: evento URGENTE, data, destino, quantidade, problemas | Gravação, Compras | PLANO:1413, PLANO:1608 |
| DD-41 / RN-03 — carteira | teto 100 empresas/semana; 6 meses para ativar; 20 protegidas por 6 meses; avisos 90/60/30/15 dias; 1º contato em 7 dias; trava K2: robô nunca troca vendedor | Comercial | PLANO:671-675 |
| RN-19 / plano-D39 — carteira | redistribuir carteira de quem saiu em 48 h; disputa decidida em 24 h (vale o 1º contato registrado; comissão não se divide) | Comercial, Pessoas | PLANO:691-692 |
| Empresa sem venda | 6 meses sem venda → parecer "é ICP?" em 7 dias | Comercial | PLANO:693 |
| DD-120 / DD-43 — chave PIX | troca bloqueia a chave 24 h; videochamada gravada; titular = CNPJ | Financeiro, Sistemas | PLANO:657 |
| Homologação provisória (DD-43/DD-139) | 1 compra de até R$ 5.000, aval do diretor, pagamento só na entrega, 15 dias para homologar; nota do fornecedor < 50 bloqueia compra (DD-137) | Compras | PLANO:1427, PLANO:46 |
| DD-62 | fornecedor entregar direto na gravadora é proibido; exceção com aval do Coord. de Compras e fotos | Compras, Logística | PLANO:1374 |
| Ruptura e catálogo | ruptura prevista em < 7 dias (urgente < 3); fornecedor parado: 2 ciclos sem atualizar, sincronia > 4 h ou > 5% de erro; 3 ocorrências em 90 dias marca reincidência (GI-33) | Estoque, Compras, Sistemas | PLANO:1416, PLANO:1075-1079 |
| Régua de atraso de tarefa | D-2, dia, +1 (coordenador), +2 (direção), +3 "risco iminente", +10, +15, +30 | Pessoas, Visão geral | PLANO:477-481 |
| Aviso fora do expediente | fica para a próxima hora útil, exceto urgente | Comunicação, Pessoas | PLANO:462 |
| Limite pessoal | 3 em "Fazendo" | Pessoas | PLANO:136 |
| Trava K1 / K3 / K4 | cadastro só no Singu, CNPJ nunca sobrescrito; mensagem ao cliente só com modelo aprovado, janela e opt-out; só dado profissional de decisores | Comunicação, Sistemas | PLANO:623, PLANO:1055, PLANO:612 |
| DD-91 | nenhum dado de SPA do Bitrix migra: os sistemas novos começam sem histórico de tarefas | todos (metas em branco) | PLANO:101, PLANO:241 |
| DD-45 | toda interação (Zapp, Hello, Fuxico) vai para a linha do tempo do Singu; registro no mesmo dia | Comunicação | PLANO:705-708, PLANO:756 |
| DD-89 | DP V3 é a fonte única de feriados e expediente | Pessoas, todos os prazos | PLANO:213 |



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


| Regra | Número / definição | Painel que usa | Evidência |
|---|---|---|---|
| RN-16 prazos máximos | lead 1 h útil; cotação 8 h úteis; layout 8 h úteis (alertas 4 h e 8 h); aprovação do Finance 2 h úteis | Visão geral, Comercial, Compras, Financeiro, Pessoas | P200:2868; 3238–3243 |
| Régua de prazos | 14 faixas (D-2, D-1, D0, +1, +2, +3, +10, +15, +30…); atraso em dias úteis | Pessoas, Visão geral | P200:2848–2862 |
| Escalada da régua | responsável → coordenador → direção; direção recebe +2 (atrasado) e +3 (risco iminente), +10, +15, +30 | Visão geral ("Precisa da sua atenção") | P200:2758–2777; 3245; 3259 |
| Horas úteis | conta com os feriados do DP V3; 40 h úteis = semana | todos | P200:2903; 3238 |
| Só criador ou chefe muda prazo | "prazo_travado" para os demais; prorrogação pede aprovação (4 h úteis, proposta) | Pessoas | P200:2833–2846; 3305; 3311 |
| Tarefa própria não pontua | só origem regra ou atribuída; reaberta estorna | Pessoas | P200:2801–2816 |
| DEC-15 | Task Gifts só pontua; a tarefa vive no sistema dono | Pessoas | P200:2786–2799 |
| DD-43 alçada de pagamento | até R$ 5.000 analista financeiro; acima Diretora Financeira; soma do dia por fornecedor; sem autoaprovação (revoga o teto de R$ 3.000) | Financeiro | P200:1982–1997; 3062; 3066; 3070 |
| RN-36 | dinheiro nunca pula trava; termo de ciência antes de usar | Financeiro, Pessoas, Sentinela | P200:3062; 3168 |
| DD-48 | saldo do fabricado só depois de `triagem.ok` | Financeiro, Compras | P200:1982–1997; 3062 |
| Chave PIX | paga só em chave validada; titular = CNPJ; troca com 24 h de espera e videochamada | Financeiro | P200:1999–2014; 3062; 3067 |
| RN-07..RN-10 crédito | cliente novo 50% de sinal; consulta vale 90 dias; boleto vencido há 15 dias → só antecipado; inadimplente em 15 dias (RN-09) | Financeiro, Comercial | P200:2068–2116; 3392 |
| Sinal e parcelamento | boleto 14 dias; até 3x só acima de R$ 5.000; produção só com sinal pago | Financeiro | P200:2085–2099 |
| DD-42 régua de cobrança | D-1, D0, diário; faixas de vencido 1/3/7/30/60 dias; lista semanal segunda 07h; relatório semanal "entregue sem faturamento" | Financeiro | P200:2050–2066; 2101–2150 |
| NF de venda | modo "remessa + venda após a entrega" (padrão herdado): até 3 dias úteis depois da entrega; modo "venda na saída": antes do despacho; só com NCM de 8 dígitos; cancelamento em 24 h; venda à ordem pendente (DEC-04) | Financeiro, Logística | P200:2118–2150; 3029–3035 |
| Entrega em risco | 2 dias antes da data prometida | Visão geral, Logística | P200:1848–1862 |
| Entrega atrasada | dias úteis desde o CT-e > prazo cotado | Logística | P200:1848–1862 |
| Entrega parada | mais de 48 h sem evento; 3 dias ou mais na filial → Coordenador | Logística | P200:1848–1862 |
| Comprovante de entrega | obrigatório para `pedido.entregue` | Logística | P200:1864–1876 |
| RN-14 | reentrega paga por quem errou | Rentabilidade, Logística | P200:1878–1894 |
| Frete: conferência | diferença acima de R$ 500 avisa o Financeiro; tolerância 10% pendente (Q55) | Logística, Rentabilidade | P200:1896–1910 |
| DD-13 (recomendação) | corrida/taxa de urgência acima de R$ 150 pede aprovação; Gestão Administrativa aprova cotação de frete até haver alçada | Logística | P200:1832–1846; 1926–1942 |
| RN-35 / RN-33 custódia | aceite em 15 min; 1 h → supervisor | Estoque | P200:1644–1657; 1721–1735 |
| Tempo por etapa (DEC-13/plano-D51, **pendente**) | recebimento 4 h; triagem 8 h; expedição 24 h; estoque sem pedido 30 dias | Estoque | P200:1721–1735 |
| plano-D55 perda | até R$ 500 Coordenador de Logística; acima, diretor | Estoque, Financeiro | P200:1737–1752; 2016–2034 |
| Triagem | AQL; até 4 repescagens; reprovação com motivo de lista de 9; conserto no máximo 2 rodadas | Estoque, Compras | P200:1674–1703 |
| RN-04 | desconto acima de 15% → aprovação em 2 h úteis; margem abaixo de 2x → diretor comercial | Comercial, Rentabilidade | P200:2543–2561; 3388 |
| RN-05 | follow-up de proposta em 4 h / 24 h / 48 h | Comercial | P200:2563–2579 |
| RN-06 | fila única de leads, distribuída pelo gestor comercial | Comercial | P200:2459–2481; 3218 |
| RN-20 | lead parado 10 dias = alerta; 15 dias volta ao gestor | Comercial | P200:3219 |
| RN-19 | carteira ao substituto em 48 h no desligamento | Comercial, Pessoas | P200:2268–2285 |
| RN-26 | defeito pós-entrega decidido caso a caso pelo gestor comercial, com fotos | Comercial | P200:3389 |
| SLA de 1ª resposta no Zapp | vermelho em **30 min**, horário comercial seg–sex 8h–18h; 3 ou mais vermelhos na fila aciona supervisor | Comunicação | P200:2459–2481 (número em 2466) |
| Ligação perdida | retorno em 1 h útil | Comunicação | P200:2505–2521 |
| DD-45 | ligação finalizada = interação registrada | Comunicação | P200:2505–2521 |
| RN-24 / DD-47 | WhatsApp só gera intenção; Zapp é o único entregador de avisos | Comunicação, alertas | P200:2483–2503 |
| DD-90 | não criar fluxo de erro no n8n | Sistemas | P200:3013 |
| DD-91 | SPAs do Bitrix não migram dados; são especificação | Sistemas | P200:2981; 3124; 3326 |
| DD-06 | filiais descartadas | — | P200:3110 |
| Falha de integração | tarefa em 30 min; 7 tentativas da outbox; robô morre na 5ª tentativa (30 s, 1, 2, 4, 8 min) | Sistemas | P200:3013; 3016; 3288 |
| Pronto para corte | 5 dias úteis em modo sombra + 2 semanas em paralelo + 2 semanas sem uso do funil + OK do dono; 7 dias de acompanhamento | Sistemas | P200:3152; 3318 |
| Registro de execução | linha que ninguém altera nem apaga; guardada 5 anos (RN-11/RN-36); desfazer até 24 h | Sistemas | P200:3285 |
| Atestado / ponto | divergência AFDT 8 h úteis; ajuste de ponto chefe → RH; relatório de horas toda segunda; espelho mensal assinado em papel | Pessoas | P200:2323–2340 |
| Folha | vale: RH dia 14 08h, teto 30% (RB-226), pagamento dia 15; comissão apurada dia 1 | Pessoas, Financeiro | P200:2342–2359 |
| Avaliações de experiência | 15/30/60/90 dias | Pessoas | P200:2415–2432 |
| Premiação diária do Comercial | apuração às 18:00; só pedido do dia aprovado pelo Financeiro até 17:50; valores e forma legal pendentes (DD-55) | Comercial | P200:2932–2942 |
| DD-85 | datas comemorativas com 60 dias de antecedência | Comercial | P200:2758–2777 |
| Nenhuma exportação sem aprovação | "ligar exportação" é papel sensível com 2ª aprovação | Administração | P200:2948; 2952 |



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


**Estado de cada regra:** "aprovada" = o texto chama de regra aprovada; "proposta" = rascunho que espera o dono.

| Regra | Número/definição | Estado | Painel que usa | Evidência |
|---|---|---|---|---|
| DD-88 | O Task Gifts não é sistema de tarefas; só dá e tira pontos lendo `tarefa.concluida/cancelada/reaberta` | Regra do manual | Pessoas, Sistemas | P300:5, 82 |
| DEC-15 | Confirmar que o Task Gifts continua só para pontos | **Pendente** (manual diz 3 coisas diferentes) | Pessoas | P300:36, 77 |
| Regra aprovada 1 | Tarefa criada para si mesma não gera ponto nem penalidade; origem ausente vale como própria | Aprovada | Pessoas | P300:1002 |
| Mudança de prazo (0.15.1) | Prazo só muda por quem criou ou pelo chefe do responsável | Aprovada | Pessoas | P300:1792, 2315 |
| Definição de "atrasada" | Atraso medido pelo sistema dono, em horas úteis (08h–18h, seg–sex, sem feriado), contra o prazo de antes do clique. Ninguém declara "no prazo" | Regra | Pessoas, Visão geral | P300:1012, 1017 |
| "No prazo" | `atraso_horas_uteis = 0` ou tarefa sem prazo | Regra | Pessoas | P300:987 |
| Exemplo | Venceu sexta, concluída segunda de manhã sem hora útil perdida = no prazo | Regra | Pessoas | P300:1310 |
| Definição de "concluída" | No prazo ou atrasada; recusada ou cancelada **não conta** | Regra | Pessoas | P300:1576 |
| Total de tarefas da pessoa | Conclusões creditadas e não estornadas; tarefa própria conta à parte | Regra | Pessoas | P300:1182 |
| Retrabalho | Contado pelo número de reaberturas por devolução; 1 por devolução | Regra | Pessoas | P300:695, 2053 |
| Valor de partida da tarefa | No prazo: **50 XP e 25 moedas**. Atrasada: desconto de **25 XP** e **metade das moedas**. Sem tipo cadastrado usa 50/25 | **Proposta** | — | P300:922, 927 |
| Teste de cálculo | Atraso 0 → 50/25; atraso 3 → 25 XP e 12 moedas; própria → 0/0 | Proposta | — | P300:990 |
| Desconto por atraso: duas opções excludentes | (a) uma vez, na conclusão; ou (b) diário, pelo `tarefa.atrasada`, e a conclusão atrasada paga cheio | **Pendente** | — | P300:926, 987 |
| Faixas antigas (ponto de partida) | Atraso leve/moderado/grave 25/50/75%; retrabalho 50% e 100%; incompleta 100%; reincidência ×1,5 | Proposta | — | P300:1341, 1347 |
| Faixas novas de atraso | Por dia útil: 1 · 2 · 3–9 · 10–14 · 15–29 · 30+. Opção A: percentual com teto de 100%. Opção B: valor fixo crescente | **Pendente** | Pessoas (inferência: mesma régua para "dias em atraso") | P300:1347, 1351, 1427 |
| Formulário antigo de cargo | +50 XP, +25 moedas, −25 atraso, −50 retrabalho | Referência | — | P300:1349 |
| Retrabalho e rejeição | Recomendado: 1ª devolução tira 50%, 2ª em diante tira 100%; rejeição só deixa de dar ponto. Sem ponto até a devolução existir no motor | **Pendente** | — | P300:1988, 952, 2113 |
| Teto absoluto | 50.000 (limite técnico) | Proposta | — | P300:1366 |
| Teto por tarefa, teto diário por cargo | A definir; excedente vira linha zero "acima do teto" | **Pendente** | — | P300:1362, 1367 |
| Reincidência | ×1,5 dentro de uma janela proposta de **30 dias** | **Pendente** | — | P300:1366-1367 |
| Combo | Multiplica até 2× (crédito) ou 3× (chefão). Recomendação: **não** vale para tarefa | **Pendente** | — | P300:926, 177, 1137 |
| Saldo | Nunca negativo; extrato mostra pedido × efetivamente descontado | Proposta | — | P300:942 |
| Nível | Hoje nunca desce; decidir se estorno baixa o nível | **Pendente** | — | P300:937 |
| Coexecutores e troca de responsável | Proposta: só o responsável pontua; atraso fica com quem respondia em cada dia; quem recebe tarefa vencida tem **1 dia útil** de carência | **Pendente** | Pessoas | P300:212 |
| Conferência de quem pediu | Aceite automático recomendado em **2 dias úteis** | **Pendente** | Pessoas | P300:1988 |
| Dupla aprovação | Acima de um valor a decidir, 2 pessoas diferentes; solicitante não aprova | **Pendente** | Financeiro (inferência) | P300:1988, 2128 |
| Tabela de faixas | Só vale após aprovação de pessoa distinta de quem editou; não retroage | Regra do desenho | Admin (inferência) | P300:1442 |
| Linha de extrato | Nunca é editada nem apagada; correção é linha nova | Regra do desenho | — | P300:1397, 1517 |
| Contestação | Uma por linha; quem decide não pode ser quem gerou a situação | Regra do desenho | Pessoas | P300:1532 |
| Migração | Não cria débito por atraso anterior ao corte | Regra | — | P300:2495 |
| Prazo da rotina | Diária 10 h úteis; semanal 40 h úteis (sexta 18:00); mensal conforme ficha | **Pendente** | Pessoas | P300:1668 |
| Checklist de modelo | Até 50 itens; item de 2 a 100 caracteres; descrição até 500 | Regra do desenho | — | P300:2198, 2203 |
| Modelo de tarefa | Título 3–100; descrição até 1000; até 10 etiquetas de 30 | Regra do desenho | — | P300:2232 |
| Meta/OKR × tarefa | Meta não é tarefa; concluir tarefa não fecha meta; ponto de meta e de tarefa são separados | **Pendente** | Todos (KPI × OKR) | P300:162, 167 |
| Vocabulário | "Missão" é jogo; "tarefa" é trabalho; nunca "quest" na tela | Regra | Pessoas | P300:255 |
| Aviso de prazo | Um só no ecossistema (motor + central de avisos do Zapp, DD-80 ainda pendente) | Regra / pendente | Comunicação | P300:2390, 60 |



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


"Pendente" = o plano propõe o número, o dono ainda não aprovou.

| Regra | Número / definição | Painel que usa | Evidência |
|---|---|---|---|
| DD-88 | Task Gifts não é sistema de tarefa; só lê tarefa.concluida, cancelada, reaberta (e atrasada) e pontua | Pessoas | P300:5, P300:2918 |
| Tarefa própria | Criada para si mesma: não gera ponto, penalidade, aviso, jogo nem entra em taxa | Pessoas, Visão geral | P300:2784, P300:2814, P300:4435 |
| Quem muda prazo | Só quem criou ou o chefe do responsável (trava 0.15.1); quem recebe não muda | Pessoas | P300:2740, P300:4462 |
| Hora útil | Expediente padrão 08h–18h; SLA de 16 h úteis na sexta 17h vence terça 13h | Pessoas | P300:2743 |
| "No prazo" | `atraso_horas_uteis` presente e igual a 0. Campo ausente (tarefa sem prazo) = atraso desconhecido, não conta como no prazo. 1 hora útil de atraso já tira o bônus | Pessoas | P300:3109, P300:3964 |
| "Sem retrabalho" | Nenhuma tarefa.reaberta da mesma tarefa antes da conclusão | Pessoas | P300:3109 |
| "Vale para indicador/jogo" | Só crédito aceito de origem `regra` ou `atribuida` | Pessoas | P300:3109, P300:3110 |
| Taxa no prazo | Concluídas com atraso 0 em horas úteis ÷ concluídas com prazo, sem tarefas próprias; tarefa sem prazo fora do denominador | Pessoas | P300:4095-4096 |
| Taxa de conclusão por pessoa | Concluídas ÷ atribuídas no período; 0 quando não há tarefa atribuída | Pessoas | P300:2813 |
| "Começou e não fechou" | Tarefas com `started_at` no período e sem `completed_at` até o fim dele; nunca negativo | Pessoas | P300:2799 |
| "Atrasada" | Tarefa aberta com prazo (em horas úteis) vencido, pela régua do motor | Pessoas, Visão geral | P300:4035-4036 |
| Dia de atraso | Conta dia útil; fim de semana e feriado não contam; dia de férias, afastamento ou pós-desligamento não conta | Pessoas | P300:4463, P300:3380 |
| Faixas de atraso (pendente) | Dia 1 vencido; dia 2 atrasado; 3 a 9 risco iminente; 10 a 14; 15 a 29; 30 ou mais | Pessoas | P300:44 |
| Ritmo real | Média de tarefas concluídas (regra/atribuída) por pessoa por dia útil, últimos 30 dias, por departamento; menos de 10 dias úteis = "sem histórico"; o chute antigo era 1,2 tarefa/pessoa/dia | Pessoas | P300:3330-3335, P300:3345 |
| Período fechado | Não reabre; estorno tardio desconta no período aberto | Pessoas | P300:2562 |
| Ranking por tarefa | Ignora tarefa própria; números batem com o extrato; cada um vê o próprio departamento | Pessoas | P300:3319-3320 |
| Métrica de gestão | Não mexe em ponto nem em penalidade | Pessoas | P300:2829 |
| Alto potencial | Entrega no prazo pesa 0,3 no pilar de desempenho; sem dado o valor é neutro (50) | Pessoas | P300:3362-3365 |
| Competência "Resolução de Problemas" | 15 pontos por quest até 100; proposta de 5 por tarefa no prazo, janela de 90 dias (pendente) | Pessoas | P300:3407-3409 |
| Sinal de desengajamento | Concluídas e atrasadas em 30 dias, atraso médio em dias úteis, 30 dias contra os 30 anteriores | Pessoas | P300:3420-3424 |
| Pontos de partida (pendente) | No prazo: 50 XP e 25 moedas; atrasada: desconto de 25 XP e metade das moedas | — (jogo) | P300:40 |
| Jogos (pendente) | Guerra: peso 10 concluída e 5 no prazo; chefão: 10 de dano; 3 cartas; combo até 3x | — (jogo) | P300:3090, P300:3180, P300:3200, P300:3230 |
| Bingo | 6 das 24 casas dependem de tarefa; metas 1/5/15 concluídas, 3/10 no prazo, 5 sem retrabalho | — (jogo) | P300:3255, P300:3287 |
| Conquistas | Marcos de 1, 10, 50 e 100 tarefas aceitas | — (jogo) | P300:3776 |
| Liga semanal | Fecha toda segunda; sobe e desce quem está na ponta | — (jogo) | P300:4632 |
| DD-80 (pendente) | "O Zapp entrega todos os avisos, cada sistema só gera"; cada aviso tem um único gerador | Todos (alertas) | P300:2934, P300:2939 |
| Aviso sem repetição | Chave de negócio obrigatória; aviso repetido com a mesma chave é ignorado | Todos (alertas) | P300:2954 |
| Silêncio | Adia, nunca descarta; adiar não gasta tentativa; urgente fura; sem preferência gravada = tudo ligado; se a leitura da preferência falhar, o aviso sai | Todos (alertas) | P300:2968-2969 |
| Entrega no celular | Até 3 tentativas, espera de 400 ms a 5 s; aparelho que responde 404/410 é desativado; sem aparelho ativo o aviso fica só no sino do Zapp | Comunicação, Sistemas | P300:2983-2984 |
| Um aviso por fato | Cada fato gera no máximo um aviso por pessoa | Todos (alertas) | P300:3073 |
| Quem emite evento | O sistema dono da tarefa; o Zapp não reemite evento que não é dele; o Task Gifts recebe direto do dono | Sistemas | P300:4364, P300:4407 |
| Tela de tarefa | Não mostra ponto; ponto só no extrato do Task Gifts | Pessoas | P300:2874 |
| Privacidade no feed e na IA | Sem título nem cliente da tarefa | Pessoas | P300:3215, P300:3440 |
| Prazo NR-1 | Crítico 30, alto 60, moderado 90 dias | Pessoas | P300:4141 |
| Ligar aos poucos | Um jogo por vez, 14 dias de acompanhamento, relatório assinado pelo dono | Sistemas | P300:3495-3503 |
| Ação destrutiva | Tem rota de volta documentada e testada antes de rodar; nada é apagado sem contar antes | Sistemas | P300:4535, P300:3537 |



## 3. Dados disponíveis por painel

### Consolidado

| Painel | O que já existe, segundo o manual | Estado | Evidência |
|---|---|---|---|
| Visão geral | Sem fonte única. Jornada depende do retorno de status ao Champions | [A CONSTRUIR] | 00:339; 03:141 |
| Comercial | Pipeline, conversão em pedido, metas e ranking no Champions; motivo de perda opcional; orçamento do Gifts, desconto e comissão com defeito | [CONSTRUÍDO] / [PARCIAL] / [DEFEITO] | 04:225 |
| Rentabilidade | Frete e rateio só no painel da VPS; custo no Gifts (vendedor não vê) | [A CONSTRUIR] | J:1681; 03:166 |
| Financeiro | Alçada construída; boleto e régua sem teste; conta a receber nascendo da venda e NF a construir; cobrança real em planilha | [PARCIAL] | 04:488, 04:519 |
| Compras | Recepção de pedido construída; eventos de saída do Supply a construir; faixa Normal/Risco/Atrasado parcial | [PARCIAL] | 04:320, 04:327 |
| Estoque | Importar NF e conferir volumes, formulário de triagem com fotos; aprovar não move nada; bip por setor a construir | [PARCIAL] | 04:383, 04:400 |
| Gravação | Fila e quadro com cerca de 650 ordens exercitadas; agenda por máquina; postos reais, primeira peça e aviso de perda a construir | [PARCIAL] | 04:422 |
| Logística | Cotação avulsa sem vínculo com pedido; rastreio só Rodonaves; Lalamove com dado de demonstração; espelho de 86.825 linhas correto | [PARCIAL] | 04:352; C:249-256 |
| Comunicação | Zapp sem API para outros sistemas; SLA de 1ª resposta 30 min no Zapp; Hello → Singu a construir | [PARCIAL] | 00:341; P200:2466; 03:151 |
| Pessoas | DP V3 com estrutura de demonstração; feriados e dia útil construídos; evento de colaborador criado sem assinante; tarefas sem uso | [PARCIAL] | 04:537, 04:555; MPT:170 |
| Sentinela | Registra telas e teclas; quadro genérico sem dado | não descrito nesta frente | C:163; TKC:70 |
| Visão | Sem quadro; desenho de câmeras por setor e bancada | não descrito nesta frente | TKC:67; 04:368 |
| Sistemas | Visão de saúde da fila de eventos; painéis de SLA e exceções parciais; dois dialetos de assinatura incompatíveis entre sistemas | [PARCIAL] | APE:117; C:387-409 |


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


| Painel | Dado que existe (sistema dono) | Estado | Evidência |
|---|---|---|---|
| Visão geral | Status do pedido só com 5 valores no Champions; os 19 status por evento ainda não chegam | [A CONSTRUIR] (retorno de status) | 03:113-141 |
| Comercial | Leads e colunas no Champions; funil `/pipeline`; cadência de follow-up; inatividade por etapa; numeração do orçamento no Gifts; motivo de perda opcional | [PARCIAL]; gatilho de inatividade [CONSTRUÍDO] | 03:639-687; 03:938; 03:172 |
| Rentabilidade | Preço (VP+VG)×M e markup no Gifts; margem e kits só no painel da VPS (FA-26); frete rateado por valor | [PARCIAL]; risco crítico | 03:166; 03:723-777; 03:270 |
| Financeiro | Fila "Clientes › Análise de crédito" no Finance; régua de cobrança agendada; títulos por pedido a construir | [PARCIAL]; régua [CONSTRUÍDO, SEM TESTE] | 03:1092; 03:1219; 03:327 |
| Compras | Cotações e geração de ordem no Supply; homologação no Singu; espelho XBZ parado desde 04/12; ~3.350 itens de compra só no painel da VPS × 34 no Supply | [PARCIAL] | 03:217; 03:1331-1332; 03:1421 |
| Estoque | Recebimento, triagem, armazenagem no Estoki; reserva não existe; sem vínculo com o Champions | [PARCIAL] | 03:249-251; 03:256 |
| Gravação | ~650 ordens, 50 postos, filas, status "pausada" no Fast; primeira peça e tempos de manuseio não existem | [PARCIAL] | 03:252-255 |
| Logística | Estados de coleta no Loggi; corridas no Lalamove; rastreio automático só em 2 transportadoras; data-limite de despacho a construir | [PARCIAL] / [A CONSTRUIR] | 03:229; 03:273; 03:205 |
| Comunicação | Zapp recebe ~9 mil mensagens/semana; fila Zapp→Singu com 479 itens mortos; Hello→Singu a construir; gateway de envio do Zapp 0 de 102 etapas | [PARCIAL] / [A CONSTRUIR] | 03:153; 03:151; 03:875 |
| Pessoas | Regras de tarefa por função (3 a 18 nesta parte), a maioria ainda não construída; OCI no DP V3 | maioria [A CONSTRUIR] | S0.6; 03:237-245 |
| Sentinela | não encontrado nesta parte (só o risco do PDF público no alerta do n8n) | — | 03:449 |
| Visão | não encontrado nesta parte | — | — |
| Sistemas | Marca de estado por passo; riscos FA por passo; contagem de fluxos n8n e robôs do Bitrix | disponível no manual, não em banco | 03:65-102; 03:412-430 |


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


**Visão geral (jornada)**

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Espelho do pedido "Em produção" (P19–P33) no Champions | Champions | [A CONSTRUIR] | J:1391 |
| Expedido / Entregue no Champions | Champions | [PARCIAL] (status só no Loggi/Lalamove/Estoki) | J:2264, J:2360 |
| Tempo esperado por etapa (4 h / 8 h / 8 h / 24 h) | regra DD-159 | regra escrita; cálculo "de verdade" [A CONSTRUIR] (RB-108) | J:1799 |

**Compras**

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| OC emitida (`compra.emitida`) | Supply | [PARCIAL] | J:1392 |
| Faixa Normal/Risco/Atrasado do fornecedor | Supply `src/lib/kanbanSla.ts` | [CONSTRUÍDO] (alerta por data) | J:1563 |
| Primeira peça do fornecedor | Supply | [A CONSTRUIR] | J:1564 |
| Ocorrência com fornecedor (OCF) | Supply/Estoki | [PARCIAL]: aviso por e-mail no Estoki; sem registro de OCF | J:1776, J:1483 |
| Status do pedido em XBZ/SPOT | n8n → Bitrix (legado) | legado ativo só SPOT | J:1548-1549 |
| Cotação de gravadora por técnica | Supply | [A CONSTRUIR] | J:2023 |

**Financeiro**

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Pagamento PIX/boleto com idempotência | Finance `asaas-proxy` | [PARCIAL] (paga, sem travas) | J:1477 |
| Alçada | Finance `RegistrarPagamentoDialog.tsx` | [PARCIAL] (um aprovador acima de um valor; sem soma do dia) | J:1485 |
| Conciliação | Finance, tabela `regras_conciliacao` | [PARCIAL]; executor NÃO VERIFICADO | J:1475 |
| Contas a receber por vencimento | Finance `ContasReceberKanban.tsx` | [PARCIAL] | J:2409 |
| Régua de cobrança agendada | Finance (migration `agendar_regua_cobranca`) | [PARCIAL] | J:2414 |
| Emissão de NF | Finance `NovaNFeForm.tsx` | [A CONSTRUIR] (desligada; NF real sai do Painel da VPS + Bling) | J:2215 |
| `nf.autorizada`, `titulo.pago`, `pagamento.efetuado` | Finance | [A CONSTRUIR] | J:2214, J:2411, J:1473 |

**Estoque**

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Recebimento conferido | Estoki | [PARCIAL] (estado só interno) | J:1780 |
| Alerta de divergência de quantidade | Estoki, função `alerta-divergencia-fornecedor` | [PARCIAL] | J:1782 |
| Triagem (tarefa tipo triagem; amostragem AQL) | Estoki, tabela `tarefas` | [PARCIAL] | J:1824-1825 |
| Aprovadas/reprovadas/conserto gravados | Estoki | não grava (FA-30) | J:1851 |
| Pedido completo | Estoki, função `picking-confirm` | [PARCIAL] | J:2103 |
| Perdas de estoque | Estoki `ocorrencias_perda` | existe | J:1483 |
| Tipo de tarefa `armazenagem` | Estoki | existe (sem gatilho) | J:1871 |

**Gravação**

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Agenda por máquina e horário, sem conflito | Fast `check_job_overlap`, calendário | [CONSTRUÍDO] | J:1916-1917 |
| Ordem com máquina; `technical_sheets` | Fast | existe, com testes | J:2671-2672 |
| Perdas | Fast `production_losses` | [PARCIAL] (registro sim, regra não) | J:1975 |
| Coluna "Atrasado" | Fast | [PARCIAL] (coluna sim, aviso não) | J:1974 |
| Manuseio (`packaging_tasks`, `packaging_checklist_items`) | Fast | [PARCIAL] (só interno) | J:1973, J:2059 |
| 50 estações / 15 tipos | Bitrix Booking | [A CONSTRUIR] no Fast | J:1923 |

**Logística**

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Ranking de transportadoras | Loggi `useCarrierRankings` | [CONSTRUÍDO] | J:1656 |
| Cotação Rodonaves / Melhor Envio | Loggi (funções) | [PARCIAL] | J:1656 |
| Conferência de volumes na coleta | Loggi `PickupConference.tsx` | [CONSTRUÍDO] | J:1729 |
| Corrida Lalamove (pedir, cancelar, taxa de urgência) | Lalamove V2 | [CONSTRUÍDO]; trocar motorista [CONSTRUÍDO, SEM TESTE] | J:1731 |
| Rastreio | Loggi | [PARCIAL] (Rodonaves) | J:2313 |
| Entrega com comprovante | Loggi/Lalamove | [PARCIAL] | J:2361 |
| Frete a pagar (CT-e × cotação) | Loggi | [A CONSTRUIR] | J:2459 |

**Comercial**

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Pós-venda e NPS | Champions | [PARCIAL] | J:2496 |
| Rodízio de carteira e histórico | Singu `rotacionar_carteira`, `useCarteira.ts` | [CONSTRUÍDO, SEM TESTE] | J:2625-2626 |
| Ranking e metas de vendas | legado n8n (inativo) → herdeiro Champions | sem cartão | J:2566-2578 |

**Comunicação:** avisos ao cliente (despacho, risco, cobrança, NPS) saem hoje pela Evolution direta, fora do Zapp (J:2264, J:2313, J:2415). Indicador pronto: não encontrado.
**Rentabilidade:** centro de custo por negócio e por item é cartão (RB-146, J:2472); custo de frete e rateio estão só no painel da VPS (J:1681).
**Pessoas, Sentinela, Visão:** nada encontrado nesta parte.
**Sistemas:** casos de falha silenciosa listados em S1/Q28.



#### ▸ Departamentos (04, inteiro)


| Painel | Dado | Onde está | Estado |
|---|---|---|---|
| Comercial | Pipeline, conversão em pedido, metas, ranking | Champions | [CONSTRUÍDO] (04:225) |
| Comercial | Motivo de perda | Champions /pipeline | [PARCIAL] — opcional (04:225) |
| Comercial | Tempo de orçamento 4/24/48 h | Champions/Gifts | [PARCIAL]; orçamento do Gifts [DEFEITO] (04:229, 04:225) |
| Comercial | Carteira parada, rodízio | Singu | [CONSTRUÍDO, SEM TESTE] (04:611, 04:974) |
| Comercial | Lead distribuído e 1º contato | Champions | [PARCIAL] (04:198) |
| Comercial | Tempo e rodadas de layout | Design | [A CONSTRUIR] (04:256) |
| Compras | Recepção do pedido, alçada | Supply | [CONSTRUÍDO] / [PARCIAL] (04:320) |
| Compras | Em produção Normal/Risco/Atrasado | Supply | [PARCIAL] (04:327) |
| Compras | Eventos de saída, +2%/+3% | Supply | [A CONSTRUIR] (04:320) |
| Compras | Status do pedido no fornecedor (SPOT, XBZ) | Supply | [A CONSTRUIR] / [PARCIAL] (04:636, 04:1000) |
| Logística | Rastreio e risco | Loggi | [PARCIAL] — só Rodonaves (04:662) |
| Logística | Cotação multi-transportadora | Loggi | [PARCIAL] — 2 de 13 (04:1011) |
| Logística | Corridas (frete interno) | Lalamove V2 | [CONSTRUÍDO, SEM TESTE]; 50 pedidos são demonstração (04:352) |
| Logística | Data-limite de despacho, nota do frete, frete a pagar | Loggi/Champions | [A CONSTRUIR] (04:352, 04:356) |
| Estoque | Conferência de volumes, triagem com AQL | Estoki | [CONSTRUÍDO] (04:383, 04:400) |
| Estoque | Produtividade | Estoki (`useProdutividade`) | Existe no código; conteúdo NÃO VERIFICADO (04:702) |
| Estoque | Bip por setor, quarentena, OCF | Estoki | [A CONSTRUIR] (04:383, 04:400) |
| Gravação | Fila, ordem com máquina, calendário por máquina | Fast | [CONSTRUÍDO] — cerca de 650 ordens de exercício (04:422) |
| Gravação | Postos reais, capacidade, primeira peça, perda | Fast | [A CONSTRUIR]; perda aceita [DEFEITO] (04:422, 04:431) |
| Gravação | Tarefa de embalagem com checklist | Fast | [CONSTRUÍDO]; START/STOP [A CONSTRUIR] (04:445) |
| Financeiro | Alçada de pagamento | Finance | [CONSTRUÍDO] (04:519) |
| Financeiro | Régua de cobrança, conciliação, boleto | Finance | [CONSTRUÍDO, SEM TESTE] (04:488) |
| Financeiro | Inadimplência por faixa | Finance (BI) | [PARCIAL] (04:1054) |
| Financeiro | Conta a receber nascendo da venda; NF | Finance | [A CONSTRUIR] (04:488) |
| Financeiro | Auditorias de saída por tipo; categorias de conciliação | Finance | [A CONSTRUIR] (04:529) |
| Pessoas | Colaboradores, cargos, departamentos | DP V3 | [PARCIAL] — estrutura de demonstração (04:537) |
| Pessoas | Feriados e hora útil | DP V3 | [CONSTRUÍDO]; leitura pelos outros em PR aberta (04:555) |
| Pessoas | Tarefas por pessoa | promo-tarefas | [PARCIAL]; adoção [A CONSTRUIR] (04:80) |
| Pessoas | Admissão com checklist; vale 30% | DP V3 | [CONSTRUÍDO] (04:555, 04:557) |
| Sentinela | Análise de atividade | Sentinela V2 | [PARCIAL] (04:1079) |
| Visão | Detecção de ausência por câmera | Visão | Estado não informado nesta parte; é desenho do dono (04:368) |
| Sistemas | Saúde de infraestrutura | n8n | Fica no n8n; 3 monitores com defeito (04:1087-1095) |
| Visão geral | Eventos entre sistemas (jornada) | Vários | A maioria [PARCIAL] "só interno" ou [A CONSTRUIR] (04:387, 04:404, 04:426, 04:449, 04:467) |


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


Estado conforme o próprio material.

**Visão geral**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Tarefas delegadas vencidas (`tarefa.atrasada`) | promo-tarefas | [CONSTRUÍDO] no motor; nenhum sistema adotou; Promo 360 não é destino | MPT:106, 143, 170 |
| Etapa de cada pedido (espelho pelos eventos #15, #20–#25) | Champions, quadro Pedido | [A CONSTRUIR] | APE:339 |
| Tela de acompanhamento de pedidos | Champions `/acompanhamento-pedidos` | existe "pela doc" | PBS:115 |
| Calendário de feriados | DP V3 (`feriados`, `eh_dia_util_br`) | [CONSTRUÍDO] | APE:532; TKC:83 |

**Comercial**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Funis com colunas no banco, probabilidade, saúde do funil, motivo de perda | Champions | existe (17 testes) | TKC:57 |
| Tarefas do vendedor (tipo, prioridade, prazo, cliente) e fila automática | Champions | existe | TKC:57 |
| Monitor de prazo do lead (padrão 24 h) | Champions | [PARCIAL] | TKC:325 |
| Regras de inatividade por etapa (leve, moderado, crítico) | Champions | [CONSTRUÍDO] | APE:169 |
| Cadência de follow-up do orçamento | Champions | [PARCIAL] | TKC:329 |
| Orçamento por status; número do orçamento | Gifts | quadro existe; número [CONSTRUÍDO] | TKC:61; APE:349 |
| Pedido de aprovação de desconto | Gifts | [PARCIAL] | APE:350 |
| Agenda de atividades do vendedor | Champions | NÃO VERIFICADO | TKC:77 |

**Rentabilidade** — nada encontrado nesta parte além da regra da tiragem e da NF de transporte (S2).

**Financeiro**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Contas a receber em colunas por vencimento | Finance | existe (não arrasta) | TKC:63 |
| Fila de análise de crédito, decisão e aviso ao Champions | Finance | [PARCIAL] / evento [CONSTRUÍDO] | TKC:330 |
| Alçada de aprovação (um aprovador acima de um valor) | Finance | [PARCIAL] | TKC:322; APE:171 |
| Pagamento por PIX com chave contra duplicidade | Finance | [PARCIAL] (sem as travas) | APE:73 |
| Régua de cobrança agendada | Finance | [PARCIAL] | TKC:352 |
| Emissão de NF | Finance | [A CONSTRUIR] (desligada de propósito) | APE:75 |
| Eventos `conta_pagar.criada` / `conta_pagar.liberada` | Finance | contrato registrado | MPT:157-158 |

**Compras**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Kanban de solicitações e de compras com alerta por data de necessidade | Supply | existe; alerta [CONSTRUÍDO] | TKC:59; APE:391 |
| Calendário de entregas previstas dos fornecedores | Supply | existe | TKC:80 |
| Itens parados na triagem do Supply (284) | Supply | dado de 06/12 | TKC:337 |
| Fornecedor homologado (sim/não, data) | Singu | [PARCIAL] | APE:285 |
| Fila de saída de eventos | Supply | [CONSTRUÍDO, SEM TESTE]; "hoje vazia" | APE:166; TKC:378 |

**Estoque**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Tabela `tarefas` com tipo (recebimento, triagem, armazenagem, expedição), status (inclui bloqueada e atrasada), prioridade, armazém | Estoki | [PARCIAL] | TKC:64, 342 |
| Alerta de divergência (quantidade ≠ pedida) | Estoki | [PARCIAL] | APE:297 |
| Amostragem de qualidade | Estoki | [PARCIAL] | APE:435 |
| Confirmação de separação (pedido completo) | Estoki | [PARCIAL] | APE:446 |

**Gravação**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Jobs por coluna (5 + pausado, atrasado, retrabalho), com limite por coluna | Fast | existe | TKC:56 |
| Agenda por máquina, dia e horário (data, início, fim); trava de conflito | Fast | [CONSTRUÍDO] | TKC:76; APE:79 |
| Registro de perdas | Fast | [PARCIAL] (a regra não existe) | APE:298 |
| Tarefas e checklist de embalagem | Fast | [PARCIAL] (só interno) | TKC:347; APE:416 |
| Cadastro das 50 estações | Fast | [A CONSTRUIR] | TKC:85 |

**Logística**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Kanban de entregas, ao vivo | Loggi | existe | TKC:60 |
| Calendário de coletas e entregas com teto por dia | Loggi | existe | TKC:79 |
| Ranking de transportadoras | Loggi | [CONSTRUÍDO] | APE:77 |
| Conferência de volumes na coleta | Loggi | [CONSTRUÍDO] | APE:461 |
| Corridas: pedir, cancelar, taxa de urgência | Lalamove | [CONSTRUÍDO] | APE:78 |
| Rastreio Rodonaves | Loggi | [PARCIAL] | APE:462 |

**Comunicação**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Horário de atendimento por conexão | Zapp | existe | TKC:83 |
| Encerramento de conversa parada e pesquisa de satisfação | Zapp | [CONSTRUÍDO] | APE:544 |
| "Promessa da conversa vira tarefa" | Zapp | [CONSTRUÍDO] | APE:542 |
| Gateway de mensagens (saída dos avisos) | Zapp | [A CONSTRUIR] (0 de 102 etapas) | APE:540 |
| Legado: 1.768 ligações desde 01/11; 5 linhas | Bitrix (telefonia) | "funciona hoje no Bitrix" | PBS:16, 532 |

**Pessoas**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Colaborador, departamento, chefe | DP V3 → `acesso_usuario` | modelo pronto; alimentação por evento não implementada | MPT:25, 161 |
| Tarefas por responsável (abertas + 30 dias) | promo-tarefas, API `listar` | pronta; sem adoção | MPT:112 |
| Conclusão no prazo, atraso em horas úteis, reabertura | eventos `tarefa.*` | [CONSTRUÍDO] no motor | MPT:102, 150 |
| Admissão com checklist por etapa; recrutamento; férias; turnos; treinamentos | DP V3 | [CONSTRUÍDO] (admissão) | TKC:58, 81; APE:527 |
| Férias com aprovação | DP V3 | [PARCIAL] | APE:530 |
| Pontos por tarefa (`task_scores`) | Task Gifts | parado; sem tela | TKC:68, 294 |

**Sentinela** — só um componente de quadro genérico "sem dado" (TKC:67). **Visão** — sem quadro; agenda simples (TKC:70, 82).

**Sistemas**

| Dado | Fonte | Estado | Evidência |
|---|---|---|---|
| Saúde da fila de eventos (`evento_fila_saude`), entregas, falhas de publicação | kit de eventos do promo-tarefas | pronto no kit; sem adoção (o front só lê as tarefas do Zapp) | MPT:115, 170 |
| Fila de saída com "morto" e alerta | Supply, Champions | [CONSTRUÍDO] (Champions) | APE:166 |
| Rotinas agendadas por sistema: Champions 37, Gifts 75, Loggi 28, Singu 25, DP 24, Supply 14, Zapp 13, Finance 10, Lalamove 6; Design, Fast e Estoki 0 | contagem de 06/12 | dado de leitura | APE:117 |
| Estado de cada evento, regra e robô (contagens) | manual | dado de leitura | APE:4, 548; TKC:354 |
| Versão do componente em cada sistema (`.promo-tarefas.lock`) | cada repositório | desenho | TKC:131-132 |



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


Regra geral desta parte: **nada está [CONSTRUÍDO]**. O que existe é peça no código (parcial) ou contrato de evento.

**Eventos que o plano diz já estarem no registro de contratos (39 contratos, PLANO:250):** `orcamento.criado`
(PLANO:771), `pedido.criado` (PLANO:819), `pedido.alterado` (PLANO:871), `pedido.cancelado` (PLANO:920),
`compra.emitida`, `coleta.realizada`, `triagem.ok`, `gravacao.concluida`, `manuseio.concluido`, `pedido.despachado`,
`pedido.entregue` (PLANO:889), `os.aberta`, `os.fechada` (PLANO:1171), `colaborador.desligado` (PLANO:692),
`fornecedor.chave_pix.validada/bloqueada` (PLANO:657), `produto.variante.indisponivel` (PLANO:1602),
`tarefa.criada` e `tarefa.atualizada` v1 (**sem produtor**, PLANO:311). Estar no registro não prova que o sistema
dono já emite (não verificado por mim; o plano também não afirma).

**17 eventos novos a criar (PLANO:299):** `lead.criado`, `lead.atribuido`, `orcamento.enviado`,
`orcamento.pendente_aprovacao`, `layout.solicitado`, `layout.entregue`, `mockup.aprovado` (PLANO:250);
`pedido.formalizado`, `pedido.completo`, `recebimento.conferido`, `compra.coleta_autorizada`,
`compra.primeira_peca_pronta` (PLANO:267); `credito.solicitado`, `credito.decidido`, `titulo.pago`,
`aviso.financeiro.boleto`, `fornecedor.criado` (PLANO:283).

| Painel | Dado (evento, tabela, campo, tela) | Estado | Evidência |
|---|---|---|---|
| Visão geral | Jornada por etapa: colunas dos quadros Pedido (Champions), Compras (Supply), Gravação e Manuseio (Fast) + eventos de produção que movem o espelho "Em produção" (faixa Normal / Risco / Atrasado) | [A CONSTRUIR] | PLANO:821, PLANO:885-889 |
| Visão geral | "Tarefas delegadas vencidas": tabela `tarefas` por sistema, evento `tarefa.atrasada` (varredura diária), faixa da régua gravada na tarefa | [PARCIAL] (varredura só para pontos) | PLANO:477, PLANO:86 |
| Visão geral | Botão "delegar": API de tarefas com ação `criar` e chave de idempotência | [PARCIAL] (hoje só listar e atualizar) | PLANO:588 |
| Comercial | Quadros Leads, Funil de vendas, Pedido; motivo de perda de lista fechada; cadência de follow-up; `check-lead-sla` e `LeadSLAMonitor` já existem no Champions | [PARCIAL] / [A CONSTRUIR] | PLANO:721, PLANO:734, PLANO:770 |
| Comercial | Orçamentos: quadro do Gifts (9 colunas); `orcamento.criado`; `discount_approval_requests` já grava pedido de desconto; rotina `daily-expire-quotes` (03:30) | [PARCIAL] | PLANO:993, PLANO:1023, PLANO:1060 |
| Comercial | Relógio do orçamento em pedaços: `layout.solicitado` → `layout.entregue` → `mockup.aprovado` → `orcamento.enviado` → `pedido.formalizado`, com rodada e versão na chave | [A CONSTRUIR] | PLANO:250 |
| Comercial | Carteira: quadro Carteira do Singu, `singu.carteira.transferida`, função de rodízio (existe, sem teste) | [PARCIAL] | PLANO:671 |
| Rentabilidade | Pedido de desconto e margem < 2x (Gifts); custo já gasto em cancelamento (`pedido.cancelado` v1 traz `fase_em_que_cancelou`, `custo_incorrido`, `destino_do_sinal`); perdas da gravação (`gravacao.perdas`); alteração de valor da OC (antes, depois, motivo) | [PARCIAL] | PLANO:1023, PLANO:813, PLANO:1527, PLANO:1329 |
| Financeiro | `pagamento.solicitado` (parcelas e gatilho), `pagamento.efetuado`, alçada R$ 5.000, `credito.*`, `titulo.pago`, `aviso.financeiro.boleto` (D-1, D0, atraso) | [PARCIAL] / [A CONSTRUIR] | PLANO:283, PLANO:434, PLANO:1341 |
| Compras | Quadro Compras de 11 colunas; `pedido.criado` → `compra.emitida` (tempo do pedido até a compra); ranking mais barato/mais rápido; alçada; motivo de pendência de lista fechada; cor pelo prazo do fornecedor; OCF | [PARCIAL] | PLANO:1242-1251, PLANO:1276, PLANO:1357 |
| Compras | Números do legado: 284 solicitações paradas sem valor ou data; 294 aprovações pendentes na conta provisória de TI | dado do estado atual | PLANO:1273, PLANO:1290 |
| Estoque | `triagem.ok`, `recebimento.conferido` (com divergência), `ocorrencia.aberta`; insumos internos com mínimo e máximo no Finance | [A CONSTRUIR] (detalhe no B4) | PLANO:267, PLANO:1204, PLANO:1395 |
| Gravação | Quadro com raia por máquina; `recurso_id`, `inicio_previsto`, `fim_previsto`; START/STOP; `gravacao.concluida`; perdas; 1ª peça com aprovador; `maintenance_schedules` / `tpm_executions` (manutenção) | [PARCIAL] | PLANO:545, PLANO:1444, PLANO:1496, PLANO:1581 |
| Logística | `compra.coleta_autorizada` → "Planejar coleta"; `coleta.realizada`; `pedido.despachado`; `pedido.entregue`; coleta "interna SP/externa" | [A CONSTRUIR] (detalhe no B4) | PLANO:272, PLANO:889, PLANO:1394 |
| Comunicação | `interacao.registrada` (Zapp #35, Hello #36, Fuxico #37) fechando a tarefa "Registrar interação"; avisos pelo gateway do Zapp; `tarefa_notificacoes` | [A CONSTRUIR]; "gateway de mensagens sem API para os outros sistemas (pré-requisito de todos os avisos)" | PLANO:708, PLANO:462, PLANO:62 |
| Pessoas | Base comum de tarefas: `tarefas` (responsável, status, prazo, origem atribuída/própria, resultado, motivo de cancelamento, tempo gasto), `tarefa_eventos` (histórico com autor), evento `tarefa.delegada` (de/para/motivo), `tarefa_decisoes` | [PARCIAL] (tabelas existem; tela e regras não) | PLANO:149, PLANO:161, PLANO:419 |
| Pessoas | Visão do chefe: resumo por pessoa (paradas, em execução, concluídas, pendências) | [PARCIAL] | PLANO:532 |
| Sentinela | nada nesta faixa além do legado (bot no relatório diário) | — | PLANO:70 |
| Visão | nada nesta faixa | — | — |
| Sistemas | `robo_execucoes` e passos; execução "morta"; `tarefa_inbox.resultado` (evento inválido); modos avisar/exigir; fila de integração do Design (8 tentativas, "dead"/"skipped"); DLQ do Lux; retorno falho do Champions no Gifts (`crm-callback-alerts`) | [A CONSTRUIR] / [PARCIAL] | PLANO:299, PLANO:323, PLANO:1061, PLANO:1219, PLANO:971 |

Campos do motor que um painel pode ler (quando existirem): sistema, time, quadro, coluna, status (6), responsável,
prioridade, prazo, SLA, origem, campos travados, etiquetas (Urgente, Alta, Atrasado, Evento), motivo de
cancelamento, motivo de espera, resultado, tarefa-mãe, recurso, início/fim previstos, até 10 campos próprios por
quadro (PLANO:86, PLANO:590, PLANO:588, PLANO:1245).



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


Regra de leitura: "existe no registro" = contrato de evento já registrado, segundo o plano. Isso **não** prova que há dado circulando (os sistemas estão em implantação).

#### Visão geral
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Tarefas delegadas atrasadas (`tarefa.atrasada`, `dias_uteis_atraso`, `origem`) | promo-tarefas, varredura 08:15 | [PARCIAL] | P200:2818–2831 |
| Escaladas +2/+3 para a direção | régua (A-30) | [A CONSTRUIR] | P200:2758–2777; 3259 |
| Quadro Diretoria (decisões e aprovações pendentes) | sistema a definir | [A CONSTRUIR] | P200:2758–2777 |
| Resumo diário executivo | n8n 240, com erro em 05–06/12 | legado com defeito | P200:2758–2777; 2169–2186 |
| Estágio de cada área no corte do Bitrix | quadro Corte do Bitrix | [A CONSTRUIR] | P200:3154 |

#### Comercial
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Lead distribuído e 1º contato em 1 h | Champions; `lead.criado`/`lead.atribuido` a criar | [A CONSTRUIR] | P200:3217–3219 |
| Motivo de perda do lead | quadro Leads, coluna Perdido | [A CONSTRUIR] | P200:3217–3219 |
| Pós-venda por vendedor | Champions | [A CONSTRUIR] | P200:3048–3049 |
| Desconto acima de 15% aguardando | Fator X /approvals | [A CONSTRUIR] | P200:2543–2561 |
| Premiação/campeonato | Champions apura, DP paga | [PENDENTE DONO] (DD-55) | P200:2930–2941 |
| Volume legado | 20.122 leads no Bitrix; 473 de 474 desde 01/11 vieram de ligação de número desconhecido | dado do legado | P200:3215 |

#### Rentabilidade
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Frete cotado × CT-e × boleto | Loggi | [A CONSTRUIR] | P200:1896–1910 |
| Custo de corrida e taxa de urgência | Lalamove V2 | [A CONSTRUIR] | P200:1926–1942 |
| Perdas/baixas com alçada | Estoki / Finance | [A CONSTRUIR] | P200:1737–1752 |
| Reentrega paga por quem errou | Loggi | [A CONSTRUIR] | P200:1878–1894 |
| Comissão | `comissao.apurada` fora do registro; data de pagamento NÃO DEFINIDA | [A CONSTRUIR] | P200:2016–2034 |
| Frete interno | sem tarefa, sem evento | não existe | P200:55 |

#### Financeiro
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| `pagamento.solicitado`, `conta_pagar.criada`, `conta_pagar.liberada`, `pagamento.efetuado`, `fornecedor.chave_pix.bloqueada/validada` | registro de eventos (já registrados) | [PARCIAL] | P200:3065–3068 |
| Aprovações com valor, alçada e tempo de resposta | trilha E-05 | [PARCIAL] | P200:3303–3306 |
| Contas a pagar e a receber da semana | lista de segunda 07h | [A CONSTRUIR] | P200:2050–2066 |
| Vencidos por idade (1/3/7/30/60) | Finance | [PARCIAL] | P200:2101–2116 |
| `nf.autorizada`, `pedido.entregue`, `romaneio.pronto` | já registrados | [PARCIAL] | P200:3032–3033 |
| Entregue sem faturamento | relatório semanal | [A CONSTRUIR] | P200:2135–2150 |
| Fechamento mensal, DRE, centro de custo | Finance | [A CONSTRUIR] | P200:2169–2186 |
| Impostos a vencer, apuração mensal | Tributus | [A CONSTRUIR] | P200:2188–2203 |
| Relatório semanal de inadimplência; mensal de comissão | calendário E-09 | [A CONSTRUIR] | P200:3373–3374 |

#### Compras
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| `os.fechada` → `compra.emitida` → `triagem.ok` (tempo do pedido fechado até a compra e até a entrada) | já registrados | [PARCIAL] | P200:3097–3098 |
| Compra pendente há mais de 24 h | alerta citado | [PARCIAL] | P200:3097 |
| Cotação em 8 h úteis | evento de cotação respondida a registrar | [A CONSTRUIR] | P200:3241 |
| Reprovação na triagem por motivo | Estoki | [A CONSTRUIR] | P200:1674–1688 |
| OCF sem resposta 48 h | escalada à diretoria | [A CONSTRUIR] | P200:2758–2777 |

#### Estoque
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| `coleta.realizada`, `recebimento.conferido`, `triagem.ok`, `manuseio.concluido` | registro de eventos | [A CONSTRUIR] nos quadros | P200:1644–1768 |
| Tempo de permanência por etapa | bip de custódia | [A CONSTRUIR] | P200:1721–1735 |
| Acuracidade (contagem cega) | Inventário | [A CONSTRUIR] | P200:1737–1752 |
| Material sem pedido há 30 dias | Armazenagem | [A CONSTRUIR] | P200:1705–1719 |

#### Gravação
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Agenda de gravação; passagem de turno; rastreabilidade de lote | telas do Fast | existem como telas (segundo a revisão) | P200:3046; 3390 |
| Revisão de arte 8 h úteis | quadro TIME / ARTES | [PARCIAL] | P200:3082 |
| Demais indicadores | fora desta parte (B3) | — | — |

#### Logística
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Cor normal/risco/atrasado por pedido | quadro Logística | [A CONSTRUIR] | P200:1786–1798 |
| `pedido.despachado`, `pedido.entregue` | já registrados | [PARCIAL] | P200:3032; 3049 |
| Entregas da semana | lista de segunda 07h | [A CONSTRUIR] | P200:1848–1862 |
| Ocorrências por tipo | Loggi | [A CONSTRUIR] | P200:1878–1894 |
| Corridas (`corrida.*`) | Lalamove V2 | [A CONSTRUIR] | P200:1912–1958 |

#### Comunicação
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| SLA de 1ª resposta (vermelho 30 min) | Zapp | [A CONSTRUIR] | P200:2459–2481 |
| `conversation_tasks` → tarefas | Zapp | [PARCIAL] | P200:2483–2503 |
| Ligações (1.768 desde 01/11), perdidas, retornos | Hello / Bitrix (5 linhas Fale Fácil ainda no Bitrix) | [A CONSTRUIR] | P200:2505–2541; 3215 |
| Scorecard e coaching semanal; `queue-metrics-check` | Hello | [A CONSTRUIR] | P200:2523–2541 |
| E-mail | nenhum evento `email.*`; quem envia 1-a-1 é pendente | não existe | P200:2563–2579 |

#### Pessoas
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| `colaborador.criado/atualizado/desligado` | DP V3 (já no registro) | [PARCIAL] | P200:2228–2285; 3395 |
| Atestado (quadro de 5 colunas) | DP V3 | [PARCIAL] | P200:2323–2340 |
| Ajustes de ponto (`ajustes_ponto`), divergência AFDT | DP V3 | [PARCIAL] | P200:2323–2340 |
| Banco de horas: relatório toda segunda | DP V3 | [PARCIAL]; "alerta semanal de banco de horas sem etapa" | P200:58; 2323–2340 |
| Férias e 12 tipos de afastamento | DP V3; `funcionario.ausencia` não existe | [PENDENTE DONO] | P200:2305–2321 |
| Folha, vale, comissão | DP V3 | [PARCIAL] | P200:2342–2359 |
| ASO / EPI | DP V3 | [A CONSTRUIR] | P200:2361–2377 |
| Avaliações (9-box, PDI, OKR, 1:1, experiência 15/30/60/90) | People Hub → DP V3 | [A CONSTRUIR]; lembretes atuais não funcionam | P200:2415–2432 |
| Recrutamento (12 etapas) | Match × DP V3 | [PENDENTE DONO] (DD-09) | P200:2379–2413 |
| Tarefas por pessoa (concluída, atrasada, reaberta, origem, tipo) | promo-tarefas → Task Gifts | [PARCIAL]; `task_scores` com 0 linhas | P200:2786–2831 |
| Medidas disciplinares | sem quadro próprio | lacuna | P200:58; 2268–2285 |
| Helpdesk interno, banco de ideias, reserva de salas | My Place | [A CONSTRUIR] | P200:2434–2450 |

#### Sentinela
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Alerta → tarefa, contestação ao chefe | Sentinela | [A CONSTRUIR] | P200:2724–2742 |
| Relatório diário 19h (nota abaixo de 60 = urgente) | hoje bot do Bitrix via n8n 246; passa ao Zapp | legado ativo | P200:2724–2742 |
| /projects (4 projetos, 10 tarefas) | Sentinela | módulo paralelo, a migrar | P200:2724–2742; 3394 |

#### Visão
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Alerta de câmera com código de resolução | fila dos operadores da portaria | [A CONSTRUIR] | P200:2724–2742 |
| Veredito de detecção (`event_review_verdict`) | Visão | [A CONSTRUIR] | P200:2724–2742 |
| Monitoramento diário das sedes | rotina de TI | [A CONSTRUIR] | P200:2724–2742 |

#### Sistemas
| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Saúde da fila de eventos (visão já existe; `com_erro`, `idade_minutos`, `sem_destino`) | kit de eventos em cada sistema | [PARCIAL] — ninguém lê | P200:3350–3357 |
| Falhas de publicação (`evento_publicacao_falha`, `outbox_entregas`) | kit de eventos | [PARCIAL] | P200:3016 |
| Execuções de robô e regra | promo-tarefas | [PARCIAL] | P200:3285 |
| `fonte_sync_runs` | citado na rotina de TI | [A CONSTRUIR] | P200:2724–2742 |
| Adoção por sistema e uso restante do Bitrix | painel E-06 | [PARCIAL] | P200:3318 |
| Inventário n8n: 118 chamadas (80 n8n/webhook, 21 webhook.atomicabr, 17 em URL de teste) + 21 em BizProc | docs | [PARCIAL] | P200:3000; 3005 |
| "Aguardando sua aprovação" | corte do Bitrix, papel sensível, 2ª aprovação de robô, prorrogações | [A CONSTRUIR] | P200:2952; 3155; 3291; 3323 |



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


Estado conforme o próprio plano. "A fazer" e "decisão pendente" foram traduzidos para **[A CONSTRUIR]**; "parcial" para **[PARCIAL]**; "feito" para **[CONSTRUÍDO]**.

#### Painel Pessoas (e ficha do colaborador)

| Dado | Onde nasce | Campos | Estado | Evidência |
|---|---|---|---|---|
| Evento `tarefa.concluida` v2 | `promo-tarefas`, em cada sistema dono | origem, `atraso_horas_uteis`, `versao_dono`, tipo, responsável, prazo, `concluida_em`, título | [CONSTRUÍDO] no contrato 0.15.1 | P300:661-668, 650 |
| Evento `tarefa.cancelada` v2 | idem | `motivo_cancelamento`, origem, atraso, versão | [CONSTRUÍDO] | P300:664, 1106 |
| Evento `tarefa.reaberta` v1 | idem | `status_anterior`, origem, versão | [CONSTRUÍDO] | P300:664, 2063 |
| Evento `tarefa.atrasada` v1 | varredura diária do motor | `dias_uteis_atraso`, origem, versão | [CONSTRUÍDO] | P300:664, 1351 |
| Chave do evento | registro de contratos | `tarefa:{id}:v{versao}` | [CONSTRUÍDO] | P300:665 |
| Criador da tarefa e data de criação nos eventos | `promo-tarefas` 0.16.0 | `criado_por_colaborador_id`, `criada_em` | [A CONSTRUIR] | P300:675-683 |
| Motivo da devolução | `tarefa.reaberta` | `motivo_reabertura` | [A CONSTRUIR] | P300:690-698 |
| Tipo de reabertura, nº de retrabalhos, situação do aceite | `tarefa.reaberta` v2, `tarefa.concluida` v3, `tarefa.cancelada` v3 | tipo (manual/devolução), quem conferiu, `retrabalhos`, aceite | [A CONSTRUIR] | P300:2063-2071 |
| Evento `tarefa.aceita` v1 | motor | só se o dono decidir pontuar no aceite | [A CONSTRUIR] | P300:2067 |
| Tipo da rotina no evento | motor | `rotina_cargo:{nome}` | [PARCIAL] | P300:1800-1810 |
| Cargo de cada pessoa | DP V3 → `acesso_usuario` | `cargo_id`, `cargo`, departamento, chefe | [A CONSTRUIR] | P300:1712-1720 |
| Espelho do fato de tarefa no Task Gifts | tabela `tarefa_fatos` | sistema, id da tarefa, versão, pessoa, título, tipo, origem, criador, prazo, data, atraso em horas úteis, dias de atraso, motivo | [A CONSTRUIR] | P300:720-728 |
| Situação final por tarefa | visão `tarefa_fato_atual` | maior versão vence | [A CONSTRUIR] | P300:750-758 |
| Tarefas concluídas por pessoa e período | visão `tarefas_concluidas_por_perfil` | créditos menos estornos; no prazo × atrasada | [A CONSTRUIR] | P300:1177-1185 |
| Resumo do extrato | função `resumo_extrato_tarefa` | concluídas, no prazo, atrasadas, abertas em atraso, ganhos, perdas, ajustes | [A CONSTRUIR] | P300:1571-1579 |
| Extrato de pontos por tarefa | `economy_grants` ampliado | data, sistema, título, origem, motivo, valor com sinal, link para o sistema dono | [A CONSTRUIR] | P300:1556-1564 |
| Contestações de pontos | `contestacoes_pontos` + quadro no `promo-tarefas` | pedido, decisão, ajuste | [A CONSTRUIR] | P300:1530-1535 |
| Pessoas "sem dono" (evento sem vínculo com o DP) | visão "fatos sem dono" | lista | [A CONSTRUIR] | P300:709 |
| Contagem completa de abertas e pendentes | `promo-tarefas` (`workItemAggregates`, `TasksKpiStrip`) | abertas, pendentes | Existe no módulo (o plano cita como fonte atual) | P300:1575 |
| Ações de PDI, combinados do 1:1, pedidos de feedback 360 como tarefa | sistema dono (provável DP V3) | tipos `acao_pdi`, `acao_1on1`, `responder_feedback_360` | [A CONSTRUIR], depende do dono | P300:2366-2378, 2396-2408, 2471-2483 |
| Uso real hoje | Task Gifts | 0 PDI, 0 check-in, 0 postmortem, **8 pedidos de feedback 360 pendentes** | dado medido | P300:2299 |
| Índice de alto potencial e selos | Task Gifts | conta ações de PDI e feedbacks dados | Existe, com fonte a trocar | P300:1192-1196 |

#### Painel Visão geral

| Dado | Uso | Estado | Evidência |
|---|---|---|---|
| Tarefas atrasadas por pessoa (evento `tarefa.atrasada`) | "tarefas delegadas vencidas" do bloco "Precisa da sua atenção" | [CONSTRUÍDO] no contrato; consumidor [A CONSTRUIR] | P300:664, 1463 |
| Origem `atribuida` + criador | separar o que o dono delegou do resto | origem [CONSTRUÍDO]; criador [A CONSTRUIR] | P300:661, 675 |

#### Painel Sistemas

| Dado | Uso | Estado | Evidência |
|---|---|---|---|
| Ações de postmortem (pós-incidente) como tarefa `acao_postmortem` | acompanhamento de incidente | [A CONSTRUIR], depende do dono | P300:2441-2453 |
| Telas de confiabilidade do Task Gifts (orçamento de erro, ritmo de consumo, meta de disponibilidade) lendo `api_request_logs` | saúde do Task Gifts | Existe (o plano preserva) | P300:290, 512 |
| Resultado do processamento de cada evento (`ok`, `duplicado`, `sem_dono`, `origem_divergente`) | "ligações entre sistemas" | [A CONSTRUIR] | P300:739 |
| Fila de eventos com 7 tentativas e fila de falhas (`eventos-despachante`) | "idade do dado mais antigo não entregue" (inferência) | Existe no `promo-tarefas` | P300:320 |
| 15 jobs agendados do Task Gifts e o "vigia dos jobs" | sinal de vida | Existe | P300:224, 1289 |

#### Painel Comunicação

| Dado | Uso | Estado | Evidência |
|---|---|---|---|
| Avisos de tarefa entregues pela central do Zapp (DD-80) | canal único de aviso | DD-80 **pendente** | P300:60 |

#### Demais painéis

Comercial, Rentabilidade, Financeiro, Compras, Estoque, Gravação, Logística, Sentinela, Visão: nada encontrado nesta parte.



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


Estado conforme o próprio plano: "já existe" = [CONSTRUÍDO]; "parcial" = [PARCIAL]; etapa "a fazer" = [A CONSTRUIR].

#### Painel Pessoas (base comum de tarefas)

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Eventos tarefa.concluida v2 / cancelada v2 / reaberta v1 / atrasada v1 (contrato) | promo-tarefas `contratos/eventos` | [CONSTRUÍDO] o contrato; ligação do destino por sistema [A CONSTRUIR] | P300:4762, P300:4359 |
| Campo `atraso_horas_uteis`, `origem`, `prazo`, `regra_id`, `dp_colaborador_id`, `tipo` no evento; `dias_uteis_atraso` no tarefa.atrasada | contrato v2 / v1 | [CONSTRUÍDO] | P300:4675, P300:4747, P300:4938, P300:4844 |
| `started_at`, `completed_at`, `created_by`, `responsavel_id` | tabela de tarefas do motor | [CONSTRUÍDO] no banco; responsável e origem ausentes no tipo do front [PARCIAL] | P300:2798, P300:2813, P300:4746 |
| kpis(): atrasadas, hoje, fazendo, concluídas em 7 dias e tempos médios (avgLeadTimeDays); faixa de KPIs pessoais | promo-tarefas `workItemAggregates.ts`, `TasksKpiStrip.tsx` | [CONSTRUÍDO] | P300:5000, P300:4943, P300:2828 |
| Taxa de entrega no prazo no motor | promo-tarefas | [A CONSTRUIR] ("kpis conta atrasadas, mas não calcula taxa de entrega no prazo") | P300:5004 |
| Régua do prazo em dias (de "hoje" a "mais de 30 dias") | promo-tarefas `prazoUtil.ts` | [CONSTRUÍDO] | P300:5039 |
| Relatório por time | promo-tarefas | [A CONSTRUIR] (lacuna L14) | P300:4975 |
| "Começou e não fechou" | idem | [A CONSTRUIR] (etapa 180) | P300:2790-2802 |
| Taxa de conclusão por pessoa | visão do time (A-34) | [A CONSTRUIR] (etapa 181) | P300:2805-2817 |
| Painéis de SLA (E-01) e atrasos (E-02), por sistema, quadro e time | promo-tarefas | [A CONSTRUIR] (etapa 182) | P300:2820-2832 |
| Varredura diária de atraso (08:15) | `tarefas_varrer_atrasos` | [CONSTRUÍDO] no motor; sem destino ligado não publica | P300:4359, P300:4461 |
| Histórico da tarefa (`tarefa_eventos`) | promo-tarefas | [CONSTRUÍDO] | P300:3832 |
| Checklist da tarefa (`tarefa_checklist`, progresso) | promo-tarefas | [PARCIAL] (lógica existe; tela a fazer) | P300:2754, P300:2765 |
| Participantes (observador, coexecutor) | `tarefa_participantes` | [A CONSTRUIR] | P300:2783 |
| Devolução para retrabalho com motivo | motor (RT-06) | [A CONSTRUIR] | P300:42-43 |
| Extrato de pontos por tarefa, com estorno | Task Gifts (`economy_grants` existe; extrato de tarefa RT-04) | [PARCIAL] | P300:4346-4348 |
| Ranking por tarefa (concluídas regra, atribuída, no prazo, atrasadas) | Task Gifts RPC `ranking_tarefas` | [A CONSTRUIR] | P300:3318-3319 |
| Ritmo real por departamento | Task Gifts RPC `ritmo_tarefas_departamento` | [A CONSTRUIR] | P300:3333-3335 |
| Taxa no prazo por colaborador | Task Gifts RPC `taxa_no_prazo_tarefas` | [A CONSTRUIR]; hoje dá sempre 0 (lê tabela vazia) | P300:3360-3364 |
| Tarefas concluídas × missões concluídas | Task Gifts `contagem_conquistas` | [A CONSTRUIR]; o contador atual pode ser inflado pela própria pessoa | P300:3727-3731 |
| Índice de alto potencial e sucessão | Task Gifts | [PARCIAL] (existe, com taxa zerada) | P300:3360, P300:3390 |
| Risco de saída (churn) por IA | Task Gifts edge `churn-prediction` | [CONSTRUÍDO] sobre contador de quests; troca de fonte [A CONSTRUIR] | P300:3420-3424 |
| Competências e alerta de lacuna | Task Gifts `competency-alerts` | [CONSTRUÍDO]; soma de tarefas [A CONSTRUIR] | P300:3405-3409 |
| Ações de PDI, 1:1, 5W2H, 360 como tarefa | sistema dono a decidir | [A CONSTRUIR]; dono pendente | P300:49-56 |
| Ações de PDI (prazo, status, evidência), itens do 1:1, itens 5W2H (responsável, prazo, custo, % feito), ações de postmortem — hoje | Task Gifts (tabelas e telas próprias) | [CONSTRUÍDO] | P300:4719, P300:4720, P300:4717, P300:4716 |
| Relatórios de engajamento (abandono, conclusões por dia, mais concluídas) | Task Gifts, sobre missões | [CONSTRUÍDO] | P300:4831 |
| Dados reais de tarefa no Task Gifts | 6 regras de penalidade semeadas; 0 fichas, 0 modelos, 0 cargos, 0 tarefas externas, 0 atribuições de missão | vazio | P300:4989 |
| Feriados (`calendario.feriado.criado/removido`) | DP V3, contrato registrado | [CONSTRUÍDO] o contrato; espelho [A CONSTRUIR] | P300:3334 |
| Ausências e desligamento | DP V3 (eventos) | [A CONSTRUIR] o espelho | P300:3378-3379 |

#### Painel Visão geral

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| "Tarefas delegadas vencidas" | tarefa.atrasada v1, um por dia útil, com chave `tarefa:{id}:atraso:{dia}` | [CONSTRUÍDO] no motor; entrega depende de destino cadastrado | P300:4463, P300:4359 |
| Link que abre a tarefa no sistema dono | `?task=<id>` abre mesmo com filtro ativo | [CONSTRUÍDO]; teste [PARCIAL] | P300:2839 |
| "Minhas tarefas" de todos os sistemas num lugar só | Zapp (A-37, RB-026) | [A CONSTRUIR] (ligar em produção) | P300:4373-4381 |

#### Painel Comunicação

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Central de avisos do Zapp (sino e celular) | Zapp, DD-80 | [A CONSTRUIR]; decisão pendente | P300:2934, P300:2982 |
| Contrato de pedido de aviso `aviso.tarefa.solicitado` v1 | promo-tarefas | [A CONSTRUIR] | P300:2952-2953 |
| Fila de avisos com estado (pulado, adiado, falhou) | `tarefa_notificacoes` (etapa 29) | [A CONSTRUIR] | P300:2967-2968 |
| Entregador de aviso no celular com preferência por tipo, silêncio e aparelho desativado | Task Gifts `push-outbox-dispatcher` (modelo a copiar para o Zapp) | [CONSTRUÍDO] no Task Gifts | P300:4728 |
| Lembrete de tarefa | promo-tarefas guarda `lembrar_em`/`avisado_em`, "nenhum job dispara o lembrete" | [PARCIAL] | P300:4728 |

#### Painel Sistemas

| Dado | Onde | Estado | Evidência |
|---|---|---|---|
| Sistemas na versão nova do promo-tarefas ÷ total | `.promo-tarefas.lock` + `check-promo-tarefas --kit` | [A CONSTRUIR] (distribuição) | P300:4308 |
| Caixa de entrada e fila de saída de eventos (`evento_inbox`, outbox, `evento_destinos`) | kit de eventos | [CONSTRUÍDO] no kit | P300:2953, P300:4362 |
| Jobs agendados e vigia dos jobs | Task Gifts | [CONSTRUÍDO] | P300:4639-4640 |
| Relatório executivo mensal (incidentes) | Task Gifts: função, tela e job | [CONSTRUÍDO] | P300:4033 |
| Metas de SRE (`sla_targets`, 8 linhas) | Task Gifts | [CONSTRUÍDO] | P300:4519 |
| Testes de banco no CI | promo-tarefas e Task Gifts | [A CONSTRUIR] (hoje não rodam em PR) | P300:4200 |

#### Demais painéis (Comercial, Rentabilidade, Financeiro, Compras, Estoque, Gravação, Logística, Sentinela, Visão)
Nada encontrado nesta parte.

#### Telas que já existem e o painel não deve duplicar

| Tela | Sistema | Evidência |
|---|---|---|
| Quadro, lista e painel da tarefa; faixa de KPIs; visão do time | promo-tarefas em cada sistema | P300:2768, P300:2812 |
| Painéis de SLA e de atrasos (E-01, E-02) | promo-tarefas (previstos) | P300:2824 |
| "Minhas tarefas" | Zapp | P300:4373 |
| Extrato de pontos | Task Gifts | P300:2874 |
| Painel do gestor, alto potencial, sucessão, competências do time, alertas de PDI | Task Gifts | P300:4868, P300:3362, P300:3392, P300:3437, P300:4895 |
| Telas de PDI, 1:1 (check-ins), planos de ação 5W2H, postmortems | Task Gifts | P300:4895-4898 |
| Tela de regras de penalidade e "penalidades recentes" | Task Gifts (admin) | P300:4844, P300:4846 |
| Relatório executivo mensal | Task Gifts | P300:4033 |
| Comparação semanal e painel em tempo real | Task Gifts | P300:3212 |
| Copiloto do gestor com "PDI atrasado" e "OKR em risco" | Task Gifts | P300:4650, P300:4626 |
| Relatórios de engajamento (conclusões diárias, tempo médio, abandono) | Task Gifts | P300:2796, P300:2826 |



## 4. Gaps

### Consolidado

| # | Indicador do painel | O que falta | Evidência |
|---|---|---|---|
| 1 | Jornada por etapa, gargalo, dias parados | Retorno de status ao Champions; eventos `coleta.realizada`, `triagem.ok`, `nf.autorizada`, `titulo.pago`, `pedido.completo`, `credito.decidido`, `layout.entregue` | 00:339; J:1777, J:1829, J:2214; P200:1767, P200:3241 |
| 2 | "Pedido formalizado" (início do tempo total, meta, comissão) | O marco não existe como evento; acontece por fora | PLANO:851 |
| 3 | Entrega em risco / folga até o evento | "Data do evento" não é campo; data-limite de despacho a construir | 03:205; PLANO:822 |
| 4 | Tarefas (todos os indicadores do painel Pessoas) | Sem ponto único de leitura, sem histórico, sem "quem delega para quem", sem contagem de retrabalho | P300:3, P300:13, P300:2813; PLANO:311-314 |
| 5 | Recorte por departamento e por cargo | DP V3 sem estrutura real; 9 departamentos sem chefe; pessoa em vários departamentos | 04:537; GA:192; 04:9 |
| 6 | Frete interno | Sem sistema dono e sem registro | P200:55 |
| 7 | Rateio do frete e margem por item | Só no painel da VPS | J:1681 |
| 8 | Alertas por WhatsApp | Nenhum sistema consegue mandar mensagem pelo Zapp (API pública desligada); central de avisos ainda é proposta (DD-80) | 00:341; P300:2934; PLANO:62 |
| 9 | Produtividade da fábrica | START/STOP do manuseio, postos reais e capacidade a construir | 04:445, 04:422 |
| 10 | Causa do erro na gravação | Categoria de causa não existe | J:1975 |
| 11 | Operação de São Paulo | Sem ligação automática com o resto | 00:343 |
| 12 | Movimento real | Está no legado (cerca de 3.350 itens de compra, 2.960 pagamentos, 3.281 vendas no painel da VPS) | J:1421, J:1537, J:2439 |
| 13 | Cargos-chave vagos | Coordenação comercial, SDR, Inteligência de Dados, manutenção | PLANO:719-1576; 04:46 |


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


1. **Sem status de produção no Champions.** O painel da jornada não consegue montar as 12 etapas lendo um sistema só. Terá de ler evento a evento de cada dono, ou esperar RB-054 (status por item em 17 etapas) (03:141; 03:1182).
2. **Pedido sem vínculo entre sistemas.** O Champions identifica o cliente por e-mail/telefone e descarta o id do Singu (FA-13); a O.S. não leva o número do pedido (FA-18); o Estoki não tem vínculo com o Champions. Sem chave comum não há "dias na etapa" por pedido (03:1068; 03:1292; 03:256).
3. **Data-limite de despacho não existe nos sistemas novos** (P19 [A CONSTRUIR]). "Risco de atraso 2 dias antes" só existe no painel da VPS (FA-26, crítica). O alerta "entrega em risco" do Promo 360 fica sem fonte (03:205; 03:1237-1238).
4. **Proposta não chega ao Champions certo** (P10 [DEFEITO], FA-19). Conversão orçamento → pedido fica furada (03:169; 03:889).
5. **Motivo de perda é opcional hoje.** O bloco de perdas sai incompleto até RB-042 (03:172; 03:983).
6. **Prazo de 1 h do lead não é o que o sistema mede:** o monitor usa 24 h (03:664); RB-028 troca 8 h → 1 h.
7. **Tempo-padrão por etapa:** só existem propostas (plano-D51) e a linha do tempo não medida (03:235; 03:366).
8. **Dados reais ainda no legado:** vendas e ordens de compra em planilhas lidas pelo n8n, com meses "Novembro/Dezembro 2026" fixos no código — param em janeiro (03:999-1000; 03:1078). Margem, kits e compras no painel da VPS (FA-26).
9. **Frete interno (veículo próprio):** não aparece no manual. Q46 continua sem fonte.
10. **P32b (gravação externa)** sem regra de tarefa e [A CONSTRUIR]: etapa cega no funil (03:254; 03:454).
11. **Regras 10 a 14 e 18** têm prazo só como "proposta", sem decisão do dono (03:1057; 03:1098; 03:1136; 03:1224-1225; 03:1273).
12. **Quantidade de pessoas, turnos, endereços e postos por pessoa:** não encontrado nesta parte.
13. **Comunicação:** follow-up não vira interação no Singu (FA-20); Fuxico conta "enviado" sem enviar. Contagem de toques pode mentir (03:952; 03:171).
14. **WhatsApp num número só** (FA-53, crítica): risco de o canal inteiro cair; o painel Comunicação/Sistemas deveria mostrar (03:922; 03:956).


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


| Indicador previsto | O que falta | Evidência |
|---|---|---|
| Jornada por etapa (Visão geral, bloco 4) | O retorno de status ao Champions é [A CONSTRUIR]; quase todos os eventos de passagem (`coleta.realizada`, `triagem.ok`, `nf.autorizada`, `pedido.despachado`, `titulo.pago`) não existem fora do sistema que os gera | J:1391, J:1777, J:1829, J:2214, J:2411 |
| Pedidos com entrega em risco | Entrega no Loggi nasce sem pedido nem itens e sem data prometida (FA-30); "risco de atraso" só existe no painel da VPS | J:2333, J:2377, J:2332 |
| Tempo do pedido fechado até a compra | Compra real está no painel da VPS (~3.350 itens, 777 aguardando) contra 34 pedidos no Supply (FA-26) | J:1421 |
| Reprovação na triagem / defeito que passou | A triagem não grava aprovadas, reprovadas e conserto (FA-30) | J:1851 |
| Estoque: acuracidade, saldo | 4 fontes de saldo, sem unidade (display = 12); volumes "inventados" na tela | J:1883, J:2123 |
| Gravação externa (fila por gravadora) | P32b inteiro [A CONSTRUIR]; tabela de 8 gravadoras (~2.365 faixas) só no legado | J:2029, J:2039 |
| Frete cotado × cobrado | Nenhum sistema guarda o log da cotação (FA-12); não há "CT-e em desacordo"; P41 [A CONSTRUIR] | J:1678, J:2477, J:2459 |
| Frete interno (veículo próprio) | Sem sistema dono; carteira pré-paga Lalamove fora de sistema | J:2477 |
| Rateio do frete por item | Sem decisão | J:2477 |
| Comissão | Passo com [DEFEITO]; sai pela folha do DP sem alçada do Finance (FA-10); venda conjunta em conflito (FA-50) | J:101, J:2602, J:2604 |
| Entregue sem faturamento / inadimplência | Relatório semanal e coluna "Inadimplente" [A CONSTRUIR]; caso real de venda entregue e não faturada por ~7 meses | J:2413, J:2410, J:2438 |
| Histórico (comparar com mês/ano anterior) | Vendas (~3.281), NFs (~1.278), pagamentos (~2.960) estão no painel da VPS, que o Promo 360 decidiu não ler (Q6) | J:2439, J:1537 |
| Entrega multidestino / filiais | Sem sistema (1.311 volumes em planilha) | J:2378, J:2247 |
| Tempo por etapa "de verdade" | Cálculo ainda é cartão (RB-108) | J:1799 |
| Recompra unificada por cliente | Sem id universal não há histórico de compra unificado (FA-13) | J:2641 |



#### ▸ Departamentos (04, inteiro)


1. **Sem cadastro real de pessoas.** O DP V3 está com estrutura de demonstração; a lista de departamentos e cargos reais ainda não foi carregada, e o dono ainda não decidiu se vale a taxonomia de 23/24 ou a divisão de 27 do Bitrix (04:46, 04:537). O painel Pessoas depende disso para qualquer recorte.
2. **Headcount enganoso.** Pessoa em vários departamentos, Expedição contada duas vezes, contas paradas no Manuseio, 2 ex-colaboradores ativos (04:9, 04:389, 04:451, 04:123).
3. **Manuseio (11 pessoas) sem linha no painel Pessoas** e sem medição: START/STOP [A CONSTRUIR] (04:436, 04:445).
4. **A jornada não fecha.** Eventos de produção não saem do sistema dono; data-limite de despacho [A CONSTRUIR] (04:352, 04:387, 04:426).
5. **Nenhuma regra "gatilho → tarefa" construída** (0 de 31) (04:107). "Tarefas no prazo" não tem base hoje além das 107 avulsas do Bitrix.
6. **Arte e layout sem dado.** O Design não tem fila, prazo nem contagem de rodadas (04:256).
7. **Dado real ainda em planilha.** Vendas, ordens de compra, contas a pagar e a receber vivem em 12 planilhas e num banco da VPS (04:614, 04:621, 04:1049, 04:1063).
8. **Metas pendentes:** SDR (04:192), Inteligência de Dados (04:166), Logística (04:350, só propostas).
9. **Tolerância de ponto não confirmada** (10 min no sistema antigo) (04:537).
10. **Turnos e postos de SP não conferidos** (04:365, 04:417). Sem turno confirmado, "tempo fora" e "atraso" na fábrica ficam sem base.
11. **Tempo padrão por operação: não existe** (04:422). Sem ele, "peças por hora" não tem alvo.
12. **Chefias não marcadas** (04:123): o recorte "por departamento → por gestor" não tem dono em 9 departamentos.
13. **Regra de rateio do frete: não encontrada** (Q48).
14. **Atendimento** não tem dono como departamento; o painel precisa dizer a quem pertence cada conversa.


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


| # | Indicador que o painel prevê | O que falta | Evidência |
|---|---|---|---|
| 1 | Todos os indicadores de tarefa (P10:57-62) e "tarefas delegadas vencidas" (P01:21) | **Nenhum sistema usa o motor ainda.** A tela só lê as tarefas pessoais do Zapp; a fonte da tabela `tarefas` não existe; nenhum quadro, coluna ou regra vem cadastrado | MPT:63, 170-173, 253 |
| 2 | "Tarefas abertas", "quem delega para quem", carga por pessoa em tempo real | `tarefa.criada` e `tarefa.atualizada` não são publicados; delegação não gera evento; API lista só por responsável | MPT:103, 112, 212 |
| 3 | Tarefas por setor e por time | "Sem relatório de time"; números da tela são pessoais | MPT:233 |
| 4 | Diretoria vê tudo | No código só responsável, criador, chefe imediato e fila; não há 2º nível | MPT:92, 94 |
| 5 | "Botão delegar (cria tarefa no promo-tarefas)" (P01:25) | A API não tem ação de criar tarefa; o app só insere tarefa manual local | MPT:93, 133 |
| 6 | Jornada por etapa, 12 cartões | 28 dos 47 eventos a construir; "entregue" só dentro de Loggi, Lalamove e Estoki; `triagem.ok`, `nf.autorizada`, `pedido.formalizado` não saem | APE:4; TKC:349-351 |
| 7 | Fila por etapa lida dos quadros | Robôs por coluna não existem; o quadro real tem 5 colunas fixas, não as do time; um quadro só por time | PBS:627-628, 634 |
| 8 | Cerca de 15 das 31 regras | 17 eventos fora do registro de contratos (`lead.criado`, `lead.atribuido`, `orcamento.enviado`, `orcamento.pendente_aprovacao`, `layout.solicitado`, `layout.entregue`, `mockup.aprovado`, `credito.solicitado`, `credito.decidido`, `pedido.formalizado`, `pedido.completo`, `recebimento.conferido`, `compra.coleta_autorizada`, `compra.primeira_peca_pronta`, `titulo.pago`, `aviso.financeiro.boleto`, `fornecedor.criado`) | PBS:635 |
| 9 | Medidas de Arte e layout (P10:83-88) | O Design não tem quadro nem prazo no código | TKC:70, 326; APE:363 |
| 10 | Tempo de primeira resposta ao lead | `lead.criado` tem 0 ocorrências; Zapp e Hello ainda criam lead no Bitrix [DEFEITO] | APE:313; PBS:533 |
| 11 | Avisos por WhatsApp (Q9, Q15) | O gateway de mensagens do Zapp está em 0 de 102 etapas; a régua calcula quem avisar e nada envia | APE:540; MPT:213 |
| 12 | Dias úteis e "dentro da escala do DP" (MD:159) | Três fontes de feriado hoje; expediente fixo 08–18, sem turno, sem pessoa, sem feriado regional | TKC:83; MPT:87 |
| 13 | Retrabalho "devolvida por quem pediu" (P10:61) | Há `tarefa.reaberta`, mas não existe aprovação nem aceite de quem pediu | MPT:150, 225 |
| 14 | Tempo gasto por tarefa; tarefa em andamento na linha do dia | Sem cronômetro nem horas gastas; só início e fim | MPT:232 |
| 15 | Tarefas de quem está ausente ou foi desligado | Redistribuição não existe; `colaborador.desligado` não fecha tarefa | APE:529-530; MPT:160, 246 |
| 16 | Motivo de cancelamento/perda de tarefa | Coluna sem obrigatoriedade nem lista fechada | MPT:245; PBS:632 |
| 17 | Frete interno (Q46) | Nenhum registro de saída de veículo próprio; `recurso_id` sem uso | MPT:251 |
| 18 | Data do evento do cliente | Não aparece em nenhum campo, evento ou regra desta parte | — |
| 19 | Quantidade de pessoas por função; endereços e locais | Não encontrado nesta parte | — |
| 20 | Volume de pedidos por mês | "NÃO MEDIDO" | APE:569 |
| 21 | Vazão de aprovações ("Aguardando sua aprovação") | Não existe o tipo "aprovação" (aprovar/recusar com motivo, decisão registrada) | MPT:225; PBS:630 |



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


| Gap | Por que é gap | Evidência |
|---|---|---|
| **Base comum de produtividade (painel Pessoas, família 5) não tem fonte hoje** | A tela de tarefas só enxerga o que a própria pessoa criou no Zapp; tarefa de regra, de time ou de quadro não aparece. As etapas A-01 a A-38 estão todas a construir ou parciais. | PLANO:86, PLANO:532 |
| **Não existe um lugar único de tarefas para o painel ler** | Há uma tabela `tarefas` por sistema e uma cópia por pessoa no Zapp. O painel teria de ler cada sistema, ou a cópia do Zapp, ou os eventos `tarefa.criada/atualizada` — que hoje não têm produtor. | PLANO:311-314 |
| Sem histórico | DD-91: nenhum dado de SPA migra do Bitrix. Não haverá série passada de tarefas, prazos nem perdas. | PLANO:101 |
| "Retrabalho" (tarefa reaberta ou devolvida) | O plano não prevê contador de reabertura na tarefa. Só há devolução de O.S., rodada de layout e 1ª peça reprovada, cada uma no seu sistema. (inferência: o indicador genérico do painel não terá campo.) | PLANO:1479, PLANO:1154, PLANO:1512 |
| Data do evento do cliente | Campo não encontrado; só o tipo de pedido. Sem ele não há "folga até o evento" nem "entrega em risco". | PLANO:822, PLANO:1175 |
| Marco "pedido formalizado" | Evento não existe; hoje a formalização acontece "por fora (financeiro@ + n8n + Painel Financeiro da VPS)". Afeta meta, comissão e o início do tempo total do pedido. | PLANO:851 |
| Hierarquia (chefe de quem) | `chefe_id` não é alimentado. Afeta o nível "departamento → colaborador" e "quem delega para quem". | PLANO:174 |
| Coordenação comercial sem titular (DD-33) | Trava distribuição de lead, desconto, cancelamento e reclamação; as tarefas caem no diretor. O semáforo "área sem responsável" vai acender. | PLANO:47, PLANO:719, PLANO:1032 |
| Frete interno | "Fretes internos (transporte próprio) sem tarefa" e sem dono. | PLANO:55 |
| Alertas de estoque | "Alertas diários de estoque (mínimo, vencimento, gargalo) sem tarefa". | PLANO:54 |
| Alertas que o diretor recebia e ficaram sem dono | "Alertas programados de vendas do dia e pedidos com pendência de produção sem etapa"; "alertas programados de vendas do dia e banco de horas sem dono"; "alerta semanal de banco de horas sem etapa". | PLANO:47, PLANO:72, PLANO:58 |
| Gravação externa | Nenhuma regra nem dado no Supply sobre gravadora. O painel Gravação não enxerga o que está fora. | PLANO:1374 |
| Parque de máquinas | Número não fechado (50 × 45). Sem ele não há "carga contra capacidade". | PLANO:1460 |
| Passagem de turno e rastreabilidade de lotes | "Sem etapa" no plano. | PLANO:53 |
| Marketing | Sem quadro e sem dono (DD-88); fica pendente. | PLANO:51, PLANO:1219 |
| Sales Machine | Zero etapas; aprovação da mensagem de IA e entrega do lead quente sem etapa. | PLANO:49 |
| Orçamento de IA estourado | "Sem tarefa"; nenhum dos 32 agentes do Fator X em produção — afeta os resumos por IA do painel. | PLANO:64 |
| E-mail | "Ligação do Gmail ao Champions e ao Supply (DD-03) inexistente" no Fuxico. | PLANO:65 |
| Avisos | O gateway de mensagens do Zapp não tem API para os outros sistemas: pré-requisito de todo aviso, inclusive os do painel. | PLANO:62 |
| Prazos sem número | Cadastro de empresa, prospecção, conferir PDF, decidir reclamação, homologar fornecedor, aprovar cancelamento: "não definido" / "NÃO VERIFICADO". Sem prazo não há "no prazo". | PLANO:610, PLANO:754, PLANO:1058, PLANO:955, PLANO:289, PLANO:920 |
| Valor do pedido nos cartões | O plano não diz que o cartão de tarefa carrega o valor do pedido; "valor somado por etapa" depende de cruzar com o sistema dono. (inferência) | PLANO:588 |



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


1. **O painel da diretoria não tem lugar no plano.** "A Diretoria não tem painel (DD-08 pendente)"; "painel da diretoria (DD-08) sem local" (P200:72; 2758–2777). O plano não conhece o Promo 360.
2. **Frete interno sem dono de dado.** Sem tarefa, sem evento, alçada não verificada (P200:55). O indicador de frete interno do painel de Rentabilidade não tem fonte.
3. **Tempo-padrão por etapa é só proposta.** DEC-13/plano-D51 pendentes (P200:1721–1735; 54). O painel de Estoque depende disso para "parado além do normal".
4. **`pedido.completo` não existe** (P200:1767). Sem ele não há marco entre gravação e faturamento.
5. **Mudança de prazo não vira evento.** `tarefa.atualizada` não tem produtor (P200:2833–2846; 3350). O painel não enxerga prazo empurrado; o histórico guarda só o prazo novo (P200:3303).
6. **Motivo de espera é texto livre**; motivo de cancelamento aceita vazio (P200:3255; 3303). Não dá para somar por motivo.
7. **Recorrência não existe no motor.** Rotina diária/semanal por cargo e a "lista da semana" do diretor dependem de um gerador a construir (P200:2899).
8. **Coordenação comercial sem titular (DD-33)** (P200:47). O nível "departamento → gestor" do Comercial fica sem dono.
9. **Banco de horas, vendas do dia e pendência de produção:** alertas programados "sem dono" e "sem etapa" (P200:47; 58; 72).
10. **Ponto duplicado entre Sentinela/Visão e DP V3** — dono a decidir (P200:70).
11. **Férias:** cadeia de aprovação em conflito (Bitrix: RH → Coordenador → Diretor; DP V3: gestor → RH, sem diretor, marcado como defeito) e `funcionario.ausencia` inexistente (P200:2305–2321).
12. **Atestado:** prazo de validação "a definir pelo dono" (P200:2323–2340).
13. **Medidas disciplinares sem quadro** (P200:58).
14. **E-mail sem evento nenhum** (P200:2563–2579). O painel de Comunicação não tem fonte de e-mail neste plano.
15. **Lead e telefonia ainda nascem no Bitrix**; `lead.criado` não existe; 5 linhas só saem com a portabilidade (plano-D29, operadora e custo pendentes) (P200:3215).
16. **Comissão:** evento fora do registro e data de pagamento não definida (P200:2016–2034).
17. **Conciliação com periodicidade não definida** (P200:2152–2167).
18. **Cancelamento não chega ao Financeiro** (P200:3388).
19. **Pontuação e comparação entre pessoas sem dado:** `task_scores` com 0 linhas (P200:2786–2799).
20. **Seis processos com destino contraditório**, que travam os cortes: Homologação de fornecedor 1632, Validação/Transporte 1810, Cotações/Comercial 2018, Créditos/Fornecedores 1752, Box 1510, Estoque/Entrada 1478 (P200:3139).
21. **Nenhum fluxo avisa quando falha**; 52 health checks sem dono (P200:3013; 3350).
22. **Quantidade de pessoas por função, endereços e turnos:** não encontrados nesta parte.
23. **Piso de margem e rateio do frete:** não encontrados.



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


| # | O que o painel prevê | O que a parte mostra | Evidência |
|---|---|---|---|
| G1 | "Entrega real por setor" (painel Pessoas, família 5) e resposta à Q40 | Não existe nenhum modelo de tarefa por cargo cadastrado. O bloco RT-05 só cria o mecanismo; o conteúdo (o que cada cargo entrega) está nas 16 fichas de cargo de 2024, fora deste arquivo | P300:105, 107, 1774 |
| G2 | Qualquer número de tarefa com histórico (tendência, mês anterior, mediana do setor) | 0 tarefas em produção; nada a migrar | P300:13, 1325 |
| G3 | "Tarefas abertas", "mais antiga em dias", "mais de 10 tarefas abertas" | O Task Gifts não recebe evento de tarefa aberta e dentro do prazo; só enxerga "abertas em atraso". A contagem de abertas só existe dentro do `promo-tarefas` de cada sistema, sem ponto único de leitura | P300:1575 |
| G4 | "Tempo médio de conclusão: da tarefa delegada até concluída" | A data de criação (`criada_em`) ainda não viaja no evento | P300:679 |
| G5 | "Quem delega para quem" | O criador (`criado_por_colaborador_id`) ainda não viaja no evento | P300:675-683 |
| G6 | "Retrabalho: % devolvidas por quem pediu" | Hoje não existe devolução no motor (lacuna L06); reabertura não diz se foi devolução | P300:2033, 2063 |
| G7 | Recorte por departamento | No Task Gifts, departamento vinha do cargo e está zerado; precisa passar a vir do DP V3 | P300:1951-1959 |
| G8 | Recorte por cargo/função | `acesso_usuario` ainda não tem cargo | P300:1712 |
| G9 | Tarefa ligada ao pedido do cliente (recorte "Tarefa e pedido") | A referência existe (`ref_tipo`/`ref_id`), mas o plano não define que ela leve o pedido nem que viaje no evento | P300:350 (inferência sobre a ausência) |
| G10 | Dono do PDI, do 1:1, do 5W2H, do postmortem e do feedback 360 | Sem dono definido; dois documentos se contradizem (etapa 146 × etapa 172) | P300:2295 |
| G11 | "Conversas de retorno com o gestor" (painel Pessoas, família 4) | 0 check-ins (1:1) registrados; combinados ficam num JSON sem dono | P300:2299, 2400 |
| G12 | Prioridade única | Três listas convivem (Task Gifts, Vision360/Projeto 2026, Eisenhower); decisão pendente | P300:124, 1657 |
| G13 | Meio de execução (telefone, e-mail, WhatsApp, pessoalmente) e quadrante de Eisenhower | O motor não tem esses campos | P300:124 |
| G14 | Régua de atraso em dias úteis no quadro | A régua do quadro conta dias de calendário (não verificado se pula fim de semana); já o evento vem em dias úteis. Dois números diferentes para a mesma tarefa | P300:1351 |
| G15 | Base legal para tirar ponto por atraso | Nenhuma análise trabalhista ou de LGPD no trecho | (ausência verificada) |
| G16 | Valor de cada ponto em dinheiro, prêmio ou folha | Não encontrado nesta parte (há "loja" e "resgate" com aprovação dupla, sem valores) | P300:1441 |



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


| # | Indicador ou função do painel | O que falta | Evidência |
|---|---|---|---|
| G1 | Alerta por **WhatsApp e e-mail** (Q9) | O canal de aviso descrito é sino do Zapp e celular; o contrato só tem os tipos `tarefa_atribuida` e `tarefa_pontos`. Nenhuma menção a WhatsApp ou e-mail como canal de aviso, nem a tipo de aviso de painel. DD-80 ainda pendente | P300:2934, P300:2952, P300:2984 |
| G2 | Qualquer aviso de tarefa hoje | Nada entrega: o promo-tarefas guarda `lembrar_em`/`avisado_em` mas não envia; tarefa.criada só vai para o histórico | P300:2979, P300:2994 |
| G3 | "Fonte: promo-tarefas" (10-pessoas.md:57-62) | Não existe um banco "promo-tarefas". É módulo copiado em cada sistema. Não há ponto único de leitura das tarefas de todos; os consumidores (Task Gifts, Zapp) recebem evento de cada dono | P300:3, P300:4301, P300:4359, P300:4376 |
| G4 | Histórico de tarefas | Produção com 0 tarefas e cerca de 8 perfis | P300:13, P300:4515 |
| G5 | "Quem delega para quem" e sobrecarga | Front sem responsável e sem origem; sem tabela de participantes | P300:2813, P300:2783 |
| G6 | Retrabalho (% reaberta ou devolvida) | Devolução com motivo ainda não existe no motor; só reabertura como evento | P300:42-43 |
| G7 | Tarefas abertas e atrasadas por pessoa; tempo por tipo | Painéis E-01/E-02 a construir; o tempo médio existe por sistema, quadro e time, não por tipo | P300:2828 |
| G8 | Taxa no prazo | Hoje dá sempre 0 no Task Gifts (lê tabela vazia) e "rebaixa todo mundo" | P300:3360 |
| G9 | Indicadores de jogo já exibidos | Guerra "Tarefa concluída" sempre zerada (o código exige um status que não existe); bingo de tarefa nunca marca; ranking em cache conta tabela vazia | P300:4714, P300:3255, P300:4696 |
| G10 | Atraso justo (sem férias) | Espelho de ausências e de feriados do DP V3 a construir | P300:3334, P300:3379 |
| G11 | Pessoa sem perfil | Só cerca de 8 perfis no Task Gifts; indicador por colaborador do Task Gifts não cobre a empresa até o vínculo com o DP existir | P300:4633, P300:2590 |
| G12 | Leitura por sistema externo | As contas do Task Gifts são funções internas com visão por departamento; nenhum ponto de leitura para um painel de fora está previsto | P300:3319, P300:3731 |
| G13 | Dono das ações de PDI, 1:1, 5W2H, postmortem e 360 | Indefinido; dois documentos se contradizem (DP V3 × Task Gifts) | P300:49 |
| G14 | Jornada do pedido | Nenhum evento ou status de pedido nesta parte | — |
| G15 | Prova contínua | Testes de banco não rodam no CI | P300:4200 |
| G16 | Visão por cargo/posto (Q49: por pessoa, posto, departamento) | O motor de tarefas conhece colaborador, departamento e chefe; cargo não tem coluna. Recorte por cargo exige cruzar com o DP V3 | P300:4760 |
| G17 | Lembrete e aviso de delegação | Nenhum job dispara lembrete; delegar gera evento mas não avisa o novo responsável | P300:4728, P300:4790 |
| G18 | Recorrência (rotina por cargo) | Só função pura, sem gerador agendado; regras só disparam por evento | P300:4919 |



## 5. Contradições

### Consolidado

| # | Promo 360 (23/12/2026) | Manual | Mais recente | Evidência |
|---|---|---|---|---|
| 1 | Sistema separado (Q11) | Módulo Diretoria do Champions (DD-08, 13/12) | **Promo 360.** Corrigir o manual | MD:27; 00:347; 05:17 |
| 2 | 9 setores | 23 grupos; faltam Manuseio, Logística, Tecnologia; "Atendimento" não existe | Manual descreve a empresa real | 04:15-44 |
| 3 | Crédito depois da formalização | Crédito antes | Manual (processo) | TKC:332 |
| 4 | "Entregue, sem nota" depois do transporte | Nota antes do despacho | Manual (DD-159, 21/12) | J:2224 |
| 5 | Frete interno = veículo próprio | Interno = Lalamove; externo = transportadora | Pergunta aberta; fixar o vocabulário | J:1557 |
| 6 | Cliente sem resposta há 15 min | Lead 1 h útil (RN-16); Zapp vermelho em 30 min | Promo 360 é proposta; RN-16 tem dono | MD:41; PLANO:734; P200:2466 |
| 7 | Tarefa atrasada há mais de 5 dias; mais de 10 abertas | Direção avisada em +2 e +3; máximo 3 em "Fazendo" | Promo 360 é proposta; alinhar à régua | P10:178; 05:219 |
| 8 | Tolerância de ponto 5 min | 10 min no sistema antigo de RH (a confirmar) | Nenhuma confirmada; o dono disse que vem do DP V3 | 04:537 |
| 9 | Sem lista do melhor ao pior; sem nota composta | Ranking, liga, índice de alto potencial e desconto automático de pontos no Task Gifts; nota 0–100 do Sentinela | Promo 360. Deixar o jogo fora do painel | P300:3315, P300:1467-1486 |
| 10 | Mediana, nunca média | Módulo de tarefas mostra tempo médio | Promo 360. Pedir mediana | MPT:194 |
| 11 | Sem dado = cinza | Sem dado vale 0 ou 50 no Task Gifts | Promo 360 | P300:4096, P300:3364 |
| 12 | "Só enxergar" × botão "delegar" cria tarefa | Tarefa só nasce em sistema dono | Contradição dentro do Promo 360. Saída (inferência): o botão abre o Zapp | P01:25; P300:4237; TKC:367 |
| 13 | Alertas próprios por WhatsApp e e-mail | Toda mensagem sai pelo Zapp; fora do expediente vai para a próxima hora útil | Compatível se o painel só gerar e o Zapp entregar; vira dependência | TKC:32; APE:18 |
| 14 | Sentinela "não registra o que foi digitado" | Registra telas e teclas; legado manda o texto a IA externa | Manual descreve o real. Decisão do dono e do advogado | C:163; 04:558 |
| 15 | Usuário criado pelo master vê o liberado (Q14) | Sentinela e Visão só Diretoria; pessoa sempre do DP V3 | Promo 360, mas sem tocar nesses dois painéis | GA:467; TKC:146 |
| 16 | Metas ajustadas na administração do painel (Q29/Q30) | Meta fica no Task Gifts; meta de vendas no Champions | Promo 360. Risco de três cadastros de meta; definir dono | P300:37, P300:4626; 04:225 |
| 17 | Motivo de perda e revisão de layout "no Gifts" | Champions e Design | Manual | 04:225, 04:247 |
| 18 | Estoque parado: saiu "60 dias" | 30 dias sem pedido (RB-108) | Promo 360 mais recente; o número do manual é regra de cartão | J:1799 |
| 19 | Resumo diário às 8h | Varredura de atrasos às 08:15 | O resumo sai antes da varredura do dia | MPT:107 |
| 20 | Entrega em risco a 2 dias | Risco é faixa calculada pelo Loggi pela data prevista | Duas definições; escolher uma | J:2325 |

Divergências dentro do próprio manual que o painel herda: perda 2% × 5% no código; desconto 10% × 15%; validade 7 × 15 × 30 dias; tolerância de conciliação R$ 1,00 × R$ 0,50; rastreio a cada 2 h × 30 min; quem emite `pedido.despachado` (Estoki × Loggi); hora extra 55% × 50%; dia do vale 14 × 12 (detalhe nas tabelas abaixo).


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


| Tema | Promo 360 diz | Manual diz | Mais recente |
|---|---|---|---|
| Onde ficam os painéis | Sistema separado, revendo DD-08 e R13 (MD:27) | DD-08/R13: "no Champions" | Promo 360 (decisão do dono na sessão de 23/12/2026) |
| Etapas da jornada | 12 etapas (P01v:99-112) | 19 status para o vendedor e 46 passos (03:113-135; 03:65-102). As 12 não cobrem layout, formalização, O.S., pagamento ao fornecedor, primeira peça, gravação externa, pós-venda, comissão | Manual (decisões de 13–14/12/2026). Não é conflito de regra; é agrupamento. Precisa de tabela de-para |
| Entrega em risco | folga <2 dias até a "data do evento" (P01v:79) | o campo é a DATA-LIMITE DE DESPACHO, definida pela Logística (03:205); prazo ao cliente é política configurável (DD-154, 03:368) | Manual. Ajustar o painel para "data-limite de despacho" |
| Orçamento sem retorno | >3 dias sem retorno (P01v:78) | cadência 4 h/24 h/48 h, aviso no 5º dia, para no 7º (DD-151, 14/12/2026); parado 3 dias ÚTEIS na Negociação → tarefa (03:938) | Manual. Compatível se o painel usar dias úteis e o 5º dia |
| Cliente sem resposta | >15 min (MD:41) | lead: 1 h útil (RN-16); conversa parada >3 dias entra na ronda (03:153) | Promo 360 é proposta sem fonte (MD:248); a regra com dono é RN-16 |
| Tempo-padrão por etapa | "definido pelo dono" (P01v:89-95) | plano-D51 é proposta: 4/8/24/8/24 h (03:235) | Nenhum decidido; usar plano-D51 como valor inicial |
| Onde nasce o motivo de perda | Gifts, por dedução (MD:246) | Champions (03:172; 03:974) | Manual |
| Tarefa atrasada | >5 dias (P10p:178) | régua: +1 coordenador, +2 diretor, +3 risco iminente (03:388) | Manual (mais fino); alinhar |
| Setores | 9 setores (P10p:209) | ~17 funções/departamentos (03:65-102) | Manual; painel pode agrupar |
| Desconto padrão (dentro do manual) | — | RB-034 fala em 15%; DD-150 em 10% (03:723-777; 03:166) | DD-150 (14/12/2026) |
| Validade do orçamento (dentro do manual) | — | Gifts com 30 dias, n8n com 15 dias, regra com 7 (03:890; 03:863; 03:170) | Regra de 7 dias (RN-05/DD-149) |
| Frete interno × externo | interno = veículo próprio (MD:232) | manual só tem entrada × saída, tudo com terceiros (03:228; 03:270) | Aberto: precisa do dono |


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


| # | Promo 360 (23/12/2026) | Manual | Mais recente | Evidência |
|---|---|---|---|---|
| 1 | Q45: "interno" = veículo e pessoal próprios | No legado "interno" = Lalamove em São Paulo; "externo" = transportadora; "PRÓPRIO" = sem transportadora | Promo 360 é mais recente, mas é pergunta em aberto; o manual descreve o uso real. Risco de dois sentidos para a mesma palavra | J:1557, J:1597, J:2200 |
| 2 | Visão geral, etapas 9–12: Expedição → Em transporte → "Entregue, sem nota" → Faturado | O documento fiscal de saída vem **antes** do despacho (portão: sem NF não sai). Depois da entrega vem o envio da NF de venda e do boleto; "NF de venda só depois da entrega" vale só no modo remessa | Manual (regras 28–30; DD-159 de 21/12 confirma os prazos) descreve a ordem real; a etapa 11 do painel precisa ser reescrita | J:2224, J:2229, J:2238, J:2366 |
| 3 | Estoque: saiu "parados há mais de 60 dias" | Manual fixa **30 dias** para estoque sem pedido (RB-108) | Promo 360 mais recente; mas o número do manual é regra de cartão | J:1799 |
| 4 | Painel Pessoas: Expedição com fontes "Fast, Loggi, Lalamove" | Expedição – Entrada e – Saída são quadros do **Estoki** | Manual é a fonte do dono do dado | J:1788, J:2110, J:2274 |
| 5 | Visão geral: "tempo-padrão da etapa (definido pelo dono)" e limites como proposta | O dono já definiu: 4 h / 8 h / 8 h / 24 h (regra desde 21/12/2026) | Manual (21/12) — usar como valor inicial | J:1788, J:1824, J:2059, J:2110 |
| 6 | Sem lista do melhor ao pior entre pessoas | O legado tinha campeonatos com ranking por vendedor e prêmio; o herdeiro previsto é o Champions ("ranking e metas") | Promo 360 mais recente; vale para o painel, não proíbe o Champions | J:2566-2578 |
| 7 | Q9: alertas por WhatsApp e e-mail (do painel) | Avisos internos e ao cliente saem pelo Zapp (DD-42, DD-65) | Conciliável: o painel pede o envio ao Zapp (inferência) | J:1371, J:2297, J:2269 |
| 8 | "Entrega em risco a 2 dias do prazo" (valor inicial do painel) | "Risco" é faixa calculada pelo Loggi pela data prevista (RB-136) | Promo 360 mais recente; risco de duas definições de "em risco" | J:2325 |

**Divergências dentro do próprio manual (o painel herda a dúvida):**
- Rastreio a cada 2 h (J:2313) × a cada 30 min (J:2324).
- `pedido.despachado` emitido pelo Estoki no bipe (J:2266) × pelo Loggi (J:2283).
- Videochamada de troca de chave: Compras (DEC-19, J:1476) × Financeiro (J:1511, J:2666).
- Perda aceita 2 % (dono) × 5 % (código) (J:1997).
- Tolerância de conciliação R$ 1,00 × R$ 0,50 (J:2387).
- Corridas mínimas 50 / 100 / 70 (J:1673).



#### ▸ Departamentos (04, inteiro)


| Assunto | Versão A | Versão B | Qual é a mais recente |
|---|---|---|---|
| Onde fica o painel da diretoria | "Módulo Diretoria do Champions (DD-08, decidida 13/12/2026)" (04:104, 04:76) | Q11: sistema separado (Promo 360), 23/12/2026 (MD) | **Q11 (23/12).** O capítulo 04 está desatualizado; um relatório n8n (N4) ainda aponta "Visão / Finance" (04:1122) |
| Tolerância de atraso | 10 min na entrada e na saída (sistema antigo de RH) (04:537) | 5 min no painel Pessoas (resumo de 10-pessoas) | Nenhuma confirmada. A de 10 min é "confirmar". O dono disse que isso vem do DP V3 (Q37–Q39) |
| Sentinela lê o que é digitado? | Painel: "Não registra o que foi digitado" (10:134) | Fluxo n8n "SENTINELA" ativo lê o texto digitado e manda a IA externa (04:558, 04:1079) | A operação real (B) contradiz o painel. O herdeiro precisa nascer sem isso ou com decisão do dono |
| Perda aceita na gravação | 2% (RN-13) (04:419) | Fast grava 5% [DEFEITO] (04:431) | Vale a regra do dono: 2% |
| Setor "Expedição" e suas fontes | Painel: Fast, Loggi, Lalamove (10:111) | Manual: Expedição é do Estoki; Loggi/Lalamove são da Logística (04:94, 04:98, 04:338) | Vale o manual |
| Fonte de "Arte e layout" | Painel: Gifts, promo-tarefas, Fast (10:83) | Manual: Design (04:90-91) | Vale o manual |
| Motivo de perda e revisões de layout | MELHORIAS seção 6: "atribuídos ao Gifts por dedução" | Manual: Champions (perda) e Design (revisões) (04:225, 04:247) | Vale o manual |
| Follow-up do orçamento | Painel: em até 2 dias úteis (10:73) | Manual: régua 4 h / 24 h / 48 h, aviso no 5º dia, para no 7º (04:224, 04:229) | Vale o manual (plano-D3) |
| Validade da proposta | PDF do n8n diz 15 dias (04:972) | Regra do dono: 7 dias (04:1150) | Regra do dono |
| Piso de margem | 2× (DD-150, 14/12/2026) (04:216) | 2,2× (regulamento de carteira 2025) (04:218) | DD-150 |
| Contas do Bling | Brasil Marcas, Promo Brindes e uma pessoa física (04:813) | Brasil Marcas e duas pessoas físicas (04:814, 04:477) | O manual pede confirmação do dono (04:936) |
| Tolerância de conciliação | R$ 1,00 no n8n (04:815) | R$ 0,50 no Finance | Pendente do dono (04:878) |
| Dia do vale | 14 nas telas; 12 no código (04:1174) | — | Pendente do dono |
| Hora extra | 55% no Bitrix; 50% no DP V3 (04:557) | — | NÃO VERIFICADO; pendente |


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


| # | Promo 360 diz | O manual diz | Mais recente |
|---|---|---|---|
| 1 | Jornada, cartão 3: "Análise de crédito: **pedido formalizado → crédito decidido**" (P01:103) | O crédito vem **antes** da formalização: `credito.decidido` (aprovado) → tarefa "Formalizar pedido"; colunas Validar dados → Crédito → Aguardando formalização → Formalizado (TKC:332; APE:334-338) | Painel (23/12) é mais novo, mas o manual é a regra do processo (prazos confirmados em 21/12, DD-159). **Corrigir o painel** |
| 2 | Jornada, cartão 9 "Expedição", fonte Loggi e Lalamove; cartão 11 "Entregue, sem nota: entregue → nota emitida" (P01:109, 111) | Expedição – Saída é do **Estoki**; a NF sai **antes** do despacho (portão: sem `nf.autorizada` não despacha); depois da entrega vai "NF de venda e boleto"; existe o relatório "entregues sem faturamento" (TKC:304, 310; APE:447) | Manual 06/12; painel 23/12. Falta no painel a etapa "Aguardando NF" e a fonte Estoki; o cartão 11 só vale no modo fiscal remessa + venda (inferência) |
| 3 | "Só enxergar. O painel não aprova nem grava nada em outro sistema" (MD:20) × botão "delegar (cria tarefa no promo-tarefas)" (P01:25) | A tarefa avulsa do diretor "nasce em qualquer sistema ou no Zapp" (TKC:367); o Zapp é "a única tela que junta as tarefas de todos os sistemas" (TKC:212) | Contradição **dentro** do Promo 360 e com o manual. Saída coerente (inferência): o botão abre o Zapp |
| 4 | Avisos por WhatsApp e e-mail na primeira versão (MD:25, 31) | "Avisos saem sempre pelo Zapp"; "toda mensagem sai pelo Zapp" (TKC:32; APE:18) — e o gateway do Zapp está a construir (APE:540) | Promo 360 (23/12). Não bate de frente se o painel enviar pelo Zapp; vira **dependência** |
| 5 | Resumo "tarefa atrasada há mais de 5 dias" e "mais de 10 tarefas abertas" (P10:178) | Régua: direção avisada em atrasado (+2 dias) e risco iminente (+3), depois +10, +15, +30; limite de 3 em "Fazendo" (TKC:286; MPT:180) | Promo 360 (23/12), declarado "valor inicial". Alinhar às faixas da régua |
| 6 | "Não existe lista do melhor ao pior"; sem nota composta (P10:7; MD:84) | Task Gifts dá pontos por tarefa: no prazo soma, atrasada perde por dia, antecipada dá bônus (TKC:291) | Manual 06/12, com a continuidade do Task Gifts ainda pendente do dono (TKC:407). Promo 360 mais novo |
| 7 | Tempo de conclusão em **mediana**, nunca média (MD:86; P10:60) | O módulo mostra "Tempo médio (lead e ciclo)" (MPT:194) | Promo 360. O painel calcula a própria mediana a partir das datas |
| 8 | Resumo diário às **8h** com tarefas vencidas (MD:31; P01:216) | A varredura de atrasos roda às **08:15** nos dias úteis (MPT:107) | Sem data comparável. O resumo das 8h sai antes da varredura do dia |
| 9 | "O manual (RN-36) só permite ligar monitoramento depois de todos assinarem" (MD:205) | Aqui RN-36 = "tudo fica registrado sem poder apagar"; registro só de inclusão (APE:18, 135-137) | Conferir o texto da RN-36 no capítulo de regras — fora desta parte |
| 10 | Q45: "interno" = veículo e pessoal próprios; "externo" = terceiros (MD:232) | Coleta "interna" = corrida do Lalamove; "frete PRÓPRIO" = sem transportadora (APE:460, 447) | Manual 06/12; pergunta de 23/12 ainda aberta. Vocabulário precisa ser fixado |
| 11 | Setores do painel Pessoas: comercial, atendimento, arte e layout, compras, estoque e triagem, gravação, expedição, financeiro, administrativo (P10:209) | Times do dono: Comercial, Financeiro (3 quadros), Compras, Artes (2 quadros), Gravação, **Manuseio (time próprio)**, Expedição/estoque/triagem, **Logística**, RH/DP (TKC:12-23) | Manual 06/12; painel 23/12. Faltam Manuseio e Logística; "Atendimento" e "Administrativo" não são times na tabela do dono |
| 12 | O master "pode criar outros usuários" (MD:24) | A pessoa é sempre colaborador do DP V3, "nunca o usuário de login local"; acessos nascem do evento do DP (TKC:146; APE:528) | Promo 360. Compatível só se o usuário criado for ligado a um colaborador do DP |
| 13 | "Tempo-padrão da etapa (definido pelo dono)" em branco / [SUA META] (P01:93, 136) | Os prazos por etapa já são regra (DD-159, 21/12/2026) | Manual. Não é choque: o painel pode nascer com esses valores |

Também há divergência **dentro do manual**: o APE (06/12) ainda lista prazos "pendentes" de triagem, manuseio e
expedição (APE:416, 434, 628), que o TKC dá como decididos em 21/12 (TKC:318, 406). Vale o TKC.



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


| Promo 360 | Plano / manual | Qual é mais recente | Evidência |
|---|---|---|---|
| Q11: sistema separado; revê DD-08 | "Diretoria (sistema a definir pela DD-08)… Painel da diretoria (DD-08) sem local" | Promo 360 (23/12) é mais recente que o plano (12/12). O plano precisa ser atualizado: o local agora existe. | MELH:27 × PLANO:72 |
| Q4: o painel só enxerga, não grava em outro sistema | O painel Visão geral tem botão "delegar (cria tarefa no promo-tarefas)"; no plano, criar tarefa é gravação na tabela do sistema dono pela API | Contradição dentro do Promo 360, exposta pelo plano. Decidir: ou o botão abre o sistema dono, ou "delegar" é a única exceção de escrita. | MELH:20, P01:25 × PLANO:588 |
| Sem lista do melhor ao pior; sem percentual composto | O Comercial mantém metas, ranking, premiação diária/semanal, bolão e campeonato; há BizProc de ranking; bloco C pontua tarefas | Promo 360 é mais recente, mas as premiações são regra de negócio viva (RN-02, plano-D24). O painel não deve reproduzir o ranking; a premiação continua no Champions. | MELH:84, P10:7 × PLANO:917, PLANO:397, PLANO:22 |
| Cliente sem resposta há mais de 15 minutos (valor inicial) | RN-16: 1º contato em 1 h útil, e o plano diz que essa regra "vence os 15 min" que existiam no Champions | RN-16 é regra do dono anterior; o valor do painel é "proposta inicial". São medidas próximas (lead × mensagem de cliente), mas o número de 15 min já foi descartado uma vez. Confirmar. | MELH:41 × PLANO:734 |
| Alerta: tarefa atrasada há mais de 5 dias; pessoa com mais de 10 tarefas abertas | Régua do motor: direção avisada com +2 dias, "risco iminente" com +3; limite pessoal de 3 em "Fazendo" | Painel (23/12) é proposta; a régua vem do motor. Sem alinhar, o dono recebe dois avisos do mesmo atraso em dias diferentes. | P10:178 × PLANO:477-481, PLANO:136 |
| Comercial: follow-up "em até 2 dias úteis" | Cadência de 4 h, 24 h e 48 h **úteis** (48 h úteis ≈ 5 dias úteis no expediente de 10 h) | Usar a cadência do plano (RN-05 / plano-D3). | P10:73 × PLANO:789 |
| Arte e layout: fontes "Gifts, promo-tarefas, Fast" | O dono do layout e do mockup é o **Promo Design V2** | Corrigir a fonte no painel. | P10:83 × PLANO:1086-1165 |
| Jornada, etapa 2: formalização com fonte "Gifts, Fuxico" | Formalização é evento do Champions (`pedido.formalizado`) | Corrigir a fonte. | P01:102 × PLANO:267, PLANO:851 |
| Jornada, etapa 7: gravação externa com fonte Fast | Gravação terceirizada fica no quadro Compras do Supply | Corrigir: duas fontes (Fast interna, Supply externa). | P01:107 × PLANO:1374 |
| 9 setores no painel Pessoas | Manuseio é time próprio (DD-88 b); Arte tem Criação e Fechamento; Inteligência de Dados e SDR são times do Comercial | Ajustar a lista de setores ao DD-88. | P10:209 × PLANO:1540, PLANO:985 |
| RN-36 = termo de ciência | RN-36 citada como "registro só de inclusão de quem mudou o quê" | Não dá para dizer qual está certo sem o manual. Conferir. | MELH:205 × PLANO:224 |

Contradições internas do plano que afetam o painel: prazo da 1ª peça 4 h (regra 19) × 8 h (DD-100) (PLANO:888 ×
PLANO:1511); limite de desconto 5%/10% × 15% (PLANO:1032); perda 2% × 5% no código (PLANO:1523); P43 usado para
cancelamento e para ocorrências (PLANO:809 × PLANO:959); exportação A-38 × "exportar desligado" (PLANO:45).



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


| # | Promo 360 decidiu | O plano diz | Mais recente | Evidência |
|---|---|---|---|---|
| 1 | Q11: Promo 360 é sistema separado, só de painéis (revisa DD-08/R13). | Painel da diretoria "sem local", "DD-08 pendente", quadro Diretoria em "sistema a definir". | **Promo 360** (MELHORIAS-E-DECISOES, 23/12/2026). O plano é anterior e precisa ser atualizado. | P200:72; 2758–2777 |
| 2 | Q29/Q30: alerta inicial "cliente sem resposta há mais de 15 minutos". | SLA de 1ª resposta do Zapp fica vermelho em **30 min**, em horário comercial seg–sex 8h–18h; lead tem 1 h útil (RN-16). | Promo 360 é mais recente, mas o 15 min é "proposta, não vem de fonte" (seção 6). O 30 min vem do desenho do Zapp. **Precisa de uma decisão só.** | P200:2459–2481 (2466) |
| 3 | 3.11: risco por pessoa em componentes abertos, **sem nota única**. | Relatório diário do Sentinela às 19h usa **nota abaixo de 60** para marcar urgente. | Promo 360 é mais recente; o relatório do legado contraria a regra. | P200:2724–2742 |
| 4 | Q29/Q30: "conta vencida há mais de 7 dias". | Faixas de vencido 1/3/7/30/60 (DD-42) e inadimplente em 15 dias (RN-09). | Não é choque direto: o 7 é uma das faixas. O painel deve usar as faixas do manual e o termo "inadimplente" só aos 15 dias. | P200:2101–2116 |
| 5 | Painel Pessoas: alerta de tarefa atrasada há mais de 5 dias e de mais de 10 tarefas abertas. | Régua em dias úteis: atrasado +2, risco iminente +3, depois +10, +15, +30; a direção já recebe +2 e +3. | O plano não tem a faixa "5 dias". Alinhar com a régua do dono (+3 ou +10). | P200:2848–2862; 3259 |
| 6 | 3.10: produtividade pela entrega real, comparação com cuidado (Q41 aberta). | Task Gifts cria ranking por pontos de tarefa, com extrato e contestação. | Não é choque, mas são dois placares de pessoas. O painel não deve mostrar pontos como medida de desempenho sem decisão do dono. (inferência) | P200:2864–2974 |
| 7 | 3.10: lista diária de presença sai do DP (Q37–Q39). | "Ponto duplicado com o DP V3 (decidir dono)" entre Sentinela/Visão e DP. | Promo 360 é mais recente e já elege o DP; falta refletir no plano. | P200:70 |
| 8 | 3.9: tempo de resposta conta só dentro da escala do DP. | SLA do Zapp conta em horário fixo seg–sex 8h–18h. | Promo 360 é mais recente; o Zapp precisaria ler a escala do DP. | P200:2466 |



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


| # | Promo 360 | Manual/plano | Qual é mais recente | Evidência |
|---|---|---|---|---|
| C1 | Painel Pessoas: "Não existe lista do melhor ao pior"; cada pessoa só contra si mesma e a mediana do setor | O Task Gifts mantém ranking por departamento, liga, guerra entre departamentos e selos, alimentados por tarefa concluída | Promo 360 (23/12/2026) é posterior ao plano (12/12/2026). As duas coisas podem conviver se o ranking ficar só no jogo e fora do painel (inferência) | P300:3, 1951, 1817 |
| C2 | Painel Pessoas: sem prêmio, desconto ou advertência automática a partir de câmera e computador; "nenhuma advertência nasce direto do painel" | O plano cria **desconto automático de pontos** por dia útil de atraso, com reincidência ×1,5 | Não é contradição direta (o desconto vem de tarefa, não de câmera), mas é penalidade automática por pessoa. Atenção: se a "linha do dia" cruzar tarefa atrasada com presença, o painel passa a exibir uma penalidade automática ao lado do monitoramento (inferência) | P300:1467, 1482 |
| C3 | MELHORIAS §2: "Sem percentual composto" | O plano mantém "índice de alto potencial" (fórmula com pilares) e índice de desigualdade dos pontos | Promo 360 é posterior. Esses índices são do jogo; não devem subir para o painel (inferência) | P300:1192, 1196, 1594 |
| C4 | Painel Pessoas: "Tarefas no prazo = concluídas até a data combinada" | Plano: no prazo = zero hora útil de atraso; tarefa sem prazo conta como no prazo; tarefa própria fica fora do índice de desempenho | Plano é mais preciso; o painel deve adotar a definição do plano | P300:987, 1182 |
| C5 | Painel Pessoas: "Retrabalho = % reabertas **ou** devolvidas" | Plano: retrabalho conta só devolução por quem pediu; reabertura manual é outra coisa | Plano é mais preciso | P300:2053, 2063 |
| C6 | Painel Visão geral: botão "delegar" cria tarefa no `promo-tarefas`; Q4: o painel "não grava nada em outro sistema" | Plano: tarefa só nasce no sistema dono; automação entra pela caixa de entrada assinada do `promo-tarefas` do sistema dono | Contradição **interna do Promo 360**, que o plano agrava: o Promo 360 não é sistema dono de tarefa. Precisa de decisão: em qual sistema a tarefa delegada pelo dono nasce | P300:139, 153 |
| C7 (interna ao manual) | — | DEC-15: "confirma" × "continuar ou aposentar" × "reabre o TG-01" | Pendente do dono | P300:77 |
| C8 (interna ao plano) | — | Etapa 146: PDI e 1:1 viram tarefa no DP V3 × etapa 172: PDI e clima ficam no Task Gifts | Pendente do dono | P300:2295 |
| C9 (interna ao plano) | — | O resumo do bloco RT-03 cita "RT-05" para a devolução; o próprio plano corrige: é RT-06 | Texto de erro reconhecido | P300:916, 956 |
| C10 (interna ao plano) | — | Etapas citam dependências que não existem na numeração lida (RT-03-29, RT-03-30, RT-03-31, RT-04-21, RT-04-23, RT-02-21, RT-01-23) | Referências soltas; os blocos terminam em RT-03-28, RT-04-20, RT-02-20, RT-01-22 | P300:1212, 1214, 1823, 226 |



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


| # | Promo 360 (23/12/2026) | Manual / plano (12/12/2026) | Mais recente |
|---|---|---|---|
| C1 | "Não existe lista do melhor ao pior" (10-pessoas.md:7; 01-visao-geral.md:247) | Ranking por tarefa por pessoa e departamento, liga semanal com subida e descida, guerra de departamentos (P300:3315, P300:4632, P300:3180) | Promo 360. Convivem se o ranking ficar só como jogo no Task Gifts e não entrar no painel |
| C2 | "Sem percentual composto" (MELHORIAS:84) | Índice de alto potencial com pilares e pesos (0,3), nota de competência até 100, taxa neutra 50 (P300:3362-3365, P300:3407) | Promo 360. O painel não deve importar esses índices como medida |
| C3 | "Mediana e pior caso, nunca média" (MELHORIAS:86; 10-pessoas.md:60) | Painéis de tarefa usam "tempo médio até concluir" (avgLeadTimeDays) (P300:2824-2828) | Promo 360. Pedir mediana ao promo-tarefas |
| C4 | "Sem dado nunca é verde" / cinza (MELHORIAS:83) | Sem dado a taxa no prazo vale 0 (P300:4096) ou neutro 50 (P300:3364-3365). O próprio plano se contradiz entre as duas | Promo 360. Nenhum dos dois valores serve ao painel: tem de ser "sem dado" |
| C5 | "Só enxergar; não grava nada em outro sistema" (Q4) e botão "delegar (cria tarefa no promo-tarefas)" (01-visao-geral.md:25) | Tarefa só nasce dentro de um sistema dono que hospeda o promo-tarefas; tarefa atribuída pontua, penaliza e gera aviso (P300:4237, P300:2784, P300:2998) | Contradição interna do Promo 360, exposta pelo manual. Delegar exige definir em qual sistema dono a tarefa do diretor nasce |
| C6 | Alertas próprios por WhatsApp e e-mail, crítico na hora (Q9, Q15) | DD-80 proposta: o Zapp entrega todos os avisos, cada sistema só gera; fora do expediente vai para a próxima hora útil; a pessoa pode desligar um tipo (P300:2934, P300:2964) | Promo 360 é mais recente, mas a DD-80 ainda está pendente. Compatível se o Promo 360 for "gerador" e usar o marcador "urgente" |
| C7 | "Tarefas no prazo: concluído até a data combinada"; "atrasada há mais de 5 dias" (10-pessoas.md:58, 178) | Prazo e atraso em horas úteis; tarefa própria e tarefa sem prazo fora da conta; férias e feriado não contam (P300:4096, P300:4463, P300:3380) | Manual é mais preciso. Ajustar a definição do painel |
| C8 | Metas e OKRs do trimestre ajustados na área de administração do painel (Q29/Q30) | "Meta continua no Task Gifts como resultado a alcançar", com progresso, prazo e alerta "OKR em risco" (P300:37, P300:4626) | Promo 360. Risco de dois cadastros de meta; definir dono único |
| C9 (tensão, inferência) | "Sem advertência automática" (Q43) | Débito automático de pontos por dia útil de atraso (P300:4463) | Não é advertência, é jogo; mas é punição automática por pessoa. Vale deixar fora do painel |



## 6. Insights e melhorias

### Consolidado

**O que o diretor já recebia e espera continuar tendo.**

| Item do legado | Estado | Evidência |
|---|---|---|
| "Resumo Diário Executivo": 7 indicadores por WhatsApp | Falhou em 05 e 06/12 | 04:563, 04:1122 |
| Alertas de entregas paradas às 8h; risco de atraso a vendedor e gestores; entrega confirmada no prazo ou atrasada | Ativos | J:2297, J:2302, J:2343; 04:660 |
| Contas a pagar e a receber da semana, toda segunda 07h | [A CONSTRUIR] (DD-42) | 05:224-236; 04:484 |
| Relatório semanal "entregue sem faturamento" | [A CONSTRUIR] | 04:484 |
| Vendas do dia para a direção; pendências de produção; banco de horas | Sem dono no plano | PLANO:47, PLANO:58 |
| Resumo do ano, ranking de vendedores, 20 maiores clientes | Planilha + n8n | 04:713 |
| Inadimplência semanal; comissão mensal | Calendário do financeiro | 04:486 |
| Relatório do Sentinela às 19h | Pelo bot do Bitrix | P200:2724-2742 |
| Pendências do "Cérebro" às 07h e revisão semanal por e-mail | Com erro | 04:773-774 |
| 107 tarefas avulsas delegadas em 2 meses | O manual promete "um painel de exceções" | 04:563 |

**Indicadores e recortes que o material sugere e o projeto não tem.**
1. Painel de exceções por quadro: robôs mortos, cartões "Bloqueado: motivo", esperas vencidas (APE:133).
2. Escaladas ao diretor: quantas tarefas chegaram a +2 e +3 dias, por departamento (05:219).
3. Os quatro prazos da RN-16 como semáforo fixo da Visão geral (05:196-220).
4. Metas do processo de orçamento (v1.4): criar em 15–30 min; 1º layout em 24–48 h; aprovação da 1ª versão acima de 60%; menos de 3 ciclos; conversão acima de 30%; ciclo total 5–7 dias (04:220).
5. Rodadas de layout por vendedor e por cliente (retrabalho) (04:247).
6. Frete cotado × cobrado: cerca de 80% dos envios Melhor Envio com peso cobrado maior (04:344).
7. Nota do fornecedor 0–100 e reincidência de ocorrência (3 em 90 dias) (04:303, 04:309).
8. Cadeia de custódia: contagem cega diária, volume sem aceite em 15 min (04:371).
9. Toques manuais por fase, antes e depois (ex.: compras 19 → 4) — medida de ganho da automação (04:330; 05:45).
10. Adoção por sistema e "pronto para o corte do Bitrix" por departamento (P200:3152).
11. Cargos vagos e departamentos sem chefe como alerta do painel Pessoas (GA:192).
12. Contas ativas paradas há mais de 90 dias e contas em "ex-colaboradores" — risco de acesso (04:123).
13. Sazonalidade: época quente em set–out; 2/3 dos itens de evento em mai–jul (04:161, 04:323).
14. Armadilha de dado: 473 de 474 "leads" eram ligações de número desconhecido. Não usar contagem de leads sem filtrar (04:202).
15. Caminho de entrada dos dados (inferência): o Promo 360 como mais um destino na lista de eventos de cada sistema dono, como já fazem Task Gifts e Zapp (P300:4359-4364).
16. Rotina do diretor como roteiro do painel: 08:20 diretoria; 1:1 semanal com líderes; alinhamento de sábado; lista de tarefas da semana no domingo (05:56, 05:74).


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


1. **De-para 12 etapas ↔ 19 status ↔ 46 passos.** Sugestão (inferência): 1 Orçamento aberto = P07–P10; 2 Aguardando cliente = P11–P13; 3 Crédito = P14–P17; 4 Aguardando compra = P18–P21 (+P20 O.S. em paralelo); 5 Aguardando fornecedor = P22–P27; 6 Recebimento e triagem = P28–P30; 7 Gravação = P31–P32/P32b; 8 Manuseio = P33; 9 Expedição = P34–P37; 10 Em transporte = P38; 11 Entregue sem nota = P39 + P36 no modo remessa; 12 Faturado a receber = P40. Ficam fora: captação (P01–P06), pós-venda (P42–P43), comissão (P44).
2. **Acrescentar "etapa zero" de captação.** Linha de base do Bitrix (09/03/2026): 93,6% dos 12.061 leads sem dono; 6,3% viraram negócio; 1,2% de 51.846 empresas ativa. Metas a medir já escritas: % de leads distribuídos em 1 dia útil; % de prospects ativados em 6 meses; conversão lead → orçamento → pedido por origem (03:155).
3. **O.S. e compra correm em paralelo** (Dia 1–2). O painel deve mostrar as duas raias; senão a etapa 4 esconde o gargalo da arte (03:370-382; 03:1255).
4. **Usar a régua de 5 degraus como cor única** em todos os painéis (verde / prestes a vencer / hoje / vencido / atrasado / risco iminente) (03:388).
5. **Relógio do orçamento em pedaços já tem marcos no manual:** montagem (4/24/48 h), layout (8 h), revisão (2 h), cliente (cadência até 7 dias). Encaixa com MD:103-105.
6. **Cancelamento com fase e custo gasto** (RN-11): indicador pronto para Rentabilidade (03:335-362).
7. **Nota do fornecedor (DD-137)** já tem fórmula: usar no painel Compras sem inventar (03:216).
8. **Mostrar "estado de construção" ao lado de cada cartão** enquanto os sistemas estão em implantação: evita ler tabela vazia como problema (03:9).
9. **Alerta de "fonte parada":** o espelho XBZ parou em 04/12 sem alarme; vários fluxos n8n sem execução desde 04/12. O painel Sistemas deve avisar quando uma fonte não atualiza (03:217; 03:863; 03:1081).
10. **Praticado × prometido:** mediana real de 15–16 dias contra o "21 a 30 dias" que se dizia. Bom indicador de abertura para o dono (03:368).

**O que o diretor recebia no legado (Bitrix/n8n):**

- Avisos pelo chat do Bitrix com destinatário fixo: NF, atraso de entrega, premiação (N-12) (03:445).
- Premiação diária de vendas e rodízio anual, ativos contra decisão (N-13); 15 fluxos de premiação sem cartão de replicação (N-19) (03:445-452).
- Alerta do Sentinela que torna PDF público (N-16) (03:449).
- "Materiais aguardando compra há mais de 24 horas" no chat (hoje desligado) (03:1371).
- Lembretes de lead: aviso imediato, após 1 dia e ao chefe após 3 dias (03:604-636).
- Comemoração de orçamento aprovado no chat do vendedor (03:1006).
- Aviso de fechamento de O.S. ao vendedor e de pedido novo ao time de Artes (03:1247-1248).
- Diretora Financeira como observadora de toda ordem de compra (03:1383).
- Sincronização da aprovação financeira de volta à planilha de cada vendedor (03:1081).
- Painel da VPS com margem, kits, compras e "risco de atraso 2 dias antes" (FA-26) (03:1237; 03:1421).


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


**O que o legado já avisava ou relatava (candidatos a alerta ou linha do resumo das 8h):**

| Aviso do legado | Para quem | Situação | Evidência |
|---|---|---|---|
| "Materiais aguardando compra há mais de 24 horas" | chat de Compras | inativo | J:1371 |
| "Pagamento solicitado" / "pagamento realizado" | chat do Financeiro e de Compras | inativo | J:1438-1441 |
| Aprovação de pagamento com lembrete a cada 10 min | aprovador | desligado | J:1452 |
| "Materiais faltantes para envio" (item faltante por pedido) | chat | inativo | J:1761 |
| Programar gravação/manuseio de amanhã (16h–17h30) | grupo | inativo | J:1893 |
| Entregas paradas, todo dia útil às 8h | logística | **ativo** | J:2297 |
| Risco de atraso, com empresa, vendedor e itens | vendedor e gestores | **ativo** (06/12) | J:2302 |
| Entrega confirmada: no prazo / antes / com atraso, quem recebeu | gestores e vendedor | **ativo** (06/12) | J:2343 |
| Dados da entrega com fotos do comprovante | grupo de pós-venda | **ativo** | J:2344 |
| Entregas previstas da semana | chat | inativo | J:2345 |
| "NF pendente há 3 dias ou mais" / "aguardando emissão de NF" | Financeiro | inativo | J:2389, J:2193 |
| Parcelas vencidas há mais de 1 dia | Financeiro | quebrado | J:2390 |
| Recebimentos da semana, somados | chat | inativo | J:2392 |
| Resumo financeiro: total a receber, ranking de devedores, faixas 1–30/31–60/61–90/>90, parcela mais antiga | IA financeira | arquivado | J:2394 |
| Ranking de vendas do dia e da semana, barra da meta, parabéns por cliente ativado ou recuperado | vendedores | inativo | J:2565-2578 |
| Resumo dos pedidos SPOT (em produção, aguardando estoque, enviados) | manual | inativo | J:1550 |

**Indicadores e alertas que o material sugere e o projeto ainda não tem:**
1. **Pagamentos bloqueados por trava**, por motivo (chave não validada, titular diferente, troca de chave em 24 h, sem homologação, gatilho não cumprido, OCF aberta, duplicidade, sem alçada). É o risco FA-09 (crítico) em números. (J:1478-1486, J:1534)
2. **Saldo retido por ocorrência** e **créditos com fornecedor**: dinheiro parado que não aparece em contas a pagar. (J:1495, J:2525)
3. **Envio duplicado ou falso sucesso**: comprovante enviado 2 vezes; cancelamento marcado "sucesso" sem ter cancelado. Vale um indicador "ações com confirmação do outro lado". (J:1458, J:1377, J:1699)
4. **Primeira peça aguardando aprovação** (fornecedor e gravação), com horas paradas. (J:1570, J:1971)
5. **Perdas na gravação acima de 2 %** e **lotes parados por reposição**. (J:1972)
6. **Motorista retido por falta de volume** no recebimento: alerta crítico de operação. (J:1778)
7. **"Mix incompleto"**: pedido que não fecha porque falta um item. (J:2141)
8. **NF ainda cancelável às 20 h** e **NF "emitida" que o Bling recusou** (FA-11). (J:2214, J:2437)
9. **Entregues sem faturamento** (relatório semanal já previsto, DD-42). (J:2413)
10. **Frete a pagar com CT-e diferente da cotação.** (J:2459)
11. **Proteção de carteira vencendo** em 90/60/30/15 dias. (J:2625)
12. **Fonte parada sem aviso** (painel Sistemas): renovação de token que falha só no log; consulta que passa do limite do fornecedor (SPOT 22/dia). (J:2194, J:1548)
13. **Leads falsos**: enquanto o legado alimentar números, "leads novos" está inflado por ligações (473 de 474). (J:2657)
14. **Prazo de entrega conta da aprovação do pedido e do layout** — define o marco zero do "tempo total do pedido". (J:2660)



#### ▸ Departamentos (04, inteiro)


**O que o diretor já recebia no legado (e o Promo 360 precisa cobrir):**
- **"Resumo Diário Executivo"**: 7 indicadores por WhatsApp todo dia (faturamento, ticket, inadimplência, NFs etc.). Falhou em 05 e 06/12 e ninguém foi avisado (04:1122, 04:1205). (inferência) É o candidato natural ao resumo diário do painel Visão geral; falta descobrir quais são os 7.
- **"CALC – Ano Consolidado"**: resumo do ano, ranking de vendedores e 20 maiores clientes (04:713).
- **"CALC – Vendas Mensais"**: vendas do mês com a situação da NF de cada venda (04:715).
- **Inadimplência por faixa de atraso e ranking de devedores** (04:1054).
- **Alertas de entrega**: entregas paradas às 8h; risco de atraso ao vendedor e a 3 gestores; "entrega confirmada" com no prazo/atrasado e quem recebeu (04:660, 04:1015, 04:673).
- **Rankings e campeonatos de vendas** com % da meta (04:978, 04:981).
- **Bot do financeiro (Lia)** e **bot comercial**: respondiam por chat sobre vendas, parcelas e NF pendente (04:712, 04:613).
- **Revisão semanal por e-mail**: pendências e processos atrasados (04:774).
- **Painéis na VPS / Metabase** alimentados por planilha a cada 3–5 min (04:621, 04:1063, 04:1205).
- **Nota do Sentinela por colaborador**: 50 pontos por sites de trabalho + 30 por conversas + 20 menos penalidades; abaixo de 60 = urgente; PDF aos diretores (04:1176, 04:1123).

**Melhorias propostas (inferência):**
1. **Trocar os 9 setores do painel Pessoas pelos departamentos reais**: incluir Manuseio, Logística e TI; separar Criação de Fechamento de O.S.; separar Expedição de Logística; trocar "Atendimento" por um recorte de canal por pessoa.
2. **Usar o DD-159 como espinha da jornada**: 5 tempos máximos por setor já aprovados; o painel mostra "quantos pedidos estão acima do tempo em cada setor agora".
3. **Mostrar "dá para medir hoje?" em cada indicador**, com a marca do manual. Evita painel bonito com número vazio.
4. **Headcount por pessoa única**: contar pessoa uma vez (departamento principal vindo do DP V3) e mostrar "também atua em".
5. **Cartão "áreas sem chefe"** na Visão geral: 9 departamentos sem chefe marcado e 3 sem titular (Manutenção, SDR, Inteligência).
6. **Não herdar a nota única do Sentinela.** O Promo 360 decidiu não usar percentual composto; a nota 0–100 do legado é exatamente isso.
7. **Alerta "monitor calado"** no painel Sistemas: o legado tinha resumo diário quebrado, alerta de imagem que não chegava a ninguém e vigia apontando para receptor desligado (04:1111, 04:1212).
8. **Armadilha a registrar no painel Comercial**: no Bitrix, "lead" era quase sempre ligação de número desconhecido (473 de 474) (04:202). Contar leads do legado engana.
9. **Armadilha de virada de ano**: fluxos com meses fixos no código param em janeiro (aprovação de pedidos, contas a pagar, vendas) (04:872, 04:1193). Na Visão geral, o início de 2027 pode mostrar "zero" por falha de carga, não por falta de venda.
10. **Sazonalidade**: época quente em set–out (04:161) e 2/3 dos itens de evento em mai–jul (04:323). Comparar sempre com o mesmo período do ano anterior.
11. **Volume de referência para dimensionar alertas de Compras**: 250–400 itens e 130–200 pedidos por mês (04:323).
12. **Indicador "toques por pedido"**: o manual estima a redução de trabalho manual por etapa (ex.: compras 19 → 4; expedição 22 → 4; gravação 24 → 10) (04:330, 04:470, 04:429). Serve como medida de ganho da implantação.


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


**Indicadores e recortes que o material sugere e o projeto não tem:**

1. **Painel de exceções** por quadro: robôs "mortos", cartões "Bloqueado: motivo", esperas vencidas — "a única
   tela que o coordenador precisa olhar todo dia" (APE:133). Cabe em Sistemas e em "Precisa da sua atenção".
2. **Bloqueios por trava**, contados por motivo: chave PIX, titular, homologação, ocorrência aberta, duplicidade,
   alçada (APE:189-201). É indicador de risco de fraude no Financeiro.
3. **Aguardando aprovação por alçada**, com idade, por aprovador (APE:477).
4. **Envelhecimento das tarefas nas faixas da régua** (2 dias antes, hoje, vencido, +2, +3, +10, +15, +30), em
   vez de um corte único (TKC:286).
5. **Tarefas por origem:** criada por regra, própria ou atribuída por outra pessoa — o evento já traz (MPT:101).
6. **Grau de automação:** toques manuais por pedido (meta do dono: de ~158 para ~37) e fatia AUTO / GENTE / FÍSICO
   (APE:548, 567). Mede "trabalhar com um número reduzido de pessoas" (APE:9).
7. **Carga contra capacidade:** agenda de máquinas do Fast (TKC:76) e calendário do Loggi com teto por dia
   (TKC:79) respondem "vai caber?".
8. **Sobrecarga:** limite de 3 em "Fazendo" e cartões parados em "Aguardando" com o motivo (MPT:180-182).
9. **Tarefas de ausentes:** cruzar férias, atestado e desligamento com tarefas abertas (APE:529-530).
10. **Aceite da remessa em 15 min** (RN-35) como alerta de Estoque (TKC:342).
11. **Estágio de implantação por sistema:** contagem de regras e robôs por estado (TKC:354; APE:548) e versão do
    componente adotada (TKC:131).
12. **Entrada do painel como destino de eventos**, não como leitor de banco: o manual proíbe ler o banco do outro
    (TKC:206; APE:18). O Promo 360 entraria como mais um destino no registro de contratos (inferência).
13. **Links dos avisos sem dado pessoal ou financeiro na URL** (K8, APE:266).

**O que o diretor já recebia no legado (Bitrix/n8n) e espera continuar tendo:**

| O que recebia | Detalhe | Evidência |
|---|---|---|
| Delegar tarefa avulsa com responsável, prazo e checklist | 107 desde 01/10; quem mais delega é o Diretor e a Coordenação de Gravação; as abertas migram | PBS:545; APE:575 |
| Escalada de layout parado | 4 h sem designer → coordenação; 24 h → coordenação **e diretoria** | PBS:217; APE:575 |
| Escalada de orçamento parado na fila | responsável + diretoria (o robô foi escrito e nunca rodou) | APE:324, 34; PBS:569 |
| Lead sem atendimento | aviso na hora, +1 dia e ao chefe em +3 dias | PBS:130 |
| Aprovar por último nas listas | despesas, compra, solicitações gerais, viagem, licença: chefe e depois Diretor | PBS:525 |
| Aprovar férias e empréstimo | RH → coordenador → diretor; coordenador → RH → gestor | PBS:508-509 |
| Aprovação de pagamento acima do teto | botões Autorizado / Recusado (teto de R$ 3.000, revogado) | PBS:480 |
| Visão 360º do pedido | tela de consulta do andamento (vazia no Bitrix; a etapa "Em Transporte" marcada como fracasso é defeito) | PBS:115 |
| Faixas Normal / Risco de atraso / Atrasado | no fornecedor e no transporte | PBS:243, 388 |
| Funil "Impostos a Vencer" | no Contas a Pagar futuro | PBS:594 |
| Rastreio Rodonaves a cada 2 h | robôs em laço | PBS:419 |

**Novos avisos que o manual já promete:** contas a pagar da semana, toda segunda às 07 h (TKC:302; APE:482);
relatório semanal de entregues sem faturamento (TKC:304); alerta das 20 h de NF cancelável (TKC:349); proteção de
carteira a 90, 60, 30 e 15 dias (APE:520); nota baixa de NPS → tarefa ao closer e ao coordenador (APE:342).

**Fatos do legado que calibram expectativa:** no Bitrix só 1 tarefa era criada por robô ("Executar Triagem"), mais
2 aprovações e 1 revisão (PBS:15; TKC:365); 81 dos 170 processos automáticos eram manuais (APE:34); os 54 processos
que os robôs mandavam iniciar foram apagados (PBS:14); os kanbans tinham só cartões de teste (PBS:16). Ou seja, o
diretor **não** tinha fila por etapa confiável no legado.



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


**O que o diretor recebia no legado (Bitrix/n8n) e tende a esperar:**

| Aviso / relatório do legado | Para onde vai no plano | Evidência |
|---|---|---|
| Layout 24 h sem designer → aviso à coordenação **e à diretoria** (BizProc 4810) | robô do Design; mantém a diretoria no aviso de 24 h | PLANO:1121-1129 |
| Orçamento fora do prazo → responsável + diretoria (BizProc 4852; **nunca rodou**) | regra "Montar orçamento", pendente da DEC-06 | PLANO:774, PLANO:1012-1014 |
| Lead sem ação: aviso na hora, +1 dia, chefe em +3 dias | régua de atraso + RN-20 | PLANO:734, PLANO:742 |
| "Calendário do Bitrix (agenda diária), escaladas 4810/4852, Administrador do CRM, 107 tarefas avulsas, n8n 240" como rotina da Diretoria | etapa do bloco B8 (outra parte) | PLANO:72 |
| Alertas programados de vendas do dia e de pedidos com pendência de produção | **sem etapa** — candidato direto ao resumo das 8h | PLANO:47 |
| Alerta de banco de horas | sem dono | PLANO:58, PLANO:72 |
| Pendências do Cérebro viram tarefas todo dia às 7h (n8n `cerebro-pend-bx01`) | decisão pendente | PLANO:37 |
| Relatório diário do Sentinela pelo bot do Bitrix (n8n 246/247) | bloco B8 | PLANO:70 |
| Premiação do dia com resultado às 18:00; ranking; "Parabenizar vendedor" | Champions; aviso pelo Zapp | PLANO:917-923 |
| Planilhas do dono "Pipelines – Tarefas": resumo por pessoa e por departamento | visão do chefe (A-34) | PLANO:536 |
| Planilha "00 – Tipos de Pendências – Tarefas.xlsx" | lista fechada de motivos de pendência | PLANO:960 |
| Cronograma do Manuseio em planilha diária e planilha impressa em 5 cópias | tarefa das 16h–17h30 + três listas no Fast (a despachar, a revisar, prontos aguardando despacho) | PLANO:1409, PLANO:1608 |
| Foto da peça piloto num grupo de 6 papéis, sem registro de quem aprovou | aprovação com nome e hora | PLANO:1507 |

**Indicadores e alertas que o material sugere e o projeto não tem:**
1. **"Fila sem dono" por time** e **"papel sem ocupante"** — tarefa que caiu na fila porque o cargo está vago (PLANO:174-176, PLANO:532).
2. **Aprovações aguardando decisão, por aprovador e por idade** (desconto, pagamento, compra, mudança, cancelamento, 1ª peça). O painel Sistemas tem "aguardando sua aprovação"; o motor dá o mesmo recorte para todos os aprovadores (PLANO:419-423, PLANO:1293).
3. **Motivo de espera** (coluna "aguardando" com motivo: Finance, Design, cliente, fornecedor, Compras) — mostra de quem é a espera em cada etapa da jornada (PLANO:993, PLANO:1245-1246).
4. **Cancelamento com custo apurado por setor** — quanto cada cancelamento custou e em que fase caiu (PLANO:802-813).
5. **Exceções autorizadas**: entrega direta na gravadora, fornecedor não homologado, e-mail pessoal na formalização, expedição parcial — contagem e quem autorizou (PLANO:856, PLANO:874, PLANO:1596-1597).
6. **Pedidos formalizados fora do canal** ("pode fechar" no WhatsApp que gerou reenvio de e-mail) (PLANO:855).
7. **Carteira**: proteção vencendo em 90/60/30/15 dias; empresas 6 meses sem venda; disputas abertas; carteira de quem saiu ainda não redistribuída (PLANO:674, PLANO:691-693).
8. **Qualidade do cadastro**: duplicidades pendentes (hoje 221 CNPJs repetidos) (PLANO:623).
9. **Rodadas de layout por item e itens na 3ª reprovação** (PLANO:1154-1159).
10. **Robôs mortos e eventos inválidos** como indicador do painel Sistemas (PLANO:299, PLANO:323).
11. **Regras em ensaio / aguardando 2ª aprovação** — governança das automações (PLANO:224).
12. **Solicitações de compra sem valor ou data (284 hoje)** e **aprovações de compra pendentes (294 hoje)** — fotografia de partida para o painel Compras (PLANO:1273, PLANO:1290).
13. **Fornecedor**: nota abaixo de 50 (bloqueado), documentos a vencer em 30 dias, provisórios perto do 15º dia (PLANO:1430-1432).
14. **Máquina parada e manutenção vencida** por máquina (PLANO:1576-1579).
15. **Semáforo deve ler o "sem titular"**: coordenação comercial, SDR, analista de Inteligência de Dados e especialista de manutenção aparecem sem titular (PLANO:719, PLANO:758, PLANO:938, PLANO:1576).

**Recomendação de desenho (inferência):** o Promo 360 deve ler tarefas pela cópia "Minhas tarefas" do Zapp ou
pelos eventos `tarefa.criada/atualizada` v2, e não abrir uma integração por sistema; e deve alinhar seus limites
de alerta de tarefa à régua do motor (PLANO:311, PLANO:477).



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


**O que o diretor já recebia (ou deveria receber) e espera continuar tendo:**

| Entrega | Quando | Canal hoje | Situação | Evidência |
|---|---|---|---|---|
| Resumo diário executivo | diário | n8n 240 | com erro em 05–06/12 | P200:2169–2186; 2758–2777 |
| Relatório diário do Sentinela | 19h, seg–sex | bot do Bitrix (n8n 246) | ativo; migra para o Zapp | P200:2724–2742 |
| Contas a pagar e a receber da semana | segunda 07h | Zapp (DD-42) | a construir | P200:2050–2066 |
| Entregas da semana | segunda 07h | Zapp (ao Coordenador de Logística) | a construir | P200:1848–1862 |
| Vendas do dia | diário | alerta programado | sem dono, sem etapa | P200:47; 72 |
| Banco de horas | semanal (segunda) | alerta programado | sem etapa | P200:58 |
| Entregues sem faturamento | semanal | pede ação | a construir | P200:2135–2150 |
| Pedidos com pendência de produção | semanal | pede ação | sem etapa | P200:47; 2758–2777 |
| Pendências do Cérebro | 07h | n8n #103, cria tarefa no Bitrix | com erro | P200:3094 |
| Escaladas de prazo | contínuo | robôs 4810 (4 h coordenação; 24 h + diretoria) e 4852 | 4852 nunca rodou | P200:2758–2777; 3246 |
| 107 tarefas avulsas da diretoria e coordenações | desde 01/10 | Bitrix | migram no corte | P200:3124 |
| Reunião da diretoria 08:20 e rodada 08:30–09:12 (vendedor × cada coordenador, 5 min) | diário | presencial | rotina | P200:2758–2777 |
| Rotina do Comercial 07:45 / 08:00 / 08:30 / 09:00 | diário | — | rotina | P200:2361–2377 |

**Sugestões para o Promo 360 (inferência, apoiadas no material):**

1. **Resumo das 8h do Promo 360 substitui o n8n 240.** O plano já pede um "resumo diário executivo" e o atual está quebrado (P200:2758–2777). Casar o horário com a rodada das 08:20–09:12.
2. **Cartão "pauta da rodada das 08:30"**: por coordenador (Compras, Gravação, Manuseio, Triagem, Logística, Artes/Fechamento, Expedição), os pedidos travados de cada um (P200:2758–2777).
3. **Painel "Tarefas" transversal usando a régua do dono**: as 14 faixas e as 4 linhas RN-16 com % no prazo (P200:2848–2862; 3238). É a mesma conta do painel E-01; o Promo 360 só lê.
4. **"Aguardando" por motivo** como indicador de gargalo entre áreas (P200:3255).
5. **"Prazo empurrado"**: quantas tarefas tiveram o prazo alterado, por quem e quantas vezes (P200:3303). Depende do gap 5.
6. **Fila de decisões do dono com idade**: cortes do Bitrix, papéis sensíveis, 2ª aprovação de robô, prorrogações, os 6 destinos contraditórios e as 12 etapas pendentes (P200:7; 3139; 3155).
7. **Painel Sistemas ganha "Corte do Bitrix"**: uma linha por departamento com a etapa do corte e o uso restante do funil (P200:3154; 3318). Atende "sinal de vida separado de movimento".
8. **"Regras travadas por falta de evento"** como indicador de implantação (~15 hoje) (P200:3318).
9. **Entregue sem faturamento** como alerta fixo do Financeiro: houve venda Sicoob entregue e não faturada por ~7 meses (P200:2612–2669).
10. **Frete cotado × cobrado por transportadora**, com o limite de R$ 500 já definido (P200:1896–1910).
11. **Cobertura de 1:1**: o diretor faz 1:1 semanal com líderes e mensal com cada colaborador, com feedback no DP V3 (P200:2758–2777). Indicador simples: 1:1 feitos no mês.
12. **Obrigações com prazo no painel Pessoas**: avaliações de experiência 15/30/60/90, ASO/EPI, período aquisitivo de férias vencendo (P200:2305–2321; 2361–2377; 2415–2432).
13. **Acessos**: contas paradas há mais de 90 dias, revisões mensais pendentes, usos de "quebrar o vidro" (P200:2247–2266; 2953).
14. **Não reaproveitar o "kanban 360" do Promo Hub**: tem dados falsos (P200:2744–2756).



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


**Indicadores e recortes que o material sugere e o projeto ainda não tem**

1. **Origem da tarefa como recorte obrigatório** (própria × de regra × atribuída). Tarefa que a pessoa cria para si não deve
   contar em produtividade — o plano já a tira do "índice de desempenho" (P300:1182, 1002).
2. **Conferência pendente:** tarefas "concluídas, aguardando conferência" por quem pediu, e quantas viraram aceite automático
   por esquecimento. Mede o gestor, não o executor (P300:2033, 2037).
3. **Retrabalho com motivo:** não só o percentual, mas os motivos de devolução mais comuns (P300:2048, 2063).
4. **Rotina do cargo cumprida:** rotinas que nasceram × concluídas no prazo, por cargo. É a medida mais direta de "cada função
   entrega o que deve" (P300:1772, 1802).
5. **Cargo sem ocupante:** rotinas que caíram na fila do time por cargo vago (P300:1776).
6. **Carga prevista:** soma da duração estimada das rotinas abertas por pessoa, contra a jornada (P300:1668) (inferência).
7. **Atraso por faixa de dias úteis** (1 · 2 · 3–9 · 10–14 · 15–29 · 30+) em vez de um corte único de "mais de 5 dias" (P300:1347).
8. **Reincidência de atraso:** pessoa com duas ou mais tarefas atrasadas na janela de 30 dias (P300:1486, 1366).
9. **Troca de responsável em tarefa atrasada:** o atraso fica com quem respondia em cada dia; o painel não pode jogar tudo no último (P300:212, 1207).
10. **Contestações de pontos:** abertas, tempo de resposta do chefe, quantas procederam. Mede se a régua é justa (P300:1527).
11. **Sinal de fraude:** pares que criam tarefas um para o outro (P300:675); gestor concluindo duas vezes (P300:825).
12. **Pacotes de ação abertos** por fator de clima, risco NR-1 e ouvidoria, com prazo (P300:2430).
13. **Combinados do 1:1:** "x de y ações concluídas" por liderado (P300:2400).
14. **Feedback 360 parado:** 8 pedidos pendentes hoje, sem ninguém cobrar (P300:2475).
15. **Pessoas "sem dono":** eventos de quem ainda não foi ligado ao cadastro do DP — dado que some do painel sem aviso (P300:705).
16. **Extrato com "abrir no sistema dono":** o mesmo padrão do Promo 360 já está desenhado para o extrato de pontos (P300:1556).

**O que o dono já recebia no legado e pode esperar continuar tendo**

| Legado | O que era | Destino no plano | Evidência |
|---|---|---|---|
| Fluxo n8n `cerebro-pend-bx01` | Pendências do Cérebro viravam tarefas do Bitrix para o dono | `promo-tarefas`, pela caixa de entrada | P300:134, 138 |
| Bitrix | 107 tarefas avulsas abertas | Migração única para o quadro do time | P300:152 |
| Painel de "PDI vencido" do gestor | Lista de ações de PDI vencidas | Filtro de vencidas do quadro do time | P300:2385, 2389 |
| Alerta diário de postmortem vencido (admin) | 1 alerta por dia às 09:00 UTC | Varredura padrão do motor, avisando o responsável | P300:2460-2464 |
| Relatório mensal do Task Gifts | Job `exec-monthly-report-generation` | Precisa mudar junto (etapa não lida nesta parte) | P300:222, 224 |
| Alerta de OKR em risco | Painel do gestor (`AICopilotDashboard`) | Meta continua no Task Gifts | P300:164 |

**Lições de desenho úteis ao Promo 360**

- Tela só existe junto com o cálculo que a usa: o Task Gifts mostrava ao gestor regras de penalidade que não valiam nada (P300:1452, 1546).
- Não exibir número que não é real: XP mostrado na tela e nunca pago (P300:2505).
- Valor e limite que afetam pessoas mudam só com segundo aprovador e trilha (P300:1437).
- "Sem dado" não é zero: evento sem vínculo fica em espera, não some (P300:705).



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


1. **Promo 360 como mais um destino de evento.** O mecanismo já existe: cada sistema dono cadastra uma linha em `evento_destinos` e envia tarefa.* assinada; o receptor leva só o kit de eventos (caixa de entrada, sem tela nem tabela de tarefa). É o caminho que o Task Gifts e o Zapp usam (P300:4278, P300:4318, P300:4359, P300:4376). (inferência: serve igual ao Promo 360.)
2. **Separar sempre por origem.** Própria, atribuída e de robô em colunas distintas; própria só como informação (P300:3319).
3. **"Começou e não fechou"** como sinal de trabalho travado, que o tempo médio não mostra (P300:2794).
4. **Ritmo real com "sem histórico"** abaixo de 10 dias úteis, em vez de meta chutada (P300:3335, P300:3285).
5. **Indicador zerado não é zero.** Três telas mostravam zero por defeito (status `completed` que não existe) e um teste "provava" que funcionava (P300:3150, P300:3255). Reforça a regra de cobertura antes do resultado.
6. **Saúde dos avisos** como indicador de Sistemas/Comunicação: avisos pulados, adiados, falhados; aparelhos desativados; duplicatas (P300:2968, P300:2984).
7. **Adoção do módulo de tarefas:** sistemas na versão nova ÷ total; sistemas com destino ligado (P300:4308, P300:4367).
8. **Qualidade de prêmio:** consulta diária "prêmios × créditos aceitos × duplicatas", com alarme (P300:3499).
9. **Atraso que se repete** é sinal de risco mais forte que contador solto (P300:3420).
10. **Tarefas por tipo:** os 5 tipos mais concluídos, taxa no prazo por tipo, tipos com mais atraso (P300:3439).
11. **Prazo legal em tarefa:** plano NR-1 (30/60/90 dias) como obrigação com prazo no painel Pessoas (P300:4141).
12. **Extrato com motivo e contestação** como modelo para o "sinal de divergência": mostrar o motivo e deixar a pessoa responder (P300:3315, P300:4181).

O que a diretoria já recebe e espera continuar tendo:
- **Relatório executivo mensal no dia 1**, com total, concluídas e atrasadas das ações de incidente, e aviso de "atenção" aos administradores quando há atrasada. Risco apontado: o número cai a zero no mês da troca de fonte (P300:4031, P300:4039, P300:4621).
- Alertas "PDI atrasado" e "OKR em risco" no copiloto do gestor (P300:4650, P300:4626).
- Alerta de lacuna de competência e previsão de risco de saída (P300:3413, P300:3420).
- Painel de alto potencial e sucessão do gestor (P300:3360, P300:3390).



## 7. Tarefas para outros sistemas

### Consolidado — uma linha por pedido

| Sistema | O que construir para alimentar o painel |
|---|---|
| Champions | Receber e guardar os 19 status do pedido por evento |
| Champions | Publicar `pedido.formalizado` com data, valor e vendedor |
| Champions | Tornar o motivo de perda obrigatório e publicá-lo |
| Champions | Guardar a data do evento do cliente no pedido (campo novo) e a data-limite de despacho |
| Gifts | Publicar orçamento criado, enviado e perdido antes do envio, com custo e margem |
| Design | Publicar `layout.entregue`, rodadas de correção com motivo e `os.fechada` |
| Supply | Publicar cotação respondida, ordem emitida, primeira peça e gravação externa enviada/retornada |
| Estoki | Publicar `recebimento.conferido`, `triagem.ok`, `pedido.completo` e armazenado; bip por setor |
| Fast | Corrigir perda aceita para 2%; publicar início/fim por O.S., perda com causa em categoria, pausa com motivo; START/STOP do manuseio |
| Loggi | Publicar data-limite de despacho, faixa normal/risco/atrasado, frete cotado × cobrado; assumir o registro do frete interno e do veículo próprio (se o dono confirmar) |
| Lalamove | Publicar corrida com custo real e pedido ligado |
| Finance | Publicar `nf.autorizada`, `titulo.pago`, contas da semana, "entregue sem faturamento"; rateio do frete por item |
| DP V3 | Carregar departamentos, cargos e chefes reais; publicar ausência, ponto e feriados; Central de Acessos com o Promo 360 na lista |
| Zapp | Abrir a API de envio para outros sistemas; central de avisos com tipo "painel" e marcador "urgente" |
| promo-tarefas | Ponto único de leitura (ou evento para o Promo 360); publicar `tarefa.criada` e `tarefa.atualizada`; mediana; responsável, origem e retrabalho |
| Task Gifts | Manter ranking e pontos fora do painel; definir dono único das metas |
| Sentinela e Visão | Classificação de alerta; decisão do dono sobre captura de digitação antes de qualquer leitura |
| Manual do ecossistema | Trocar "DD-08: painel no Champions" pela decisão Q11 |


### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


**Champions**
- Receber e gravar os 19 status por evento, por item (RB-054) — sem isso não há jornada (03:141; 03:1182).
- Tornar o motivo de perda obrigatório e em lista fechada (RB-042) (03:983).
- Trocar o prazo do lead de 24 h para 1 h útil (RB-028) (03:664).
- Guardar o id do Singu no cliente e no pedido (RB-045; FA-13) (03:1061; 03:1068).
- Emitir `pedido.formalizado` com data (meta, ranking, comissão) (RB-046) (03:1140).
- Corrigir comissão que nasce em `won` (03:330).
- Expor data-limite de entrega e de despacho por pedido (RB-053, RB-086) (03:1181; 03:1231).

**Gifts**
- Corrigir a ponte de orçamento para o Champions certo, com itens (RB-033; FA-19) (03:883; 03:889).
- Corrigir aprovação de desconto pelo coordenador (03:166).
- Validade do orçamento em 7 dias (hoje 30) (03:890).
- Expor estado do mockup por item (RB-036) (03:845).

**Design**
- Fila de arte por item com marcos de data, motivo de correção e contador de rodadas (RB-064) (03:807).
- Emitir `layout.entregue` e `mockup.aprovado` (RB-067) (03:849).
- Levar o número do pedido e a prioridade real na O.S. (RB-056, RB-060) (03:1278; 03:1282).

**Supply**
- Parar de criar pagamento; pedir ao Finance (RB-008) (03:1403).
- Emitir `compra.emitida`, `compra.primeira_peca_pronta`, `compra.atraso` (RB-074) (03:1410).
- Receber valor, prazo e vendedor do Champions (RB-071) (03:1345).
- Alarme quando o espelho XBZ parar (03:217).
- Regra de tarefa para gravação externa (P32b) (03:454).

**Finance**
- Tarefa com prazo de 2 h úteis na fila de crédito (RB-024) (03:1092; 03:1104).
- Títulos por item, com entregue/faturado parcial e total (RB-141) (03:1233).
- Relatório semanal "entregue sem faturamento" (DD-42) (03:386).

**Loggi**
- Data-limite de despacho nascendo do pedido formalizado (RB-086, Regra 14) (03:1225; 03:1231).
- Expor "atrasado" e "parado" por envio, com a definição do manual (03:309).
- Expor cotado × cobrado por frete (03:328).

**Estoki**
- Vincular recebimento, triagem e expedição ao pedido do Champions (03:256).
- Fazer a aprovação da triagem mudar o status (03:250).

**Fast**
- Registrar primeira peça e início/fim do manuseio (03:253; 03:255).

**Singu**
- Receber interações do Hello e do Zapp (fila com 479 itens mortos) (03:151; 03:153).
- Consulta automática de CNPJ e trava de CNPJ único (RB-051) (03:1063).

**Zapp**
- Gateway de envio para outros sistemas (RB-048) (03:916).
- Tratar o risco do número único de WhatsApp (FA-53) (03:922).

**promo-tarefas**
- Expor para o Promo 360: tarefa, regra de origem, responsável, quadro, prazo e degrau da régua (03:388; 03:454).

**Dono (decisão)**
- Confirmar os prazos "proposta" das regras 10–14 e 18.
- Confirmar plano-D51 como tempo-padrão por etapa.
- Dizer se existe veículo próprio (Q45/Q46).
- Decidir o conflito de modo fiscal (plano-D16 × RN-18) (03:201).


#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


**Champions**
- Receber e gravar o status do pedido por item (espelho P19–P33, expedido, entregue). (J:1391, J:2264, J:2360)
- Emitir `comissao.apurada` ao Finance e ao DP. (J:2596)
- Emitir `pedido.cancelado` com motivo; guardar cancelamento só pelo coordenador. (J:2529)
- Pós-venda e NPS abertos por `pedido.entregue`, com estados de recompra. (J:2506)

**Supply**
- Emitir `compra.emitida`, `compra.primeira_peca_pronta`, `compra.coleta_autorizada`. (J:1410, J:1612)
- Trocar "pago" por `pagamento.solicitado` com todas as parcelas. (J:1403)
- Registrar OCF numerada e a faixa de atraso do fornecedor. (J:1578, J:1842)
- Gravação externa: O.S. à gravadora e produção no prazo/risco/atraso. (J:2034)
- Cancelamento com motivo, sem excluir. (J:1405)

**Finance**
- Emitir `pagamento.efetuado` com comprovante; expor a fila por coluna e o motivo de bloqueio. (J:1520, J:1469-1474)
- Alçada com soma do dia; retenção de saldo por ocorrência. (J:1518, J:1527)
- Emitir `nf.autorizada`, `titulo.emitido`, `titulo.pago`; régua DD-42 com faixas. (J:2427, J:2429-2430)
- Avisos `aviso.financeiro.*` (semana, boleto, entregue sem faturamento). (J:2432)
- Centro de custo por negócio e por item; auditoria de saídas por tipo. (J:2471-2472)

**Estoki**
- Emitir `recebimento.conferido`, `triagem.ok` (com quantidade liberada), `ocorrencia.aberta`, `pedido.completo`, `romaneio.pronto`. (J:1841-1842, J:2117)
- Gravar aprovadas, reprovadas, conserto e motivo. (J:1840)
- Calcular o tempo parado por setor (4 h / 8 h / 24 h / 30 dias). (J:1799)
- Bipe por volume em cada setor. (J:1798)

**Fast**
- Emitir `gravacao.concluida` e `manuseio.concluido` para fora e espelhar a etapa no item do pedido. (J:1991)
- Primeira peça com foto, quem, quando e motivo de reprovação. (J:1989)
- Perdas em % sobre a tiragem com alerta acima de 2 %. (J:1990)
- Cadastrar as 50 estações (15 tipos) com fuso e horário útil. (J:1936)
- Avisar quando a ordem passa do fim previsto. (J:1974)

**Loggi**
- Gravar a escolha do frete e emitir `frete.selecionado`; guardar o log da cotação. (J:1655, J:1678)
- Emitir `coleta.realizada`, `pedido.despachado`, `pedido.entregue` com comprovante. (J:1741, J:2283)
- Entrega ligada a pedido, itens e data prometida; faixas Normal/Risco/Atrasado em dias úteis. (J:2325, J:2333, J:2377)
- Conferir CT-e × cotação e pedir o pagamento do frete. (J:2459, J:2470)
- Rastreio em todas as transportadoras usadas. (J:2324)

**Lalamove V2**
- Devolver o status final da corrida ao Loggi por aviso (não por consulta repetida). (J:1743, J:2372)
- Número único de corridas mínimas do motorista (DEC-11). (J:1673)

**Singu**
- Chave PIX do fornecedor com histórico, espera de 24 h e videochamada; emitir `fornecedor.chave_pix.trocada`. (J:1522, J:1476)
- Avisos de proteção de carteira a 90/60/30/15 dias; emitir `singu.carteira.transferida`. (J:2636, J:2631)

**Zapp**
- Entregar os avisos internos e ao cliente (hoje saem pela Evolution direta). (J:2269, J:2415)

**DP**
- Receber `comissao.apurada` para a folha. (J:2596)



#### ▸ Departamentos (04, inteiro)


**DP V3**
- Carregar departamentos, cargos e chefias reais e definir o departamento principal de cada pessoa (04:537, 04:46).
- Expor jornada, turno, tolerância e escala por pessoa; confirmar a tolerância (04:537).
- Publicar feriados e hora útil para leitura pelos outros sistemas (04:555).
- Expor ocorrências e atestados validados, sem salário, para leitura do painel (04:556).

**Champions**
- Tornar o motivo de perda obrigatório e expor por orçamento (04:225, 04:214).
- Expor a data-limite de despacho por pedido (04:975).
- Expor o tempo entre o pedido de orçamento e a proposta enviada, por prioridade (04:229).
- Expor a formalização (data e valor) como marco da meta (04:216).

**Design**
- Criar fila, prazo de 8 h úteis e contador de rodadas por arte; emitir `os.fechada` (04:256, 04:629).

**Supply**
- Emitir os eventos de saída (ordem emitida, em produção, liberado para coleta) e o alerta de item sem compra há mais de 24 h (04:320, 04:651).

**Loggi / Lalamove**
- Ligar cotação e entrega ao pedido; expor atrasado e risco em dias úteis; expor frete cotado × cobrado (04:352, 04:806, 04:344).
- Expor o custo real de cada corrida Lalamove por pedido (04:340).

**Estoki**
- Emitir `recebimento.conferido`, `triagem.ok`, `pedido.completo` e `pedido.despachado` para fora; expor hora de entrada e de saída por setor (bip) (04:387, 04:404, 04:467).
- Dizer o que o `useProdutividade` já calcula (04:702).

**Fast Gravações**
- Corrigir a perda aceita para 2%; cadastrar os postos reais; registrar START/STOP por tarefa no Manuseio; emitir `gravacao.concluida` e `manuseio.concluido` para fora; criar causa do erro e tempo padrão (04:431, 04:422, 04:445, 04:426).

**Finance**
- Expor inadimplência por faixa, "entregue sem NF" por dias e contas a pagar e a receber da semana (04:1167, 04:497, 04:484).
- Expor tempo de decisão de crédito e de aprovação de pagamento (04:480, 04:524).

**promo-tarefas**
- Expor, por pessoa e cargo: tarefas delegadas, concluídas, no prazo e devolvidas (04:80, 04:115).

**Sentinela**
- Garantir que o herdeiro não capture texto digitado sem decisão do dono; desligar o PDF público (04:1204).

**Visão**
- Informar zonas por setor e por bancada em SP e o estado da detecção de ausência (04:368).

**Coordenação / dono**
- Decidir: taxonomia 23/24 × 27; metas de SDR, Inteligência e Logística; tolerância de ponto; turnos de SP; regra de rateio do frete (04:46, 04:192, 04:350, 04:417).
- Atualizar o capítulo 04 do manual: o painel da diretoria é o Promo 360 (Q11), não módulo do Champions (04:104).


#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


**promo-tarefas (componente)**
- Publicar `tarefa.criada` e `tarefa.atualizada` na fila de saída (hoje só histórico local) — MPT:103.
- Criar contrato e publicação de `tarefa.delegada` — MPT:212.
- Incluir o Promo 360 como destino dos eventos `tarefa.*` (hoje só Task Gifts e Zapp) — MPT:143-150.
- Dar à API uma listagem por time e por quadro (hoje só por responsável) — MPT:112.
- Enviar o alerta que a régua já calcula e tratar o 2º nível (diretoria) — MPT:213, 238.
- Tornar obrigatório o motivo de cancelamento, com lista fechada — MPT:245.
- Fechar ou reatribuir tarefas de colaborador desligado ou ausente — MPT:246.
- Expor a saúde da fila (`evento_fila_saude`) para leitura externa — MPT:115.
- Rodar a varredura de atrasos antes das 8h, ou o resumo depois dela — MPT:107.

**Zapp Web V2**
- Gateway de mensagens (canal dos avisos do painel) — APE:540.
- Cópia das tarefas de todos os sistemas em "Minhas tarefas" — APE:541.
- Emitir `lead.criado` (hoje cria lead no Bitrix) — PBS:533.

**Departamento Pessoal V3**
- Fonte única de feriados e expediente, com os eventos `calendario.feriado.*` — TKC:281, 405.
- Fila de eventos de colaborador (`colaborador.criado`, `.atualizado`, `.desligado`) com assinantes — APE:528; TKC:396.
- Expediente por turno/pessoa, se o painel medir "dentro da escala" — MPT:247.

**Champions V2.1**
- Eventos `lead.atribuido`, `pedido.formalizado`, `credito.solicitado` no registro; prazo do lead em 1 h — TKC:325; PBS:635.
- Espelho da etapa do pedido (coluna "Em produção") alimentado pelos eventos — APE:339.
- Motivo de perda obrigatório no funil — APE:328.

**Gifts V4**
- `orcamento.enviado`, `orcamento.pendente_aprovacao`, `layout.solicitado`; corrigir a integração que aponta para o banco antigo — APE:350-355.
- Prazo de montagem por prioridade — APE:349.

**Design V2**
- Primeiro quadro (Criação e Fechamento de O.S.) com prazo; `layout.entregue`, `mockup.aprovado`, `os.fechada` com arte e nº do pedido — TKC:326-327, 339; APE:363-378.

**Supply V2**
- `compra.emitida`, `pagamento.solicitado` (desligar o pagamento criado dentro do Supply), `compra.primeira_peca_pronta`, `compra.coleta_autorizada` — APE:388-393.
- Registro de ocorrência com o fornecedor (OCF) — APE:394.

**Finance V2**
- Quadros Contas a Pagar, Contas a Receber e Faturamento; `pagamento.efetuado`, `titulo.pago`, `nf.autorizada`, `credito.decidido`, `aviso.financeiro.boleto` — APE:474-505.
- Fila de crédito com prazo de 2 h — TKC:330.

**Estoki V2**
- `recebimento.conferido`, `triagem.ok`, `pedido.completo`, `pedido.despachado`; hora do aceite da remessa — APE:425-449.

**Fast Gravações V2**
- `gravacao.iniciada`, `gravacao.concluida`, `manuseio.concluido` saindo do sistema; cadastro das 50 estações; horário com fuso e horário útil por máquina; regra das perdas — TKC:85; APE:405-417.

**Loggi Flow V2 / Lalamove V2**
- `coleta.realizada`, `frete.selecionado`, `pedido.entregue`; data-limite de despacho; comparação CT-e × cotação — APE:457-464.

**Singu V2**
- Fila de saída de eventos; `fornecedor.criado`; `empresa.criada`/`cliente.atualizado`; avisos de proteção de carteira — APE:518, 520; PBS:635.

**Task Gifts**
- Decisão de continuidade; se ficar, trocar a referência ao Bitrix por sistema + tarefa — TKC:294, 407.

**Sem dono (registrar):** frete interno / saídas de veículo próprio (Q46); data do evento do cliente.



#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


**promo-tarefas (motor)**
- Publicar `tarefa.criada` e `tarefa.atualizada` v2 pela outbox, com sistema, quadro, coluna, responsável, prazo, origem e versão (hoje sem produtor) (PLANO:311).
- Gravar na tarefa a faixa da régua de atraso e publicá-la a cada mudança (PLANO:477).
- Expor contagem por quadro/coluna/pessoa e idade do cartão mais antigo, com o motivo de espera e o motivo de perda (PLANO:123, PLANO:1245).
- Expor aprovações pendentes por aprovador com idade (`tarefa_decisoes`) (PLANO:419).
- Expor execuções de robô mortas e eventos recusados na inbox (PLANO:299, PLANO:323).
- Criar contador de reabertura/devolução da tarefa, para o indicador "retrabalho" (não previsto; inferência).
- Ampliar a API com `criar` idempotente, se o botão "delegar" do painel for mantido (PLANO:588).

**Singu V2**
- Emitir `lead.criado`, `lead.atribuido`, `empresa.criada`, avisos de proteção (#40) e `singu.carteira.transferida` (PLANO:250, PLANO:674).
- Expor carteira por vendedor, proteção vencendo, duplicidades pendentes e empresas 6 meses sem venda (PLANO:623, PLANO:671-693).

**Promo Champions V2.1**
- Emitir `pedido.formalizado` (fixar um nome só com `pedido.criado`) com a data da formalização (PLANO:851).
- Criar evento de "pedido aberto" ou campo "cadastro completo" (PLANO:819).
- Registrar e expor a **data do evento do cliente** e o tipo do pedido (padrão, evento, urgente, amostra, reposição) (PLANO:822).
- Expor motivo de perda e concorrente; faixa Normal/Risco/Atrasado do espelho; entrar como destino de `coleta.realizada` (PLANO:773, PLANO:885).
- Emitir `comissao.apurada`, `champions.posvenda.nps`, `ocorrencia.cliente.aberta` (PLANO:904, PLANO:922, PLANO:955).

**Promo Gifts V4**
- Emitir o disparo de orçamento aberto com prioridade, `orcamento.enviado`, `orcamento.pendente_aprovacao`, `layout.solicitado`, `mockup.aprovado` (PLANO:250, PLANO:1009).
- Expor desconto pedido × aprovado e margem < 2x por orçamento (PLANO:1023-1027).
- Decidir se "expirado" entra na lista de motivos de perda (PLANO:1060).

**Promo Design V2**
- Emitir `layout.entregue` com a rodada e `mockup.aprovado` pelo link público; expor rodadas por item e reprovações (PLANO:1142, PLANO:1154).
- Incluir o campo de urgência e o id da O.S. em `os.aberta` (PLANO:1171-1175).

**Promo Supply V2**
- Emitir `compra.coleta_autorizada`, `compra.primeira_peca_pronta` e o evento do cronograma para o Fast (PLANO:267, PLANO:1608).
- Expor fila por coluna com cor do prazo, motivo de pendência, valor da solicitação e alçada aplicada (PLANO:1242-1251, PLANO:1290).
- Criar o fluxo da gravação externa (P32b), hoje inexistente (PLANO:1374).

**Fast Gravações V2**
- Fechar a lista de máquinas com o chão de fábrica e cadastrá-las como recursos (PLANO:1460-1463).
- Registrar START/STOP, quantidade, perdas com categoria e causa; baixar o limite de perda de 5% para 2% (PLANO:1496, PLANO:1523).
- Emitir `gravacao.primeira_peca_pronta`, `gravacao.perdas`, `manuseio.concluido` pela outbox (PLANO:1511, PLANO:1527, PLANO:1540).
- Registrar parada de máquina e horímetro (PLANO:1578).

**Promo Finance V2**
- Emitir `credito.decidido`, `titulo.pago`, `aviso.financeiro.boleto`, `pagamento.efetuado`; entrar como destino de `pedido.cancelado` (PLANO:283, PLANO:807-812).
- Expor aprovações de pagamento por alçada e tempo de decisão (PLANO:434).
- Evento de insumo interno abaixo do mínimo (PLANO:1207).

**Estoki V2**
- Emitir `pedido.completo` e `recebimento.conferido` (com divergência) (PLANO:267).

**Loggi Flow V2**
- Assumir (se o dono decidir) o registro do frete interno/veículo próprio como recurso com agenda (PLANO:55, PLANO:545).

**Departamento Pessoal V3**
- Entregar expediente por time/turno e feriados por abrangência (PLANO:213).
- Alimentar cargo e chefe imediato (`colaborador.criado/atualizado`) e a ausência aprovada com substituto (PLANO:174, PLANO:563).

**promo-acessos**
- Papel de leitura para o master do Promo 360; ação "Robôs/Configurar"; aplicar a trava K5 (PLANO:45, PLANO:224).

**Zapp Web V2**
- Abrir o gateway de mensagens por API para os outros sistemas (pré-requisito dos avisos) (PLANO:62).
- Emitir `interacao.registrada` e manter a cópia "Minhas tarefas" com todas as origens (PLANO:708, PLANO:574).

**Promo Lux V2**
- Emitir `empresa.icp_captada`; expor a fila de erro do enriquecimento e o gasto das fontes pagas (80% do plano) (PLANO:971-973).

**Decisões do dono que travam dados do painel (faixa lida):** destino da homologação (etapas 41 e 88); prazo de
montar orçamento, DEC-06 (etapa 63); lista do parque de máquinas (etapa 90); DD-84 (prazo de revisão de layout);
DD-33 (titular da coordenação comercial); arredondamento da tiragem; quem aprova expedição parcial; exportação
ligada ou desligada; dono do painel da diretoria — já resolvido pela Q11 (PLANO:26-39, PLANO:45-72).



#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


**promo-tarefas (motor, todos os sistemas)**
- Publicar `tarefa.atualizada` (hoje sem produtor) com prazo anterior, novo, quem e motivo (P200:2833–2846; 3303).
- Trocar motivo de espera e de cancelamento para lista fechada (P200:3255; 3303).
- Construir o gerador de recorrência (P200:2899).
- Expor leitura para painel: contagem por faixa da régua, por quadro, time, pessoa e origem; % no prazo RN-16 (P200:3238).
- Acrescentar `criada_em` e `criado_por_colaborador_id` ao evento de tarefa (P200:2883).
- Abrir criação de tarefa por API (hoje só lista e atualiza) (P200:2744–2756).

**Departamento Pessoal V3**
- Publicar `funcionario.ausencia` (férias e 12 tipos de afastamento) (P200:2305–2321).
- Entregar ponto, atraso, atestado (com estado do quadro) e saldo de banco de horas em leitura para painel (P200:2323–2340).
- Publicar `acesso.aplicado`; expor contas paradas e revisões de acesso (P200:2247–2266).
- Dar quadro às medidas disciplinares (P200:58).
- Registrar 1:1 e avaliações de experiência com data (P200:2415–2432; 2758–2777).
- Fornecer calendário de feriados e escala (já previsto como fonte das horas úteis) (P200:3238).

**Promo Finance V2**
- Registrar `credito.solicitado` / `credito.decidido` e `comissao.apurada` (P200:3243; 2016–2034).
- Entrar como destino de `pedido.cancelado` (P200:3388).
- Emitir evento de NF bloqueada por NCM (P200:3034).
- Definir periodicidade da conciliação (P200:2152–2167).
- Expor vencidos por faixa, "entregue sem faturamento" e aprovações com tempo de resposta (P200:2101–2150; 3303).

**Loggi Flow V2**
- Assumir o **frete interno**: registrar cada saída do veículo próprio (data, pedido, km/custo) (P200:55; 1816–1830).
- Publicar `frete.cotado` e frete contratado (P200:3051).
- Gravar por pedido: data prometida, data-limite de despacho, cor (normal/risco/atrasado), ocorrência por tipo, valor cotado × cobrado (P200:1786–1910).

**Lalamove V2**
- Registrar `corrida.solicitada` e `corrida.status` com custo e taxa de urgência (P200:1912–1958).

**Estoki V2**
- Registrar `pedido.completo` (P200:1767).
- Gravar bip de custódia com hora de saída e de aceite por etapa (P200:1721–1735).
- Gravar motivo de reprovação (lista de 9), repescagens e contagem cega (P200:1674–1752).

**Promo Supply V2**
- Registrar cotação respondida, `compra.cancelada` e `compra.cancelamento_recusado` (P200:3050; 3241).

**Promo Design V2**
- Registrar `layout.entregue` (P200:3242).

**Promo Champions V2.1**
- Publicar `lead.atribuido`; gravar motivo de perda em lista fechada (P200:3217–3219).
- Criar a decisão de ocorrência/troca/devolução do cliente e ligar a Estoki, Supply e Loggi (P200:3389).
- Converter as rotinas próprias de tarefa em regras do motor (P200:3338).

**Zapp Web V2**
- Registrar `zapp.sla.estourado` e o tempo de 1ª resposta por conversa (P200:2459–2481).
- Publicar `lead.criado` e parar de criar lead no Bitrix (P200:3215).

**Hello V3**
- Publicar `lead.criado` e ligação finalizada como interação; receber as 5 linhas Fale Fácil (P200:2505–2521; 3215).

**Fuxico V2 / e-mail**
- Criar os eventos `email.*` (P200:2563–2579).

**Sentinela V2 e Visão V2**
- Gravar código de resolução e veredito de cada alerta (P200:2724–2742).
- Trocar a "nota" do relatório das 19h por componentes abertos (ver S5 item 3). (inferência)
- Migrar /projects para o motor (P200:3394).

**Task Gifts V2**
- Começar a gravar `task_scores` a partir dos eventos de tarefa; extrato por linha (P200:2786–2799; 2960–2974).

**TI / n8n / Bitrix**
- Publicar a tabela das 118 + 21 chamadas com destino e cargo dono (P200:3000–3006).
- Criar `integracao.falhou` e o alerta de 30 min (P200:3016).
- Nomear dono para os 52 health checks (P200:3350).
- Consertar ou aposentar o n8n 240 (resumo diário) e o #103 (pendências do Cérebro) (P200:2758–2777; 3094).

**Dono (decisões que destravam dado de painel)**
- DD-08 atualizado para "Promo 360".
- DEC-13/plano-D51 (tempos por etapa); DD-55 (premiação); DD-09 (Match × DP); cadeia de férias; prazo do atestado; os 6 destinos contraditórios; ordem dos cortes; lista de prioridades; tolerância de 10% no frete (Q55).



#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


**promo-tarefas (módulo comum, copiado em cada sistema)**
- Publicar `criado_por_colaborador_id` e `criada_em` nos quatro eventos de tarefa (P300:679).
- Publicar motivo da devolução, tipo de reabertura, número de retrabalhos e situação do aceite (P300:694, 2067).
- Criar conferência de quem pediu, devolver e rejeitar com motivo (P300:2037, 2052).
- Criar o gerador de rotina por cargo e a tela "Rotinas do cargo" (P300:1776, 1846).
- Levar o tipo `rotina_cargo:{nome}` em todo evento de rotina (P300:1806).
- Guardar `cargo_id` e `cargo` em `acesso_usuario` (P300:1716).
- Decidir se a régua de atraso do quadro conta dias úteis, para bater com o evento (P300:1351).
- Para o Promo 360 (inferência): expor contagem de tarefas **abertas** por pessoa, tipo e origem, já que hoje ela só existe dentro de cada sistema (P300:1575).
- Para o Promo 360 (inferência): definir que a referência da tarefa leve o número do pedido e viaje no evento (P300:350).

**Departamento Pessoal V3**
- Entregar cargo e departamento de cada colaborador pelo evento `colaborador.criado/atualizado` (P300:1716, 1955).
- Ser dono (se o dono confirmar) de PDI, 1:1 e feedback 360 como tarefas (P300:2299).
- Ligar cada perfil ao `dp_colaborador_id` (P300:709).
- Carregar as 16 fichas de cargo como rotinas do cargo (P300:105, 109).

**Task Gifts V2**
- Construir a caixa de entrada de pontos, o espelho `tarefa_fatos` e as visões de contagem e resumo (P300:720, 1181, 1575).
- Trocar a fonte de departamento do ranking para o DP V3 (P300:1955).
- Entregar o extrato com contestação (P300:1556, 1527).
- Tirar das telas o XP exibido e nunca pago (P300:2505).

**Zapp Web V2**
- "Minhas tarefas" e extrato de pontos servidos a ele; central de avisos de tarefa (DD-80 pendente) (P300:1559, 60).

**Sistema dono do clima/NR-1/ouvidoria (a definir)**
- Regras de pacote de tarefas por fator e área (P300:2434).

**Sistema dono do monitoramento (a definir, etapa 198)**
- Ações de postmortem como tarefa do time de TI (P300:2449).

**Champions, Finance, Supply, Design, Fast**
- Cadastrar as rotinas dos cargos do próprio time na tela de configuração (P300:1852).

**Dono (decisões que travam os dados acima)**
- DEC-15 (P300:36); valores de pontos (P300:40); faixas de atraso (P300:44); tetos e janela (P300:45); prioridade (P300:46);
  prazo das rotinas (P300:47); 6 decisões de conferência (P300:48); dono das cinco estruturas (P300:49); coexecutores (P300:39); combo (P300:38).



#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


**promo-tarefas (módulo, vale para todo sistema dono)**
- Expor responsável e origem no dado da tarefa lido pelo front e pelos agregados (P300:2813).
- Entregar "começou e não fechou", conclusões por dia e taxa de conclusão por pessoa (P300:2798, P300:2813, P300:2828).
- Entregar tempo até concluir em mediana e pior caso, e por tipo de tarefa (hoje só média) (P300:2828).
- Criar `tarefa_participantes` e a devolução com motivo, para medir delegação e retrabalho (P300:2783, P300:42).
- Criar o contrato de pedido de aviso com um tipo para alerta de painel e os canais WhatsApp e e-mail (hoje só `tarefa_atribuida` e `tarefa_pontos`) (P300:2953).
- Rodar os testes de banco no CI (P300:4200).

**Cada sistema dono de tarefa (Supply, DP, Zapp e os demais da tabela de adoção)**
- Cadastrar o Promo 360 em `evento_destinos` com tarefa.concluida v2, cancelada v2, reaberta v1 e atrasada v1 (mesmo passo feito para o Task Gifts) (P300:4359-4363).
- Adotar a versão nova do promo-tarefas (P300:4305).

**Zapp**
- Fechar a DD-80 e construir o entregador de avisos com silêncio, urgente, 3 tentativas e registro de falha (P300:2934, P300:2968, P300:2983).
- Aceitar o Promo 360 como gerador de aviso e entregar por WhatsApp e e-mail (não previsto no plano) (P300:2953).
- Pôr "Minhas tarefas" no ar com todas as origens (P300:4373).

**Task Gifts**
- Publicar leitura para o painel de: contagem de tarefas por origem, taxa no prazo e ritmo por departamento (RPCs `ranking_tarefas`, `taxa_no_prazo_tarefas`, `ritmo_tarefas_departamento`) (P300:3318, P300:3363, P300:3333).
- Devolver "sem dado" em vez de 0 ou 50 quando não há tarefa medida (P300:3364, P300:4096).
- Manter o relatório executivo mensal contando ações pelo motor de tarefas (P300:4035).
- Definir com o dono se metas/OKR ficam no Task Gifts ou no painel (P300:37).

**DP V3**
- Publicar ausências (férias, afastamento) e desligamento para o espelho; feriados já têm contrato (P300:3379, P300:3334).
- Garantir a matrícula do colaborador como chave comum (`dp_colaborador_id`) (P300:2590).

**Sistema dono do PDI, 1:1, 5W2H, postmortem e 360 (a decidir)**
- Transformar cada ação em tarefa com tipo próprio (`acao_pdi`, `acao_postmortem`), para entrar na base comum (P300:50-56).



## 8. Lido

### Arquivos da frente (todos lidos inteiros, linha por linha)

| Arquivo | Linhas | Quem leu |
|---|---|---|
| `capitulos/00-CAPA-E-VISAO-GERAL.md` | 349 | leitura direta |
| `capitulos/03-JORNADA-DO-PEDIDO.md` | 2.675 | 2 leitores (1–1425 e 1363–2675) |
| `capitulos/04-DEPARTAMENTOS.md` | 1.219 | 1 leitor |
| `capitulos/05-COLABORADORES.md` | 266 | leitura direta |
| `capitulos/C-PAPEIS-E-FRONTEIRAS.md` | 447 | leitura direta |
| `anexos/ORGANOGRAMA.md` | 322 | leitura direta |
| `anexos/GESTAO-DE-ACESSOS.md` | 560 | leitura direta |
| `anexos/TAREFAS-KANBAN-CALENDARIO.md` | 407 | 1 leitor |
| `anexos/AUTOMACAO-POR-ETAPA.md` | 635 | 1 leitor |
| `anexos/planos-tarefas/PROCESSOS-BITRIX24-POR-SISTEMA.md` | 671 | 1 leitor |
| `anexos/planos-tarefas/tarefas200/motor-promo-tarefas.md` | 260 | 1 leitor |
| `anexos/planos-tarefas/PLANO-200-ETAPAS-TAREFAS.md` | 3.399 | 2 leitores (1–1622 e 1623–3399) |
| `anexos/planos-tarefas/PLANO-300-ETAPAS-TASK-GIFTS.md` | 5.044 | 2 leitores (1–2533 e 2534–5044) |
| `LEIA-PRIMEIRO-AGENTES-IA.md` | 222 | leitura direta |
| `LEIAME.md` | 50 | leitura direta |
| **Total da frente** | **15 arquivos, 16.526 linhas** | |

Documentos do projeto lidos antes: `BRIEF-ANALISE.md` (47), `MELHORIAS-E-DECISOES.md` (249), `paineis/10-pessoas.md` (317), `paineis/01-visao-geral.md` (310; na leitura direta, 1–249), e por um leitor `02-comercial.md` (211) e `05-compras.md` (61).

### O que não deu para ler, e ressalvas
- A leitura foi dividida entre 8 leitores, cada um com sua faixa; a junção é esta. Nenhuma faixa ficou sem leitor.
- PLANO-200, linhas 28–39, e PLANO-300, linhas 36–65 ("decisões pendentes"), estão cortadas no próprio arquivo.
- PLANO-200, linhas 1623–2862: a evidência é a faixa da etapa (cerca de 15 linhas), não a linha exata.
- Em alguns blocos da jornada a citação é faixa de linhas (ex.: 03:335-362).
- Não lidos, por estarem fora desta frente: o anexo de regras de negócio (texto das RN), a Parte 10 (decisões DD), a Parte 7 (malha de eventos), `fontes/`, o plano de replicação do Bitrix. O que se diz deles vem das citações nos arquivos lidos. Por isso o sentido exato da RN-36 ficou em aberto.
- Os outros 9 painéis de `paineis/` não foram lidos nesta frente.
- Endereços físicos, câmeras por posto, custo de hospedagem e nomes atuais do organograma: não encontrados.
- Segredos: há segredo ou caminho sensível citado em `anexos/GESTAO-DE-ACESSOS.md` (registro de eventos do Bitrix, linha 234), em `04-DEPARTAMENTOS.md` (faixas 857–931 e 1186–1212, sem o valor), em `PLANO-200-ETAPAS-TAREFAS.md` (linha 2709) e nomes de variáveis de segredo em `PLANO-300` (4318, 4362). Nenhum valor foi copiado.
- Rascunhos de leitura (descartáveis): `~/projetos/_tmp/claude/promo360-B/`.

### Detalhe por material

#### ▸ Jornada, 1ª metade (03, linhas 1–1425)


| Arquivo | Linhas lidas | Nº de linhas |
|---|---|---|
| `/home/joaquim_ataides/projetos/_tmp/claude/promo360-B/INSTRUCOES-PARTE.md` | 1–82 (inteiro) | 82 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 1–46 (inteiro) | 46 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 1–249 (inteiro) | 249 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/01-visao-geral.md` | 1–310 (inteiro) | 310 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/10-pessoas.md` | 1–317 (inteiro) | 317 |
| `/home/joaquim_ataides/projetos/Promo_Ecossistema/ECOSSISTEMA/capitulos/03-JORNADA-DO-PEDIDO.md` | 1–1425 | 1.425 de 2.675 |

- A linha 1400 cai no meio do passo P22 (seção 3.11.22, linhas 1363–1425). Li até o fim dele, linha 1425. O próximo agente começa em P23, linha 1426.
- Passos P23 a P45: lidos só na visão geral, nas fases e na linha do tempo (linhas 1–388). O detalhe por passo (robôs, regras de tarefa, cartões RB, riscos FA) fica na outra parte.
- Não lidos: os anexos e fontes que o capítulo cita (`anexos/AUTOMACAO-POR-ETAPA.md`, `anexos/TAREFAS-KANBAN-CALENDARIO.md`, `fontes/e13/*`, `fontes/n8n/*`). Estão fora da minha parte. Várias linhas do capítulo vêm truncadas com "…"; o texto completo está nesses anexos.
- Há segredo (tokens e chaves escritos em nós do n8n) descrito em 03:445 (N-06), 03:459-527, 03:863, 03:1034-1038, 03:1079-1080, 03:1156, 03:1160, 03:1199-1200, 03:1247-1249, 03:1303-1307, 03:1373-1377. O capítulo descreve a existência; os valores não aparecem e nada foi copiado.
- Nenhum banco, git, internet ou serviço externo foi usado. Nenhum número foi conferido em sistema: tudo é "o material diz".
- Faixas de linha largas (ex.: 03:335-362, 03:370-382, 03:604-636, 03:723-777) indicam o bloco onde o dado está; a linha exata dentro do bloco não foi anotada.

#### ▸ Jornada, 2ª metade (03, linhas 1363–2675)


| Arquivo | Faixa | Nº de linhas | Observação |
|---|---|---|---|
| `/home/joaquim_ataides/projetos/_tmp/claude/promo360-B/INSTRUCOES-PARTE.md` | 1–81 | 81 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 1–46 | 46 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 1–249 | 249 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/01-visao-geral.md` | 1–310 | 310 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/10-pessoas.md` | 1–317 | 317 | inteiro |
| `…/capitulos/03-JORNADA-DO-PEDIDO.md` (contexto) | 1–144 | 144 | visão das 8 fases, índice e tabela de status |
| `…/capitulos/03-JORNADA-DO-PEDIDO.md` (minha parte) | **1363–2675** | **1.313** | lido linha por linha, em 6 páginas |

- **Onde comecei:** a linha 1401 cai no meio do P22 (seção 3.11.22, que começa em J:1363). Comecei em **J:1363**. As linhas 1363–1400 também pertencem à faixa do outro agente: pode haver sobreposição só no P22.
- **O que não deu para ler:** nada da faixa ficou sem ler. Limite da fonte: várias linhas do manual terminam em "…" (texto resumido pelo próprio manual, com o resto nos anexos `fontes/e13/*.md`, `anexos/AUTOMACAO-POR-ETAPA.md`, `anexos/TAREFAS-KANBAN-CALENDARIO.md` e `anexos/BITRIX24-AUTOMACOES-E-KANBANS.md`). Esses anexos **não foram lidos** (fora da minha parte). Ficaram cortados, entre outros: o prazo da regra 1 (J:1508), o prazo da regra 28 (J:2229), o cargo completo de duas coordenadoras (J:1510, J:1556) e o texto dos cartões RB.
- Outros painéis da pasta `paineis/` não foram lidos (só 01 e 10, como pedido).
- Nenhum banco, git, internet ou serviço externo foi usado.

#### ▸ Departamentos (04, inteiro)


| Arquivo | Faixa de linhas | Nº de linhas |
|---|---|---|
| `/home/joaquim_ataides/projetos/Promo_Ecossistema/ECOSSISTEMA/capitulos/04-DEPARTAMENTOS.md` | 1–1.219 (inteiro, em páginas) | 1.219 |
| `/home/joaquim_ataides/projetos/_tmp/claude/promo360-B/INSTRUCOES-PARTE.md` | 1–82 | 82 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 1–46 | 46 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 1–249 | 249 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/10-pessoas.md` | 1–317 | 317 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/02-comercial.md` | 1–211 | 211 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/05-compras.md` | 1–61 | 61 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/01-visao-geral.md` | 1–160 | 160 de 310 |

**Não lido:** `01-visao-geral.md`, linhas 161–310 (não era exigido para esta parte).

**Limites desta leitura:**
- Somente leitura de arquivos. Nenhum banco, código ou sistema foi consultado; as marcas [CONSTRUÍDO]/[PARCIAL] são as do manual, não foram conferidas por mim.
- O capítulo traz chaves e senhas citadas como achado em fluxos n8n (há segredo descrito, sem o valor, em 04:857-931 e 04:1186-1212). Nenhum valor foi copiado para este arquivo.
- A citação "5 min de tolerância" e as citações `MD:` vêm de leitura feita antes de um resumo de contexto; a linha exata não foi reconferida.

#### ▸ Tarefas e automação (TKC, APE, PBS, MPT)


| Arquivo | Faixa lida | Linhas |
|---|---|---|
| `_tmp/claude/promo360-B/INSTRUCOES-PARTE.md` | 1–81 | 81 |
| `_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 1–46 | 46 |
| `_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 1–249 | 249 |
| `_docs/Promo_360/paineis/01-visao-geral.md` | 1–310 | 310 |
| `_docs/Promo_360/paineis/10-pessoas.md` | 1–317 | 317 |
| `anexos/TAREFAS-KANBAN-CALENDARIO.md` | 1–407 (inteiro) | 407 |
| `anexos/AUTOMACAO-POR-ETAPA.md` | 1–635 (inteiro) | 635 |
| `anexos/planos-tarefas/PROCESSOS-BITRIX24-POR-SISTEMA.md` | 1–671 (inteiro) | 671 |
| `anexos/planos-tarefas/tarefas200/motor-promo-tarefas.md` | 1–260 (inteiro) | 260 |

Total da parte: 4 arquivos, 1.973 linhas, lidas linha por linha em páginas.

**Não lido:** os outros 11 painéis de `paineis/` (as instruções pedem só os que a parte toca; usei o resumo de
cada um em MELHORIAS-E-DECISOES.md). Os documentos que esta parte cita e que não são dela — Parte 5.11 (régua de
prazos), Parte 7 §3 (malha de eventos), cap. 08, `PLANO-REPLICACAO-BITRIX.md`, `BITRIX24-AUTOMACOES-E-KANBANS.md`,
o texto das regras RN/DD — **não foram abertos**; o que digo deles vem só das citações nos quatro arquivos.
Nenhum banco, repositório de código ou serviço foi consultado.

#### ▸ Plano 200 etapas, 1ª metade (linhas 1–1622)


| Arquivo | Faixa | Linhas | Como |
|---|---|---|---|
| `/home/joaquim_ataides/projetos/Promo_Ecossistema/ECOSSISTEMA/anexos/planos-tarefas/PLANO-200-ETAPAS-TAREFAS.md` | 1–1622 | 1.622 (de 3.399) | Lido inteiro, linha a linha, em 8 páginas |
| `/home/joaquim_ataides/projetos/_tmp/claude/promo360-B/INSTRUCOES-PARTE.md` | inteiro | 81 | lido |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | inteiro | 46 | lido |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | inteiro | 249 | lido |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/01-visao-geral.md` | inteiro | 310 | lido |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/10-pessoas.md` | inteiro | 317 | lido |

Não lido / limites:
- Linhas 1623–3399 do plano (blocos B4 a E): de outro agente. Vários temas que tocam painéis estão lá: armazém e transporte (B4), financeiro (B5), pessoas (B6), canais (B7), Sentinela/Visão/Diretoria (B8), pontuação Task Gifts (C), corte do Bitrix (D) e **governança e observabilidade das tarefas (E)**.
- As linhas 28–39 (resumo das decisões pendentes) estão cortadas no próprio arquivo (terminam no meio da frase); o texto completo das etapas 41, 63, 88 e 90 foi lido no corpo. As pendentes 125, 140, 144, 154, 160, 162, 173 e 186 só foram lidas pelo resumo cortado.
- Não abri os arquivos citados como evidência pelo plano (regras.json, rotinas-*.json, sql do motor, registro de contratos): fora da minha parte. Por isso "já está no registro" é afirmação do plano, não verificada por mim.
- Os outros painéis (`02` a `09`, `11` a `13`) não foram abertos; comparações com eles vêm só do resumo em MELHORIAS-E-DECISOES.md.
- Nenhum segredo (chave, senha, token) apareceu na faixa lida.

#### ▸ Plano 200 etapas, 2ª metade (linhas 1623–3399)


| Arquivo | Faixa | Nº de linhas |
|---|---|---|
| PLANO-200-ETAPAS-TAREFAS.md (contexto) | 1–77 | 77 |
| PLANO-200-ETAPAS-TAREFAS.md (minha parte) | 1623–3399 (fim) | 1.777 |
| INSTRUCOES-PARTE.md | inteiro | 81 |
| BRIEF-ANALISE.md | inteiro | 46 |
| MELHORIAS-E-DECISOES.md | inteiro | 249 |
| paineis/01-visao-geral.md | inteiro | 310 |
| paineis/10-pessoas.md | inteiro | 317 |

Leitura linha por linha, em páginas do Read de 180 a 200 linhas. Nada foi buscado por grep.

**O que não deu para ler ou conferir:**
- Linhas 28–39 do plano (lista de decisões pendentes) vêm **cortadas na própria fonte**, em cerca de 500 caracteres cada.
- Linhas 78–1622 (Bloco A, B1, B2, B3) são da outra parte. Por isso: Gravação (B3), Comercial de orçamento (B1/B2) e as etapas A-xx citadas como dependência não foram lidas.
- Os outros 11 documentos de painel não foram abertos.
- Nenhum banco, repositório ou sistema foi consultado. Todo "existe no registro" é o que o plano afirma. **NÃO VERIFICADO** no código nem no banco.

**Precisão das evidências:** das linhas 2863 a 3399 cito a linha exata. Das linhas 1623 a 2862 cito a faixa da etapa (~15 linhas), com linha exata só onde está indicado.

**Cuidado com dado sensível:** há segredo exposto (chave de serviço e senha de banco) mencionado em PLANO-200-ETAPAS-TAREFAS.md:2709. Não foi copiado.

#### ▸ Plano 300 etapas, 1ª metade (linhas 1–2533)


| Arquivo | Faixa | Linhas | Como |
|---|---|---|---|
| `/home/joaquim_ataides/projetos/_tmp/claude/promo360-B/INSTRUCOES-PARTE.md` | 1–81 | 81 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 1–46 | 46 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 1–249 | 249 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/01-visao-geral.md` | 1–310 | 310 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/10-pessoas.md` | 1–317 | 317 | inteiro |
| `P300` (PLANO-300-ETAPAS-TASK-GIFTS.md) | 1–2533 | 2.533 | linha por linha, em 10 páginas |

**Não lido / ressalvas**

- `P300` linhas 2534–5044 (RT-08 a RT-13): fora da minha parte; outro agente lê.
- As linhas 36–65 ("Decisões pendentes do dono") vêm **cortadas no próprio arquivo** (cada resumo termina no meio da frase).
  Para as etapas 1, 7, 8, 10, 57, 58, 59, 72, 85, 86, 105, 106, 127, 147, 152–157, 159 e 161 o texto completo foi lido mais abaixo.
  Para as etapas 163, 184, 189, 196, 199, 209, 227 e 286 só li o resumo cortado; o texto inteiro está na outra metade.
- Não abri o manual (`05-COLABORADORES.md`, `A-CATALOGO-DE-SISTEMAS.md`, `10-DECISOES-E-GLOSSARIO.md`) nem o
  `PLANO-200-ETAPAS-TAREFAS.md` que o plano cita: as 16 fichas de cargo, a DD-88, a DD-80, a DEC-15 e as etapas A-xx, C-xx, E-xx
  aparecem aqui só por referência. O conteúdo delas é **NÃO VERIFICADO** por esta parte.
- Os números de produção (8 perfis, 0 tarefas, 8 pedidos de feedback, 107 tarefas no Bitrix) são os que o plano declara;
  nenhum banco foi consultado.
- Nenhum segredo (chave, senha, token) apareceu no trecho lido.

#### ▸ Plano 300 etapas, 2ª metade (linhas 2534–5044)


| Arquivo | Faixa | Linhas | Situação |
|---|---|---|---|
| PLANO-300-ETAPAS-TASK-GIFTS.md | 1–68 (contexto) | 68 | Lido inteiro |
| PLANO-300-ETAPAS-TASK-GIFTS.md | 2534–4616 (RT-08 a RT-13, etapas 161–300) | 2.083 | Lido linha a linha |
| PLANO-300-ETAPAS-TASK-GIFTS.md | 4617–4665 (revisão de completude) | 49 | Lido linha a linha |
| PLANO-300-ETAPAS-TASK-GIFTS.md | 4666–5044 (inventário, I1 a I375) | 379 | Lido linha a linha |
| BRIEF-ANALISE.md, MELHORIAS-E-DECISOES.md, paineis/01-visao-geral.md, paineis/10-pessoas.md | inteiros | 46 + 249 + 310 + 317 | Lidos inteiros |

Total do plano lido: 68 + 2.511 = 2.579 linhas (o arquivo tem 5.044; 69–2533 é de outro agente).

O que não deu para conferir:
- Os números de produção (cerca de 8 perfis, 0 tarefas) vêm de relatórios de banco "não versionados" citados pelo plano (P300:4517, P300:5044). Não consultei banco.
- Os caminhos de código citados pelo plano (Task Gifts e promo-tarefas) não foram abertos: a evidência aqui é o plano, não o código.
- Os outros 11 documentos de painel do Promo 360 não foram lidos (a parte não toca neles).

Resumo do inventário (P300:9-13): 375 itens; 204 em uso, 62 parciais, 86 parados, 17 só documentação, 6 removidos. Decisão: 2 copiar, 77 adaptar, 136 só ideia, 160 descartar.

