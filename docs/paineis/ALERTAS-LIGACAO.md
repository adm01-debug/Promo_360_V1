# Ligação das regras de alerta aos números

As 274 regras das fichas: **4** já ligadas, **40** ligadas agora (a), **20** esperando uma resposta do dono (b) e **210** que dependem de número novo ou de mudança no motor (c).

Ligar não faz aviso sair: todas as regras ligadas agora nascem em **silêncio** (aparecem só no painel até o dono liberar uma a uma) e nenhuma é de segurança física. A regra por pessoa continua atrás da chave jurídica `tempo_fora_por_pessoa`, desligada. Nenhuma chave nem limite foi alterado. Uma regra só dispara quando o sistema de origem mandar o número.

## Para o dono responder de uma vez

Responder "aceito as sugestões" já basta; ou só o número da linha que quiser mudar.

| Nº | Assunto | Pergunta | Sugestão | Regras |
|---|---|---|---|---|
| 1 | Caixa | Qual é o caixa mínimo, em reais? E pode valer para a pior semana das próximas 13 (o número que existe), em vez de só das próximas 4? | Uma folha mais os impostos do mês (sugestão da própria ficha), informada em reais; aceitar as 13 semanas. | A-P01-G0-02, A-P04-G0-01 |
| 2 | Caixa | Pedido novo de cliente em atraso ou acima do limite: avisar mesmo quando alguém já autorizou? | Sim, avisar todos; o número atual não separa os autorizados. | A-P04-G0-07 |
| 3 | Margem | Cliente grande e magro: usar "margem abaixo da média da empresa" (o número que existe) em vez de "abaixo do piso"? | Sim. | A-P03-G0-09 |
| 4 | Margem | A perda de margem do mês deve ser medida em pontos percentuais (e não em reais)? | Sim, em pontos; o sistema de origem passa a mandar assim. | A-P03-G0-11 |
| 5 | Estoque e produção | Material parado: avisar já quando passar do prazo da etapa, em vez de só no dobro do prazo? | Sim; o aviso é só no resumo diário. | A-P06-G0-07 |
| 6 | Estoque e produção | Ligar já só a parte "área acima de 85% ocupada", deixando a embalagem para depois? | Sim. | A-P06-G0-11 |
| 7 | Estoque e produção | Ligar já só "aprovação na primeira vez abaixo de 95% na semana", sem a queda de 3 pontos por técnica? | Sim. | A-P07-G0-08 |
| 8 | Entregas | Entrega sem comprovante: confirma 5 dias como limite (o sistema de origem conta a partir dele)? | Sim, 5 dias. | A-P08-G0-09 |
| 9 | Clientes | Avisar toda reclamação detectada, mesmo de cliente sem pedido em andamento? | Sim. | A-P09-G0-03 |
| 10 | Pessoas | O aviso de jornada pode incluir também "menos de 11 horas de descanso"? O número existente junta os três casos. | Sim. | A-P10-G0-16 |
| 11 | Pessoas | Atividade fora do expediente: avisar mesmo quando há hora extra lançada? | Não; pedir ao sistema de origem que desconte a hora extra antes de ligar. | A-P10-G0-22 |
| 12 | Pessoas | Ausência repetida: ligar já só "3 dias com ausência longa em 10", sem o "tempo fora somado"? (continua atrás da liberação do advogado) | Sim. | A-P12-G5-03 |
| 13 | Segurança e furto | Desligado ou ausente com conta ativa ou sinal de presença: o número já cruza as duas informações. Pode tratar como confirmado e avisar na hora (depois do período de silêncio)? Para o caso de presença, o número cobre usuário, ramal e máquina, não a batida de ponto. | Sim para conta de desligado; para presença, pedir a batida de ponto no mesmo número. | A-P11-G1-09, A-P12-G7-09 |
| 14 | Segurança e furto | Pedido sem rastro do cliente: usar "pedidos sem aprovação do cliente localizável", sem exigir 30 dias sem conversa? | Sim, só no resumo diário. | A-P11-G1-16 |
| 15 | Sistemas | "Sistema fora do ar": vale também para sistema ainda em construção? | Não; só os em uso (pedir o número assim). | A-P13-G0-01 |
| 16 | Sistemas | "Backup há mais de 26 horas": vale para todos os bancos ou só os em uso real? | Só os em uso real. | A-P13-G0-04 |
| 17 | Sistemas | "Login suspeito": avisar qualquer conta, não só administrador? | Só administrador (pedir o número separado) para não virar ruído. | A-P13-G0-05 |
| 18 | Sistemas | Falha grave de segurança aberta: contar 14 dias corridos em vez de 10 dias úteis? | Sim. | A-P13-G0-11 |

