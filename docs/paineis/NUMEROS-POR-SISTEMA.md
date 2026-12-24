# Números que faltam, por sistema de origem

As **210** regras da seção (c) de [ALERTAS-LIGACAO.md](ALERTAS-LIGACAO.md), cada uma listada uma única vez: **163** esperam um número de um sistema de origem, **6** um número que o próprio Promo 360 calcula, **25** uma mudança no motor, **15** não têm dono definido e **1** não gera mensagem. Nomes e textos das regras: `catalogo/alertas.json`.

## Como ler e como mandar

- Cada número conta **só os casos da regra**: zero quando não há caso. O prazo ou limite escrito na regra é aplicado na origem. Percentual vai de 0 a 100.
- Os limites são os escritos nas fichas (várias são "proposta inicial, ajustável"); nenhum foi criado aqui.
- **O motor hoje só avalia recorte sem detalhe extra** (total, empresa, unidade, setor, pessoa, cliente, ramo, produto). O que aparece como "detalhe" (fornecedor, transportadora, pedido, máquina, câmera, sistema etc.) pode ser enviado junto, mas o número **total** precisa ir também, senão o alerta não dispara.
- "Vendedor" é o recorte por pessoa; todo número por pessoa continua atrás da liberação jurídica.
- O sistema indicado é o que tem o dado principal. "Vem do X" = precisa receber o dado de X antes.
- Enviar o número não liga o alerta: depois é preciso cadastrar o indicador no catálogo e ligar a regra. Regras novas nascem em silêncio; a de pânico (A-P12-G9-01) é de segurança física e avisa sem silêncio.

## Resumo

| Quem precisa agir | Regras |
|---|---|
| Visão | 56 |
| Finance | 22 |
| Sentinela | 17 |
| Estoki | 14 |
| Departamento Pessoal V3 | 11 |
| Champions | 9 |
| Fast | 8 |
| Loggi | 7 |
| Gifts | 6 |
| Supply | 5 |
| Zapp | 2 |
| Lalamove | 1 |
| Hello | 1 |
| Fuxico | 1 |
| Fator X | 1 |
| Singu | 1 |
| Promo Design | 1 |
| Sem dono definido | 15 |
| Promo 360 (números próprios) | 6 |
| Promo 360 (motor) | 25 |
| Sem número a pedir | 1 |
| **Total** | **210** |

## Promo 360 — mudanças no motor (por ganho)

Os números citados também precisam existir; destravar exige as duas coisas.

### 1. Comparar um número com outro ou com o próprio histórico — 13 regra(s)

| Regra | Nome | O que o motor precisa avaliar | Números necessários (quem manda) | Recorte |
|---|---|---|---|---|
| A-P02-G0-06 | Meta do mês em risco | Topo da faixa prevista abaixo da meta por 2 atualizações seguidas | Faixa da previsão do mês, R$ (Fator X); meta do mês, R$ (Champions) | empresa |
| A-P02-G0-07 | Meta do mês em atenção | Centro da faixa prevista abaixo da meta | Os mesmos de A-P02-G0-06 | empresa |
| A-P02-G0-10 | Vendedor abaixo do ritmo | Realizado do vendedor mais de 15 pontos abaixo do ritmo da meta no dia útil | % atingido e % esperado no dia (Champions) | vendedor, setor |
| A-P02-G0-11 | Conversão em queda | Conversão do mês 10 pontos abaixo da média dos 3 meses anteriores | Conversão do mês, % (Champions); o 360 guarda o histórico | empresa |
| A-P02-G0-16 | Previsão precisa de revisão | Realizado fora da faixa prevista por 2 meses seguidos | Realizado do mês (Finance) e faixa prevista (Fator X) | empresa |
| A-P02-G0-18 | Previsão de 30 dias em queda | Previsão de 30 dias caiu mais de 15% numa semana sem perda registrada | Previsão de 30 dias, R$ (Fator X); perdas registradas na semana (Champions) | empresa |
| A-P03-G0-02 | Margem caindo no caminho | Margem provisória mais de 10 pontos abaixo da prevista | Margem prevista (Gifts) e provisória (Finance) do pedido; precisa também do detalhe por pedido | empresa, pedido |
| A-P03-G0-03 | Compra mais cara que o orçado | Custo de compra mais de 10% acima do orçado, em pedido fechado | Custo real por item (Supply) e custo do orçamento (Gifts) | empresa, pedido |
| A-P03-G0-10 | Desconto subindo | Desconto médio do vendedor 5 pontos acima da própria média de 3 meses | Desconto médio do mês por vendedor, % (Champions) | vendedor |
| A-P04-G0-02 | Data em que o caixa cruza o mínimo | Data em que o caixa cruza o mínimo, por 2 atualizações seguidas | Dias até cruzar o mínimo e a data (Finance); depende do caixa mínimo do dono | empresa |
| A-P04-G0-17 | Previsão de caixa errando muito | Erro da previsão de recebimentos acima de 15% por 2 semanas | Previsto (Fator X) e recebido (Finance) por semana | empresa |
| A-P04-G0-20 | Recebimento da semana fraco | Recebimento esperado abaixo de 80% do lançado | Esperado e lançado da semana, R$ (Finance) | empresa |
| A-P04-G0-25 | Pico de dinheiro empatado | Caixa exigido pelos pedidos fechados maior que o caixa livre | Caixa exigido e caixa livre, R$ (Finance, com pedidos do Champions) | empresa |

### 2. Avaliar o número detalhado (pedido, fornecedor, transportadora, câmera, colaborador) — 10 regra(s)

