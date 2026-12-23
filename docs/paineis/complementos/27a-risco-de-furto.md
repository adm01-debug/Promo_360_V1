# Complemento 27a — Risco de furto e de perda

> Complemento dos painéis **Visão (12)** e **Sentinela (11)**, pedido pelo dono na Q27 ("temos que ter alertas de risco de furto"). Escrito em 23/12/2026.
> Só leitura: o painel **enxerga**; a apuração, a prova e a decisão ficam no sistema dono (Q4, Q18).
> Todo limite abaixo é **proposta, ajustável** na área de administração (Q29/Q30). Onde há número de mercado, a fonte vem ao lado.
> Estado dos sistemas ("registra", "em parte", "não registra") vem dos dossiês `Visao_V2.md`, `Sentinela_V2.md` e `Estoki_V2.md` (06/12/2026). Nenhum banco foi consultado.

---

## 1. A pergunta e os cinco números de entrada

**A pergunta que o bloco responde:** há sinal de que mercadoria, material ou informação está saindo da empresa por onde não devia — e alguém já olhou?

**Na tela de entrada (5 números):**

1. **Alertas de furto abertos, por gravidade** (críticos em destaque). É o que pede decisão hoje.
2. **Alertas confirmados por dois sinais nos últimos 7 dias.** Um sinal é indício; dois sinais de sistemas diferentes é o que vale abrir primeiro.
3. **Perda sem explicação no mês, em reais.** Soma das diferenças de inventário e das baixas de estoque sem saída física comprovada. É o tamanho do problema.
4. **Tempo até alguém olhar o alerta crítico** (mediana e o pior caso). Mede se o alerta tem dono.
5. **Pontos cegos agora.** Áreas-chave sem câmera gravando + computadores sem agente + inventário cíclico atrasado. Sem cobertura, "zero alerta" não quer dizer nada.

Por que esses: os relatórios de fraude mostram que a perda cresce com o tempo até descobrir (item 9). Os cinco medem, nesta ordem: o que está aberto, o que é confiável, quanto custa, se alguém olha e se dá para confiar no silêncio.

---

## 2. Catálogo de alertas

**Como ler.**
- **Zonas** (as do Estoki): Recebimento/doca, Triagem, Porta-paletes 1 a 3, Expedição, Box de saída. Mais: portaria, porta de pedestres, descarte.
- **Expediente:** 08h–18h, segunda a sexta, feriados do DP (régua única do manual). **Fora do horário:** 18h30–07h30, sábados, domingos e feriados. Margem de 30 min: proposta.
- **Segundo sinal:** outro registro, de outro sistema, que confirma o primeiro (câmera + estoque, computador + ponto). Alerta com segundo sinal sobe um nível.
- **Severidade:** **Crítico** = WhatsApp na hora (Q15). **Diário** = resumo das 8h. **Painel** = só aparece na lista, sem aviso.
- **Situação no dossiê:** *registra* · *em parte* · *não registra* · *NÃO VERIFICADO* (dossiê do sistema não lido nesta frente).

### 2.1 Físico — mercadoria e material

| Nº | Alerta | O que dispara (regra inicial) | Sinais que precisam coincidir | Severidade | Dono do dado · situação no dossiê | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| F01 | **Gente no estoque fora do horário** | Pessoa detectada em Porta-paletes, Triagem, Expedição ou Box, fora do horário, por 10 segundos ou mais | Detecção de pessoa (não vulto nem bicho) + zona armada pelo horário. Não precisa de segundo sinal: a zona deveria estar vazia | Crítico | Visão · em parte (entrada em zona e "alertas noturnos" existem; agenda de armar zona incompleta; sem ligação com escala do DP) | Hora extra, limpeza, vigilante. Reduzir com lista de exceções vinda da escala do DP e filtro "só pessoa" | Abre o trecho no Visão. Liga para o responsável do turno. Se ninguém explica, aciona a vigilância |
| F02 | **Doca ou portão aberto sem operação** | Aberto por mais de 5 min fora do horário; mais de 30 min no expediente | Porta aberta + nenhuma coleta (Loggi/Lalamove) nem recebimento (Estoki) previsto na janela | Crítico fora do horário; Diário no expediente | Visão · não registra (o dossiê não lista detecção de porta aberta) + Loggi e Estoki · em parte | Ventilação, descarga atrasada. Reduzir com sensor de porta ou zona de imagem na folha do portão | Fora do horário: manda fechar e pede o vídeo. No expediente: cobra a rotina |
| F03 | **Veículo na doca sem coleta nem recebimento** | Veículo parado na zona da doca por mais de 5 min, sem coleta ou recebimento programado em ±60 min | Veículo detectado + ausência de programação nos dois sistemas | Crítico fora do horário; Diário no expediente | Visão · registra placa e veículo; Loggi · em parte (aviso de status); Estoki · em parte (previsão digitada à mão) | Entrega não avisada, fornecedor adiantado. Reduzir cadastrando placas de fornecedores e transportadoras | Confere com Logística quem autorizou. Sem resposta, abre apuração |
| F04 | **Placa desconhecida que volta** | Mesma placa fora das listas, 3 vezes ou mais em 14 dias, perto da doca ou da portaria | Leitura de placa repetida + horário parecido | Diário | Visão · em parte (tipo "veículo recorrente" existe; dados eram de demonstração) | Vizinho, entregador de comida. Reduzir com zona restrita à doca e lista de liberados | Pede identificação do veículo. Se for prestador, cadastra |
| F05 | **Motorista ou terceiro dentro do estoque** | Pessoa de fora (visitante, motorista, prestador) em zona interna por mais de 2 min | Presença em zona interna + não ser da equipe | Crítico fora do horário; Diário no expediente | Visão · em parte (zonas e "fora da área permitida" existem; saber quem é a pessoa exige reconhecimento facial — ver item 7) | Colaborador não reconhecido. Alternativa sem rosto: colete ou crachá de cor para terceiros e sala de espera do motorista | Cobra a regra "motorista não entra". Repetiu com o mesmo motorista: avisa a transportadora |
| F06 | **Pedido conferido mexido antes da coleta** | Alguém entra na zona do Box de saída depois do romaneio "confirmado" e antes de "em trânsito"; ou pedido conferido parado há mais de 90 min | Estado do romaneio (Estoki) + entrada na zona (Visão) | Diário; Crítico se fora do horário | Estoki · registra o estado do romaneio; Visão · registra entrada em zona; cruzamento · não existe | Expedição arrumando caixa. Reduzir lacrando o volume conferido e marcando zona só do Box | Pede reconferência daquela carga antes de sair |
| F07 | **Permanência parada junto à doca, portão ou descarte** | Pessoa parada por mais de 5 min em zona de borda, sem operação; mais de 1 min fora do horário | Tempo parado + zona de borda | Painel no expediente; Crítico fora do horário | Visão · em parte (o tipo de evento existe; a tela de comportamento usa dado simulado) | Fumante, pausa, espera de carona. É a regra que mais erra: fica só no painel até medir | Não age sozinho por este alerta. Usa como contexto de outro |
| F08 | **Saída com volume pela porta de pedestres** | Pessoa cruzando a linha da porta de pedestres, no sentido saída, carregando caixa | Cruzamento de linha + objeto grande | Painel | Visão · não registra (não há detecção de objeto carregado) | Mochila, marmita, encomenda pessoal. Confiabilidade baixa por câmera. O controle que funciona é de processo: autorização de saída e revista visual igual para todos (item 7) | Decide se adota autorização de saída de material |
| F09 | **Câmera de área-chave tapada, virada ou desligada** | Obstrução, mudança de cena ou queda em câmera de doca, estoque ou expedição | Evento na câmera + movimento visto pela câmera vizinha, ou evento fora do horário | Crítico | Visão · em parte (tipos "violação" e "mudança de cena" existem; saúde das câmeras ligada) | Sujeira, caixa empilhada na frente, queda de energia. Reduzir com foto de referência por câmera | Manda verificar no local na hora. Câmera tapada com gente perto é o alerta mais sério desta lista |
| F10 | **Várias câmeras ou a gravação fora ao mesmo tempo** | 3 câmeras ou 20% fora; ou gravação parada há mais de 1 h | Queda simultânea + horário sem manutenção programada | Crítico | Visão · em parte (frota monitorada; gravação hoje sem mídia guardada) | Queda de rede ou energia. Reduzir cruzando com o painel Sistemas | Confirma a causa. Sem causa técnica, trata como ocorrência |
| F11 | **Material indo para o descarte fora da rotina** | Pessoa levando volume à zona de descarte fora do horário de limpeza; ou retirada do lixo por veículo fora da lista | Entrada na zona de descarte + volume, ou placa desconhecida | Diário | Visão · não registra (não há zona de descarte nem detecção de volume) | Limpeza fora de hora. Reduzir com horário fixo de descarte e caçamba em área filmada | Define horário e responsável pelo descarte. Pede conferência do que sai como sucata |
| F12 | **Área de alto valor acessada por quem não tem permissão** | Entrada na gaiola ou prateleira de itens pequenos e caros por pessoa fora da lista | Zona restrita + pessoa não autorizada, ou qualquer pessoa fora do horário | Crítico | Visão · em parte (zona e horário por pessoa existem no cadastro; depende de reconhecimento) | Substituto de férias, supervisor. Reduzir com lista vinda do DP e chave ou cadeado registrado | Confere quem liberou. Sem liberação, apuração |
| F13 | **Mercadoria sozinha na doca** | Volume parado na doca por mais de 30 min sem ninguém da empresa na zona | Objeto parado + zona sem pessoa | Diário | Visão · não registra (objeto parado é a regra mais difícil, segundo a pesquisa) | Carga aguardando empilhadeira. Tratar primeiro como "posto descoberto" (ninguém no recebimento por 15 min com lote em aberto) | Cobra presença no recebimento durante descarga |
| F14 | **Carro de colaborador encostado na doca** | Placa da lista de colaboradores na zona da doca por mais de 5 min | Placa de colaborador + zona de doca | Diário | Visão · em parte (lista de placas existe) | Carona, descarga de material da empresa. Reduzir com vaga definida longe da doca | Pergunta o motivo. Define a regra de estacionamento |

