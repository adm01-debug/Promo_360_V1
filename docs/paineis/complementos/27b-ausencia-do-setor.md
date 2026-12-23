# Complemento 27b — Alertas de ausência do setor e posto descoberto

> Complemento aos painéis **12-Visão**, **10-Pessoas** e **11-Sentinela**. Pedido do dono (Q27): "temos que ter alertas de ausência do setor".
> Escrito em 23/12/2026. Só leitura dos sistemas donos: o Promo 360 não cria regra de ponto, de escala nem de câmera; só lê e avisa.
> Onde este texto divergir dos três painéis, vale este para o assunto "ausência". O que diverge está marcado com **[MUDA]**.
>
> **Três avisos antes de ler:**
> 1. **Todo limite abaixo é proposta inicial, ajustável** na área de administração (Q29/Q30). Nenhum vem de lei ou de norma, salvo quando a fonte está citada.
> 2. **Estado dos sistemas donos** (dossiês de 06/12 e análise de 23/12): o Visão tem 6 câmeras, não tem posto individual, não tem a regra dos 5 minutos, não lê a escala do DP e não envia nada a outro sistema. O Sentinela está sem coleta desde agosto. O DP está com dados de demonstração e sem porta de saída. **Nenhum alerta deste catálogo funciona hoje**; a coluna "Dono do dado" diz o que falta.
> 3. **Nada por pessoa liga antes do termo de ciência assinado** (RN-36) e do parecer do advogado sobre os pontos da seção 7.

---

## 1. A pergunta e os cinco números de entrada

**A pergunta que o bloco responde:** há algum posto que não pode ficar vazio e está vazio agora — e os setores estão com gente suficiente para o que há para fazer hoje?

A ordem é de propósito: **primeiro o posto e o setor, depois a pessoa.** Posto descoberto é risco na hora (carga, máquina, cliente esperando). Ausência de uma pessoa é assunto de conversa, lido no dia seguinte.

**Cinco números na entrada:**

1. **Postos críticos descobertos agora** — quantos, quais e há quantos minutos. Mostra zero em verde; nunca some.
2. **Setores abaixo do efetivo mínimo agora** — "X de Y setores", com presentes × mínimo de cada um.
3. **Presentes × escalados hoje** — por setor, já descontados férias, atestados, folgas e rota externa.
4. **Minutos de posto crítico descoberto hoje** — soma do dia, contra a média das últimas 4 semanas.
5. **Alertas de ausência de hoje: disparados, suprimidos e sem dado** — diz se dá para confiar nos quatro números acima. Se "sem dado" estiver alto, os outros não valem.

Por que não entra "pessoas com mais tempo fora": é lista de pessoas, vira placar e é o item de maior risco jurídico (seção 7). Fica um clique abaixo, no nível colaborador.

---

## 2. Catálogo de alertas

### 2.1 Regras que valem para todos os alertas

| Regra | Proposta inicial | De onde vem |
|---|---|---|
| **Carência** (tempo vazio antes de contar) | 5 minutos para qualquer medida por pessoa; por tipo de posto nos alertas de setor (tabela abaixo) | Q43 (dono). Em gestão de alarmes isso se chama atraso de disparo; em centrais de atendimento a tolerância mais comum é de 5 minutos para cada lado [R1][R5] |
| **Confirmação de retorno** | A ausência só fecha depois de 1 minuto seguido de presença | Evita o alerta "pisca-pisca": pessoa some atrás de uma prateleira e volta [R1][R11] |
| **Agregação** | Antes de alertar a pessoa, alertar o setor. Vários postos vazios no mesmo setor viram **um** alerta de setor | Decisão de desenho; regra de alarme redundante [R1] |
| **Sem repetição** | O mesmo posto não gera novo alerta por 30 minutos; enquanto durar, o alerta só atualiza o tempo | Proposta |
| **Sem dado não é ausência** | Câmera fora do ar, imagem ruim ou zona sem cobertura suspendem o alerta e contam como "sem dado" | Painel Visão, armadilha 1; [R9][R10] |
| **Supressão por contexto** | Férias, atestado, folga, feriado, banco de horas, reunião agendada, treinamento, rota externa, hora extra autorizada, intervalo de almoço e pausas previstas | DP (escala e afastamentos), agenda, Loggi/Lalamove |
| **Bordas do dia** | Nada dispara nos 15 primeiros e nos 15 últimos minutos do expediente, nem na troca de intervalo | Proposta: é quando a contagem mais erra |
| **Teto de crítico** | Se os críticos de ausência passarem de 3 por dia em 3 dias seguidos, o limite do alerta que mais disparou entra em revisão | Proposta. Referência: alerta que não pede ação urgente não deve tocar o telefone [R3]; fontes de alarme repetitivas são sinal de ajuste errado [R1] |
| **Crítico exige duas confirmações** | Onde houver duas câmeras na zona, as duas precisam ver vazio; onde houver só uma, exige um segundo sinal (porta aberta, veículo na doca, ordem em andamento, fila) | Proposta. Sobreposição de câmeras reduz erro por obstrução, sem número independente publicado [R22] |
| **Para quem vai** | Crítico de posto vai ao coordenador do setor e ao diretor ao mesmo tempo. Tudo que é por pessoa vai só ao master | Lição do legado: alerta sem dono ninguém atende (MELHORIAS 7.5). Ajustável em "quem recebe cada aviso" (Q29) |

**Carência por tipo de posto** (proposta, ajustável):

| Tipo de posto | Posto vazio conta a partir de | Vira alerta de setor a partir de |
|---|---|---|
| Posto crítico de segurança (doca aberta, máquina em uso, área restrita) | 2 a 3 min | o mesmo |
| Operação com carga ou cliente esperando (recebimento, expedição) | 5 min | 10 a 15 min |
| Bancada ou máquina sem risco (manuseio, triagem, estúdio) | 5 min | 20 min |
| Escritório (comercial, compras, financeiro, arte) | 5 min | 15 a 30 min |
| Circulante e externo | não se mede por posto | só por setor ou por tarefa |

**Legenda da coluna "Dono do dado":** **JÁ** = o dossiê diz que o sistema registra hoje · **PARTE** = existe a peça, falta ligar, falta dado ou falta a regra · **NÃO** = não registra.
**Severidade:** **Crítico** = WhatsApp na hora · **Resumo** = resumo das 8h · **Painel** = só aparece na tela.

### 2.2 Grupo A — Posto ou setor descoberto (por zona, sem identificar ninguém)

| # | Alerta | O que dispara | O que suprime | Sev. | Dono do dado | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| A1 | **Doca ou portão aberto sem ninguém** | Porta de doca ou portão aberto **e** zona da doca com zero pessoas por mais de 3 min, no expediente. Fora do expediente: 1 min | Doca cadastrada como "fechada para obra"; grade ou tela de segurança fechada | Crítico | Visão: **NÃO** (não detecta porta aberta; só entrada e saída de zona). Estoki/Loggi: agenda **PARTE** | Pessoa atrás de palete ou dentro do caminhão conta como "vazio". Exigir segundo sinal (porta aberta) e incluir a boca do caminhão na zona | Liga para o coordenador da expedição; pede fechar a porta ou pôr alguém |
| A2 | **Veículo na doca sem conferente** (recebimento) | Veículo parado na doca de recebimento **e** zona de recebimento com zero pessoas por mais de 5 min | Recebimento já fechado no Estoki; veículo da própria empresa cadastrado | Crítico acima de 10 min; Resumo entre 5 e 10 | Visão: placas **JÁ** (histórico); cruzamento com zona **NÃO**. Estoki: recebimento **PARTE** | Veículo estacionado sem carga. Cruzar com recebimento previsto para o dia | Cobra o recebimento; a carga parada na doca é o ponto de furto e de discussão com a transportadora |
| A3 | **Coleta na doca e expedição vazia** | Coleta agendada para a próxima 1 h **ou** veículo de transportadora na doca **e** zona da expedição com zero pessoas por mais de 5 min | Coleta já fechada (todas as caixas bipadas) | Crítico | Visão: **PARTE**. Loggi: aviso de status **JÁ** (leitura pronta), agenda **PARTE** | Coleta adiantada ou atrasada. Usar a janela da coleta, não o horário exato | Liga para a expedição: coleta perdida é pedido atrasado |
| A4 | **Máquina de gravação em uso sem operador** | Ordem de serviço em "Em gravação" em máquina com risco de fogo (laser, forno, prensa, sublimação) **e** zona da máquina vazia por mais de 2 min | Máquina cadastrada como de ciclo automático assistido a distância; ordem pausada | Crítico | Visão: **NÃO** (sem zona por máquina; 6 câmeras). Fast: ordem com início **JÁ** no quadro; cadastro dos ~50 postos reais **NÃO** | Ordem esquecida aberta com máquina desligada. Com o tempo, trocar "ordem aberta" por sinal real da máquina | Chama o coordenador da gravação. É alerta de segurança, não de produtividade: fica na conta do setor, sem nome |
| A5 | **Setor-chave não abriu** | Zona de recebimento ou de expedição sem nenhuma presença 20 min depois do início do expediente | Feriado; escala do DP sem ninguém previsto (vira B2) | Crítico | Visão: entrada em zona **JÁ**; regra **NÃO**. DP: escala e feriado **PARTE** | Câmera fora do ar parece "não abriu". Checar saúde da câmera antes | Descobre quem cobre; avisa quem tem carga chegando |
| A6 | **Setor de operação vazio no expediente** (recebimento, triagem, gravação, manuseio, expedição) | Zona do setor com zero pessoas por mais de 15 min (triagem e manuseio: 20 min), fora do intervalo | Intervalo coletivo previsto; treinamento ou reunião geral agendada; setor sem escala no dia | Resumo. Crítico se houver carga, coleta ou ordem com prazo hoje (vira A2, A3 ou E6) | Visão: **PARTE** (entrada e saída por zona; sem contagem contínua nem carência). DP: **PARTE** | Erro de contagem acumula no dia: "entradas menos saídas" desvia. Zerar a conta em horário fixo e validar com contagem manual | Vê se é almoço mal escalonado (A9) ou falta de gente (B1) |
| A7 | **Setor de escritório vazio no expediente** (comercial, compras, financeiro, arte, logística) | Zona do setor com zero pessoas por mais de 15 min (comercial) ou 30 min (demais), fora do intervalo | Reunião agendada do setor; trabalho remoto registrado; visita externa | Resumo. Crítico só pelo cruzamento E7 | Visão: **PARTE**. Agenda de reuniões: **NÃO** (sem dono) | Sala de reunião fora da zona do setor. Cadastrar a sala como "zona de trabalho prevista" (Q43) | Reorganiza a cobertura de almoço e reunião |
| A8 | **Dois setores-chave descobertos ao mesmo tempo** | Dois ou mais alertas A1 a A6 abertos juntos por mais de 10 min | — | Crítico (um só aviso, com os setores) | Visão: **PARTE** | Queda de energia ou de rede derruba as câmeras e parece prédio vazio. Checar "várias câmeras fora" antes (painel Visão) | Liga para a coordenação de São Paulo: é evento do prédio, não de um setor |
| A9 | **Setor zerado no almoço** | Setor com efetivo de 2 ou mais pessoas que fica com zero entre 11h e 14h por mais de 30 min, em 3 ou mais dias da semana | Setor com almoço coletivo definido pelo dono | Resumo semanal | Visão: **PARTE**. DP: intervalo **PARTE** | — | Pede ao coordenador escalonar o almoço |
| A10 | **Setor esvazia antes do fim do expediente** | Zona com zero pessoas nos últimos 30 min do expediente em 3 ou mais dias de 10, com ponto de saída batido no horário | Banco de horas; escala reduzida | Resumo semanal | Visão: **PARTE**. DP: ponto **PARTE** (relógio ainda sem enviar batidas) | Setor que termina o dia em outra zona (expedição ajudando no manuseio). Cadastrar a zona prevista | Conversa com o coordenador. É padrão de setor, sem nome de pessoa |

