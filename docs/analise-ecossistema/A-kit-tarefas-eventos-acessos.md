# Frente A — Kit de tarefas, eventos e acessos (`Promo_Tarefas_Integra-o_Sistemas`)

Análise de 23/12/2026. Kit na versão **0.19.31** (`VERSION`; último commit `2b46ee7`, 22/12/2026).
Somente leitura. Nenhum banco consultado, nenhum check ou teste executado: tudo abaixo vem do texto do repositório.

Convenções:
- **"O material diz"** = está escrito no arquivo citado. **"Inferência"** = conclusão minha a partir do material.
- Caminhos do kit são relativos a `/home/joaquim_ataides/projetos/Promo_Tarefas_Integra-o_Sistemas/`.
- `MELHORIAS` = `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md`.
- Contratos de evento (`contratos/eventos/<tipo>/v<n>.json`) foram lidos por extração de campos; a citação é por arquivo e campo, sem número de linha.
- Estado: **[CONSTRUÍDO]** = existe no kit (código ou SQL). **[PARCIAL]** = existe contrato ou tabela, mas falta peça. **[A CONSTRUIR]** = não existe no kit. "Construído no kit" não prova que está ligado em cada sistema — isso não foi verificado.

---

## 1. Respostas a perguntas em aberto

### 1.1 Perguntas Q (seção 5 de `MELHORIAS`, linhas 224–235)

| Pergunta | O kit responde? | O que o material diz | Evidência |
|---|---|---|---|
| **Q23** Estoque | Em parte | Há 5 eventos do Estoki: `ocorrencia.aberta`, `triagem.ok`, `recebimento.conferido`, `romaneio.pronto` e (destino) `coleta.realizada`. Dão reprovação/divergência, tempo chegada→conferência→triagem. Não há evento de saldo, contagem, endereço, amostra, quarentena. | `contratos/registro.json:218,501,641,370,86` |
| **Q24** Gravação | Em parte | Só `gravacao.concluida` (quantidade, **refugo**, `concluido_em`) e `manuseio.concluido`. Não há evento de início, fila, máquina, parada, causa do erro, operador. | `contratos/registro.json:172,195`; contrato `gravacao.concluida/v1.json` (campos `quantidade`, `refugo`) |
| **Q25** Logística | Em parte | Loggi publica `pedido.despachado`, `pedido.entregue`, `frete_final.apurado`, `despacho.data_confirmada`, `coleta.realizada`. **Lalamove não é dono de nenhum evento.** Não há evento de tentativa de entrega, avaria, extravio, rastreio parado. | `contratos/registro.json:334,346,561,585,86` |
| **Q27** Sentinela e Visão | Não | Nenhum contrato tem Sentinela ou Visão como dono ou destino. Não encontrado. | `contratos/registro.json` (63 entradas, nenhuma com esses nomes) |
| **Q28** Sistemas | Em parte | O kit traz a saúde da fila de integração por sistema: view `evento_fila_saude` (pendentes, com erro, mortos, sem destino, **idade em minutos**), view `evento_fila_motivos`, `promo_tarefas_agenda_saude()` (jobs agendados e último status) e `vw_chaves_sem_dono`. Tudo só para `service_role`; **não há evento** que leve isso para fora. | `sql/promo_eventos_modelo.sql:805-817,828-849,857-872`; `sql/promo_tarefas_modelo.sql:4248-4281`; `sql/modelo_chaves_mestras.sql:158` |
| **Q36** Previsões | Não | Não encontrado. Fator X aparece só como destino de `pedido.formalizado` e `pedido.cancelado`. | `contratos/registro.json:525,301` |
| **Q40** Como medir produtividade | Em parte | Para tarefas o kit já mede, no dono: atraso em **horas úteis** na conclusão (0 = no prazo), dias úteis de atraso por dia, tempo gasto (cronômetro), estimativa, reabertura. Regra de pontos: tarefa "própria" (criada pela pessoa para si) não pontua; só "regra" e "atribuída". | `sql/promo_tarefas_modelo.sql:1130-1150,1386-1398,867-870,1055-1066`; `README.md:97` |
| **Q41** Comparação entre pessoas | Não | Não encontrado no kit. Observação: o painel de KPIs do quadro é individual ("minhas tarefas"), sem ranking. | `src/hooks/tasks/workItemAggregates.ts:21-35` |
| **Q42** O que o cruzamento mostra | Em parte | Para a trilha "tarefa" da linha do dia existem `iniciada_em`, `concluida_em`, `cronometro_iniciado_em` e o histórico `tarefa_eventos` (com hora e autor). Só no banco de cada sistema; não saem por evento. | `sql/promo_tarefas_modelo.sql:980-1033,1157-1195` |
| **Q45** Frete externo × interno | Em parte | Os contratos usam outro par de palavras: `tipo_coleta` = `interna` \| `externa` (coleta de compra). Para a entrega só há transportadora (`singu_transportadora_id`). "Frete interno de veículo próprio" não aparece. | contrato `compra.coleta_autorizada/v1.json` (`tipo_coleta`); `frete_final.apurado/v1.json` |
| **Q46** Dono do frete interno | Não | Não encontrado. Nenhum evento registra saída de veículo próprio. | `contratos/registro.json` |
| **Q47** Piso de margem | Não (valor) | O kit não traz número de piso. Traz o **mecanismo**: exceção comercial de frete ou prazo pedida no Gifts e decidida no Champions (decisão de 15/12/2026). | `README.md:88`; contratos `excecao_comercial.solicitada/v1.json`, `excecao_comercial.decidida/v1.json` |
| **Q48** Rateio do frete entre itens | Não | O frete final é **por pedido** (`champions_pedido_id`), sem quebra por item. Regra de rateio: não encontrada. | contrato `frete_final.apurado/v1.json` |
| **Q50** Quem entra na administração | Em parte | O molde do kit: quem configura é o coordenador do time (chefe de alguém do departamento) **ou** quem tem papel listado em `tarefa_config` — lista vazia = ninguém (fecha por padrão). O dono liga papel sem mexer no banco. Mesmo molde serve para o Promo 360 (inferência). | `sql/promo_tarefas_modelo.sql:2829-2866,3601-3628,3746-3749` |

### 1.2 Itens da seção 6 "Não verificado" (`MELHORIAS` linhas 243–249)

| Item | O material responde? | Evidência |
|---|---|---|
| Se cada sistema registra os campos que os indicadores exigem (causa do erro e tempo padrão no Fast; classificação de alerta no Sentinela/Visão) | **Não para o Fast:** o evento `gravacao.concluida` não leva causa do erro, tempo padrão nem operador. Sentinela/Visão: sem contrato. Continua NÃO VERIFICADO no banco de cada sistema. | contrato `gravacao.concluida/v1.json` |
| Custo mensal de hospedagem e IA | Não encontrado. | — |
| Câmeras por posto | Não encontrado. | — |
| Onde nascem motivo de perda, revisões de layout e data do evento do cliente | **Parcial.** Revisão de arte: a chave de `os.fechada` é `os:{id}:v{ciclo}` → cada ciclo é uma rodada (dono: Promo Design, não Gifts). Motivo de perda de **orçamento**: não encontrado em nenhum contrato (existe motivo de cancelamento de **pedido** e de **tarefa**). **Data do evento do cliente: não encontrada em nenhum contrato**; o que existe é `entrega_prometida_ate` e `dias_uteis_prometidos`. | `contratos/registro.json:250-262`; contratos `pedido.cancelado/v1.json` (`motivo`), `pedido.prazo_iniciado/v1.json` |
| Referência de mercado para brindes | Não encontrado. | — |
| Limites iniciais de alerta são propostas | O kit traz limites **decididos** que podem substituir propostas: ver seção 2. | `docs/dias-uteis.md:3-11`; `src/hooks/tasks/prazoUtil.ts:116-128` |
| Documento só no disco | Sem relação com o kit. | — |

### 1.3 Itens da seção 4 "Pontos legais" (`MELHORIAS` linhas 201–218)