### 2.2 Informação — computador e sistemas

| Nº | Alerta | O que dispara (regra inicial) | Sinais que precisam coincidir | Severidade | Dono do dado · situação no dossiê | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| I01 | **Cópia em massa para pendrive ou HD externo** | Mais de 50 arquivos ou 200 MB em 1 hora, mesma pessoa; ou mais de 3 vezes a média das 8 semanas anteriores dela | Volume fora do padrão da própria pessoa + destino externo | Crítico | Sentinela · registra (cópia de arquivo para USB; USB bloqueado por padrão) | Arte-final levando arquivo à gravadora. Reduzir com lista de pendrives autorizados e comparação com quem tem a mesma função | Vê no Sentinela o que foi copiado. Se for arquivo de cliente ou preço, chama a pessoa e o gestor no mesmo dia |
| I02 | **Envio para nuvem pessoal** | Mesmos limites do I01, para conta pessoal (não a da empresa) | Conta pessoal + volume fora do padrão | Crítico | Sentinela · registra em parte (cópia para nuvem aparece; distinguir conta pessoal de corporativa não está descrito) | Colaborador usando a própria conta por hábito. Reduzir marcando as contas da empresa como "de casa" | Igual ao I01. Na pesquisa, é o canal mais usado por quem está saindo (item 9) |
| I03 | **E-mail com anexo para endereço pessoal** | Anexos somando mais que o limite diário para domínio de e-mail pessoal ou de concorrente | Remetente interno + destino fora da empresa + tamanho | Diário; Crítico na janela de saída (I10) | Sentinela · em parte (regras de site e palavra; anexo não descrito). Fuxico · NÃO VERIFICADO | Mandar para si mesmo para trabalhar em casa. Reduzir com limite por volume e não por evento | Confere o anexo. Se for lista de clientes ou tabela, apuração |
| I04 | **Exportação de carteira de clientes ou tabela de preços** | Qualquer exportação, download em planilha ou relatório com mais de 100 registros de clientes ou preços | Ação de exportar + volume | Crítico | Singu, Gifts, Champions · NÃO VERIFICADO (trilha de exportação). Regra do dono: nenhum sistema exporta dado novo | Relatório de rotina do coordenador. Reduzir com lista de quem pode e para quê | Pergunta para que foi. Sem motivo de trabalho, bloqueia o acesso e apura |
| I05 | **Consulta em massa fora da própria carteira** | Abrir mais de 30 fichas de clientes de outro vendedor em 1 hora | Volume + clientes fora da carteira da pessoa | Diário | Singu · NÃO VERIFICADO | Cobertura de férias, coordenador. Reduzir com a carteira e a escala de cobertura | Confere se havia cobertura. Se não, conversa com o gestor |
| I06 | **Impressão em volume de lista de clientes ou preços** | Mais de 30 páginas de documento marcado como sensível em 1 dia | Impressão + tipo de documento | Diário | Sentinela · não registra (o dossiê não cita impressão) | Proposta impressa para reunião. Reduzir limitando a regra a documentos marcados | Decide se vale monitorar impressão |
| I07 | **Tentativas repetidas de capturar a tela** | Mais de 10 capturas bloqueadas em 1 hora em tela de cliente, preço ou financeiro | Bloqueios repetidos + sistema sensível aberto | Painel | Sentinela · em parte (captura de tela é bloqueada; contagem de tentativas não descrita) | Vendedor montando orçamento com imagem. Foto com celular ninguém vê: é limite do método | Usa como contexto. Sozinho não prova nada |
| I08 | **Acesso de quem não devia estar trabalhando** | Sessão em sistema sensível por pessoa de férias, afastada ou fora da jornada, à noite ou no fim de semana | Acesso + situação no DP | Crítico se férias, afastamento ou desligado; Diário se recorrente | Sentinela · em parte (regra de horário existe, sem regra cadastrada); DP · sem porta de saída | Plantão, viagem, fuso. O mesmo registro é prova de hora extra: precisa de destino | Confere com o gestor. Ou é risco, ou é hora a pagar |
| I09 | **Conta de desligado ainda ativa** | Qualquer acesso, em qualquer sistema, depois da data de desligamento; ou conta ativa 1 dia depois | Data de desligamento (DP) + conta ativa ou acesso | Crítico | DP + Central de Acessos · a construir; Sentinela recebe a data de desligamento e não usa | Recontratação, prestador. A regra do dono é revogar no mesmo dia | Manda revogar na hora. Pede a lista do que foi acessado |
| I10 | **Janela de saída: aviso prévio ou desligamento marcado** | Pessoa que avisou saída (ou com desligamento agendado) com qualquer saída de arquivo; e revisão dos 90 dias anteriores ainda não feita em 2 dias úteis | Situação de saída (DP) + qualquer evento I01 a I06 | Crítico | DP · sem porta de saída; Sentinela · registra as saídas | Entrega de trabalho ao substituto. Reduzir com lista do que é passagem de serviço | Pede a revisão dos últimos 90 dias no Sentinela. É a janela de maior risco medida (item 9) |
| I11 | **Agente de monitoramento desligado ou removido** | Agente parado ou desinstalado em equipamento de quem tem acesso sensível ou está em janela de saída | Agente parado + perfil da pessoa | Crítico | Sentinela · registra (dispositivos e chaves do agente) | Atualização, computador em manutenção. Reduzir cruzando com chamado de TI | Confirma com TI. Sem chamado, trata como ocorrência |
| I12 | **Dispositivo desconhecido seguido de cópia** | Pendrive, HD ou celular fora da lista conectado, e cópia de arquivo em até 30 min | Dispositivo novo + cópia | Crítico | Sentinela · registra em parte (dispositivos sim; sequência não) | Carregar celular. O segundo sinal (cópia) é o que separa | Igual ao I01 |
| I13 | **Juntou e mandou** | Pico de arquivos abertos ou baixados da rede (3 vezes a média da pessoa) seguido de saída por qualquer canal em 24 horas | Dois eventos em sequência | Crítico | Sentinela · em parte (motor de comportamento existe, sem pontuação calculada nem linha de base diária) | Fechamento de arte, backup de projeto. Reduzir comparando com a função | Abre os dois eventos lado a lado no Sentinela |
| I14 | **Senha emprestada** | Mesmo usuário em dois equipamentos ao mesmo tempo; ou 3 contas diferentes no mesmo computador em 1 hora | Sessões simultâneas ou trocas rápidas | Diário | Sistemas donos · NÃO VERIFICADO; Sentinela · em parte (dispositivos por pessoa) | Computador compartilhado na expedição. Reduzir marcando postos compartilhados | Cobra login individual. Senha emprestada apaga a autoria de qualquer outro alerta |
| I15 | **Venda que não anda** | Pedido formalizado sem compra emitida em 5 dias úteis; ou sem nota e sem entrega 15 dias depois, com comissão já contada | Pedido no Champions + ausência de compra (Supply), nota (Finance) e entrega (Loggi) | Diário | Champions, Supply, Finance, Loggi · em parte (não há chave comum de pedido entre os sistemas; nenhuma etapa devolve estado ao Champions) | Cliente pediu para segurar, crédito pendente. Reduzir excluindo pedidos com motivo registrado | Pede a aprovação por e-mail do cliente daquele pedido. Foi este o desenho da fraude de out/2026 |
| I16 | **Pedido sem rastro do cliente** | Pedido formalizado sem e-mail de aprovação do cliente e sem nenhuma conversa registrada no Singu nos 30 dias anteriores | Pedido + ausência de interação | Diário | Champions + Singu · em parte; Fuxico (leitura do Gmail) · a construir | Cliente antigo que fecha por telefone. Reduzir exigindo o registro da ligação | Liga para o cliente como "pesquisa de satisfação" (prática recomendada pela pesquisa) |
| I17 | **Cancelamento depois da comissão firme** | Pedido cancelado, devolvido ou com crédito ao cliente depois dos 15 dias em que a comissão fica firme; ou 2 ou mais por vendedor no trimestre | Cancelamento + data da comissão | Diário | Champions + Finance · em parte | Desistência real. Reduzir olhando repetição, não caso único | Confere o motivo com o cliente. Repetiu: apuração |
| I18 | **Cadastro mexido antes de pagar** | Troca de dados bancários de fornecedor, ou de contato de cliente para dado igual ao de colaborador, seguida de pagamento ou pedido em 7 dias | Alteração de cadastro + movimento financeiro | Crítico | Singu + Finance · NÃO VERIFICADO | Fornecedor trocou de banco de verdade. Reduzir com confirmação por segundo canal | Segura o pagamento até confirmar com o fornecedor por telefone conhecido |