### 2.3 Grupo B — Efetivo (escala prevista × presentes)

| # | Alerta | O que dispara | O que suprime | Sev. | Dono do dado | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| B1 | **Efetivo abaixo do mínimo agora** | Pessoas na zona do setor (mediana de 10 min) abaixo do efetivo mínimo da faixa de horário por mais de 15 min | Intervalo previsto; gente do setor em outra zona prevista para a função | Resumo. Crítico se o efetivo for zero em setor-chave (vira A6) | Visão: contagem por zona **PARTE**. Mínimo por setor e faixa: **NÃO existe** (cadastra-se na administração do painel) | Contagem erra com gente junta ou atrás de carga. Usar mediana, não o instante | Remaneja gente entre manuseio, triagem e expedição |
| B2 | **Escala de amanhã abaixo do mínimo** | Às 16h: escalados para o dia seguinte, descontados férias, atestados e folgas já lançados, abaixo do mínimo do setor | — | Resumo (entra também no das 8h do dia) | DP: escala, férias e afastamentos **PARTE**; sem porta de saída | Atestado lançado com atraso. Mostrar a hora do último lançamento | Decide na véspera: diarista, remanejamento ou avisar o comercial do prazo |
| B3 | **Função de uma pessoa só, descoberta hoje** | A única pessoa habilitada numa técnica ou tarefa (laser, DTF, emissão de nota, compra em fornecedor específico) não bateu ponto até 30 min após o início **e** há ordem ou tarefa dessa função com prazo hoje | Substituto cadastrado presente | Crítico se houver prazo hoje; Resumo se não | DP: ponto **PARTE**; quem sabe fazer o quê: **NÃO** (não há matriz de habilidades em nenhum sistema). Fast: ordens **JÁ** | — | Aciona o substituto; se não houver, avisa o vendedor do pedido |
| B4 | **Aderência do setor à escala** | Na semana: horas-pessoa presentes na zona ÷ horas-pessoa escaladas (já sem intervalos e ausências justificadas) abaixo de 85% | Setor com função circulante ou externa (não se mede por zona) | Painel; Resumo semanal se abaixo do limite por 2 semanas | Visão: **PARTE**. DP: **PARTE** | Mede a câmera antes do setor. Só vale com "sem dado" abaixo de 10% da jornada | Conversa com o coordenador sobre escala e cobertura. Nunca por pessoa |
| B5 | **Pausas sobrepostas** | Mais da metade do setor fora da zona ao mesmo tempo, deixando abaixo do mínimo, por mais de 15 min, fora do almoço | Reunião do setor; treinamento | Painel; Resumo se repetir em 3 dias de 10 | Visão: **PARTE** | Reunião em pé em outra zona. Cadastrar | Pede revezamento. Sem cronometrar a pausa de ninguém |
| B6 | **Fila crescendo com efetivo no mínimo** | Volumes aguardando no setor acima do limite do setor (prazos já decididos: recebimento 4 h, triagem 8 h, manuseio 8 h, expedição 24 h) **e** efetivo no mínimo ou abaixo | — | Resumo. Crítico se houver pedido com entrega em até 2 dias | Estoki: tempo parado por setor **NÃO**. Fast: fila **PARTE**. Visão: **PARTE** | — | Decide reforço ou hora extra. É o alerta que liga ausência a prazo do cliente |

### 2.4 Grupo C — Individual (posto atribuído; só depois do termo e do parecer)

Regras fixas deste grupo: **nunca crítico; nunca gera advertência, desconto ou perda de prêmio sozinho; nunca diz para onde a pessoa foi; nunca conta saída curta.** Cada alerta abre a linha do dia e pede a explicação da pessoa.

| # | Alerta | O que dispara | O que suprime | Sev. | Dono do dado | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| C1 | **Ausência longa** | Posto atribuído vazio por mais de 30 min seguidos, na jornada | Intervalo; reunião; rota externa; outra zona de trabalho prevista; afastamento; posto compartilhado sem dono no dia | Resumo | Visão: posto individual **NÃO**. DP: jornada **PARTE** | Colega sentado no posto conta como "presente"; pessoa em outra mesa conta como "ausente". Só para posto fixo e com "sem dado" baixo | Abre a linha do dia; pergunta ao coordenador antes de concluir |
| C2 | **Tempo fora somado no dia** | Soma dos períodos de posto vazio acima de 5 min, já descontados intervalo e pausas, maior que 60 min | Os mesmos | Resumo | Visão: **NÃO** (sem a regra dos 5 min) | Função com muita circulação (compras indo à arte). Definir por função as zonas previstas | O mesmo |
| C3 | **Ausência repetida** | C1 ou C2 em 3 ou mais dias dentro de 10 dias úteis | Os mesmos | Resumo, marcado "padrão" | Visão: **NÃO** | Padrão pode ser de saúde, amamentação ou tarefa fixa. Perguntar antes | Conversa reservada, com o DP. Registra a explicação |
| C4 | **Sempre no mesmo horário** | Ausência acima de 15 min começando na mesma faixa de 30 min em 4 ou mais dias de 10 | Tarefa recorrente cadastrada (ex.: buscar malote, reunião diária) | Painel; Resumo mensal | Visão: **NÃO** | Rotina legítima não cadastrada é a causa mais provável | Cadastra a rotina ou conversa |
| C5 | **Saídas em dupla** | Dois postos do mesmo setor vazios com início a até 2 min um do outro, por mais de 15 min, 3 ou mais vezes em 10 dias | Tarefa conjunta cadastrada; almoço | Painel (só master); sem nomes no WhatsApp | Visão: **NÃO** | Coincidência em setor pequeno é comum. Exigir repetição | Olha se o setor fica descoberto (A6). Se não fica, é assunto do coordenador |
| C6 | **Saída antes do fim** | Posto vazio nos últimos 20 min da jornada **e** ponto de saída batido no horário, em 3 ou mais dias de 10 | Função que encerra o dia em outra zona | Resumo | Visão: **NÃO**. DP: ponto **PARTE** | — | Conversa. Atenção: o mesmo registro prova que a pessoa ficou até a batida (seção 7) |
| C7 | **Demora para chegar ao posto depois da batida** | Posto vazio por mais de 20 min depois da batida de entrada ou da volta do almoço, em 3 ou mais dias de 10 | Vestiário e troca de uniforme (operação): carência maior, a definir por setor; outra zona prevista | Resumo | Visão: **NÃO**. DP: ponto **PARTE** | Relógio de ponto longe do posto. Medir o trajeto normal do setor e usar como carência | Conversa. Ver E1 |

**O que não existe de propósito:** alerta por número de saídas curtas, alerta de "tempo de banheiro", lista do maior para o menor tempo fora, e qualquer alerta individual para função circulante ou externa.

### 2.5 Grupo D — Presença indevida

