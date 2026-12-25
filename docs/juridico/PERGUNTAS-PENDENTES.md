# Perguntas pendentes do Promo 360 — advogado, contador e dono

Criado em 25/12/2026, a pedido do dono, para nenhuma pergunta se perder. O dono leva as pautas ao advogado e ao contador (decisão de 25/12/2026) e traz as respostas; quem recebe a resposta preenche a coluna **Resposta** deste arquivo, com a data e quem respondeu.

Este arquivo junta em um lugar só o que estava espalhado em:

- `docs/MELHORIAS-E-DECISOES.md`, seção 4 (pontos legais) e seção 8.5;
- `docs/paineis/complementos/27a-risco-de-furto.md` (limites legais e lista do advogado);
- `docs/paineis/complementos/27b-ausencia-do-setor.md`, seções 7.2 e 7.3;
- `docs/paineis/complementos/42-cruzamento-linha-do-dia.md`, seção 9.3 e lista do advogado;
- `docs/paineis/complementos/36-previsoes.md`, seções 6.2 e 6.3 (contador);
- `Promo_Ecossistema/ECOSSISTEMA/anexos/CONSULTA-AO-CONTADOR.md` (notas fiscais; rascunho de 21/12/2026, ainda não enviado).

Serve de base às etapas 235 e 236 do plano (`docs/plano/PLANO.md`).

## Como ler

- **Situação:** `sem resposta`, `resposta parcial` ou `respondida`.
- **Trava que libera:** o nome da chave jurídica em `config.chave`. Em 25/12/2026 as oito estão desligadas e sem parecer: `tempo_fora_por_pessoa`, `pessoa_onde_esteve`, `linha_do_dia_individual`, `comparacao_entre_pessoas`, `sentinela_por_pessoa`, `sentinela_tela_e_teclas`, `resumo_ia_ligacoes`, `reconhecimento_facial`. Enquanto a chave está desligada, o painel não mostra o bloco correspondente.
- **Grau de conferência:** quase todas as decisões de tribunal citadas foram lidas em notícia jurídica, não no acórdão original. Onde isso vale, está escrito **NÃO VERIFICADO no original**. O advogado precisa confirmar a decisão antes de se apoiar nela.

## Placar em 25/12/2026

| Pauta | Perguntas | Respondidas | Parciais | Sem resposta |
|---|---|---|---|---|
| A. Advogado | 47 | 0 | 0 | 47 |
| B. Contador — impostos e previsão | 25 | 0 | 1 | 24 |
| C. Contador — notas fiscais e folha | 21 | 0 | 0 | 21 |
| D. Dono | 12 | 0 | 0 | 12 |
| **Total** | **105** | **0** | **1** | **104** |

---

## A. Pauta do advogado

### A1. Base legal, termo de ciência e relatório de impacto