### 2.3 Cruzado — onde o indício vira alerta confiável

| Nº | Alerta | O que dispara (regra inicial) | Sinais que precisam coincidir | Severidade | Dono do dado · situação no dossiê | Alarme falso e como reduzir | O que o diretor faz |
|---|---|---|---|---|---|---|---|
| C01 | **Diferença de inventário concentrada** | Contagem menor que o sistema em item de alto valor (qualquer falta) ou acima de 1% das unidades; e 3 ou mais divergências na mesma zona em 30 dias | Contagem (Estoki) + mesma zona ou mesmo turno | Diário | Estoki · em parte (contagem existe; o ciclo novo não gera as contagens) | Erro de endereço, unidade de medida. Reduzir com recontagem por outra pessoa antes de alertar | Pede recontagem. Persistiu: pede o vídeo da zona no período |
| C02 | **Baixa de estoque sem saída física** | Ajuste por "perda" ou "quebra" aprovado sem ocorrência aberta e sem foto; ou quem pede e quem aprova são a mesma pessoa; ou ajuste lançado fora do horário | Ajuste (Estoki) + ausência de registro físico | Diário; Crítico se pedinte = aprovador | Estoki · registra (pedido, motivo, quem aprovou) | Quebra real sem foto. Reduzir exigindo foto e segundo nome em todo ajuste de perda | Abre o ajuste no Estoki. Sem foto nem ocorrência, devolve para explicação |
| C03 | **Carregamento sem romaneio** | Veículo carregando na doca sem romaneio "confirmado" ou "em trânsito" e sem coleta aberta, em ±30 min | Veículo e gente na doca (Visão) + nada no Estoki nem no Loggi | Crítico | Visão · registra veículo; Estoki · registra romaneio; cruzamento · não existe; romaneio não abre coleta no Loggi | Romaneio lançado depois. Reduzir exigindo o romaneio antes de abrir a doca | Manda segurar o veículo se ainda estiver lá. Pede o vídeo |
| C04 | **Romaneio sem vídeo** | Romaneio foi para "em trânsito" e não há veículo nem carregamento filmado na doca na janela | Estado do romaneio + ausência de imagem | Diário | Estoki + Visão · em parte (gravação ainda sem mídia guardada) | Câmera fora, saída por outro portão. É o caso que deixa a empresa sem prova contra a transportadora | Cobra a câmera. Enquanto não houver vídeo, pede foto da carga |
| C05 | **Volumes carregados diferentes do romaneio** | Reconferência de surpresa na doca achou volume a mais ou a menos | Contagem física + romaneio | Crítico se a mais; Diário se a menos | Estoki · não registra reconferência de surpresa; Visão · não conta volumes | Erro de separação. Volume a mais depois da conferência é o desenho clássico de conluio com motorista (item 9) | Volume a mais: apuração no mesmo dia, com vídeo do Box (F06) |
| C06 | **Reprovado na triagem que some** | Lote reprovado sem destino (conserto, devolução ao fornecedor ou sucata) em 5 dias úteis; ou sucata sem foto e sem segundo nome | Reprovação + ausência de destino | Diário | Estoki · em parte (conserto e devolução existem, tabelas vazias; a triagem não muda o estado do lote) | Devolução esperando o fornecedor. Reduzir com local próprio e identificado para reprovados | Pede a localização física do lote |
| C07 | **Sobra que some** | Recebido a mais que o pedido sem endereço de estoque em 2 dias úteis; ou estoque sem pedido há mais de 30 dias que recebe baixa sem saída | Sobra + falta de endereço ou baixa sem saída | Diário | Estoki · não registra (não existe o conceito de sobra; "estoque sem pedido 30 dias" é regra do manual) | Sobra usada como reposição. Reduzir exigindo destino para toda sobra | Decide a regra de destino de sobra (vender, repor, descartar) |
| C08 | **Amostra sem retorno** | Amostra que saiu sem aprovação do dono; ou sem retorno nem baixa em 15 dias | Saída de amostra + falta de aprovação ou retorno | Diário | Estoki · não registra (amostra comercial não existe no sistema) | Cliente ficou com a amostra. Reduzir registrando "doada" como destino | Cobra o registro. A regra "amostra só com aprovação do dono" já existe no manual |
| C09 | **Divergência de recebimento sempre com os mesmos** | 3 divergências em 60 dias com o mesmo conferente, o mesmo fornecedor ou o mesmo motorista | Divergência (Estoki) + repetição do par | Diário | Estoki · registra (lote em divergência, quem conferiu; fornecedor é texto livre) | Fornecedor ruim de verdade. Reduzir olhando o par conferente–fornecedor, não só um lado | Troca o conferente daquele fornecedor por um período (rodízio) |
| C10 | **Conferência sem ninguém na doca** | Lote marcado "conferido" sem pessoa na zona de recebimento nos 30 min anteriores; ou com a câmera fora | Registro no Estoki + ausência na imagem | Diário | Estoki · registra; Visão · registra zona; cruzamento · não existe | Conferência feita na mesa depois. A conferência hoje não é cega: o conferente vê a quantidade esperada | Pede conferência cega (sem ver o esperado) e no local |
| C11 | **Lançamento no estoque por quem não está presente** | Ajuste, baixa ou conferência lançados por usuário sem ponto batido, de férias ou afastado | Lançamento (Estoki) + situação no DP | Crítico | Estoki · registra quem lançou; DP · sem porta de saída | Ponto esquecido. É sinal típico de senha emprestada (I14) | Confere quem estava no posto. Troca a senha |
| C12 | **Presença sem ponto** | Pessoa em zona operacional sem ninguém com ponto aberto na empresa; ou ocupação da zona maior que o número de pessoas em jornada | Ocupação da zona (Visão) + ponto (DP) | Crítico fora do horário; Painel no expediente | Visão · em parte; DP · sem porta de saída | Visitante, erro de contagem. Usar contagem de zona, sem identificar rosto | Fora do horário, trata como F01 |
| C13 | **Perda na gravação sem peça para mostrar** | Perda acima de 2% do lote (regra do manual) e peças perdidas sem foto nem destino | Perda (Fast) + ausência de destino (Estoki) | Diário | Fast · não registra causa do erro; Estoki · saída e retorno da gravação não existem | Lote difícil. Reduzir exigindo guarda das peças perdidas até o fechamento do pedido | Pede as peças. Sem peça, a perda entra como "sem explicação" |
| C14 | **Passagem entre setores não confirmada** | Transferência de custódia pendente por mais de 4 horas úteis; ou material que saiu de um setor e não chegou a outro | Saída registrada + falta de confirmação na chegada | Diário | Estoki · registra (custódia por zona, manual) | Esquecimento de confirmar. Reduzir com leitura de código na chegada | Cobra a confirmação. Repetiu no mesmo trecho: olha o vídeo do trajeto |
| C15 | **Saiu sem nota** | Romaneio "em trânsito" ou entrega feita sem nota fiscal emitida | Romaneio (Estoki) ou entrega (Loggi) + falta de nota (Finance) | Crítico | Estoki + Finance · em parte (sem chave comum de pedido). No legado era o aviso "entregue sem faturamento" | Nota emitida por outra empresa do grupo. A regra do manual é: nota sai antes do despacho | Manda parar a carga se ainda não saiu. Pede a nota |
| C16 | **Corrida paga sem pedido** | Corrida urbana ou frete pago sem pedido nem romaneio ligado | Frete (Loggi/Lalamove/Finance) + ausência de pedido | Diário | Loggi · pedido de "frete interno com pedido" já está na lista aos donos | Coleta de amostra, envio de documento. Reduzir com motivo obrigatório | Pede o motivo. Sem motivo, desconta da conta de frete e apura |
| C17 | **Ponto cego com perda** | Diferença de inventário ou ajuste de perda em zona que ficou mais de 4 horas sem câmera no mesmo período | Perda (Estoki) + câmera fora (Visão) | Diário | Estoki + Visão · em parte | Coincidência. Vale pela repetição | Prioriza o conserto daquela câmera. Pede inventário extra da zona |
| C18 | **Acúmulo na mesma zona e turno** | 3 alertas procedentes de tipos diferentes na mesma zona e turno em 7 dias | Soma de alertas já classificados | Crítico | Promo 360 (soma do que os donos entregam) | Zona movimentada gera mais alerta. Contar só os procedentes | Marca conversa com o responsável do turno e pede auditoria de surpresa |