| Ponto | O material responde? | Evidência |
|---|---|---|
| Termo de ciência | Não encontrado no kit. | — |
| Reconhecimento facial | Não encontrado. | — |
| Tempo fora do setor por pessoa | Não encontrado. | — |
| Motivo do atestado | **Reforça a cautela:** os eventos `colaborador.*` **não levam** CPF, salário, endereço, telefone, ponto, falta nem atestado. Só nome, e-mail corporativo, situação (`ativo`, `ferias`, `afastado`, `desligado`, `admissao`), cargo, departamento, chefe. O painel recebe "afastado", nunca o motivo. | contratos `colaborador.criado/atualizado/desligado/v1.json` |
| Leitura de e-mail corporativo | Parcial: a venda só fecha por e-mail e o evento leva o `email_corporativo` e o `meio` (`email_link`, `email_resposta`, `email_anexado`), sem o texto. | `README.md:81`; contrato `pedido.formalizado/v1.json` |
| Captura de tela e teclas (Sentinela) | Não encontrado. | — |
| WhatsApp pessoal | Parcial: `cliente.respondeu` leva só hora e canal, **sem o texto** da mensagem. | contrato `cliente.respondeu/v1.json` |
| Gravação e resumo de ligações | Parcial: `ligacao.registrada` leva status, direção, duração e agente; não leva gravação nem transcrição. | contrato `ligacao.registrada/v1.json` |
| Cobrança fora do expediente | **Responde em parte:** a varredura de atraso só roda em dia útil às 08:15 (seg–sex; feriado não publica). Aviso de robô só sai com modelo de texto **aprovado**, e quem aprova é papel que o dono liga. Não há trava de horário no envio do aviso em si. | `sql/promo_tarefas_modelo.sql:1433-1436,1486-1497,3952-3956,3601-3628` |
| Base legal do monitoramento | Não encontrado. | — |
| Acesso fora do horário | Não encontrado (o kit não registra login). | `sql/promo_acessos_modelo.sql:170-182` |
| Avaria/prescrição no transporte, impostos, pagamento dividido | Não encontrado. | — |

---

## 2. Regras e decisões do dono que o painel precisa obedecer

| # | Regra (número exato) | Onde está | Efeito no Promo 360 |
|---|---|---|---|
| R1 | **Régua única de tempo útil** (decisão do dono, 14/12/2026): expediente **08:00–18:00**, **segunda a sexta**, fuso **America/Sao_Paulo**. Vale para prazo e para tempo de resposta. | `docs/dias-uteis.md:3-11`; `sql/promo_tarefas_modelo.sql:210-265` | Todo "dias úteis" / "horas úteis" do painel usa esta régua, não uma própria. |
| R2 | **Dono do calendário = DP V3** (DD-89). Feriado nacional, estadual e municipal; sem local = calendário da empresa. | `docs/dias-uteis.md:15-23`; contrato `calendario.feriado.criado/v1.json` (`origem`, `uf`, `cidade`) | O painel espelha feriados do DP; não cadastra feriado. |
| R3 | **Espelho de feriados vazio = conta horas corridas** (só na função de prazo). | `docs/dias-uteis.md:64`; `sql/promo_tarefas_modelo.sql:237-239`; `README.md:68` | Sem carga inicial de feriados, todo indicador de prazo sai errado sem avisar. |
| R4 | **Atraso é medido no dono** e chega pronto (`atraso_horas_uteis`, 2 casas). "O consumidor não recalcula." 0 = no prazo; ausente = tarefa sem prazo. | `sql/promo_tarefas_modelo.sql:1131-1140` | "% no prazo" = concluídas com atraso 0 ÷ concluídas **com prazo**. Tarefa sem prazo fica fora da conta (e aparece à parte). |
| R5 | **Atraso diário:** um evento por tarefa por dia útil, às **08:15** (seg–sex). Venceu depois das 08:00 → só conta a partir do dia útil seguinte, com 1. | `sql/promo_tarefas_modelo.sql:1386-1398,1495` | "Atrasadas hoje" tem foto às 08:15, não ao minuto. |
| R6 | **Prazo só muda por quem criou ou pelo chefe** (regra 0.15.1). | `sql/promo_tarefas_modelo.sql:100-120` | Mudança de prazo é sinal a mostrar, não ruído. |
| R7 | **Nada se apaga.** Cancelar exige motivo de **lista fechada** do quadro (padrão: Valor, Prazo, Atendimento, Desistiu). Concluir tarefa de regra exige resultado escrito. | `README.md:58,62`; `sql/promo_tarefas_modelo.sql:1242-1283` | O painel pode contar motivo de cancelamento por categoria. |
| R8 | **Limite de 3 tarefas "Fazendo" por pessoa** (padrão da tela); limite por coluna e por pessoa configurável por quadro. Aviso em "A fazer" acima de 15 e "Aguardando" acima de 5. | `src/hooks/tasks/workItem.types.ts:63-70`; `sql/promo_tarefas_modelo.sql:1310-1375` | Conflita com o alerta "pessoa com mais de 10 tarefas abertas" só na aparência (ver seção 5). |
| R9 | **Régua "toda tarefa com prazo"** (manual 5.11): hoje e 1 dia vencido → coordenador; **2 dias** vencido em diante → coordenador **e direção**; faixas de +3, +10, +15, +30 dias. Dias de calendário; "se pula fim de semana: NÃO VERIFICADO com o dono". | `src/hooks/tasks/prazoUtil.ts:104-128` | Já existe regra de quando a direção é avisada. Diverge do alerta do painel Pessoas (5 dias) — ver seção 5. |
| R10 | **Cor do cartão por prazo:** vencido = crítico; vence em até **2 dias de expediente** = atenção; sem prazo: 2 dias de idade = atenção, 3 = crítico. | `src/hooks/tasks/prazoUtil.ts:23-26,43-61` | Mesma régua para o semáforo de tarefas. |
| R11 | **Papel vago e robô parado:** prazo de **4 horas úteis** para o coordenador. Robô: nova tentativa em 30 s, 1, 2 e 4 min; **5ª falha = "morta"** e abre tarefa. | `sql/promo_tarefas_modelo.sql:1552-1557,4070,4128-4162,4229-4232` | Indicadores prontos para o painel Sistemas. |
| R12 | **Dono único de cada dado** (9 chaves): empresa, contato, fornecedor, transportadora, cliente = Singu; produto, variante, técnica = Gifts; colaborador = DP V3 (`dp_colaborador_id`). | `sql/modelo_chaves_mestras.sql:42-51` | O painel guarda só a chave e o espelho mínimo; nunca cadastro próprio. |
| R13 | **Integração só pelo kit de eventos.** Chamada direta a webhook de outro sistema, n8n ou Bitrix reprova a PR. | `scripts/check-integracao.mjs:3-12` | O Promo 360 não pode ler o banco dos outros "por fora". |
| R14 | **Orçamento enviado nasce no Gifts e é espelhado no Champions; venda fechada só por e-mail** (14/12/2026). | `README.md:81`; contrato `pedido.formalizado/v1.json` (`meio`) | "Venda fechada" = `pedido.formalizado`, não `pedido.criado`. |
| R15 | **Frete assumido final = frete real − frete cobrado, piso zero.** Financeiro recebe o frete final (15/12/2026). | `README.md:93-94`; contrato `frete_final.apurado/v1.json` | Fórmula já decidida para "frete absorvido". |
| R16 | **Entrega total** é campo próprio (`entrega_total`, RN-10): pedido pode ter várias remessas. | contratos `pedido.despachado/v1.json`, `pedido.entregue/v1.json` | "Entregue" só conta quando `entrega_total` é verdadeiro. |
| R17 | **Acesso provisionado em menos de 5 minutos** (RB-161). Quem cria ou muda papel é o DP (Central de Acessos); "o app do usuário não cria nem muda papel". | contrato `acesso.provisionar/v1.json`; `sql/promo_acessos_modelo.sql:388-390` | Bate de frente com "o master cria usuários" (ver seção 5). |
| R18 | **Segredo por ligação**, nome começando em `PROMO_EVENTOS_`; assinatura HMAC com carimbo de hora, janela de **5 minutos**. | `sql/promo_eventos_modelo.sql:32`; `edge/_shared/promo-tarefas/assinatura.ts:1-11` | Um segredo novo por sistema produtor. |
| R19 | **Entrega não garante ordem.** O consumidor ordena por `versao_dono` / `versao_registro` / `atualizado_em`. | `README.md:97`; `sql/promo_tarefas_modelo.sql:1936-1938` | O painel precisa descartar evento mais velho que o já aplicado. |

---

## 3. Dados disponíveis

### 3.1 Tarefas delegadas — o que cada tarefa registra

Tabela `tarefas` de cada sistema (`sql/promo_tarefas_modelo.sql:794-842`, mais `:863-881`):