| # | Pergunta | Por que importa | Trava que libera | Situação | Resposta |
|---|---|---|---|---|---|
| A01 | Qual é a base legal do monitoramento de colaboradores (câmera, computador, ponto)? Consentimento de empregado é considerado base fraca; qual usar? | Sem base definida, nenhum dado por pessoa pode ser ligado | todas | sem resposta | |
| A02 | A base é uma só, ou há uma para a contagem por setor (sem identificar a pessoa) e outra para o cruzamento por pessoa? | A contagem por setor pode ligar antes do resto | `pessoa_onde_esteve`, `tempo_fora_por_pessoa` | sem resposta | |
| A03 | O termo de ciência precisa citar expressamente: "posto atribuído", "cruzamento de câmera, ponto e computador", "padrões de ausência", "base da pessoa e comparação entre pessoas" e "prevenção de furto e de vazamento" como finalidade? | A LGPD (art. 6º, lida no texto) pede finalidade específica; termo genérico não cobre cruzamento novo | todas | sem resposta | |
| A04 | O termo antigo, já assinado, cobre o que o painel vai mostrar, ou todos precisam assinar um novo? | O manual (RN-36) só deixa ligar monitoramento depois de todos assinarem | todas | sem resposta | |
| A05 | O termo e o aviso de câmera alcançam diaristas, terceiros e motoristas de transportadora? | Eles aparecem nas câmeras e nas zonas | `pessoa_onde_esteve` | sem resposta | |
| A06 | É preciso teste escrito de legítimo interesse (finalidade, necessidade, equilíbrio) para o cruzamento de três fontes por pessoa? Quem assina? | LGPD, art. 10 (lido no texto) | `linha_do_dia_individual` | sem resposta | |
| A07 | É preciso relatório de impacto antes de ligar? Com que conteúdo mínimo? | LGPD, art. 38 (lido). A autoridade já recusou relatório genérico em caso de reconhecimento facial (notícia; NÃO VERIFICADO no original) | `linha_do_dia_individual`, `reconhecimento_facial` | sem resposta | |
| A08 | O colaborador pode pedir revisão de um alerta ou indício gerado pelo sistema e conhecer os critérios? Como atender? | LGPD, art. 20 (lido): revisão de decisão tomada só por sistema, inclusive perfil profissional | `sentinela_por_pessoa`, `comparacao_entre_pessoas` | sem resposta | |

### A2. Tempo fora do posto, pausas e jornada

| # | Pergunta | Por que importa | Trava que libera | Situação | Resposta |
|---|---|---|---|---|---|
| A09 | Medir o tempo fora do posto por pessoa é compatível com as decisões do TST sobre controle de ida ao banheiro, sabendo que saídas de até 5 minutos são ignoradas, almoço e pausas são descontados e não há câmera em banheiro nem vestiário (Q43)? | Jurisprudência do TST trata restrição por tempo ou número de idas como abuso, com dano presumido (NÃO VERIFICADO no original) | `tempo_fora_por_pessoa` | sem resposta | |
| A10 | Convém esperar o julgamento do Tema 117 do TST (processo 133-52.2023.5.05.0008) antes de ligar o tempo fora por pessoa? | A tese vai ser obrigatória e trata exatamente desse controle (NÃO VERIFICADO no original) | `tempo_fora_por_pessoa` | sem resposta | |
| A11 | "Avise o coordenador ao sair de posto crítico" é defensável? E "peça autorização"? | O TST aceitou aviso e espera de substituto em linha de produção, sem recusa nem limite (NÃO VERIFICADO no original) | `tempo_fora_por_pessoa` | sem resposta | |
| A12 | Padrões individuais de ausência (sempre no mesmo horário, sempre em dupla) podem ser guardados? Por quanto tempo? | São perfil de comportamento, dado pessoal (LGPD, art. 12, § 2º, lido) | `tempo_fora_por_pessoa` | sem resposta | |
| A13 | O Anexo II da NR-17 (teleatendimento) se aplica ao comercial, que atende por telefone e WhatsApp? | Se aplicar: duas pausas de 10 min fora do posto, monitoramento não pode acelerar o trabalho, vedada a exposição pública de avaliações | `comparacao_entre_pessoas`, `tempo_fora_por_pessoa` | sem resposta | |
| A14 | Tempo de vestiário e de troca de uniforme conta como jornada? | Afeta o alerta de ausência no início e no fim do turno (C7) | `tempo_fora_por_pessoa` | sem resposta | |
| A15 | O painel vai enxergar trabalho fora do expediente (login, mensagens, e-mail). O que a empresa deve fazer com essas horas: pagar, compensar ou bloquear o acesso? | A 7ª Turma do TST aceitou hora de entrada e saída do sistema como marco de jornada (ARR-20664-95.2014.5.04.0011; NÃO VERIFICADO no original). O painel não pode "saber" e a empresa não agir | `linha_do_dia_individual` | sem resposta | |
| A16 | Que regra interna sobre mensagens e cobrança por WhatsApp fora do horário evita condenação? | Há condenação por cobrança de meta fora do expediente (3ª Turma do TST; NÃO VERIFICADO no original) | — | sem resposta | |
| A17 | Cartão de ponto com horários sempre iguais: o que fazer quando o painel mostrar esse padrão? | Súmula 338, III: é inválido como prova e inverte o ônus (NÃO VERIFICADO no original) | — | sem resposta | |
| A18 | O tempo fora do posto pode, em alguma hipótese, entrar em prêmio, comissão, ranking ou advertência? | O TST manteve indenização a atendente cujo prêmio caía com as pausas (NÃO VERIFICADO no original). Decisão atual do dono: nunca (Q43) | `tempo_fora_por_pessoa` | sem resposta | |