**Regra geral de subida:** qualquer alerta de severidade "Painel" ou "Diário" que ganhe um segundo sinal de outro sistema em 24 horas sobe um nível. Nenhum alerta rebaixa sozinho.

---

## 3. Indicadores do bloco

**Exposição — quanto está em risco agora?**
- **Estoque sem pedido:** valor e dias parados de sobras, amostras e devoluções sem pedido ligado. Fonte: Estoki.
- **Pedidos conferidos esperando coleta:** quantos e há quantos minutos; destaque acima de 90 min. Fonte: Estoki + Loggi.
- **Horas de área-chave sem câmera gravando:** soma do mês, por zona. Fonte: Visão.
- **Pessoas que pedem e aprovam ajuste:** quantas têm as duas permissões no Estoki. Deve ser zero. Fonte: Estoki.
- **Pessoas em janela de saída com acesso sensível:** quantas, e quantas já tiveram a revisão de 90 dias feita. Fonte: DP + Sentinela.
- **Cargas reconferidas de surpresa:** cargas reconferidas na doca dividido pelas cargas expedidas. Fonte: Estoki.
- **Inventário cíclico em dia:** posições contadas no prazo dividido pelas programadas. Fonte: Estoki.

**Detecção — a empresa descobre sozinha?**
- **Alertas de furto por tipo, zona e turno:** contagem do período. Fonte: Visão, Sentinela, Estoki.
- **Como cada perda confirmada foi descoberta:** por alerta, por inventário, por aviso de alguém, por reclamação do cliente ou por acaso; em percentual. Fonte: registro do desfecho no sistema dono.
- **Tempo do fato até a descoberta:** dias entre a data do fato e a data do alerta ou do registro; mediana e pior caso. Fonte: sistema dono.
- **Perdas que nenhum alerta pegou:** perdas confirmadas sem alerta anterior. Fonte: Estoki + desfechos.
- **Alertas com segundo sinal:** percentual dos alertas confirmados por outro sistema. Fonte: Promo 360.

**Resposta — alguém olha, e a tempo?**
- **Tempo até olhar:** do disparo até alguém abrir; mediana e pior décimo, por gravidade. Fonte: sistema dono.
- **Tempo até o desfecho:** do disparo até a classificação final. Fonte: sistema dono.
- **Críticos sem dono:** alertas críticos sem responsável depois de 10 min. Fonte: sistema dono.
- **Prova preservada no prazo:** alertas em apuração com vídeo e registros guardados antes de vencer o prazo de guarda, dividido pelos alertas em apuração. Fonte: Visão + Sentinela.
- **Apurações abertas e dias paradas:** quantidade e idade. Fonte: sistema dono.

**Perda apurada — quanto se perdeu, e por quê?**
- **Perda sem explicação:** diferenças de inventário e baixas sem saída física, em reais e em percentual do valor movimentado no mês. Fonte: Estoki + Finance.
- **Perda por motivo:** quebra, perda, vencimento, correção e inventário, em reais. Fonte: Estoki.
- **Perda confirmada como furto ou fraude:** valor dos casos com desfecho "confirmado". Fonte: desfechos.
- **Valor recuperado:** devolvido, ressarcido pela transportadora ou descontado, dividido pelo confirmado. Fonte: Finance.
- **Perda na gravação sem peça:** peças dadas como perdidas sem destino. Fonte: Fast + Estoki.
- **Pedidos sem lastro:** pedidos formalizados sem aprovação do cliente localizável, em quantidade e valor. Fonte: Champions + Singu.

**Qualidade do alerta — dá para confiar?**
- **Procedência por regra:** alertas confirmados dividido pelos classificados, regra por regra. Fonte: sistema dono.
- **Alarmes falsos por câmera por dia:** contagem simples. Fonte: Visão.
- **Alertas sem classificação:** percentual que ninguém marcou. Enquanto for alto, os outros números não valem. Fonte: sistema dono.
- **Inconclusivos:** percentual de desfechos "inconclusivo". Alto demais indica falta de prova, não falta de furto. Fonte: sistema dono.
- **Contestações aceitas:** alertas derrubados pelo colaborador. Fonte: Sentinela.
- **Avisos críticos por dia:** quantos WhatsApp o diretor recebeu. Se passar de poucos por dia, ele para de ler. Fonte: Promo 360.

---

## 4. Pontuação de risco — por zona, por turno e por pessoa

Sempre em **componentes abertos**. Nunca nota única, nunca lista ordenada de pessoas (regra do dono). Serve para **ordenar a fila de quem apura**, não como prova.

**Por zona (Recebimento, Triagem, PP1–3, Expedição, Box, descarte):**
- alertas procedentes nos últimos 30 dias, por tipo;
- perda sem explicação da zona, em reais;
- horas sem câmera gravando;
- inventário cíclico atrasado;
- valor guardado na zona agora.

**Por turno (manhã, tarde, fora do horário, fim de semana):**
- alertas procedentes por turno;
- ajustes de perda lançados no turno;
- carregamentos sem romaneio ou sem vídeo;
- posto descoberto no recebimento e na expedição.