| O que o painel quer | Campo | Estado | Sai por evento? |
|---|---|---|---|
| Quem delegou | `criado_por_id` (vazio = nasceu de regra automática) | [CONSTRUÍDO] `:794-842` | **Não.** Sai só a categoria `origem` = `regra` \| `propria` \| `atribuida` (`:1055-1066`, `:1115`) |
| Responsável | `responsavel_id` (pessoa do DP) e `responsavel_origem` (fixo, campo, papel, chefe imediato, rodízio, carteira, fila, manual) | [CONSTRUÍDO] `:874-881` | Sim (`responsavel_colaborador_id`); a origem do responsável não |
| Time / departamento | `time_id` | [CONSTRUÍDO] | **Não** |
| Prazo e SLA | `prazo`, `sla_horas_uteis` | [CONSTRUÍDO] | `prazo` sim; SLA não |
| Criada em | `created_at` | [CONSTRUÍDO] | **Não** |
| Iniciada em | `iniciada_em` — carimbada só na **1ª** ida a "Fazendo" (`:1013`) | [CONSTRUÍDO] | **Não** |
| Concluída em | `concluida_em` (concluída ou cancelada; reabrir limpa — `:1014-1024`) | [CONSTRUÍDO] | Sim (`concluida_em`) |
| Status | 6: backlog, todo, doing, waiting, done, cancelled; `status_mudou_em` | [CONSTRUÍDO] | Só na conclusão, cancelamento e reabertura |
| Quadro / etapa | `quadro_id`, `coluna_id` | [CONSTRUÍDO] | **Não** |
| Tempo em cada etapa | Não há coluna. Dá para **reconstruir** pelo histórico `tarefa_eventos` (cada mudança grava `status`, `coluna_id`, hora, autor — `:1175-1189`) | [PARCIAL] — histórico existe; cálculo não | **Não** |
| Retrabalho | Reabertura: evento `tarefa.reaberta` (`reaberta_em`, `status_anterior`) | [CONSTRUÍDO] `:1120-1128` | Sim. Não diz **quem** reabriu (o histórico local diz, em `autor_id`) |
| Tempo gasto | `tempo_gasto_minutos`, `estimativa_minutos`, cronômetro (`:3119-3156`) | [CONSTRUÍDO] | **Não** |
| Atraso em horas úteis | Calculado na conclusão (`:1137`) e a cada dia útil (`:1450`) | [CONSTRUÍDO] | Sim |
| Motivo de cancelamento / resultado | `motivo_cancelamento`, `resultado` | [CONSTRUÍDO] | Motivo sim; resultado não |
| Vínculo com pedido | `pedido_id`, `item_id`, `os_id`, `compra_id`, `ref_tipo`/`ref_id` | [CONSTRUÍDO] | **Não** |

**Dá para calcular, só com os eventos de hoje?**

| Indicador (painel Pessoas, `paineis/10-pessoas.md:57-62`) | Só com eventos | Com a tabela do sistema dono |
|---|---|---|
| Tarefas concluídas | **Sim** (`tarefa.concluida` v2) | Sim |
| Concluídas no prazo | **Sim** (`atraso_horas_uteis = 0`) | Sim |
| Atrasadas hoje, e a mais antiga em dias | **Sim** (`tarefa.atrasada`: `dias_uteis_atraso`), foto das 08:15 | Sim, ao minuto |
| Tarefas **abertas** por pessoa | **Não.** O kit não publica criação nem mudança: `tarefa.criada` e `tarefa.atualizada` têm contrato, mas nenhuma função do SQL as publica (só grava no histórico local — `:1166-1175`; publicações existentes: `:1121,1141,1457,3964,4029`) | Sim |
| Tempo médio de conclusão (delegada → concluída) | **Não** (falta `created_at`) | Sim |
| Iniciada × concluída por horário | **Não** (falta `iniciada_em`) | Sim |
| Retrabalho | **Parcial** (conta reaberturas; não sabe quem devolveu) | Sim |
| Quem delega para quem | **Não** (falta `criado_por_id`) | Sim |
| Tempo em cada etapa | **Não** | Sim, reconstruindo `tarefa_eventos` |

Outros limites (o material diz):
- Os eventos de tarefa só têm hoje dois destinos: Task_Gifts_V2 e Zapp (`contratos/registro.json:413-500`). Promo 360 não está na lista.
- Sem destino ativo que assine `tarefa.atrasada`, a varredura **não publica nada** (`sql/promo_tarefas_modelo.sql:1427-1432`).
- As tarefas ficam **em cada sistema** (uma tabela por banco). Não há base central de tarefas. A leitura de fora (`tarefas-api`) é **por responsável**, um a um (`sql/promo_tarefas_modelo.sql:2713-2736`; `edge/_shared/promo-tarefas/api.ts:1-13`).
- A permissão de leitura é: responsável, criador, chefe imediato ou fila do próprio time. "A visão de outro departamento (diretoria) nasce com o promo-acessos" — ainda não existe (`sql/promo_tarefas_modelo.sql:2765-2768,4329-4365`).

### 3.2 Catálogo de eventos (63 entradas, 60 tipos distintos)

Fonte: `contratos/registro.json` (linha de cada tipo na coluna "linha") e o contrato de cada tipo. Destinos resumidos; "kit" = todo sistema que instala o componente.