### A3. Câmeras, rosto e prova em vídeo

| # | Pergunta | Por que importa | Trava que libera | Situação | Resposta |
|---|---|---|---|---|---|
| A19 | Reconhecimento facial para saber quem entrou em uma área ou quem está no posto: pode? Com que base, já que biometria é dado sensível e legítimo interesse não serve? | LGPD, art. 11 (lido). Hoje o painel usa posto atribuído, sem rosto (Q49) | `reconhecimento_facial` | sem resposta | |
| A20 | Convém esperar a norma de biometria da ANPD (consulta de 2025, conclusão prevista para 2026) antes de qualquer uso de rosto? | Notícia e página oficial vistas em resumo | `reconhecimento_facial` | sem resposta | |
| A21 | Uniforme por cor como indício de quem é a pessoa e crachá em área restrita: algum cuidado? | Alertas D1 e D4 do estudo de ausência | `pessoa_onde_esteve` | sem resposta | |
| A22 | Câmera na doca apontada para veículos e motoristas de terceiros: que aviso colocar e que cláusula pôr no contrato com as transportadoras? | Estudo de furto, item 8 | `pessoa_onde_esteve` | sem resposta | |
| A23 | Câmera escondida pode ser usada em alguma hipótese de apuração? | A pesquisa não achou decisão que autorize. Decisão atual: não usar | — | sem resposta | |
| A24 | Guarda de vídeo por 30 dias, com o trecho ligado a um alerta guardado até o caso encerrar (Q89): está adequado? | Não há prazo legal único; 30 dias é costume de mercado (NÃO VERIFICADO) | — | sem resposta | |
| A25 | Como guardar e extrair vídeo para que valha como prova (quem extrai, registro de data e de acessos, selo)? | Print sozinho já foi recusado (TRT-8, ROT 0000130-82.2024.5.08.0007; NÃO VERIFICADO no original). Usa-se por analogia a cadeia de custódia do processo penal | — | sem resposta | |
| A26 | Confirmar onde não pode haver câmera: banheiro, vestiário, área de descanso. Copa e refeitório podem? | O TST condena câmera em banheiro e vestiário e admite em copa quando não há abuso (NÃO VERIFICADO no original) | — | sem resposta | |

### A4. Computador, e-mail, WhatsApp e ligações