| # | Alerta | O que dispara | O que suprime | Sev. | Dono do dado | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| D1 | **Pessoa em zona restrita** | Qualquer pessoa em almoxarifado trancado, sala do servidor, estoque de amostras ou de não conformidade, sem ordem ou tarefa que justifique, por mais de 2 min | Responsável da área em serviço; manutenção ou limpeza agendada | Crítico | Visão: zona e entrada **JÁ** ("fora de área" lê os eventos de zona). Saber **quem** é: só com identificação — **parecer do advogado** | Sem identificar, todo acesso dispara. Abrir a zona restrita só com crachá e usar a leitura do crachá como "quem" | Liga para o coordenador; confere depois a contagem cega do dia |
| D2 | **Presença fora do expediente** | Pessoa detectada em zona interna antes das 7h30, depois das 18h30, em fim de semana ou feriado | Hora extra autorizada; diarista escalado; limpeza; vigilância | Crítico | Visão: alertas noturnos **JÁ** (tela existente). DP: hora extra e feriado **PARTE** | Animal, reflexo, sombra. Exigir classificação "pessoa" e duas detecções | Aciona a segurança. No dia seguinte: se era colaborador, é hora a pagar (seção 7) |
| D3 | **Mais gente na zona que o previsto** | Contagem na zona de estoque, expedição ou almoxarifado acima dos escalados mais visitantes registrados, por mais de 10 min | Diaristas lançados no DP; visita agendada | Resumo. Crítico fora do expediente | Visão: contagem **PARTE**. DP: escala e diaristas **PARTE** | Motorista ou ajudante de transportadora. Delimitar a área do visitante | Pergunta quem era. Diarista não lançado é passivo trabalhista |
| D4 | **Pessoa de outro setor em zona de operação** | Pessoa com uniforme de cor diferente da cor do setor, na zona, por mais de 15 min | Remanejamento registrado; função que circula (transporte interno, manutenção, coordenação) | Painel; Resumo se repetir em 3 dias de 10 | Visão: cor de uniforme **NÃO**. O uniforme por setor é desenho do dono; uso real a confirmar | Uniforme sujo, jaqueta, iluminação. Só como indício, nunca com nome | Vê se é ajuda combinada (bom) ou desvio |
| D5 | **Permanência prolongada em zona de passagem** | Pessoa parada mais de 10 min em doca, corredor do estoque ou porta do almoxarifado, sem operação em curso | Operação de carga em andamento; inventário | Resumo. Crítico fora do expediente | Visão: tipo de evento "permanência" existe no cadastro; regra **PARTE** | Quem espera elevador de carga ou conferência. Ajustar o tempo por local | Pede ao coordenador para verificar |
| D6 | **Pessoa sozinha em área de risco** | Uma única pessoa em zona de máquina, forno ou estoque alto por mais de 30 min; fora do expediente, a qualquer tempo | Máquina cadastrada como de operação individual segura | Resumo. Crítico fora do expediente | Visão: contagem **PARTE** | — | É segurança do trabalho: manda alguém acompanhar |

### 2.6 Grupo E — Cruzado (ponto, computador, tarefa, escala)

| # | Alerta | O que dispara | O que suprime | Sev. | Dono do dado | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| E1 | **Bateu o ponto e não chegou ao posto** | Batida de entrada feita **e** posto vazio, sem presença em outra zona de trabalho e sem computador ativo, por mais de 30 min | Rota externa; treinamento; reunião | Resumo | DP: batida **PARTE** (relógio sem enviar). Visão: posto **NÃO**. Sentinela: atividade **PARTE** | Pessoa passou mal e foi embora avisando o coordenador. O painel não sabe do aviso | **Pergunta antes de concluir.** Há decisão recente do TST revertendo justa causa num caso assim, por falha de comunicação [L9] |
| E2 | **Posto vazio e computador ativo** | Posto vazio por mais de 15 min **e** teclado ou mouse em uso no computador daquele posto | Acesso remoto autorizado; colega cobrindo com registro | Resumo. Crítico se junto houver saída de arquivos (regra do painel Sentinela) | Visão: **NÃO**. Sentinela: tempo ativo **PARTE** (coleta vazia desde agosto) | Câmera cega ou pessoa fora do enquadramento. É também o melhor teste de erro da câmera | Vê se é outra pessoa usando a máquina (segurança) ou falha de medição |
| E3 | **No posto e computador parado** | Posto ocupado **e** computador sem uso por mais de 30 min, em função de computador | Reunião na própria mesa; ligação em curso (Hello) | Painel | Sentinela: ocioso **PARTE**. Hello: ligações | Leitura de papel, ligação, atendimento presencial | Nada sozinho. Só contexto ao lado das entregas |
| E4 | **No posto sem ponto, ou depois da batida de saída** | Posto ocupado por mais de 30 min sem batida de entrada, ou por mais de 15 min depois da batida de saída | Cargo sem controle de ponto; hora extra autorizada | Resumo (para o DP) | DP: ponto **PARTE**. Visão: **NÃO** | Colega no posto. Confirmar com o computador | Manda regularizar: é hora trabalhada sem registro, e o registro do painel prova isso |
| E5 | **Intervalo não tirado** | Pessoa presente no posto ou no setor durante todo o intervalo, com menos de 60 min fora, em 3 ou mais dias de 10 | Jornada de até 6 h | Resumo (para o DP) | DP: jornada **PARTE**. Visão: **NÃO** | Almoço na própria mesa conta como "trabalhando". Tratar como indício | Corrige a escala: intervalo não dado é pago com acréscimo (CLT, art. 71, §4º) [L1] |
| E6 | **Ordem em andamento e bancada vazia** | Ordem de serviço com início dado e sem pausa **e** bancada ou máquina vazia por mais de 15 min (máquina de risco: vira A4) | Ordem pausada com motivo; espera de material registrada | Resumo | Fast: início e fim da ordem **JÁ** no quadro; pausa com motivo **PARTE**. Visão: **NÃO** | Esqueceu de pausar. O remédio é o próprio Fast pedir a pausa | Olha o motivo: espera de material é problema de fluxo, não de pessoa |
| E7 | **Cliente esperando e comercial vazio** | Conversa de cliente sem resposta há mais de 15 min **e** zona do comercial com zero pessoas | Fora do horário comercial; resposta automática de ausência ativa | Crítico | Zapp: tempo de resposta por conversa **NÃO** (a construir). Visão: **PARTE** | Vendedor respondendo pelo celular fora da zona. Cruzar com "online" | Liga para o coordenador comercial. É o alerta de ausência que vale dinheiro |
| E8 | **Escalado sem nenhum sinal** | Às 8h30 e às 9h: pessoa escalada sem batida, sem posto ocupado e sem computador ativo | Férias; atestado; folga; rota externa | Entra na lista diária já decidida (30 min após o início) | DP: **PARTE**. Visão: **NÃO**. Sentinela: **PARTE** | Atestado ainda não lançado | Confirma com o coordenador quem cobre |
| E9 | **Pessoa de férias, afastada ou desligada com sinal de presença** | Batida de ponto, computador ativo ou crachá usado por quem consta como ausente no DP | Retorno antecipado lançado no DP | Crítico | DP: afastamentos (12 tipos) e férias **PARTE**. Sentinela: **PARTE** | Lançamento atrasado no DP | Segurança e trabalhista ao mesmo tempo: trabalho durante atestado ou férias gera passivo |
| E10 | **Alerta de ausência suspenso por falta de dado** | Zona-chave sem dado (câmera fora, imagem ruim, contagem travada) por mais de 15 min; ou mais de 20% da jornada de um setor sem dado no dia | Manutenção agendada | Crítico para zona-chave; Resumo para as demais | Visão: saúde da câmera **JÁ** (painel da frota); cobertura por zona **PARTE** | — | Manda consertar. Enquanto isso, os alertas A e B daquela zona não valem |

**Total: 39 alertas** (10 de posto ou setor, 6 de efetivo, 7 individuais, 6 de presença indevida, 10 cruzados). Nascem críticos 12 (A1, A2, A3, A4, A5, A8, B3, D1, D2, E7, E9, E10); outros 6 sobem a crítico só por condição (carga ou prazo no dia, fora do expediente, saída de arquivos). Todos os críticos são de posto, segurança, prazo ou cliente esperando. Nenhum alerta do grupo individual é crítico.

---

## 3. Postos e setores da empresa

Departamentos pela taxonomia de 2026 do manual (capítulo 04). "Quadro" = ativos no cadastro em 06/12/2026, sem nomes; serve só para mostrar o tamanho do problema. Efetivo mínimo é decisão do dono.

**Tipos de posto:** **Fixo-PC** = mesa com computador · **Fixo-bancada** = bancada, estúdio ou máquina · **Circulante** = trabalha andando pelo prédio · **Externo** = fora do prédio.