| Tipo (versão) | linha | Dono | Destinos hoje | Campos principais |
|---|---|---|---|---|
| `acesso.provisionar` | 6 | DP V3 | todos (promo-acessos) | `dp_colaborador_id`, `sistema`, `perfil`, `vigencia{inicio,fim}`, `motivo` |
| `acesso.revogar` | 16 | DP V3 | todos (promo-acessos) | idem |
| `calendario.feriado.criado` / `.alterado` / `.removido` | 26 / 540 / 36 | DP V3 | todos (espelho de feriados) | `dp_feriado_id`, `data`, `nome`, `origem`, `uf`, `cidade` |
| `colaborador.criado` / `.atualizado` / `.desligado` | 66 / 56 / 76 | DP V3 | sistemas com cadastro de pessoa | `dp_colaborador_id`, `nome`, `status`, `cargo`, `departamento`, `chefe_id`, `data_admissao`, `data_desligamento` |
| `champions.pedido.status` | 46 | Champions | Zapp | `champions_pedido_id`, `etapa`, `prazo_situacao` (normal, risco, atrasado), `previsao_entrega` |
| `os.aberta` | 240 | Champions | Design | `prazo` (da arte) |
| `pedido.criado` | 317 | Champions | Finance, Supply, Design, Estoki, Loggi, Singu, Gifts | `champions_pedido_id`, `singu_empresa_id`, `dp_colaborador_id`, `valor_total`, `valor_liquido`, `prazo_dias`, item |
| `pedido.formalizado` | 525 | Champions | Finance, Loggi, Design, Supply, Singu, Fator X | vendedor e SDR (`dp_colaborador_id`, `dp_sdr_colaborador_id`), `formalizado_em`, `meio`, `valor_total` |
| `pedido.prazo_iniciado` | 572 | Champions | Loggi, Supply, Gifts | `contagem_iniciada_em`, `entrega_prometida_ate`, `despacho_limite_sugerido`, `prioridade`, `dias_uteis_prometidos` |
| `pedido.alterado` | 286 | Champions | Design, Supply, Fast, Estoki, Loggi, Lalamove | (alteração do pedido) |
| `pedido.cancelado` | 301 | Champions | os mesmos + Fator X | `fase_em_que_cancelou`, `motivo`, `custo_incorrido`, `destino_do_sinal` |
| `excecao_comercial.decidida` | 606 | Champions | Gifts | `tipo` (frete, prazo), `valor_aprovado`, `decisao`, `motivo_codigo` |
| `orcamento.criado` | 230 | Gifts | Champions | `gifts_orcamento_id`, `singu_empresa_id`, `validade`, `valor_total`, itens |
| `orcamento.enviado` | 514 | Gifts | Champions, Singu | vendedor, `canais`, `enviado_em`, `valor_total`, `frete{estimado,cobrado,assumido}`, `prazo{dias_uteis_min,max}` |
| `excecao_comercial.solicitada` | 595 | Gifts | Champions | `tipo`, `valor_solicitado`, vendedor |
| `produto.variante.indisponivel` | 358 | Gifts | Champions, Supply, Design | `sku`, `variante`, `fornecedor`, `visto_em_carga` |
| `os.fechada` | 250 | Design | Fast, Supply, Champions | `arte_url`, `mockup_url`, `cores`, `aprovado_em`; chave com `ciclo` |
| `compra.emitida` (v1, v2) | 96 / 107 | Supply | Champions, Estoki (+ Singu na v2) | `supply_pedido_compra_id`, `singu_fornecedor_id`, `valor_total`, `previsao_chegada`, itens |
| `pagamento.solicitado` | 276 | Supply | Finance | compra, favorecido, `prioridade`, parcelas (gatilho, valor, vencimento) |
| `compra.coleta_autorizada` | 629 | Supply | Loggi, Finance | `autorizada_em`, `volumes`, `peso_kg`, `tipo_coleta`, `disponivel_a_partir_de` |
| `ocorrencia.resolvida` | 653 | Supply | Finance, Estoki | `resolvida_em`, `desfecho` (reposição, abatimento, conserto cobrado, devolução, aceito sem ajuste), `valor_abatimento` |
| `conta_pagar.criada` / `.liberada` | 120 / 130 | Finance | Finance (quadro Contas a Pagar) | `conta_pagar_id`, `parcela`, `gatilho`, `valor`, `pendencias`, `prioridade` |
| `nf.autorizada` | 206 | Finance | Estoki, Loggi, Champions | `finance_nf_id`, `champions_pedido_id`, `numero`, `autorizada_em`, `valor_total` |
| `pagamento.efetuado` | 263 | Finance | Supply, Champions, Singu | `parcela_numero`, `valor`, `pago_em`, `comprovante` |
| `recebimento.conferido` | 641 | Estoki | Finance, Supply | `conferido_em`, `com_divergencia`, `volumes_recebidos`, `quantidade_recebida` |
| `triagem.ok` | 501 | Estoki | Fast, Finance, Supply, Champions | `aprovado_em`, `quantidade_aprovada`, `quantidade_recebida`, `lote` |
| `ocorrencia.aberta` | 218 | Estoki | Supply, Finance, Singu | `ocorrencia_id`, `quantidade_divergente`, `motivo`, `aberta_em` |
| `romaneio.pronto` | 370 | Estoki | Loggi | `romaneio_id`, `volumes`, `peso_total_kg`, itens |
| `gravacao.concluida` | 172 | Fast | Champions, Estoki | `fast_ordem_id`, `champions_item_id`, `concluido_em`, `quantidade`, `refugo` |
| `manuseio.concluido` | 195 | Fast | Estoki, Champions | `concluido_em`, `quantidade`, `volumes` |
| `coleta.realizada` | 86 | Loggi | Estoki | `loggi_coleta_id`, `coletado_em`, `volumes` |
| `despacho.data_confirmada` | 585 | Loggi | Champions | `despacho_limite`, `ajustada`, `confirmado_em`, `motivo_codigo` |
| `pedido.despachado` | 334 | Loggi | Champions, Zapp | `remessa_id`, `despachado_em`, `entrega_total`, `transportadora`, `rastreio` |
| `pedido.entregue` | 346 | Loggi | Champions, Finance | `remessa_id`, `entregue_em`, `entrega_total`, `comprovante_url`, `recebido_por` |
| `frete_final.apurado` | 561 | Loggi | Champions, Finance | `frete_estimado`, `frete_real`, `diferenca`, `frete_cobrado`, `frete_assumido_final` |
| `conversa.aberta` | 140 | Zapp | sistema que pediu a conversa | `zapp_contato_id`, `origem_sistema`, `agente`, `aberta_em`, `primeira_mensagem_em` |
| `cliente.respondeu` | 617 | Zapp | Champions, Gifts | `zapp_conversa_id`, `recebido_em`, `canal` (sem texto) |
| `cliente.sinalizou_fechamento` | 550 | Zapp | Champions | `gatilho`, `recebido_em`, `canal` |
| `ligacao.registrada` | 183 | Hello | Singu + sistema que pediu | `status` (completed, missed, abandoned), `direcao`, `duracao_segundos`, `agente` (**nome**, não id do DP), `iniciada_em`, `encerrada_em` |
| `empresa.criada` / `.atualizada` | 665 / 680 | Singu | Champions, Gifts, Zapp, Finance, Loggi | `cnpj`, `nome_crm`, `status`, `ramo_atividade`, `grupo_economico`, papéis (cliente/fornecedor/transportadora), `responsavel_id` (**usuário do Singu, não colaborador do DP**) |
| `responsavel.alterado` | 695 | Singu | os mesmos | troca do responsável da empresa |
| `contato.criado` / `.atualizado` | 710 / 725 | Singu | os mesmos | dado pessoal (nome, e-mail, telefone) |
| `singu.carteira.transferida` | 380 | Singu | kit (espelho de carteira) | `vendedor_colaborador_id`, `vendedor_anterior_colaborador_id`, `transferida_em`, `motivo` |
| `fornecedor.chave_pix.validada` / `.bloqueada` | 162 / 151 | Singu | Finance (+ Supply) | chave PIX — **dado sensível; o painel não deve receber** |
| `tarefa.concluida` v2 / `tarefa.cancelada` v2 | 467 / 445 | kit (sistema dono da tarefa) | Task_Gifts, Zapp | `sistema_dono`, `titulo`, `tipo`, `origem`, `responsavel_colaborador_id`, `prazo`, `concluida_em`, `atraso_horas_uteis`, `regra_id`, `motivo_cancelamento` |
| `tarefa.reaberta` | 489 | kit | Task_Gifts, Zapp | `reaberta_em`, `status_anterior` |
| `tarefa.atrasada` | 413 | kit | Task_Gifts, Zapp | `prazo`, `dia`, `dias_uteis_atraso`, `atraso_horas_uteis`, responsável |
| `tarefa.aviso` | 391 | kit | Zapp | `modelo_id`, `canal` (interno, whatsapp, email), `texto`, `robo_id` |
| `tarefa.solicitada` | 402 | kit | tarefas-inbox do sistema de destino | `sistema_destino`, `solicitacao_id`, `titulo`, `prazo_horas_uteis` |
| `tarefa.criada`, `.atualizada`, `.concluida` v1, `.cancelada` v1 | 479 / 425 / 457 / 435 | kit | Zapp | `situacao`, responsável, `prazo` — **[PARCIAL]: `criada` e `atualizada` têm contrato, sem publicação no SQL do kit** |

Limites conhecidos escritos no próprio material:
- Singu **ainda não publica** `singu.carteira.transferida` e **não tem despachante** da fila de saída (os eventos de chave PIX não saem). Evidência: descrição dos contratos `singu.carteira.transferida/v1.json` e `fornecedor.chave_pix.validada/v1.json`. Se os outros eventos do Singu saem: NÃO VERIFICADO.
- Sem dono de evento: **Lalamove, Sentinela, Visão, Fuxico, Fator X, Task_Gifts**.

### 3.3 Por painel: eventos que alimentam e o que dá para derivar só deles

| Painel | Eventos | Indicador derivável só dos eventos | Estado |
|---|---|---|---|
| **01 Visão geral** | `pedido.formalizado`, `pedido.prazo_iniciado`, `champions.pedido.status`, `nf.autorizada`, `pedido.entregue`, `tarefa.atrasada` | Vendas fechadas no mês (valor, por vendedor); pedidos com `prazo_situacao` = risco/atrasado; entregas até `entrega_prometida_ate`; tarefas delegadas vencidas; jornada por etapa (hora de cada marco: formalizado → compra emitida → recebido → triagem → arte fechada → gravado → manuseado → romaneio → despachado → entregue) | [PARCIAL] — falta data do evento do cliente, meta e faturamento como evento |
| **02 Comercial** | `orcamento.criado`, `orcamento.enviado`, `pedido.criado`, `pedido.formalizado`, `pedido.cancelado`, `cliente.respondeu`, `cliente.sinalizou_fechamento`, `excecao_comercial.*`, `empresa.*`, `singu.carteira.transferida` | Orçamentos criados e enviados; conversão orçamento→pedido formalizado; tempo criado→enviado e enviado→formalizado; pedidos por vendedor; ticket médio; exceções pedidas e aprovadas; cancelamentos por fase e motivo | [PARCIAL] — sem orçamento perdido/expirado, motivo de perda, meta, revisão de layout por orçamento |
| **03 Rentabilidade** | `frete_final.apurado`, `pedido.criado` (`valor_total`, `valor_liquido`), `compra.emitida` (valor por item), `gravacao.concluida` (`refugo`), `ocorrencia.resolvida` (`valor_abatimento`), `pedido.cancelado` (`custo_incorrido`) | Frete estimado × real × cobrado × assumido por pedido; custo de compra por pedido (soma dos itens); peças perdidas na gravação | [PARCIAL] — sem margem, imposto, custo de gravação, comissão |
| **04 Financeiro** | `conta_pagar.criada/.liberada`, `pagamento.solicitado`, `pagamento.efetuado`, `nf.autorizada` | Contas a pagar criadas, liberadas e pagas (valor, tempo de liberação); notas emitidas (valor = faturamento por nota); pedidos entregues sem nota | [PARCIAL] — **nenhum evento de contas a receber, caixa, conciliação, crédito, imposto, DRE** |
| **05 Compras** | `compra.emitida`, `compra.coleta_autorizada`, `recebimento.conferido`, `triagem.ok`, `ocorrencia.aberta/.resolvida`, `pagamento.solicitado` | Tempo pedido formalizado→compra emitida; previsão × chegada real; entrega completa (recebida × pedida); divergência por fornecedor; desfecho das ocorrências | [PARCIAL] — sem cotação, aprovação, economia, urgência |
| **06 Estoque** | `recebimento.conferido`, `triagem.ok`, `ocorrencia.aberta`, `romaneio.pronto`, `coleta.realizada` | Tempo chegada→conferência→triagem; % com divergência; quantidade reprovada (recebida − aprovada) | [PARCIAL] — sem saldo, contagem, endereço, amostra, quarentena |
| **07 Gravação** | `os.aberta`, `os.fechada`, `triagem.ok`, `gravacao.concluida`, `manuseio.concluido` | Tempo triagem→gravação concluída; refugo por ordem; rodadas de arte (`ciclo`); tempo da arte (aberta→fechada) | [PARCIAL] — sem início, fila, máquina, parada, causa, operador, gravadora externa |
| **08 Logística** | `pedido.prazo_iniciado`, `despacho.data_confirmada`, `romaneio.pronto`, `pedido.despachado`, `pedido.entregue`, `frete_final.apurado` | Entregue no prazo (× `entrega_prometida_ate`); expedido no prazo (× `despacho_limite`); tempo romaneio→despacho→entrega; entregas com comprovante; frete por transportadora | [PARCIAL] — sem Lalamove, tentativa, avaria, extravio, rastreio parado |
| **09 Comunicação** | `conversa.aberta`, `cliente.respondeu`, `cliente.sinalizou_fechamento`, `ligacao.registrada` | Ligações por status, direção e duração; ligações perdidas; conversas abertas por agente e sistema | [PARCIAL] — **sem mensagem enviada pela equipe → tempo de resposta não é derivável**; sem e-mail |
| **10 Pessoas** | `colaborador.*`, `tarefa.concluida` v2, `tarefa.cancelada` v2, `tarefa.reaberta`, `tarefa.atrasada`, `calendario.feriado.*` | Quadro ativo, admissões, desligamentos, em férias/afastados; concluídas e % no prazo por pessoa; atrasadas; reaberturas | [PARCIAL] — sem ponto, falta, atestado, hora extra, custo; sem tarefas abertas nem quem delegou |
| **11 Sentinela** | nenhum | nenhum | [A CONSTRUIR] |
| **12 Visão** | nenhum | nenhum | [A CONSTRUIR] |
| **13 Sistemas** | nenhum evento; dados locais em cada banco: `evento_fila_saude`, `evento_fila_motivos`, `evento_inbox_erros`, `evento_publicacao_falha`, `promo_tarefas_agenda_saude()`, `tarefa_robo_execucoes` (status "morta"), `vw_chaves_sem_dono` | Ligações paradas, idade do dado mais antigo, rejeitadas, rotinas com falha — **dado existe, caminho de saída não** | [PARCIAL] |