| # | Pergunta | Por que importa | Trava que libera | Situação | Resposta |
|---|---|---|---|---|---|
| A27 | O Sentinela registra tela e teclas. O guia de legítimo interesse da ANPD (Exemplo 7, lido no texto) dá como não admitido o programa que registra o que se digita para medir produtividade, mesmo com aviso prévio. A empresa pode manter essa captura? | Hoje o painel não usa tela nem teclas, mas o sistema dono captura | `sentinela_tela_e_teclas` | sem resposta | |
| A28 | Tela e teclas podem ser usadas só em apuração aberta, caso a caso? Com que formalidade? | Estudo de furto, item 6 | `sentinela_tela_e_teclas` | sem resposta | |
| A29 | Qual a base legal dos alertas de computador por pessoa (cópia de arquivos, uso de pendrive, envio para fora)? | Estudo de furto, item 1 | `sentinela_por_pessoa` | sem resposta | |
| A30 | Pontuação de risco por pessoa: pode existir? Com quais limites (critérios abertos, decisão humana registrada, sem dado de saúde)? | LGPD, art. 20. Risco de virar "lista negra" | `sentinela_por_pessoa` | sem resposta | |
| A31 | Leitura de e-mail corporativo: só caixas `@promobrindes.com.br` e resumo só de conversas com clientes e fornecedores. É suficiente? | Seção 4 das decisões | `linha_do_dia_individual` | sem resposta | |
| A32 | Como garantir que WhatsApp pessoal aberto no computador da empresa não seja lido nem resumido? | Em 2026 o TST anulou uma justa causa porque a empresa leu WhatsApp pessoal em computador corporativo (NÃO VERIFICADO no original) | `sentinela_por_pessoa` | sem resposta | |
| A33 | Gravação de ligações e resumo por IA: pode? Com que aviso ao colaborador e ao cliente? | A pesquisa não achou orientação da ANPD | `resumo_ia_ligacoes` | sem resposta | |
| A34 | O colaborador tem direito de ver o próprio resumo diário feito por IA e de pedir correção? Como? | Estudo de cruzamento, item 6 | `linha_do_dia_individual`, `resumo_ia_ligacoes` | sem resposta | |

### A5. Comparação entre pessoas e assédio

| # | Pergunta | Por que importa | Trava que libera | Situação | Resposta |
|---|---|---|---|---|---|
| A35 | A comparação entre pessoas (posição no grupo, média, melhor do grupo), visível a coordenadores, aumenta o risco de assédio moral organizacional? | O dono quer o comparativo (Q41) e deu acesso ao coordenador do setor e ao de RH (Q63) | `comparacao_entre_pessoas` | sem resposta | |
| A36 | Ranking com nomes pode ser mostrado? A quem? | TRT de Goiás (out/2025, processo 0010553-89.2024.5.18.0018) disse que não é assédio por si; há precedente mais duro do TST (RR-282-23.2013.5.12.0002) (NÃO VERIFICADO no original) | `comparacao_entre_pessoas` | sem resposta | |
| A37 | Indícios e medição de inatividade no computador podem fundamentar desligamento? Que aviso e que conversa precisam vir antes? | Em set/2025 um banco demitiu cerca de mil pessoas por inatividade medida; virou ação coletiva (desfecho não encontrado) | `linha_do_dia_individual` | sem resposta | |

### A6. Apuração de furto e medidas disciplinares

| # | Pergunta | Por que importa | Trava que libera | Situação | Resposta |
|---|---|---|---|---|---|
| A38 | Qual o roteiro correto de apuração interna e de entrevista em suspeita de furto? Quem conduz? | Há condenação por interrogatório com ameaça (NÃO VERIFICADO) | — | sem resposta | |
| A39 | Quando registrar boletim de ocorrência? | Estudo de furto, item 7 | — | sem resposta | |
| A40 | Revista visual de bolsas e autorização de saída de material: como fazer para ficar dentro do Tema 58 do TST (visual, impessoal, geral, sem contato)? Pode ser feita por causa de um alerta contra uma pessoa? | Tema 58, Tribunal Pleno, 24/02/2025 (NÃO VERIFICADO no original). Lei 13.271/2016 proíbe revista íntima | — | sem resposta | |
| A41 | A linha do dia (câmera + ponto + computador) pode ser usada como prova em medida disciplinar? Em que condições? | O manual prevê "prova do Visão e do Sentinela". Justa causa por improbidade sem prova gera dano moral presumido (Tema 62 do TST; NÃO VERIFICADO no original) | `linha_do_dia_individual` | sem resposta | |
| A42 | "Bateu o ponto e saiu": que gradação aplicar antes de justa causa? | Houve justa causa mantida por fraude de ponto e justa causa revertida por falta de proporcionalidade (NÃO VERIFICADO no original) | — | sem resposta | |
| A43 | Quem tem conta ativa depois de desligado: o alerta sai na hora (Q107). Há algum cuidado ao tratar o acesso de ex-colaborador como incidente? | Decisão do dono de 24/12 | — | sem resposta | |