| Setor (polo) | Quadro | Tipo de posto | Como se mede presença | Efetivo mínimo | "Por pessoa" é viável? |
|---|---|---|---|---|---|
| Comercial – Closer (RV) | 10 | Fixo-PC; visita externa eventual | Zona do setor + computador ativo + conversa e ligação em curso | [SUA META] por faixa de horário | Sim, por posto atribuído, depois do termo. Computador confirma |
| Comercial – SDR e Inteligência (RV) | 0 | Fixo-PC | Igual ao Closer | [SUA META] | Sem gente hoje |
| Artes – Criação (RV) | 2 | Fixo-PC | Zona + computador | [SUA META] | Sim. Setor de 2: percentual engana, mostrar nome e número |
| Artes – Fechamento de O.S. (RV) | 1 | Fixo-PC | Zona + computador | [SUA META] | Sim. É função de uma pessoa só (B3) |
| Compras (RV) | 3 | Fixo-PC; circula até Artes e Financeiro | Zona + computador; Artes e Financeiro como zonas previstas | [SUA META] | Sim, com as zonas previstas cadastradas |
| Logística – entrada e entrega (RV) | 3 | Fixo-PC + Externo (coletas, rotas) | Computador; rota externa pelo Loggi e Lalamove | [SUA META] | Em parte: só o tempo de escritório. Rota externa não é ausência |
| Financeiro – Faturamento e Contas a Receber (RV) | 4 | Fixo-PC | Zona + computador | [SUA META]; atenção ao horário de emissão de nota | Sim |
| Financeiro – Contas a Pagar (RV) | 2 | Fixo-PC | Zona + computador | [SUA META] | Sim |
| Financeiro – Controladoria (RV) | 1 | Fixo-PC + Circulante (auditoria, patrimônio) | Computador | [SUA META] | Não por câmera: circula por função |
| Departamento Pessoal e RH (RV) | 2 | Fixo-PC | Zona + computador | [SUA META] | Sim |
| Tecnologia e Sistemas (RV) | 7 | Fixo-PC; parte remota | Computador | [SUA META] | Só por computador; câmera não se aplica a remoto |
| Expedição – Recebimento (SP) | 3 | Circulante + doca | **Zona da doca e do recebimento, por contagem**; bip no coletor com crachá | [SUA META]; **nunca zero com doca aberta** | Não por posto. Só por setor e por leitura de crachá no coletor |
| Estoque e Triagem (SP) | 2 | Fixo-bancada (6 bancadas) + Circulante | Zona + bip por crachá | [SUA META] | Em parte: bancada sim, estoque não |
| Gravação (SP) | 2 na coordenação + 6 nas técnicas | Fixo-bancada (estúdio ou máquina) | **Zona por máquina + ordem com início e fim no Fast** | [SUA META] por técnica; **nunca zero com máquina de risco em uso** | Sim, por máquina, via ordem de serviço. O Fast já diz quem iniciou |
| Manuseio e Embalagem (SP) | 11 | Fixo-bancada (16 bancadas, seladoras, embaladoras) | Zona + bancadas ocupadas + início e fim da tarefa | [SUA META] | Em parte: bancada não tem dono fixo; a tarefa do dia diz quem está onde |
| Expedição – Saída (SP) | 3 | Fixo-bancada (3 estúdios) + doca + Circulante | Zona + bip de doca | [SUA META]; **nunca zero com coleta agendada** | Em parte: estúdio sim, doca por setor |
| Manutenção (SP) | 0 | Circulante | Não se mede por zona | [SUA META] | Não |
| Limpeza e Conservação (RV/SP) | 0 no cadastro | Circulante | Não se mede | — | Não |

**Leituras da tabela:**

- **Setor pequeno muda a conta.** Vários setores têm 1 a 3 pessoas. Um almoço esvazia o setor. Por isso o alerta de setor vazio (A6, A7) precisa de carência longa e do cadastro de quem cobre quem.
- **Onde o posto tem dono fixo** (escritório), "posto vazio = dono ausente" funciona (Q49). **Onde a bancada roda** (manuseio, triagem, expedição), o dono do posto no dia vem da tarefa ou da ordem de serviço, não de um cadastro fixo.
- **Associar pessoa a posto sem biometria já está no desenho do dono:** crachá em cada sessão do coletor, bip do volume na máquina certa, início e fim de tarefa no Fast, login no computador, uniforme por cor de setor. São cinco formas que dispensam o rosto.
- **Polos:** escritório em Rio Verde, operação em São Paulo. O manual registra **6 câmeras no total** e não diz quantas por posto nem em qual polo. Com isso, hoje só é viável medir por **zona grande**; posto por posto pede mais câmeras ou os sinais sem câmera acima.
- O plano de mudança previa dois turnos e um quadro mínimo (1 coordenador, 1 por técnica, 2 no DTF, 2 no manuseio, 1 na triagem). O manual marca como **NÃO VERIFICADO**. O painel usa o horário único de 08h às 18h decidido pelo dono.

---

## 4. Indicadores do bloco

### 4.1 Cobertura de posto — os postos que não podem ficar vazios ficaram cobertos?

- **Postos críticos descobertos agora:** postos marcados como críticos que estão vazios além da carência, com minutos de cada um. Fonte: Visão.
- **Minutos de posto crítico descoberto:** soma, no dia e na semana, do tempo em que cada posto crítico ficou vazio no expediente, por posto. Fonte: Visão.
- **Cobertura de posto crítico:** tempo coberto ÷ tempo em que o posto devia estar coberto, por posto e por setor; só conta o tempo com dado. Fonte: Visão + DP (expediente e feriados).
- **Maior período descoberto do dia:** o intervalo mais longo, com hora de início e de fim. Fonte: Visão.
- **Descoberto com risco real:** quantos dos períodos descobertos coincidiram com doca aberta, veículo na doca, máquina em uso ou cliente esperando. É o número que importa; os outros são contexto. Fonte: Visão + Fast + Loggi + Zapp.
- **Horário em que mais descobre:** minutos descobertos por faixa de hora e dia da semana. Fonte: Visão.

### 4.2 Efetivo × escala — há gente suficiente em cada setor, em cada horário?

- **Presentes × escalados × mínimo:** por setor, agora e por faixa de horário. Fonte: Visão (contagem na zona) + DP (escala, férias, afastamentos).
- **Horas abaixo do mínimo:** horas do dia e da semana em que o setor ficou abaixo do efetivo mínimo. Fonte: Visão + administração do painel (mínimos).
- **Aderência do setor à escala:** horas-pessoa presentes ÷ horas-pessoa escaladas, sem intervalos e ausências justificadas. Mede cobertura, não esforço. Fonte: Visão + DP.
- **Ausência prevista × imprevista:** das horas-pessoa que faltaram, quantas já estavam lançadas (férias, folga, atestado) e quantas não. Fonte: DP.
- **Funções de uma pessoa só:** quantas técnicas ou tarefas têm um único habilitado, e em quantos dias do mês essa pessoa não estava. Fonte: DP + Fast (não existe hoje).
- **Fila × efetivo:** volumes ou ordens aguardando por pessoa presente no setor, por faixa de horário. Fonte: Estoki, Fast + Visão.

### 4.3 Ausência individual — indício para conversar, nunca veredito

- **Tempo fora do posto no dia:** soma dos períodos acima de 5 min com o posto vazio, descontados intervalo, pausas e zonas previstas. Mostrado em faixa (até 30 min, 30 a 60, acima de 60), não em minuto exato. Fonte: Visão + DP.
- **Ausências longas:** períodos únicos acima de 30 min, com hora de início e de fim. Fonte: Visão.
- **Dias com ausência longa nos últimos 10 dias úteis.** Fonte: Visão.
- **Padrões:** mesmo horário, em dupla, antes do fim, depois da batida — cada um com as datas. Fonte: Visão + DP.
- **Contra o próprio histórico e a mediana do setor.** Sem lista ordenada. Fonte: Visão.
- **Explicação registrada:** quantos indícios tiveram a explicação da pessoa anotada, e quantos ficaram sem conversa. Fonte: painel (anotação do master) ou DP.

### 4.4 Qualidade do alerta — dá para confiar no que toca?

- **Alertas disparados, suprimidos e sem dado:** por tipo, por dia. Suprimido alto demais significa regra frouxa; sem dado alto significa câmera. Fonte: painel.
- **Taxa de alerta procedente:** alertas marcados "procedente" ÷ alertas classificados, por tipo e por zona. Fonte: painel (classificação de quem recebeu).
- **Alertas sem classificação:** percentual que ninguém marcou. Enquanto for alto, a taxa acima não vale. Fonte: painel.
- **Críticos por dia:** contagem simples, com o teto ao lado. Fonte: painel.
- **Zonas que mais disparam:** as 5 zonas com mais alertas e sua parcela do total. Se poucas zonas concentram a maioria, é ajuste de câmera ou de limite, não problema de gente [R1]. Fonte: painel.
- **Cobertura da medição:** percentual da jornada de cada setor com dado válido de câmera. Fonte: Visão.
- **Conferência manual:** resultado da última contagem feita a olho contra a contagem da câmera, por zona, com a data. Fonte: Visão (não existe hoje).

### 4.5 Resposta — quando toca, alguém resolve?

- **Tempo até alguém assumir:** do disparo do crítico até a primeira marcação; mediana e pior décimo. Fonte: painel.
- **Tempo até o posto voltar a ficar coberto:** do disparo até a presença confirmada; mediana e pior décimo. Fonte: Visão.
- **Críticos sem resposta:** abertos há mais de 10 min sem ninguém assumir. Fonte: painel.
- **Alerta que não chegou a ninguém:** críticos cujo envio falhou ou que não tinham destinatário. Fonte: Zapp + painel (herdado do painel Sistemas).
- **Desfecho:** como terminou cada crítico — coberto, falso, sem dado, virou tarefa. Fonte: painel.

---

## 5. Como aparece nos três níveis e na linha do dia

**Empresa.** Uma planta simples dos dois polos, com cada setor em três estados: coberto, abaixo do mínimo, descoberto; e cinza para "sem dado". Ao lado, os cinco números da seção 1 e a faixa do dia com as horas em que houve posto crítico descoberto.