**Por pessoa (só para o dono e para quem apura):**
- alertas procedentes ligados à pessoa nos últimos 30 dias, por gravidade;
- saída de arquivos acima do próprio padrão e do padrão da função;
- ajustes de perda pedidos ou aprovados, comparados à média de quem tem a mesma função;
- divergências de recebimento conferidas pela pessoa;
- acessos fora do horário;
- situação objetiva vinda do DP: aviso prévio, desligamento agendado, acesso a dado sensível;
- data do último evento e quanto cada item pesou.

**O que não entra, nunca:**
- vida financeira, padrão de consumo, dívidas ("vive acima do que ganha" é o sinal mais citado nas fraudes — 39% — mas é observação humana, não dado para sistema);
- saúde, atestado, afastamento médico;
- tempo de banheiro, pausas, tempo fora do setor;
- reclamação de salário, avaliação de desempenho, opinião, sindicato, religião, vida pessoal, redes sociais;
- tempo ativo no computador;
- idade, sexo, tempo de casa como "peso" (o tempo de casa aumenta o valor da perda nos estudos, mas usar isso contra a pessoa é discriminação).

**Regras de uso:**
- comparar a pessoa com ela mesma (8 semanas) e com quem tem a mesma função;
- o peso do evento cai com o tempo, mas o evento continua na lista;
- exige pelo menos um evento procedente para a pessoa aparecer; situação do DP sozinha não põe ninguém na fila;
- toda decisão é de uma pessoa, olhando o fato; o colaborador pode pedir revisão e explicação dos critérios.

---

## 5. Do alerta ao desfecho — e a prova preservada

O painel só **mostra o estado**. Cada passo acontece no sistema dono.

1. **Disparo.** O sistema dono (Visão, Sentinela ou Estoki) gera o alerta, com hora, local, regra e gravidade.
2. **Segundo sinal.** O Promo 360 procura, nos outros sistemas, um registro que confirme (janela de 24 horas). Achou: sobe um nível.
3. **Aviso.** Crítico: WhatsApp para o dono e para um substituto nomeado. Sem leitura em 10 min: liga para o substituto. Sem ninguém em 30 min: aciona a vigilância. Os demais: resumo das 8h. **Nunca em grupo.** O gestor da zona não recebe o alerta quando a zona é a dele e o alerta é cruzado (C01 a C18).
4. **Primeira olhada.** Alguém abre e marca: *em apuração*, *explicado* ou *falso*.
5. **Preservar a prova — antes de qualquer conversa.** Para todo alerta em apuração:
   - o trecho de vídeo (10 min antes e 10 depois, de todas as câmeras da zona) é separado e selado no "registro probatório" do Visão, com código de integridade e registro de quem acessou;
   - o registro do computador é travado no Sentinela (função "custódia da prova");
   - o lote, o ajuste e o romaneio ficam congelados no Estoki, com o histórico de quem mexeu.
   - Prazo: preservar em até 24 horas e sempre antes de vencer a guarda normal do vídeo.
6. **Apuração.** Por pessoa designada, que não seja do setor envolvido. Reconferência física. Ouvir o colaborador com respeito, sem exposição e sem pressão.
7. **Desfecho, um de quatro:** **confirmado** (furto ou fraude) · **erro de processo** (houve perda, não houve má-fé) · **descartado** (alarme falso) · **inconclusivo** (não dá para afirmar).
8. **Medida.** Correção do processo; medida disciplinar pelo DP; boletim de ocorrência e advogado quando confirmado. Nada automático.
9. **Retorno à regra.** Todo "descartado" e todo "inconclusivo" voltam para ajustar zona, horário ou limite. Toda perda que nenhum alerta pegou vira regra nova.

**O painel mostra:** o estado de cada alerta, quem é o responsável, dias parado, se a prova foi preservada e o desfecho. Vídeo, print e documento só abrem no sistema dono.

---

## 6. OKRs

**Objetivo 1 — Saber rápido.**
- Reduzir o tempo do fato até a descoberta para [SUA META] dias (mediana).
- Elevar para [SUA META]% as perdas confirmadas descobertas por alerta ou por inventário, e não por acaso ou reclamação.
- Manter as áreas-chave com câmera gravando em [SUA META]% do tempo.

**Objetivo 2 — Responder sempre.**
- Olhar todo alerta crítico em até [SUA META] minutos (limite inicial: 10).
- Fechar com desfecho [SUA META]% dos alertas em até [SUA META] dias úteis.
- Preservar a prova no prazo em 100% dos alertas em apuração.

**Objetivo 3 — Alerta em que se confia.**
- Elevar a procedência dos alertas críticos para [SUA META]%.
- Classificar [SUA META]% dos alertas (limite inicial: abaixo de 80% vira aviso).
- Manter os avisos críticos ao diretor em no máximo [SUA META] por dia.

**Objetivo 4 — Perder menos.**
- Reduzir a perda sem explicação para [SUA META]% do valor movimentado.
- Zerar baixas de estoque sem foto e sem segundo nome.
- Reconferir de surpresa [SUA META]% das cargas expedidas.
- Zerar pedidos formalizados sem aprovação do cliente localizável.

**Limites iniciais, ajustáveis (resumo):** fora do horário = 18h30–07h30 e fins de semana; pessoa em zona = 10 s; terceiro em zona interna = 2 min; veículo sem programação = 5 min; pedido conferido parado = 90 min; cópia em massa = 50 arquivos ou 200 MB em 1 h, ou 3× a própria média; exportação = 100 registros; reprovado sem destino = 5 dias úteis; sobra sem endereço = 2 dias úteis; amostra sem retorno = 15 dias; divergência repetida = 3 em 60 dias; custódia pendente = 4 h úteis; revisão de saída = 90 dias para trás; crítico sem leitura = 10 min.

---

## 7. Armadilhas e limites legais

### Armadilhas

1. **Zero alerta não é zero furto.** Nos estudos, só cerca de 2% das fraudes foram descobertas por vigilância e 3% por monitoramento automático de dados; 43% vieram de aviso de alguém (ACFE 2026). Câmera e agente não substituem canal de aviso, inventário e auditoria de surpresa.
2. **Alarme demais mata o alerta.** A detecção por movimento simples gera de 80% a 99% de avisos inúteis; com filtro de pessoa, zona, horário e tempo mínimo, o exemplo da pesquisa cai de 1.200 para cerca de 12 avisos por dia em 40 câmeras (Fora Soft). Operador que recebe centenas deixa de olhar. Por isso só o que tem zona + horário ou segundo sinal vai ao WhatsApp.
3. **Câmera e alarme veem quem arromba, não quem trabalha ali.** A maior parte da perda em depósito é interna e sai pela doca, em horário normal, com aparência de rotina (DC Velocity; Cisco-Eagle). Por isso o grupo "Cruzado" pesa mais que o "Físico".
4. **O desvio clássico não aciona nada.** Caixa acrescentada ao pedido depois da conferência, levada pelo motorista combinado. Só aparece com reconferência de surpresa, lacre do volume conferido e contato restrito entre motorista e equipe.
5. **Indício não é prova.** Regras de permanência, de objeto carregado e de "juntou e mandou" erram muito. Um estudo citado no painel Sentinela achou menos de 1 infrator real a cada 200 pessoas sinalizadas. Alerta abre apuração; não fundamenta punição.
6. **Acusar sem prova custa caro.** O TST fixou que justa causa por improbidade não comprovada gera dano moral sem precisar provar o dano (Tema 62 — ver quadro). Antes de qualquer medida: prova preservada, apuração por terceiro, advogado.
7. **Prova mal guardada não serve.** Vídeo sem registro de quando, como e por quem foi extraído, ou só o print, pode ser recusado. Hoje o Visão tem a função de selo, mas não tem mídia guardada: na prática, ainda não existe prova de vídeo.
8. **Limite fixo é fácil de driblar; padrão da pessoa não.** Quem copia 49 arquivos por dia passa por baixo de "50". Por isso cada regra de volume tem também a comparação com a própria média.
9. **A janela de saída começa antes do aviso.** A maior parte da retirada de dados acontece semanas antes de a pessoa comunicar a saída (item 9). Alertar só depois do aviso prévio chega tarde; daí a revisão dos 90 dias anteriores.
10. **Pontuação por pessoa vira lista negra.** Vendas e arte movimentam arquivo o dia todo; expedição mexe em carga o dia todo. Sem comparar com a função, o sistema aponta quem trabalha mais.
11. **Senha emprestada apaga a autoria.** Com login compartilhado na expedição ou no estoque, todo alerta por pessoa aponta o inocente.
12. **Perda sem explicação mistura erro e furto.** No varejo brasileiro, a quebra operacional é a maior causa isolada de perda, à frente do furto (Abrappe). Tratar toda diferença como furto envenena o ambiente e esconde o processo ruim.
13. **Meta de "zero perda" faz a perda sumir do registro.** Se a baixa por quebra vira problema para quem lança, ela deixa de ser lançada. O número cai e o estoque continua errado.