### A7. Guarda de dados e transporte

| # | Pergunta | Por que importa | Trava que libera | Situação | Resposta |
|---|---|---|---|---|---|
| A44 | Prazo de guarda dos registros de presença, dos alertas, dos indícios e da linha do dia, sabendo que provam jornada para os dois lados. Quem pode ver? | `config.politica_retencao` tem 16 prazos propostos, sem parecer | `linha_do_dia_individual`, `pessoa_onde_esteve` | sem resposta | |
| A45 | O motivo do atestado (dado de saúde) pode aparecer para o dono? Só com autorização do colaborador? | Hoje o painel não recebe motivo de saúde. O dono pediu o motivo do atestado em 23/12 | — | sem resposta | |
| A46 | Canal de aviso anônimo (Q88): que garantias de sigilo e de não retaliação precisam estar escritas? | Nos estudos, 43% das fraudes foram descobertas por aviso de alguém (ACFE 2026) | — | sem resposta | |
| A47 | Transporte: confirmar no texto da lei os prazos de 10 dias para reclamar avaria e de 1 ano de prescrição. | Usados nos alertas de logística; não foram lidos no texto da lei | — | sem resposta | |

---

## B. Pauta do contador — impostos e previsão

Responder **para cada uma das três empresas emissoras**. Origem: `docs/paineis/complementos/36-previsoes.md`, seção 6.3. Sem as respostas B01, B02, B05, B10, B11 e B12 a previsão de impostos funciona só em modo de reserva (aproximado).

**Já informado pelo dono em 25/12/2026 (resposta parcial à B01):** Brasil Marcas — Simples, normal. Global Trade — Simples, normal. O restante ainda está indefinido. Falta: o regime da terceira empresa, o regime de cada uma para 2027 e a confirmação do contador.