## (a) Ligadas agora

"Qualquer caso" = o número já vem do sistema de origem contando só o que a regra descreve; qualquer valor acima de zero dispara. Nessas, o prazo escrito na regra é aplicado na origem: mudar o limite na administração **não** tem efeito.

| Regra | Nome | Número vigiado | Dispara quando |
|---|---|---|---|
| A-P01-G0-04 | Sistema-fonte fora do ar | P13.F2.I06 Há quanto tempo cada sistema não manda indicador | acima de 5 minutos |
| A-P03-G0-07 | Recuperação de frete baixa | P03.F4.I05 Recuperação de frete | abaixo de 70% (no mês) |
| A-P04-G0-03 | Dias de caixa abaixo do piso | P04.F1.I03 Dias de caixa | abaixo de 15 dias |
| A-P04-G0-12 | Inadimplência acima do limite | P04.F2.I03 Inadimplência | acima de 3% |
| A-P04-G0-18 | Multa ou juros de imposto | P04.F6.I07 Multas e juros de impostos | qualquer caso |
| A-P05-G0-04 | Divergência fora da tolerância | P05.F3.I04 Divergência entre pedido, recebimento e nota | qualquer caso |
| A-P07-G0-04 | Gravadora externa não devolveu | P07.E.05 Ordens em gravadora externa atrasadas | qualquer caso |
| A-P07-G0-09 | Reclamação de cliente por gravação | P07.F2.I06 Reclamação do cliente por gravação | qualquer caso |
| A-P07-G0-10 | Custo de gravação acima do orçado | P07.F6.I02 Pedidos em que a gravação estourou o orçado | qualquer caso |
| A-P08-G0-07 | Entregas em risco contra a data prometida | P08.E.01 Entregas em risco | qualquer caso |
| A-P08-G0-08 | Volumes parados | P08.F2.I02 Parado sem movimentação | qualquer caso |
| A-P09-G0-05 | E-mails parados | P09.E.04 E-mails de clientes sem resposta há mais de 24 horas úteis | qualquer caso |
| A-P09-G0-07 | Carteira sem contato | P09.E.06 Clientes da carteira sem contato há mais de 60 dias | qualquer caso |
| A-P10-G0-09 | Atividade de quem não está | P10.F13.I03 Atividade de quem não está | qualquer caso |
| A-P10-G0-10 | Reincidência de atraso | P10.F1.I05 Reincidência de atraso | qualquer caso |
| A-P10-G0-20 | Ponto batido sem sinal de trabalho | P10.F8.I01 Ponto batido sem sinal de trabalho | qualquer caso |
| A-P10-G0-21 | Trabalho sem ponto | P10.F8.I02 Trabalho sem ponto | qualquer caso |
| A-P10-G0-23 | Almoço trabalhado | P10.F8.I04 Almoço trabalhado | qualquer caso |
| A-P10-G0-24 | Pedido de preço sem orçamento | P10.F10.I01 Pedido de preço sem orçamento | qualquer caso |
| A-P10-G0-25 | Promessa sem ação | P10.F10.I04 Promessa sem ação | qualquer caso |
| A-P10-G0-27 | Fila aqui, folga ali | P10.F12.I02 Fila aqui, folga ali | qualquer caso |
| A-P10-G0-28 | Voltas no pedido | P10.F12.I05 Voltas no pedido | qualquer caso |
| A-P10-G0-29 | Bastão no chão | P10.F12.I06 Bastão no chão | qualquer caso |
| A-P10-G0-30 | Carga acima do grupo | P10.F13.I01 Carga acima do grupo | qualquer caso |
| A-P10-G0-31 | Escalado sem trilha nenhuma | P10.F13.I04 Escalado sem trilha nenhuma | qualquer caso |
| A-P10-G0-32 | Relógios que não batem | P10.F13.I05 Relógios que não batem | qualquer caso |
| A-P11-G3-01 | Agente ativo em equipamento de pessoa sem termo assinado | P11.F6.I02 Monitorados sem termo | qualquer caso |
| A-P11-G3-03 | Agente parado | P11.F1.I02 Agentes parados | qualquer caso |
| A-P11-G4-05 | Reincidência | P11.F3.I07 Reincidência e desfecho | qualquer caso |
| A-P11-G4-06 | Dispositivo desconhecido conectado | P11.F2.I06 Dispositivos desconhecidos | qualquer caso |
| A-P12-G4-01 | Efetivo abaixo do mínimo agora | P12.E.03 Setores abaixo do efetivo mínimo agora | qualquer caso, mantido por 15 min |
| A-P12-G5-01 | Ausência longa | P12.F14.I02 Ausências longas | qualquer caso |
| A-P12-G7-02 | Posto vazio e computador ativo | P10.F7.I02 Computador ativo, posto vazio | qualquer caso |
| A-P12-G7-03 | No posto e computador parado | P10.F7.I01 No posto, computador parado | qualquer caso |
| A-P12-G8-07 | Alertas sem classificação | P12.F6.I06 Alertas sem classificação | acima de 20% (na semana) |
| A-P12-G9-02 | Uso de equipamento de proteção caindo | P12.F4.I01 Uso de equipamento de proteção por área | abaixo de 90% (na semana) |
| A-P13-G0-03 | Credencial exposta | P13.F5.I01 Credenciais expostas | qualquer caso |
| A-P13-G0-09 | Rotina automática com falha | P13.F2.I07 Rotinas automáticas com falha | qualquer caso |
| A-P13-G0-14 | Divergência entre o dono do dado e a cópia | P13.F2.I05 Divergência entre o dono do dado e as cópias | qualquer caso |
| A-P13-G0-16 | Projeção de gasto acima do orçamento | P13.F6.I04 Estouro contra o orçamento | qualquer caso |