Indicadores dos painéis **sem evento nenhum** (lista dos principais; fonte dos indicadores: `paineis/*.md`):
- Financeiro: a receber, vencidos, inadimplência, caixa, fluxo de 13 semanas, crédito, impostos, conciliação, DRE (`paineis/04-financeiro.md:12-78`).
- Rentabilidade: margem de contribuição, imposto sobre a venda, comissão, custo de servir, frete interno (`paineis/03-rentabilidade.md:16-72`).
- Comercial: motivo de perda, orçamento sem decisão, desconto, meta, previsão (`paineis/02-comercial.md:19-21,35,40,65`).
- Comunicação: tempo de 1ª resposta, clientes aguardando, e-mails, resumos por IA (`paineis/09-comunicacao.md:17-23,48-54`).
- Pessoas: presença, pontualidade, custo, obrigações, linha do dia (`paineis/10-pessoas.md:13-43,132-139`).
- Gravação: fila, eficiência de máquina, causa do erro, gravação externa (`paineis/07-gravacao.md:13-16,24,33-39,52-58`).
- Logística: Lalamove inteira, ocorrências de transporte (`paineis/08-logistica.md:22-26,34-37,60-65`).
- Estoque: acuracidade, espaço, amostras (`paineis/06-estoque.md:41-63`).
- Sentinela e Visão: tudo (`paineis/11-sentinela.md`, `paineis/12-visao.md`).
- Sistemas: disponibilidade, backup, segurança, custo (`paineis/13-sistemas.md:9-17,41-65`).

### 3.4 Como o Promo 360 se inscreve (só consome)

Passo a passo (o material diz, salvo onde marcado):

**No Promo 360 (uma vez):**
1. Criar as tabelas de entrada `evento_inbox` (chave = `evento_id`, é a deduplicação) e `evento_inbox_erros`, e as funções `eventos_receber` / `evento_inbox_processar` — `sql/promo_eventos_modelo.sql:120-129,160-168,386-478`.
2. Publicar a edge `eventos-inbox` com `verify_jwt = false` (quem autentica é a assinatura) — `edge/eventos-inbox/index.ts:1-9`.
3. Configurar `PROMO_EVENTOS_WEBHOOK_SECRETS` com um segredo **por produtor**, em chaves com nome (ex.: uma para Champions, outra para Loggi) — `edge/eventos-inbox/index.ts:3-4`; `README.md:98`.
4. Escolher os modos: `PROMO_EVENTOS_CONTRATO` (`off`, `avisar`, `exigir`), `PROMO_EVENTOS_ENVELOPE` (`v1`, `v2`) e `PROMO_EVENTOS_ASSINATURA` — `edge/eventos-inbox/index.ts:5-9`.
   - **Atenção:** Champions, Gifts, Design e Estoki assinam hoje só o corpo, sem carimbo de hora. No modo padrão (`estrito`) o Promo 360 **recusaria** os eventos deles; teria de ligar `transicao`, que não protege contra reenvio malicioso — `edge/_shared/promo-tarefas/assinatura.ts:87-97`.
5. (Inferência) Escrever o processamento próprio: transformar cada evento em linha de indicador. O kit só guarda o evento; não agrega nada.
6. (Inferência) Para prazos: receber `calendario.feriado.*` e manter o espelho de feriados; para pessoas e papéis: receber `colaborador.*` e `acesso.*`.

**Em cada sistema produtor (uma vez por sistema):**
7. Cadastrar o Promo 360 em `evento_destinos` pela função `eventos_destino_salvar` (só `service_role`): URL https da inbox, `tipos` = lista de tipos **ou `'*'` (todos)**, nome do segredo começando em `PROMO_EVENTOS_`, `nome_chave` — `sql/promo_eventos_modelo.sql:27-40,720-769`.
8. Gravar o segredo no ambiente da edge do produtor ou no Vault dele — `edge/eventos-despachante/index.ts:6-9,31-39`.
9. Ativar o destino (`eventos_destino_ativar`) — `sql/promo_eventos_modelo.sql:776`.
10. Incluir "Promo 360" em `destinos` de cada contrato em `contratos/registro.json` (hoje **nenhum** contrato lista o Promo 360). Inferência: é PR no repositório do kit, com nova versão e novo `vendor-sync` em cada sistema.

**Custo:** uma configuração por sistema produtor. São **12 donos de evento** (DP, Champions, Gifts, Design, Supply, Finance, Estoki, Fast, Loggi, Zapp, Hello e Singu — este hoje não despacha), mais os sistemas que hospedam tarefas. Cada um: 1 linha de destino + 1 segredo + deploy. É mudança em banco de produção de outro sistema → pela regra do dono, vai por migration/PR de cada repositório e com aprovação dele.

**Garantias da entrega:**

| Pergunta | Resposta | Evidência |
|---|---|---|
| Entrega garantida? | **Pelo menos uma vez**, enquanto o destino existir **no momento da publicação**. A entrega nasce junto com o evento, uma por destino ativo. | `sql/promo_eventos_modelo.sql:84-97,274-277` |
| Em quanto tempo? | Despachante roda **a cada 1 minuto**; timeout de 15 s por entrega. Cabe no "até 1 minuto" da Q3 só no caso bom. | `README.md:74`; `edge/eventos-despachante/index.ts:2`; `edge/_shared/promo-tarefas/eventos.ts:168` |
| Reenvio em falha? | Sim: novas tentativas em 1, 2, 4, 8, 16 e 32 minutos; depois vira **"morto"** e só volta por comando (`eventos_reenfileirar`). | `sql/promo_eventos_modelo.sql:346-375,512`; `README.md:79` |
| Ordem? | **Não garantida.** | `README.md:97`; `sql/promo_eventos_modelo.sql:295-337` |
| Deduplicação? | Sim, nas duas pontas: chave de negócio única por tipo na saída; `evento_id` único na entrada. | `sql/promo_eventos_modelo.sql:50-73,120-129` |
| Replay do histórico para destino novo? | **Não.** Evento publicado antes de o Promo 360 ser cadastrado nunca gera entrega para ele. `eventos_reenviar_janela` só repete o que **já foi entregue àquele destino**; `eventos_republicar_sem_destino` só o que ficou sem **nenhum** destino. | `sql/promo_eventos_modelo.sql:274-277,567-596,606-647` |
| E se ninguém assina? | O evento nem entra na fila; fica registrado como falha de publicação "sem destino". | `sql/promo_eventos_modelo.sql:252-261,138-146` |