| Regra | Nome | O que o motor precisa avaliar | Números necessários (quem manda) | Recorte |
|---|---|---|---|---|
| A-P03-G0-06 | Frete pesado no pedido | Frete total do pedido acima de 10% da receita | Frete e receita por pedido (Finance; frete do Loggi) | pedido |
| A-P03-G0-08 | Frete pago acima do cotado | Frete pago mais de 15% acima do cotado | Frete pago (Finance) e cotado (Loggi) | transportadora |
| A-P06-G0-09 | Fornecedor com reprovação alta | Reprovação acima de 5% no mês, com 5 ou mais entregas conferidas | % reprovado e entregas conferidas (Estoki) | fornecedor |
| A-P06-G0-12 | Ajuste manual de saldo alto | Ajuste manual acima de R$ 500 num lançamento | Maior ajuste manual, R$ (Estoki) | empresa, pedido ou produto |
| A-P08-G0-12 | Transportadora abaixo do piso | Entrega no prazo abaixo de 90% no mês, com 15 ou mais entregas | % no prazo e nº de entregas (Loggi) | transportadora |
| A-P09-G0-09 | Sobrecarga de conversas | Mais de 8 conversas simultâneas por mais de 1 hora | Conversas simultâneas (Zapp); por pessoa só com liberação jurídica | colaborador |
| A-P09-G0-10 | Mensagens fora do expediente | Mensagens fora do expediente em 3 ou mais dias da semana | Dias com mensagem fora do expediente (Zapp; escala do DP V3); destino DP | colaborador |
| A-P12-G8-02 | Câmera comum fora do ar | Câmera comum sem sinal há mais de 4 horas | Horas sem sinal (Visão) | câmera |
| A-P12-G8-05 | Câmera barulhenta | Mais de 10 alarmes falsos por dia na mesma câmera | Alarmes falsos no dia (Visão) | câmera |
| A-P12-G8-06 | Câmera muda | Câmera no ar sem detecção há mais de 3 dias úteis | Dias sem detecção (Visão) | câmera |

### 3. Vigiar duas condições na mesma regra ("ou") — 1 regra(s)

| Regra | Nome | O que o motor precisa avaliar | Números necessários (quem manda) | Recorte |
|---|---|---|---|---|
| A-P08-G0-13 | Frete urgente e corridas de correção altos | Duas condições: frete urgente acima de 10% do frete do mês OU corridas de correção acima de 10% das corridas da semana | % frete urgente, mês (Finance/Loggi); % corridas de correção, semana (Lalamove) | empresa |

### 4. Avaliar regra fora do expediente — 1 regra(s)

| Regra | Nome | O que o motor precisa avaliar | Números necessários (quem manda) | Recorte |
|---|---|---|---|---|
| A-P12-G1-01 | Gente no estoque fora do horário | Avaliar fora do expediente (hoje a regra de horário só é avaliada dentro dele) | Pessoas em porta-paletes, triagem, expedição ou box de saída por 10 s ou mais, entre 18h30 e 7h30, fins de semana e feriados (Visão) | setor |

A regra A-P08-G0-04 (extravio ou avaria) também tem um "ou", mas não depende do motor: o Loggi soma os dois num número só. A-P08-G0-13 também dispensaria a mudança se um sistema passasse a mandar um número único.

## Números por sistema