**Departamento.** Para o setor escolhido: presentes × escalados × mínimo por faixa de horário; postos do setor (ocupado, vazio, sem dado); minutos descobertos; alertas do dia com desfecho; fila do setor ao lado. Comparação só com o próprio setor nas semanas anteriores.

**Pessoa** (só master, só depois do termo). A linha do dia do painel Pessoas ganha uma leitura por posto: ponto, posto ocupado, computador, tarefa ou ordem. Os trechos cinza são "sem dado". Os indícios do grupo C aparecem como marcas na linha, com a explicação anotada ao lado.

**Linha do dia — o que muda [MUDA]:**

- A trilha "presença no posto" passa a vir do **posto atribuído** (posto vazio = dono ausente), não de reconhecimento de rosto (Q49).
- Saídas de até 5 min não aparecem na linha. Nem como marca.
- **"Onde esteve quando fora do setor" deixa de existir no nível pessoa.** Fica só no nível setor, como distribuição ("o setor passou X horas-pessoa na expedição"). Motivo na seção 7, armadilha 2.
- **"Tempo fora de cobertura" por pessoa sai da tela.** Passa a ser "sem dado", sem número de minutos por pessoa.
- Acima da linha de cada pessoa aparece a linha do setor. Lê-se primeiro o setor.

**Só o master vê:** qualquer dado por pessoa (grupo C, E1 a E5, E8, E9); padrões em dupla; explicações anotadas; a trilha de quem consultou. **Coordenador liberado pelo master vê:** o próprio setor nos níveis empresa e departamento e os alertas A, B, D e E6/E7 do seu setor. **Ninguém vê:** imagem ou vídeo (abre no Visão), destino da ausência, lista ordenada de pessoas.

---

## 6. OKRs e limites iniciais

**Objetivo 1 — Nenhum posto crítico descoberto com risco real.**
- Reduzir os minutos de posto crítico descoberto por semana para [SUA META].
- Zerar "doca aberta sem ninguém" e "máquina em uso sem operador" acima da carência.
- Cobrir de novo o posto em até [SUA META] minutos depois do alerta (mediana).

**Objetivo 2 — Cada setor com o efetivo que o dia pede.**
- Reduzir as horas abaixo do efetivo mínimo para [SUA META] por semana.
- Saber na véspera, até as 16h, quais setores estarão abaixo do mínimo em [SUA META]% dos casos.
- Ter substituto cadastrado para [SUA META] das funções de uma pessoa só.

**Objetivo 3 — Alerta em que se confia.**
- Manter os críticos de ausência em no máximo [SUA META] por semana.
- Classificar [SUA META]% dos alertas (procedente, falso, sem dado).
- Elevar a taxa de alerta procedente de [VALOR ATUAL] para [SUA META]%.
- Manter a cobertura da medição acima de [SUA META]% da jornada nas zonas-chave.

**Objetivo 4 — Indício vira conversa, não punição.**
- Ter explicação registrada em [SUA META]% dos indícios individuais em até 2 dias úteis.
- Zero advertência, desconto ou perda de prêmio originada direto do painel.
- 100% dos colaboradores monitorados com termo de ciência vigente (versão que cita o posto atribuído).

**Limites iniciais (resumo, todos ajustáveis):** carência individual 5 min (Q43) · ausência longa 30 min · tempo fora somado 60 min · repetição 3 dias em 10 · posto crítico 2 a 3 min · setor de operação 15 a 20 min · setor de escritório 15 a 30 min · efetivo abaixo do mínimo 15 min · aderência do setor 85% · sem dado 20% da jornada · sem repetição do mesmo posto por 30 min · teto de 3 críticos de ausência por dia.

**Como calibrar:** rodar os alertas A e B por 2 a 4 semanas **sem enviar WhatsApp**, só gravando. Medir quantos disparam e quantos seriam procedentes. Só então ligar o envio. O grupo C só começa depois disso, do termo e do parecer.

---

## 7. Armadilhas e limites legais

### 7.1 Armadilhas

1. **Com 6 câmeras, "por posto" não existe ainda.** O manual registra 6 câmeras no total. Medir posto por posto pede câmera por zona pequena, com a pessoa ocupando parte razoável da imagem, boa luz e pouca obstrução [R9][R10]. Começar por zona grande (setor) e pelos sinais sem câmera: crachá no coletor, bip, ordem no Fast, login no computador.

2. **"Fora de cobertura" por pessoa vira cronômetro de banheiro por eliminação.** Se todas as zonas têm câmera menos o banheiro, o tempo em que a pessoa não aparece em lugar nenhum é, na prática, o tempo de banheiro — mesmo sem zona de banheiro e sem esse nome. É o controle de tempo por sistema que o TST vem condenando [L4][L5]. Por isso: carência de 5 min, nada de contar saídas curtas, nada de "onde esteve" por pessoa, nada de minutos "fora de cobertura" por pessoa.

3. **A contagem erra mais do que parece, e erra sempre para o mesmo lado.** Pessoa atrás de palete, dentro do caminhão ou abaixada some [R9][R10]. Se o rastreio perde a pessoa por um instante, o relógio zera [R11]. "Entradas menos saídas" acumula desvio ao longo do dia. Não há referência independente de acerto: os números são de fornecedor [R9][R12]. Validar com contagem a olho, na pior hora do dia, em cada zona.

4. **Alerta demais mata o alerta.** A referência da indústria é o operador receber, em média, até cerca de 1 alarme a cada 5 ou 10 minutos, e considerar "enxurrada" mais de 10 em 10 minutos [R1][R2]. Um diretor não é operador de sala de controle: o teto dele é muito menor. Operadores profissionais de câmera, olhando vídeo por 90 minutos, viram cerca de metade dos eventos [R13]. Por isso o crítico é raro, exige segundo sinal e tem teto.

5. **Medir presença não melhora entrega.** Reunião de 70 amostras: relação praticamente nula entre monitoramento e desempenho, pequeno aumento de estresse e de comportamento contra a empresa [R14]. Monitorar sem finalidade explícita não trouxe ganho; transparência e menor invasão reduzem o dano [R15]. Onde a presença virou meta, as pessoas aprenderam a marcar presença: em pesquisas americanas, de 12% a 58% dos empregados disseram bater o crachá no escritório só para constar [R17]. O alerta de ausência serve para **cobrir posto**, não para medir gente.

6. **Aderência não é produtividade.** Em centrais de atendimento, a aderência à escala mede se havia gente no horário combinado; é pergunta de cobertura, não de esforço. Não há referência universal: 85% a 95% é a faixa tida como aceitável, e acima de 95% costuma custar clima [R4][R5]. Levada a 100%, ensina a pessoa a largar o cliente para cumprir o horário [R5]. Usar só por setor.

7. **Efetivo mínimo sem folga cria falta crônica.** Em centrais de atendimento, de 30% a 35% do tempo pago não está disponível para atender (pausas, reuniões, treinamento, faltas); planejar com 10% a 15% leva a falta permanente de gente [R7]. É número de outro setor, mas a lição vale: o mínimo de cada setor precisa contar pausas, reuniões e ausências normais.

8. **Máquina parada por falta de operador é perda do setor, não da pessoa.** Na gestão de produção, a parada por falta de operador entra como perda de disponibilidade, com motivo de pessoal (operador deslocado, cobertura atrasada, ausência não coberta, reunião que estourou). A recomendação é que o motivo **descreva a situação e nunca traga nome**, e que a medida não sirva para ordenar operadores [R8].

9. **Setor de 1 a 3 pessoas dispara por qualquer coisa.** Um almoço ou uma reunião esvazia o setor. Sem cadastro de "quem cobre quem" e de "zona prevista", o alerta vira ruído em uma semana.

10. **Padrão repetido quase sempre tem motivo legítimo.** Mesmo horário pode ser remédio, amamentação, tarefa fixa não cadastrada. Dupla pode ser tarefa conjunta. A Sociedade Brasileira de Urologia disse ao TST que não existe limite universal de tempo ou de número de idas ao banheiro [L5]. O alerta abre pergunta; não fecha conclusão.

11. **O registro prova para os dois lados.** Presença depois da batida de saída, no intervalo ou fora do expediente é indício de hora extra e de intervalo não dado. O ônus de manter registro fiel da jornada é do empregador (CLT, art. 74, §2º) [L1], e o TST já aceitou dado de localização como prova de jornada, limitado aos horários em disputa [L8]. O que o painel guarda pode ser pedido em processo.

12. **Fonte única de ponto.** O ponto aparece em três sistemas (DP, Sentinela e Visão). Se cada um der uma hora de entrada, os alertas E1, E4, E5 e E8 se contradizem. Vale o do DP.

### 7.2 Limites legais

Fonte de cada afirmação entre colchetes. **Os acórdãos não foram lidos no original: vieram de notícias jurídicas — "NÃO VERIFICADO no texto original".** As normas (NR-17) foram lidas em reprodução; a CLT, no site do Planalto.