### 3.5 Acessos (`promo_acessos`) e chaves mestras

O que o kit entrega — `sql/promo_acessos_modelo.sql`:

| Necessidade do Promo 360 (Q8, Q14) | O kit resolve? | Detalhe | Evidência |
|---|---|---|---|
| Saber quem é a pessoa logada | **Sim** | `acesso_usuario` liga a conta do sistema à pessoa do DP (`dp_colaborador_id`), com ativo, validade, departamento, time, chefe, cargo, situação | `:29-48,197-229` |
| Papéis por sistema | **Sim** | `acesso_papeis` (pessoa × sistema × papel, com início e validade); `acesso_tem_papel`, `acesso_pode` com escopos todos / próprio / time / departamento | `:136-147,281-346` |
| Permissão **por painel** | **Parcial** | Não há conceito de painel. Inferência: modelar como papel (`sistema = promo360`, `papel = painel:<nome>`) | `:136-147` |
| Master **cria** usuário pela tela | **Não** | Identidade e papel só entram por `service_role`, alimentados pelo DP (eventos `colaborador.*`, `acesso.provisionar/revogar`). "O app do usuário não cria nem muda papel." | `:388-449`; `sql/promo_tarefas_modelo.sql:1980-2019` |
| Usuário de fora da empresa (contador, sócio) | **Não** | Todo usuário é uma pessoa do DP. Não encontrado caminho para quem não é colaborador. | `:29-48` |
| Confirmação em duas etapas | **Não** | Não encontrado. Inferência: fica na autenticação do próprio Supabase do Promo 360. | — |
| Registro de acesso (quem entrou, quem viu o quê) | **Parcial** | `acesso_auditoria` é só-acréscimo e registra **mudanças** (entidade, ação, antes, depois, autor). Não registra login nem visualização. Dá para reusar a função `acesso_auditar` com ações próprias (inferência). O usuário comum não lê a auditoria. | `:170-182,350-381,444-449` |
| Delegação temporária | **Sim** | `acesso_delegacao` | `:153-164` |

Chaves mestras — `sql/modelo_chaves_mestras.sql`:
- Resolve: o painel cruza sistemas pelas 9 chaves do dono (`:42-51`) em vez de nome ou CNPJ digitado.
- Não resolve login nem permissão.
- Alerta medido em 11/12/2026: **Finance e Supply com zero colunas `singu_*`** (`:4-8`). Inferência: cruzar financeiro e compras por cliente/fornecedor pode falhar até isso ser corrigido. Estado atual: NÃO VERIFICADO.
- Pegadinhas de identidade: `responsavel_id` nos eventos do Singu é usuário do Singu, não colaborador do DP; `agente` em `ligacao.registrada` é **nome**, não id. O nível "colaborador" do painel não fecha nesses dois casos sem de-para.

### 3.6 Calendário único (dias e horas úteis)

- **Existe** e é decisão do dono: seção 2, R1 a R3.
- Como chega: eventos `calendario.feriado.criado/alterado/removido` do DP → espelho `tarefa_feriados` (remoção marca, não apaga) — `sql/promo_tarefas_modelo.sql:136-179,2346-2442`. Há também a `calendario-api` do DP — `README.md:113`; `docs/dias-uteis.md:19-21`.
- Funções prontas (SQL e TypeScript, mesma conta): é dia útil, prazo em horas úteis, horas úteis entre duas datas — `sql/promo_tarefas_modelo.sql:191,210-265,275-313`; `docs/dias-uteis.md:50-60`.
- Não cobre (não encontrado): expediente diferente por setor ou turno, sábado trabalhado, intervalo de almoço, escala individual (isso é do DP).

### 3.7 Checks que um sistema novo precisa passar

| Check | O que reprova | Vale para o Promo 360? | Evidência |
|---|---|---|---|
| `check-promo-tarefas` | Cópia do kit editada à mão, ou kit atrasado em relação ao publicado (`hash_divergente`, `kit_atrasado`) | Sim | `scripts/check-promo-tarefas.mjs:3-22` |
| `check-integracao` | Chamada de rede direta a webhook de outro sistema, n8n ou Bitrix (`integracao_fora_do_kit`) | **Sim — é o que impede "ler por fora"** | `scripts/check-integracao.mjs:3-12` |
| `check-chaves-mestras` | Tabela de cliente/fornecedor/produto/colaborador sem a coluna da chave do dono; código que apaga letra do CNPJ (CNPJ alfanumérico desde julho/2026) | Sim | `scripts/check-chaves-mestras.mjs:8-23` |
| `check-migrations` | Migration fora do registro, data inválida, vazia, projeto errado, migration aplicada que mudou | Sim | `scripts/check-migrations.mjs:5-15`; `README.md:132-149` |
| `check-pr` | PR sem linha `Etapa: E0xx`, etapa repetida, arquivo já tocado por outra PR aberta | Sim | `scripts/check-pr.mjs:6-11` |
| `check-contratos` | Contrato sem esquema, esquema sem registro, quebra de compatibilidade na mesma versão | No repositório do kit (ao incluir o Promo 360 como destino) | `scripts/check-contratos.mjs:5-19` |
| `check-rpc`, `check-isolamento`, `gerar-manifesto` | Contrato edge × SQL, isolamento do pacote, versão sem manifesto | Só no repositório do kit | `scripts/check-rpc.mjs:2-9`; `scripts/check-isolamento.mjs:3-10`; `scripts/gerar-manifesto.mjs:15-22` |

Instalação: `node scripts/vendor-sync.mjs <raiz> --pastas=...` copia as pastas escolhidas e grava `.promo-tarefas.lock`; ligar ao app e ao CI é a PR de adoção — `scripts/vendor-sync.mjs:3-23`.

---

## 4. Gaps (o painel promete, o material não entrega)

| # | Gap | Impacto | Evidência |
|---|---|---|---|
| G1 | **Promo 360 não é destino de nenhum evento.** | Hoje o painel não recebe nada. | `contratos/registro.json` (63 entradas) |
| G2 | **Sem replay histórico.** | O painel começa vazio no dia em que liga: sem 12 meses de faturamento, sem comparação com mês anterior. Precisa de carga inicial por outro caminho — não existe no kit. | `sql/promo_eventos_modelo.sql:274-277,567-647` |
| G3 | **O kit não publica criação nem mudança de tarefa.** | Sem "tarefas abertas por pessoa", "quem delega para quem", "tempo médio", "em acompanhamento". O botão "delegar" do painel 01 também não tem caminho: `tarefa.solicitada` exige um sistema de destino que hospede tarefas. | `sql/promo_tarefas_modelo.sql:1102-1105,1166-1175,2457-2491`; `paineis/01-visao-geral.md:25,44`; `paineis/10-pessoas.md:59-62` |
| G4 | **Eventos de tarefa sem `criado_por_id`, `created_at`, `iniciada_em`, `time_id`, quadro/coluna, tempo gasto, vínculo com pedido.** | Indicadores de Pessoas pela metade; recorte por departamento depende de cruzar com `colaborador.*`. | `sql/promo_tarefas_modelo.sql:1110-1117,1143-1148` |
| G5 | **Sem visão de diretor sobre tarefas.** A leitura é por responsável, criador, chefe imediato ou time. | Nem o dono logado no sistema vê todas as tarefas de outro departamento. | `sql/promo_tarefas_modelo.sql:2765-2768,4329-4365` |
| G6 | **Latência:** despacho a cada 1 min + nova tentativa de 1 a 32 min. | "Até 1 minuto" (Q3) não é garantido; em falha o dado chega até ~1 h depois, ou morre. | `sql/promo_eventos_modelo.sql:346-375` |
| G7 | **Saúde das integrações fica presa em cada banco** (só `service_role`). | Painel Sistemas, bloco 2, sem fonte ligada. O próprio kit anota: "painel de saúde da fila, se vier, entra com o promo-acessos". | `sql/promo_eventos_modelo.sql:855-872`; `paineis/13-sistemas.md:21-27` |
| G8 | **Data do evento do cliente não existe em nenhum contrato.** | O número central do painel 01 ("entrega antes do evento", "folga até o evento") não tem fonte por evento. | contratos `pedido.criado`, `pedido.formalizado`, `pedido.prazo_iniciado`, `orcamento.*`; `paineis/01-visao-geral.md:29,79,118` |
| G9 | **Sem eventos:** contas a receber e caixa; ponto, falta e atestado; mensagens do WhatsApp (tempo de resposta); e-mail; Lalamove; Sentinela; Visão; início/fila/causa de erro da gravação; motivo de perda de orçamento; margem. | Oito dos 13 painéis ficam com menos da metade dos indicadores. | seção 3.3 |
| G10 | **Master não cria usuário; não há usuário externo; não há registro de login/visualização; não há duas etapas.** | Q8 e Q14 não fecham só com o kit. | `sql/promo_acessos_modelo.sql:388-449` |
| G11 | **Dialeto de assinatura.** Quatro produtores assinam sem carimbo. | Ou o Promo 360 aceita assinatura fraca, ou os quatro migram antes. | `edge/_shared/promo-tarefas/assinatura.ts:87-97` |
| G12 | **Identidade inconsistente em dois eventos** (`ligacao.registrada.agente` = nome; `empresa.*.responsavel_id` = usuário do Singu). | Nível "colaborador" de Comunicação e Comercial não cruza com o DP. | contratos `ligacao.registrada/v1.json`, `empresa.criada/v1.json` |
| G13 | **Singu não despacha** a fila e não publica a transferência de carteira. | Carteira por vendedor e tarefas "por carteira" sem dado. | contratos `singu.carteira.transferida/v1.json`, `fornecedor.chave_pix.validada/v1.json` |
| G14 | **Frete por item e frete interno** não existem. | Q46 e Q48 sem base. | contrato `frete_final.apurado/v1.json` |
| G15 | **Régua de expediente única** não cobre turno, sábado nem almoço. | Tempo de resposta da gravação ou expedição com turno diferente sai distorcido. | `docs/dias-uteis.md:7-11` |