| # | Pergunta | Brasil Marcas | Global Trade | Terceira empresa | Situação |
|---|---|---|---|---|---|
| B01 | Qual o regime em 2026 e qual ficou para 2027? Há pedido de opção ou exclusão em andamento? | Simples, normal (dono, 25/12/2026); 2027 a confirmar | Simples, normal (dono, 25/12/2026); 2027 a confirmar | indefinido | resposta parcial |
| B02 | Se Simples: quais anexos são usados? Qual o faturamento dos últimos 12 meses e a alíquota efetiva de cada um dos últimos 12 meses? | | | | sem resposta |
| B03 | Se Simples: optou por recolher CBS e IBS por fora da guia única? Pretende optar na janela de março de 2027? | | | | sem resposta |
| B04 | Se Simples: em 2026 apura por caixa ou por emissão da nota? Qual o efeito previsto da mudança de 2027? | | | | sem resposta |
| B05 | As receitas das três empresas se somam para o limite de R$ 4,8 milhões? Quanto falta para R$ 3,6 milhões e para R$ 4,8 milhões? **(a pergunta mais importante)** | | | | sem resposta |
| B06 | Se Presumido: por caixa ou por emissão? O imposto sobre o lucro é pago em parcela única ou em três? | | | | sem resposta |
| B07 | Se Presumido: a receita passou de R$ 5 milhões em 2026? O acréscimo de 10% já foi aplicado? Como fica o de 20% em 2027? | | | | sem resposta |
| B08 | Se Real: apuração trimestral ou estimativa mensal? Há prejuízo acumulado? | | | | sem resposta |
| B09 | Qual o valor apurado, por tributo e por mês, de janeiro de 2025 a novembro de 2026? | | | | sem resposta |
| B10 | Como é faturada a gravação: venda de mercadoria com gravação, serviço (em qual município e alíquota) ou industrialização? | | | | sem resposta |
| B11 | Qual a atividade principal, a inscrição estadual e a data de vencimento do ICMS de cada estabelecimento? | | | | sem resposta |
| B12 | A empresa recolhe a diferença de alíquota nas vendas a não contribuintes de outros estados (caso comum: cooperativa de crédito)? Por guia a cada nota ou por apuração? Em quais estados tem inscrição? Se não recolhe, com que base? | | | | sem resposta |
| B13 | Quais estados de destino cobram adicional de combate à pobreza nos nossos produtos, e de quanto? | | | | sem resposta |
| B14 | Quais produtos têm substituição tributária? A empresa já compra com o imposto retido, ou é ela que retém em algum estado? Há antecipação na entrada? | | | | sem resposta |
| B15 | Que parcela das vendas é de produto importado, com alíquota interestadual de 4%? Há benefício fiscal estadual em uso? | | | | sem resposta |
| B16 | Há créditos acumulados ou compensações em andamento que reduzam guias? | | | | sem resposta |
| B17 | Há parcelamentos de tributos (valor da parcela, dia, término) ou débitos em aberto? | | | | sem resposta |
| B18 | Folha: contribuição patronal por fora ou dentro da guia única? Valores médios e datas de INSS, FGTS e retenções. | | | | sem resposta |
| B19 | Há distribuição de lucros acima de R$ 50 mil por mês a algum sócio? Existe ata aprovando os lucros apurados até 2025? | | | | sem resposta |
| B20 | Para 2027, se fora do Simples: qual o percentual estimado de crédito de CBS e IBS sobre as compras? Quantos fornecedores são do Simples? | | | | sem resposta |
| B21 | Em 2027 a empresa vai pagar o saldo integral no mês seguinte ou usar o prazo ampliado da regra transitória? | | | | sem resposta |
| B22 | Algum cliente ou banco já propôs o pagamento dividido (o imposto separado quando o cliente paga)? Que parte do recebimento é boleto, Pix, transferência ou cartão? Quando ele passa a valer para nós? | | | | sem resposta |
| B23 | Em que dia do mês a apuração é fechada e cada guia é emitida, e por qual canal a guia chega? | | | | sem resposta |
| B24 | Há retenções sofridas nas vendas (órgãos públicos, ISS retido) que abatem o imposto a pagar? | | | | sem resposta |
| B25 | Há filiais? A apuração de ICMS é centralizada? | | | | sem resposta |

### O que o painel assumiu e o contador precisa confirmar

Origem: complemento 36, seção 6.2. O painel **não** usa esses pontos como certos.

| Ponto | O que foi lido | Grau de conferência |
|---|---|---|
| Limites do Simples: R$ 4,8 milhões por ano; sublimite de R$ 3,6 milhões para ICMS e ISS; fórmula da alíquota efetiva | LC 123, arts. 3º, 13-A e 18 | Lido no texto. Tabelas dos anexos: NÃO VERIFICADO |
| Soma das receitas de empresas dos mesmos sócios para o limite (art. 3º, § 4º) | Resumo | NÃO VERIFICADO no texto legal |
| Simples em 2027: apuração só pela emissão da nota e mudança do período dos 12 meses | Fonte secundária | NÃO VERIFICADO no texto legal |
| Presumido: acréscimo sobre receita anual acima de R$ 5 milhões — 10% desde 2026, 20% a partir de 2027 | LC 224/2025 e LC 239/2026 | Textos lidos; datas práticas de fonte secundária |
| Diferença de alíquota na venda a não contribuinte de outro estado: recolhe quem vende | LC 87 e Convênio ICMS 236/21 | Lido. Para empresa do Simples as fontes divergem: NÃO VERIFICADO |
| São Paulo: ICMS do atacado vence no dia 20 do mês seguinte, conforme o código da atividade | Regulamento paulista | Lido. O código de cada empresa está no cadastro dela |
| Gravação em mercadoria própria vendida = venda de mercadoria (só ICMS) | Resposta a consulta em São Paulo | Lido. Tema disputado |
| CBS substitui PIS e Cofins em janeiro de 2027, alíquota de 10,5% | Resolução do Senado de dezembro de 2026 | Fonte secundária: NÃO VERIFICADO no texto oficial |
| Pagamento dividido: gradual e facultativo no 2º semestre de 2027; data de obrigatoriedade incerta | LC 214 | Fontes divergem |
| Vencimento da guia do Simples no dia 20 do mês seguinte | Busca | NÃO VERIFICADO |