### O que se espera de quem manda os números

- Nas regras de "qualquer caso": o valor é zero quando não há caso. Se o sistema mandar o total sem aplicar o filtro da regra, o alerta dispara indevidamente (aparece no painel durante o silêncio; conferir antes de liberar).
- Percentuais vêm de 0 a 100 (70 = 70%), não de 0 a 1.
- O motor avalia cada recorte que a fonte mandar (total, empresa, setor, cliente): uma regra pode abrir mais de uma ocorrência. Conferir no silêncio antes de liberar o aviso.

### Já ligadas antes

A-P01-G0-01, A-P07-G0-01, A-P13-G0-02, A-P13-G0-08. Observação: em A-P07-G0-01 o limite "1 dia" é comparado com a **quantidade** de ordens; se alguém mudar para 2 dias na administração, passa a exigir 2 ordens. Não foi alterada.

## (c) Falta número no catálogo ou o motor não sabe avaliar

Várias também têm limite a confirmar, mas responder agora não bastaria para ligar.

### Não há no catálogo um número que meça isso (48)

- A-P01-G0-03 Área em vermelho sem dono
- A-P01-G0-05 Item envelhecendo na lista de atenção
- A-P02-G0-05 Grande cliente sumindo
- A-P02-G0-09 Orçamentos vencendo
- A-P02-G0-12 Recompra de evento sem orçamento
- A-P02-G0-14 Motivo de perda mal preenchido
- A-P03-G0-01 Pedido nascendo com prejuízo
- A-P03-G0-04 Retrabalho em pedido grande
- A-P03-G0-12 Margem sem fechar
- A-P03-G0-13 Custo subindo sem reajuste
- A-P04-G0-04 Imposto ou folha sem saldo
- A-P04-G0-06 Grande cliente em atraso
- A-P04-G0-09 Imposto acima do provisionado
- A-P04-G0-11 A pagar hoje e amanhã
- A-P04-G0-21 Saídas concentradas
- A-P04-G0-22 Caixa não aguenta atraso geral
- A-P04-G0-23 Cliente que costuma atrasar com pedido alto
- A-P04-G0-24 Perda esperada alta
- A-P04-G0-26 Perto de mudar de faixa de imposto
- A-P05-G0-03 Atraso de fornecedor que ameaça o cliente
- A-P06-G0-04 Compra que não chegou
- A-P07-G0-02 Máquina parada com ordens em risco
- A-P07-G0-11 Manutenção preventiva vencida
- A-P08-G0-10 Fatura de frete diferente do cotado
- A-P09-G0-04 Promessa vencida ligada a prazo
- A-P10-G0-05 Acidente de trabalho
- A-P10-G0-08 Pedido parado entre etapas
- A-P10-G0-11 Ausência do posto por pessoa
- A-P10-G0-13 Falta sem justificativa
- A-P10-G0-14 Atestados curtos repetidos
- A-P10-G0-18 Monitoramento sem dado
- A-P11-G1-01 Cópia em massa para pendrive ou HD externo
- A-P11-G1-02 Envio para nuvem pessoal
- A-P11-G1-03 E-mail com anexo para endereço pessoal
- A-P11-G1-04 Exportação de carteira de clientes ou tabela de preços
- A-P11-G1-05 Consulta em massa fora da própria carteira
- A-P11-G1-06 Impressão em volume de lista de clientes ou preços
- A-P11-G1-07 Tentativas repetidas de capturar a tela
- A-P11-G1-10 Janela de saída: aviso prévio ou desligamento marcado
- A-P11-G1-11 Agente de monitoramento desligado ou removido
- A-P11-G1-12 Dispositivo desconhecido seguido de cópia
- A-P11-G1-13 Juntou e mandou
- A-P11-G1-14 Senha emprestada
- A-P11-G1-15 Venda que não anda
- A-P11-G1-18 Cadastro mexido antes de pagar
- A-P11-G2-01 Lançamento no estoque por quem não está presente
- A-P11-G4-04 Regra errando demais
- A-P13-G0-06 Gasto fora do padrão em um fornecedor