### Visão — 56

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P10-G0-11 | Ausências do posto acima do limite | Indícios do dia anterior acima do limite de cada cargo e setor (limites na administração); nunca crítico nem disciplinar | dia anterior | indícios | setor (pessoa só com liberação jurídica) |
| A-P12-G1-02 | Doca ou portão aberto sem operação | Aberto mais de 5 min fora do horário ou 30 min no expediente, sem coleta nem recebimento previsto (Loggi, Estoki) | agora | casos | setor |
| A-P12-G1-03 | Veículo na doca sem nada programado | Parado mais de 5 min sem coleta ou recebimento 60 min antes ou depois (Loggi, Estoki) | agora | veículos | setor |
| A-P12-G1-04 | Placa desconhecida que volta | Mesma placa fora das listas 3 vezes ou mais em 14 dias (listas do Singu e do DP V3) | dia (janela de 14 dias) | placas | setor (câmera como detalhe) |
| A-P12-G1-05 | Terceiro dentro do estoque | Visitante, motorista ou prestador em zona interna por mais de 2 minutos | agora | pessoas | setor |
| A-P12-G1-06 | Pedido conferido mexido antes da coleta | Entrada no box depois do romaneio confirmado, ou pedido conferido parado há mais de 90 min (romaneio do Estoki) | agora | casos | setor |
| A-P12-G1-07 | Permanência parada em zona de borda | Parada mais de 5 min sem operação (1 min fora do horário) | agora | casos | setor |
| A-P12-G1-08 | Saída com volume pela porta de pedestres | Pessoa saindo com caixa | agora | casos | setor (câmera como detalhe) |
| A-P12-G1-09 | Câmeras de área-chave tapadas, viradas ou desligadas | Com movimento na câmera vizinha ou fora do horário | agora | câmeras | setor (câmera como detalhe) |
| A-P12-G1-10 | Queda simultânea de câmeras ou da gravação | 3 câmeras ou 20% fora, ou gravação parada mais de 1 hora, sem manutenção programada | agora | casos | empresa |
| A-P12-G1-11 | Material ao descarte fora da rotina | Volume levado fora da limpeza, ou retirada por veículo fora da lista | agora | casos | setor |
| A-P12-G1-12 | Acesso não permitido à área de alto valor | Entrada por pessoa fora da lista, ou qualquer pessoa fora do horário | agora | casos | setor |
| A-P12-G1-13 | Mercadoria sozinha na doca | Volume parado mais de 30 min sem ninguém da empresa | agora | casos | setor |
| A-P12-G1-14 | Carro de colaborador encostado na doca | Mais de 5 minutos (placas do DP V3) | agora | casos | setor |
| A-P12-G2-03 | Carregamentos sem romaneio | Veículo carregando sem romaneio confirmado nem coleta aberta em 30 min (Estoki, Loggi) | agora | casos | setor |
| A-P12-G2-04 | Romaneios sem vídeo | Romaneio em trânsito sem veículo nem carregamento filmado (romaneio do Estoki) | dia | romaneios | setor |
| A-P12-G2-05 | Volumes carregados diferentes do romaneio | Reconferência de surpresa com volume a mais ou a menos (registro no Estoki) | dia | casos | setor |
| A-P12-G2-10 | Conferências sem ninguém na doca | Lote conferido sem pessoa na zona nos 30 min antes, ou com câmera fora (Estoki) | agora | lotes | setor |
| A-P12-G2-11 | Presença sem ponto | Pessoa em zona sem ninguém com ponto aberto, ou ocupação maior que as pessoas em jornada (DP V3) | agora | casos | setor |
| A-P12-G2-16 | Pontos cegos com perda | Perda ou diferença em zona que ficou mais de 4 horas sem câmera (Estoki) | dia | casos | setor |
| A-P12-G2-17 | Acúmulo na mesma zona e turno | 3 alertas procedentes de tipos diferentes em 7 dias | dia (janela de 7 dias) | zonas | setor (turno como detalhe) |
| A-P12-G3-01 | Doca ou portão aberto sem ninguém | Zona vazia mais de 3 min no expediente (1 min fora) | agora | casos | setor |
| A-P12-G3-02 | Veículo na doca sem conferente | Zona de recebimento vazia mais de 5 min (cruzar com recebimento do Estoki) | agora | casos | setor |
| A-P12-G3-03 | Coleta na doca e expedição vazia | Coleta na próxima hora ou veículo na doca e expedição vazia mais de 5 min (coletas do Loggi) | agora | casos | setor |
| A-P12-G3-04 | Máquina de risco sem operador | Ordem em andamento e zona da máquina vazia mais de 2 min (ordem do Fast) | agora | máquinas | setor (máquina como detalhe) |
| A-P12-G3-05 | Setor-chave que não abriu | Recebimento ou expedição sem presença 20 min após o início, com câmera no ar | dia | setores | setor |
| A-P12-G3-06 | Setores de operação vazios | Zero pessoas mais de 15 min (triagem e manuseio 20), fora do intervalo | agora | setores | setor |
| A-P12-G3-07 | Setores de escritório vazios | Vazio mais de 15 min (comercial) ou 30 (demais), fora do intervalo | agora | setores | setor |
| A-P12-G3-08 | Dois setores-chave descobertos juntos | Alertas de descoberta abertos juntos mais de 10 min, sem queda geral de câmeras | agora | casos | empresa |
| A-P12-G3-09 | Setores zerados no almoço | Setor de 2 ou mais pessoas zerado mais de 30 min entre 11h e 14h, em 3 ou mais dias da semana | semana | setores | setor |
| A-P12-G3-10 | Setores que esvaziam antes do fim | Zona vazia nos últimos 30 min em 3 de 10 dias, com ponto de saída no horário (DP V3) | dia (janela de 10 dias) | setores | setor |
| A-P12-G4-04 | Aderência do setor à escala | Horas-pessoa presentes sobre as escaladas (escala do DP V3) | semana | % (0 a 100) | setor |
| A-P12-G4-05 | Pausas sobrepostas | Mais da metade do setor fora, abaixo do mínimo, mais de 15 min, fora do almoço | agora | setores | setor |
| A-P12-G5-02 | Pessoas com tempo fora acima de 60 minutos | Soma de ausências acima de 5 min, sem intervalo e pausas | dia | pessoas | setor (pessoa só com liberação jurídica) |
| A-P12-G5-04 | Ausências sempre no mesmo horário | Acima de 15 min na mesma faixa de 30 min em 4 de 10 dias | dia (janela de 10 dias) | casos | setor (pessoa idem) |
| A-P12-G5-05 | Saídas em dupla | Dois postos vazios juntos por mais de 15 min, 3 vezes em 10 dias | dia (janela de 10 dias) | casos | setor |
| A-P12-G5-06 | Saídas antes do fim da jornada | Posto vazio nos últimos 20 min com ponto de saída no horário, 3 de 10 dias | dia (janela de 10 dias) | casos | setor (pessoa idem) |
| A-P12-G5-07 | Demora para chegar ao posto | Posto vazio mais de 20 min depois da batida, 3 de 10 dias (ponto do DP V3) | dia (janela de 10 dias) | casos | setor (pessoa idem) |
| A-P12-G6-01 | Pessoas em zona restrita | Mais de 2 min sem ordem que justifique | agora | pessoas | setor |
| A-P12-G6-02 | Presença fora do expediente | Pessoa em zona interna antes de 7h30, depois de 18h30, fim de semana ou feriado. Mandar o número não basta se a regra for marcada como 'de horário' | agora | pessoas | setor |
| A-P12-G6-03 | Zonas com mais gente que o previsto | Acima de escalados e visitantes por mais de 10 min | agora | zonas | setor |
| A-P12-G6-04 | Pessoas de outro setor em zona de operação | Uniforme de outra cor por mais de 15 min | agora | pessoas | setor |
| A-P12-G6-05 | Permanências longas em zona de passagem | Parada mais de 10 min sem operação | agora | casos | setor |
| A-P12-G6-06 | Pessoas sozinhas em área de risco | Uma só pessoa por mais de 30 min (fora do expediente, qualquer tempo) | agora | casos | setor |
| A-P12-G7-01 | Bateu o ponto e não chegou ao posto | Mais de 30 min sem presença nem computador ativo (ponto do DP V3, computador do Sentinela) | agora | pessoas | setor |
| A-P12-G7-04 | No posto sem ponto ou depois da saída | Mais de 30 min sem entrada, ou 15 min após a saída (ponto do DP V3) | agora | casos | setor |
| A-P12-G7-05 | Intervalos não tirados | Menos de 60 min fora do posto em 3 de 10 dias | dia (janela de 10 dias) | casos | setor (pessoa idem) |
| A-P12-G7-06 | Ordem em andamento e bancada vazia | Vazia mais de 15 min (ordem do Fast) | agora | ordens | setor |
| A-P12-G7-07 | Cliente esperando e comercial vazio | Conversa sem resposta há mais de 15 min (Zapp) e zona vazia | agora | casos | setor |
| A-P12-G7-08 | Escalados sem nenhum sinal | Às 8h30 e 9h: sem batida, posto e computador (DP V3, Sentinela) | dia | pessoas | setor |
| A-P12-G7-10 | Zonas-chave sem dado | Sem dado mais de 15 min, ou mais de 20% da jornada do setor | agora | zonas | setor |
| A-P12-G8-01 | Incidentes críticos sem reconhecimento | Ninguém assumiu em mais de 10 minutos (definir quais tipos são 'críticos') | agora | incidentes | empresa |
| A-P12-G8-03 | Câmeras com gravação abaixo do prazo | Menos dias de vídeo que o prazo da política | dia | câmeras | setor (câmera como detalhe) |
| A-P12-G8-04 | Gravadores com disco enchendo | Acima de 85% ocupado ou menos de 7 dias até encher | agora | discos | empresa |
| A-P12-G9-01 | Acionamentos reais de pânico | Acionamentos não marcados como teste | agora | acionamentos | empresa, setor |
| A-P12-G9-03 | Botões de pânico sem teste | Mais de 30 dias sem teste | dia | botões | setor |