### Limites legais no Brasil

| Tema | O que a fonte diz | Fonte e grau de conferência | Efeito no painel |
|---|---|---|---|
| Registro de tela e de teclas | O guia da ANPD sobre legítimo interesse traz o "Exemplo 7": empresa que usa software que rastreia o empregado, com webcam e registro de tudo o que é digitado, para medir produtividade e achar compartilhamento indevido. Conclusão do guia: interfere de forma excessiva e desproporcional; não é admissível pelo legítimo interesse, **mesmo se informado antes** | **Lido no texto do guia** (págs. 24–25), em cópia hospedada fora do site da ANPD | Os alertas I01 a I14 usam **eventos** (cópia, envio, exportação, acesso), não leitura de teclas nem de tela. Tela e teclas só entram numa apuração já aberta — **advogado** |
| Dado sensível | O mesmo guia: legítimo interesse não vale para dado sensível | Lido no texto do guia | Reconhecimento facial precisa de outra base — **advogado** |
| Reconhecimento facial | Biometria é dado sensível; a ANPD abriu consulta sobre o tema e, em caso de frequência escolar, mandou suspender por falta de necessidade e proporcionalidade | Resultado de busca (notas técnicas da ANPD não lidas). NÃO VERIFICADO no texto original | F05, F12 e C12 têm versão **sem rosto** (contagem na zona, colete, crachá). A versão com rosto fica desligada até parecer do **advogado** |
| Revista de bolsas | Tema 58 do TST (Tribunal Pleno, 24/02/2025, RRAg-0020444-44.2022.5.04.0811): revista "meramente visual", "de forma impessoal, geral, sem contato físico" e sem situação "humilhante ou vexatória" não gera dano moral | Notícia da CNI e notícia do site do TST sobre caso anterior (RR-1391-58.2014.5.05.0026). Acórdão do Tema 58 não abriu. NÃO VERIFICADO no texto original | Se adotar: visual, para todos, sem tocar, sem escolher pessoa. **Nunca** por causa de um alerta contra alguém — **advogado** |
| Revista íntima | Lei 13.271/2016 proíbe revista íntima de funcionárias; multa de R$ 20 mil, em dobro na reincidência. A CLT já vedava (art. 373-A, VI) | Comentários jurídicos. NÃO VERIFICADO no texto da lei | Fora de qualquer procedimento |
| Câmeras: onde não pode | TST condena câmera em banheiro e vestiário, mesmo com a justificativa de furto; admite em área comum, copa e refeitório quando os empregados sabem e não há abuso | Notícias jurídicas (já citadas no painel Visão). NÃO VERIFICADO nos acórdãos | Nenhuma zona em banheiro ou vestiário. Câmera escondida: não usar sem **advogado** (a pesquisa não achou decisão que a autorize) |
| Dever de informar | Empregado deve saber que há câmera, onde e para quê; acesso, guarda e descarte em política escrita | Artigo jurídico (Migalhas, 2022), que cita RR-21162-51.2015.5.04.0014. NÃO VERIFICADO no acórdão | O termo de ciência (RN-36) precisa citar **prevenção de furto e de vazamento** como finalidade |
| Acusar sem prova | Tema 62 do TST: justa causa por improbidade revertida por falta de prova gera dano moral presumido | Notícia (Migalhas, 02/09/2025, RRAg-756-81.2019.5.11.0011, R$ 5 mil) e resultado de busca. NÃO VERIFICADO no acórdão | Desfecho "inconclusivo" existe para isso. Nenhuma medida sem prova preservada — **advogado** |
| Imagem como prova | Tribunais regionais mantêm justa causa com imagem nítida e íntegra; derrubam quando a imagem não mostra a conduta ou a prova é ilícita | Resultado de busca (notícias). NÃO VERIFICADO | A câmera precisa mostrar o ato, não só a pessoa no local |
| Guarda e integridade da prova | Não há regra trabalhista própria; usa-se por analogia a cadeia de custódia do processo penal (CPP, art. 158-A) e a norma ABNT ISO/IEC 27037. Print sozinho foi recusado (TRT-8, ROT 0000130-82.2024.5.08.0007) | Artigo jurídico (Migalhas, 2024). NÃO VERIFICADO nas decisões | Passo 5 do fluxo: selo, data, autor, acessos registrados |
| Prazo de guarda do vídeo | Não há prazo legal único; 30 dias é costume de mercado; a LGPD manda guardar só o necessário | Resultado de busca (blogs e guia universitário). NÃO VERIFICADO | Política escrita: prazo normal + preservação só do trecho em apuração |
| Pontuação por pessoa | LGPD, art. 20: direito de pedir revisão de decisão tomada só por sistema, inclusive perfil profissional, e de saber os critérios | Artigo de escritório (Machado Meyer). NÃO VERIFICADO no texto da lei | Componentes abertos, decisão humana registrada, sem dado de saúde ou vida pessoal |
| Apuração interna | Ouvir o empregado sem coação; há condenação por interrogatório com ameaça | Resultado de busca. NÃO VERIFICADO | Roteiro de apuração escrito — **advogado** |

**Vai ao advogado antes de ligar:** (1) base legal dos alertas de computador e o texto do termo de ciência; (2) reconhecimento facial para saber quem entrou em zona; (3) revista visual e autorização de saída de material; (4) roteiro de apuração e de entrevista; (5) política de guarda e de preservação de vídeo; (6) uso de tela e teclas só em apuração aberta; (7) quando registrar boletim de ocorrência; (8) câmera na doca apontada para veículos e motoristas de terceiros (aviso e contrato com transportadoras).

---

## 8. O que cada sistema dono precisa construir

**Visão**
- Guardar vídeo de verdade (hoje não há mídia armazenada) e ligar o selo de prova ao trecho de cada alerta.
- Agenda de zona armada por horário, lendo expediente e feriados do DP.
- Lista de exceções por escala (hora extra, limpeza, vigilância).
- Zonas novas: Box de saída, porta de pedestres, descarte, área de alto valor.
- Sinal de doca e portão aberto (sensor ou regra de imagem).
- Contagem de pessoas por zona sem identificar rosto.
- Listas de placas vindas do Singu (transportadoras, fornecedores) e do DP (colaboradores).
- Classificação obrigatória de cada alerta (procedente, falso, inconclusivo) e o motivo.
- Ler a programação de coletas (Loggi) e de recebimentos e romaneios (Estoki).
- Publicar os alertas e os desfechos para o Promo 360; trava do termo de ciência.

**Sentinela**
- Cadastrar as regras de saída de arquivo (hoje não há regra cadastrada) com limite fixo **e** comparação com a média da pessoa e da função.
- Distinguir conta de nuvem e de e-mail pessoal da corporativa.
- Sequência de eventos (dispositivo novo + cópia; pico de download + saída).
- Usar a data de desligamento e o aviso prévio que chegam do DP: janela de saída e revisão de 90 dias.
- Travar o registro em apuração (custódia) e registrar quem consultou.
- Lista de quem tem acesso sensível (carteira, preços, financeiro), vinda dos sistemas donos.
- Publicar alertas e desfechos para o Promo 360; trava do termo de ciência.