### O número existe, mas não separa o prazo ou o filtro da regra (conta tudo, ou junta quantidade, valor e dias num só). Falta um número que conte só os casos da regra (54)

- A-P02-G0-01 Pedido de orçamento sem resposta
- A-P02-G0-02 Orçamento urgente parado
- A-P02-G0-03 Orçamento grande sem acompanhamento
- A-P02-G0-04 Venda abaixo do piso sem autorização
- A-P02-G0-08 Pedidos de orçamento parados
- A-P02-G0-15 Arte sem fim
- A-P02-G0-20 Mês dependente de um negócio
- A-P03-G0-05 Entregue com prejuízo ou abaixo do piso
- A-P04-G0-05 Guia de imposto vencida
- A-P04-G0-08 Crédito parado
- A-P04-G0-10 Boletos vencidos ontem
- A-P04-G0-14 Conciliação atrasada
- A-P04-G0-15 Pedido entregue sem nota
- A-P04-G0-19 Compra sem título
- A-P05-G0-01 Compra aguardando aprovação
- A-P05-G0-02 Pedido fechado sem compra emitida
- A-P06-G0-01 Volume recebido e não conferido
- A-P06-G0-02 Reprovação em pedido com prazo curto
- A-P06-G0-03 Volume de pedido não localizado
- A-P06-G0-05 Recebimentos de ontem sem conferir
- A-P06-G0-06 Quarentena e devolução paradas
- A-P06-G0-08 Divergência em aberto
- A-P06-G0-10 Amostra vencida e sobra sem dono
- A-P07-G0-03 Perda de peças que obriga a recomprar
- A-P07-G0-06 Ordem parada aguardando arte do cliente
- A-P07-G0-07 Ordem parada aguardando material
- A-P08-G0-01 Previsão de entrega depois do prazo crítico
- A-P08-G0-02 Volume sem movimentação em pedido com prazo curto
- A-P08-G0-03 Tentativa de entrega sem sucesso
- A-P08-G0-05 Volume pronto não coletado
- A-P08-G0-06 Corrida urbana sem entregador
- A-P08-G0-11 Sinistro e ocorrência sem resposta
- A-P08-G0-14 Entregas por pouco
- A-P09-G0-01 Cliente aguardando 1ª resposta
- A-P09-G0-02 Ligação perdida sem retorno
- A-P09-G0-06 Orçamento sem follow-up
- A-P09-G0-08 Fornecedor sem responder
- A-P10-G0-01 Lista diária de presença
- A-P10-G0-02 Férias perto do prazo sem data
- A-P10-G0-03 Experiência vencendo sem decisão
- A-P10-G0-04 Exame ocupacional vencido
- A-P10-G0-06 Descanso entre jornadas
- A-P10-G0-07 Setor parado com pedido em risco
- A-P10-G0-15 Obrigações perto do prazo
- A-P10-G0-17 Tarefa atrasada
- A-P10-G0-19 Termo de ciência pendente
- A-P11-G1-08 Acesso de quem não devia estar trabalhando
- A-P11-G1-17 Cancelamento depois da comissão firme
- A-P11-G4-01 Violação crítica sem primeira análise
- A-P11-G4-02 Violação alta sem tratamento
- A-P11-G4-03 Contestação sem resposta
- A-P13-G0-07 Publicação com falha que não voltou ao normal
- A-P13-G0-12 Mudança aguardando aprovação do dono
- A-P13-G0-13 Verificações automáticas quebradas