### Finance — 22

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P02-G0-13 | Clientes concentrando a receita | Casos: um cliente acima de 10% da receita de 12 meses, ou os 5 maiores acima de 25% | 12 meses | casos | empresa, cliente |
| A-P03-G0-05 | Entregues ontem com prejuízo ou abaixo do piso | Pedidos entregues ontem com margem fechada negativa ou abaixo de 2 vezes o custo | dia anterior | pedidos | empresa |
| A-P03-G0-12 | Pedidos entregues sem margem fechada | Entregues há mais de 10 dias ainda com algum custo por lançar | agora | pedidos | empresa |
| A-P04-G0-04 | Vencimentos de imposto ou folha sem saldo | Vencimentos em até 3 dias úteis sem saldo previsto para pagar. Folha e encargos vêm do DP V3 | dia | casos | empresa |
| A-P04-G0-05 | Guias de imposto vencidas | Guias vencidas e não pagas há 1 dia | dia | guias | empresa |
| A-P04-G0-06 | Grandes devedores em atraso | Clientes entre os 5 maiores saldos com boleto vencido há mais de 7 dias | dia | clientes | empresa, cliente |
| A-P04-G0-08 | Pedidos parados na análise de crédito | Pedidos com prazo próximo parados há mais de 2 horas úteis | agora | pedidos | empresa |
| A-P04-G0-09 | Imposto apurado acima do provisionado | Meses/impostos em que o apurado passa do estimado em mais de 10% | mês | casos | empresa |
| A-P04-G0-10 | Boletos vencidos ontem | Boletos que venceram ontem sem pagamento (os 3 maiores vão como detalhe) | dia anterior | boletos | empresa, cliente |
| A-P04-G0-11 | Total a pagar hoje e amanhã | Soma dos títulos a pagar hoje e amanhã | dia | R$ | empresa |
| A-P04-G0-13 | Maior participação de um cliente no a receber | Percentual do a receber concentrado no maior cliente | agora | % (0 a 100) | empresa, cliente |
| A-P04-G0-14 | Conciliações atrasadas | Pendências de conciliação bancária com mais de 3 dias úteis | agora | pendências | empresa |
| A-P04-G0-15 | Pedidos entregues sem nota | Entregues há mais de 2 dias úteis sem nota emitida. Data de entrega vem do Loggi/Lalamove | agora | pedidos | empresa |
| A-P04-G0-16 | Centros de custo estourando | Centros de custo mais de 10% acima do orçado no acumulado do mês | mês | centros de custo | empresa, setor |
| A-P04-G0-19 | Compras sem título | Compras emitidas há mais de 5 dias sem título lançado. Compra vem do Supply | agora | compras | empresa |
| A-P04-G0-21 | Semanas com saídas concentradas | Semanas com mais de 40% das saídas do mês | mês | semanas | empresa |
| A-P04-G0-22 | Semanas até cruzar o mínimo se todos atrasarem | Projeção com todos os clientes atrasando 15 dias a mais (alerta se até 8 semanas) | dia (projeção de 8 semanas) | semanas | empresa |
| A-P04-G0-23 | Pedidos acima do limite de quem costuma atrasar | Pedidos novos acima do limite aprovado para cliente do grupo 'costuma atrasar' | agora | pedidos | empresa, cliente |
| A-P04-G0-24 | Perda esperada sobre o faturado a prazo | Perda esperada dos vencidos dividida pelo faturado a prazo (limite é meta do dono, sem número; só com 12 meses de títulos) | mês | % (0 a 100) | empresa |
| A-P04-G0-26 | Perto de mudar de faixa de imposto | Limites de regime que o faturamento projetado de 12 meses cruza nos próximos 3 meses. Depende da resposta do contador | mês | limites | empresa |
| A-P08-G0-10 | Faturas de frete diferentes do cotado | Faturas com diferença acima de 5% ou R$ 30 sobre o cotado, o que for maior. Cotação vem do Loggi | dia | faturas | empresa (transportadora como detalhe) |
| A-P13-G0-06 | Fornecedores de nuvem com gasto fora do padrão | Gasto do dia 3 vezes acima da média diária, ou projeção do mês acima de 120% do orçamento | dia | fornecedores | sistema (detalhe) |