| Tema | O que a fonte diz | Efeito no painel |
|---|---|---|
| **Câmera em área de trabalho** | O TST considerou lícito o monitoramento por câmera em local de trabalho, dentro do poder de fiscalização, desde que sem excesso: sem câmera oculta, sem área de descanso, banheiro ou vestiário. No caso, afastou condenação de R$ 5 milhões por dano moral coletivo [L2]. Em 2026, também afastou condenação por câmera em copa, por não haver abuso nem desvio de finalidade [L3] | Zonas de trabalho, docas e áreas comuns podem ter câmera, com aviso. Banheiro e vestiário, nunca |
| **Controle de ida ao banheiro** | Jurisprudência consolidada do TST: restringir por tempo ou por número de idas é abuso e gera dano moral sem precisar provar sofrimento [L5]. O **Tema 117** (recurso repetitivo, processo 133-52.2023.5.05.0008) vai fixar tese obrigatória sobre três perguntas: se o controle é ilícito, se o dano é presumido, e se linha de produção com substituição prévia é exceção. Audiência pública em 25/08/2026; **sem tese até outubro de 2026** [L4][L5][L6] | Nada no painel pode funcionar como cronômetro de banheiro. Conferir com o advogado o resultado do Tema 117 antes de ligar o grupo C |
| **Avisar e esperar substituto** | Em linha de produção, o TST entendeu que avisar e aguardar substituição é organização do trabalho, não restrição, desde que não haja recusa nem limite [L7] | "Avise o coordenador ao sair do posto crítico" é defensável. "Peça autorização" não |
| **Tempo de pausa ligado a prêmio** | O TST manteve indenização de R$ 10 mil a atendente cujo prêmio variável caía com as pausas; a prática foi tratada como abuso [L4b] | Tempo fora do posto nunca entra em comissão, prêmio, ranking ou advertência automática (já decidido na Q43) |
| **Pausas e saída do posto (NR-17)** | Pausas para recuperação contam como tempo de trabalho efetivo; devem ser tiradas **fora do posto**; e a saída do posto para necessidades fisiológicas deve ser assegurada, independentemente das pausas (itens 17.4.3.1, 17.4.3.2 e 17.4.3.3) [L10] | Pausa fora do posto é obrigação, não ausência. O painel desconta as pausas previstas |
| **Teleatendimento (NR-17, Anexo II)** | Duas pausas de 10 min fora do posto; sair do posto a qualquer momento; monitoramento não pode ser usado para acelerar o trabalho; vedados o estímulo abusivo à competição e a exposição pública de avaliações (itens 5.4.1, 5.7, 5.9, 5.13) [L11] | **Advogado:** o comercial atende por telefone e WhatsApp — o Anexo II se aplica? Se sim, valem essas regras para o setor |
| **Intervalos da CLT** | Mais de 6 h de trabalho: intervalo obrigatório; até 6 h: 15 min; intervalo não é contado na jornada; intervalo não dado é pago com acréscimo (art. 71). Digitação e cálculo permanentes: 10 min de repouso a cada 90 min, sem desconto (art. 72). Tempo à disposição do empregador é tempo de serviço (art. 4º) [L1] | O painel desconta intervalo e pausa antes de contar ausência. Alerta E5 protege a empresa |
| **Bateu o ponto e saiu** | Fraude no registro de ponto sustentou justa causa mesmo sendo a primeira falta [L12]. Mas bater o ponto e ir embora por mal-estar, avisando, foi tratado como falha de comunicação, e a justa causa foi revertida por falta de proporcionalidade e de gradação [L9] | Alerta E1 pede conversa. Decisão disciplinar é do DP, com apuração |
| **Abandono de posto** | A justa causa exige prova robusta do empregador, proporcionalidade e reação imediata; falta leve e repetida pede advertência e suspensão antes [L13] | O painel nunca é a única prova nem o gatilho de medida |
| **Rosto é dado sensível** | A autoridade de proteção de dados tem norma de biometria em elaboração (agenda 2025–2026) e já mandou suspender reconhecimento facial para controle de frequência por relatório de impacto genérico [L14]. O guia de legítimo interesse dá como não admitido o software que registra o que se digita e usa webcam para medir produtividade [L15] | Mantém a Q49: posto atribuído, sem rosto. Reconhecimento facial só depois do advogado |
| **Decisão só por sistema** | A LGPD dá ao titular o direito de pedir revisão de decisão tomada só por tratamento automatizado, inclusive de perfil profissional (art. 20) [L16] | Nenhum alerta decide nada. Sempre há pessoa e explicação registrada |
| **Dano moral coletivo** | O Ministério Público do Trabalho ajuíza ação civil pública por controle de pausas e de banheiro, com pedidos na casa de R$ 1 milhão [L17]; nos dois casos de câmera lidos, o TST afastou a condenação por não haver abuso [L2][L3] | O risco coletivo está no uso (controle de pausa, exposição, punição), não na câmera em si |

### 7.3 O que vai ao advogado

1. **Tempo fora do posto por pessoa** (grupo C) — é compatível com a jurisprudência sobre banheiro, dado que a carência é de 5 min e não há zona de banheiro? Esperar o Tema 117?
2. **Padrões individuais** (mesmo horário, em dupla) — podem ser guardados? Por quanto tempo?
3. **Anexo II da NR-17** — aplica-se ao comercial?
4. **Texto do termo de ciência** — precisa citar "posto atribuído", "cruzamento com ponto e computador" e "padrões de ausência"? Termo antigo cobre?
5. **Base legal e relatório de impacto** — qual base para a contagem por zona (sem identificar) e qual para o cruzamento por pessoa?
6. **Prazo de guarda** dos registros de presença e dos alertas, sabendo que provam jornada para os dois lados.
7. **Uniforme por cor como indício** (D4) e **crachá em zona restrita** (D1) — algum cuidado?
8. **Diaristas e terceiros** — o termo e o aviso de câmera alcançam quem não é empregado?
9. **Vestiário e troca de uniforme** — tempo de troca conta como jornada? Afeta o alerta C7.
10. **Reconhecimento facial** — continua fora até parecer específico (Q49).

---

## 8. O que cada sistema precisa construir (uma linha por pedido)

**Visão**
1. Cadastro de **posto** dentro da zona (mesa, bancada, máquina, doca), com tipo de posto e marca de "crítico".
2. **Contagem contínua de pessoas por zona** (quantas agora), não só entrada e saída.
3. **Estado do posto** (ocupado, vazio, sem dado) com carência e confirmação de retorno configuráveis; a regra dos 5 minutos (Q43).
4. **Zonas previstas por função** (tempo em outra zona de trabalho não conta como ausência).
5. Ler do DP: colaboradores, posto atribuído, escala, intervalos, férias, afastamentos, feriados.
6. **Estado de "sem dado" por zona** (câmera fora, imagem ruim, contagem travada) publicado junto com a presença.
7. Detecção de **porta de doca e portão aberto ou fechado**.
8. Cruzar placa na doca com zona da doca (veículo presente + ninguém).
9. Regra de permanência prolongada por zona, com tempo configurável.
10. Registro de **conferência manual** da contagem, por zona e data.
11. Publicar eventos para o Promo 360: posto vazio, posto coberto, efetivo da zona, zona sem dado.
12. **Trava do termo de ciência** antes de qualquer dado por pessoa (RN-36).
13. Garantir que não existe zona em banheiro nem em vestiário, e que "fora de cobertura" não sai por pessoa.
14. Trocar os números fictícios das telas de mapa de calor, metas e produtividade antes de servirem de fonte.

**Sentinela**
1. Publicar por computador: ativo, parado, bloqueado, desligado — com hora.
2. Ligar computador ao **posto** e ao colaborador do DP (hoje o cadastro de funcionários é próprio).
3. Sinal de acesso remoto autorizado (para suprimir E2).
4. Trava do termo de ciência no coletor.
5. Parar de manter ponto próprio; ler o ponto do DP.

**Departamento Pessoal**
1. **Porta de saída** para: batidas de ponto, escala do dia, intervalos, férias, afastamentos (sem motivo médico), folgas, feriados, hora extra autorizada, diaristas.
2. Campo **posto atribuído** por colaborador (e "sem posto fixo" para circulante e externo).
3. **Quem cobre quem** e **quem está habilitado em quê** (matriz de habilidades), por função.
4. Concluir a entrada das batidas do relógio de ponto.
5. Termo de ciência com versão e data, por colaborador.
6. Organograma e quadro reais (hoje são dados de demonstração).

**Outros donos**
- **Fast:** cadastro dos postos e máquinas reais; ordem com quem iniciou, pausa com motivo; marca de "máquina com risco de fogo".
- **Estoki:** recebimento previsto e fechado por doca; bip de doca; leitura de crachá no coletor; tempo parado por setor.
- **Loggi / Lalamove:** janela de coleta agendada; rota externa em andamento por pessoa.
- **Zapp:** tempo sem resposta por conversa; porta de envio de alertas.
- **Hello:** ligação em curso e ligação perdida por setor.
- **Quadro de tarefas:** reuniões, treinamentos e tarefas recorrentes com hora (para suprimir alertas). Hoje **não há dono** para agenda de reuniões.
- **Promo 360 (administração):** cadastro de efetivo mínimo por setor e faixa de horário; postos críticos; limites; quem recebe; classificação do alerta; anotação da explicação.

---

## 9. Referências e fontes

### 9.1 Referências (referência externa, não meta)