### O número existe, mas junta várias coisas ou a unidade não está definida (percentual? reais? quantidade?). Falta o número próprio (15)

- A-P02-G0-13 Concentração de receita
- A-P02-G0-17 Cobertura da meta insuficiente
- A-P02-G0-19 Data comemorativa fraca
- A-P04-G0-13 Concentração do a receber
- A-P04-G0-16 Centro de custo estourando
- A-P07-G0-05 Carga acima da capacidade
- A-P09-G0-11 Contatos sem cadastro
- A-P10-G0-12 Indícios do cruzamento
- A-P10-G0-26 Programas sem classificação
- A-P11-G3-02 Cobertura do agente abaixo do mínimo
- A-P11-G3-04 Registro guardado além do prazo da política
- A-P12-G8-03 Dias de gravação abaixo do exigido
- A-P12-G8-04 Disco enchendo
- A-P13-G0-10 Teste de restauração vencido
- A-P13-G0-15 Banco perto do limite do plano

### O motor não compara um número com outro nem com o próprio histórico (média, semana anterior, meta, orçado) (13)

- A-P02-G0-06 Meta do mês em risco
- A-P02-G0-07 Meta do mês em atenção
- A-P02-G0-10 Vendedor abaixo do ritmo
- A-P02-G0-11 Conversão em queda
- A-P02-G0-16 Previsão precisa de revisão
- A-P02-G0-18 Previsão de 30 dias em queda
- A-P03-G0-02 Margem caindo no caminho
- A-P03-G0-03 Compra mais cara que o orçado
- A-P03-G0-10 Desconto subindo
- A-P04-G0-02 Data em que o caixa cruza o mínimo
- A-P04-G0-17 Previsão de caixa errando muito
- A-P04-G0-20 Recebimento da semana fraco
- A-P04-G0-25 Pico de dinheiro empatado

### O motor só avalia o total: não avalia número detalhado por pedido, fornecedor, transportadora, câmera ou colaborador (10)

- A-P03-G0-06 Frete pesado no pedido
- A-P03-G0-08 Frete pago acima do cotado
- A-P06-G0-09 Fornecedor com reprovação alta
- A-P06-G0-12 Ajuste manual de saldo alto
- A-P08-G0-12 Transportadora abaixo do piso
- A-P09-G0-09 Sobrecarga de conversas
- A-P09-G0-10 Mensagens fora do expediente
- A-P12-G8-02 Câmera comum fora do ar
- A-P12-G8-05 Câmera barulhenta
- A-P12-G8-06 Câmera muda

### A regra tem duas condições diferentes ("ou") e o motor vigia um número só por regra. Falta um número que some as duas (2)

- A-P08-G0-04 Extravio ou avaria
- A-P08-G0-13 Frete urgente e corridas de correção altos

### Regra de segundo sinal ou de câmera: falta o número que conte o caso descrito (zona, tempo parado, operação prevista) vindo do Visão cruzado com o dono do dado (46)