---

## 5. Contradições

| # | Contradição | Qual é mais recente / qual vale |
|---|---|---|
| C1 | `MELHORIAS:24,30` (Q8, Q14): "o dono é o master e **pode criar outros usuários**" × `sql/promo_acessos_modelo.sql:388-390`: "o app do usuário **não cria nem muda papel**"; identidade vem do DP. | O kit é de 22/12/2026 (0.19.31). `MELHORIAS` não tem data por linha. São de camadas diferentes: a regra do kit é do ecossistema (dono do colaborador = DP). **Decisão do dono necessária**: master cria direto no Promo 360, ou o master **pede** e o DP provisiona (evento `acesso.provisionar`, < 5 min). |
| C2 | `MELHORIAS:19` (Q3): "tudo atualizado em até 1 minuto" × kit: despacho a cada 1 min, sem garantia, com espera de até 32 min em falha (`sql/promo_eventos_modelo.sql:346-375`). | Não é conflito de data; é limite técnico. O painel deve mostrar "origem e hora do dado" (já previsto em `MELHORIAS`, seção 2) e tratar 1 minuto como meta, não promessa. |
| C3 | `MELHORIAS:41` (Q29/Q30): cliente sem resposta **> 15 min**, sistema fora **> 5 min** como valores iniciais × nenhum evento permite medir tempo de resposta (falta a mensagem da equipe) nem disponibilidade. | Sem conflito de regra; o limite existe, a medida não. Fica como gap (G9). |
| C4 | `paineis/10-pessoas.md:178`: alerta "tarefa atrasada há mais de **5 dias**" × `src/hooks/tasks/prazoUtil.ts:116-121`: direção já é avisada com **2 dias** de atraso; +3 dias = "risco iminente". | A régua do kit vem do manual (Parte 5.11), anterior ao painel. O painel é mais recente, mas é proposta ("limites iniciais são propostas", `MELHORIAS:248`). **Recomendo valer a do manual** e o painel só refletir; confirmar com o dono. |
| C5 | `paineis/10-pessoas.md:178`: "pessoa com mais de **10** tarefas abertas" × kit: limite duro de **3** em "Fazendo" (`src/hooks/tasks/workItem.types.ts:63-70`). | Não é contradição real: 3 é "em andamento", 10 é "abertas no total". Deixar explícito no painel para não parecer dois limites para a mesma coisa. |
| C6 | `paineis/01-visao-geral.md:63`: "meta × dias úteis decorridos ÷ dias úteis do mês" sem dizer qual calendário × kit: calendário único do DP (`docs/dias-uteis.md:3-23`). | O kit (14/12/2026) vale: os dias úteis do painel vêm do espelho do DP. |
| C7 | `paineis/10-pessoas.md:60`: tempo de conclusão em **dias** × kit: mede em **horas úteis** (`sql/promo_tarefas_modelo.sql:275-313`). | Sem conflito de regra; padronizar a unidade (horas úteis, convertidas em dias de 10 h). Inferência. |
| C8 | **Interna do kit:** `README.md:74` diz novas tentativas de 2 a 64 min e 8 tentativas × `README.md:79` e `sql/promo_eventos_modelo.sql:38,346-375`: 1 a 32 min, 7ª falha = morto; e `eventos_destino_salvar` grava padrão **8** (`:726`) enquanto a tabela tem padrão **7** (`:38`). | O SQL é o que roda. O painel Sistemas deve ler `max_tentativas` de cada destino, não assumir número. |
| C9 | `MELHORIAS:27` (Q11): sistema separado, revendo DD-08/R13 ("no Champions"). | Já registrada no próprio `MELHORIAS`. O kit não cita o Promo 360 em lugar nenhum — nem a favor, nem contra. |
| C10 | `MELHORIAS:238` deduz que motivo de perda, revisões de layout e data do evento nascem no **Gifts** × kit: rodada de arte é do **Promo Design** (`os.fechada`, chave com `ciclo`; `contratos/registro.json:250-262`). | O kit é evidência; a dedução do `MELHORIAS` está marcada como não verificada. Corrigir a fonte de "revisões de layout" para Design (ou confirmar que o Gifts também conta). |

---

## 6. Insights e melhorias

1. **Tarefas: criar um evento-resumo novo em vez de inchar os atuais.** Um `tarefa.estado` v1 publicado a cada mudança de status, com: `criado_por_id`, `created_at`, `iniciada_em`, `concluida_em`, `status`, `time_id`, `quadro`/`coluna`, `prazo`, `tempo_gasto_minutos`, `pedido_id`. Fecha G3 e G4 de uma vez e responde os 6 indicadores do painel Pessoas. O gatilho já existe (`tarefas_registrar_evento`), só não publica.
2. **Linha do dia sem vigiar tecla:** `iniciada_em`, `concluida_em` e o cronômetro dão a trilha "tarefa" com hora, sem depender de captura de tela — mais defensável nos pontos legais.
3. **Painel Sistemas quase pronto:** `evento_fila_saude` já calcula "idade do dado mais antigo não entregue" (o indicador pedido em `MELHORIAS`, seção 3.13). Falta só um caminho de saída: um evento `integracao.saude` por sistema a cada 5 min, ou uma função de leitura assinada.
4. **Usar `prazo_situacao` do Champions** (normal, risco, atrasado) como semáforo de entrega no painel 01, em vez de recalcular risco no Promo 360. O dono do dado já decide.
5. **"Venda fechada" = `pedido.formalizado`.** Tem vendedor **e** SDR com id do DP — dá o nível colaborador do Comercial de graça.
6. **Jornada do pedido por carimbo de evento:** cada etapa do bloco 4 do painel 01 tem um evento de saída; o tempo por etapa é a diferença entre dois `ocorrido_em`. Ligar tudo por `champions_pedido_id` e `correlacao_id` (envelope v2).
7. **Rodadas de arte de graça:** contar os ciclos de `os.fechada` por pedido.
8. **Frete (Q45–Q48) já tem metade gerenciada:** estimado, cobrado, real e assumido por pedido, com fórmula decidida. Faltam três decisões pequenas do dono: quem registra o frete interno (sugestão: Loggi/Lalamove como "corrida própria"), critério de rateio (sugestão: por valor do item, que é o único campo presente em todos os eventos), piso de margem (parâmetro na administração).
9. **Administração do Promo 360 no molde do kit:** tabela de configuração chave-valor com descrição e padrão "fecha se vazio" (`tarefa_config`). Metas, limites e destinatários viram linhas, sem mexer no banco a cada ajuste.
10. **Alertas por WhatsApp: reaproveitar `tarefa_modelos_aviso`.** Texto só sai aprovado, com nome de quem aprovou — resolve "quem autorizou esse aviso" e ajuda no ponto legal de cobrança fora do horário.
11. **Motivo de cancelamento em lista fechada** (Valor, Prazo, Atendimento, Desistiu): copiar o molde para o motivo de perda de orçamento no Gifts — o painel Comercial ganha o indicador sem texto livre.
12. **Carga inicial:** combinar com cada dono um "republicar por período" (hoje só existe para o que ficou sem destino). Sem isso, gráficos de 12 meses só existem daqui a 12 meses.
13. **Um destino com curinga `*` por produtor** simplifica a inscrição, mas traz dado pessoal (contatos) e sensível (chave PIX). Recomendo lista explícita de tipos por produtor.
14. **Indicador novo e barato:** `vw_chaves_sem_dono` mostra registros sem chave do dono por sistema — é a medida de "dado que não cruza", útil no painel Sistemas.

---

## 7. Tarefas para outros sistemas

