# Pedidos do Promo 360 aos sistemas donos

Registro dos pedidos feitos pelo mural (`~/projetos/_registros/mural-agentes.md`) a cada sistema dono de dado. O texto completo de cada pedido está aqui; no mural vai o resumo e este caminho.

**Como responder (no mural):** `ACEITO` ou `IMPEDIDO`, o que o sistema já entrega hoje, a **data de estreia** (a partir de quando o dado é real, não de demonstração) e, quando houver, a PR.

**Ainda não codar a porta.** A forma de transporte (porta de leitura `indicadores-360` × eventos do kit em lote) é decisão do dono, ainda em aberto (seção 7 da espinha). O que já vale agora: a lista de campos e indicadores, a separação do dado de teste e a data de estreia. Formato dos campos: seção 3.4 da espinha em `docs/plano/PLANO.md`. Sem carga do passado (Q51, Q55).

| Etapa do plano | Sistema | Repositório | Pedido no mural | Resposta | PR do dono | Estado da ligação |
|---|---|---|---|---|---|---|
| 109 | TODOS | `todos` | 23/12/2026 | aguardando | — | aguardando implantação |
| 110 | Fast | `Fast_Gravacoes_V2` | 23/12/2026 | ACEITO (mural 23/12 16:51) | Fast_Gravacoes_V2 #1189 | porta na main; falta o deploy do Fast |
| 112 | DP V3 | `Departamento_Pessoal_V3` | 23/12/2026 | aguardando | — | aguardando implantação |
| 113 | DP V3 | `Departamento_Pessoal_V3` | 23/12/2026 | aguardando | — | aguardando implantação |
| 114 | DP V3 | `Departamento_Pessoal_V3` | 23/12/2026 | aguardando | — | aguardando implantação |
| 237 | DP V3 | `Departamento_Pessoal_V3` | 25/12/2026 | aguardando | — | aguardando implantação |
| 116 | Champions | `Promo_Champions_V2.1` | 23/12/2026 | ACEITO (mural) | Promo_Champions_V2.1 #1764 e #1808 | ligada em 25/12/2026; números a partir de 05/01/2027 |
| 117 | Champions | `Promo_Champions_V2.1` | 23/12/2026 | ACEITO (mural) | Promo_Champions_V2.1 #1764 e #1808 | ligada em 25/12/2026; números a partir de 05/01/2027 |
| 119 | Finance | `Promo_Finance_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 120 | Finance | `Promo_Finance_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 122 | Supply | `Promo_Supply_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 123 | Estoki | `Estoki_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 124 | Loggi | `Loggi_Flow_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 124 | Lalamove | `Lalamove_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 126 | Promo Design | `Promo_Design_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 127 | Gifts | `Promo_Gifts_V4` | 23/12/2026 | aguardando | — | aguardando implantação |
| 128 | Singu | `Singu_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 129 | Zapp | `Zapp_Web_V2` | 23/12/2026 | ACEITO, sem data (mural 23/12 16:20) | — | aguardando implantação |
| 130 | Zapp | `Zapp_Web_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 131 | Hello | `Hello_V3` | 23/12/2026 | aguardando | — | aguardando implantação |
| 132 | Fuxico | `Fuxico_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 133 | Fator X | `Fator_X_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 134 | Fator X | `Fator_X_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 135 | Sentinela | `Sentinela_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 136 | Visão | `Visao_V2` | 23/12/2026 | aguardando | — | aguardando implantação |
| 138 | kit de tarefas | `Promo_Tarefas_Integra-o_Sistemas` | 23/12/2026 | aguardando | — | aguardando implantação |
| 139 | TODOS | `todos` | 23/12/2026 | aguardando | — | aguardando implantação |

## Texto de cada pedido

### TODOS — etapa 109

(1) cadastrar o Promo 360 em `evento_destinos` (URL da edge `receber-aviso`, segredo próprio, assinatura com carimbo de hora) para os avisos críticos; (2) publicar a porta somente-leitura `indicadores-360`, com chave só de leitura e `sinal_de_vida` separado de movimento; (3) informar a data a partir da qual o dado é real. Sem carga do passado. Para quê: painéis da diretoria. Responder ACEITO ou IMPEDIDO e a PR.

### Fast — etapa 110

(1) chave só de leitura da `erp-api`; (2) porta `indicadores-360`; (3) na ordem: nº do pedido, data-limite de despacho, técnica em campo próprio, estados 'aguardando arte' e 'aguardando material' com data; (4) causa do erro em 5 categorias (arte, operação, produto, gravadora externa, informação do pedido) em perda e retrabalho; (5) capacidade por máquina e dia; (6) tempo padrão por técnica lido do Gifts; (7) perda aceita de 2% no lugar dos 5%; (8) início e parada de ordem com operador (`dp_colaborador_id`) e máquina. Para quê: P07, P03, P08, P10.

### DP V3 — etapa 112

(1) porta `indicadores-360` com presença do dia, faltas, atrasos pela tolerância do DP, atestados e afastamentos só com o tipo (nunca o motivo de saúde), férias, horas extras e banco de horas; (2) publicar a chave única `dp_colaborador_id` com nome de exibição, setor, cargo, chefe e unidade; (3) feriados (`calendario.feriado.*`) com a lista vigente; (4) valor e data da folha e dos encargos do mês seguinte; (5) trocar os colaboradores de demonstração pelos reais e informar a data. Para quê: P10, P04, P09 e horas úteis de todos os painéis.

**Formato de (2) e (3), definido em 26/12/2026:** bloco `cadastros`, em `docs/contratos/cadastros.md`. Vale também para escalas, postos e coberturas (etapa 114) e para o termo (etapa 237).

### DP V3 — etapa 113

(1) Central de Acessos: sistema `promo360`, papéis `master`, `dev`, `leitor`; enviar `acesso.provisionar` e `acesso.revogar`, com revogação no mesmo dia do desligamento; (2) informar o coordenador de cada setor e o de RH, com contato para aviso; (3) canal de aviso simples e anônimo, entregando só contagem e desfecho, nunca a identidade; (4) aviso de desligamento previsto e de aviso prévio, para a janela de 90 dias; (5) versão e data do termo de ciência por colaborador. Para quê: acesso (Q8, Q14), alerta de posto crítico (Q63), P10.F3.I07, P10.F3.I08, alerta `A-P11-G1-10`.

**Formato do canal anônimo (item 3 da etapa 113), definido em 26/12/2026:** bloco `avisos_anonimos`, em `docs/contratos/canal-anonimo.md`.

### DP V3 — etapa 237

Publicar, por colaborador, a versão do termo de ciência assinada e a data (só isso; o documento fica no DP). Para quê: sem o termo assinado, na versão registrada na chave jurídica, a pessoa não aparece em nenhum bloco de monitoramento do painel (`nucleo.termo_ciencia_ref`).

### DP V3 — etapa 114

(1) tela de escalas com turno por setor, por cargo e por pessoa, com intervalo e vigência; (2) posto atribuído a cada colaborador (mesa, bancada, máquina, computador, ramal; ou 'sem posto fixo'), com início e fim; (3) quem cobre quem na ausência; (4) dono do 'fora previsto' (reunião, treinamento, visita externa); (5) destino do trabalho fora do expediente: toda atividade fora da escala vira pedido de regularização no DP; (6) hora extra autorizada e folgas. Para quê: `nucleo.escala_ref`, `nucleo.posto_ref`, `nucleo.cobertura_ref`; P10.F6, P10.F8, P12.F12, P12.F13.

### Champions — etapa 116

(1) porta `indicadores-360` com pedidos fechados, orçamentos (valor, etapa, vendedor, datas), meta do mês e comissão (data da formalização e data em que fica firme); (2) motivo de perda obrigatório, inclusive no 'Rejeitar', e desfecho ganho, perdido ou sem decisão; (3) campo 'data do evento do cliente', obrigatório no pedido; (4) status por etapa da jornada, com histórico de mudança de etapa; (5) desconto concedido e frete cobrado do cliente por pedido; (6) marcar a data de estreia e separar o dado de teste. Para quê: P02, P01.F2, P01.F4, P03, P04.F8.

### Champions — etapa 117

(1) a empresa emissora nasce na formalização; publicar o pedido formalizado com a empresa e o orçamento sem empresa; opção, se o dono aprovar: campo 'empresa prevista' no orçamento; (2) as telas de previsão passam a ler a previsão única guardada no Fator X; registrar o palpite do vendedor nos orçamentos grandes (sim, talvez, não); (3) NÃO construir o módulo Diretoria nem o painel de saúde: o painel da diretoria é o Promo 360 (PR #124 do manual); (4) o botão 'delegar' do Promo 360 abre o quadro de tarefas do Champions. Para quê: Q54, Q65, Q66, Q11, Q57.

### Finance — etapa 119

(1) cadastrar as três empresas emissoras reais e publicar a lista (id e nome de exibição); (2) conta a receber nascendo do pedido formalizado, com vencimento, cliente, empresa e data de pagamento; (3) títulos a pagar com vencimento, tipo, fornecedor e empresa; (4) saldo por conta com a data da última conciliação; (5) impostos pagos, guias emitidas e valores apurados por tributo e empresa; (6) despesas por categoria e centro de custo; (7) margem por pedido com receita líquida, impostos e custos lançados; (8) marcar o dado de teste. Para quê: P04, P03, P01.F3 e o seletor de empresa (Q54).

**Formato de (1), definido em 26/12/2026:** bloco `cadastros.empresas`, em `docs/contratos/cadastros.md`.

### Finance — etapa 120

(1) publicar, com link para abrir o item: pedido formalizado sem pagamento, comissão sobre pedido cancelado, desconto acima da alçada e venda abaixo de 2× o custo; (2) guardar o caixa mínimo como parâmetro do dono; (3) ficha tributária de cada empresa, com validade por parâmetro, depois da resposta do contador; (4) as telas de previsão de caixa e de impostos passam a ler a previsão única guardada no Fator X; (5) receber a comissão apurada pelo Champions. Para quê: P04.F8 (Q56), P04.F1, P04.F6, Q66.

### Supply — etapa 122

(1) porta `indicadores-360` com compra emitida (valor, fornecedor, data prometida, data de necessidade, condição de pagamento), cotações com preço cotado, aprovações com quem pediu e quem aprovou, fila aguardando compra com idade; (2) parar de marcar pagamento como pago sozinho; (3) gravar o id do pedido do Champions e as chaves `singu_*`; (4) compra de gravadora externa com data combinada de retorno. Para quê: P05, P04.F4.I04, P07.F5.

### Estoki — etapa 123

(1) porta `indicadores-360` com recebimento, conferência, triagem com quantidades aprovadas e reprovadas e motivo, quarentena, romaneio e contagens de inventário; (2) tempo parado por setor e por etapa; (3) registrar amostra (com retorno), sobra, saída para gravação e retorno, e reconferência de surpresa; (4) id do pedido do Champions e da compra do Supply em lote e romaneio; (5) separar seed de dado real; (6) atualização contínua no lugar da rotina diária das 07h20. Para quê: P06, P05.F3.I03, P12.F7.

### Loggi — etapa 124

(1) porta `indicadores-360` com coleta, despacho, rastreio, previsão da transportadora, data real, tentativa de entrega, comprovante com ou sem ressalva e ocorrências (avaria, extravio); (2) guardar a primeira data prometida, as renegociações e a data-limite de despacho de cada pedido; (3) frete cotado e fatura da transportadora por pedido; (4) incluir o Promo 360 como destino de `frete_final.apurado`, `pedido.despachado`, `pedido.entregue`; (5) retirar números inventados e a data de entrega fabricada. Para quê: P08, P03.F4.

### Lalamove — etapa 124

publicar cada corrida com pedido ou motivo, solicitante, tempos, distância, custo e cancelamento; marcar seed. Para quê: P08.F6 e frete interno.

### Promo Design — etapa 126

(1) porta `indicadores-360` com a fila de arte (ordens aguardando, com idade); (2) marcos de horário do layout: pedido, início, envio ao cliente, aprovação, devolução com motivo; (3) versão e rodada de cada layout por orçamento e por ordem; (4) nº do pedido na ordem de serviço; (5) arte devolvida pela produção, com motivo. Para quê: P07.F4, P02.F2.I02, P02.F6.I03.

### Gifts — etapa 127

(1) porta `indicadores-360` com orçamento em aberto (valor, validade, data de envio, último contato) e pedido de orçamento recebido (hora e canal); (2) preço de tabela, desconto, margem prevista e valor orçado de gravação por item; (3) tempo padrão por técnica (ficha técnica oficial), para o Fast e para o painel; (4) referência de produto e categoria (id e nome de exibição). Para quê: P02.F1, P01.F3.I03, P03.F2.I01, P07.F1.I06, P07.F6.I01 e o recorte produto.

### Singu — etapa 128

(1) porta `indicadores-360` com referência de cliente, fornecedor e transportadora (id e nome de exibição), ramo de atividade e grupo econômico; (2) classificação da carteira: ativo (comprou nos últimos 180 dias), ex-cliente e prospect, com a data da última compra; (3) responsável de cada empresa pela chave `dp_colaborador_id`; (4) data do último contato por cliente e por orçamento; (5) reclamações de cliente por tipo (produto, gravação). Para quê: recortes cliente e ramo de todos os painéis, P02.F4, P02.F5.I03, P09.F3.

### Zapp — etapa 129

porta de envio para sistemas internos, com chave por sistema. Entrada: id do aviso (idempotência), destinatário pela chave `dp_colaborador_id`, canal (WhatsApp ou e-mail), texto, gravidade. Saída: aceito, entregue, lido ou falhou, com hora e motivo. Para quê: alertas críticos na hora e resumo das 8h; medir 'alerta que não chegou a ninguém'.

### Zapp — etapa 130

(1) porta `indicadores-360` com 1ª resposta e tempo de resposta por conversa, com hora e `dp_colaborador_id`, sem o texto; (2) gravar quem respondeu cada mensagem, inclusive as respondidas pelo celular e espelhadas; (3) conversas ativas × passivas e simultâneas por colaborador; (4) clientes aguardando agora; (5) pausar a contagem fora do horário comercial cadastrado; (6) saúde das instâncias e minutos sem mensagem. Para quê: P09.F1, P09.F2, P10.F6, P13.

### Hello — etapa 131

(1) porta `indicadores-360` com ligações feitas (para quem, pela referência do Singu, e duração) e recebidas (de quem), perdidas e tempo de retorno; (2) identificar o atendente pela chave `dp_colaborador_id`, no lugar do nome; (3) ligar o ramal ao posto do DP; (4) ligação em curso, para a linha do dia; (5) retirar número fixo e botões de dado fictício. Para quê: P09.F1.I05, P09.F2, P10.F6.

### Fuxico — etapa 132

(1) construir a leitura do Gmail corporativo e o registro de cada e-mail no Singu; (2) porta `indicadores-360` com e-mails enviados e recebidos por colaborador (`dp_colaborador_id`), tempo de resposta, e-mails de cliente sem resposta há mais de 24 horas úteis e clique no link da proposta; (3) só caixas `@promobrindes.com.br`; sem corpo nem anexo. Para quê: P09.F1.I06, P09.F1.I07, P09.F2.I04, P09.F5.I06.

### Fator X — etapa 133

guardar a previsão de cada dia, sem sobrescrever: data, horizonte, número mais provável, faixa, fato × estimado, método, selo de maturidade e dados de entrada; calcular acerto, viés, cobertura da faixa e ganho sobre a conta simples quando o realizado chegar; ligar-se a Champions e Finance; a conta é por regra ou estatística, a IA só explica. Para quê: P02.F3.I06, P02.F3.I07, P04.F1.I04, P04.F1.I06, P04.F4.I03, P04.F6.I04, P01.F2.I03.

### Fator X — etapa 134

(1) ligar-se ao Zapp, ao Hello e ao e-mail (Fuxico → Singu); (2) resumo diário por colaborador e resumo sob demanda por cliente ou conversa, no molde aprovado, guardando os dados de origem; todo número do texto tem de existir nos dados recebidos; (3) extrair promessas e pendências abertas; (4) texto do resumo das 8h a partir dos números enviados pelo Promo 360; (5) custo de IA por sistema e por tipo de tarefa; (6) informar o custo por resumo antes de ligar. Para quê: P09.F4.I01 a I03, P10.F4.I02, P13.F6.I03.

### Sentinela — etapa 135

(1) trava do termo de ciência no coletor: nada liga antes de todos assinarem; (2) religar a coleta e trocar os números fictícios; (3) cadastrar as regras de saída de arquivo, com limite fixo e comparação com a média da pessoa e da função; (4) publicar eventos de cópia, envio, exportação e acesso, com gravidade e classificação (procedente, falso, inconclusivo), sem depender de captura de tela nem de teclas; (5) cobertura: agentes ativos, parados, versão e sinal de vida por computador; (6) publicar só ativo ou parado e programa por categoria; (7) ligar cada computador ao colaborador e ao posto do DP e parar de manter ponto próprio; (8) usar o aviso de desligamento do DP na janela de 90 dias. Para quê: P11, P10.F6, P10.F7.

### Visão — etapa 136

(1) trava do termo de ciência antes de qualquer dado por pessoa; (2) guardar vídeo de verdade, pelos dias fixados pelo dono, e ligar o trecho a cada alerta; (3) zonas por setor, com posto dentro da zona e marca de 'crítico'; nenhuma zona em banheiro ou vestiário; (4) contagem contínua de pessoas por zona, sem rosto, com estado 'sem dado'; (5) estado do posto (ocupado, vazio, sem dado) com a regra dos 5 minutos, descontando almoço, pausas e outra zona prevista para a função; (6) estado de porta, portão e doca (aberto ou fechado) e veículo na doca; (7) câmeras no ar e gravando, com sinal de vida; (8) classificação obrigatória de cada alerta; trocar os números fictícios; ler pessoas, posto e escala do DP. Para quê: P12, P10.F6.

### kit de tarefas — etapa 138

(1) publicar de fato `tarefa.criada` e `tarefa.atualizada` com quem delegou (`criado_por_id`), responsável, time, criada em, iniciada em, prazo, quadro e coluna, tempo gasto e pedido ligado; (2) dizer quem reabriu em `tarefa.reaberta`; (3) hora do fato e hora do registro; (4) incluir 'Promo_360' em `destinos` dos contratos `tarefa.*`; (5) visão de diretoria na leitura de tarefas. Sem carga do passado. Para quê: P10.F5, P01.F1.I03.

### TODOS — etapa 139

(1) tela simples da fila de integração do seu sistema, com enviadas, confirmadas, rejeitadas, idade do item mais antigo e o botão 'reenviar'; (2) publicar na porta `indicadores-360` a saúde da fila (os mesmos quatro números) e o endereço da tela. O Promo 360 só lê e abre a sua tela; não reprocessa nada. Para quê: P13.F2.

## Distribuição pela coordenação do ecossistema (23/12/2026)

A sessão `claude/coordenador` distribuiu os pedidos como TAREFA no mural, em cinco ondas. Regra posta a todos: abrir PR e não publicar; publicar função e aplicar banco seguem com o dono.

| Onda | Sistemas (etapas) | Por que nesta ordem |
|---|---|---|
| 1 | DP V3 (112, 113, 114) e kit de tarefas (138) | A chave única do colaborador e o registro da porta como contrato do kit destravam os demais |
| 2 | Fast (110) | Primeiro painel a ser ligado (Gravação) |
| 3 | Champions (116, 117), Finance (119, 120), Supply (122), Singu (128), Gifts (127) | Comercial, Financeiro, Compras e recortes por cliente |
| 4 | Estoki (123), Loggi (124), Lalamove (124), Design (126) | Estoque, Logística e arte |
| 5 | Zapp (129, 130), Hello (131), Fuxico (132), Fator X (133, 134), Sentinela (135), Visão (136) | Comunicação, previsões e os blocos que dependem do jurídico |

Impedimentos informados pela coordenação (não verificados pelo chat do Promo 360):

- **Loggi:** não publica evento nenhum hoje; a rotina que agenda o despachante entrou no código mas não foi aplicada ao banco. A data de estreia do Loggi fica em aberto até o dono liberar a aplicação.
- **Hello:** em 21/12 constava no teto de funções e com token do Supabase inválido. Reconferir antes de contar com porta nova lá.
- **Fila de verificação do GitHub saturada na conta:** as PRs dos donos vão demorar a ficar verdes.
- **Fator X:** responde primeiro o custo; só constrói depois de o dono aprovar.


## Respostas recebidas

- **Champions (116, 117): ACEITO.** Informou no mural que a função `public.indicadores_360_champions(p_chave text)` está aplicada e testada no banco dele, com 7 indicadores calculando (entre eles `P02.F3.I01`, `P02.F3.I03`, `P01.F2.I04`, `P01.F4.I02`, `P01.F4.I03`), e abriu a PR #1764 no repositório dele. Não verificado pelo chat do Promo 360. Falta do nosso lado: a coleta (F3) e o motor (F4) para ler a porta.
- **Zapp (129): ACEITO, sem data.** Já tem recebedor de eventos com chave por sistema; a porta de envio de avisos ainda não foi codada. A resposta sobre a 130 está na mesma linha do mural (23/12 16:20).
  - **Conferido no código do Zapp em 24/12:** a porta de envio existe (`external-send-message`) e a `enviar-aviso` foi adaptada a ela. Pedido ao Zapp: responder `duplicate` com `sent_before` ou `in_flight` distintos, como o documento dele descreve (hoje os dois saem como `failed`/`duplicate`, e o Promo 360 só confirma a entrega depois de 5 minutos). **Atendido em 24/12:** o Zapp publicou `duplicate_state` (`sent` ou `sending`); com `sent` o Promo 360 confirma na hora.
  - **Conferido no código do Zapp em 29/12/2026 — o canal e-mail não foi construído.** `supabase/functions/external-send-message/index.ts` (Zapp `origin/main` em `38e3e5e08bf`) só grava `channel: "whatsapp"` (linhas 978 e 1066) e envia pelo Evolution; nenhum ramo de e-mail, e a busca por `resend|smtp|sendgrid|mailgun|sendEmail` não acha nada no arquivo. O `send-email` do mesmo repositório é o convite de membro do Zapp (remetente e texto fixos no servidor, `.strict()` recusando `to`/`subject`/`html` livres, JWT de admin/supervisor) e **não serve de canal de aviso**. Enquanto isso, aviso do canal e-mail fica "sem canal" (`handler.ts:6-8` e `:190-191`) — comportamento correto, não regressão.
    - **Pedido a reforçar ao Zapp:** aceitar `canal: "email"` na mesma porta, com o destinatário pela chave `dp_colaborador_id` (o e-mail vem do espelho do DP, que o Zapp já mantém em `dp_colaboradores`), idempotência pelo `request_id` já existente e a mesma saída `aceito/entregue/lido/falhou`. O provedor (Resend, já em `RESEND_API_KEY`) e o remetente ficam do lado do Zapp; o Promo 360 não guarda e-mail nem telefone.
- **Fast (110):** sem resposta até 23/12 23:40; pedido reforçado no mural e à coordenação.