**Gestão de alertas**
- **[R1]** Gestão de alarmes na indústria (EEMUA 191, ISA-18.2, IEC 62682, via Chemical Engineering): até 12 alarmes novos por hora como máximo administrável; enxurrada = mais de 10 em 10 min, termina com menos de 5 em 10 min; alarme "pisca-pisca" = 3 ou mais vezes em 1 min; alarme parado = ativo por 24 h; se as 10 maiores fontes passam de 20% do total, há alarme de incômodo; distribuição de prioridade em torno de 80% baixa, 15% média, 5% alta ("sabedoria convencional", sem norma). Técnicas: faixa morta, atraso de disparo, atraso de retorno. *Página lida.* A fonte não dá valores típicos de atraso.
- **[R2]** Estudo de 37 salas de controle (Honeywell/ASM): menos de 1 alarme a cada 10 min em operação normal é alcançável; só 2 de 37 chegaram perto da meta em situação de crise. *Visto no resultado da busca.*
- **[R3]** Google, livro de engenharia de confiabilidade: todo aviso que toca o telefone deve ser urgente e pedir ação; o que não pede ação fica no painel; aviso frequente deve ter a causa eliminada. *Página lida.*
- **[R21]** Relatório ligado ao laboratório Sandia: mais sensores costumam elevar alarmes de incômodo e falsos, e há um máximo de alarmes que um operador avalia por dia. *Visto no resultado da busca.*

**Efetivo e aderência**
- **[R4]** Call Centre Helper: aderência = minutos em aderência ÷ minutos escalados; conformidade = minutos trabalhados ÷ escalados (pode passar de 100%); 85% a 95% tido como aceitável, sem referência universal; não punir por fator fora do controle da pessoa. *Página lida.*
- **[R5]** Gladly: aderência é pergunta de cobertura, conformidade é de folha de ponto; tolerância comum de 5 min para cada lado; abaixo de 80% indica problema de escala; acima de 95% costuma custar clima; pesquisa ICMI 2007 (211 centrais): cerca de dois terços com meta de 90% ou mais. *Página lida.*
- **[R6]** Amazon Connect: tolerância configurável de 1 a 10 min por atividade. *Visto no resultado da busca; página não carregou.*
- **[R7]** NICE: indisponibilidade planejada e imprevista de 25% a 40% do tempo escalado, média de 30% a 35%; pessoas necessárias = pessoas efetivas ÷ (1 − indisponibilidade). *Página lida.* Número de central de atendimento.
- **[R8]** Fabrico: máquina planejada parada por falta de operador é perda de disponibilidade; motivos descrevem a situação, nunca a pessoa; não usar para ordenar operadores. *Página lida (fornecedor).*
- **[R19]** Guias de matriz de habilidades: função crítica com um só habilitado é ponto único de falha; alvo de 1 substituto (pequenas empresas) a 2 habilitados. *Visto no resultado da busca.*
- **[R20]** Ferramentas de escala (Infor, NICE, Dialpad): comparam escalado × necessário por faixa de horário, em blocos de 15 min, com cor para falta e sobra. *Visto no resultado da busca.*

**Câmera e contagem**
- **[R9]** Google, guia de análise de ocupação: conta por zona, por linha e por tempo de permanência; pessoa precisa ocupar cerca de 2% da imagem; obstrução parcial, luz ruim, lente suja e ângulo incomum degradam; **sem número de acerto publicado**. *Página lida.*
- **[R10]** Cisco Meraki, análise de presença: a posição dos pés define a zona; cuidado com pessoas sobrepostas; luz ideal de 200 lux; câmera de teto entre 2,5 e 4 m; zona perto do centro da imagem; **sem número de acerto**. *Página lida.*
- **[R11]** Fora Soft, glossário: o tempo de permanência depende do rastreio manter a identidade na obstrução, "ou o relógio zera"; limite depende do local (cerca de 30 s numa porta protegida, minutos num corredor). *Página lida.*
- **[R12]** Fornecedores de "detecção de ausência" e "máquina sem operador" (ACTi, Spot AI, Viso): zona + tempo de ausência configurável; nenhum publica acerto nem alarme falso. *Páginas lidas (fornecedores).*
- **[R13]** Donald, Donald e Thatcher (2015), *Applied Ergonomics* 47: 42 operadores profissionais, vídeo de 90 min, cerca de 50% dos comportamentos-alvo detectados, alarmes falsos altos. *Resumo do artigo lido.*
- **[R18]** Segurança de doca (Cisco-Eagle, Rite-Hite): porta de doca aberta e sem vigilância é via de entrada de intruso; política de porta fechada, tela de segurança, pessoa na doca. *Páginas lidas (fornecedores).*
- **[R22]** Pesquisas de rastreio com várias câmeras: sobreposição ajuda na obstrução; sem taxa de erro antes e depois. *Visto no resultado da busca.*

**Efeito do monitoramento**
- **[R14]** Siegel, König e Lazar (2022), *Computers in Human Behavior Reports*: 70 amostras, 233 efeitos; satisfação r = −0,10; estresse r = 0,11; desempenho r = −0,01; comportamento contra a empresa r = 0,09. *Visto no resultado da busca.*
- **[R15]** Ravid e outros (2020, Microsoft Research; publicado depois em *Personnel Psychology*): monitorar sem finalidade explícita não se associou a ganho de desempenho; mais transparência e menos invasão, atitudes melhores; estressante em qualquer formato. *Página do resumo lida.*
- **[R16]** "Tempo fora da tarefa" em grande varejista americano: mudou em 2021 para média em período mais longo; trabalhadores relataram que ir ao banheiro contava como fora da tarefa; órgão estadual apontou ligação entre o sistema de monitoramento e lesões. *Visto no resultado da busca.*
- **[R17]** "Bater o crachá e ir embora" (EUA): 58% dos híbridos (Owl Labs, 2023, 2.000 pessoas); 12% (Monster, 2025, 500 pessoas). *Visto no resultado da busca; números divergem por definição.*

**Leis, normas e decisões**
- **[L1]** CLT, arts. 4º, 58 §1º, 71, 72 e 74 §2º. *Lido no site do Planalto.*
- **[L2]** TST, RR-21162-51.2015.5.04.0014 (DEJT 28/08/2020): câmera em local de trabalho é lícita sem excessos; afastada condenação de R$ 5 milhões. *Notícia da CNI lida; acórdão NÃO VERIFICADO no texto original; turma a conferir.*
- **[L3]** TST, 1ª Turma, RR-0000114-56.2023.5.05.0037: câmera em copa, sem abuso nem desvio de finalidade; afastada condenação de R$ 15 mil. *Notícia (Lex, 25/03/2026) lida; acórdão NÃO VERIFICADO.*
- **[L4]** TST, Tema 117 de recursos repetitivos, processo 133-52.2023.5.05.0008, relator Min. Agra Belmonte; três questões; sem tese até outubro de 2026. *Lido em dois escritórios (Barbieri, Martorelli/Migalhas) e em repositório de temas; tabela oficial do TST NÃO VERIFICADA.*
- **[L4b]** TST, 3ª Turma: R$ 10 mil a teleatendente com prêmio variável reduzido pelas pausas. *Reportagem Folhapress de 27/01/2025 lida; acórdão NÃO VERIFICADO.* (O painel Visão cita o RR-1127-40.2017.5.09.0021 para o mesmo assunto; correspondência não conferida.)
- **[L5]** Audiência pública do Tema 117 (25/08/2026): jurisprudência consolidada sobre tempo e frequência; Sociedade Brasileira de Urologia: sem limite universal. *Reportagem de 27/08/2026 lida.*
- **[L6]** Situação "concluso ao relator". *Página de repositório de temas lida.*
- **[L7]** TST, RR-936-55.2021.5.17.0013 (DEJT 21/02/2025): revezamento com substituição em linha de produção não gera dano. *Notícia da CNI lida (indica 4ª Turma; outra fonte indica 1ª); acórdão NÃO VERIFICADO.*
- **[L8]** TST, SDI-2 (2024) e decisões de 2025: localização do celular aceita como prova de jornada, limitada aos horários alegados e em segredo de justiça; ônus do registro é do empregador (Súmula 338). *Visto no resultado da busca.*
- **[L9]** TST, 1ª Turma, AIRR-0000714-29.2023.5.10.0008 (20/03/2026): auxiliar que bateu o ponto e foi embora com enxaqueca; justa causa revertida. *Notícia do site do TST lida.*
- **[L10]** NR-17, itens 17.4.3.1 a 17.4.3.3 (Portaria MTP 423/2021); remete à NR-24, item 24.9.8. *Lido em reprodução (Guia Trabalhista); Diário Oficial NÃO VERIFICADO; NR-24 não lida.*
- **[L11]** NR-17, Anexo II (teleatendimento), itens 5.4.1, 5.4.2, 5.7, 5.9, 5.12, 5.13. *Lido em reprodução (Guia Trabalhista). Há notícia de alteração do Anexo II por portaria de novembro de 2026: NÃO VERIFICADO.*
- **[L12]** TST, 5ª Turma, RRAg-10072-67.2022.5.15.0055 (DEJT 10/05/2024): fraude no ponto sustenta justa causa mesmo na primeira vez. *Notícia da CNI lida; acórdão NÃO VERIFICADO.*
- **[L13]** Requisitos da justa causa e ônus da prova; abandono de posto. *Visto no resultado da busca.*
- **[L14]** Autoridade de proteção de dados: biometria na agenda regulatória 2025–2026; despacho de 2026 suspendendo reconhecimento facial para frequência escolar. *Visto no resultado da busca.*
- **[L15]** Guia de legítimo interesse da autoridade, Exemplo 7. *Lido na pesquisa do painel Pessoas; não relido agora.*
- **[L16]** LGPD, art. 20. *Visto no resultado da busca (artigos do MPT e de escritórios); texto da lei não relido agora.*
- **[L17]** Ação civil pública contra central de telemarketing (2019): limite de 10 min por ida ao banheiro entre as práticas; pedido de R$ 1 milhão; liminar concedida. *Notícia lida; desfecho NÃO VERIFICADO.*
- **[L18]** Orientação do órgão britânico de proteção de dados (2023): escolher o meio menos invasivo; avaliar impacto antes; ouvir os trabalhadores. *Visto no resultado da busca; página bloqueada.* Referência estrangeira.