### Sentinela — 17

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P10-G0-26 | Horas de computador sem classificação | Horas em programas sem lista sobre o total | dia | % (0 a 100) | setor |
| A-P11-G1-01 | Cópias em massa para pendrive ou HD | Casos de mais de 50 arquivos ou 200 MB em 1 hora, ou 3 vezes a média das 8 semanas da pessoa | agora | casos | empresa (pessoa só com liberação jurídica) |
| A-P11-G1-02 | Envios para nuvem pessoal | Mesmos limites da cópia em massa, para conta pessoal | agora | casos | empresa (pessoa idem) |
| A-P11-G1-06 | Impressões em volume de dado sensível | Mais de 30 páginas de documento sensível no dia | dia | casos | empresa (pessoa idem) |
| A-P11-G1-07 | Tentativas repetidas de capturar a tela | Mais de 10 capturas bloqueadas em 1 hora em tela de cliente, preço ou financeiro | agora | casos | empresa (pessoa idem) |
| A-P11-G1-08 | Acessos de quem não devia estar trabalhando | Sessão em sistema sensível de quem está de férias, afastado ou fora da jornada; recorrentes (mais de 3 dias no mês). Situação vem do DP V3 | dia | casos | empresa (sistema como detalhe) |
| A-P11-G1-10 | Saídas de arquivo na janela de saída | Qualquer saída de arquivo de quem está de aviso ou desligamento marcado, somada às revisões de 90 dias não feitas em 2 dias úteis. Situação vem do DP V3 | agora | casos | empresa |
| A-P11-G1-11 | Agentes desligados em equipamento sensível | Agente parado ou desinstalado em equipamento de quem tem acesso sensível ou está de saída | agora | equipamentos | empresa |
| A-P11-G1-12 | Dispositivo desconhecido seguido de cópia | Cópia até 30 minutos depois de conectar aparelho fora da lista | agora | casos | empresa |
| A-P11-G1-13 | Juntou e mandou | Pico de arquivos (3 vezes a média da pessoa) seguido de saída em 24 horas | dia | casos | empresa |
| A-P11-G1-14 | Senha emprestada | Mesmo usuário em dois equipamentos ao mesmo tempo, ou 3 contas no mesmo computador em 1 hora | agora | casos | empresa (sistema como detalhe) |
| A-P11-G3-02 | Cobertura do agente | Equipamentos em uso com agente ativo sobre o total | agora | % (0 a 100) | empresa, setor |
| A-P11-G3-04 | Registros além do prazo da política | Registros guardados além do prazo | dia | registros | sistema (detalhe) |
| A-P11-G4-01 | Violações críticas sem primeira análise | Ninguém abriu nem classificou em 1 hora útil | agora | violações | empresa |
| A-P11-G4-02 | Violações altas sem tratamento | Abertas há mais de 1 dia útil | agora | violações | empresa |
| A-P11-G4-03 | Contestações sem decisão | Há mais de 5 dias úteis | agora | contestações | empresa |
| A-P11-G4-04 | Regras errando demais | Regras com mais de 30% das violações derrubadas no mês (mínimo 10 casos) | mês | regras | empresa |

### Estoki — 14

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P06-G0-01 | Volumes recebidos e não conferidos no prazo | Parados há mais de 4 horas úteis em pedido com data prometida em até 5 dias úteis | agora | volumes | empresa |
| A-P06-G0-02 | Reprovações em pedido com prazo curto | Reprovações na triagem em pedido com data prometida em até 7 dias úteis | agora | reprovações | empresa |
| A-P06-G0-03 | Volumes não localizados | Volumes não encontrados depois de 2 horas de procura | agora | volumes | empresa |
| A-P06-G0-05 | Recebimentos de ontem sem conferir | Tudo que chegou ontem e não terminou o dia conferido | dia anterior | volumes | empresa |
| A-P06-G0-06 | Quarentenas e devoluções paradas | Quarentena há mais de 3 dias úteis sem retorno do fornecedor, somada a devolução pendente há mais de 10 dias | agora | casos | empresa (fornecedor como detalhe) |
| A-P06-G0-08 | Divergências abertas há mais de 2 dias úteis | Divergência entre pedido, nota e contagem | agora | divergências | empresa |
| A-P06-G0-10 | Amostras vencidas e sobras sem dono | Amostra com devolução vencida há mais de 7 dias, somada a material sem pedido há mais de 30 dias | dia | casos | empresa |
| A-P12-G2-01 | Diferenças de inventário concentradas | Falta em item de alto valor ou acima de 1% das unidades, com 3 ou mais divergências na mesma zona em 30 dias | dia (janela de 30 dias) | casos | empresa, setor |
| A-P12-G2-02 | Baixas de estoque sem saída física | Ajuste por perda sem ocorrência e sem foto, ou pedido e aprovado pela mesma pessoa, ou lançado fora do horário | dia | ajustes | empresa, setor |
| A-P12-G2-06 | Reprovados sem destino | Lote reprovado sem conserto, devolução ou sucata em 5 dias úteis; ou sucata sem foto e sem segundo nome | dia | lotes | empresa |
| A-P12-G2-07 | Sobras sumidas | Recebido a mais sem endereço em 2 dias úteis; ou sobra sem pedido há mais de 30 dias baixada sem saída | dia | casos | empresa |
| A-P12-G2-08 | Amostras sem aprovação ou sem retorno | Saída sem aprovação do dono, ou sem retorno nem baixa em 15 dias | dia | amostras | empresa |
| A-P12-G2-09 | Divergências repetidas com os mesmos | 3 divergências em 60 dias com o mesmo conferente, fornecedor ou motorista | dia (janela de 60 dias) | casos | empresa (fornecedor como detalhe; pessoa só com liberação jurídica) |
| A-P12-G2-13 | Passagens entre setores não confirmadas | Transferência pendente há mais de 4 horas úteis, ou material que saiu de um setor e não chegou a outro | agora | transferências | setor |