**Kit (`Promo_Tarefas_Integra-o_Sistemas`)**
- Incluir "Promo_360" em `destinos` dos contratos escolhidos em `contratos/registro.json` e publicar nova versão.
- Criar evento de estado da tarefa com `criado_por_id`, `created_at`, `iniciada_em`, `time_id`, quadro/coluna, tempo gasto e `pedido_id` (ou publicar de fato `tarefa.criada`/`tarefa.atualizada`).
- Incluir em `tarefa.reaberta` quem reabriu.
- Criar saída para a saúde da fila (`evento_fila_saude`, `evento_fila_motivos`, `promo_tarefas_agenda_saude`).
- Criar "republicar por período" para destino novo (carga histórica).
- Criar a visão de diretoria em `tarefas_pode` (prevista "com o promo-acessos").
- Corrigir `README.md:74` (tentativas) e alinhar o padrão 7 × 8 de `max_tentativas`.
- Decidir onde o botão "delegar" do Promo 360 cria a tarefa (qual sistema hospeda).

**Departamento Pessoal V3**
- Cadastrar o Promo 360 como destino de `colaborador.*`, `acesso.*` e `calendario.feriado.*`.
- Fazer a carga inicial de feriados no espelho do Promo 360.
- Criar eventos de ponto/falta/afastamento **sem motivo de saúde** (hoje só `status`).
- Provisionar os papéis do Promo 360 (master e painéis) pela Central de Acessos.

**Champions**
- Cadastrar o Promo 360 como destino de `pedido.*`, `champions.pedido.status`, `excecao_comercial.decidida`, `os.aberta`.
- Incluir a data do evento do cliente em `pedido.formalizado` ou `pedido.prazo_iniciado`.
- Publicar meta do mês e comissão (não há evento).
- Migrar a assinatura para o dialeto com carimbo.

**Gifts**
- Cadastrar o Promo 360 como destino de `orcamento.*` e `excecao_comercial.solicitada`.
- Criar evento de orçamento perdido/expirado com motivo em lista fechada.
- Publicar desconto concedido e margem prevista no `orcamento.enviado`.
- Migrar a assinatura para o dialeto com carimbo.

**Promo Design**
- Cadastrar o Promo 360 como destino de `os.fechada`; migrar a assinatura.

**Supply**
- Cadastrar o Promo 360 como destino de `compra.*`, `pagamento.solicitado`, `ocorrencia.resolvida`.
- Publicar cotação, aprovação e compra de urgência.
- Criar as colunas `singu_*` (medido zero em 11/12/2026).

**Finance**
- Cadastrar o Promo 360 como destino de `nf.autorizada`, `pagamento.efetuado`, `conta_pagar.*`.
- Criar eventos de contas a receber (título criado, vencido, recebido), saldo de caixa diário e imposto apurado.
- Criar as colunas `singu_*`.

**Estoki**
- Cadastrar o Promo 360 como destino de `recebimento.conferido`, `triagem.ok`, `ocorrencia.aberta`, `romaneio.pronto`; migrar a assinatura.
- Publicar contagem/ajuste de saldo e amostras.

**Fast**
- Cadastrar o Promo 360 como destino de `gravacao.concluida`, `manuseio.concluido`.
- Criar eventos de início da ordem, parada de máquina e causa do erro (arte × operação), com operador (`dp_colaborador_id`).

**Loggi**
- Cadastrar o Promo 360 como destino de `pedido.despachado`, `pedido.entregue`, `frete_final.apurado`, `despacho.data_confirmada`, `coleta.realizada`.
- Criar eventos de ocorrência de transporte (tentativa, avaria, extravio).

**Lalamove**
- Criar os primeiros eventos (corrida solicitada, concluída, cancelada, custo). Hoje não publica nada.

**Zapp**
- Cadastrar o Promo 360 como destino de `conversa.aberta`, `cliente.respondeu`, `cliente.sinalizou_fechamento`.
- Criar evento de 1ª resposta da equipe (hora e agente com id do DP, sem texto) para medir tempo de resposta.

**Hello**
- Cadastrar o Promo 360 como destino de `ligacao.registrada`.
- Trocar `agente` (nome) por `dp_colaborador_id`.

**Singu**
- Ligar o despachante da fila de saída.
- Publicar `singu.carteira.transferida`.
- Mandar o responsável da empresa como `dp_colaborador_id`.

**Fuxico, Sentinela, Visão, Fator X**
- Entrar no catálogo: hoje não têm nenhum contrato de evento.

**Promo 360 (próprio)**
- Instalar a parte de eventos do kit (inbox), o espelho de feriados e o `promo-acessos`.
- Criar o registro de login e de visualização (o kit não tem).
- Ligar os checks: `check-promo-tarefas`, `check-integracao`, `check-chaves-mestras`, `check-migrations`, `check-pr`.

---

## 8. Lido

### Lidos inteiros (19 arquivos, 7.568 linhas)

| Arquivo | Linhas |
|---|---|
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 46 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 249 |
| `README.md` | 149 |
| `VERSION` | 1 |
| `contratos/registro.json` | 740 |
| `docs/dias-uteis.md` | 112 |
| `sql/promo_tarefas_modelo.sql` | 4.367 |
| `sql/promo_eventos_modelo.sql` | 872 |
| `sql/promo_acessos_modelo.sql` | 469 |
| `sql/modelo_chaves_mestras.sql` | 182 |
| `edge/eventos-despachante/index.ts` | 41 |
| `edge/eventos-inbox/index.ts` | 33 |
| `edge/tarefas-api/index.ts` | 19 |
| `edge/tarefas-inbox/index.ts` | 22 |
| `edge/_shared/promo-tarefas/inbox.ts` | 48 |
| `edge/_shared/promo-tarefas/api.ts` | 70 |
| `src/adapters/supabaseTarefasPainel.ts` | 118 |
| `scripts/integracao-excecoes.json` | 13 |
| `scripts/chaves-mestras-excecoes.json` | 17 |

### Lidos por extração (conteúdo relevante, não linha a linha)

| Arquivo | Como |
|---|---|
| 63 contratos em `contratos/eventos/*/v*.json` | Extração de todos os campos, obrigatórios, listas de valores e descrições; 2 lidos inteiros (`tarefa.concluida/v2.json`, `pedido.criado/v1.json`) |
| 10 scripts em `scripts/*.mjs` (1.509 linhas) | Cabeçalho de documentação e mensagens de reprovação de cada um |
| `edge/_shared/promo-tarefas/`: `eventos.ts`, `assinatura.ts`, `envelope.ts`, `contrato.ts`, `chaveNegocio.ts`, `http.ts`, `banco.ts`, `bancoSupabase.ts` | Comentários, tipos e funções exportadas |
| `src/adapter.ts`, `src/hooks/tasks/workItemAggregates.ts`, `workItem.types.ts`, `workItemExtra.types.ts`, `prazoUtil.ts` | Comentários e exportações; trechos de indicadores e da régua lidos inteiros |
| `package.json` | Só o bloco de scripts |
| Painéis `01-visao-geral.md`, `10-pessoas.md`, `13-sistemas.md` | Títulos e toda linha sobre tarefa, evento, fila, prazo e pendência |
| Painéis `02` a `09`, `11`, `12` | Lista de indicadores (nome e fonte) de cada seção |

### Não lidos, e por quê

- **Painéis linha a linha** (2.672 linhas): o brief pede leitura integral; não coube no orçamento da sessão depois do SQL de 4.367 linhas. Li a estrutura e os indicadores de todos, e em detalhe só o que toca tarefas e integrações. Alertas, OKRs, armadilhas e referências de mercado de cada painel **não** foram lidos.
- `edge/_shared/promo-tarefas/horasUteis.ts` (344) e a cópia em `src/hooks/tasks/horasUteis.ts`: a regra foi lida em `docs/dias-uteis.md` e no SQL.
- `edge/_shared/promo-tarefas/contratos.gerado.ts` (827): gerado a partir dos contratos.
- `edge/_shared/promo-chaves/cnpj.ts`, `sessao.ts`: fora das perguntas.
- Demais arquivos de `src/` (telas em `src/components/`, hooks, `src/lib/`, `src/hospedeiro/`, outros adaptadores): interface do quadro; não mudam o que é registrado.
- `manifesto/*.json` (49 arquivos), `contratos/compat.lock.json`, `bun.lock`, `deno.lock`: gerados (impressões digitais).
- `.github/workflows/*.yml` (6 arquivos): só os nomes foram vistos.
- Testes (`*.test.*`, `edge/testes/`, `host-teste/`) e `scripts/testar-banco.sh`.
- **Nenhum banco consultado.** O que está ligado em produção em cada sistema (destinos cadastrados, eventos realmente saindo, feriados carregados) é **NÃO VERIFICADO**.