- A-P12-G1-02 Doca ou portão aberto sem operação
- A-P12-G1-03 Veículo na doca sem coleta nem recebimento
- A-P12-G1-04 Placa desconhecida que volta
- A-P12-G1-05 Motorista ou terceiro dentro do estoque
- A-P12-G1-06 Pedido conferido mexido antes da coleta
- A-P12-G1-07 Permanência parada junto à doca, portão ou descarte
- A-P12-G1-08 Saída com volume pela porta de pedestres
- A-P12-G1-09 Câmera de área-chave tapada, virada ou desligada
- A-P12-G1-10 Várias câmeras ou a gravação fora ao mesmo tempo
- A-P12-G1-11 Material indo para o descarte fora da rotina
- A-P12-G1-12 Área de alto valor acessada por quem não tem permissão
- A-P12-G1-13 Mercadoria sozinha na doca
- A-P12-G1-14 Carro de colaborador encostado na doca
- A-P12-G2-01 Diferença de inventário concentrada
- A-P12-G2-02 Baixa de estoque sem saída física
- A-P12-G2-03 Carregamento sem romaneio
- A-P12-G2-04 Romaneio sem vídeo
- A-P12-G2-05 Volumes carregados diferentes do romaneio
- A-P12-G2-06 Reprovado na triagem que some
- A-P12-G2-07 Sobra que some
- A-P12-G2-08 Amostra sem retorno
- A-P12-G2-09 Divergência de recebimento sempre com os mesmos
- A-P12-G2-10 Conferência sem ninguém na doca
- A-P12-G2-11 Presença sem ponto
- A-P12-G2-12 Perda na gravação sem peça para mostrar
- A-P12-G2-13 Passagem entre setores não confirmada
- A-P12-G2-14 Saiu sem nota
- A-P12-G2-15 Corrida paga sem pedido
- A-P12-G2-16 Ponto cego com perda
- A-P12-G2-17 Acúmulo na mesma zona e turno
- A-P12-G3-01 Doca ou portão aberto sem ninguém
- A-P12-G3-02 Veículo na doca sem conferente
- A-P12-G3-03 Coleta na doca e expedição vazia
- A-P12-G3-04 Máquina de gravação em uso sem operador
- A-P12-G3-05 Setor-chave não abriu
- A-P12-G3-08 Dois setores-chave descobertos ao mesmo tempo
- A-P12-G3-10 Setor esvazia antes do fim do expediente
- A-P12-G4-03 Função de uma pessoa só, descoberta hoje
- A-P12-G4-06 Fila crescendo com efetivo no mínimo
- A-P12-G6-01 Pessoa em zona restrita
- A-P12-G6-02 Presença fora do expediente
- A-P12-G7-01 Bateu o ponto e não chegou ao posto
- A-P12-G7-04 No posto sem ponto, ou depois da batida de saída
- A-P12-G7-06 Ordem em andamento e bancada vazia
- A-P12-G7-07 Cliente esperando e comercial vazio
- A-P12-G7-08 Escalado sem nenhum sinal

### Regra de ocupação, presença ou ausência por zona: falta número por zona ou posto com o tempo de duração da regra (17)

- A-P12-G3-06 Setor de operação vazio no expediente
- A-P12-G3-07 Setor de escritório vazio no expediente
- A-P12-G3-09 Setor zerado no almoço
- A-P12-G4-02 Escala de amanhã abaixo do mínimo
- A-P12-G4-04 Aderência do setor à escala
- A-P12-G4-05 Pausas sobrepostas
- A-P12-G5-02 Tempo fora somado no dia
- A-P12-G5-04 Sempre no mesmo horário
- A-P12-G5-05 Saídas em dupla
- A-P12-G5-06 Saída antes do fim
- A-P12-G5-07 Demora para chegar ao posto depois da batida
- A-P12-G6-03 Mais gente na zona que o previsto
- A-P12-G6-04 Pessoa de outro setor em zona de operação
- A-P12-G6-05 Permanência prolongada em zona de passagem
- A-P12-G6-06 Pessoa sozinha em área de risco
- A-P12-G7-05 Intervalo não tirado
- A-P12-G7-10 Alerta de ausência suspenso por falta de dado

### Regra para fora do expediente: o motor só avalia regra "de horário" dentro do expediente. Falta o motor avaliar fora dele (e o número correspondente) (1)

- A-P12-G1-01 Gente no estoque fora do horário

### "Incidente crítico" não tem número inequívoco (há "críticos sem resposta" de furto e de ausência, separados) (1)

- A-P12-G8-01 Incidente crítico sem reconhecimento

### Pânico é segurança física e avisa sem silêncio: falta um número só de acionamentos reais (o atual não separa teste) (1)

- A-P12-G9-01 Acionamento de pânico

### Falta um número dos dias desde o último teste de cada botão (1)

- A-P12-G9-03 Botão de pânico sem teste

### Não gera mensagem: é o agrupamento "demais cruzamentos", sem número único (1)

- A-P10-G0-33 Demais cruzamentos por pessoa e por setor