**Estoki**
- Conferência cega (o conferente não vê a quantidade esperada) e avaria por volume gravada.
- Ajuste de perda com foto e segundo nome obrigatórios; impedir que a mesma pessoa peça e aprove.
- Fazer o ciclo de inventário gerar as contagens; recontagem por outra pessoa.
- Destino obrigatório para reprovado, sobra e amostra; cadastro de amostra com aprovação e retorno.
- Reconferência de surpresa na doca, com resultado registrado.
- Saída e retorno da gravação e do manuseio; passagem entre setores por leitura de código.
- Chave do pedido do Champions e da compra do Supply em cada lote e romaneio.
- Hora de cada lançamento e quem lançou, publicados para cruzar com ponto e câmera.
- Romaneio abrindo a coleta no Loggi.

**Departamento Pessoal**
- Porta de saída com: jornada e ponto do dia, férias, afastamento, aviso prévio, desligamento agendado e data de desligamento.
- Escala de hora extra e de plantão.
- Revogação de acessos no dia do desligamento (Central de Acessos).
- Termo de ciência com a finalidade "prevenção de furto e de vazamento".

**Champions, Singu, Gifts**
- Trilha de exportação, de consulta em massa e de alteração de cadastro, por usuário.
- Aprovação do cliente ligada ao pedido (e-mail ou registro da conversa).
- Data em que a comissão fica firme e cancelamentos posteriores.

**Finance, Supply, Loggi, Fast**
- Finance: nota por pedido; alteração de dados bancários de fornecedor; valor recuperado.
- Supply: compra emitida por pedido.
- Loggi/Lalamove: programação de coletas e toda corrida ligada a pedido ou a motivo.
- Fast: peças perdidas por lote, com causa e destino.

**Todos:** login individual (sem senha compartilhada) e chave comum de pedido e de colaborador.

---

## 9. Referências de mercado e fontes

Referências externas — **não são metas**.

**Fraude interna (ACFE, *Occupational Fraud 2026: A Report to the Nations* — 2.402 casos, 143 países; lido no relatório original)**
- Perda mediana por caso: US$ 104 mil. Duração mediana até descobrir: 12 meses. Estimativa de 5% da receita perdida por ano.
- Descoberta em até 6 meses: perda mediana de US$ 40 mil; mais de 5 anos: acima de US$ 1,1 milhão.
- Como foi descoberta: aviso de alguém 43%; auditoria interna 15%; revisão da gestão 13%; por acaso 4%; monitoramento automático de dados 3%; vigilância 2%.
- Vigilância e monitoramento descobrem pouco, mas mais rápido e mais barato: 6 meses e perda mediana de US$ 66 mil (vigilância), contra 24 meses e US$ 500 mil quando quem avisa é a polícia.
- Quem avisa: empregados 55%, clientes 21%, fornecedores 11%.
- Furto de bens (não dinheiro) é o tipo mais comum: 23% dos casos, perda mediana de US$ 75 mil.
- Empresas com menos de 100 empregados têm a maior perda mediana: US$ 126 mil. Só 24% delas têm canal de aviso (85% nas maiores); 16% fazem auditoria de surpresa.
- Com controle × sem controle (perda mediana): revisão da gestão US$ 84 mil × 186 mil; monitoramento de dados US$ 70 mil × 150 mil; auditoria de surpresa US$ 74 mil × 149 mil; rodízio de função ou férias obrigatórias US$ 65 mil × 128 mil. Auditoria de surpresa: 8 × 16 meses até descobrir.
- Três ou mais pessoas combinadas: perda mediana de US$ 324 mil, contra US$ 55 mil de uma só.
- 84% mostraram ao menos um sinal de comportamento; o mais comum, viver acima do que ganha (39%). 45% tinham problema recente com a empresa (avaliação ruim, medo de demissão, aumento negado).
- Por área: vendas 10% dos casos (perda mediana US$ 110 mil); armazém e estoque 3% (US$ 117 mil). Tempo de casa: menos de 1 ano US$ 50 mil; mais de 10 anos US$ 200 mil.
- Mais da metade dos casos: falta de controle ou controle ignorado.

**Perdas no varejo brasileiro (Abrappe/KPMG, página lida)**
- Índice médio de perdas: 1,51% (ano-base 2024), antes 1,57%; R$ 36,5 bilhões; 179 empresas.
- Cerca de 70% das perdas ligadas a quebra operacional, furto interno e externo e erro de inventário. Uso de análise de vídeo: 35,2% das empresas; inteligência artificial: 13,18%.
- *Visto só em resultado de busca:* quebra operacional 33,28% e furto interno 7,96% das perdas; edição seguinte (com outra consultoria) 1,65% e R$ 42,1 bilhões em 2025. É varejo, não depósito: serve de ordem de grandeza.
- *Varejo dos EUA (NRF, visto só em resultado de busca):* perda de 1,6% das vendas em 2022; furto externo 36%, furto interno 29%, falha de processo 27%.

**Depósito e doca (páginas lidas)**
- Pedido conferido fica 90 minutos ou mais parado na doca; o desvio típico é acrescentar caixas depois da conferência, com motorista combinado. Controles: área de espera separada para motorista, volume lacrado, reconferência imprevisível, gaiola para item de valor (Cisco-Eagle).
- Alarme, vigia e câmera miram arrombamento, não desvio interno; auditoria de surpresa no carregamento e canal de aviso externo e sigiloso são os controles citados (DC Velocity).
- *Visto só em resultado de busca:* acuracidade de estoque de 99% ou mais como padrão dos melhores; canal de aviso com mais de 90% de ligações confirmadas (fonte de consultoria).

**Análise de vídeo (páginas lidas)**
- Movimento simples: 80% a 99% de avisos inúteis. Filtro por tipo de objeto corta cerca de 90%. Exemplo: 1.200 → 120 → 12 avisos por dia em 40 câmeras, com filtro de pessoa, zona, horário e tempo mínimo (Fora Soft).
- Mesmo sistema, limite de confiança diferente: de 92% de eventos pegos com 38% de acerto a 45% de eventos pegos com 93% de acerto. Não usar o padrão de fábrica (Fora Soft).
- Cruzamento de linha e zona são as regras mais confiáveis; permanência depende do tempo escolhido; objeto parado é a mais difícil (Fora Soft).
- Operador perde até 45% do que passa na tela depois de 12 minutos e até 95% depois de 22 (citado por Fora Soft).
- Mais de 90% das notificações de muitos sistemas são falsas; verificação visual antes do acionamento reduziu atendimentos em 86% em um estudo de cidade americana (citados por Spot AI — fornecedor).
- Mais de 98% dos sinais de alarme são falsos; norma americana classifica o alarme de 0 (nada) a 4 (pessoa com ameaça à vida) (citado por Ambient.ai — fornecedor).

**Saída de informação (páginas lidas)**
- Cerca de 70% de quem levou informação da empresa fez isso nos 30 dias em torno do pedido de demissão; regra sugerida: remetente em saída + destino fora da empresa + volume diário acima do limite (SEI/CERT, estudo de 2012).
- Em 58.314 pessoas que saíram do emprego, 2% levaram dados contra a política; desses arquivos, 94% saíram nos últimos 91 dias, 74% nos últimos 28 e 49% nos últimos 14. Olhar só 14 dias para trás perde metade (Netskope, 2023 — só nuvem).
- Dado mais levado: de clientes, 44,6% (Cyberhaven — fornecedor).
- *Visto só em resultado de busca:* +83% de incidentes nas duas semanas antes do pedido de demissão; canais: nuvem pessoal 27,5%, e-mail pessoal 18,7% (Cyberhaven); pendrive 42% e nuvem 37% dos eventos (Code42).
- Comportamento: linha de base de 90 dias, comparação com a função, exigir mais de um sinal antes de alertar (Sumo Logic — fornecedor).