### Departamento Pessoal V3 — 11

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P10-G0-01 | Lista diária de presença | Faltas, atestados e atrasos (tolerância do DP, 10 min a confirmar); sai 30 minutos após o início do expediente do setor | dia | pessoas | setor |
| A-P10-G0-02 | Férias perto do prazo sem data | A menos de 30 dias do fim do prazo de concessão sem data marcada | dia | pessoas | empresa, setor |
| A-P10-G0-03 | Experiências vencendo sem decisão | Vencem em 5 dias sem decisão registrada | dia | pessoas | empresa, setor |
| A-P10-G0-04 | Exames ocupacionais vencidos | Colaboradores em atividade com exame vencido | dia | pessoas | empresa, setor |
| A-P10-G0-05 | Acidentes de trabalho | Afastamentos por acidente registrados (comunicação em 1 dia útil) | dia | casos | empresa, setor |
| A-P10-G0-06 | Descanso abaixo de 11 horas | Pessoas escaladas amanhã com menos de 11 horas de descanso | dia | pessoas | setor |
| A-P10-G0-13 | Faltas sem justificativa | Sem justificativa há mais de 2 dias | dia | pessoas | setor |
| A-P10-G0-14 | Atestados curtos repetidos | Pessoas no terceiro atestado de 1 dia em 90 dias (sem motivo de saúde) | dia | pessoas | setor |
| A-P10-G0-15 | Obrigações perto do prazo | Férias a menos de 60 dias do fim do prazo, somadas a exames, experiências e banco de horas vencendo em 30 dias | dia | casos | empresa, setor |
| A-P10-G0-19 | Termos de ciência pendentes | Colaboradores novos sem termo assinado 5 dias após a admissão | dia | pessoas | setor |
| A-P12-G4-02 | Setores com escala de amanhã abaixo do mínimo | Escalados de amanhã, sem férias, atestados e folgas, abaixo do mínimo (mínimo cadastrado na administração do Promo 360) | dia, às 16h | setores | setor |

### Champions — 9

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P02-G0-04 | Vendas abaixo do piso sem autorização | Pedidos prestes a fechar abaixo de 2 vezes o custo, sem autorização registrada | agora | pedidos | empresa, vendedor (setor) |
| A-P02-G0-05 | Grandes clientes sumindo | Clientes entre os 10 maiores que passaram de 1,5 vez o intervalo habitual de compra sem novo orçamento. Depende do cliente vindo do Singu | agora | clientes | empresa, cliente |
| A-P02-G0-12 | Recompra de evento sem orçamento | Clientes que compraram para um evento no ano passado, com o evento a menos de 60 dias e sem orçamento aberto. Precisa da data do evento e de 12 meses de dado | dia | clientes | empresa, cliente |
| A-P02-G0-14 | Perdas com motivo mal preenchido | Orçamentos perdidos com 'Outros' ou sem motivo, sobre o total de perdidos | mês | % (0 a 100) | empresa |
| A-P02-G0-17 | Cobertura da meta no 5º dia útil | Valor em aberto dividido pelo que falta para a meta (abaixo de 100 = não cobre) | mês (no 5º dia útil) | % (0 a 100 ou mais) | empresa |
| A-P02-G0-19 | Datas comemorativas fracas | Datas a menos de 60 dias com valor em orçamento abaixo do esperado; o valor esperado ainda precisa ser definido | dia | datas | empresa |
| A-P02-G0-20 | Peso do maior orçamento no que falta para a meta | Valor do maior orçamento aberto sobre o que falta para a meta | agora | % (0 a 100) | empresa |
| A-P03-G0-01 | Pedidos nascendo com prejuízo | Pedidos prestes a fechar com margem prevista negativa. Depende da margem prevista vinda do Gifts | agora | pedidos | empresa |
| A-P11-G1-17 | Cancelamentos depois da comissão firme | Pedidos cancelados, devolvidos ou com crédito depois dos 15 dias em que a comissão fica firme, somados aos vendedores com 2 ou mais no trimestre | dia (e acumulado do trimestre) | casos | empresa, vendedor |

### Fast — 8

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P03-G0-04 | Retrabalhos em pedido grande | Retrabalho lançado em pedido acima do valor que o dono definir (sugestão: 10% maiores do trimestre). Valor do pedido vem do Champions | dia | pedidos | empresa |
| A-P07-G0-02 | Máquinas paradas com ordens em risco | Paradas sem previsão há mais de 2 horas, com ordens em risco na fila | agora | máquinas | setor (máquina como detalhe) |
| A-P07-G0-03 | Perdas que obrigam a recomprar | Ordens com perda acima de 2% do lote ou que deixe a entrega incompleta | agora | ordens | empresa |
| A-P07-G0-05 | Técnicas acima da capacidade | Técnicas com carga acima de 100% em algum dos próximos 5 dias úteis | dia (próximos 5 dias úteis) | técnicas | setor (técnica como detalhe) |
| A-P07-G0-06 | Ordens paradas aguardando arte | Paradas há mais de 2 dias úteis esperando arte do cliente (vendedor vai como detalhe) | agora | ordens | empresa |
| A-P07-G0-07 | Ordens paradas aguardando material | Paradas há mais de 2 dias úteis | agora | ordens | empresa |
| A-P07-G0-11 | Manutenções preventivas vencidas | Atrasadas há mais de 7 dias | dia | máquinas | setor (máquina como detalhe) |
| A-P12-G2-12 | Perdas na gravação sem peça para mostrar | Lotes com perda acima de 2% e peças sem foto nem destino. Destino vem do Estoki | dia | lotes | setor |

### Loggi — 7

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P08-G0-01 | Previsões de entrega depois do prazo crítico | Pedidos com previsão depois da data do evento (ou, sem o campo, depois da data prometida de pedido a 2 dias do prazo) | agora | pedidos | empresa, cliente |
| A-P08-G0-02 | Volumes parados em pedido com prazo curto | Sem movimentação há mais de 24 horas úteis com data prometida ou evento em até 5 dias | agora | volumes | empresa (transportadora como detalhe) |
| A-P08-G0-03 | Tentativas frustradas em pedido com prazo curto | Tentativa de entrega sem sucesso com prazo em até 3 dias | agora | pedidos | empresa, cliente |
| A-P08-G0-04 | Extravios e avarias | Soma de extravios e avarias registrados (um número só) | dia | ocorrências | empresa (transportadora como detalhe) |
| A-P08-G0-05 | Volumes prontos não coletados que ameaçam o prazo | Não coletados até o horário-limite quando a data prometida depende dessa saída | dia | volumes | empresa (transportadora como detalhe) |
| A-P08-G0-11 | Sinistros e ocorrências sem resposta | Sinistro há mais de 30 dias sem pagamento, somado a ocorrência sem retorno há mais de 1 dia útil | agora | casos | empresa (transportadora como detalhe) |
| A-P08-G0-14 | Entregas por pouco | Pedidos entregues ontem com 0 ou 1 dia de folga antes do evento (hoje, da data prometida) | dia anterior | pedidos | empresa |