---

## C. Pauta do contador — notas fiscais e folha

Origem: `Promo_Ecossistema/ECOSSISTEMA/anexos/CONSULTA-AO-CONTADOR.md` (versão de 21/12/2026, pronta e **ainda não enviada**). O texto completo, com o contexto da operação, está lá. Os três primeiros pontos são urgentes: são práticas em uso, e há registro de mercadoria retida em posto fiscal no primeiro.

A resposta precisa vir por escrito, ponto a ponto, com a base legal, dizendo em cada um: pode continuar, pode com ajuste ou deve parar já; e o que fazer com as notas já emitidas nos pontos 1, 2 e 3.

| # | Ponto | Pergunta | Urgência | Situação | Resposta |
|---|---|---|---|---|---|
| C01 | Faturar por Roraima e despachar por São Paulo | O formato de hoje, com duas notas que não se referenciam, é válido? Se não, qual o risco sobre as notas já emitidas e o que fazer com elas? | Alta | sem resposta | |
| C02 | idem | Pode virar venda à ordem com três notas amarradas pela chave (6.119 de Roraima ao cliente, 6.923 de São Paulo ao cliente, 6.120 de São Paulo a Roraima)? Os códigos estão certos? | Alta | sem resposta | |
| C03 | idem | Ser do mesmo grupo econômico muda algo, inclusive no valor da nota entre as duas empresas? | Alta | sem resposta | |
| C04 | idem | Em nome de qual empresa a compra do fornecedor tem de entrar? Há benefício fiscal em Roraima que dependa de a mercadoria passar fisicamente por lá? | Alta | sem resposta | |
| C05 | idem | É mais seguro faturar e despachar tudo por São Paulo? Qual a diferença de imposto entre os dois caminhos? | Alta | sem resposta | |
| C06 | Nota de remessa com 1/4 do valor | Existe base legal para declarar na remessa um valor menor que o da venda? | Alta | sem resposta | |
| C07 | idem | Se não existe, qual valor deve constar: venda, custo ou outro? | Alta | sem resposta | |
| C08 | idem | O que fazer com as notas já emitidas assim? | Alta | sem resposta | |
| C09 | idem | Se a carga se perder, o seguro e a indenização da transportadora ficam limitados ao valor declarado? | Alta | sem resposta | |
| C10 | Venda à ordem para cooperativas de crédito | A combinação de códigos está correta (remessa 5.923 ou 6.949 pela Brasil Marcas; venda 5.120 ou 6.102 por outra empresa do grupo)? Falta uma terceira nota entre as duas empresas? | Alta | sem resposta | |
| C11 | idem | Quais referências e textos precisam constar em cada nota? | Alta | sem resposta | |
| C12 | idem | O formato pode continuar para esses clientes e valer como um terceiro modo no sistema? | Alta | sem resposta | |
| C13 | Tabela de imposto por empresa, estado e tipo de cliente | Pode preencher ou validar a tabela (empresa emissora × destino × tipo de cliente × modo → CFOP, ICMS e diferença de alíquota, substituição tributária, IBS/CBS)? Ela será a única fonte do sistema. | Média | sem resposta | |
| C14 | idem | A personalização (serigrafia, laser, bordado) muda o enquadramento: venda de mercadoria, industrialização ou serviço com ISS? (mesma dúvida da B10) | Média | sem resposta | |
| C15 | idem | Quais campos de IBS e CBS valem para 2026 e quais mudam em 2027? | Média | sem resposta | |
| C16 | Prazo entre a remessa e a nota de venda | A mercadoria já vendida pode viajar com simples remessa, ou a nota de venda tem de sair antes? | Média | sem resposta | |
| C17 | idem | Se pode, qual o prazo máximo (hoje: até 3 dias depois da entrega) e como uma nota deve citar a outra? | Média | sem resposta | |
| C18 | idem | E quando a remessa sai em um mês e a venda no outro? | Média | sem resposta | |
| C19 | DANFE simplificado (etiqueta) | O simplificado pode substituir o completo na venda para empresa e na simples remessa? | Baixa | sem resposta | |
| C20 | Folha | Os prêmios de campanha dos vendedores podem ser pagos como prêmio, ou precisam de PLR ou outra forma? | — | sem resposta | |
| C21 | Folha | A hora extra pela convenção é de 50% ou de 55%? Os dois números aparecem nos sistemas. | — | sem resposta | |