**Fraude de vendas (página lida)**
- Formas: venda inventada com cliente real ou falso, venda inflada, comissão alterada, combinação com cliente. Sinais: comissão que não acompanha a receita, vendedor muito acima dos pares, pagamento sem documento. Controle: conferir a venda antes de pagar e confirmar com o cliente como pesquisa de satisfação (Porte Brown).

**Roubo de carga (página lida)**
- Estado de São Paulo: 3.470 ocorrências em 2025; Brasil: 8.570, prejuízo direto perto de R$ 900 milhões (NTC&Logística, divulgado pelo SETCESP). Mede roubo em trânsito, não desvio interno.

### Fontes

**Volume:** 42 buscas feitas (mais 8 tentativas em outra ferramenta, que estava desconectada). 25 páginas ou documentos lidos. 11 leituras falharam (bloqueio, página sem conteúdo ou arquivo ilegível).

**Lidas (25):**
- https://mn.gov/mmb-stat/documents/internal-control/fraud-awareness-week/2026-ACFE-report-to-the-nations.pdf (relatório original, 108 págs.; lidas as págs. 4–5, 15–17, 24–29, 39–43, 67–70)
- https://www.acfe.com/about-the-acfe/newsroom-for-media/press-releases/press-release-detail?s=report-to-the-&
- https://tce.pb.gov.br/wp-content/uploads/2025/03/guia_legitimo_interesse.pdf (cópia do guia da ANPD; lido o Exemplo 7, págs. 24–25)
- https://kpmg.com/br/pt/insights/2026/01/pesquisa-abrappe.html
- https://www.cisco-eagle.com/blog/2009/05/25/staged-shipments-at-risk-for-pilferage/ (fornecedor)
- https://dcvelocity.com/articles/23822-the-seven-deadly-sins-of-dc-security
- https://www.forasoft.com/learn/video-surveillance/articles-vms/tuning-analytics-false-alarms-accuracy (fornecedor)
- https://www.forasoft.com/learn/video-surveillance/articles-vms/behavioral-analytics-loitering-intrusion-zones (fornecedor)
- https://www.spot.ai/blog/reduce-false-positives-security-video-ai (fornecedor)
- https://www.ambient.ai/learn/video-alarm-verification (fornecedor)
- https://www.sei.cmu.edu/blog/developing-controls-to-prevent-theft-of-intellectual-property
- https://threatlabs.netskope.com/blog/2023/05/insider-threats-packing-their-bags-with-corporate-data (fornecedor)
- https://www.cyberhaven.com/blog/10-most-common-forms-of-company-data-employees-steal-or-expose (fornecedor)
- https://www.sumologic.com/blog/ueba-siem-use-cases-insider-threat (fornecedor)
- https://portebrown.com/newsblog-archive/commission-fraud-salespeople-getting-paid-more-than-theyve-earned
- https://www.deloitte.com/us/en/services/audit-assurance/blogs/accounting-finance/control-considerations-for-inventory-management.html
- https://www.senior.com.br/blog/auditoria-de-estoque (fornecedor)
- https://setcesp.org.br/noticias/sao-paulo-registra-3-470-roubos-de-carga-em-2025-transporte-redobra-atencao/
- https://conexaotrabalho.portaldaindustria.com.br/noticias/detalhe/trabalhista/-geral/tst-fixa-tese-vinculante-na-qual-reafirma-que-revista-visual-impessoal-em-pertences-de-empregados-nao-gera-dano-moral/
- https://www.tst.jus.br/web/guest/-/afastada-condena%C3%A7%C3%A3o-de-hipermercado-por-revista-de-pertences-sem-contato-f%C3%ADsico
- https://www.migalhas.com.br/quentes/439156/tst-empresa-indenizara-agente-acusado-de-facilitar-celular-em-prisao
- https://www.migalhas.com.br/coluna/direito-por-elas/440893/integridade-e-a-autenticidade-da-prova-digital-no-processo-do-trabalho
- https://www.migalhas.com.br/depeso/365775/uso-de-cameras-para-monitoramento-do-ambiente-de-trabalho-e-a-lgpd
- https://www.machadomeyer.com.br/pt/inteligencia-juridica/publicacoes-ij/trabalhista-ij/implicacoes-dos-algoritmos-nas-relacoes-de-trabalho-apos-a-lgpd
- https://www.kiteworks.com/cybersecurity-risk-management/hidden-enemy-within-decoding-the-2025-ponemon-institute-report-on-insider-threats/ (lida; tratava de outro relatório, não usada)

**Vistas só no resultado da busca (não lidas, bloqueadas ou ilegíveis):**
- https://portal.trt3.jus.br/internet/jurisprudencia/incidentes-suscitados-irr-iac-arginc-tst/downloads/tema-58-acordao-tst-rrag-0020444-44-2022-5-04-0811.pdf (acórdão do Tema 58 — bloqueado)
- https://portal.trt3.jus.br/internet/jurisprudencia/incidentes-suscitados-irr-iac-arginc-tst/downloads/tema-62-acordao-tst-rrag-0000761-75-2023-5-05-0611.pdf (acórdão do Tema 62 — não lido)
- https://www.inboundlogistics.com/cms/article/inventory-theft-is-your-company-easy-prey/ (bloqueada)
- https://www.foodlogistics.com/safety/cargo-theft/article/10316290/danbee-investigations-inside-job (bloqueada)
- https://www.inddist.com/operations/article/22131856/tackling-distribution-and-fulfillment-center-loss-prevention (bloqueada)
- https://www.asisonline.org/security-management-magazine/articles/2026/04/warehouse-and-distribution-center-security/modern-warehouse/ (bloqueada)
- https://www.darkreading.com/cyber-risk/60-of-insider-threats-involve-employees-planning-to-leave (bloqueada)
- https://static.abras.com.br/pdf/eficiencia-operacional/guias-praticos-inventarios.pdf (ilegível)
- https://anchin.com/wp-content/uploads/2024/08/2024-ACFE-Occupational-Fraud-Report.pdf (baixado, não usado; vale a edição 2026)
- https://centraldovarejo.com.br/prevencao-de-perdas-registra-queda-percentual-no-varejo-mas-prejuizo-financeiro-alcanca-r-365-bilhoes/
- https://gironews.com/negocios/varejo-brasileiro-registra-r-421-bilhoes-em-perdas-no-ano-de-2025/
- https://www.retaildive.com/news/retail-shrink-theft-changed-little-in-2022/694844/
- https://cyberhaven.com/2022-insider-risk-report
- https://www.csoonline.com/article/3673260/one-in-10-employees-leaks-sensitive-company-data-every-6-months-report.html
- https://www.mecalux.com/blog/inventory-accuracy
- https://www.gov.br/participamaisbrasil/ts-dados-biometricos
- https://www.conjur.com.br/2018-jul-29/revista-visual-indiscriminada-bolsa-empregado-nao-gera-dano/
- https://www.dizerodireito.com.br/2016/04/lei-132712016-proibe-revista-intima-de.html
- https://www.trt4.jus.br/portais/trt4/modulos/noticias/50777782
- https://www.conjur.com.br/2025-dez-17/prova-digital-dispensa-pericia-se-for-de-facil-interpretacao-decide-tj-sp/
- https://www.ufrgs.br/proprivacidade/videomonitoramento
- https://ponemon.dtexsystems.com
- https://knowledge.keenfinity-group.com/video-systems/article/how-to-benchmark-video-analytics-and-evaluate-vide
- https://techdocs.genetec.com/r/en-US/KiwiVisionTM-User-Guide-for-Security-Center-5.12.0.0/Best-practices-for-intrusion-detection-analytics
- https://bdjur.stj.jus.br/jspui/bitstream/2011/181720/investigacao_interna_corporativa_zaclis.pdf
- https://www.migalhas.com.br/quentes/451265/trabalhador-acusado-de-furto-e-ameacado-com-arma-recebera-r-50-mil

**Não confirmado e por isso não afirmado:** percentual de furtos internos em depósitos no Brasil; taxa de acerto de contagem de volumes por câmera (só há afirmação de fornecedor); prazo de guarda de vídeo exigido por norma de segurança de carga; decisão brasileira sobre câmera escondida para apurar furto.