### Gifts — 6

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P02-G0-01 | Pedidos de orçamento sem resposta há mais de 1 dia útil | Pedidos de orçamento sem orçamento enviado há mais de 1 dia útil. Depende da hora do pedido vinda do Zapp, Hello ou Fuxico | agora | orçamentos | empresa, vendedor |
| A-P02-G0-02 | Orçamentos urgentes parados | Evento em menos de 10 dias e sem orçamento enviado há mais de 4 horas úteis (precisa da data do evento, do Champions) | agora | orçamentos | empresa, vendedor |
| A-P02-G0-03 | Orçamentos grandes sem contato | Entre os 10% de maior valor do trimestre, sem contato há 3 dias úteis | agora | orçamentos | empresa, vendedor, cliente |
| A-P02-G0-08 | Pedidos de orçamento parados há mais de 4 horas úteis | Sem orçamento enviado há mais de 4 horas úteis | agora | orçamentos | empresa, vendedor |
| A-P02-G0-09 | Orçamentos vencendo sem resposta | Vencem nos próximos 3 dias sem resposta do cliente | dia | orçamentos | empresa, vendedor, cliente |
| A-P09-G0-06 | Orçamentos enviados sem follow-up | Enviados e sem nenhum contato do vendedor em 2 dias úteis | dia | orçamentos | empresa, setor |

### Supply — 5

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P05-G0-01 | Compras paradas na aprovação | Aguardando aprovação há mais de 1 dia útil | agora | compras | empresa |
| A-P05-G0-02 | Pedidos fechados sem compra | Pedido fechado há mais de 2 dias úteis sem compra emitida; contar à parte os que estão a 2 dias do prazo do cliente (vão na hora). Pedido e prazo vêm do Champions | agora | pedidos | empresa |
| A-P05-G0-03 | Atrasos de fornecedor que ameaçam o cliente | Entregas de fornecedor atrasadas que comprometem a data prometida (até 2 dias sem risco não conta) | agora | compras | empresa (fornecedor como detalhe) |
| A-P06-G0-04 | Compras que não chegaram | Chegada prevista vencida há 1 dia útil em pedido com data prometida em até 7 dias úteis. Chegada real vem do Estoki | agora | compras | empresa |
| A-P09-G0-08 | Fornecedores sem responder | Sem responder cotação ou posição há mais de 24 horas úteis | agora | fornecedores | empresa (fornecedor como detalhe) |

### Zapp — 2

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P09-G0-01 | Clientes aguardando 1ª resposta | Há mais de 15 minutos em horário comercial; mandar também o marco de 30 minutos (confirmar 15 min ou 1 h útil) | agora | clientes | empresa, setor |
| A-P09-G0-11 | Conversas com contato sem cadastro | Conversas do dia com contato sem cadastro sobre o total (cadastro vem do Singu) | dia | % (0 a 100) | empresa, setor |

### Lalamove — 1

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P08-G0-06 | Corridas sem entregador ou canceladas | Corrida de entrega a cliente sem entregador após 20 minutos, ou cancelada | agora | corridas | empresa |

### Hello — 1

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P09-G0-02 | Ligações perdidas sem retorno | Ligação perdida de cliente sem retorno há mais de 2 horas úteis | agora | ligações | empresa, setor |

### Fuxico — 1

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P11-G1-03 | Anexos para e-mail pessoal ou de concorrente | Envios acima do limite diário a e-mail pessoal ou concorrente (limite diário ainda sem número) | dia | casos | empresa (pessoa só com liberação jurídica) |

### Fator X — 1

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P09-G0-04 | Promessas vencidas ligadas a prazo | Promessa com data vencida, ligada a prazo de entrega ou orçamento com evento, sem mensagem depois que a cumpra | agora | promessas | empresa, setor |

### Singu — 1

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P11-G1-05 | Consultas em massa fora da própria carteira | Casos de mais de 30 fichas de clientes de outro vendedor abertas em 1 hora | agora | casos | empresa (pessoa só com liberação jurídica) |

### Promo Design — 1

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P02-G0-15 | Orçamentos com arte sem fim | Orçamentos com mais de 3 revisões de layout ainda sem aprovação | agora | orçamentos | empresa, cliente |

### Promo 360 (calculado por ele mesmo) — 6

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|
| A-P01-G0-03 | Áreas em vermelho sem dono | Área em vermelho sem responsável ou sem ação há 2 horas úteis | agora | áreas | empresa, setor |
| A-P01-G0-05 | Itens envelhecendo na lista de atenção | Abertos há mais de 2 dias úteis sem delegar nem resolver | agora | itens | empresa |
| A-P13-G0-07 | Publicações com falha não recuperadas | Sistemas que não voltaram ao normal 30 min depois da publicação (leitura do repositório e da hospedagem) | agora | sistemas | sistema (detalhe) |
| A-P13-G0-12 | Mudanças esperando o dono há mais de 2 dias úteis | Leitura do repositório | agora | mudanças | sistema (detalhe) |
| A-P13-G0-13 | Sistemas com verificações quebradas há mais de 1 dia | Testes falhando ou sem rodar | dia | sistemas | sistema (detalhe) |
| A-P13-G0-15 | Bancos acima de 80% do limite do plano | Leitura do provedor de banco | dia | bancos | sistema (detalhe) |