### 9.2 Fontes

**Volume:** 40 buscas · 31 páginas lidas · 9 leituras que falharam (bloqueio, PDF ilegível, página vazia). Nenhuma busca usou nome da empresa, de pessoas ou de sistemas internos.

**Páginas lidas**
- https://www.chemengonline.com/alarm-management-numbers/
- https://sre.google/sre-book/monitoring-distributed-systems/
- https://www.callcentrehelper.com/how-do-i-calculate-schedule-adherence-113912.htm
- https://www.gladly.ai/glossary/schedule-adherence/
- https://intradiem.com/resources/blog/how-to-calculate-adherence-for-call-centers/ (exemplo numérico com erro; não usado)
- https://www.nice.com/glossary/shrinkage
- https://www.fabrico.io/tr/blog/staffing-losses-in-oee/
- https://docs.cloud.google.com/vision-ai/docs/occupancy-analytics-model
- https://documentation.meraki.com/IoT/MV_-_Smart_Cameras/Operate_and_Maintain/Video_Analytics/MV_Presence_Analytics
- https://www.forasoft.com/learn/video-surveillance/glossary/terms-vms/loitering-detection
- https://www.acti.com/applications/absence-detection
- https://www.spot.ai/blog/absence-analytics-software
- https://viso.ai/applications/ghost-machine-out-of-position-operator
- https://ro.ecu.edu.au/ecuworkspost2013/922
- https://www.microsoft.com/en-us/research/publication/a-meta-analysis-of-the-effects-of-digital-surveillance-of-workers-a-psychology-focused-approach/
- https://www.ritehite.com/en/am/news/2019/blog/overlooked-security-threats-at-the-loading-dock
- https://www.cisco-eagle.com/blog/2017/05/22/dock-doors-options-for-security-and-access-control
- https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm (primeiros 100 mil caracteres: arts. 4º, 58, 71, 72, 74)
- https://www.guiatrabalhista.com.br/legislacao/nr/nr17.htm
- https://www.guiatrabalhista.com.br/legislacao/nr/nr17_anexoII.htm
- https://www.barbieriadvogados.com/controle-de-banheiro-no-trabalho-a-violacao-da-dignidade-humana/
- https://www.migalhas.com.br/depeso/464187/tema-117-do-tst-e-o-risco-do-dano-moral-presumido
- https://informativos.trilhante.com.br/temas-tst/tema-117-tst
- https://portaldori.com.br/2026/08/27/audiencia-publica-no-tst-debate-limites-para-controle-do-uso-do-banheiro-durante-jornada/
- https://diariodopara.com.br/concursos-e-empregos/controle-de-idas-ao-banheiro-em-empresas-sera-julgado-pelo-tst
- https://conexaotrabalho.portaldaindustria.com.br/noticias/detalhe/trabalhista/-geral/tst-e-licito-o-monitoramento-dos-empregados-no-ambiente-de-trabalho-por-meio-de-camera/
- https://conexaotrabalho.portaldaindustria.com.br/noticias/detalhe/trabalhista/-geral/tst-revezamento-para-uso-de-banheiro-em-linha-de-producao-nao-gera-dano-ao-empregado/
- https://conexaotrabalho.portaldaindustria.com.br/noticias/detalhe/trabalhista/-geral/tst-fraude-no-registro-de-ponto-gera-justa-causa-mesmo-que-seja-unica-falta-cometida-pelo-empregado/
- https://www.tst.jus.br/-/auxiliar-acusado-de-bater-ponto-e-ir-embora-reverte-justa-causa
- https://www.lex.com.br/camera-de-vigilancia-instalada-em-copa-nao-viola-intimidade-de-empregados/
- https://convergenciadigital.com.br/?p=15051

**Tentadas e não lidas** (bloqueio, PDF ilegível ou página vazia)
- https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-17-anexo-ii-teleatendimento-atualizado-2021.pdf (texto oficial; PDF não pôde ser lido)
- https://whitepapers.axis.com/download/wp_counting_solutions_t10157830_2507.pdf
- https://aws.amazon.com/blogs/contact-center/configure-schedule-adherence-thresholds-in-amazon-connect-to-account-for-operational-variances/
- https://www.apa.org/monitor/2026/11-12/hidden-costs-workplace-surveillance
- https://link.springer.com/article/10.1007/s10869-026-10105-3
- https://us.fitgap.com/stack-guides/keeping-service-levels-high-with-demand-based-scheduling-and-intraday-task-rebalancing
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/employment/monitoring-workers/data-protection-and-monitoring-workers/
- https://www.conjur.com.br/?p=894793
- https://productionmachining.com/articles/the-value-of-rfid-machine-operator-authentication

**Vistas só no resultado da busca** (dado tirado do trecho mostrado; página não lida)
- https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/February%2028%202005%20-%20Acheiving%20Effective%20Alarm%20System%20Performance%20Benchmarking.pdf
- https://d1-live.emerson.com/documents/automation/article-alarm-management-by-numbers-deltav-en-38292.pdf
- https://www.osti.gov/servlets/purl/1592349
- https://doaj.org/article/a9f8274a727d4d06ac046c146cd7a394
- https://scidok.sulb.uni-saarland.de/bitstream/20.500.11880/34042/1/1-s2.0-S2451958822000616-main.pdf
- https://www.techtarget.com/news/contact-center-schedule-adherence/849670/
- https://docs.aws.amazon.com/connect/latest/adminguide/schedule-adherence.html
- https://www.nice.com/glossary/real-time-adherence
- https://docs.infor.com/wfm/2026/en-us/wfmopolh/mvs_legacy_user_on-premise/fnq1475661986823.html
- https://help.nicecxone.com/Content/workforcemanagement/netstaffingthresholds.htm
- https://docs.machinemetrics.com/docs/product-guides/downtime-quality-guide
- https://www.ultralytics.com/blog/people-counting-occupancy-analytics
- https://miis.maths.ox.ac.uk/755/1/esgi-crowdvision-draft-v1.pdf
- https://arxiv.org/pdf/2003.11753.pdf
- https://www.bloomberg.com/news/articles/2021-06-01/amazon-changes-worker-tool-supports-u-s-marijuana-law
- https://www.help.senate.gov/imo/media/doc/amazon_investigation.pdf
- https://www.monster.com/career-advice/research/coffee-badging-poll-2025
- https://medium.com/blablacar/increase-operational-coverage-with-skills-matrices-20f85f1dddc
- https://knowledge.eptura.com/Engage/Integrations/Condeco_Presence/040-Sensor_management/020-Settings_and_rules_for_sensors
- https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en.pdf
- https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/10/ico-publishes-guidance-to-ensure-lawful-monitoring-in-the-workplace
- https://www.conjur.com.br/?p=790745
- https://www.migalhas.com.br/quentes/452351/tst-afasta-justa-causa-de-homem-que-bateu-ponto-e-saiu-apos-enxaqueca
- https://www.migalhas.com.br/quentes/459940/tst-valida-justa-causa-apos-zelador-trocar-o-plantao-pelo-bar-no-natal
- https://tagdlaw.com.br/audiencia-publica-nesta-terca-25-discute-controle-do-uso-de-banheiro-no-trabalho/
- https://portal.trt3.jus.br/internet/jurisprudencia/incidentes-suscitados-irr-iac-arginc-tst/downloads/tema-117-incjulgrrembrep-0000133-52-2023-5-05-0008-decisao-relator.pdf
- https://www.gov.br/participamaisbrasil/ts-dados-biometricos
- https://cesconbarrieu.com.br/anpd-instaura-processo-sancionador-contra-a-seed-pr-por-reconhecimento-facial-de-cerca-de-1-milhao-de-estudantes/
- https://mpt.mp.br/pgt/publicacoes/doi/livros/o-uso-de-dados-pessoais-e-inteligencia-artificial-na-relacao-de-trabalho/decisoes-automatizadas.pdf
- https://www.legisweb.com.br/legislacao/?id=421571

**Arquivos internos lidos** (base da coluna "Dono do dado" e da seção 3)
- `_docs/Promo_360/BRIEF.md`; `paineis/10-pessoas.md`, `11-sentinela.md`, `12-visao.md`; `MELHORIAS-E-DECISOES.md` (seções 1, 4 e 7)
- `Promo_Ecossistema/ECOSSISTEMA/sistemas/Visao_V2.md` e `Sentinela_V2.md` (inteiros); `Departamento_Pessoal_V3.md` (seções 2, 3.3, 3.5-A, 4, 6, 7, 8 e busca por escala, ponto e afastamento — **não lido inteiro**)
- `Promo_Ecossistema/ECOSSISTEMA/capitulos/04-DEPARTAMENTOS.md` (seção 4.0, mapa, prédio de São Paulo e trechos de 4.8 a 4.12 — **não lido inteiro**: 318 mil caracteres)
- `_docs/Promo_360/analise-ecossistema/C-decisoes-regras-estado.md` (busca por posto, termo e câmeras: de lá vem "6 câmeras" e "câmeras por posto: não encontrado")