---

## D. O que só o dono pode informar

Não dependem de advogado nem de contador. Cada uma trava algo que já está construído.

| # | O que falta | O que trava | Situação | Resposta |
|---|---|---|---|---|
| D01 | Valor do caixa mínimo em reais (Q95: uma folha mais os impostos do mês e a pior semana das próximas 13) | Dois alertas financeiros (A-P01-G0-02 e A-P04-G0-01) | sem resposta | |
| D02 | Nome e razão social da terceira empresa emissora, e em que estado fica | Seletor de empresa do topo (Q54) e as colunas da pauta B | sem resposta | |
| D03 | Liberar, no chat do coordenador, o cadastro das pessoas reais no Departamento Pessoal | O resumo das 7h roda e não chega a ninguém (`sem_destinatario` em 24 e 25/12/2026) | sem resposta | |
| D04 | Quem é o Coordenador Comercial que vê a Rentabilidade (Q53) | Acesso ao painel 03 além do dono | sem resposta | |
| D05 | Quem são o coordenador de RH e os coordenadores de cada setor (Q63) | Destinatários do alerta de posto crítico descoberto (`config.destinatario_aviso` sem pessoa) | sem resposta | |
| D06 | Quem recebe o alerta de erro de integração pela área de tecnologia | Destinatário `ti` sem pessoa | sem resposta | |
| D07 | Nome e e-mail do desenvolvedor que terá o segundo acesso à administração (Q50: "somente eu e dev") | Etapa 049; hoje só existe o usuário master | sem resposta | |
| D08 | Logotipo oficial em arquivo | Etapa 016 | sem resposta | |
| D09 | Metas do trimestre para os OKRs que ainda não têm meta escrita | `config.meta` vazia; só 3 OKRs com meta | sem resposta | |
| D10 | Receber as falhas dos fluxos do n8n no painel: sim ou não (pedido do chat do n8n em 25/12/2026) | Cadastro da fonte `n8n` e chave nova no banco de produção | sem resposta | |
| D11 | Troca da senha do banco e da chave expostas em conversa em 23/12/2026 (o dono recusou em 23/12) | Etapa 007; a cópia de segurança externa do banco (etapa 008) depende dela e não existe | sem resposta | |
| D12 | Endereço definitivo da tela (hoje `https://promo-360.adm01.workers.dev`) | Etapa 246 | sem resposta | |

---

## Registro de respostas

Uma linha por resposta recebida. Não apagar linhas.

| Data | Item | Quem respondeu | Resumo |
|---|---|---|---|
| 25/12/2026 | B01 | Dono | Brasil Marcas e Global Trade no Simples, normal. O restante indefinido. Falta a confirmação do contador |