## Sem dono definido — 15

As fichas não sustentam um único responsável. Falta decidir quem cruza os dados e manda o número.

| Regra | Número a enviar | O que conta | Período | Unidade | Recorte | Por que não há dono |
|---|---|---|---|---|---|---|
| A-P03-G0-13 | Custo subindo sem reajuste de preço | Produtos com compra mais de 5% acima da anterior sem reajuste de tabela | dia | produtos | empresa | Custo é do Supply, preço de tabela é do Gifts; falta quem cruza |
| A-P10-G0-07 | Setores parados com pedido em risco | Metade ou mais do setor sem atividade por mais de 20 min, com pedido em risco | agora | setores | setor | Junta Sentinela, Visão e o prazo do Champions |
| A-P10-G0-08 | Pedidos parados entre etapas | Sem início além do prazo da etapa, consumindo a folga até a data prometida | agora | pedidos | empresa, setor | As etapas estão em vários sistemas; chave comum de pedido sem dono |
| A-P10-G0-12 | Indícios do cruzamento | Indícios do dia anterior com duas fontes concordando, repetição e explicação inocente descartada | dia anterior | indícios | setor | Cruzamento de várias fontes, sem sistema apontado |
| A-P10-G0-17 | Tarefas atrasadas há mais de 2 dias | Mais as pessoas com mais de 10 tarefas abertas | dia | tarefas | setor | 'Quadro de tarefas de cada sistema' (todos, pelo kit comum) |
| A-P10-G0-18 | Câmera ou computador sem dado | Sem dado por mais de 20% da jornada | dia | equipamentos | setor | Visão tem as câmeras, Sentinela os computadores; falta quem soma |
| A-P11-G1-04 | Exportações em massa de clientes ou preços | Exportação, planilha ou relatório com mais de 100 registros | agora | casos | empresa (sistema como detalhe) | Champions, Singu e Gifts registram; falta decidir quem soma |
| A-P11-G1-15 | Vendas que não andam | Pedido formalizado sem compra em 5 dias úteis, ou sem nota e entrega em 15 dias, com comissão contada | dia | pedidos | empresa | Junta Champions, Supply, Finance e Loggi |
| A-P11-G1-18 | Cadastros mexidos antes de pagar | Troca de banco de fornecedor, ou contato de cliente igual ao de colaborador, seguida de pagamento ou pedido em 7 dias | dia | casos | empresa | Junta Singu, Finance e DP V3 |
| A-P11-G2-01 | Lançamentos no estoque por quem não está | Ajuste, baixa ou conferência de usuário sem ponto, de férias ou afastado | dia | lançamentos | setor | Junta Estoki e DP V3 |
| A-P12-G2-14 | Saídas sem nota | Romaneio em trânsito ou entrega sem nota fiscal | agora | casos | empresa | Junta Estoki, Loggi e Finance |
| A-P12-G2-15 | Corridas ou fretes pagos sem pedido | Sem pedido nem romaneio ligado | dia | casos | empresa | Junta Loggi, Lalamove e Finance |
| A-P12-G4-03 | Funções de uma pessoa só descobertas hoje | Único habilitado sem ponto 30 min após o início, com ordem dessa função para hoje | dia | casos | setor | Habilitação e ponto no DP V3, ordem no Fast |
| A-P12-G4-06 | Fila crescendo com efetivo no mínimo | Fila acima do prazo do setor (recebimento 4 h, triagem 8 h, manuseio 8 h, expedição 24 h) e efetivo no mínimo | agora | setores | setor | Fila no Estoki e no Fast, efetivo no Visão e no DP V3 |
| A-P13-G0-10 | Testes de restauração vencidos | Bancos há mais de 90 dias sem restaurar o backup em teste | dia | bancos | sistema (detalhe) | A ficha não diz quem roda e registra o teste |

## Sem número a pedir — 1

| Regra | Nome | Motivo |
|---|---|---|
| A-P10-G0-33 | Demais cruzamentos por pessoa e por setor | É o agrupamento dos outros cruzamentos; a ficha diz que não gera mensagem. |

## Esperando número depois das decisões de 24/12 — 8

Fora das 210 acima: o dono já decidiu (Q95 a Q112), mas a regra só liga quando o número vier como descrito. "Sistema" é quem tem o dado principal.

| Regra | Sistema | Número a enviar | O que conta | Período | Unidade | Recorte |
|---|---|---|---|---|---|---|
| A-P01-G0-02 e A-P04-G0-01 | Dono (o número da semana mais apertada já existe: Finance) | Caixa mínimo | Uma folha mais os impostos do mês; o dono informa o valor. Vale contra a pior das próximas 13 semanas | valor fixo | R$ | empresa |
| A-P03-G0-11 | Finance | Perda de margem em pontos | Margem prevista menos margem fechada dos pedidos entregues no mês | mês | pontos percentuais | empresa |
| A-P10-G0-22 | Sentinela (hora extra do DP V3) | Atividade fora do expediente sem hora extra | Mais de 30 min fora da escala em 3 dias da semana, descontados os dias com hora extra lançada | semana | casos | setor |
| A-P12-G7-09 | Visão (ponto e situação do DP V3) | Ausentes com sinal de presença | Férias, afastado ou desligado com batida de ponto, computador ativo, usuário, ramal ou crachá | agora | pessoas | setor |
| A-P13-G0-01 | Promo 360 (monitor de sistemas) | Sistemas em uso fora do ar | Só sistemas em uso: 5 min seguidos sem responder em horário comercial | agora | sistemas | empresa |
| A-P13-G0-04 | Promo 360 (leitura dos bancos) | Bancos em uso real sem backup | Mais de 26 h desde o último backup concluído | agora | bancos | empresa |
| A-P13-G0-05 | Promo 360 (leitura dos acessos) | Login suspeito de administrador | Só contas de administrador | agora | casos | empresa |
