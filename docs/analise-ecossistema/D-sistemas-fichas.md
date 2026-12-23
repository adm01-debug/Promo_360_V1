# D — Fichas por sistema × Promo 360 (catálogo + 32 dossiês)

Análise de 23/12/2026, somente leitura. Fonte: `Promo_Ecossistema/ECOSSISTEMA/capitulos/A-CATALOGO-DE-SISTEMAS.md`
(3.100 linhas) e os 32 dossiês de `ECOSSISTEMA/sistemas/` (12.590 linhas). Retrato do material: 06/12/2026, com
emendas até 22/12/2026. Nenhum banco, código, serviço ou internet foi consultado.

**Como este arquivo está montado**
- **Parte A (esta)** — síntese nas 8 seções do brief, mais as 4 perguntas específicas da frente.
- **Parte B** — fichas por sistema tiradas dos dossiês (5 blocos, 32 sistemas), com evidência `dossiê:linha`.
- **Parte C** — o que o Catálogo acrescenta por sistema, mapa rápido, 13 conflitos, 48 telas de BI existentes,
  estágio de cada sistema.

Método: a leitura foi dividida em 7 leitores (5 grupos de dossiês + 2 metades do catálogo); cada um leu os seus
arquivos inteiros. A síntese abaixo junta os sete. Citações: `A-CATALOGO:N` = linha do catálogo;
`<Dossiê>.md:N` = linha do dossiê. Onde escrevo **inferência**, é conclusão minha, não texto do material.
Dez citações-chave foram reconferidas na origem por mim (A-CATALOGO:157, 345, 352, 397, 1435, 1844, 3076, 3084;
`Loggi_Flow_V2.md:101`; `Zapp_Web_V2.md:251`; `Estoki_V2.md:608`; `Singu_V2.md:271`; `Fast_Gravacoes_V2.md:275`); as
demais foram conferidas pelos leitores por amostra, não uma a uma.

**Regra de leitura do material que vale para tudo:** nenhum sistema está em produção, todos em implantação; tabela
vazia ou dado de teste não é falha (A-CATALOGO:11-19).

---

## 0. O que muda o projeto (resumo de uma tela)

1. **A operação real está fora dos sistemas novos.** Financeiro no Painel da VPS (~5.256 parcelas, ~3.281 vendas,
   ~1.278 NFs) contra ~20 títulos no Finance V2 (`Promo_Finance_V2.md:26-34`; A-CATALOGO:1688-1689, 3091). Compras e
   frete nos Painéis de Compras/Cotações da VPS (~3.350 itens, 777 aguardando compra) contra 34 pedidos no Supply e 0
   coletas no Loggi (A-CATALOGO:3076). Atendimento no Whaticket e no celular (`Zapp_Web_V2.md:10`, `:32-35`).
   Telefonia no Bitrix (`Hello_V3.md:26-29`). Pedido aprovado pelo Financeiro num Apps Script (A-CATALOGO:3084).
   Com a Q6 ("o banco antigo da VPS não é lido"), **8 dos 13 painéis nascem cinza** (inferência).
2. **As telas executivas existentes não servem de fonte.** Os dossiês trazem só a rota; a fórmula não está escrita em
   nenhum. E onde o material descreve o conteúdo, há número fixo, sorteado ou fictício em Loggi, Singu, Hello,
   Supply, Fuxico, Sentinela, Visão, Task Gifts, Fator X e Promo Hub (seção 3.2). Reusa-se a **regra**, não a tela.
3. **Nenhum sistema tem porta de leitura pronta para o painel**, salvo dois: API `erp-api` do Fast ("KPIs" e "resumo
   do dia", `Fast_Gravacoes_V2.md:331`) e o webhook de status do Loggi (`Loggi_Flow_V2.md:156`). O Lux tem API de
   leitura em código, sem chave emitida (`Promo_Lux_V2.md:133`).
4. **Três atribuições "por dedução" do projeto estão erradas:** motivo de perda nasce no Champions, não no Gifts;
   revisões de layout são do Promo Design (hoje no Bitrix), não do Gifts; a data do evento do cliente não existe em
   sistema nenhum (seção 1).
5. **Já existem regras do dono que o painel reescreveu com outro número** (1ª resposta 15/30 min; inativo 180 dias /
   DD-41; perda de peças 2%; tolerância de atraso 10 min; revogação de acesso no mesmo dia) — seção 5.

---

## 1. Respostas a perguntas em aberto

### 1.1 Seção 5 do MELHORIAS-E-DECISOES.md

| Pergunta | O material responde? | O que diz | Evidência |
|---|---|---|---|
| **Q23 Estoque** | Em parte | O Estoki tem o fluxo físico e tempos-alvo escritos (chegou < 30 min, conferência < 1 h, divergência < 4 h, triagem 2–4 h), mas não sustenta o painel como desenhado: sem amostras comerciais, lote não muda de status depois de `conferido`, quarentena sem gravação, ciclo de inventário sem contagens, sem reserva por pedido nem custo do material, seed e dado real nunca separados. O painel interno atualiza 1 vez por dia, às 07:20 | `Estoki_V2.md:930-931`, `:269-271`, `:649`, `:645`, `:263`, `:242-245`, `:40`, `:581` |
| **Q24 Gravação** | Em parte | Fast tem ~650 ordens reais, perdas e tempos por operador e API de consulta. Não tem capacidade de máquina (FA-03 não iniciado), status de máquina, data-limite de despacho nem aviso de material chegado: "vai caber?" e "ordens em risco" ficam sem dado. Hoje toda O.S. "Pronta" vira ordem no Fast, inclusive terceirizada; DD-11 (14/12) manda a externa ir ao fabricante por e-mail — a gravação externa ficará sem evento de sistema | `Fast_Gravacoes_V2.md:211`, `:307`, `:360`, `:383`, `:400`, `:331`; A-CATALOGO:89-95, 1213-1233; `Promo_Design_V2.md:313-316` |
| **Q25 Logística** | Em parte | As três réguas de prazo não cabem no Loggi: `entregas` não tem pedido, data prometida nem data do evento. Sem fatura de transportadora (cotado × cobrado), sem ressalva no comprovante, sem tentativa de entrega, sem separar avaria de transporte × embalagem. OTIF soma entregas excluídas e uma rotina inventa a data de entrega. 0 linhas de operação | `Loggi_Flow_V2.md:214`, `:229`, `:337`, `:421`, `:77-90`, `:178`, `:205`, `:6-8` |
| **Q27 Sentinela e Visão** | Insumo | As telas internas não podem ser espelhadas: Sentinela com números fixos no código; Visão com analytics sorteados, mapa de calor aleatório, produtividade sempre vazia e metas com 8 colaboradores fictícios. Reais: no Sentinela a cadeia violação → ciência/contestação (15 violações); no Visão a jornada por zona e o fluxo entre zonas | A-CATALOGO:2078, 2048, 1954-1956; `Visao_V2.md:124`, `:149`, `:153` |
| **Q28 Sistemas** | Em parte | Nenhum sistema registra estágio nem ocorrência em lugar comum; cada um tem monitor próprio; teste de restauração de backup não aparece em nenhum dossiê. O estágio só existe em texto no Mapa rápido — é a carga inicial do cadastro (Parte C). Falta um estágio "em uso (legado)" | A-CATALOGO:32-75; tabelas de estágio nas Partes B e C |
| **Q36 Previsões** | Em parte | Não há previsão confiável construída. Champions tem "BI e previsão" (~40 telas, só dado de teste); Singu tem forecast; Finance, Supply e Estoki têm previsão por IA própria, fora do Fator X; Hello prevê volume de ligações em 28 dias; Tributus projeta a Reforma 2026–2033 (sem teste). O Fator X nunca executou função de negócio | A-CATALOGO:168, 433, 2610, 1768; `Promo_Finance_V2.md:227-228`; `Promo_Supply_V2.md:160`; `Estoki_V2.md:187`; `Hello_V3.md:239` |
| **Q40 Produtividade** | Em parte | O material não define como medir. Mostra o que já se mede por pessoa (XP e produtividade por operador no Estoki, desempenho do comprador no Supply, ranking no Fast/Loggi/Hello/Champions) e dá um critério do dono: PCS 2026 — subir de nível exige 3 meses seguidos acima da meta. A "Produtividade" do Visão é sempre vazia (tabela não existe) | `Estoki_V2.md:109`, `:142`, `:189`; `Promo_Supply_V2.md:79`; A-CATALOGO:1896, 1954, 1998 |
| **Q41 Comparação entre pessoas** | Contradição | O ecossistema foi desenhado com ranking: ligas, duelos e "guerra de departamentos" (Task Gifts, DD-55 de 13/12), Race Arena e telão (Champions), ranking em Fast, Loggi, Hello, Sentinela, Multiplixe, Estoki. O Promo 360 (23/12) decidiu "sem placar" — vale para o painel, não desliga os outros | A-CATALOGO:2145, 2191, 167, 173, 1220, 2052, 2288; `Promo_Champions_V2.1.md:77`, `:144-146` |
| **Q42 Cruzamento** | Contradição parcial | O desenho do dono para o cruzamento é **prova de medida disciplinar** (advertência verbal → escrita → suspensão, anexando vídeo/áudio do Visão ou print do Sentinela). O Promo 360 trata como indício. Além disso não existe chave comum da pessoa: DP usa `user_id`/`bitrix_id`/`codigo_firebird`; Sentinela, e-mail e texto livre; Visão, nome e documento; Task Gifts, e-mail | A-CATALOGO:1838; `Departamento_Pessoal_V3.md:225`; `Sentinela_V2.md:237`; `Visao_V2.md:270`; `Task_Gifts_V2.md:209` |
| **Q45 Frete externo × interno** | Em parte | Não há definição escrita; são termos da operação. **Atenção ao vocabulário:** no plano de Compras (SU-29) "coleta interna → Lalamove, externa → Loggi" — ali "interna" é corrida paga a terceiro, o oposto do painel. O frete externo tem duas pernas (Lalamove até o terminal + transportadora); ônibus, aéreo e motoboy avulso estão fora de sistema | `Promo_Supply_V2.md:375-377`; `Lalamove_V2.md:64`, `:531`, `:44-48`; A-CATALOGO:1561 |
| **Q46 Dono do frete interno** | **Sim (corrige o painel)** | Não é verdade que "nenhum sistema registra". O Loggi tem a tela `/fretes-internos` e a tabela `fretes_internos` (origem, destino, motorista em texto livre, previsão, quantidade), sem veículo, km, custo nem pedido, com 0 linhas. O Estoki tem o romaneio com motorista, placa, tipo de veículo, rota, saída e retorno (25 romaneios), sem km nem custo. D5/ES-17 dá o frete ao Loggi. Dono natural: Loggi (inferência) | `Loggi_Flow_V2.md:101`, `:221`, `:229`; A-CATALOGO:1435; `Estoki_V2.md:608`, `:736-737`, `:64` |
| **Q47 Piso de margem** | **Sim** | Regra em uso desde 23/11/2026 no Apps Script "CRM Vendas": aviso de **margem abaixo de 2× o custo**, com aprovação do Financeiro. O catálogo trata 2× o custo como "margem mínima" (V5-13) e manda o que usa preço sugerido abaixo disso para aprovação do diretor comercial. Markup padrão 115% (DD-56, 13/12). No Gifts não há piso de margem, só alçada de desconto: 5% livre, 10% abre aprovação do supervisor, travar acima de 15% é plano (GI-29) | A-CATALOGO:3084, 352; `Promo_Gifts_V4.md:179`, `:205`, `:208`, `:616` |
| **Q48 Rateio do frete** | Em parte | O Painel de Cotações da VPS **já rateia** o frete ("cotação ligada a vários pedidos com saldo por item, rateio do frete"). O critério (quantidade, peso ou valor) não está escrito: está no código desse painel, fora dos repositórios. No Gifts o frete é só CIF / FOB / FOB pré, `shipping_cost` e modo misturar/separar. A corrida Lalamove não guarda quem pediu, departamento nem centro de custo — não dá para ratear por pedido | A-CATALOGO:3076, 1588; `Promo_Gifts_V4.md:218`, `:221`, `:233`; `Lalamove_V2.md:179-180`, `:555` |
| **Q50 Quem entra na administração** | Em parte | Proposta do manual: matriz única de acessos editada no DP V3 ("Central de Acessos", componente `promo-acessos`, [A CONSTRUIR]), aguardando 5 decisões do dono. Login único já existe pelo Google Workspace. Regra análoga já decidida: uma só pessoa com acesso ao modo de produção dos bancos | A-CATALOGO:2674-2678, 3037, 1716 |

### 1.2 Seção 6 "Não verificado"

| Item | Resposta | Evidência |
|---|---|---|
| Causa do erro no Fast | Existe, mas não como o painel pede: categoria de perda, motivo de retrabalho e 7 tipos de defeito de embalagem; não as 5 causas (arte, operação, produto, gravadora externa, informação do pedido). Perda acima de 5% na embalagem exige motivo | `Fast_Gravacoes_V2.md:207-208`, `:279`, `:275` |
| Tempo padrão no Fast | Só 60 min por ordem e "tempo de preparação" por técnica. A ficha oficial (FTPT) está planejada no **Gifts** (D34) | `Fast_Gravacoes_V2.md:54`, `:206`, `:221`; A-CATALOGO:1233 |
| Classificação de alerta no Sentinela | Só o estado da contestação. Gravidade e "procedente / falso alarme" não aparecem | `Sentinela_V2.md:247-248`; A-CATALOGO:2048 |
| Classificação de alerta no Visão | **Existe:** código de resolução com `false_positive` e `test`, veredito de revisão e gravidade | `Visao_V2.md:294-304` |
| Registro de ocorrências e estágio de cada sistema | Não existem em sistema nenhum. Só "postmortems" internos do Task Gifts e plantão/pós-incidente do Fator X | A-CATALOGO:2152; `Fator_X_V2.md:249-250` |
| Custo de hospedagem e de IA | Valor não encontrado. Fator X tem `/billing`, `/budgets`, `/llm-cost-by-caller`, mas 126 funções (216 com módulos comuns) chamam IA direto, fora dele; Zapp tem tela "Consumo IA" própria; o Design mede o seu | A-CATALOGO:2580, 2622, 988; `Zapp_Web_V2.md:147` |
| Câmeras por posto | Não encontrado. 19 câmeras; o Visão não tem posto individual nem câmera por posto. O desenho do dono pede "câmera geral por setor e câmera por bancada ou máquina" | A-CATALOGO:1980, 2000; `Visao_V2.md:152`, `:269` |
| Onde nasce o **motivo de perda** | **No Champions**: ao mover para "Perdido" no `/pipeline` pergunta motivo (lista fixa), concorrente e detalhe, grava em `sales.loss_reason` (PR #889, 04/12) — [PARCIAL]: é opcional e o botão "Rejeitar" do orçamento não pede motivo. O Gifts só recebe por callback. O catálogo lista o motivo de perda entre "regras que nunca existiram". Singu não captura; Lux obriga no próprio funil; o site fecha sem distinguir ganho de perdido | A-CATALOGO:157, 2983-2984, 2376; `Promo_Gifts_V4.md:394`, `:496`; `Singu_V2.md:117`; `Promo_Lux_V2.md:85` |
| Onde nascem as **revisões de layout** | **No Promo Design** (alvo: DE-08/11/12, herda a SPA 1114 "Revisão de Layout"). Hoje estão no Bitrix (etapa "Correção - Layout" com motivo). O Design atual não registra versão, rodada nem motivo, e a O.S. não tem nº do pedido. Envio e aprovação pelo cliente são do vendedor (RN-23/D38). No Gifts só há versão do orçamento | `Promo_Design_V2.md:177-180`, `:253-259`, `:288-290`, `:309-310`; A-CATALOGO:970, 1010, 1029, 1061; `Promo_Gifts_V4.md:209`, `:612`, `:635` |
| Onde nasce a **data do evento do cliente** | **Em lugar nenhum.** `quotes` do Gifts só tem `valid_until` e `priority`; `orders` do Champions não tem data; `entregas` do Loggi também não. Pistas: campo `material_evento` no Design (sem explicação) e "prazo desejado" no site | `Promo_Gifts_V4.md:216-221`; `Promo_Champions_V2.1.md:274`; `Loggi_Flow_V2.md:421`; `Promo_Design_V2.md:125` |
| Referência de mercado do setor | Não encontrada. O material traz metas internas propostas (seção 2) | — |
| Limites iniciais de alerta | Vários já têm número do dono (seção 2) | — |

### 1.3 Seção 4 "Pontos legais"

| Ponto | O que o material acrescenta | Evidência |
|---|---|---|
| Termo de ciência (RN-36) | Confirmado: nada liga antes de todos assinarem. A **trava é [A CONSTRUIR]** no Visão e no Sentinela. O termo do dono inclui áudio e um termo separado do celular corporativo. O DP não tem termo de monitoramento; o aceite de política do Sentinela é fail-open e o colaborador monitorado não tem login | A-CATALOGO:2001, 2096, 1838; `Sentinela_V2.md:63-64`, `:260` |
| Captura de digitação e tela | Risco real e ligado: o agente captura tela (a cada 5 min), teclas, grava sessão e tem visão ao vivo; um fluxo n8n ativo lê o texto digitado às 19h, seg–sex; outro publicava PDF por link público. Base legal: decisão pendente do dono | A-CATALOGO:2024, 2109, 2094; `Sentinela_V2.md:31-36`, `:320` |
| Reconhecimento facial | Visão tem 3 funções de rosto que chamam IA em provedor externo; 12 pessoas cadastradas com foto. **Inferência:** imagem de rosto sai para terceiro — levar ao advogado | A-CATALOGO:1991, 1951 |
| Motivo do atestado | Conteúdo do motivo: não encontrado em nenhum dossiê | `Departamento_Pessoal_V3.md:248` |
| Leitura de e-mail corporativo | E-mail 1-a-1 do vendedor fica no Gmail (DD-74, 13/12). Zapp tem cliente Gmail em código; Fuxico pede leitura da caixa inteira. Quais contas: NÃO VERIFICADO. Vault guarda 5 anos, se ligado | A-CATALOGO:3037, 924; `Zapp_Web_V2.md:110-111`; `Fuxico_V2.md:128` |
| Gravação e resumo de ligações | Hello tem consentimento, retenção e redação; grava só o atendente. **Ponto novo:** biometria de voz no Hello, fora da lista de pontos legais | `Hello_V3.md:121`, `:128`, `:256-257` |
| Cobrança fora do expediente | O SLA do Zapp ainda não pausa fora do horário | `Zapp_Web_V2.md:253` |
| Acesso fora do horário / ponto | Registro legal do ponto está no relógio Henry/AtecSoft; a integração com o DP tem 0 lotes | `Departamento_Pessoal_V3.md:44`, `:512` |
| Impostos | Dono = módulo `/tributario/*` do Finance (o Tributus não é sistema). Regime da empresa e datas de vencimento: não encontrado. São 3 empresas emissoras | `Tributus.md:4-6`, `:19-23`; A-CATALOGO:1718, 1745 |
| Pagamento dividido da reforma | Só a projeção 2026–2033 do Tributus, sem teste | A-CATALOGO:1764-1768 |
| Avaria e prescrição no transporte | Não encontrado | — |

---

## 2. Regras e decisões do dono que o painel precisa obedecer

| Tema | Regra (número exato) | Onde serve no painel | Evidência |
|---|---|---|---|
| 1ª resposta no WhatsApp | Amarelo 15 min, vermelho 30 min, só em horário comercial; e-mail ao supervisor após 1 h; admin avisado com 3+ vermelhos na fila (decisão de 03/11) | Limite do painel 09 | `Zapp_Web_V2.md:251-253` |
| Carteira (DD-41, 06/12) | Status = ativo / ex-cliente / prospect ("inativo" aposentado); cada vendedor protege 20 empresas por 6 meses; avisos a 90, 60, 30 e 15 dias; teto de 100 por semana. Parâmetro `DIAS_PARA_INATIVACAO=180` | Definição de cliente no painel 02 | A-CATALOGO:397; `Singu_V2.md:271`, `:296` |
| Follow-up do orçamento | Lembrete no Gifts com 2+ dias; plano 4h/24h/48h | "Orçamento parado" | `Promo_Gifts_V4.md:213`, `:599` |
| Desconto | 5% livre; 10% abre aprovação do supervisor; travar acima de 15% (GI-29, plano) | Alerta de desconto | `Promo_Gifts_V4.md:205`, `:208`, `:616` |
| Preço e margem mínima | Preço = (VP + VG) × M; margem mínima 2× o custo; markup padrão 115% (DD-56, 13/12) | Piso de margem (Q47) | `Promo_Gifts_V4.md:179`; A-CATALOGO:352, 3084 |
| Comissão | 4% (DD-32, 14/12); nasce em `won/completed`, closer + SDR; regra vendedor > categoria > faixa > global; venda aprovada pelo botão vira `closed` e **não** gera comissão; não se divide em disputa de carteira (D39) | Comissão e conversão | A-CATALOGO:345; `Promo_Champions_V2.1.md:359-363`, `:514-517`; `Singu_V2.md:496` |
| Metas comerciais | Meta mensal de faturamento por vendedor (`sales_goals`) + metas de atividade, com aprovação | Fonte de meta (Q29/Q30) | `Promo_Champions_V2.1.md:142-143`, `:285` |
| Modo fiscal (DEC-04, 06/12) | Vendedor escolhe no pedido, obrigatório, sem padrão por cliente (RN-18) | Recorte fiscal nasce no pedido | A-CATALOGO:115-117 |
| Crédito (RN-07) | SLA de 2 h úteis; limite vale 90 dias | Alerta de crédito | `Promo_Finance_V2.md:150-151` |
| Inadimplência (RN-09) | N = 15 dias | Vencidos | `Promo_Finance_V2.md:160` |
| Alçada de pagamento | R$ 5.000 | Controle | `Promo_Finance_V2.md:162` |
| Fabricado (RN-21, RN-34) | Sinal de no máximo 50%; saldo só depois da triagem aprovada no Estoki; pagamento retido com ocorrência aberta | Alerta "saldo pago antes da triagem" | A-CATALOGO:111-114 |
| Cotação de compras (RN-16) | 8 h úteis | Painel 05 | `Promo_Supply_V2.md:107` |
| Recebimento e triagem | Chegou < 30 min; conferência < 1 h; divergência < 4 h; triagem 2–4 h | "Tempo normal da etapa" do painel 06 | `Estoki_V2.md:930-931` |
| Perda na gravação (RN-13) | Tolerância de 2% | Painel 07 | `Fast_Gravacoes_V2.md:384` |
| Embalagem | SLA triagem 4 h, embalagem 8 h, total 24 h, aviso em 75%; máximo 30 kg por volume; perda > 5% exige motivo | Painel 07 (manuseio) | `Fast_Gravacoes_V2.md:275` |
| Arte | Envio e aprovação do layout pelo cliente são do vendedor (RN-23/D38) | Dono do relógio "espera pela arte" | `Promo_Design_V2.md:288-290` |
| Metas de logística (propostas, "configuráveis") | Entrega no prazo ≥ 94–95%; divergência de peso ≤ 5%; frete mais barato ≥ 85% | Painel 08 | A-CATALOGO:1497-1498 |
| Risco de atraso | 2 dias antes (Painel de Cotações da VPS) — igual ao limite inicial da Q29 | Painéis 01 e 08 | A-CATALOGO:3076 |
| Corrida urbana | Teto de R$ 150 por corrida (Q59, ainda com o dono, DD-13) — atinge 7% das corridas | Alerta do painel 08 | `Lalamove_V2.md:537` |
| Processos do dono guardados no Visão | Prazo de entrega 21–30 dias; 30% de entrada; régua de atraso de tarefas | Painéis 01, 04 e 10 | `Visao_V2.md:506-507`, `:514-516`, `:596-602`, `:620-622`, `:655-658` |
| Jornada e ponto (herdadas, "confirmar com o dono") | 44 h (8h48/dia, seg–sex); sábado é hora extra; **tolerância de 10 min**; 18 motivos de falta da CLT; banco de horas 6 meses, teto 40 h, alerta com −8 h; turnover e absenteísmo mensais | Painel 10 | A-CATALOGO:1844 |
| Desligamento | Acesso revogado no mesmo dia | Painel 13 | A-CATALOGO:1864 |
| PCS 2026 | Subir de nível exige 3 meses seguidos acima da meta | Painel 10 | A-CATALOGO:1896 |
| Disciplina | Advertência verbal → escrita → suspensão, com prova do Visão ou do Sentinela | Q42 | A-CATALOGO:1838 |
| Monitoramento (RN-36) | Nada liga antes de todos assinarem o termo | Painéis 10, 11, 12 | A-CATALOGO:2001, 2096 |
| WhatsApp | Todo WhatsApp passa pelo Zapp (plano-D22, D27); padrão "o sistema gera, o Zapp entrega" (DD-42). **Os alertas do Promo 360 devem ser pedidos ao Zapp**, não enviados direto | Q9, Q15 | A-CATALOGO:1630, 2623, 3070 |
| Leitura | Só espelha, não edita; credencial só de leitura; conferir qual banco respondeu (7 bancos antigos ainda citados) | Arquitetura | A-CATALOGO:2558, 1890, 30 |
| Orçamento de IA | Alerta à TI com 80% do orçamento do sistema; relatórios são a última prioridade quando estoura ([A CONSTRUIR]) | Q35, painel 13 | A-CATALOGO:2589 |
| Dono da transportadora (DD-03) | Singu é o dono do cadastro; Loggi guarda só dados de API | Chave do painel 08 | A-CATALOGO:86-87 |
| O.S. (DD-11, 14/12) | Fast recebe só a O.S. interna; a externa vai ao fabricante por e-mail | Painel 07 | A-CATALOGO:89-95 |

---

## 3. Dados disponíveis

### 3.1 Por painel

| Painel | Sistema dono | O que existe | Estado | Leitura pronta hoje |
|---|---|---|---|---|
| 01 Visão geral | todos | Soma dos demais. O antecessor da "jornada do pedido" é o protótipo Promo Hub "Central 360°", com dado aleatório | [A CONSTRUIR] | nada |
| 02 Comercial | Champions (pedido, funil, metas, comissão, motivo de perda), Gifts (montagem e preço), Singu (carteira), Lux (prospecção) | `/pipeline`, `sales.loss_reason`, `sales_goals`, `quotes`/`quote_versions`, `/carteira`, `customer_purchases` (0 linhas) | Champions [CONSTRUÍDO] com 100% de dado de teste, sem operação real desde 15/08/2026; Gifts com ~4 orçamentos; Singu carregado (56.979 empresas) | nada |
| 03 Rentabilidade | — (sem dono) | Fórmula de preço no Gifts; aviso de 2× o custo no Apps Script; rateio no Painel de Cotações da VPS | Nenhum sistema novo guarda margem ou custo por pedido | nada |
| 04 Financeiro | Finance (inclui o módulo tributário) | DRE, balanço, centro de custo, fluxo de caixa; `gerar-resumo-executivo-semanal`; `/tributario/*` | [PARCIAL], ~20 títulos de teste; NF simulada com `Math.random` | nada |
| 05 Compras | Supply | Kanban de acompanhamento, desempenho de fornecedor, centro de custo | [PARCIAL]; última cotação e pedido em 06/08/2026; 284 itens presos sem valor nem data; **não emite evento** | nada |
| 06 Estoque | Estoki | Lotes, triagem, romaneio, "Análises"; RPC `get_multi_warehouse_dashboard`; inteligência de ruptura/ABC no Gifts | [CONSTRUÍDO] em pequena escala (37 lotes, 25 romaneios) | nada (painel próprio 1×/dia) |
| 07 Gravação | Fast (interna), Design (O.S./arte) | Fila por técnica, perdas, tempos pelo operador, tela de OEE nunca exercitada; O.S. por status e técnica | Fast [CONSTRUÍDO], ~650 ordens reais; Design com 20 O.S. | **API `erp-api` do Fast** |
| 08 Logística | Loggi (transportadora, frete interno), Lalamove (corrida), Estoki (romaneio), Singu (cadastro) | `entregas`, `fretes_internos`, ocorrências, financeiro do frete; `delay_minutes`; motor de nota de transportadora (sem uso) | Loggi 0 linhas; Lalamove nunca operou corrida real | **webhook de status do Loggi** |
| 09 Comunicação | Zapp (WhatsApp, e-mail), Hello (telefone), Fuxico (rastreio de e-mail enviado) | Filas/SLA, `calls`, `call_sessions`/`call_recordings`/`call_summaries`, resumos de IA dentro do Zapp e do Hello, clique no link | Construídos, sem uso real | nada |
| 10 Pessoas | DP (cadastro, ponto, faltas), Multiplixe (treino), Match (vagas), People Hub (1:1), promo-tarefas (tarefas) | Espelho, banco de horas, faltas; turnover/absenteísmo [PARCIAL] | DP com 16 colaboradores de demonstração e 1 batida; sem API nem assinante de webhook | nada |
| 11 Sentinela | Sentinela | Violação → ciência/contestação; `health-check` | Dormente desde 11/08/2026; 6 dispositivos | nada |
| 12 Visão | Visão | Jornada por zona, fluxo entre zonas, resolução de alerta com `false_positive`; `health`, `metrics-prometheus` | 19 câmeras, 993 alertas, 0 mídia guardada; maturidade 20,7% | nada |
| 13 Sistemas | — (sem dono) | Monitor próprio em cada sistema; `/llm-cost-by-caller` no Fator X; Monitor Evolution no Zapp; `cron_heartbeats`, watchdogs | Sem central, sem registro de ocorrência, sem estágio | nada |

### 3.2 Dashboards executivos existentes — reusar o quê

O que os dossiês e o catálogo dizem de cada tela citada na tarefa. Lista completa (48 telas) na Parte C.

| Tela | O que o material diz que calcula | Confiável? | Pedir o número pronto ao dono? |
|---|---|---|---|
| Champions `/bi-gestor` e "BI e previsão" | Só a rota e o grupo (~40 telas); fórmulas não escritas | Dado 100% de teste | Sim, **depois** de haver operação: funil, meta × realizado, comissão, motivo de perda. Não reusar ranking |
| Singu `/bi` | Só listada; dashboard com número fixo "94.2%" e dado fictício em hooks | Não | Só `/carteira` (regra DD-41). Funil, metas e comissão do Singu: não usar (conflito 13) |
| Finance `/bi` | Só a rota. DRE, balanço, fluxo de caixa [PARCIAL] | Dado de teste | Sim, após a migração FI-43..53: caixa, a pagar/receber, DRE, impostos |
| Supply `/dashboard-executivo` | Só a rota. "Atraso médio e % no prazo" do fornecedor | Várias telas com número fixo | Só a estrutura de etapas. Economia não tem fórmula |
| Estoki `/dashboard-gerencial` | Só a rota; RPC `get_multi_warehouse_dashboard`; atualiza 1×/dia | NF nasce "recebida" e volumes inventados na tela [DEFEITO] | Definições de divergência e de devolução |
| Fast `/executive` e "Indicadores" | Só o nome; KPIs, OEE, controle estatístico, custeio ABC, sem fórmula | Base real; tela nunca exercitada | **Sim — é a melhor fonte**: `erp-api` já entrega KPIs e resumo do dia. Conferir as fórmulas. OEE único contraria "sem eficiência única" |
| Loggi `/dashboard-executivo` e `/painel-otif` | KPIs de coleta/entrega; metas fixas 95% e 48 h; OTIF sem fórmula escrita | **Não**: 92% no prazo, 36 h e economia de 30% inventados | Só os nomes. Auditar antes de qualquer reuso |
| DP `/dashboard-executivo` | "Indicadores para a diretoria" [PARCIAL]; conta por 7 departamentos genéricos fixos | 16 colaboradores de demonstração | Fórmulas de turnover e absenteísmo (mensais), quando houver dado |
| Hello `/executive` | "KPIs, previsão de volume, SLA, risco de churn"; sem fórmula | Outras telas com número fixo e botões que gravam chamada fictícia | Não antes da portabilidade das linhas |
| Task Gifts `/executivo` | "Economia" em R$ = taxa de treinamento × 500 | **Não** (métrica fictícia) | Não |
| Zapp (filas/SLA) | Prazo de 1ª resposta por fila; fórmula e conceito de ativa/passiva não escritos | Sem uso real | Sim, quando a equipe atender pela tela |
| Fator X `/llm-cost-by-caller` | Gasto por agente e por chamador | Só o que passa por ele | Parcial |

### 3.3 Onde dois sistemas calculam o mesmo indicador (risco de dois números)

| Indicador | Quem calcula | Dono no desenho | Evidência |
|---|---|---|---|
| Funil / negócios | Champions × Singu × Lux × Hello × Zapp | Champions | A-CATALOGO:122-124 |
| Comissão e metas | Champions × Singu (PR #453) | Champions | A-CATALOGO:122-124 |
| Previsão de vendas | Champions × Singu × Fator X | a decidir | A-CATALOGO:168, 433 |
| Vendedor do cliente | Carteira do Singu × distribuição do Zapp × `/lead-routing` do Champions | aberto (sugestão: Singu) — **afeta todo recorte "por vendedor"** | A-CATALOGO:118-121 |
| Cliente em risco / inativo | Singu (DD-41) × Champions (churn) × Zapp (IA) × painel 02 (12 meses) | Singu | A-CATALOGO:397, 169 |
| Nota de fornecedor | Singu (motor) × Supply × Estoki | Singu | A-CATALOGO:1166, 1101, 1331 |
| Nota de transportadora | Singu × Loggi (pesos 40/30/20/10) × n8n | Singu | A-CATALOGO:1498, 1483, 1508 |
| Entrega no prazo | Loggi × Lalamove × n8n ("Risco de Atraso", "Entregas Paradas") | Loggi | A-CATALOGO:1426, 1552, 1508 |
| Ponto / presença | Relógio Henry × DP × Sentinela (2º ponto) × Visão (câmera) × Task Gifts × People Hub | DP (Q37–Q39) | `Departamento_Pessoal_V3.md:44`; `Sentinela_V2.md:55-57`; `Visao_V2.md:60-61` |
| Vagas / candidatos | Match × `/recrutamento` do DP | aberto | A-CATALOGO:88 |
| Orçamento e pedido | Gifts/Champions × Bitrix × Apps Script × Sicoob × site | Champions | A-CATALOGO:3084, 2407 |
| Previsão por IA | Finance, Supply, Estoki, cada um com a sua × Fator X | Fator X | `Promo_Finance_V2.md:227-228` |
| Custo de IA | Fator X × Zapp × Design × chamadas diretas | sem fonte única | A-CATALOGO:2622 |
| Ranking de pessoas | Champions, Fast, Loggi, Hello, Estoki, Task Gifts, Multiplixe, Sentinela | — (o painel não usa) | A-CATALOGO:167, 1220, 2145 |

---

## 4. Gaps

| # | Indicador previsto | Por que não há dado | Evidência |
|---|---|---|---|
| G1 | Todo o painel Financeiro | Dado real na VPS, proibida pela Q6; a troca é a onda 4 e só migra títulos em aberto — **não haverá histórico** para comparar com o ano anterior | A-CATALOGO:1688-1689, 1707, 3093 |
| G2 | Margem (prevista, provisória, fechada), custo por pedido | Nenhum sistema novo guarda. `quotes` não tem margem prevista; o payload ao Champions leva só cabeçalho e total | `Promo_Gifts_V4.md:466`; `Promo_Finance_V2.md:55`, `:165` |
| G3 | Comissão no Financeiro | Sem tabela no Finance; pedido formalizado e faturamento não chegam a ele | `Promo_Finance_V2.md:165`, `:55` |
| G4 | Data do evento: folga até o evento, entregue antes do evento, recompra do mesmo evento, antecedência por ramo | O campo não existe em sistema nenhum | seção 1.2 |
| G5 | Carteira (ativos, novos, recompra, em risco) | `customer_purchases` = 0: o Champions não chama `registrar_pedido_erp`; Champions não lê o Singu, logo sem chave para ticket/margem por ramo | `Singu_V2.md:344`, `:488`, `:370` |
| G6 | Conversão do orçamento | Três caminhos de aprovação dão três resultados | `Promo_Champions_V2.1.md:514-517` |
| G7 | Tempo do pedido fechado até a compra emitida; fila aguardando compra | 284 itens sem valor nem data; Supply não emite evento | `Promo_Supply_V2.md:102`, `:322-324` |
| G8 | Economia de compras; entrega "completa" do fornecedor | Sem fórmula, sem preço cotado guardado; só "% no prazo" | `Promo_Supply_V2.md:114` |
| G9 | Tempo parado por etapa do estoque, valor imobilizado, acuracidade | Ver Q23 | `Estoki_V2.md:649`, `:263`, `:242-245` |
| G10 | "Vai caber?" e ordens em risco | Sem capacidade, sem status de máquina, sem data-limite | `Fast_Gravacoes_V2.md:307`, `:383`, `:400` |
| G11 | Gravadora externa | Vai por e-mail (DD-11); sem evento | A-CATALOGO:89-95 |
| G12 | Três réguas de prazo, cotado × cobrado, ressalva, avaria separada | Ver Q25 | `Loggi_Flow_V2.md:214`, `:229`, `:337` |
| G13 | Frete por pedido (corrida) | Lalamove não grava solicitante, centro de custo nem finalidade | `Lalamove_V2.md:179-180`, `:555` |
| G14 | Ligações por colaborador | Telefonia no Bitrix até a portabilidade (D29 pendente) | `Hello_V3.md:26-29`, `:437` |
| G15 | Tempo de resposta por colaborador | Equipe não atende pela tela do Zapp; mensagens saem também por Champions, Singu, Loggi e Zapp V3 (duas Evolution) | `Zapp_Web_V2.md:10`, `:32-35`; A-CATALOGO:105-107 |
| G16 | E-mails por colaborador (enviados, recebidos, resumos) | Fuxico só rastreia enviado (pixel/link), não lê caixa, 0 referência ao Singu | `Fuxico_V2.md:16`, `:26`, `:256`; A-CATALOGO:886-889 |
| G17 | Resumos por IA "pelo Fator X" (Q35) | Fator X sem ligação com Zapp, Hello ou e-mail; os resumos em código estão dentro do Zapp e do Hello | `Fator_X_V2.md:378`, `:390`; `Zapp_Web_V2.md:200`; `Hello_V3.md:246` |
| G18 | Histórico do cliente no Singu | Fila Zapp→Singu parada: 474 itens nunca tentados, o mais antigo com ~70 dias | `Zapp_Web_V2.md:332` |
| G19 | Faltas, atestados, pontualidade | DP sem dado real e sem saída; coletor do relógio com 0 lotes; tolerância não escrita no DP | `Departamento_Pessoal_V3.md:28`, `:33`, `:512`, `:521-528` |
| G20 | Tarefas delegadas | `promo-tarefas` é cópia dentro de cada sistema, adoção [A CONSTRUIR], sem leitura central | A-CATALOGO:2659, 2666 |
| G21 | Posto, tempo fora da estação (Q43, Q49) | Visão sem posto individual, sem regra dos 5 min, sem desconto de almoço, sem zona de banheiro/vestiário, sem prazo de guarda | `Visao_V2.md:152`, `:269`, `:398` |
| G22 | Falso positivo por regra (Sentinela) | Só há o estado da contestação | `Sentinela_V2.md:247-248` |
| G23 | Chamados de TI | Sem dono: Tecnologia "sem sistema"; "chamados" só no My Place, não absorvido | A-CATALOGO:2978, 2856 |
| G24 | Custo de IA por sistema | Sem fonte única | A-CATALOGO:2622 |
| G25 | Vendas Sicoob, leads do site e do Bitrix | Fora do Champions: Sicoob com pedido próprio; site por e-mail; ~17 leads/dia útil e 19.102 sem dono no Bitrix | A-CATALOGO:2407, 2454, 2364, 2962-2963 |
| G26 | Nível "departamento" | Departamento dono "a preencher" em quase todos os sistemas; DP com 7 departamentos genéricos | `Departamento_Pessoal_V3.md:422`; tabelas de estágio |
| G27 | Chave única da pessoa | Não existe entre DP, Sentinela, Visão e tarefas | seção 1.1, Q42 |
| G28 | Fórmula das telas executivas | Não escrita em nenhum dossiê | seção 3.2 |

---

## 5. Contradições

| # | Promo 360 (23/12/2026) | Manual | Mais recente |
|---|---|---|---|
| C1 | "Nenhum sistema registra as saídas do veículo próprio" (Q46) | Loggi `/fretes-internos` e romaneio do Estoki registram (incompletos) | Manual é o fato; corrigir o painel 03 |
| C2 | Motivo de perda, revisões de layout e data do evento "atribuídos ao Gifts por dedução" | Champions; Promo Design; inexistente | Manual (04/12 e DE-08/12) |
| C3 | Gifts tratado como dono do ciclo do orçamento (enviado, sem retorno, desfecho) | Envio, follow-up e aprovação são do Champions via Zapp; Gifts é dono de montagem e preço (`Promo_Gifts_V4.md:56-57`; `Promo_Champions_V2.1.md:33-35`) | Promo 360 é mais recente, mas marcou como dedução |
| C4 | E-mail: "Fuxico lê o Gmail e registra no Singu" (Q34) | Fuxico é rastreador de enviado; os dossiês falam em aposentar; DD-03 (06/12) o mantém e DD-74 (13/12) fixa "Gmail lido pelo Fuxico" — decidido, **não construído** | Decisão (13/12) confirma a Q34; o código não |
| C5 | Inativo = 12 meses sem pedido (painel 02) | 180 dias no Singu; DD-41 aposenta "inativo" | DD-41 (06/12) é regra do dono; ajustar o painel |
| C6 | 1ª resposta: 15 min (Q29) e 60 min (painel 09) | 15 / 30 min, horário comercial (03/11) | Unificar em 15/30 |
| C7 | Follow-up do orçamento em 3 dias úteis | Gifts 2 dias; plano 4h/24h/48h | — |
| C8 | Perda de peças: alerta acima de 3% | RN-13: tolerância de 2% | Manual é regra do dono |
| C9 | Alerta de crédito em 4 h; inadimplência em 30 dias | RN-07: 2 h úteis; RN-09: 15 dias | Manual é regra do dono |
| C10 | Tolerância de atraso de 5 min | 10 min (herdada, a confirmar); não está no DP | Promo 360 manda seguir o DP, que não tem o número |
| C11 | Revogar acesso em 24 h | No mesmo dia | Manual é mais rígido |
| C12 | "Sentinela não registra o que foi digitado nem imagem de tela" (painel 10) | Captura tela e teclas; fluxo n8n lê o texto digitado | Manual é o fato |
| C13 | Sem placar entre pessoas; sem percentual composto | Ranking em 8 sistemas (DD-55, 13/12); metas de "tempo produtivo" e "máx. pausas" no Visão; OEE no Fast | Promo 360, só para o painel |
| C14 | Cruzamento como indício | Cruzamento como prova disciplinar | Promo 360 |
| C15 | Usuários e permissões na administração do painel | Matriz única no DP (`promo-acessos`) | Promo 360; alinhar quando o componente existir |
| C16 | Resumos e previsões pelo Fator X (Q35) | Resumos no Zapp e no Hello; previsão própria em Finance, Supply, Estoki, Champions, Singu | Promo 360 segue a regra "IA = Fator X"; o código não |
| C17 | Atualização em até 1 minuto (Q3) | Estoki atualiza 1×/dia; quase ninguém emite evento | Promo 360 |
| C18 | Nenhuma informação sai do sistema | Loggi e Lalamove têm exportação CSV/Excel | Regra do dono (07/10) é anterior e vale |
| C19 | Treinamento, vagas e 1:1 vêm do DP | Multiplixe, Match e People Hub | Decisões pendentes (DD-09) |
| C20 | Q6: VPS não é lida | Risco de atraso, entregas paradas, rateio, margem mínima e todo o financeiro vivem lá | Q6 vale; consequência = painéis cinza |
| C21 | Alertas por WhatsApp enviados pelo painel (Q9) | Todo WhatsApp passa pelo Zapp | Manual; pedir ao Zapp |

---

## 6. Insights e melhorias

**O que o diretor já recebia e espera continuar tendo**
- PDF diário por colaborador do Sentinela V1 (n8n + IA + Drive + bot do Bitrix; rodou em fev/2026) — A-CATALOGO:2071; `Sentinela_V2.md:37-40`, `:287`. A Q35 repõe isso.
- "Resumo Diario Executivo", "CALC - Vendas Mensais", "CALC - Ano Consolidado" (fluxos n8n ativos) e `gerar-resumo-executivo-semanal` do Finance — A-CATALOGO:1729, 1664. O resumo das 8h substitui (inferência a partir dos nomes).
- "Entrega parada" e "risco de atraso 2 dias antes" dos painéis da VPS — A-CATALOGO:3076.
- Aviso de margem abaixo de 2× o custo no pedido — A-CATALOGO:3084.

**Indicadores e alertas que o material sugere e o projeto não tem**
1. **Estágio "em uso (legado)"** no painel Sistemas, com n8n, Evolution `wpp2`, Painéis da VPS, Apps Script, Bitrix e Whaticket: é onde a empresa roda; uma queda ali não apareceria hoje.
2. **"Último dado novo", não "último job"**: Spot parou sem aviso; cópia XBZ parada desde 04/12 com cron verde; WhatsApp um mês desconectado; webhook Lalamove com 437 de 438 inválidos; 1.497 alertas gerados com envio desligado (A-CATALOGO:370, 1129, 767, 1578, 1549). Vale para o próprio Promo 360: medir "alerta gerado × entregue".
3. **Fila entre sistemas parada** (474 itens Zapp→Singu) como exemplo real de "idade do dado mais antigo não entregue".
4. **Credenciais expostas sem trocar**: o catálogo já lista 7 itens (sem valores) — A-CATALOGO:108-110 e Parte C.
5. **Sistemas no ar sem dono nem uso** (People Hub, My Place, Singu V1, Promo Hub, Premium, Task Gifts): lista "desligar, juntar ou retomar".
6. **Recorte por empresa emissora** (3 CNPJs) no Financeiro e na Rentabilidade — `Promo_Finance_V2.md:410-412`.
7. **Recorte "grupo econômico / Sicoob"** no Comercial e na Rentabilidade; sinais: verba mensal do PA consumida × planejada e pedido parado na aprovação interna do cliente — `Brindes_Sicoob_V2.md:82`, `:391-392`.
8. **Entrada do funil**: pedidos de orçamento do site e leads do Bitrix sem dono.
9. **Vales e empréstimos a colaboradores** (212 e 44 na VPS), fora de todos os painéis — `Promo_Finance_V2.md:31-32`.
10. **Corrida urbana com linha de base real**: 7.740 corridas (set/2024–mar/2026), ~400/mês, R$ 536 mil, média R$ 80, mediana R$ 71, 13,6% canceladas, ~R$ 30 mil/mês na carteira pré-paga; alerta de saldo (sem saldo a corrida não sai) — `Lalamove_V2.md:527`, `:537`; A-CATALOGO:1558.
11. **"Saldo de fabricado pago antes da triagem aprovada"** (RN-21/RN-34).
12. **Ruptura, curva ABC e preço defasado > 60 dias** já definidos no Gifts — A-CATALOGO:292-293.
13. **Um só motor de nota** de fornecedor e de transportadora (Singu), em vez de três.
14. **Pedido interno de insumos** sem dono — `Estoki_V2.md:840`.
15. **Obrigações do Pessoas** que hoje estão fora do DP: clima/eNPS/NR-1 (Task Gifts), tempo de vaga (Match), cursos e onboarding (Multiplixe), 1:1 (People Hub).

---

## 7. Tarefas para outros sistemas

Uma linha cada. Detalhe por sistema nas fichas (campo "O que teria de ser construído nele").

- **Todos:** publicar leitura dos indicadores (visão ou endpoint só de leitura, com hora do dado) e evento de mudança; preencher o departamento dono; expor sinal de vida separado de movimento.
- **Champions:** tornar o motivo de perda obrigatório (inclusive no "Rejeitar"); unificar os três caminhos de aprovação; criar a data do evento no pedido; chamar `registrar_pedido_erp` do Singu; receber o orçamento completo do Gifts (itens, frete, margem); mandar valor e data ao Supply.
- **Gifts:** gravar a margem prevista por item e por orçamento; mandar itens, frete e margem ao Champions; consertar o envio (aponta para o banco antigo); publicar a FTPT (tempo padrão por técnica); trava de desconto acima de 15% (GI-29).
- **Singu:** decidir e publicar "quem é o vendedor do cliente"; consumir a fila do Zapp; congelar funil e comissão próprios; expor a carteira DD-41.
- **Finance:** migrar o financeiro da VPS (FI-43..53) com histórico; criar comissão; receber pedido formalizado e faturamento; margem fechada por pedido; lista fechada de categorias de despesa; imposto pago/a pagar e calendário pelo módulo tributário; regra dos 2× o custo.
- **Supply:** emitir eventos; guardar o preço cotado; fórmula de economia; "entrega completa"; data prometida pelo fornecedor.
- **Estoki:** status do lote depois de `conferido`; quarentena; contagens de inventário; reserva por pedido; custo do material; amostras; separar seed de dado real; atualização contínua.
- **Fast:** nº do pedido na ordem; as 5 causas de erro; capacidade e status de máquina (FA-03); data-limite de despacho; aviso de material chegado; separar interna de externa (DD-11).
- **Promo Design:** versão, rodada e motivo da revisão; nº do pedido na O.S.; tempo de arte por etapa; envio/aprovação pelo cliente com data.
- **Loggi:** pedido, data prometida e data do evento em `entregas`; fatura de transportadora; ressalva e tentativa de entrega; avaria por origem; **completar `fretes_internos`** (veículo, km, custo, pedido, saída e retorno); remover números inventados e a data de entrega fabricada.
- **Lalamove:** solicitante, centro de custo, finalidade e pedido em cada corrida; saldo da carteira.
- **Zapp:** a equipe atender pela tela; pausa do SLA fora do horário; tempo de resposta por colaborador; ativa × passiva; destravar a fila ao Singu; entregar os alertas do Promo 360; caixa de e-mail (com o Fuxico).
- **Hello:** portabilidade das 5 linhas (D29); retirar número fixo e botões de dado fictício.
- **Fuxico:** leitura do Gmail e registro no Singu (DD-74) — hoje não existe.
- **Fator X:** ligar-se a Zapp, Hello e e-mail para os resumos; medir custo de IA de todos os sistemas; previsões.
- **DP:** API de leitura; ligar o relógio; departamentos e cargos reais; tolerância de atraso; chave única da pessoa; termo de ciência; fórmulas de turnover e absenteísmo.
- **Sentinela:** gravidade e "procedente/falso alarme"; cobertura de agentes; parar o segundo ponto; trava do termo.
- **Visão:** postos e câmeras por posto; regra dos 5 min e desconto de pausas; prazo de guarda; trava do termo; retirar analytics sorteados e metas fictícias.
- **promo-tarefas:** leitura central das tarefas por pessoa.
- **Sem dono (decisão do dono):** chamados de TI; registro de ocorrências; estágio de cada sistema (sugestão: cadastro no próprio Promo 360); ponte Sicoob → Champions; destino do lead do site.

---

## 8. Perguntas específicas desta frente

### 8.1 Sistemas que o projeto ainda não considerou

| Sistema | Traz indicador? | Parecer |
|---|---|---|
| Task Gifts (gamificação) | Clima, eNPS, NR-1, feedback, check-in 1:1. `/executivo` tem métrica fictícia; ninguém usa; continuidade em aberto (TG-01) | Sem painel próprio. Só clima/eNPS no Pessoas, se o dono mantiver o sistema |
| Multiplixe | Cursos concluídos, certificados, onboarding do vendedor | Entra no Pessoas (treinamento) — hoje o painel aponta o DP |
| Match | Tempo de vaga, funil de 12 etapas | Entra no Pessoas, depois de decidir Match × `/recrutamento` do DP |
| People Hub / My Place | 1:1, sucessão; chamados, patrimônio, salas. "Absorvidos só no papel", ainda no ar | Sem painel. Único lugar onde "chamados" existe |
| Promo Lux | Empresas prospectadas por nota (qualificada ≥ 60); 5 empresas | Um cartão "Prospecção" no Comercial, depois do envio ao Singu |
| **Promo Design** | **Sim — é o dono do tempo de arte e das revisões de layout** (alvo). Hoje não registra versão nem rodada; o histórico está no Bitrix | Fonte obrigatória dos painéis 02 (espera pela arte) e 07 (parada por arte). Sem painel próprio |
| Sales Machine | Entregabilidade e custo por canal. Fim de vida (D21); 61 testes falhando | Nada antes do porte ao Champions |
| Brindes Sicoob | Pedidos, verba do PA, aprovação interna. 14 pedidos de teste, sem ponte com o Champions | Recorte no Comercial e na Rentabilidade. Risco: venda fora ou em dobro |
| Brindes Web | Negócio à parte, vazio | Fora |
| Premium | Prévia privada, não coleta lead | Fora |
| **Tributus** | **Sim, mas não é sistema:** é o módulo `/tributario/*` do Finance. Dono de imposto pago, a pagar e previsão; projeção da Reforma. Não calcula imposto por item | Fonte da família de impostos do painel 04. Sem painel próprio |
| Cérebro | Não é sistema de negócio | Fora (só sinal de vida no painel 13) |
| Fuxico | Clique no link da proposta. Telas de campanha contam e-mails que nunca saíram | Só o clique, no painel 09 |
| hermes | Infraestrutura; ordem do dono: não trabalhar nele | Fora (só sinal de vida) |
| **Não listados na tarefa e que pesam mais:** Painel Financeiro da VPS, Painéis de Compras/Cotações da VPS, Apps Script "CRM Vendas", Bitrix24, Zapp V3, Evolution, n8n, Whaticket, promo-tarefas, promo-acessos | É onde está o dado real | Painel Sistemas com estágio "legado"; decisão do dono sobre a Q6 enquanto a migração não acontece |

### 8.2 Dono de cada indicador duvidoso

| Indicador | Dono conforme o material | Estado |
|---|---|---|
| Motivo de perda do orçamento | **Champions** (`sales.loss_reason`) | [PARCIAL], opcional |
| Revisões de layout | **Promo Design** (alvo); Bitrix hoje | [A CONSTRUIR] |
| Data do evento do cliente | **Ninguém** | Decisão do dono (sugestão, inferência: nasce no orçamento do Gifts e segue no pedido do Champions) |
| Tempo padrão por técnica | **Gifts** (FTPT, D34); Fast tem só 60 min por ordem | [A CONSTRUIR] |
| Causa do erro de gravação | **Fast** | Existe com outra classificação |
| Saídas do veículo próprio | **Loggi** (`/fretes-internos`) + romaneio do Estoki | Incompleto, 0 linhas |
| Ponto / pontualidade | **DP** (registro legal no relógio Henry) | DP sem dado; Sentinela e Visão duplicam |
| Chamados de TI | **Ninguém** | Decisão do dono |
| Estágio de cada sistema | **Ninguém** (só o manual) | Sugestão: cadastro no Promo 360 |
| Custo de IA por sistema | **Fator X** em regra; mede só o próprio | Sem fonte única |

### 8.3 "Ideias de novos sistemas"

Só duas ideias, nenhuma de negócio: OmniRoute (descartada) e Graphify (em uso) — `Ideias_de_Novos_Sistemas.md:14-15`.
Nenhuma se sobrepõe ao Promo 360. A sobreposição real é o protótipo **"PromoHub V2 – Central de Operações 360°"**
(kanban do pedido Champions → Finance → Supply/Estoki → Fast → Loggi, com dado aleatório): omitia o Design e conflita
com o Champions como torre de controle — `Promo_Hub.md:37-42`, `:101`; A-CATALOGO:2890, 2908, 2916. O Promo 360
absorve a ideia na "jornada do pedido" da Visão geral; do protótipo não se reaproveita código nem número.

---

## 9. Lido

| Leitor | Arquivos lidos inteiros | Linhas |
|---|---|---|
| G1 | Promo_Champions_V2.1 (572), Singu_V2 (616), Promo_Gifts_V4 (825), Sales_Machine_V1 (190), Promo_Lux_V2 (305); painéis 01, 02, 03 | 2.508 de dossiês |
| G2 | Promo_Finance_V2 (550), Promo_Supply_V2 (463), Estoki_V2 (981), Tributus (70), Brindes_Sicoob_V2 (513); painéis 03, 04, 05, 06 | 2.577 |
| G3 | Fast_Gravacoes_V2 (544), Loggi_Flow_V2 (482), Lalamove_V2 (637), Promo_Design_V2 (379); painéis 07, 08, 03 | 2.042 |
| G4 | Departamento_Pessoal_V3 (661), Sentinela_V2 (339), Visao_V2 (693), People_Hub_V2 (338), Task_Gifts_V2 (547), Match (237); painéis 10, 11, 12 | 2.815 |
| G5 | Zapp_Web_V2 (517), Hello_V3 (505), Fator_X_V2 (547), Fuxico_V2 (338), Multiplixe_V2 (119), Brindes_Web_V1 (191), Promo_Brindes_Premium_V1 (90), Promo_Brindes_V1 (150), Promo_Hub (111), Cerebro (39), Ideias_de_Novos_Sistemas (34), hermes-promo (7); painéis 09, 13 | 2.648 |
| C1 | A-CATALOGO-DE-SISTEMAS linhas 1–1621; painéis 01, 02, 05, 09 | 1.621 |
| C2 | A-CATALOGO-DE-SISTEMAS linhas 1–127 e 1622–3100; painéis 04, 10, 13 | 1.606 |

**Total do ecossistema:** 33 arquivos, 15.690 linhas (32 dossiês = 12.590; catálogo = 3.100). Todos os leitores leram
também `BRIEF-ANALISE.md` (46) e `MELHORIAS-E-DECISOES.md` (249). Os 13 painéis foram lidos por pelo menos um leitor.

**Não lido, e por quê**
- O texto original das decisões e regras (DD-xx, RN-xx, DEC-xx, plano-Dxx) na Parte 10 do manual e os anexos
  (`FALHAS-E-LACUNAS`, `GESTAO-DE-ACESSOS`, `TAREFAS-KANBAN-CALENDARIO`, `PLANO-REPLICACAO-BITRIX`): fora desta
  frente. As regras aparecem aqui como o catálogo e os dossiês as citam.
- Código, bancos, servidor de arquivos, VPS: proibido pela tarefa. Por isso as **fórmulas das telas executivas
  ficaram "não encontrado"** — os dossiês só trazem a rota.
- Zapp Web V3 e Evolution API Stack só têm a ficha curta da seção 9 do catálogo (não têm dossiê em `sistemas/`).
- Limite do método: a síntese da Parte A foi escrita por mim a partir das parciais dos sete leitores e dos trechos
  que reconferi; não reli os 33 arquivos de origem linha a linha. Os leitores declararam ter conferido as citações
  por amostra (G4 por script; G5 e C2 parcialmente).
- Segredos: o material cita credenciais expostas (sem valor) em históricos de Estoki, Lalamove, Sentinela, Fator X,
  Task Gifts, Match, My Place, Brindes Web, Multiplixe, na tabela de transportadoras do Loggi e na chave de serviço
  do Design. Nenhum valor foi copiado.


---

# PARTE B — Fichas por sistema, a partir dos dossiês

Cinco blocos, na forma em que cada leitor entregou. Cada sistema tem a tabela de 8 campos e as listas de fórmulas, respostas, dono de indicador, gaps, contradições, insights e sobreposição.


---

<!-- bloco G1-comercial -->

## Bloco — G1 — Comercial: fichas por sistema para o Promo 360

Leitura somente leitura feita em 23/12/2026. Fonte: dossiês em `Promo_Ecossistema/ECOSSISTEMA/sistemas/` (levantados em 06/12/2026, com acréscimos até 09/12). Evidência no formato `arquivo:linha` (nome curto). "Inferência" está sempre marcada. Legenda dos dossiês: [REAL] / [PARCIAL] / [PLANEJADO] / [A CONSTRUIR] / NÃO VERIFICADO.

Aviso geral: os dossiês listam as telas de BI, mas **não descrevem a fórmula de cada cartão** de `/bi-gestor` (Champions) nem de `/bi` (Singu). O que eles calculam "por dentro" = **não encontrado** no material.

---

### Promo Champions V2.1

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | CRM do vendedor, "centro e dono do pedido": envia orçamento, vira pedido, acompanha etapa, metas, ranking, comissão (`Promo_Champions_V2.1.md:33-35`). Dono: Comercial (`:25`). |
| Telas de dashboard/BI/indicadores | `/dashboard/:section` painel principal; `/sdr`, `/closer`, `/vendedor/:id` painéis por papel (`:83-88`). `/bi-vendedor`, `/bi-sdr`, `/bi-closer`, `/bi-gestor` (só gestor) (`:152`) — **o material só lista a rota; o que `/bi-gestor` calcula e como = não encontrado**. Mais ~45 telas de análise: `/analytics` (+`/abc`, `/closing-time`, `/deal-velocity`, `/evolution`, `/objections`, `/win-loss`), `/forecast`, `/revenue-forecast(-v2)`, `/funil`, `/relatorios/funil`, `/relatorios/cohort`, `/top-produtos`, `/metricas-categoria`, `/benchmarking`, `/roi`, `/revops`, `/relatorios-executivos`, `/relatorios-agendados` (`:149-161`). Metas `/metas`, comissão `/comissoes`, ranking `/ranking` (`:139-144`). Todas "[REAL] em código, **com dados de teste**" (`:149`). O material não aponta número fixo/mock nessas telas; aponta que **100% do dado é massa de teste** (`:27`). |
| Tabelas, visões e eventos com indicador útil | `quotes` (status, `total_value`, `discount_*`, `valid_until`, `sent_at/approved_at/rejected_at`, `external_quote_id`) (`:270`); `quote_items`; `quotes_inbound` (espelho do Gifts) (`:272`); `sales` (status, `amount`, `salesperson_id`, `closer_id`, `sdr_id`, `category`, `source`) (`:273`); `orders` (`status`, `credit_status`, `subtotal/shipping/total`, `quote_id`) (`:274`); `order_status_events` (linha do tempo) (`:276`); `commissions` (`:284`); `sales_goals` (`salesperson_id, month, goal_amount`), `activity_goals`, `progressive_goals` (`:142`, `:285`); `quote_conversion_audit` (`:184`); `status_transitions` (`:288`); `stage_probabilities` (`:330`); `activities` (ligação, e-mail, reunião, WhatsApp) (`:102`); `nps_surveys`, `support_tickets`, `renewals` (`:286`). Eventos de saída: `webhook_outbox` genérico (`deal.*`, `client.created`, `task.completed`, `approval.*`) e webhook de ganho/perda (`:216-217`). |
| Painéis do Promo 360 que alimenta | **01 Visão geral:** vendas fechadas × meta, "já garantido", número-chave do Comercial. **02 Comercial:** realizado × meta, pedidos por vendedor, ticket, conversão (lado "fechado"), comissão, carteira (ativos/novos/recompra), previsão × realizado. **03 Rentabilidade:** frete cobrado do cliente (`orders.shipping`), comissão por pedido, margem por vendedor (só a parte de receita). **09 Comunicação/10 Pessoas:** atividades por vendedor (`activities`). |
| Estado de construção e de uso | Código amplo: 186 rotas, 179 edges, 405 tabelas (`:24`). **Sem operação real**: 957/957 vendas, 101/101 clientes e 574/575 cotações são teste; última atividade real 15/08/2026; 385 pedidos vêm do CI (`:27`). Falta o dono marcar a data de estreia para a purga (`:523-524`). |
| Como o painel poderia ler hoje | Nada pronto para indicador. Existem: `webhook_outbox` + `dispatch-webhook` (eventos de negócio, produtor só desde 12/2026) (`:216`, `:525-526`); webhook de win/loss (1 assinante) (`:217`); `ranking-api` (`:144`); `report-embed-public` por token (`:76`); `nlq-query` (`:248`). Não há API de leitura de indicadores nem evento `pedido.*` com margem/data. |
| Dado sensível / restrição de saída | Gravação e transcrição de ligações (houve vazamento entre vendedores, corrigido no #1075) (`:3-4`, `:238-242`); comissão individual; dados do cliente no `credit_outbox` (CNPJ, e-mail, telefone) (`:349-350`). `/importar-exportar` e relatório embutido por token público esbarram na regra "nenhuma informação sai do sistema" (`:116`, `:76`). |
| O que teria de ser construído nele | 1) Evento/visão de indicadores comerciais (fechado, meta, ticket, comissão) por vendedor e dia. 2) Campo **data do evento do cliente** no pedido (não existe). 3) Campo **motivo de perda** estruturado na cotação rejeitada. 4) Status de produção/entrega voltando dos outros sistemas (`preparing/shipped/delivered` sem produtor, `:341`). 5) Margem prevista e piso no pedido (não há campo). 6) Formalização do pedido por e-mail registrada (não existe, `:490`). 7) Chave do cliente no Singu (hoje `clients` próprio, `:282`). 8) Chamar `registrar_pedido_erp` do Singu a cada pedido (`Singu_V2.md:344`). |

**Fórmulas e definições que ele já calcula**
- Ganho = `completed|won|closed`; perdido = `lost|cancelled`; aberto = `lead|prospecting|qualified|proposal|negotiation|pending` (`:316`).
- Probabilidade por etapa do funil: Ativação 10%, Qualificado 25%, Proposta 50%, Negociação 75%, Venda 100% (`:328-330`).
- Cotação → venda: `draft→lead`, `sent→proposal`, `approved→closed`, `rejected/expired→cancelled` (`:322`); pelo webhook do Gifts é diferente: `approved→won`, `rejected→lost`, `expired→closed` (`:324-325`).
- Comissão: nasce quando a venda vira `completed` ou `won`; divide closer + SDR de ativação; ordem da regra: do vendedor > categoria > faixa de valor > global (`:361-362`). `commission_rules` = 0 linhas → vale a taxa do vendedor (`salespeople.commission_rate`) (`:140`, `:283`). Estados: `pending, approved, paid, cancelled` (`:360`). **Venda aprovada pelo botão "Aprovar" vira `closed` e não gera comissão** (`:363`).
- Meta: mensal de faturamento por vendedor (`sales_goals`) e metas de atividade por canal (`:142`, `:285`). Mudança de meta, pontuação e comissão passa por aprovação (`commercial_approval_requests`, pending/approved/rejected) (`:143`, `:370-371`).
- Vencimento do orçamento: aviso 3 dias antes; expira no cron diário das 08:00 (`:205`). Link do PDF vale 30 dias (`:485`).
- SLA de lead: 15 minutos (`check-lead-sla`) (`:225`).
- Crédito: só na primeira venda; pedido nasce `aguardando_credito`; reprovado não cancela, o vendedor decide (`:347-352`, `:419`).
- Filas: 5 tentativas com espera crescente, depois `dead` (`:355`).
- Política comercial (servidor): pedido só com estoque no fornecedor; prazo menor que o padrão só com autorização de Compras/Logística/Diretor (`:570-571`).
- Previsão: já existem `revenue-forecast-ai`, `snapshot-forecast`, `compute-forecast-accuracy`, `predict-quota-attainment` (`:229`, `:249-250`).

**Responde pergunta em aberto**
- **§6 "em qual sistema nascem motivo de perda, revisões de layout e data do evento"** — parcial. Rejeição do orçamento nasce no Champions (botão **Rejeitar**, `:303`) ou chega do Gifts; não há campo de motivo listado em `quotes` (`:270`). Existem telas `/analytics/win-loss`, `/analytics/objections` e webhook de ganho/perda (`:150`, `:217`). Layout: "as etapas de layout/arte ficaram fora (Design)" (`:538-539`). Data do evento: **não encontrado**.
- **Q36 (previsões)** — o Champions já tem previsão e medição de acerto próprias (`:249-250`), com dado de teste. O painel atribui a previsão ao Fator X: precisa decidir qual vale.
- **Q41 (comparação entre pessoas)** — o Champions tem ranking, ligas semanais e corrida de vendas com telão (`:77`, `:144-146`, `:494`). Ver Contradições.
- **§6 "estágio de cada sistema"** — sem operação real (`:27`).
- **Q45/Q46/Q48 (frete)** — não responde. Frete/entrega "não chegam ao Champions" (`:468`); só existe `orders.shipping` (`:274`).
- **Q47 (piso de margem)** — não encontrado.
- **§4 "gravação e resumo de ligações por IA"** — o código já grava, transcreve, resume e analisa ligações (`:238-242`), hoje sem gravações (`:128`).

**Dono de indicador duvidoso**
- Motivo de perda: material não nomeia dono. Inferência: Champions (é quem envia ao cliente, faz follow-up e registra rejeição; `:33-35`, `:303`).
- Revisões de layout: Promo Design, não Gifts nem Champions (`:47`, `:538-539`).
- Data do evento do cliente: sem dono no material.
- Custo de IA: Champions chama o OpenRouter direto, fora do gateway do Fator X — marcado [DEFEITO] frente à D22 (`:472`). Logo o custo de IA dele não passa pelo Fator X hoje.
- Chamados de TI: `support_tickets` aqui é helpdesk de cliente (Zendesk/Intercom/Freshdesk), não TI (`:214`, `:469`).

**Gaps**
- "Pedido fechado = cliente aprovou e formalizou por e-mail" (painel 02): formalização por e-mail **não existe** (`:453-454`, `:490`, `:511`).
- "Pedidos com entrega em risco" e jornada por etapa: nenhum sistema devolve status; `preparing/shipped/delivered` sem produtor (`:341`, `:505-508`).
- Fechado × faturado: NF/boleto não voltam ao Champions (`:421-422`).
- Ticket e margem por **ramo**: Champions não lê o Singu; `clients` é próprio (`:521`; `Singu_V2.md:370`).
- Margem prevista, piso e "quem autorizou": sem campo.
- Conversão: três caminhos de aprovação dão três resultados (`closed` sem comissão, `won`, espelho) (`:514-517`). Sem regra única, a taxa não fecha.
- Orçamento do Gifts chega só como espelho de admin; não vira cotação nem venda (`:500-502`).

**Contradições**
- Painel 02 põe **Gifts** como fonte de funil, envio, follow-up e desfecho do orçamento. O manual diz que envio ao cliente, follow-up e aprovação são do **Champions** (`:33-35`, `:485-487`; `Promo_Gifts_V4.md:56`). Promo 360 é de 23/12 (mais recente), mas o próprio documento marca a atribuição ao Gifts como "dedução" não verificada.
- Painel 02: "não há placar entre vendedores". Champions tem ranking, ligas e telão (`:77`, `:144-146`). Promo 360 (23/12) é mais recente que o dossiê (06/12); afeta só o que o painel mostra, não o Champions.
- Painel 02 usa "inativo = sem pedido há mais de 12 meses"; a regra do rodízio é 180 dias (`Singu_V2.md:271`).

**Insights e melhorias**
- O diretor já tem no Champions: resumo diário de negócios em risco às 08h (`deal-risk-digest`, `:222`), briefing executivo por IA (`generate-executive-briefing`, `:251`), relatórios agendados (`:153`), alerta de churn de hora em hora (`:259`), negócios parados (`detect-stuck-deals`, `:221`). Mesmo horário do resumo das 8h do Promo 360: risco de dois resumos.
- Indicadores que o Champions tem e o painel não prevê: curva ABC de clientes, tempo de fechamento, velocidade do negócio, objeções, cobertura de pipeline, NPS/CSAT, saúde do cliente, renovações (`:150-170`, `:286`).
- Fila da análise de crédito (`/admin/analise-credito`) dá a etapa 3 da jornada (horas paradas em crédito) (`:181`).
- Saúde das integrações: filas `credit_outbox`, `supply_outbox`, `v4_callback_dead_letters` servem ao painel Sistemas ("dado mais antigo não entregue") (`:355-357`).
- Configuração sem efeito: limites de contato e regras de `/automacoes` gravam e ninguém lê (`:530`) — alerta para o painel não confiar em "regra configurada".

**Sobreposição**
- Orçamento: CPQ próprio × Gifts (`:52-53`).
- Vencimento do orçamento: cron do Champions 08:00 (`:205`) × cron do Gifts 03:30 (`Promo_Gifts_V4.md:377`).
- Metas e comissão: Champions × Singu (`/metas`, `/comissoes`, `Singu_V2.md:122-123`) × restos no Gifts (`Promo_Gifts_V4.md:261`).
- Funil de negócios: Champions × Singu (`/pipeline`, 3 deals) × Lux ("Pipeline Deals", 6 negócios) — três funis com etapas e percentuais diferentes (`:328`; `Singu_V2.md:300`; `Promo_Lux_V2.md:194`).
- Previsão: Champions × Singu (`forecast-*`) × Fator X (painel).
- Estoque, fornecedores, produtos locais × Estoki, Supply, Gifts (`:54-56`).

---

### SINGU V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Cadastro mestre de empresas, contatos, grupos econômicos, carteira por vendedor e rodízio (`Singu_V2.md:39-44`). Dono na prática: Comercial; servidor diz "(a preencher)" (`:24`). |
| Telas de dashboard/BI/indicadores | `/` Dashboard — **tem número fixo "94.2%"** (`DashboardStatsGrid.tsx:62`) (`:133`). `/bi`, `/analytics`, `/insights`, `/inteligencia-ramos`, `/report-builder`, `/relatorios-customizaveis` — só listadas, status geral [PARCIAL]; **o que `/bi` calcula = não encontrado** (`:133-135`). O material aponta **dado fictício** em hooks de análise (`useEmotionalIntelligence`, `useDealVelocity`, `suggest-next-action`) (`:135`) e "números inventados no dashboard" (`:521`). `/carteira` (painel do vendedor e gestor) [PARCIAL] sem compras (`:108`). `/metas`, `/performance` com métricas calculadas no navegador e erros escondidos (`:122`). `/enrichment`: card "Custo" é texto fixo "R$ 0" (`:85`). `/empresas/:id/analytics` [REAL] (`:78`). `/admin/qualidade-cadastral` [REAL] (`:82`). |
| Tabelas, visões e eventos com indicador útil | `companies` (`ramo_atividade`, `nicho_cliente`, `porte_rf`, `grupo_economico_id`, `tipo_cooperativa`, `is_customer`) (`:258-265`); `customers.vendedor_id` (carteira) (`:268`); `customer_purchases` (0 linhas) (`:268`); `customer_ownership_history` (12) (`:268`); `company_rfm_scores` (48.615) (`:266`); `interactions` (10.461), `activities` (8.442) (`:274`); `grupos_economicos` (1.334) (`:273`); `config_regras_negocio` (`DIAS_PARA_INATIVACAO=180`) (`:271`); `rodizio_execucoes` (`:272`). Visões: `vw_dashboard_vendedor_v2`, `vw_resumo_diario_vendedor`, `vw_quem_ativou`, `vw_quem_inativou`, `vw_risco_inativacao`, `vw_clientes_prioridade`, `vw_top_clientes_vendedor`, `vw_historico_carteira`, `vw_status_clientes`, `vw_cliente_completo`, `vw_cooperativas_estrutura` (`:80`, `:108`, `:295`). Eventos (escritos, não publicados): `empresa.criada/atualizada`, `responsavel.alterado`, `contato.criado/atualizado` (`:503`). |
| Painéis do Promo 360 que alimenta | **02 Comercial:** ramo, porte, grupo econômico (recortes); clientes ativos/inativos/em risco; cobertura da carteira (contato em 60 dias); clientes sem contato há 90 dias; carga por vendedor; classificação recência-frequência-valor. **03 Rentabilidade:** recorte por cliente, ramo e grupo. **09 Comunicação:** histórico de interações por cliente. **01 Visão geral:** recorte cliente/ramo. |
| Estado de construção e de uso | "~80% pronto, em manutenção"; auditoria de 28/11: 50% implementado, 32% parcial (`:23`). Cadastro com volume real: 57.475 empresas, 4.755 contatos (`:28-29`). Mas: **0 compras**, só 2 empresas CLIENTE_ATIVO, rodízio com 0 rotações (`:108-109`); 3 deals (`:117`); interações do Zapp **paradas** (474 itens na fila, ~70 dias) (`:342`). |
| Como o painel poderia ler hoje | "API de leitura segue inexistente" (`:359`). Outbox de eventos existe mas publica 0 (0 rotas) até o dono aplicar a migration e cadastrar rota (`:359`, `:503`). `mcp-server`: nenhuma ferramenta funciona (`:360`). Os outros sistemas leem direto no banco por ponte própria (`:366-369`). Para o painel hoje: **nada pronto**. |
| Dado sensível / restrição de saída | Perfil comportamental (DISC, PNL), `lead_score`, notas, CPF, nascimento — o próprio produtor de eventos já os deixa de fora (`:503`). `/admin/knowledge-export` é exportação (`:161`). `/eventos` abre sem login (`:102`). 43 edges de outro sistema, 23 sem credencial, no mesmo projeto (`:245-252`). |
| O que teria de ser construído nele | 1) Publicar os eventos de cadastro (aplicar migration + rota). 2) Receber compras do Champions (`registrar_pedido_erp` sem chamador). 3) Visão/endpoint de carteira para o painel (ativos, inativos, em risco, cobertura). 4) Corrigir `ramo_atividade`/grupo (Unimed, agro e bancos classificados como cooperativa de crédito). 5) Religar a entrada de interações do Zapp. 6) API assinada de consulta de empresa (SI-01). |

**Fórmulas e definições que ele já calcula**
- Status comercial: PROSPECT → PROSPECT_ATIVADO → CLIENTE_ATIVO → EX_CLIENTE, pela visão `vw_status_clientes`, a partir das compras (`:295`).
- Rodízio: `NAO_ATIVADO → ATIVO → INATIVO` com **180 dias sem compra**; volta ao anel e vai a outro vendedor. Segmentação diária 01:00; rotação closer segunda 06:00, SDR 06:10 (`:296`).
- Lead inbound: gestor atribui; vendedor tem **15 dias** para agir, senão volta à fila (RN-06/RN-20) (`:297`).
- "Compra" = pedido emitido no Champions, não no Bling (decisão 24/09) (`:490`, `:535`).
- Regulamento de carteira 2025: no máximo **20 inativas por vendedor**, revisão semestral a partir de jan/2027 [PLANEJADO] (`:495`).
- Disputa de carteira (D39): vale o primeiro contato registrado; gestor decide em **24 h**; **comissão não se divide** (`:496`).
- Funil de deals do Singu: 10/20/30/50/70/90% (`:300`).
- Lead scoring com decaimento no tempo; `lead_status` = "novo" em 100% (`:111`).

**Responde pergunta em aberto**
- **§6 "motivo de perda"** — no Singu o win/loss **não é capturado** (REV-004, `:117`). Não é a origem.
- **§6 "data do evento do cliente"** — não encontrado. Só "datas importantes" do contato (`:95`) e `/eventos` (linha do tempo do cliente, `:102`), que não são a data de uso do brinde.
- **Q40/Q42 (produtividade e cruzamento)** — visões `vw_resumo_diario_vendedor`, `vw_quem_ativou`, `vw_quem_inativou` dão medida concreta do vendedor (ativações), mas sem compras ficam vazias (`:108`).
- **§6 "estágio de cada sistema"** — responde (ver Estado).
- **§4 "leitura de e-mail / WhatsApp"** — a classificação de conversa e fim de ligação devem vir de eventos do Zapp e do Hello, não do Bitrix/Evolution (SI-10, [PLANEJADO], `:507`).
- **Q45–Q48** — não responde. Transportadora é do Loggi (D34, `:46`).

**Dono de indicador duvidoso**
- Carteira/ativo/inativo: Singu (`:43`).
- Custo de IA: 33 edges leem DeepSeek direto (`:135`, `:380`) — custo fora do Fator X.
- Motivo de perda, layout, data do evento: nenhum é do Singu.

**Gaps**
- Ativos, novos, reativados, recompra, em risco: dependem de compras; `customer_purchases` = 0 e o Champions não chama a RPC (`:344`, `:488`).
- Cobertura da carteira e "sem contato há X dias": interações do Zapp não chegam (`:342`); WhatsApp próprio com 0 mensagens em 7 dias (`:343`).
- Ticket/margem por ramo: sem chave comum com o Champions (`:370`, `:529`).
- Ramo confiável: Unimed, Coamo, Cargill, Rabobank no grupo COOPERATIVA_CREDITO (`:448-451`); 1.580 empresas sem papel (`:462`).
- Grupo econômico: só leitura; vincular empresa não tem chamador; 3.403 raízes de CNPJ com mais de uma empresa e `matriz_id` em só 10 (`:79`, `:455`).
- Carteira por vendedor: o próprio dossiê se contradiz — `customers` com 48.623 linhas e 35.122 com vendedor (`:268`, medição 06/12) × "`customers` tem **0 linhas**; responsável vivo é `companies.user_id`" (`:503`, medição 09/12). A de 09/12 é a mais recente. **Qual tabela é a carteira = a confirmar.**

**Contradições**
- Painel 02: inativo = 12 meses sem pedido. Regra do dono no Singu: **180 dias** (`:271`, `:296`). A regra do Singu é anterior (set–nov/2026); o painel é de 23/12, mas não cita ter revisto a regra. O próprio dossiê registra "conflito de nome no termo inativo" (`:492`).
- Painel 02: cobertura = contato em 60 dias; sem contato = 90 dias. Não há regra equivalente no Singu além dos 15 dias do lead e 180 da inativação. Não é conflito, é lacuna de definição.

**Insights e melhorias**
- Recorte pronto de hierarquia de cooperativas: confederação → central → singular → PAC (11.451 cooperativas) (`:30`, `:80`). O painel prevê "grupo econômico (central e singulares)"; o dado existe, com inconsistências (`:440-444`).
- Indicadores que o painel não tem: clientes sem vendedor (8.555 sem ficha, 94% sem dono em `companies`) (`:316-318`); qualidade cadastral (CNPJ duplicado, sem papel) (`:82`, `:453-455`); execuções do rodízio e rotações (`:109`); 11.302 leads do Bitrix nunca tratados (`:480`).
- `weekly-digest` e `smart-reminders` já existem como resumos (`:234`).
- `/inteligencia-ramos` existe como tela (`:133`) — conteúdo não descrito.

**Sobreposição**
- Metas, comissão, funil, previsão, win/loss: Singu × Champions (`:59`, `:530`).
- Cadastro de cliente: Singu × `clients` do Champions × contatos do Zapp × `companies` do Lux (`:53-54`, `:529-532`).
- Lead scoring: Singu × Champions (`lead-scoring`) × Lux (IPC Score).

---

### Promo Gifts V4

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Mestre de produtos e de gravações e ferramenta onde o vendedor monta o orçamento (D34) (`Promo_Gifts_V4.md:40-46`). Dono: Comercial (orçamento) e Produtos/Compras (catálogo); formal NÃO VERIFICADO (`:33`). |
| Telas de dashboard/BI/indicadores | `/orcamentos/dashboard` funil de orçamentos (`useQuoteFunnel`) (`:201`); `/orcamentos/kanban` por status (`:202`); `/dashboard` montável [REAL] (`:245`); `/ferramentas/bi`, `/ferramentas/bi/comparar`, `/ferramentas/cobertura` (`:246`); `/inteligencia-comercial`, `/tendencias` (`:247`); `/admin/client-performance` (`:248`); `/estoque` painel por fornecedor (`:82`); `/admin/consumo-ia` (`:280`); `/admin/kit-templates/metricas` (`:140`). O material não aponta número inventado; aponta **quase nenhum dado**: ~4 orçamentos, 10 itens (`:49-51`, `:226`). |
| Tabelas, visões e eventos com indicador útil | `quotes`: `status`, `stage`, `seller_id`, `client_id` (id do Singu, sem FK), `subtotal`, `discount_percent/amount`, `negotiation_markup_percent`, `real_subtotal`, `real_discount_percent`, `shipping_type` (cif/fob/fob_pre), `shipping_cost`, `tax_amount`, `total`, `valid_until`, `viewed_at`, `view_count`, `sent_at`, `approved_at`, `client_response`, `converted_at`, `freight_plan`, `freight_mix_mode`, `priority`, `discount_approval_status` (`:216-222`). `quote_items` (`unit_price`, `discount_percentage`, `personalization_cost`, `mockup_urls`, `artwork_urls`) (`:223`); `quote_versions` (`:209`); `quote_history` (`:210`); `discount_approval_requests`, `seller_discount_limits` (`:204-205`); `follow_up_reminders` (~150) (`:213`); `crm_callback_events` (~110) (`:497`); `webhook_dispatcher_log` (`:424`); `tabela_preco_gravacao_oficial` (`markup_percent`, `faturamento_minimo`) (`:155-162`); `seller_carts` (~90) (`:192`). Evento: `quote.<status>` a cada mudança de status (`:469-471`). |
| Painéis do Promo 360 que alimenta | **02 Comercial:** orçamentos enviados (qtde e valor), abertos, vencidos/sem decisão (`expired`), desconto concedido, quem autorizou desconto, tempo de decisão (`sent_at`→`approved_at`), versões do orçamento. **03 Rentabilidade:** preço de tabela × fechado, desconto, frete cotado e tipo CIF/FOB, custo e markup de gravação (margem prevista — ver Gaps). **01 Visão geral:** orçamentos abertos em valor. **13 Sistemas:** consumo de IA do Gifts. |
| Estado de construção e de uso | Catálogo [REAL] e em uso: ~8,5 mil produtos, 28,4 mil preços de personalização (`:49`). Orçamento [REAL, quase sem uso]: ~4 orçamentos (`:194`, `:226`). `quote_item_personalizations` = 0 linhas (`:224`). Ponte com o Champions aponta para o banco antigo (`:475-478`, `:585-588`). |
| Como o painel poderia ler hoje | `mcp-server` expõe orçamentos e pedidos a agentes (`:337`); gatilho `quote.<status>` por `pg_net` (só para o Champions) (`:469`); `webhook-dispatcher` existe, cron desativado (`:303`). Sem API de indicadores. Na prática: **nada pronto para o painel**. |
| Dado sensível / restrição de saída | **Markup de negociação**: percentual nunca aparece para o cliente (`:199`, `:208`) — no painel, só para o master. Custos e markup das tabelas de gravação. Repositório público: nenhum segredo no repo (`:24`). Há segredo em `srv:02 - Planos e Análises/ARQUITETURA_PROMO_BRINDES_v1.md` (`:103`). |
| O que teria de ser construído nele | 1) **Margem prevista** por orçamento e por item (custo + markup) gravada e enviada. 2) Payload completo ao Champions: itens, gravação, grupo de produção (GI-01/02/05/06) (`:589-592`). 3) Campo de **data do evento** no orçamento. 4) Momento do **pedido de orçamento** e canal de entrada (hoje o Gifts não recebe o pedido, `:568`). 5) Critério de **rateio do frete** por item. 6) Cotação de frete real (só contrato Loggi em doc, `:233`). 7) Ponte com o Design para status de arte por item (GI-11..14). 8) Evento/visão de leitura para o painel. |

**Fórmulas e definições que ele já calcula**
- Preço: **(VP + VG) × M** — preço do produto + preço da gravação, vezes o markup (`:179`).
- Gravação: produto → local → tabela oficial (~90) → faixas por quantidade e dimensão (~950) → RPC que devolve custo base, cores, setup, manuseio, aplicação, `markup_percent`, `preco_unitario_final`, `faturamento_minimo_gravacao`, `prazo_dias` (`:144-149`).
- Markup de negociação: 0 a **50%**, reaplicado no preço que o cliente vê (`:199`, `:208`).
- Alçada de desconto por vendedor: padrão **5%** (limite rígido) / **10%** (abre aprovação); acima, vai para `pending_approval` e supervisor decide (`:205`, `:370`). Planejado: desconto acima de **15%** trava o orçamento (GI-29) (`:616`).
- Frete: tipos **CIF / FOB / FOB pré** (`shipping_type`), `shipping_cost`, plano de frete, modo **misturar/separar** (`freight_mix_mode`) (`:218`, `:221`).
- Vencimento: cron diário 03:30 expira orçamentos (`:377`). Validade padrão de 7 dias é [PLANEJADA] (GI-28), atual NÃO VERIFICADA (`:616`).
- Follow-up: aviso ao vendedor quando `sent` ou `viewed` passa de **2 dias** sem resposta, diário às 09:17 (`:213`). Planejado no Champions: cadência 4h/24h/48h (D3) (`:599`).
- Bloqueio de fechamento por preço defasado (`:199`); orçamento aprovado/convertido não muda valores (`:403`).
- Tiragem de segurança +2% [PLANEJADA] (`:591`, `:633`). Quantidade mínima por técnica (Heat Transfer ≥ 5.000) decidida, sem campo (`:170`).
- Número do orçamento `NNNNN/YY` (`:199`).

**Responde pergunta em aberto**
- **§6 "motivo de perda"** — o Gifts **recebe** o motivo do Champions: callback `rejected` traz `rejection_reason` e grava `client_feedback` (`:394`, `:496`). Ou seja, o motivo nasce fora do Gifts. A atribuição ao Gifts "por dedução" **não se confirma**.
- **§6 "revisões de layout"** — layout oficial e fechamento de OS são do **Promo Design**; o mockup do Gifts é rascunho interno (`:59`). Status de mockup por item, pedido de correção e status do orçamento seguindo a arte são [PLANEJADOS] (GI-11..14) e "nada existe" (`:612`). No Gifts só há `quote_versions` (versão do orçamento, não da arte) (`:209`). No Bitrix isso era o SPA 2284 (`:635`).
- **§6 "data do evento do cliente"** — **não encontrado**. `quotes` não tem campo de evento; só `valid_until` e `priority` (`:216-221`). Existe edge `commemorative-dates` e requisito de datas comemorativas (`:311`, `:683`) — calendário geral, não a data do cliente.
- **Q45 (frete externo × interno)** — não encontrado. O Gifts só conhece CIF/FOB/FOB pré (`:218`).
- **Q46 (dono do frete interno)** — não encontrado.
- **Q47 (piso de margem)** — **não existe piso de margem**. O controle que existe é por **desconto** (5%/10%, planejado 15%) e por `preco_minimo_unitario` / `faturamento_minimo` na tabela de gravação (`:161`, `:205`, `:616`). Inferência: o painel pode começar por "pedido acima da alçada de desconto" até haver piso.
- **Q48 (rateio do frete)** — não encontrado. O mais perto: `freight_mix_mode` (misturar/separar volumes) e cadastro de caixas de transporte com lista "produtos sem dados de frete" (`:112`, `:221`). Inferência: peso/volume por caixa já é cadastrado, o que favorece rateio por peso/volume.
- **§6 "custo de IA"** — o Gifts tem tela própria `/admin/consumo-ia` (`:280`).

**Dono de indicador duvidoso**
- Motivo de perda: não é o Gifts (recebe por callback).
- Revisões de layout: Promo Design (`:59`).
- Data do evento: sem dono.
- Tempo padrão por técnica: a tabela de preço devolve `prazo_dias` por técnica (`:149`); ficha técnica com prazo é [PLANEJADA] (GI-04) (`:609`). Inferência: prazo comercial é do Gifts; tempo de máquina é de outro sistema.
- Metas e comissão: saíram do Gifts (telas descontinuadas; `sales_goals` 0 linhas) (`:253-262`).

**Gaps**
- **Pedidos de orçamento recebidos por canal / sem resposta / tempo até o orçamento enviado:** o Gifts não recebe o pedido do cliente (`:568`). Sem início do relógio.
- **Tempo de espera pela arte, revisões de layout, trabalho de arte em orçamento perdido:** sem ponte com o Design (`:612`).
- **"Clique no link da proposta":** não existe link público; `viewed` na prática não dispara (`:373`, `:595-598`).
- **Margem prevista / erosão / abaixo do piso:** nenhum campo de margem em `quotes`; e o payload ao Champions leva só cabeçalho e total (`:466`).
- **Frete cotado × pago:** simulador não cota transportadora (`:233`).
- **Folga até o evento, antecedência, recompra do mesmo evento, calendário:** sem data do evento.
- **Conversão:** `approved` só é aceito a partir de `draft`, mas o envio grava `sent`; `order_created` fica bloqueado em cadeia (provável defeito, NÃO VERIFICADO) (`:500-502`).
- **Orçamentos sem retorno ao cliente:** o envio é `wa.me` + PDF à mão; não há registro do contato (`:533`).
- **Compra pelo fornecedor mais caro:** mesmo produto em vários fornecedores (R2) é [PLANEJADO] (`:183`).

**Contradições**
- Painéis 01 e 02 tratam o **Gifts como dono do ciclo do orçamento** (enviado, aberto, sem retorno, motivo, revisões). O manual: envio ao cliente e follow-up "cabem ao Champions, pelo Zapp" (GI-18/19) (`:56`); pedido, comissão, metas "cabem ao Champions" (`:57`); layout "cabe ao Promo Design" (`:59`). O Gifts é dono de **montagem e preço**. Promo 360 (23/12) é mais recente, mas marcou a atribuição como não verificada.
- Painel 02: alerta de orçamento "sem contato há 3 dias úteis". Gifts já avisa em **2 dias** (`:213`); plano do dono é 4h/24h/48h (`:599`). Limites diferentes para o mesmo fato.
- Painel 02: "revisão do mesmo orçamento não conta como novo" — compatível com `quote_versions`/`is_latest_version` (`:209`). Sem conflito.

**Insights e melhorias**
- Indicadores que o Gifts tem e o painel não prevê: pedidos de desconto pendentes e tempo de decisão do supervisor (`:204`, `:410-412`); orçamentos bloqueados por preço defasado (`:199`); carrinhos abertos que não viraram orçamento (~90 carrinhos × ~4 orçamentos) (`:192`); produtos sem dados de frete (`:112`); produtos sem foto e descontinuados (`:135-136`); fornecedor com estoque parado (Spot sem atualização desde 22/06/2026) (`:97`).
- Saúde da ponte Gifts↔Champions para o painel Sistemas: `webhook_dispatcher_log` marca "entregue" sem confirmar resposta (`:424`); alerta de callback sem cron (`:298`).
- Resumos que já existem: `send-digest`, relatórios agendados, aviso de favoritos/comparação/coleções (`:76-78`, `:334`).
- Frete CIF/FOB é a base da "recuperação de frete": só CIF gera frete pago pela empresa. Inferência: o painel precisa do tipo de frete no pedido.

**Sobreposição**
- Vencimento e follow-up do orçamento: Gifts × Champions (ver acima).
- Status do orçamento: 10 valores no Gifts (`:365-378`) × 5 rótulos no Champions (`Promo_Champions_V2.1.md:308`).
- BI comercial: `/ferramentas/bi` do Gifts × `/bi-gestor` do Champions × `/bi` do Singu.
- `orders` no Gifts (5 linhas, sem tela) × pedido do Champions (`:262`, `:414-420`).

---

### Sales Machine V1

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Motor de prospecção ativa com IA: decide quando, por qual canal e com que mensagem contatar cada decisor (`Sales_Machine_V1.md:16`, `:36-39`). Dono: Comercial (SDR/gestor de prospecção); servidor "(a preencher)" (`:23`). |
| Telas de dashboard/BI/indicadores | `/dashboard` saúde do funil, métricas por campanha/canal (`:62`); `/deliverability` saúde dos remetentes (`:73`); `/ops` alertas operacionais (`:75`); `/compliance` violações (`:72`); `/evals` avaliação da IA (`:74`). Material não aponta número inventado; todo número de uso real é NÃO VERIFICADO (`:4-6`). |
| Tabelas, visões e eventos com indicador útil | `campaign_targets` (estado do alvo), `contact_touchpoints` (cada toque e status), `campaign_sends`, `consent_ledger`, `sender_health`, `email_deliverability_events`, `channel_budgets`, `channel_roi_stats`, `contact_churn_scores`, `ops_alert_notifications` (`:100-110`). |
| Painéis do Promo 360 que alimenta | Hoje nenhum. Futuro (dentro do Champions): **02 Comercial** — toques de prospecção, respostas, descadastros; **09 Comunicação** — mensagens ativas por vendedor. |
| Estado de construção e de uso | [PARCIAL]. Sem cron para o coração (`tick-cadence`) (`:86`, `:165`); contrato com o Lux quebrado (`:140-141`); `singu_id` nunca preenchido, logo nada é enviado (`:142`); nenhum código grava "respondeu" (`:117`); handoff ao Champions sem endpoint (`:145`); 61 testes falhando (`:22`). **Em fim de vida como app**: decisão D21 (26/11/2026) porta o motor para dentro do Champions (`:41-47`). |
| Como o painel poderia ler hoje | Nada. Existe só webhook de alertas operacionais (`alert-sweep`) (`:89`, `:146`). |
| Dado sensível / restrição de saída | Consentimento e descadastro (LGPD); só admin apaga dado pessoal (`:132`). Rastreio de abertura/clique forjável (`:91`). |
| O que teria de ser construído nele | Nada no app (fim de vida). No Champions, ao portar: evento de toque enviado/respondido por vendedor e canal; contagem de opt-out; limite diário por remetente efetivo. |

**Fórmulas e definições que ele já calcula**
- Ordem de cada toque: consentimento → intervalo mínimo por conta → orçamento do canal → IA escreve → aprovação humana → envio (`:155-156`).
- Estados do toque: `queued → pending_approval → sent → delivered → read → replied` (`:119`).
- Presets de cadência: agressiva, padrão, enterprise, custom (`:124`).
- `signal_score()` com decaimento no tempo; risco de churn por contato (`:127-128`).
- Palavra "pare" = opt-out imediato (`:82`).

**Responde pergunta em aberto**
- **§4 pontos legais** — disclosure de IA na 1ª mensagem (regra 8) **sem implementação** (`:168`). Consentimento registrado em livro próprio (`consent_ledger`).
- **§6 estágio** — responde (fim de vida, D21).

**Dono de indicador duvidoso**
- Mensagens ativas de prospecção: passam a ser do Champions, com envio só pelo Zapp V2 (`:44-45`).

**Gaps**
- "Mensagens ativas e passivas por colaborador" de prospecção: sem dado até o porte.

**Contradições**
- Nenhuma com o Promo 360. Interna do ecossistema: envio planejado pelo Zapp, código envia pelo Singu (`:171`).

**Insights e melhorias**
- **Merece painel próprio? Não.** App sem operação comprovada e em fim de vida. Recomendação (inferência): quando o motor estiver no Champions, abrir no painel Comercial uma família "Prospecção" com 3 números — empresas em cadência, taxa de resposta, descadastros — e, no painel Sistemas, "saúde do remetente" (bloqueio de número é risco operacional).
- Indicador útil que o painel não prevê: limite diário por remetente e saúde do número (aquecimento, bounce) (`:73`).

**Sobreposição**
- Cadência: Sales Machine × cadências do Champions (0 linhas) × sequências do Singu × campanhas do Lux (`:41-47`; `Promo_Lux_V2.md:47-48`).

---

### Promo Lux V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Fábrica de base de empresas com perfil ideal (ICP) e de decisores; não vende (`Promo_Lux_V2.md:27-33`). Dono: Comercial — coordenador comercial + inteligência comercial (RN-27); vendedor não acessa (`:22-23`). |
| Telas de dashboard/BI/indicadores | **Dashboard**: empresas, qualificadas, conversão, desempenho semanal, funil de enriquecimento [REAL] (`:78`); **Analytics**: Conversão e Enriquecimento, export PDF, relatório agendado por e-mail (`:79`); `/monitoring` filas, crons, SLA (`:65`, `:98`). Material não aponta mock; aponta dado mínimo (5 empresas) (`:163`). |
| Tabelas, visões e eventos com indicador útil | `companies` (`ipc_score`, `enriched`, `sector`, `source`) (`:147`); `stakeholders`; `lusha_contacts` (`enrichment_status`) (`:149`); `lusha_search_sessions` (totais por busca) (`:150`); `scrape_jobs`; `deals` (`lost_reason_id`) (`:155`); `intent_signals`; `webhook_deliveries` (`:160`). Eventos por webhook: `companies.insert`, `deals.update` (`:239`). |
| Painéis do Promo 360 que alimenta | Hoje nenhum. Futuro: **02 Comercial** — empresas ICP geradas e entregues à carteira; **13 Sistemas** — crons rodando sem efeito. |
| Estado de construção e de uso | [PARCIAL]. Produção: `companies` = 5, `scrape_jobs` = 1, `lusha_contacts` = 12; 63,8% das tabelas vazias; "**ainda não é a fonte real de leads**" (`:163-165`). Raspador com 24.919 execuções e 0 resultados guardados (`:216`); worker de CNPJ com 12.460 execuções sem enriquecer (`:218`). Integração com Singu: nenhum código (LX-01 não iniciado) (`:235`, `:263`). |
| Como o painel poderia ler hoje | `public-api` com chave (`/companies`, `/deals`, `/stakeholders`, `/events`) — mas `api_keys` = 0 (`:133`, `:95`); webhooks de saída assinados (`:132`); `mcp-query` SQL somente leitura (`:136`). É o único dos cinco com API de leitura pronta em código. |
| Dado sensível / restrição de saída | Dados pessoais de decisores (e-mail, telefone, LinkedIn) obtidos por cookie de Lusha/LeadContact — "não é integração estável" (SI-11) (`:267`). "Exportar CSV" e PDF conflitam com "nenhuma informação sai do sistema" (`:273`). Vazamento entre organizações em `admin-list-companies` (`:274`). Arquivos de credenciais no servidor não abertos (`:305`). |
| O que teria de ser construído nele | 1) Entrega da empresa ICP ao Singu (LX-01). 2) Evento "empresa qualificada" e "decisor encontrado". 3) Guardar resultado da raspagem e log de crédito da Lusha (custo). |

**Fórmulas e definições que ele já calcula**
- **IPC Score (0–100):** 50 pontos de aderência ao perfil (setor, local, funcionários, faturamento, presença online, pelos pesos configurados) + 50 de sinais de contato (e-mail 15, telefone 10, site 10, avaliação Google 15 se ≥4,5 ou 10 se ≥4,0). **Qualificado = nota ≥ 60** (`:179-183`). Empresa raspada do Maps fica sem a fatia de funcionários e faturamento (`:184`).
- Funil próprio: 10/25/50/75/100%, **motivo de perda obrigatório**, não reabre negócio fechado (`:85`, `:194-196`).
- Cota diária de busca por usuário na Lusha (`:113`).

**Responde pergunta em aberto**
- **§6 "motivo de perda"** — o único lugar, nos cinco sistemas, onde o motivo de perda é **obrigatório** é o funil do Lux (`:85`), que está fora do papel dele (`:45-46`). Serve de modelo, não de fonte.
- **§6 estágio** — responde.
- **§6 custo de IA / de serviço** — log de crédito da Lusha não grava (`:219`); chat de IA sem histórico (`:225`).

**Dono de indicador duvidoso**
- Lead/empresa ICP gerada: Lux gera, Singu é o mestre (D34) (`:42`).

**Gaps**
- "Clientes novos" e origem do cliente por prospecção: sem ligação Lux → Singu → Champions (`:235-236`).

**Contradições**
- Nenhuma com o Promo 360. Interna: grava no Bitrix, que o dono decidiu aposentar (`:49`, `:271`).

**Insights e melhorias**
- **Merece painel próprio? Não.** 5 empresas em produção. Recomendação (inferência): um cartão "Geração de base" dentro do Comercial quando o LX-01 existir — empresas qualificadas (nota ≥ 60) no mês, entregues à carteira, e quantas viraram orçamento.
- Para o painel Sistemas: caso exemplar de "sinal de vida ≠ movimento" — crons com dezenas de milhares de execuções e nenhum resultado (`:216-218`). O painel já prevê essa separação.
- Relatório agendado por e-mail já existe (`send-scheduled-reports`) (`:79`).

**Sobreposição**
- Funil de negócios: Lux × Champions (`:45-46`).
- Campanha de e-mail: Lux × Sales Machine × Zapp (`:47-48`).
- "Lux" no Singu é um fluxo n8n, não este sistema (`:242-244`).

---

## Quadro-resumo das atenções pedidas

| Assunto | O que o material diz | Evidência |
|---|---|---|
| `/bi-gestor` (Champions) | Rota existe, só para gestor, código pronto, dado de teste. Fórmulas: não encontrado | `Promo_Champions_V2.1.md:149-152` |
| `/bi` (Singu) | Só listada; grupo de telas [PARCIAL] com dado fictício em hooks e número fixo no dashboard. Fórmulas: não encontrado | `Singu_V2.md:133-135`, `:521` |
| Motivo de perda | Nasce fora do Gifts (chega por callback do Champions). Sem campo estruturado listado no Champions. Singu não captura. Só o Lux obriga | `Promo_Gifts_V4.md:394,496`; `Promo_Champions_V2.1.md:270,303`; `Singu_V2.md:117`; `Promo_Lux_V2.md:85` |
| Revisões de layout | Dono é o Promo Design. Ponte com o Gifts é planejada (GI-11..14). Não lido: dossiê do Design | `Promo_Gifts_V4.md:59,612,635`; `Promo_Champions_V2.1.md:538-539` |
| Data do evento do cliente | Não encontrado em nenhum dos cinco | — |
| Metas comerciais | Champions: meta mensal de faturamento por vendedor + metas de atividade, com aprovação | `Promo_Champions_V2.1.md:142-143,285` |
| Comissão | Champions: gerada em `won/completed`, closer + SDR, 4 níveis de regra; `closed` não gera | `Promo_Champions_V2.1.md:359-363` |
| Margem e piso | Fórmula de preço (VP+VG)×M e markup existem no Gifts. Piso de margem não existe; existe alçada de desconto 5%/10% | `Promo_Gifts_V4.md:179,205,208` |
| Frete no orçamento | CIF / FOB / FOB pré, custo, plano, misturar/separar. Rateio por item: não encontrado. Cotação real: não existe | `Promo_Gifts_V4.md:218,221,233` |
| Sales Machine | Sem painel próprio; fim de vida (D21) | `Sales_Machine_V1.md:41-47` |
| Promo Lux | Sem painel próprio; 5 empresas | `Promo_Lux_V2.md:163-165` |

---

## Lido (deste bloco)

Lidos inteiros, do começo ao fim:
- `_tmp/claude/promo360-D/INSTRUCOES-LEITOR.md` — 53 linhas
- `_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` — 46 linhas
- `_docs/Promo_360/MELHORIAS-E-DECISOES.md` — 249 linhas
- `_docs/Promo_360/paineis/01-visao-geral.md` — 310 linhas
- `_docs/Promo_360/paineis/02-comercial.md` — 211 linhas
- `_docs/Promo_360/paineis/03-rentabilidade.md` — 213 linhas
- `ECOSSISTEMA/sistemas/Promo_Champions_V2.1.md` — 572 linhas
- `ECOSSISTEMA/sistemas/Singu_V2.md` — 616 linhas
- `ECOSSISTEMA/sistemas/Promo_Gifts_V4.md` — 825 linhas
- `ECOSSISTEMA/sistemas/Sales_Machine_V1.md` — 190 linhas
- `ECOSSISTEMA/sistemas/Promo_Lux_V2.md` — 305 linhas

Total: 11 arquivos, 3.590 linhas (5 dossiês = 2.508 linhas).

Não lido, e por quê:
- Dossiês de Promo Design, Finance, Supply, Fast, Estoki, Loggi, Lalamove, Zapp, Fator X, DP: fora da lista desta tarefa. Por isso "revisões de layout" (Design), "frete interno" (Loggi/Lalamove) e "margem fechada" (Finance) ficam só com o que estes cinco dossiês dizem deles.
- Código-fonte dos repositórios, banco e servidor de arquivos: fora do escopo (somente os dossiês). Tudo o que os dossiês marcam NÃO VERIFICADO continua assim.
- As decisões DD-08 e R13 citadas no MELHORIAS-E-DECISOES não aparecem nestes cinco dossiês.


---

<!-- bloco G2-financeiro-estoque -->

## Bloco — G2 — Financeiro, Compras, Estoque, Tributário e Brindes Sicoob (fichas para o Promo 360)

Leitura somente leitura em 23/12/2026. Fontes: dossiês de 06/12/2026 em `Promo_Ecossistema/ECOSSISTEMA/sistemas/`.
Evidência no formato `arquivo:linha`. "Material diz" = está escrito no dossiê. "Inferência" = conclusão minha.
Painéis citados: `03-rentabilidade.md`, `04-financeiro.md`, `05-compras.md`, `06-estoque.md` e `MELHORIAS-E-DECISOES.md` (abreviado `MELHORIAS`).

**Aviso geral (material diz):** nenhum dos cinco sistemas está em operação real. Finance V2 tem ~20 títulos de cada lado
(`Promo_Finance_V2.md:26`); Supply está sem cotação nem pedido desde 06/08/2026 (`Promo_Supply_V2.md:25`); Estoki tem
uso real "NÃO VERIFICADO" e seed misturado (`Estoki_V2.md:40`); Sicoob tem 0 orçamentos (`Brindes_Sicoob_V2.md:23`);
Tributus não existe como sistema (`Tributus.md:4-6`).

**Sobre as três telas pedidas na tarefa** — o material só lista a rota; **não descreve o que calculam nem como**:
- Finance `/bi`: só o nome da rota (`Promo_Finance_V2.md:80`). Fórmulas: não encontrado.
- Supply `/dashboard-executivo`: "painel executivo" (`Promo_Supply_V2.md:92`). Fórmulas: não encontrado. O material avisa que "vários painéis mostram números fixos (fachadas)" (`Promo_Supply_V2.md:129`, `:409`), sem dizer quais.
- Estoki `/dashboard-gerencial`: "Painel multi-armazém (RPC `get_multi_warehouse_dashboard`)" (`Estoki_V2.md:179`). Fórmulas: não encontrado.

---

### Promo Finance V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Financeiro e Controladoria: crédito na 1ª venda, boleto, NF, cobrança, contas a pagar/receber, conciliação, fluxo de caixa, DRE, centro de custo; único que paga fornecedor (D1) e recebe a comissão apurada pelo Champions (D10) (`Promo_Finance_V2.md:18`, `:44-49`) |
| Telas de dashboard/BI/indicadores | `/`, `/dashboard`, `/dashboard-empresa`, `/bi`, `/relatorios` (`:80`); `/fluxo-caixa`, `/tesouraria`, `/metas` (`:88`, `:100-101`); `/dashboard-receber`, `/centro-custos`, `/demonstrativos` (DRE+Balanço+Fluxo) (`:107`); `/alertas`, `/benchmarking`, `/inteligencia` (`:112-114`); `/tributario/dashboard`, `/tributario/fechamento-mensal` (`:120-126`); `/admin/insights-ia` (`:131`). **Número não real apontado:** emissão de NF-e é simulador com `Math.random` (`:156`); `gerar-dre-tributaria`, heatmap e benchmark são "stub determinístico" (`:168`, `:172`, `:238`, `:250`). O que `/bi` calcula: não encontrado |
| Tabelas, visões e eventos com indicador útil | `analises_credito` (~120; `status`, `limite_aprovado`, `parcelas_max`) (`:147`, `:282`, `:306`); `clientes.limite_credito` (`:147`); `contas_receber` (`status`, `etapa_cobranca`) (`:316-317`); `contas_pagar` (`:318`); `boletos` (`:319`); `fila_cobrancas`, `execucoes_regua_cobranca`, `acordos_parcelamento`, `negativacoes`, `protestos` (0 linhas) (`:283`); `solicitacoes_aprovacao`, `configuracoes_aprovacao` (`:284`); `notas_fiscais` (5), `nfe_recebidas` (~30), `darfs`, `retencoes_fonte`, `fechamentos_tributarios`, `per_dcomp` (`:286`); `contas_bancarias` (8), `extrato_bancario` (~20), `conciliacoes`, `transacoes_bancarias` (`:287`); `plano_contas`, `lancamentos_contabeis` (~50), `partidas_contabeis`, `centros_custo` (8) (`:288`); `vendedores` (5) (`:290`); `alertas_tributarios` (`Tributus.md:52`). Eventos: `credito.solicitado` / `credito.decidido` [REAL] (`:390-391`) |
| Painéis do Promo 360 que alimenta | **4 Financeiro:** todas as 7 famílias (caixa, a receber, crédito, a pagar, resultado, impostos, controle). **3 Rentabilidade:** impostos da venda, margem fechada, comissão a pagar. **1 Visão geral:** caixa disponível e margem do mês. **5 Compras:** custo comprado sobre faturamento, compras fora do fluxo. **13 Sistemas:** saúde e crons (`/admin/system-health`, `calcular-slo-metrics-diario`, `:129-130`, `:274`). Só o crédito tem dado hoje |
| Estado de construção e de uso | "~80% pronto" declarado; uso real **baixo**: 1 empresa, ~10 clientes, ~20 a pagar, ~20 a receber, 6 boletos, 5 NFs (`:25-26`). Crédito [REAL]; receber, pagar, conciliação, DRE, centro de custo, fluxo [PARCIAL] (`:153-170`); comissão [PLANEJADO], sem tabela (`:165`); Asaas e Bling com 0 linhas (`:154`, `:156`). Drift: 188 de 272 tabelas divergentes, 39 escritas em coluna inexistente (`:292-294`) |
| Como o painel poderia ler hoje | Edge `mcp-query` (gateway MCP) (`:217`); `/admin/api` + `api-keys-manage` (`:134`, `:266`); resumos prontos `gerar-resumo-financeiro-diario` e `gerar-resumo-executivo-semanal` (`:231-232`); `n8n-dispatch` (`:214`). Barramento de eventos: caixa de entrada trata 5 tipos, mas despachante nunca publicado e `evento_destinos` com **0 rotas** (`:164`). Inferência: nenhum caminho de leitura feito para o painel; teria de ser criado |
| Dado sensível / restrição de saída | Extratos bancários, certificado digital A1 (`empresas_certificados`), consulta Escavador/Serasa, parecer de crédito, salário/vales (212 vales e 44 empréstimos no painel antigo, `:31-32`). Há credenciais na pasta do servidor `05 - Credenciais` e arquivo sandbox do Asaas — não abertos (`:528-530`). Problema: admin de uma empresa é admin de todas (`:382`) |
| O que teria de ser construído nele | Conta a receber nascendo de `pedido.formalizado` (FI-21) · boleto real (Asaas produção FI-24/26 ou banco) · NF real e evento `nf.autorizada` (FI-35/37) · `pagamento.solicitado`/`pagamento.efetuado` com o Supply (FI-10..14) · tabela e evento de comissão (`comissao.apurada`, D10) · migração do Painel da VPS (FI-43..53) · três empresas (FI-49) · saldo bancário diário conciliado · endpoint/visão de leitura de indicadores para o Promo 360 |

- **Fórmulas e definições que ele já calcula**
  - Alçada de pagamento: conta a pagar acima de **R$ 5.000** exige aprovação por quórum; quem criou não aprova (`:162`, `:360-362`). Planejado: faixa de **R$ 3.000** para fornecedor (FI-07) (`:163`).
  - Alertas de crédito: `cnpj_ausente` e `situacao_cadastral` (críticos); `empresa_recente` (**< 12 meses**), `mei`, `capital_menor_que_pedido` (atenção) (`:148`). Parcelas até **60** (`:147`).
  - Planejado, com número: SLA de crédito **2 h úteis** e sinal de **50%** para cliente novo (RN-07) (`:150`); validade do limite **90 dias** (FI-56) (`:151`); conta a receber com prazo **21/28 dias da entrega** (FI-21) (`:153`); boleto **14 dias à vista, até 3x só acima de R$ 5 mil** (RN-10) (`:462`); inadimplência **N = 15 dias** (RN-09) (`:160`, `:464`); janela de cancelamento de NF **24 h** (FI-38) (`:465-466`).
  - Régua de cobrança: etapas `preventiva`, `lembrete`, `cobranca`, `negociacao`, `juridico` (`:317`); cron diário 12h UTC (`:159`).
  - DRE: por competência, de `partidas_contabeis` + contas a pagar/receber (`:168`).
  - Conformidade fiscal: 8 checagens e nota 0–100 (`:255`). Inferência: é nota composta; a regra do Promo 360 é não usar percentual composto (`MELHORIAS:84`).
- **Responde pergunta em aberto**
  - **Q36 (previsões):** o Finance já tem `analise-preditiva`, `executar-analise-preditiva`, `analise-fluxo-ia`, `prever-carga-tributaria` (determinística) e `projecao-reforma` (`:226-228`, `:246-247`). Uso real: não verificado. Ver contradição com "previsão pelo Fator X".
  - **Seção 6 "estágio de cada sistema":** respondido para o Finance (`:25-26`) — construído, quase sem uso.
  - **Seção 4 "Impostos" e "Pagamento dividido":** o módulo tributário tem telas `/tributario/obrigacoes`, `/darf`, `/icms-st`, `/split-payment`, `/projecao-reforma` (`:118`, `:120-126`) e status de guia `gerado/pago/vencido/cancelado` em `darfs` (`:345`). **Regime da empresa, datas de vencimento e alíquotas: não encontrado.** Só há uma pasta "Lucro Real" no arquivo histórico do servidor (`:540`) — não prova o regime.
  - **Q47 (piso de margem), Q48 (rateio do frete), Q50:** não encontrado.
- **Dono de indicador duvidoso**
  - Imposto pago e a pagar: Finance (módulo Tributário) (`Tributus.md:4-6`, `:19-21`).
  - Comissão: Champions apura, Finance paga (D10) (`:49`, `:165`).
  - Frete: **não é do Finance** — Loggi/Lalamove; `docs/ADR-001` tira Lalamove do escopo (`:51-52`). Existe uma planilha histórica "Controle de Fretes" no servidor (`:541-542`), não aberta.
  - Custo de IA por sistema, chamados de TI, ponto: não encontrado.
- **Gaps**
  - **O financeiro real não está no Finance V2.** Quem fatura e controla parcelas hoje é o Painel Financeiro da VPS: ~5.256 parcelas, ~3.281 vendas, ~1.278 NFs, ~2.960 pagamentos diários (`:28-34`, `:472-473`). Painel 4 ficaria quase todo "sem dado".
  - Comissão: não há tabela (`:165`) → "comissões a pagar" (`04-financeiro.md:45`) e degrau de comissão da cascata (`03-rentabilidade.md:33`) sem dado.
  - Margem, custo por pedido, erosão: não há nada de margem no dossiê. Faturamento e pedido não chegam ao Finance (`:55`).
  - Compras comprometidas sem título (`04-financeiro.md:44`): Supply não envia nada (`:56`).
  - Caixa disponível: `extrato_bancario` ~20 linhas, Open Finance em sandbox (`:166-167`); sem integração bancária (`:155`).
  - Fila e tempo de análise de crédito: há `analises_credito.status`, mas o SLA de 2 h não está no código (`:150`).
  - Orçado × realizado por centro de custo: há `/orcamentos` e `/centro-custos` (`:107`, `:114`); se há valor orçado cadastrado: não encontrado.
  - Vendas liberadas por exceção de crédito (`04-financeiro.md:36`): quem trava e libera o pedido é o Champions (`:152`).
- **Contradições**
  - **Q6 ("o banco antigo da VPS não é lido", `MELHORIAS:22`, 23/12) × realidade (06/12):** o dado financeiro verdadeiro está na VPS e o V2 "ainda não substituiu" (`:33-34`). A decisão do Promo 360 é a mais recente; consequência: painel Financeiro vazio até a migração FI-43..53.
  - **Previsões "pelo Fator X" (`04-financeiro.md:15`, `:66`) × Finance com previsão própria** (`:227-228`, `:247`). Sem data de decisão no dossiê; a regra de dono único (IA = Fator X) é do manual.
  - **Alerta de crédito parado 4 h úteis (`04-financeiro.md:109`) × SLA do manual 2 h úteis (RN-07, `:150`).** RN-07 é anterior; o limite do painel é proposta ajustável.
  - **Inadimplência "vencido há mais de 30 dias" (`04-financeiro.md:24`) × RN-09 N = 15 dias (`:160`).** Definições diferentes para o mesmo nome.
- **Insights e melhorias**
  - Recorte por **empresa/CNPJ emissor**: são 3 empresas (Brasil Marcas, João Rosa, Joaquim Rosa) com Sicoob, Inter e Asaas; Transfeera só numa (`:410-412`; FI-49 `:467`). O painel 4 não prevê esse recorte (`04-financeiro.md:153-162`).
  - **Vales e empréstimos a colaboradores** existem no painel antigo (`:31-32`) e não aparecem em nenhum painel do Promo 360.
  - Resumo financeiro diário, resumo executivo semanal, relatório diário de anomalias e ações recomendadas já existem como função (`:229-233`). Se o diretor os recebe hoje: não verificado. Sobrepõem o resumo das 8h do Promo 360.
  - Indicador novo de controle: **títulos pagos sem aprovação / aprovações pendentes e idade** (fila `/aprovacoes`, `:95`).
  - Alerta de confiança: selo "NF simulada" enquanto a emissão for simulador (`:480-481`).
  - Pipeline do dono para Contas a Receber em 11 passos (`:446-452`) dá as etapas para medir "entrega → nota → boleto → enviado → recebimento confirmado".
- **Sobreposição**
  - Compras: `pedidos_compra` no Finance × `pedidos` no Supply (`:474-476`).
  - Alçada: R$ 5.000 no Finance × `approval_rules` (0 regras) e teto D37 R$ 5.000 no Supply (`:477-479`).
  - Centro de custo e orçamento: Finance (`:107`) × Supply (`Promo_Supply_V2.md:87-88`) × Sicoob (`Brindes_Sicoob_V2.md:81`).
  - Pagamento/parcelas em quatro lugares: Finance, Supply (`pagamentos`), Estoki (`pagamentos`), Sicoob (`sicoob_order_payments`).

---

### Tributus (Motor Tributário)

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Planejamento e apuração tributária **da empresa** (não do pedido); Financeiro/Fiscal, dono e contador (`Tributus.md:16`, `:19-21`) |
| Telas de dashboard/BI/indicadores | Não é sistema separado: vive no Finance em `/tributario/*` (`Tributus.md:4-6`, `:35-43`): `/tributario/dashboard`, `/darf`, `/obrigacoes`, `/icms-st`, `/pis-cofins`, `/irpj-csll`, `/fechamento-mensal`, `/projecao-reforma`, `/split-payment`. Cálculo duplicado no navegador e na edge, sem fonte única; as edges de simulação **não são chamadas** pela tela (`:56-59`) |
| Tabelas, visões e eventos com indicador útil | `alertas_tributarios` (`:52`); no Finance: `darfs`, `retencoes_fonte`, `fechamentos_tributarios`, `per_dcomp` (`Promo_Finance_V2.md:286`, `:345-348`) |
| Painéis do Promo 360 que alimenta | 4 Financeiro, família 6 (impostos pagos, a pagar apurado, calendário, previsão) |
| Estado de construção e de uso | Rotas "[REAL no código; uso em produção NÃO VERIFICADO]" (`:35`); repositório próprio não existe (`:12`) |
| Como o painel poderia ler hoje | Nada próprio; só pelo Finance |
| Dado sensível / restrição de saída | Certificados digitais (`/tributario/certificados-digitais`, `:39`); PF vinculada do sócio (`:38`) |
| O que teria de ser construído nele | Fonte única do cálculo · registro de guia paga com data e valor · calendário de obrigações cadastrado · visão de leitura para o painel |

- **Responde pergunta em aberto:** quem é dono de imposto pago/a pagar/previsão → o módulo Tributário do Finance (`:4-6`, `:19-21`). Não calcula imposto item a item do orçamento (`:22-23`) → o degrau "impostos sobre a venda" por pedido (`03-rentabilidade.md:29`) **não tem dono claro**: "isso é Financeiro/Bling e, no orçamento, Gifts" (`:22-23`).
- **Gaps:** previsão de impostos — `prever-carga-tributaria` existe (`:48`), uso não verificado; regime atual da empresa: não encontrado.
- **Contradições:** integração `enviar-bitrix24-tributario` contra a meta de aposentar o Bitrix (`:60`).

---

### Promo Supply V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Compras: recebe a necessidade, cota, gera ordem de compra, acompanha a produção no fornecedor, homologa, pede pagamento ao Finance. Não paga (D1), não cota frete (D2), não confere recebimento (`Promo_Supply_V2.md:18`, `:36-43`) |
| Telas de dashboard/BI/indicadores | `/compras` (painel), `/dashboard-executivo`, `/supplier-performance` (SLA do fornecedor), `/buyer-performance` (comprador), `/relatorios`, `/relatorios/negociacoes`, `/acompanhamento`, `/orcamentos` (por centro de custo), `/historico-compras` (`:64`, `:71`, `:78-79`, `:87`, `:89`, `:91-92`). **Número inventado apontado:** "várias mostram números fixos (fachadas)" (`:129`, `:409`); item `fake-dash-sla` corrigido no PR #298 (`:114`). Quais telas ainda têm fachada: não encontrado |
| Tabelas, visões e eventos com indicador útil | `solicitacoes` (~300; `status`, `triagem_motivo`) (`:192`, `:209`, `:219`); `cotacoes` (~60) (`:193`, `:222`); `pedidos` (~30; `data_previsao`, `data_entrega`, `data_necessidade`, `status`) (`:114`, `:194`, `:225`); `pedido_itens.status_producao` (`:245-246`); `pagamentos` (3) (`:195`); `devolucoes` (3), `creditos_fornecedor` (0) (`:196`); `supplier_qualification_scores` (~10) (`:197`); `xbz_pedidos` (~220) (`:198`); `approval_workflows`, `approval_steps`, `approval_rules` (0) (`:192`); RPC `get_compras_sla_metrics`; função `calculate_cotacao_scores` (`:106`, `:114`) |
| Painéis do Promo 360 que alimenta | **5 Compras:** tempo pedido→compra, fila aguardando compra, aguardando aprovação, resposta de cotação, entrega no prazo, concentração, cotação comparada. **3 Rentabilidade:** custo do produto, variação de custo, compra de urgência. **4 Financeiro:** compras comprometidas sem título. **6 Estoque:** chegadas previstas. **7 Gravação:** produção e 1ª peça na gravadora externa |
| Estado de construção e de uso | Tudo [PARCIAL]. **284 solicitações do Champions presas em triagem, sem valor, data nem solicitante** (`:102`); última cotação e último pedido em **06/08/2026** (`:25`); XBZ parado desde 04/12 (`:122`); `approval_rules` = 0 (`:104`). "O departamento continua operando por WhatsApp/planilha/Bitrix" (`:400-401`) |
| Como o painel poderia ler hoje | RPC `get_compras_sla_metrics` (`:114`); `weekly-report` / `weekly-summary-report` (`:174`); `alert-dispatcher` a cada 1 min (`:172`). Saída para o ecossistema: **nada** — outbox vazia, sem produtor nem destino (`:171`, `:322-324`) |
| Dado sensível / restrição de saída | Preço de custo e condições de fornecedor; credencial XBZ cifrada no banco (`:312`). Repositório **público** e CORS `*` (`:19`, `:294`, `:408`). Há arquivos "Chave de API" da Asia Import no servidor — não abertos (`:446-447`) |
| O que teria de ser construído nele | Valor e data na solicitação que vem do Champions · chave por item do pedido (SU-01) · `compra.criada` (SU-40) e status de volta ao Champions (SU-05) · `pagamento.solicitado` ao Finance (SU-27) · recebimento vindo do Estoki (SU-30) · preço cotado no orçamento × preço pago por item · marca de compra urgente (SU-32) · regras de alçada · faixas de prazo (SU-19) · leitura para o painel |

- **Fórmulas e definições que ele já calcula**
  - `get_compras_sla_metrics`: **atraso médio** e **% no prazo** (`:114`). Fórmula exata: não encontrado.
  - Faixa de prazo `SLAStatus`: `no_prazo`, `atencao`, `critico`, `atrasado`, `entregue` (+ `sem_prazo`) (`:111`, `:249`). O alerta usa a **data de necessidade do pedido** (`:111`). Limites de cada faixa: não encontrado.
  - Auto-aprovação: sem regra e sem centro de custo aprova até **R$ 1.000** (`:104`). Homologação provisória com teto **R$ 5.000** (D37), não implementada (`:121`).
  - Planejado, com número: cotação em **8 h úteis** (RN-16) (`:107`); tiragem **+2%** de perda na gravadora (RN-13) (`:110`, `:392-393`); sinal de até **50%** (RN-21) (`:117`); fabricado: 50% na encomenda e 50% antes da coleta (`:343`).
  - Estados para medir tempo por etapa: solicitação (`:209-216`), pedido (`:225-234`), produção no fornecedor `pendente → primeira_peca → em_producao → personalizando → concluido` (`:245-246`).
- **Responde pergunta em aberto**
  - **Q45 (frete externo × interno):** a própria operação usa esses termos — "aguardando transporte interno/externo", "material finalizado aguardando coleta externa/interna, monitorar motorista de aplicativo" e pipelines "Logística Externa/Interna" (`:375-377`, `:448-449`). O material **não define** os termos. Inferência: é compatível com a definição proposta no painel (`03-rentabilidade.md:9`); o motorista de aplicativo aparece no lado "externo".
  - **Q46 (dono do frete interno):** o Supply não é (D2, `:41`). Coleta vai para Loggi/Lalamove (SU-29, `:120`). Saídas do veículo próprio: não encontrado.
  - **Q36:** `ai-demand-prediction` com fallback por regra (`:160`).
  - **Seção 6 "estágio":** respondido (`:25`, `:400-401`).
  - **Q47, Q48:** não encontrado. As tolerâncias do painel Compras (±3%, ±R$ 0,50, ±R$ 50; `05-compras.md:23`) **não aparecem** neste dossiê; só "three-way match" sem número (`:117`).
- **Dono de indicador duvidoso**
  - Causa do erro de gravação: há o processo "Problemas com produto gravado (retrabalho)" no material do servidor (`:360`), sem campo no sistema. Dono: não definido aqui.
  - Tempo padrão por técnica: só "prazos de personalização 2025/26" da SPOT, que é prazo do fornecedor (`:452`).
  - 1ª peça/peça piloto: Supply acompanha (`primeira_peca`), mas ficha técnica, prova e rito da OS são [PLANEJADO] (`:112`).
- **Gaps**
  - **Tempo do pedido fechado até a compra emitida** (número principal do painel 5, `05-compras.md:14`): as 284 entradas chegaram sem valor e sem data (`:102`). Não dá para medir.
  - **Economia realizada** (`05-compras.md:8`): não há registro do preço considerado no orçamento dentro do Supply. Não encontrado.
  - **Entrega "completa"**: só existe status `parcial` (`:225`); a conferência é do Estoki, sem ligação (`:119`).
  - **Compras de urgência**: prioridade Programado/Urgente/Diário é [PLANEJADO] (`:115`).
  - **Quem pediu e quem aprovou**: alçada vazia; qualquer membro edita o processo de aprovação (`:292-293`).
  - **Tempo de resposta de cotação**: e-mail de follow-up não sai, falta chave do Resend (`:106`).
  - **Compras fora do fluxo**: hoje quase tudo é fora (WhatsApp/planilha) (`:351-359`, `:400-401`).
  - Etapas reais (1ª peça do cliente, OS enviada/confirmada, liberação para coleta, % de perda) "não existem como estado" (`:379-380`).
- **Contradições**
  - Painel 5 mede "no prazo" **contra a data prometida pelo fornecedor** (`05-compras.md:54`); o Supply alerta pela **data de necessidade** (`:111`). Os dois campos existem (`data_previsao` e `data_necessidade`, `:114`). Aprovação do painel em 23/12 é a mais recente.
  - Pagamento é inferido do status do pedido (PAGO → `enviado`), não vem do Finance (`:241-243`), contra D1.
- **Insights e melhorias**
  - **Fila de triagem de compras** como número próprio (284 presas) — hoje é o maior gargalo e nenhum painel prevê "pedido recebido sem dado mínimo".
  - **Produção no fornecedor por estágio** e "aguardando 1ª peça" (`:245-246`, `:373-375`) — serve a Compras e a Gravação externa.
  - **Crédito de fornecedor a usar** (XBZ: ticket e crédito para compra futura, `:359`; `creditos_fornecedor`) — dinheiro a recuperar, não previsto.
  - **Comprovante de pagamento enviado ao fornecedor** e "fornecedor confirmou" são etapas do pipeline real (`:365-366`).
  - **Banco de motivos de pendência** do coordenador (`:368`) — base para "causa do atraso da compra".
  - Lista de gravadoras externas por nome (Artstilo, Polo, Makestamp, JP, LK e secundárias) (`:357-359`) — recorte do painel Gravação.
  - Relatórios semanais de compras já existem como função (`:174`). Se chegam ao diretor: não verificado.
  - Saúde da integração XBZ (parada com 21 falhas, `:122`) deve aparecer no painel Sistemas.
- **Sobreposição**
  - Desempenho de fornecedor: `/supplier-performance` e `supplier_qualification_scores` no Supply × `fornecedor_scores` no Estoki (`Estoki_V2.md:146`).
  - Recebimento e estoque: `/recebimento`, `/estoque` no Supply × Estoki (`:398`).
  - Previsão de demanda: Supply `ai-demand-prediction` × Estoki `previsao-demanda`.
  - Fornecedor duplicado com o SINGU; produto com o Gifts, vínculo 0% (`:399`).

---

### Estoki V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Estoque e Triagem: recebimento físico, conferência, triagem com foto, endereçamento, guarda, inventário, trocas/devoluções ao fornecedor, preparação da saída (`Estoki_V2.md:22`, `:46-57`) |
| Telas de dashboard/BI/indicadores | `/` painel do dia; `/dashboard`; `/monitor` ao vivo (`:95-97`); `/kpis-operacionais` (edge `calculate-kpis`); `/produtividade` por operador; `/alertas`; `/rastreabilidade`; `/divergencias`; `/fornecedores` (score); `/trocas-dashboard` (`:141-148`); `/dashboard-gerencial` (RPC `get_multi_warehouse_dashboard`), `/dashboard-realtime` (`:179-180`); `/ocupacao` (`:119`); `/curva-abc` (`:127`); `/triador`, `/gamificacao` (`:109`, `:189`); `/kanban` (`:134`). **Número não real apontado:** `/hub` é mock com unidades fixas "São Paulo/Curitiba/Rio" (`:98`); `/kanban` com 4 colunas sempre vazias (`:663`); cards "Em gravação" e "Em manuseio" sempre em 0 (`:218`); `metricas_operacionais` "sem escritor válido" (`:619`, `:857`); volumes estimados como qtd/100 (`:208`); cotação de frete com multiplicadores fixos (`:811`) |
| Tabelas, visões e eventos com indicador útil | `lotes` (37; `status`, `quantidade_pedida/inicial/atual`, `previsao_chegada`, `data_recebimento`, `data_conferencia`, `conferido_por`) (`:596`); `eventos_triagem` (11; `data_inicio/fim`, `resultado`) (`:597`); `recuperacao_materiais` (`:599`); `posicoes_estoque` (164; `status`) e `estoque_posicao` (6) (`:600`, `:602`); `inventario_ciclos` (12) / `inventario_contagens` (40; sistema × contada × recontada) (`:610`); `ajustes_estoque` (4; `motivo`, `aprovado_por`) (`:611`); `ocorrencias_perda` (18), `custodia_transferencias` (30), `checkpoints_zona` (24) (`:612`); `trocas_devolucoes` (30; `motivo_td`) (`:613`); `rastreamento_historico` (500) (`:614`); `fornecedor_scores` (5) (`:616`); `romaneios` (25; `motorista`, `placa_veiculo`, `tipo_veiculo`, `rota`) (`:608`); `tarefas` (66) (`:605`); `alertas_historico`. Eventos entre sistemas: nenhum |
| Painéis do Promo 360 que alimenta | **6 Estoque:** recebimento, reprovação, divergência, ocupação, acuracidade, ajustes, perdas. **5 Compras:** reprovação na triagem e chegada real por fornecedor. **3 Rentabilidade:** retrabalho e perdas. **8 Logística:** romaneio e entrega. **10 Pessoas:** produtividade do triador/conferente. **13 Sistemas:** crons e saúde |
| Estado de construção e de uso | Por módulo: recebimento 43%, triagem 39%, estoque 65%, picking 45%, ondas 29%, expedição 44%, trocas 71%, inventário 47%, transportadoras 26%, integrações 14% (`:27-38`). Seed e dado real nunca separados; uso real NÃO VERIFICADO (`:40`). "Hoje é uma ilha, ligada só ao catálogo mestre" (`:847`). 100 edges publicadas, 147 sem deploy (`:21`) |
| Como o painel poderia ler hoje | Edges `calculate-kpis` e `dashboard-stats` (`:355-356`); RPC `get_multi_warehouse_dashboard` (`:179`); edge `reports` (`:494`); `/admin/api` (`:156`). Cron `dashboard-mv-refresh` roda **1 vez por dia, 07:20** (`:581`) — inferência: não atende "até 1 minuto" (Q3). `metrics` (Prometheus) não publicada (`:551`) |
| Dado sensível / restrição de saída | Fotos e assinatura de conferência (bucket `triagem-fotos`, `:212`); produtividade e XP por pessoa. Há segredo no histórico git do `Estoki_V2` (SEC-01) e o repositório é público (`:784`) |
| O que teria de ser construído nele | Chave do pedido do Champions e da compra do Supply no lote (ES-02, ES-05) · evento `triagem.ok` (ES-08) · status do lote depois de conferido (armazenado, em gravação, pronto, expedido) · saída/retorno de gravação e manuseio (enum v2) · quarentena com data · motivo da reprovação na triagem · avaria por volume gravada · amostras comerciais · insumos/embalagem · rastreabilidade por volume (plano 21) · custo do material (vem do Supply) · inventário cíclico gerando contagens · comprovante de entrega · separar seed de dado real · leitura para o painel |

- **Fórmulas e definições que ele já calcula**
  - Curva ABC: A até **80%** do valor acumulado, B até **95%**, C o resto (`:127`, `:287`).
  - Amostragem da triagem: ISO 2859-1 simplificada, **AQL nível II, 2,5**; bloqueia aprovar acima do número de rejeite (`:220`).
  - Estoque de segurança = giro mensal × fator (`:345`); alerta de estoque no ponto de pedido ou abaixo (`:308`).
  - Score de fornecedor recalculado a partir dos lotes (`:146`). Fórmula: não encontrado.
  - Tempos-alvo do desenho Bitrix V3 (01/12/2025): chegou **< 30 min**, conferência **< 1 h**, divergência **< 4 h**, triagem **2–4 h** (`:930-931`). Candidatos a "tempo normal da etapa" do painel 6.
  - Prioridade da triagem: 1º eventos, 2º prazo curto, 3º restante (`:833`); até **4 repescagens** (ES-06) (`:833`).
  - Layout: 3 porta-paletes × 10 seções × 4 andares = **120 posições** + **16 boxes de saída** (`:234`). Banco tem 164 e 384 (`:233`) — base de "ocupação" indefinida.
  - Motivos de troca/devolução: defeito, cor_errada, tamanho_errado, quantidade_errada, produto_errado, avaria_transporte, desistencia, outro (`:746`). Motivos de ajuste: perda, quebra, correcao, inventario, vencimento (`:708`).
  - Zonas de custódia: Recebimento, Triagem, PP1, PP2, PP3, Expedição, BOX (`:169`, `:238`).
- **Responde pergunta em aberto**
  - **Q23 (painel Estoque):** o material mostra o que existe e o que falta para cada família (ver Gaps). Confirma o ponto de partida "material de passagem": fluxo RECEB → TRIAG → PP → GRAV → PP → PRONTO → BOX → CLIENTE (`:933`).
  - **Q46 (frete interno):** o romaneio do Estoki guarda motorista, placa, tipo de veículo, rota, data de saída e de retorno (`:608`, `:736-737`), e o cliente Bitrix morto lia "motoristas" do SPA Lalamove 1690 (`:801`). Inferência: é o único registro de saída de veículo em todos os dossiês lidos; candidato a base do frete interno **de entrega**. Mas D5/ES-17 diz que frete é do Loggi Flow e o romaneio só deveria abrir a coleta (`:64`, `:875`). Quilometragem e custo: não existem.
  - **Q40/Q41 (produtividade e comparação):** existem `/produtividade` por operador, `/triador` com XP e `/gamificacao` com níveis e desafios (`:109`, `:142`, `:189`).
  - **Q36:** `previsao-demanda` por IA do Lovable (`:187`, `:296`).
  - **Seção 6 "campos que os indicadores exigem":** para o Estoque, a maioria **não** é registrada (Gaps). **"Estágio de cada sistema":** respondido (`:27-40`).
- **Dono de indicador duvidoso**
  - Manuseio: é do **Fast** (D32/ES-12) (`:63`, `:925`). O painel 6 cita "aguardando embalagem" como etapa do Estoki (`06-estoque.md:31`).
  - Frete e rastreio: Loggi Flow (D5/ES-17) (`:64`).
  - Divergência com fornecedor: negocia Compras; Estoki só registra (`:832`).
  - Causa do erro de gravação, tempo padrão por técnica: não encontrado (o Estoki não tem a O.S., `:229`, `:850`).
- **Gaps (painel 6, por família)**
  - **Amostras e mostruário (família 6 inteira e número 6 da entrada):** "não existe nada de amostra comercial no código" (`:269-271`, `:862`).
  - **Tempo parado por etapa / material por etapa:** depois de `conferido` o lote não muda mais de status (`:649`); saída e retorno de gravação não têm fluxo (`:249-253`).
  - **Quarentena:** o status existe, mas ninguém grava (`:645`).
  - **Tempo da chegada até liberado:** `em_conferencia` nunca é gravado (`:642`); triagem não grava `data_inicio` real (`:223`) e pode nascer sem lote (`:217`).
  - **Motivo da reprovação na triagem:** resultado só `aprovado`/`reprovado` (`:222`); avaria por volume não é gravada (`:209`).
  - **Defeito que passou pela triagem:** depende do Fast; nenhuma ligação (`:797`).
  - **Divergência pedido × nota × contagem:** pedido de compra é texto livre (`:202`); XML da NF gravado vazio (`:201`); sem aviso ao Supply (`:214`).
  - **Chegada no dia combinado:** `previsao_chegada` sem alimentação automática (`:203`).
  - **Acuracidade:** o ciclo não gera as contagens (`:263`).
  - **Valor imobilizado:** não há custo no Estoki; `estoque_posicao` com 6 linhas (`:602`).
  - **Sobra sem dono / idade do material sem pedido:** não há vínculo material↔pedido (reserva não existe, `:242-245`).
  - **Material de embalagem e insumos:** inexistente (`:840`, `:863`).
  - **Material sem endereço:** tarefas de armazenagem só nascem à mão (`:237`).
  - **Extravio:** há `ocorrencias_perda` (aberto → investigacao → encerrado), manual (`:714`); "tempo até achar" não existe.
  - **Conferência por operador:** só supervisor/admin confere no app (`:771`) — o nível "colaborador" do painel não vai refletir quem conferiu de fato.
- **Contradições**
  - **Gamificação, XP e ranking de produtividade (`:109`, `:189`) × Promo 360 "sem placar entre pessoas" (`06-estoque.md:122`) e sem percentual composto (`MELHORIAS:84`).** Promo 360 é mais recente (23/12).
  - **"Itens parados / item sem movimentação" e alertas de estoque mínimo/ponto de pedido/giro do WMS genérico (`:753`, `:345`) × painel 6 "giro e dias de estoque não servem aqui" (`06-estoque.md:134`).** Herança do "Elite WMS" (`:13`).
  - Painel 6 trata embalagem/manuseio como etapa do Estoki; o manual manda para o Fast (D32) (`:63`).
- **Insights e melhorias**
  - **Custódia entre zonas com assinatura e ocorrência de perda** (`:169`, `:713-714`) — indicador pronto de "onde o material sumiu", melhor que só "extravio interno".
  - **Setor de conserto**: `em_recuperacao → recuperado | sucata` (`:110`, `:674`) — "material em conserto" e "taxa de recuperação" não estão no painel 6.
  - **Trocas e devoluções XBZ** com 30 registros e painel próprio (`:147-148`, `:613`) — é o dado mais maduro (71%) e cobre "devolução ao fornecedor pendente".
  - **Pedido interno de insumos (REQ Materiais, SPA 1686)** não existe em nenhum sistema (`:840`, `:916`) — lacuna sem dono.
  - **Foto do material armazenado e foto da entrega na gravação** são exigência de todas as planilhas do dono (`:852`) — indicador "armazenado com foto".
  - **Cobertura antes do resultado** vale aqui: separar seed de dado real antes de mostrar qualquer número (`:866`).
  - Fila de triagem Programada/Urgente/Diária (ES-07) e prioridade por evento (`:833`) — recorte útil para "perto da data do cliente".
- **Sobreposição**
  - Score de fornecedor × Supply (acima). Recebimento × Supply.
  - Pedidos e clientes próprios × Champions/SINGU; pagamentos × Finance; cotação e rastreio × Loggi Flow (`:870-877`).
  - Previsão de demanda × Supply × Fator X.
  - Duas tabelas de endereço (`locations` 384 × `posicoes_estoque` 164) e três de inspeção (`eventos_triagem`, `inspecoes_qualidade`, `quality_inspections`) (`:228`, `:600-601`).

---

### Brindes Sicoob V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Portal de compras de brindes para as cooperativas Sicoob ("e-commerce B2B de um cliente só"). Departamento dono: **NÃO VERIFICADO**; pelo desenho, Comercial (`Brindes_Sicoob_V2.md:21`, `:31`) |
| Telas de dashboard/BI/indicadores | `/dashboard` (`:106`); `/orcamentos/dashboard`, `/orcamentos/kanban` (`:58`); `/vendedor/dashboard`, `/kpis/sicoob`, `/relatorios/sicoob` (`:250-253`); `/gestor`, `/dashboard-pa`, `/gestor/verbas`, `/gestor/alertas` (`:239-249`); `/sicoob/logistica`, `/sicoob/vendas` (`:260`, `:264`); `/ferramentas/bi`, `/inteligencia-comercial`, `/tendencias` (`:47`); `/admin/business` (`:120`); `/admin/consumo-ia` (`:152`). O que cada uma calcula: não encontrado. **Defeito apontado:** o PDF do orçamento mostra total diferente do gravado (ignora markup) (`:491`) |
| Tabelas, visões e eventos com indicador útil | `quotes` (status com 13 valores) (`:363`, `:375`); `discount_approval_requests`, `seller_discount_limits` (`:363`); `sicoob_orders` (valores separados de mercadoria, personalização, markup, desconto e frete) (`:364`); `sicoob_order_payments` (`pending/paid/overdue/cancelled/refunded`) (`:74`); `sicoob_order_artwork_versions` (`pending/approved/rejected/revision`) (`:73`); `sicoob_order_shipments` (`:76`); `pa_budgets`, `pa_budget_entries`, `cooperativa_budgets` (`:366`); `sicoob_approval_requests` (`:364`); `order_consolidations` (`:364`); `sicoob_order_history` (`:398`) |
| Painéis do Promo 360 que alimenta | Hoje nenhum. Quando operar: **2 Comercial** (orçamentos, conversão, ticket do cliente Sicoob), **3 Rentabilidade** (desconto e markup por pedido), **4 Financeiro** (parcelas vencidas), **8 Logística** (envio/recebimento por PA), **13 Sistemas** |
| Estado de construção e de uso | "Em construção, sem operação real": `quotes` 0, `orders` 0, `sicoob_orders` 14 de teste, ~10 usuários (`:23`). 1.000 subetapas do plano pendentes (`:493`) |
| Como o painel poderia ler hoje | `webhook-dispatcher` (eventos com HMAC, sem destino cadastrado) (`:358`, `:451`); `mcp-server` próprio (`:330`); `process-scheduled-reports` / `send-scheduled-reports` (`:332`). Não entrega pedido a nenhum sistema da Promo (`:38`, `:452`) |
| Dado sensível / restrição de saída | Assinatura eletrônica do cliente com nome, documento, IP (`:67`); verba e alçada internas das cooperativas; custos e margens, que o cliente não vê (`:67`). Repositório público (`:14`) |
| O que teria de ser construído nele | Ponte do pedido aprovado para o Champions (não existe nem no plano) (`:488`) · evento de orçamento enviado/aprovado/recusado · motivo de recusa do cliente · parar de registrar à mão pagamento, NF e envio (são de Finance e Logística) (`:482`) |

- **Fórmulas e definições que ele já calcula**
  - Verba do PA (mensal): saldo livre = planejado − reservado − comprometido − consumido (`:82`). Defeito: competência em UTC (pedido depois das 21h do último dia cai no mês seguinte) (`:82`).
  - SLA do pedido: **48 h corridas**, sem feriados; atualizado a cada **15 min** (`:78`).
  - Preço defasado: `stale` depois de **60 dias**, `aging` na metade (`:48`). Atestado de preço válido por **5 min** (`:59`).
  - Parcela em atraso marcada de hora em hora (`:74`).
  - Alçada de desconto do vendedor: existe, mas **desligada para 100% dos vendedores** e desconto em R$ fura a alçada (`:62`, `:491`).
  - Validade do orçamento vence às 21h do dia (gravada em 00:00 UTC) (`:382`).
- **Responde pergunta em aberto**
  - **Tarefa: "traz indicador para painel ou painel próprio?"** — Inferência minha: **não justifica painel próprio agora**. Não tem operação (`:23`) e o pedido não chega ao Champions (`:38`). O recorte certo é "grupo econômico (cooperativa central e singulares)", que o painel 3 já prevê (`03-rentabilidade.md:134`). Vale como **recorte de cliente** em Comercial e Rentabilidade, mais um item no painel Sistemas.
  - **Q47 (piso de margem):** não há piso de margem; o que existe é alçada de **desconto** por vendedor (`:62`). Inferência: é o mecanismo mais próximo já construído.
  - **Q48, Q45, Q46:** não encontrado. Frete é um campo de valor no pedido; transportadora é texto livre (`:76`).
  - **Seção 6 "estágio":** respondido (`:23`).
- **Dono de indicador duvidoso**
  - Revisões de layout/arte: o portal tem versões de arte com status `revision` e feedback (`:73`, `:401`) **só para pedidos Sicoob**, em conflito com o Promo Design (`:488`).
  - Motivo de perda do orçamento: o cliente recusa com assinatura (`:67`); campo de motivo: não encontrado.
  - Custo de IA: tem tela própria `/admin/consumo-ia` (`:152`); 17 funções de IA pelo gateway do Lovable, fora do Fator X (`:457`).
  - Data do evento do cliente: não encontrado (há só calendário de datas comemorativas, `:300`).
- **Gaps**
  - **Vendas ao Sicoob ficariam fora do Promo 360:** orçamento e pedido Sicoob não aparecem no Gifts nem no Champions (`:490`); "o vendedor teria de redigitar" (`:482`). Comercial, Rentabilidade e Financeiro contariam a menos ou em dobro.
  - Pagamento, NF e envio são registro manual sem integração (`:74-76`) — não servem de fonte.
- **Contradições**
  - Dono único de dado × portal que duplica orçamento (Gifts), pedido (Champions), arte (Design), pagamento/NF (Finance), envio (Logística) (`:488-490`).
  - WhatsApp previsto como canal sem passar pelo Zapp (`:447`, `:495`).
- **Insights e melhorias**
  - **Sazonalidade por verba mensal do cliente:** verba do PA consumida × planejada mostra quanto o cliente ainda pode comprar no mês — sinal de venda que nenhum painel comercial tem (`:82`).
  - **Funil com aprovação interna do cliente:** `waiting_approval` e `escalated_to_board` (`:391-392`) — "pedido parado na aprovação do cliente" como causa de atraso que não é da Promo.
  - **Consolidação de pedidos de vários PAs em um lote** (`:81`) — explica pedido grande com várias entregas (custo de servir, `03-rentabilidade.md:58`).
  - **Cascata já separada no pedido** (mercadoria, personalização, markup, desconto, frete) (`:364`) — mesmo desenho da cascata do painel 3.
  - Recompra a partir de pedido antigo (`:64`) — fonte do indicador "recompra do mesmo evento" (`MELHORIAS:106`).
- **Sobreposição**
  - Orçamento: mesmo motor copiado do Gifts, sem sincronia (`:490`). Duas máquinas de pedido no mesmo app (`orders` e `sicoob_orders`) (`:489`).
  - SLA de pedido 48 h corridas × réguas do painel Logística (data prometida, evento, transportadora).

---

## Síntese das perguntas em aberto (o que estes 5 dossiês respondem)

| Pergunta | Resposta no material | Evidência |
|---|---|---|
| Q23 Estoque | Parcial: fluxo físico e tempos-alvo existem; a maior parte dos indicadores não tem dado | `Estoki_V2.md:649`, `:269-271`, `:930-933` |
| Q24 Gravação | Só o lado do fornecedor externo (produção, 1ª peça); no Estoki, nada | `Promo_Supply_V2.md:245-246`; `Estoki_V2.md:249` |
| Q25 Logística | Romaneio sem comprovante de entrega (0 linhas); frete é do Loggi Flow | `Estoki_V2.md:257`, `:64` |
| Q27 Sentinela/Visão | Não encontrado | — |
| Q28 Sistemas | Estágio e saúde de cada um dos 5 descritos | `Promo_Finance_V2.md:26`; `Promo_Supply_V2.md:25`; `Estoki_V2.md:21`; `Brindes_Sicoob_V2.md:23` |
| Q36 Previsões | Três sistemas têm previsão própria, fora do Fator X | `Promo_Finance_V2.md:227-228`; `Promo_Supply_V2.md:160`; `Estoki_V2.md:187` |
| Q40/Q41/Q42 | Estoki e Supply já medem e comparam pessoas (produtividade, XP, desempenho do comprador) | `Estoki_V2.md:109`, `:142`; `Promo_Supply_V2.md:79` |
| Q45 Frete externo × interno | Termos usados na operação, sem definição escrita | `Promo_Supply_V2.md:375-377` |
| Q46 Dono do frete interno | Sem dono. Único registro de saída de veículo: romaneio do Estoki | `Estoki_V2.md:608`, `:736-737` |
| Q47 Piso de margem | Não encontrado. Só alçada de desconto (desligada) no Sicoob | `Brindes_Sicoob_V2.md:62` |
| Q48 Rateio do frete | Não encontrado | — |
| Q50 Administração | Não encontrado | — |
| Seção 4 Impostos / pagamento dividido | Dono = módulo Tributário do Finance; regime e datas: não encontrado | `Tributus.md:4-6`; `Promo_Finance_V2.md:118` |
| Seção 6 campos exigidos | Estoque: maioria não registrada. Finance: comissão e margem inexistentes | `Estoki_V2.md:847-866`; `Promo_Finance_V2.md:165` |

## Lido (deste bloco)

| Arquivo | Linhas | Como |
|---|---|---|
| `_tmp/claude/promo360-D/INSTRUCOES-LEITOR.md` | 53 | inteiro |
| `_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 46 | inteiro |
| `_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 249 | inteiro |
| `_docs/Promo_360/paineis/03-rentabilidade.md` | 213 | inteiro |
| `_docs/Promo_360/paineis/04-financeiro.md` | 225 | inteiro |
| `_docs/Promo_360/paineis/05-compras.md` | 61 | inteiro |
| `_docs/Promo_360/paineis/06-estoque.md` | 176 | inteiro |
| `sistemas/Promo_Finance_V2.md` | 550 | inteiro |
| `sistemas/Promo_Supply_V2.md` | 463 | inteiro |
| `sistemas/Estoki_V2.md` | 981 | inteiro (3 blocos: 1–330, 331–660, 661–981) |
| `sistemas/Tributus.md` | 70 | inteiro |
| `sistemas/Brindes_Sicoob_V2.md` | 513 | inteiro (2 blocos: 1–432, 432–513) |

Total: 12 arquivos, 3.600 linhas (5 dossiês = 2.577 linhas).

**Não lido, e por quê:** os repositórios dos sistemas, bancos, planos citados pelos dossiês (plano 02, 03, 08, 21;
`claude-planos-execucao-E08.md`; auditorias D1 e de 05/12) e o servidor de arquivos — fora da lista da tarefa. Por isso
as fórmulas de `/bi`, `/dashboard-executivo` e `/dashboard-gerencial` ficaram como "não encontrado": os dossiês só
trazem a rota. Os dossiês são de 06/12/2026; o estado pode ter mudado até 23/12.


---

<!-- bloco G3-gravacao-logistica -->

## Bloco — G3 — Gravação e Logística (Fast Gravações, Loggi Flow, Lalamove, Promo Design) × Promo 360

Leitura de 23/12/2026, somente leitura. Painéis de referência: 07-Gravação, 08-Logística, 03-Rentabilidade.
Os quatro dossiês são de 06/12/2026 (Fast com retrato de banco de 04/12, "desatualizado 63h" — `Fast_Gravacoes_V2.md:5`).
"O material diz" = está no dossiê, com linha. "Inferência" = conclusão minha, marcada.

**Aviso que vale para as quatro fichas:** nenhum dos quatro sistemas tem operação real completa.
- Fast: só a fila/Kanban tem uso (~650 ordens); embalagem, remessa, manutenção e arquivo com 0 linhas (`Fast_Gravacoes_V2.md:27`).
- Loggi: entregas, coletas, cotações e ocorrências com 0 linhas (`Loggi_Flow_V2.md:6-8`).
- Lalamove: 50 pedidos de teste, nenhum real (`Lalamove_V2.md:8-10`).
- Design: 20 O.S., rascunhos de mockup vazios em 24/11 (`Promo_Design_V2.md:282-284`).

---

### Fast Gravações V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Chão de fábrica da gravação interna (fila, Kanban, operador, embalagem, qualidade, manutenção). Departamentos: Gravação; Manuseio e Embalagem (`Fast_Gravacoes_V2.md:16-17`). Dono do manuseio por decisão D32 de 26/11/2026 (`Fast_Gravacoes_V2.md:41`). |
| Telas de dashboard/BI/indicadores | `/kpis`, `/efficiency`, `/oee` (disponibilidade × desempenho × qualidade), `/spc`, `/executive` (painel executivo), `/bi`, `/report-builder` — só coordenador e gerente (`Fast_Gravacoes_V2.md:104`). `/abc-costing` custeio por ordem (`:105`). `/operator-productivity`, `/operator-history` (`:109`). `/machines/compare` (`:110`). `/energy` (`:111`). `/gamification` ranking de operadores (`:92`). `/packaging/kiosk` com SLA (`:133`). `/ml-predictions` previsão de falha de máquina (`:107`). **O que `/executive` calcula e como: não encontrado** — o dossiê só lista a rota. O dossiê não aponta número inventado nessas telas; registra que a auditoria de agosto (52% "ok", corrigida para 43–47%) está desatualizada (`:26`, `:427`). Atenção: limites de carga por técnica são lidos ora como minutos, ora como % (`:221`). |
| Tabelas, visões e eventos com indicador útil | `jobs` (campos em `:197-209`), `job_status_history`, `job_status_audit`, `production_losses`, `kpi_alerts` (~7,1 mil), `efficiency_alert_history`, `spc_*` (`:181-183`); `machines`, `machine_downtime` (sem uso), `operator_goals`, `operator_rankings` (`:182`); `packaging_tasks`, `packaging_defects`, `packaging_sla_overrides` (`:185`); `shipments` (`:186`); `maintenance_*`, `tpm_*` (`:188`); `abc_job_costs` (`:191`); `technical_sheets` (`:190`); `techniques` com `setup_time` (`:221`); `daily_summaries`, `shift_occurrences` (`:189`). Eventos recebidos hoje: só `os.closed` e `os.completed` do Design (`:330`, `:415`). |
| Painéis do Promo 360 que alimenta | **7 Gravação:** fila por técnica (status `queue`/`ready`), tempo gravando (início e fim reais), peças gravadas e perdidas, retrabalho (`parent_job_id`, `rework_reason`), ordens atrasadas (`delayed` + `delay_reason`), produção por operador. **3 Rentabilidade:** retrabalho e perdas em peças (não em reais), custo por ordem se o ABC tiver dado. **8 Logística:** "gravação e embalagem prontas" (`packaging_tasks.ready_to_ship`) — hoje sem dado. **10 Pessoas:** produção por operador. **13 Sistemas:** `/status`, `health-check` (`:95`, `:157`). |
| Estado de construção e de uso | "~80% pronto" declarado; 43–47% auditado em agosto (`:25-26`). Uso real só na fila: ~650 ordens, ~10 contas (`:27-28`). Embalagem 0, remessa 0, manutenção 0, arquivo 0 (`:27`). Banco é 93% log de erro (`:195`, `:390`). Plano FA-01 a FA-33: todas as 37 linhas "não iniciado" (`:394`). Qual ferramenta a fábrica usa hoje para a fila (Fast, Apps Script, Painel Compras ou papel): **NÃO VERIFICADO** (`:434`, `:538`). |
| Como o painel poderia ler hoje | API externa `erp-api`, por chave: lista ordens, máquinas, operadores, **resumo do dia**, lotes e **KPIs** (`:331`). É o único caminho pronto. Chaves geridas só pelo gerente (`:192`, `:318`). Eventos de saída: nenhum. |
| Dado sensível / restrição de saída | Nome de operador e fotos de produção (bucket `production-photos`, `:282`). Rastreio público `/track` já esconde o nome do cliente (`:76`). `excel-export` existe e está órfã (`:155`) — não ligar (regra "nada sai do sistema"). Faltam chaves em produção de e-mail, IA e Bitrix (`:347`); nenhum valor de segredo no dossiê. |
| O que teria de ser construído nele | Ver lista "Tarefas" abaixo da ficha. |

**Fórmulas e definições que ele já calcula**
- Estados da ordem: Na Fila → Agendado → No Jeito → Em Produção → Pausado/Atrasado/Retrabalho → Finalizado/Cancelado (`Fast_Gravacoes_V2.md:232-243`).
- "No Jeito" automático: 3 ordens por técnica, a cada 5 min (`:142`, `:250`). É fixo; não mede capacidade.
- Tempo de gravação = carimbo de início real e de fim real, com pausas (`:252-254`, `:364`).
- Duração estimada da ordem: padrão 60 min (`:206`). Tempo de preparo por técnica: `techniques.setup_time` (`:221`).
- "Atrasado" é **status manual**, com motivo obrigatório (`:239`, `:253`). Não há cálculo de atraso contra data.
- Tipo de perda: disponibilidade / desempenho / qualidade (`:183`, `:305`). Tipo de parada: preparo, manutenção, quebra, ociosa, outro — tabela sem uso (`:305`).
- Retrabalho: no máximo 2 níveis (`:255`). Retrabalho vindo da embalagem cria ordem filha `<O.S.>-RW-…`, prioridade alta (`:281`).
- Embalagem: SLA triagem 4 h, embalagem 8 h, total 24 h, aviso em 75%; máx. 30 kg por volume e 500 volumes; **perda acima de 5% exige motivo** (`:275`). Marca se terminou atrasado (`:272`).
- Defeito de embalagem: 7 tipos (desalinhamento, desvio de cor, risco, contaminação, material errado, dimensional, outro), 3 gravidades, 3 decisões (retrabalho, descarte, aceitar com nota) (`:279-281`).
- Meta do operador: eficiência, ordens concluídas, peças produzidas, taxa de perda (`:305`).
- Tolerância de perda decidida: **2%** (RN-13) (`:384`). Peça piloto só quando o cliente pedir (RN-12) (`:382`).
- Arquivamento: ordem finalizada com embalagem pronta vai ao arquivo às 04:07 UTC; acima de 180 dias (`:151`, `:258`).

**Responde pergunta em aberto**
- **Seção 6, "causa do erro e tempo padrão no Fast":** existem, mas não como o painel pede. Causa: `loss_category`, `rework_reason`, `delay_reason`, `cancel_reason` na ordem (`:207-208`) e 7 tipos de defeito na embalagem (`:279`). Nenhum usa as 5 causas do painel (arte, operação, produto, gravadora externa, informação do pedido). Valores de `loss_category`: não encontrado. Tempo padrão: só duração estimada de 60 min e preparo por técnica (`:206`, `:221`); **peças por hora padrão por técnica e produto: não encontrado**.
- **Q24 (Gravação):** o material sustenta o desenho "relógio começa com arte aprovada e material liberado", mas mostra que hoje isso não é medível: a ordem nasce sem material e sem arquivo (`:381`), e o Fast não sabe se o material chegou (`:360`).
- **Q46 (frete interno):** o Fast não registra saída de veículo. Tem só "Material Coletado no Studio" no desenho da fábrica (`:366`, `:485`).
- **Q40 (produtividade):** o Fast já tem meta por operador com 4 medidas (`:305`) e tela de produtividade (`:109`). Uso real: não encontrado.
- **Q41 (comparação entre pessoas):** o Fast tem ranking e recompensas de operadores (`:92`, `:146`). Ver Contradições.

**Dono de indicador duvidoso**
- **Tempo padrão por técnica:** planejado no Promo Gifts V4 (ficha técnica oficial: área máx., cores, tempo padrão — D34, GI-04). Hoje o Fast tem fichas próprias (`:54`). FA-09 "ler a ficha do Gifts": não iniciado (`:406`).
- **Causa do erro de gravação:** Fast (registra perdas e defeitos, `:207`, `:279`). Lista de causas do painel: a construir.
- **Aprovação e revisão de arte:** não é do Fast; é do Promo Design (`:48`).
- **Gravação externa:** não passa pelo Fast; é do Promo Supply (SU-26) (`:49`, `:387`). O painel 07, família 5, cita "Fast + Supply": o dado nasce no Supply.
- **Cadastro de máquinas:** planejado no Finance (RN-32); hoje no Fast (`:53`).
- **Preço da gravação:** Gifts; a embalagem do Fast não tem preço (`:55`).
- **Saídas do veículo próprio, ponto, chamados de TI:** não encontrado neste dossiê.
- **Estágio do sistema:** o dossiê traz dois números (80% declarado, 43–47% auditado) e contagem de linhas (`:25-27`). Dono do "estágio": não encontrado.

**Gaps (painel 07 pede, o Fast não tem)**
- **Capacidade por máquina e por dia ("vai caber?"):** não existe; FA-03 não iniciado (`:383`, `:400`). Máquina não tem status próprio (`:307`). 10 máquinas cadastradas contra ~57 no parque previsto (`:489`).
- **Ordens em risco de atraso:** sem data-limite de despacho na ordem (`:211`); a data que vem do Design é a data de entrega (`:330`). Faixas Normal/Risco/Atrasado: FA-03, não iniciado (`:400`).
- **Ordens paradas aguardando material / aguardando arte:** sem ligação com Estoki nem arquivo (`:381`, `:334`).
- **Aprovação na primeira vez e primeira peça:** peça piloto não existe (`:363`, `:382`). O.S. impressa tem "aprovação com hora" e "erros e motivo"; o sistema não (`:215`).
- **Paradas de máquina com motivo:** `machine_downtime` sem uso no código (`:182`).
- **Manutenção em dia:** 0 registros (`:27`).
- **Urgentes encaixados:** toda ordem vinda do Design chega com prioridade "alta" fixa (`:330`). Não distingue urgente de normal.
- **Custo de gravação real × orçado, insumos, custo de retrabalho em reais:** sem ligação com Finance, Supply ou Gifts (`:336-338`). ABC existe como tela (`:105`); dado: não encontrado.
- **Sobra de segurança ("tiragem", peças extras):** campo não existe (`:211`, `:213`).
- **Recorte por técnica instável:** banco usa 9–13 códigos curtos, código usa 16 longos, fábrica tem 13+ técnicas (`:219-222`, `:388`).
- **Perdas não avisam ninguém** fora do Fast (`:384`).
- **Vendedor, cliente estruturado, nº do pedido:** não vêm na ordem (`:211`, `:330`). Sem isso não há recorte por vendedor, cliente ou ramo.

**Contradições com decisão do Promo 360**
- **Perda de peças.** Painel 07 alerta "perda > 3% do lote". Manual: tolerância 2% (RN-13, `:384`) e 5% na embalagem (`:275`). O Promo 360 (23/12) é mais recente, mas o limite dele é "inicial, ajustável"; a RN-13 é decisão do dono. Sugestão (inferência): iniciar em 2%.
- **Ranking de operadores.** Fast tem `/gamification` com ranking e recompensas (`:92`). Painel 07: "nunca em lista ordenada". Promo 360 mais recente. O painel não deve ler `operator_rankings`.
- **Eficiência única.** Fast tem `/oee` com os três multiplicados (`:104`). Promo 360 proíbe o número único. Sem conflito de dado: os três componentes existem separados em `production_losses` (`:183`).
- **Remessa.** Fast cria remessa e tem tela `/logistics` com transportadora, rastreio e custos (`:114`, `:287-289`). Plano diz que o Fast não expede (`:386`). O painel 08 não deve ler `shipments` do Fast.

**Insights e melhorias**
- O diretor já via no Bitrix, por pedido: "Produção Prazo Normal → Risco Atraso → Atrasada → Aprovação Peça Piloto → Finalizado Total/Parcial → Liberado Coleta" (`:444`). O painel deveria repetir essas faixas e o "finalizado parcial".
- "Aviso de Perdas" existia em cada técnica no Bitrix (`:384`, `:448`). É alerta que o dono já tinha.
- Fila real da fábrica é por técnica **e por estúdio**, na ordem Urgente → Diária → Agendado (`:383`). Recorte a prever.
- Motivos de pendência já usados na fábrica: material não liberado pela triagem; falta de insumo (`:485`). Motivos de atraso na embalagem: atraso de produção, fila de manuseio, retrabalho, falta de material, falta de operador (`:305`). Servem de lista pronta para "motivo".
- "Repescagem" (completar o pedido com peças recuperadas) é etapa real do manuseio (`:487`). Afeta "pedido completo".
- Divergência falta/sobra por setor e "troca com o fornecedor" estão na O.S. de papel e não no sistema (`:215`).
- Três processos paralelos vivos (planilha Apps Script, Painel Compras, planilha de manuseio) (`:431-434`). Risco: o painel mostrar a fila do Fast e a fábrica estar em outro lugar.
- Toda mudança de status tenta avisar o Bitrix e falha em silêncio (`:389`). Entra no painel 13 como "ligação quebrada".
- `ml-predictions` (falha de máquina) existe sem chave de IA (`:107`, `:343`). Previsão a tratar como "sem dado" (Q36).

**Sobreposição**
- Remessa: Fast (`shipments`) × Loggi (`entregas`) × Estoki (funções de frete) (`Fast_Gravacoes_V2.md:386`; `Loggi_Flow_V2.md:59`).
- Fichas técnicas: Fast × Gifts (`Fast_Gravacoes_V2.md:54`).
- Status "Em Produção/Entregue": o Design tem os mesmos nomes na O.S. para descrever a produção do Fast (`Promo_Design_V2.md:322`).
- Qualidade: Fast mede defeito na embalagem (`Fast_Gravacoes_V2.md:277`); Estoki mede triagem; o painel separa as duas.

**Tarefas para o Fast**
- Campo: data-limite de despacho, nº do pedido, vendedor e cliente estruturado na ordem.
- Campo: causa do erro com as 5 opções do painel, em perda e em retrabalho.
- Campo: peças por hora padrão por técnica e produto (ou ler do Gifts, FA-09).
- Campo: peças extras (tiragem) e consumo delas.
- Estado: "aguardando material" e "aguardando arte" com data (FA-01).
- Estado: peça piloto / primeira peça com hora e resultado (FA-05).
- Registro: parada de máquina com motivo (ligar `machine_downtime`).
- Cálculo: capacidade por máquina/dia e faixa Normal/Risco/Atrasado (FA-03).
- Eventos: `gravacao.iniciada`, `gravacao.concluida`, `gravacao.perdas`, `manuseio.concluido` (`Fast_Gravacoes_V2.md:415`).
- Endpoint: indicadores prontos para o painel (o `erp-api` já tem "KPIs" e "resumo do dia", `:331`).

---

### Loggi Flow V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Sistema da Logística: trazer material (coleta), cotar frete, despachar, rastrear, ocorrência, comprovante, conciliar fatura. Departamento: Logística + Expedição (`Loggi_Flow_V2.md:24`, `:32-38`). |
| Telas de dashboard/BI/indicadores | `/` Dashboard: OTIF, tempo de coleta, "Nexus Score" — **sem dado mostra números inventados: "92% no prazo", "36 h", atrasadas = 10%**; recomendações de IA com texto fixo (`:77`). `/dashboard-executivo`: KPIs de coletas, entregas e ocorrências — **metas fixas no código (95%, 48 h…)** (`:79`). `/painel-otif`: "on-time-in-full das entregas" — **a função `get_dashboard_metrics` soma entregas excluídas** (`:81`). `/painel-sla`: metas em `localStorage` do navegador, NÃO VERIFICADO (`:82`). `/sla-dashboard` SLA e ranking por transportadora (`:80`). `/analytics` (`:78`). `/custos` (`:89`). `/inteligencia-frete`: **"economia potencial" = 30% fixo** (`:90`). `/alertas-custo`: formulário grava outra coisa (`:92`). `/dashboard-cotacoes` (`:113`). `/mapa-rotas`: **anomalia falsa a cada 5º ponto** (`:114`). `/central-rastreamento`: previsão de atraso nunca roda (`:115`). `/calendario` (`:84`). `/relatorios` inclui desempenho por usuário (`:129`). **Definição exata de OTIF, "no prazo" e "atraso": não encontrado** no dossiê — só o nome e os defeitos acima. |
| Tabelas, visões e eventos com indicador útil | `entregas` (`previsao_entrega`, `data_despacho`, `data_entrega_efetiva`, `valor_frete`, `tipo_frete`, `recebedor`, `comprovante_entrega_url`, `comprovante_audit_info`, `box_alocado`) (`:214`); `coletas` (`data_prevista_coleta`, `data_efetiva_coleta`, `custo_estimado`, `custo_real`, `divergencia_percentual`, `is_urgent`, `comprovante_coleta_url`) (`:213`); `cotacoes_frete` (`valor`, `prazo_dias`, `selecionada`) (`:215`); `cotacoes_multicanal` (`:216`); `ocorrencias` (`:219`); `logistica_reversa` (`:220`); **`fretes_internos`** (`:221`); `kanban_history` (`:223`); `delivery_receipt_audit` (`:224`); `carrier_rankings`, `sla_alerts` (sem produtor), `rastreamento_alertas` (`:225`); `conciliacoes` e itens (`:91`, `:293`); `transportadoras` (`score_performance`, `prazo_medio_dias`) (`:217`). Função `get_dashboard_metrics` (`:81`). Evento de saída: webhook a cada mudança de status de entrega e coleta (`:156`, `:272`). |
| Painéis do Promo 360 que alimenta | **8 Logística:** quase todo o painel (prazo da transportadora, coleta, parado, tentativa, avaria, extravio, comprovante, custo por pedido). **3 Rentabilidade:** frete de entrega pago, frete de compra (coleta), cotado × cobrado, frete interno. **7 Gravação:** tempo fora de casa (ida e volta da gravadora). **1 Visão geral:** entregas em risco. **13 Sistemas:** saúde dos gateways (`:117`, `:205`). Hoje: nenhum indicador real (0 linhas). |
| Estado de construção e de uso | 61 rotas, 46 funções, 126 tabelas (`:22-23`). **0 linhas** nas tabelas de operação (`:6-8`, `:213-221`). 7 contas (`:26`). Dos planos do repo: 3,6% completos (`:414`). Todos os LO-xx "planejado" (`:403`). Nenhuma integração com Champions, Estoki, Fast, Gifts, Singu, Finance ou Lalamove V2 (`:42-43`). Operação real: planilha, telefone, WhatsApp e Apps Script (`:62`). |
| Como o painel poderia ler hoje | Webhook de saída por mudança de status (`/webhooks`, função `webhook-status`, assinado) (`:156`, `:198`). Função `get_dashboard_metrics` — com defeito (`:81`). Relatórios agendados por e-mail (`:201`). Nada entrega indicador confiável hoje. |
| Dado sensível / restrição de saída | `/exportacao` exporta entregas, cotações, fretes internos e transportadoras em CSV/PDF — **o próprio dossiê aponta conflito com a regra "nenhuma informação sai do sistema"** (`:83`). Credenciais das transportadoras legíveis por qualquer logado (`:109`) — há segredo na tabela `transportadoras`, não no dossiê. Dados de motorista (nome, telefone, placa) (`:222`). Fotos de ocorrência apagáveis por qualquer logado (`:103`). Endereço e contato de cliente. |
| O que teria de ser construído nele | Ver "Tarefas" abaixo. |

**Fórmulas e definições que ele já calcula**
- Estados da entrega (10): aguardando produção → pronto despacho → cotação de frete → NF emitida → despachado → em trânsito → saiu para entrega → entregue → finalizado; desvio "ocorrência" (`Loggi_Flow_V2.md:258-269`). Não existe "cancelada" (`:239`).
- Estados da coleta (7): aguardando liberação → solicitada → em trânsito → chegou na expedição → conferência OK / divergência → finalizada (`:243-251`).
- Despacho bloqueado sem NF de remessa (`:264`).
- Tipo de frete: CIF, FOB, cortesia (`:274`).
- Cotação multicanal expira em 24 h (`:216`, `:277`).
- Conferência de coleta: % de divergência entre recebido e previsto (`:213`, `:250`).
- Recomendação de transportadora por pesos preço/prazo/performance (`:181`) — lê coluna inexistente, ignora preço.
- Códigos Rodonaves → status: 1 = entregue; 2–6 e 20–27 = em trânsito; 7–10 = saiu para entrega; 40–85 = ocorrência (extravio, avaria) (`:265-268`).
- Frete interno: pendente, em trânsito, entregue, atrasado, cancelado (`:288`).
- Metas embutidas no código: 95% e 48 h no executivo; 92% e 36 h como valor de enfeite no início (`:77`, `:79`). **Não servem de meta.**

**Responde pergunta em aberto**
- **Q46 (quem assume o frete interno) — RESPONDE em parte.** O Loggi já tem a tela **`/fretes-internos` "transporte próprio/interno"**: origem, destino, motorista (texto livre), previsão, quantidade, status (`:101`, `:221`, `:288`). Não tem veículo, quilômetro, custo, pedido nem cadastro de motorista (`:229`, `:289`). 0 linhas. O plano prevê "frota própria" como opção do motor de recomendação e código `frota` (`:412`, `:415`). Inferência: o dono natural é o Loggi Flow; falta completar o registro.
- **Q45 (definição de frete externo × interno) — RESPONDE em parte.** O Loggi usa "interno" no mesmo sentido do painel (transporte próprio) (`:101`). Atenção ao outro uso da palavra — ver Lalamove.
- **Q25 (Logística):** as três réguas do painel não cabem no dado atual. `entregas` não tem pedido, data prometida ao cliente nem data do evento (`:229`, `:421`). Só existe a previsão de entrega.
- **Q48 (rateio do frete):** critério não encontrado. Dado disponível: rotas com preço por kg, taxa fixa e fator de cubagem (`:110`, `:218`, `:317`). Inferência: a transportadora cobra por peso/cubagem, o que favorece ratear por peso.
- **Q36 (previsões):** previsão de atraso por IA existe e nunca rodou (erro 401, 0 previsões) (`:182`).
- **Q41:** tem ranking por XP (`:138`). Ver Contradições.
- **Ponto legal "avaria e prescrição no transporte":** prazos não encontrados no dossiê.
- **Seção 6, "registro de ocorrências":** existe a tabela, com tipo, fotos, ação e resolução (`:219`); 0 linhas.

**Dono de indicador duvidoso**
- **Saídas do veículo próprio (frete interno):** Loggi Flow tem a tela e a tabela (`:101`, `:221`). Registro incompleto.
- **Data do evento do cliente:** não está no Loggi. Não encontrado.
- **Cadastro de transportadoras:** Singu (DD-03, de 06/12/2026, substitui o D34) (`:58`).
- **Romaneio, conferência, embalagem, expedição física:** Estoki (D5) (`:51`).
- **NF e pagamento de frete:** Finance (D16) (`:50`).
- **Corrida urbana:** Lalamove V2 (D2) (`:52`).
- **Critério de risco e atraso da entrega:** hoje nas visões `logistica.*` do banco da VPS (LO-19/LO-20) (`:368`). Ver Contradições.
- **Estágio do sistema:** o dossiê dá 3,6% dos planos e 0 linhas (`:6`, `:414`). Dono do "estágio": não encontrado.

**Gaps (painel 08 e 03 pedem, o Loggi não tem)**
- **Vínculo com o pedido:** `entregas` e `coletas` sem pedido nem O.S. (`:229`, `:421`). Sem isso não há frete por pedido, por item, por cliente ou por vendedor.
- **Data prometida ao cliente, data do evento, "renegociado":** não existem (`:214`).
- **Frete cotado × cobrado:** existe cotado (`cotacoes_frete.valor`) e o valor da entrega (`valor_frete`); **não existe tabela de fatura de transportadora** (`:229`). Planejado: `faturas_transportadora` e conciliação de peso cotado × cobrado (LO-25) (`:396`, `:415`). A conciliação atual casa só por valor e pode pagar duas vezes (`:91`).
- **Motivo da diferença de fatura** (peso, taxa, reentrega): não encontrado.
- **Avaria de transporte × de embalagem própria:** só tipo de ocorrência livre e códigos Rodonaves (`:219`, `:268`). Sem a separação.
- **Comprovante com ressalva:** não há campo. Comprovante é foto/PDF subido à mão; leitura automática não implementada; sem assinatura (`:186`, `:337`).
- **Tentativa de entrega e motivo; entrega na primeira tentativa:** não há estado nem campo de tentativa (`:258-269`).
- **Quem avisou primeiro; tempo de resposta da transportadora:** não encontrado.
- **Sinistro e indenização (valor reclamado/recebido):** só `logistica_reversa.valor_estorno` (`:220`). Não encontrado.
- **Frete urgente e quem causou:** `is_urgent` só na coleta (`:213`). Causa: não encontrado.
- **Rastreio automático:** só Rodonaves, por botão; sem agendamento (`:265`, `:409`). "Parado sem movimentação" não é calculável.
- **Aviso de envio ao cliente em 1 hora:** o gatilho existe, provável erro 401 (`:195`).
- **Frete interno:** sem veículo, km, custo e pedido (`:101`, `:229`).
- **Papéis:** só admin e usuário; usuário comum não muda status (`:254`, `:303`). "Quem expediu" fica sem dono.

**Contradições com decisão do Promo 360**
- **"Nenhum sistema registra as saídas do veículo próprio"** (03-Rentabilidade, armadilha e família 4; Q46). O Loggi tem `/fretes-internos` (`:101`). O dossiê (06/12) é anterior ao Promo 360 (23/12), mas é fato de código. Corrigir o texto do painel: "registro existe, incompleto e sem uso".
- **Q6 "o banco antigo da VPS não é lido".** O plano do Loggi busca os critérios de risco/atraso e 85 transportadoras nas visões `logistica.*` da VPS (`:368`). E existe um painel logístico paralelo (`TIPROMO/painel-cotacoes`) que lê `logistica.vw_entregas` da VPS, com "calendário de entregas semanal" (`:61`). A decisão D23 congela esse schema (`:61`). Promo 360 mais recente: mantém "não lê"; mas é ali que está hoje a definição de risco e atraso.
- **Regra "nenhuma informação sai".** `/exportacao` em CSV/PDF (`:83`). Regra do dono vence.
- **Sem placar entre pessoas** (08-Logística, níveis). Loggi tem `/ranking` e loja de recompensas (`:138-140`). Promo 360 mais recente.
- **Fonte dos números de entrada do painel 08.** O painel aponta Loggi como fonte de previsão, parado, comprovante. Dois defeitos ativos falsificam "entregue": rotina diária que **inventa a data de entrega** (`:205`) e webhook que marca "saiu para entrega" como entregue (`:178`). Lidos como estão, dariam OTIF falso.

**Insights e melhorias**
- **Etapas que o diretor já via no Bitrix:** Em Rota → Risco → Atrasada → Entregue (funil 214) e Material Trânsito → Em Trânsito Normal → Risco de Atraso → Atrasado → Entregue → Pendências (funil 194) (`:354`, `:439`).
- **Lista de pendências já padronizada:** extravio, ônibus não descarregou, outra filial, cliente errado, retida na SEFAZ, atraso (`:419`). Pronta para "motivo".
- **Nota de 1 a 10 do coordenador por frete** e **até 3 trechos por pedido** nos pipelines de planilha (`:419`). O painel 08 não prevê "trechos".
- **Divergência na conferência da coleta (%)** e tempo de coleta (previsto × efetivo) já são campos (`:213`). Indicador pronto para Compras/Estoque.
- **Ocupação dos 16 boxes de expedição** (`:102`). Indicador não previsto.
- **Logística reversa** com motivo e valor de estorno (`:104`). O painel 08 só cita devolução como custo.
- **Modalidades sem sistema:** ônibus, aéreo, motoboy fora da Lalamove são processo manual (`:326`). O frete delas não aparecerá no painel.
- **Regra do manual de 2024:** motorista com menos de 70 corridas exige aprovação da Gestão; retirada em transportadora exige carta (`:380`).
- **Risco de segurança a pôr no painel 13:** serviço Braspress fora do repo com credencial de produção e sem senha de entrada (`:322`); funções Lalamove e Rodonaves sem checagem de quem chama (`:423`).
- "Defeitos do 1º dia" (cotação "R$ 1.500" vira R$ 1,50; conciliação em dobro) (`:423`): o painel de custo de frete só é confiável depois de corrigidos.

**Sobreposição**
- Frete, etiqueta, rastreio e comprovante também no Estoki (23 funções) (`:59`).
- Lalamove: Loggi tem funções próprias e o Lalamove V2 também (`:60`).
- Cadastro de cliente e fornecedor local × Singu (`:127-128`).
- Remessa do Fast (`Fast_Gravacoes_V2.md:287`).
- Painel logístico paralelo na VPS (`Loggi_Flow_V2.md:61`).

**Tarefas para o Loggi**
- Campo: pedido, item e O.S. em `entregas` e `coletas`.
- Campo: primeira data prometida, data do evento e marca "renegociado" (vindas do Champions).
- Campo: tentativa de entrega com motivo.
- Campo: origem da avaria (transporte × embalagem própria) e ressalva no comprovante.
- Campo: valor cotado escolhido gravado na entrega; valor faturado; motivo da diferença.
- Tabela: fatura de transportadora (planejada).
- Frete interno: veículo, motorista cadastrado, km, custo, pedidos atendidos na saída.
- Rotina: rastreio automático de todas as transportadoras (LO-19).
- Correção: parar a rotina que inventa data de entrega; corrigir "saiu para entrega" = entregue; excluir apagados do OTIF.
- Eventos: `coleta.realizada`, `frete.selecionado`, status em rota/risco/atraso, `pedido.entregue` com comprovante (`Loggi_Flow_V2.md:381`, `:387`, `:393`).

---

### Lalamove V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Executor de corridas urbanas pela API da Lalamove (cota, pede, acompanha, comprovante, exceções). Departamento: Logística; no servidor o campo está "a preencher" (`Lalamove_V2.md:37`, `:44-48`). Quem decide e cota é o Loggi (D2) (`:54-56`). |
| Telas de dashboard/BI/indicadores | `/dashboard`: Total Pedidos, Ativas, Concluídas, Pendentes, Alertas, Tempo Médio, No Prazo, Motoristas — **só dados de teste (seed)** (`:94`). `/analytics`, `/delivery-metrics` (prazo, atraso), `/heatmap`, `/metrics`, `/reports`, `/sla` (`:114-121`). `/reports/advanced` **lê departamento e centro de custo que nunca são gravados** (`:120`). `/lalamove-operacoes`: histórico, extrato, cupons e frota da conta — depende de sessão do portal, 0 em produção (`:98`). `/lalamove-quota`, `/slo`, `/system-health` (`:150-156`). Definição de "No Prazo" e "Tempo Médio": não encontrado. |
| Tabelas, visões e eventos com indicador útil | `lalamove_orders` (`total_cost`, `priority_fee`, `is_urgent`, `delay_minutes`, `outcome`, `scheduled_at`, `internal_order_id`, `requires_pod`, `pod_received`, `source`, `department`, `cost_center`) (`:322`); `lalamove_stops` (comprovantes de coleta e entrega) (`:323`); `lalamove_stop_proofs` (`:324`); `lalamove_status_history` (`:325`); `lalamove_priority_fee_history` (`:326`); `lalamove_uapi_statement_item` (extrato) (`:329`); `driver_incidents`, `driver_evaluations`, `driver_approval_queue` (`:331`); `alerts` (17 tipos) (`:333`, `:408`); `messaging_usage` (`:335`). Eventos da Lalamove tratados: 13 (`:421-432`). |
| Painéis do Promo 360 que alimenta | **8 Logística, família 6 (corrida urbana):** tempo da corrida, custo por corrida, canceladas ou sem entregador, comprovante. **3 Rentabilidade:** frete externo de corrida, frete urgente (taxa de urgência). **7 Gravação:** ida e volta de gravadora. **5 Compras / 6 Estoque:** coleta em fornecedor. **13 Sistemas:** cota da API, saúde. Hoje: nada real. |
| Estado de construção e de uso | Pronto em código; **nunca rodou de verdade**: 50 pedidos de teste, último em 27/08/2026 (`:8-10`). Operação real no portal da Lalamove, ~11 pessoas pedindo (`:11-13`). Bitrix + n8n receberam no máximo ~11% das corridas (`:12-13`). Alertas em produção: 1.497 registros, todos os tipos desligados, 0 envios (`:127-128`, `:271-272`). Todos os LA-xx de integração não existem (`:543-550`). |
| Como o painel poderia ler hoje | Nada. Não há evento de saída para outro sistema (`:472-473`). O histórico real só existe no portal; pode ser importado (`:525`). |
| Dado sensível / restrição de saída | Motorista: nome, telefone, placa, foto e posição em tempo real (`:216`, `:263`). `/orders` exporta para Excel (`:95`) — regra "nada sai". O dossiê registra histórico de credenciais vazadas com repo público e rotação NÃO VERIFICADA (`:31`, `:569`) — nenhum valor no dossiê. |
| O que teria de ser construído nele | Ver "Tarefas" abaixo. |

**Fórmulas e definições que ele já calcula**
- Estados da corrida: buscando motorista → motorista a caminho → coletado → concluído; ou cancelado, rejeitado, expirado (`Lalamove_V2.md:349-358`).
- Resultado da entrega: sucesso, falha, avariado, roubado, atrasado, endereço errado, cliente ausente (`:396`).
- Tipos de incidente: desvio de rota, parada longa, atraso, reclamação, avaria, outro (`:407`).
- Nota de risco do motorista: falha 25%, incidentes 20%, atraso 15%, avaliação 15%, recência 15%, volume 10%; faixas baixo, médio, alto, crítico (`:244-245`). (É nota composta — ver Contradições.)
- Primeira corrida do motorista com a Promo → aprovação manual (`:249`). Fila com urgência por espera: <5, 5–15, 15–30, >30 min (`:254-255`).
- Vigia a cada 2 min: motorista parado; pede confirmação 2 min após a atribuição; sem resposta em 5 min → alerta; lembrete 30 min antes do agendado (`:265-267`). Escala alerta sem leitura a cada 5 min (`:270`).
- Saldo da carteira abaixo de 50 → alerta (`:230`).
- Cotação vale ~5 min (`:175`). Cancelamento só enquanto procura motorista ou até 5 min após o aceite (`:217`). Troca de motorista só depois de 15 min do aceite e antes da coleta; taxa de urgência só enquanto procura motorista (`:219-220`, `:559`).

**Responde pergunta em aberto**
- **Q45 (frete externo × interno) — ATENÇÃO DE VOCABULÁRIO.** No plano de Compras (SU-29), "coleta **interna** → Lalamove; **externa** → Loggi" (`:64`, `:531`). Ali "interna" é corrida paga a terceiro (Lalamove). No painel, "interno" é veículo próprio. São dois sentidos para a mesma palavra. A definição da Q45 precisa dizer isso por escrito.
- **Q45/Q46 — tamanho real do frete "entre etapas".** Histórico da conta, 10/09/2024 a 06/03/2026: 7.740 corridas, ~400 por mês, 86% concluídas, 13,6% canceladas; R$ 536 mil; média R$ 80, mediana R$ 71, máxima R$ 437; ~20 por dia útil; ~R$ 30 mil por mês. Só metade toca o endereço da Promo; a outra metade vai de terceiro a terceiro (fornecedor, gravadora, cliente) (`:527`). Inferência: boa parte do "levar e trazer da gravadora", que o painel 03 pôs em frete interno, hoje é corrida paga (frete externo).
- **Q48 (rateio):** o Lalamove não tem centro de custo nem rateio por pedido ou cliente (`:231`, `:503`, `:555`). Critério: não encontrado.
- **Q47 (piso de margem):** não encontrado.
- **Pergunta do manual ainda aberta, ligada ao painel:** Q59 — Lalamove só na Grande SP? teto de R$ 150 sem aprovação? Não decidida; com o dono (DD-13). Dados: teto de R$ 150 atinge 7% das corridas (~26/mês); 94% são na Grande SP (`:532-533`, `:537`). Serve de limite inicial de alerta de "corrida cara".

**Dono de indicador duvidoso**
- **Cadastro-mestre de motoristas:** Lalamove V2 (D34) (`:57`), com cópias na Expedição e no Loggi (`:578-579`).
- **Decidir se a coleta é interna ou externa:** Promo Supply (SU-29) (`:64`).
- **Decidir modal e cotar:** Loggi (D2) (`:62`).
- **Quem pediu a corrida / centro de custo:** ninguém registra. O formulário não tem solicitante, departamento nem centro de custo (`:179-180`). O histórico do portal tem quem pediu (`:525`).
- **Custo de IA:** o chat de rotas tem custo por uso (`:311`, `:463`); mapas têm orçamento próprio (`:296`). Dono único do custo de IA: não encontrado aqui.
- **Saídas do veículo próprio, data do evento, ponto, chamados de TI:** não encontrado.

**Gaps (painel 08 família 6 e painel 03)**
- **Corridas por motivo** (entrega, gravadora, fornecedor, amostra, correção de erro): não há campo de finalidade. `source` existe sem uso descrito (`:322`).
- **Corridas de correção:** não identificáveis.
- **Custo por pedido e por item:** `internal_order_id` é digitado e opcional (`:171`); sem rateio (`:231`).
- **Quem causou a urgência:** não encontrado.
- **Horário de tarifa alta:** não encontrado.
- **"Sem entregador após 20 minutos"** (alerta do painel): existe o estado "expirado" e o tempo em "buscando motorista" pela linha do tempo (`:325`, `:358`); a regra dos 20 min não existe.
- **Espera pelo entregador × deslocamento:** derivável de `lalamove_status_history` (inferência); não há indicador pronto.
- **Agrupamento de coletas** (economia): não existe no sistema (`:493-494`, `:554`).
- **Custo por quilômetro:** a cotação traz distância (`:212`); se é gravada: não encontrado.
- **Dado real:** tudo acima depende de o sistema passar a ser o único caminho de pedir corrida (`:525`).

**Contradições com decisão do Promo 360**
- **Sem percentual composto / risco em componentes abertos.** A nota de risco do motorista é um número composto com pesos (`:244-245`). É de terceiros, não de colaborador; se for ao painel, mostrar os componentes. Promo 360 mais recente.
- **Regra "nada sai":** exportação para Excel em `/orders` (`:95`).
- **Q4 "o painel só enxerga":** sem conflito; aprovação de motorista fica no Lalamove (`:104`). O painel 13 pode mostrar "aguardando aprovação" com idade — a fila já tem faixas de espera (`:254-255`). A regra atual geraria ~200 aprovações por mês (`:537`): viraria ruído no "precisa da sua atenção".

**Insights e melhorias**
- **Linha de base pronta para o painel:** os números do histórico (`:527`) servem de referência interna para custo por corrida, taxa de cancelamento (13,6%) e volume, sem esperar 3 meses.
- **Carteira pré-paga:** ~R$ 30 mil/mês e alerta de saldo baixo (`:230`, `:527`). Indicador para o Financeiro: saldo da carteira e dias de consumo cobertos.
- **Quem pede corrida:** 11 pessoas no portal, sem controle (`:525`). Recorte "por solicitante" a prever.
- **Comprovante com foto e código de entrega** já vêm da Lalamove (`:274-280`). Alerta "comprovante faltando" já existe como tipo (`:278`, `:408`).
- **Etapas que a operação já via no Bitrix:** Pendências (Fora de Rota, Parado, Risco de Atraso), Pedidos Declinados, Solicitações de Pagamento (`:588`).
- **Fluxos n8n em uso sem autenticação** rodam a operação real (`:479`, `:548`). Item para o painel 13.
- **Mensagens ao motorista e fornecedor não saem** (sem credenciais; modo sombra) (`:271-272`, `:477`).

**Sobreposição**
- Loggi tem funções Lalamove próprias; duas integrações, nenhuma ligação (`:472`, `:573-575`).
- "No prazo" e SLA calculados aqui e no Loggi, cada um com sua base.
- Motorista: Lalamove V2 × Expedição (Bitrix 1502) × Loggi (`fretes_internos.motorista` texto) (`:578-579`; `Loggi_Flow_V2.md:101`).
- Avaria: incidente e resultado no Lalamove (`Lalamove_V2.md:396`, `:407`) × ocorrência no Loggi (`Loggi_Flow_V2.md:219`).

**Tarefas para o Lalamove**
- Campo: finalidade da corrida (entrega, gravadora, fornecedor, amostra, correção).
- Campo: pedido/item, solicitante, departamento e centro de custo, obrigatórios.
- Campo: quem causou a urgência, quando houver taxa de urgência ou corrida de última hora.
- Rotina: importar o histórico do portal com quem pediu (`Lalamove_V2.md:525`).
- Evento: `corrida.status` ao Loggi e ao Champions (LA-06) (`:546`).
- Regra: limite de espera por entregador (20 min, se o dono confirmar).

---

### Promo Design V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Artes: (1) criação do mockup/layout junto do orçamento; (2) fechamento da O.S. de produção e entrega a quem grava (`Promo_Design_V2.md:21`, `:29-34`). |
| Telas de dashboard/BI/indicadores | `/` painel do dia com métricas e O.S. recentes (`:66`). `/dashboard/analytics`: custo, chamadas e tokens de IA, dias ativos, modelos — só há dado se a IA rodar (`:68`). `/mockup/service-dashboard`: O.S. por status, técnica e tendência (`:77`). `/integrations`: fila de integração (`:89`). O dossiê não aponta número inventado nessas telas. |
| Tabelas, visões e eventos com indicador útil | `service_orders` (`status`, `technique`, `quantity`, `qtd_compra`, `qtd_liberada`, `delivery_date`, `aprovar_primeira_peca`, `faz_parte_kit`, `material_evento`) (`:125`); `status_audit_log` (histórico de status com hora) (`:126`); `approval_tokens` (`status`, `decision_note`, `expires_at` 7 dias, `decided_at`) (`:129`); `mockup_drafts` (`:128`); `integration_queue` (`status`, `attempts`) (`:135`); `ai_usage_log` (`:134`). Eventos emitidos: `os.closed`, `os.completed` (ao Fast) e `design.created`/`design.updated` (ao Champions) (`:220-222`). |
| Painéis do Promo 360 que alimenta | **7 Gravação, família 4 (arte e aprovação):** tempo de aprovação pelo cliente (só no caminho do link), O.S. por status. **2 Comercial:** "espera pela arte" no relógio do orçamento — hoje sem dado. **10 Pessoas:** produtividade de Artes — sem fila por designer. **13 Sistemas:** fila de integração (pendente, falhou, morta). Custo de IA do sistema. |
| Estado de construção e de uso | Estúdio de criação completo + cadastro simples de O.S. (`:36-39`). Uso baixo / NÃO VERIFICADO hoje: 20 O.S., rascunhos vazios em 24/11, 1 evento entregue ao Champions, 4 na fila do Fast (`:282-284`). **O processo real continua no Bitrix + app `fechamento-artes` da VPS (373 fechamentos)** (`:269`, `:284`). Toda a IA parada por falta de chave (`:328`). Nenhum item de entrada, fila, SLA ou aprovação de Compras do plano existe (`:300-302`). |
| Como o painel poderia ler hoje | Nada direto. Existe a ponte `external-db-bridge` sobre `service_orders`, que ninguém chama (`:110`). Os eventos atuais vão só ao Fast e ao Champions (`:220-222`). |
| Dado sensível / restrição de saída | Logos, artes e guia de marca de clientes (DAM); link público de aprovação e de guia de marca (`:59-60`). Cadastro local de clientes (`:79`). O dossiê cita chave de serviço exposta em conversa, com rotação pendente (`:330`) — nenhum valor no dossiê. |
| O que teria de ser construído nele | Ver "Tarefas" abaixo. |

**Fórmulas e definições que ele já calcula**
- Estados da O.S.: aberta → aprovada → em produção → pronta → entregue → concluída; cancelada (`Promo_Design_V2.md:153-161`). O banco valida os nomes, não a ordem (`:149-151`). Todos por clique manual.
- "Pronta" = O.S. fechada → cria a ordem no Fast (`:158`). "Entregue" → avisa o Fast (`:159`).
- Aprovação do cliente: pendente → aprovada / rejeitada (decisão única, com observação); expira em **7 dias** (`:129`, `:166-170`). **A decisão só grava a linha: não avisa ninguém** (`:168-170`).
- Fila de integração: tenta 8 vezes e morre; "pulada" se a técnica não tem tradução ou falta quantidade (`:135`, `:174-175`).
- Prazo-alvo planejado para a criação: **8 h úteis, com alertas em 4 h e 8 h** (DE-13) (`:290`). Não construído.

**Responde pergunta em aberto**
- **Seção 6, "em qual sistema nascem as revisões de layout" — RESPONDE.** Não é o Gifts. Hoje nascem no Bitrix (SPA Artes-Criação: etapa "Correção - Layout" com "Motivo - Correção Layout"; aprovação do coordenador; revisão do vendedor) (`:253-256`, `:346`). No desenho-alvo são do Promo Design: correção pelo vendedor com motivo e rodadas sem limite (DE-12), aprovação da coordenação (DE-11) (`:288-290`). No Design de hoje: **não há versão, rodada nem motivo de correção** — mockup não tem estados (`:177-180`).
- **Pergunta do painel "o Design é o dono do tempo de arte?"** O material diz: dono do trabalho de arte, sim (`:29-34`). Do **tempo de aprovação pelo cliente**, não: quem envia a arte ao cliente é o vendedor, junto com a proposta, por WhatsApp/e-mail a partir do Bitrix (`:256-259`); os planos mantêm o vendedor como ponte (RN-23/D38) (`:309-310`). O link público do Design é caminho paralelo, não previsto no fluxo-alvo (`:310`).
- **Seção 6, "data do evento do cliente":** não encontrado dono. O Design tem o campo `material_evento` na O.S., sem explicação do conteúdo (`:125`), e `delivery_date`. A data de despacho deveria vir do Champions (DE-06) (`:319`); hoje existe no Bitrix (rotina "Sincronizar Data Limite de Despacho") (`:350`).
- **Seção 6, "motivo de perda do orçamento":** não encontrado. Só: "orçamento aprovado/perdido fecha a O.S. de criação" (DE-14) (`:290`) — o desfecho vem de fora do Design.
- **Seção 6, "custo de IA":** o Design já mede custo, chamadas e tokens por organização (`:68`, `:90`, `:134`). Planejado: passar por Fator X, com cota por designer (RN-28) (`:235`, `:329`).
- **Q40 (produtividade de Artes):** sem fila por designer, sem prazo, sem aprovação da coordenação (`:311-312`). Só "O.S. por status" e autor.

**Dono de indicador duvidoso**
- **Revisões de layout/arte:** Promo Design no desenho-alvo (DE-11, DE-12); Bitrix hoje (`:253-256`, `:288-290`).
- **Envio e aprovação da arte pelo cliente:** vendedor/Champions (RN-23/D38) (`:309-310`).
- **Mockup automático da proposta:** Gifts V4 (`:42`).
- **Primeira peça:** a O.S. do Design tem o campo "aprovar primeira peça" (`:125`); a execução seria no Fast, que não tem a etapa (`Fast_Gravacoes_V2.md:382`).
- **Destino da O.S. (interna × terceirizada):** em disputa — ver Contradições.
- **Custo de IA por sistema:** cada sistema hoje; Fator X no plano (`Promo_Design_V2.md:235`).
- **Saídas do veículo próprio, ponto, chamados de TI:** não encontrado.

**Gaps (painel 07 família 4 e painel 02)**
- **Rodadas de ajuste por arte:** sem registro (`:177-180`).
- **Tempo de aprovação da arte pelo cliente:** só existe no link público (criação do link → decisão), que não é o caminho real (`:166-170`, `:256-259`).
- **Ordens paradas aguardando arte:** a O.S. não tem pedido, item nem orçamento (`:125`, `:306`). Não liga com Fast nem Champions.
- **Arte devolvida pela produção:** não existe (planejado FA-02 no Fast e DE-05 no Design) (`Fast_Gravacoes_V2.md:399`; `Promo_Design_V2.md:212`).
- **Fila e prazo de Artes** (criação e fechamento): filas Diário/Urgente, Correção, Em aprovação Compras, Pendências não existem (`:320-322`).
- **Cliente e vendedor estruturados:** cliente é texto livre (`:125`).
- **Amostra ou prova física:** só o marcador na O.S. (`:125`).

**Contradições com decisão do Promo 360**
- **Fonte das rodadas e da aprovação de layout.** Painel 07 e a seção 6 do MELHORIAS atribuem ao Gifts "por dedução". O manual põe criação, correção e aprovação da coordenação no Promo Design (DE-08 a DE-14) (`:288-290`), e o envio ao cliente no vendedor (`:309-310`). O manual (plano de 26–27/11, dossiê de 06/12) é anterior, mas é o desenho aprovado; o Promo 360 só deduziu. Corrigir a fonte no painel.
- **Interna × externa no painel 07.** Hoje toda O.S. "Pronta" vira ordem no Fast, inclusive terceirizada ou produto fabricado; o Fast não distingue (`:313-316`). O plano manda terceirizada → Supply (DE-17/DE-19). Pede decisão do dono (`:316`). Enquanto isso, a fila do Fast pode conter ordens que não são dele.
- **Q6 (VPS não é lida):** os fechamentos reais estão no app da VPS (373) e no Bitrix (`:269`). Pelo Q6, o painel não verá o trabalho real de Artes até o Design assumir.

**Insights e melhorias**
- **Etapas que a coordenação já via no Bitrix:** fila de criação, prioridades, em criação, correção, aprovação do coordenador, enviado ao vendedor (`:346`); no fechamento: fila diário/urgente, correção, em aprovação Compras, arquivo enviado ao fornecedor/gravadora, pendências (`:265-268`).
- **Motivos de pausa já usados:** inconsistência na venda; pausado a pedido de Compras/gestor; pausado a pedido do vendedor; aguardando aprovação (`:375`). Lista pronta para "por que a arte está parada".
- **"Inconsistência na venda"** é exatamente o "pedido mal levantado" que o painel 07 quer medir por rodadas.
- **Fila de integração** (pendente, falhou, morta após 8 tentativas, pulada) é indicador pronto para o painel 13 "ligações entre sistemas" (`:135`, `:174-175`).
- **Quantidade comprada × liberada × pedida** na O.S. (`:125`): base para "sobra de segurança".
- **Material liso × fabricado** muda a ordem do fluxo (O.S. antes da compra no fabricado) (`:32-33`). Recorte que o painel 07 não prevê.

**Sobreposição**
- Clientes locais × Singu/Champions; catálogo local × Gifts (`:325-326`).
- Mockup por IA no Design × mockup automático no Gifts (`:326-327`).
- Status da O.S. "em produção/entregue" × status da ordem no Fast (`:322`).
- Fechamento: Design × app `fechamento-artes` da VPS × Bitrix (`:269`, `:350`).

**Tarefas para o Design**
- Campo: pedido, item, orçamento, cliente e vendedor na O.S. (DE-01).
- Registro: versão do layout, rodada, motivo da correção, quem pediu (DE-12).
- Registro: hora de pedido de layout, de envio ao vendedor e de aprovação (DE-08, DE-11).
- Estado: fila, em criação, correção, em aprovação, pausado com motivo (DE-10, DE-16).
- Evento: decisão do cliente e status da O.S. de volta ao Champions (DE-03).
- Evento: arte devolvida pela produção (DE-05).
- Campo: destino da O.S. (interna, terceirizada, fabricado) (DE-19).

---

## Quadro-resumo — pontos de atenção pedidos na tarefa

| Tema | O que o material diz | Evidência |
|---|---|---|
| `/executive` (Fast) | Só o nome da rota; conteúdo e fórmula não encontrados | `Fast_Gravacoes_V2.md:104` |
| `/dashboard-executivo` (Loggi) | KPIs de coletas, entregas e ocorrências; metas fixas 95% e 48 h | `Loggi_Flow_V2.md:79` |
| `/painel-otif` (Loggi) | "On-time-in-full das entregas"; soma entregas excluídas. Fórmula exata não encontrada | `Loggi_Flow_V2.md:81` |
| Definição de atraso / no prazo | Fast: status manual com motivo. Loggi: não encontrada; só previsão × data efetiva como campos. Lalamove: `delay_minutes`, sem regra descrita | `Fast_Gravacoes_V2.md:239`; `Loggi_Flow_V2.md:214`; `Lalamove_V2.md:322` |
| Tempo padrão por técnica | Só 60 min por ordem e preparo por técnica; ficha oficial planejada no Gifts | `Fast_Gravacoes_V2.md:54`, `:206`, `:221` |
| Causa do erro de gravação | Categoria de perda, motivo de retrabalho, 7 tipos de defeito de embalagem; não as 5 causas do painel | `Fast_Gravacoes_V2.md:207-208`, `:279` |
| Capacidade de máquina | Não existe (FA-03 não iniciado); máquina sem status; 10 cadastradas | `Fast_Gravacoes_V2.md:307`, `:383`, `:489` |
| Dono do tempo de arte e revisões | Design no alvo; Bitrix hoje; envio ao cliente é do vendedor. Design hoje não registra versão nem rodada | `Promo_Design_V2.md:177-180`, `:253-259`, `:288-290` |
| Frete interno (veículo próprio) | Loggi tem `/fretes-internos`, sem veículo, km, custo e pedido; 0 linhas | `Loggi_Flow_V2.md:101`, `:221`, `:229` |
| Frete externo | Transportadora no Loggi; corrida no Lalamove; ônibus, aéreo e motoboy avulso fora de sistema | `Loggi_Flow_V2.md:326`; `Lalamove_V2.md:44-48` |
| Frete cotado × cobrado | Cotado existe; fatura da transportadora não tem tabela | `Loggi_Flow_V2.md:215`, `:229`, `:396` |
| Avaria | Ocorrência com tipo livre (Loggi); resultado "avariado" (Lalamove); defeito de embalagem (Fast). Sem separar transporte × embalagem | `Loggi_Flow_V2.md:219`; `Lalamove_V2.md:396`; `Fast_Gravacoes_V2.md:279` |
| Comprovante de entrega | Loggi: foto subida à mão, sem leitura automática, sem assinatura, sem ressalva. Lalamove: foto e código vindos da plataforma | `Loggi_Flow_V2.md:337`; `Lalamove_V2.md:274-280` |
| Data do evento do cliente | Não está em nenhum dos quatro. Só `material_evento` no Design, sem explicação | `Promo_Design_V2.md:125`; `Loggi_Flow_V2.md:421` |

---

## Lido (deste bloco)

Lidos inteiros, do começo ao fim:

| Arquivo | Linhas |
|---|---|
| `_tmp/claude/promo360-D/INSTRUCOES-LEITOR.md` | 54 |
| `_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 46 |
| `_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 249 |
| `_docs/Promo_360/paineis/07-gravacao.md` | 188 |
| `_docs/Promo_360/paineis/08-logistica.md` | 192 |
| `_docs/Promo_360/paineis/03-rentabilidade.md` | 213 |
| `ECOSSISTEMA/sistemas/Fast_Gravacoes_V2.md` | 544 |
| `ECOSSISTEMA/sistemas/Loggi_Flow_V2.md` | 482 |
| `ECOSSISTEMA/sistemas/Lalamove_V2.md` | 637 |
| `ECOSSISTEMA/sistemas/Promo_Design_V2.md` | 379 |
| **Total** | **2.984** (2.042 dos quatro dossiês) |

Não lido, e por quê:
- Código, banco e documentos internos dos quatro repositórios: fora do escopo (só os dossiês). Por isso a fórmula de `/executive`, do OTIF e de "no prazo" ficou "não encontrado".
- Dossiês de Champions, Gifts, Supply, Estoki, Finance e Singu: de outros leitores. Vários donos (data do evento, motivo de perda, data prometida) dependem deles.
- Regras citadas só por código (RN-12, RN-13, RN-23, RN-32, D2, D5, D32, D34, DD-03, DD-13, Q59): lidas apenas como aparecem nos quatro dossiês, não no texto original do manual.
- Nenhum banco, serviço, MCP ou internet foi consultado. Nenhum segredo foi copiado.


---

<!-- bloco G4-pessoas-seguranca -->

## Bloco — G4 — Pessoas e segurança (fichas por sistema) — Promo 360

Leitor da frente D. Somente leitura. Data: 23/12/2026.
Sistemas: Departamento Pessoal V3, Sentinela V2, Visão V2, People Hub V2 + My Place V2, Task Gifts V2, Match.
Painéis de referência: `10-pessoas.md`, `11-sentinela.md`, `12-visao.md`. Decisões: `MELHORIAS-E-DECISOES.md`.

Convenções:
- "O material diz" = está escrito no dossiê, com `arquivo:linha`. "Inferência" = conclusão minha, marcada.
- Os dossiês são de 06/12/2026; as decisões do Promo 360 são de 23/12/2026 (mais recentes).
- Etiquetas dos dossiês: [REAL], [PARCIAL], [PLANEJADO], NÃO VERIFICADO. Mantidas como estão.
- Nenhum banco foi consultado. Contagens vêm dos dossiês (backups e auditorias de 16/08 a 02/12/2026).

Resumo em uma frase: **os seis sistemas existem em código, nenhum está em uso real, nenhum entrega dado a outro
sistema, e nenhum deles escreve em lugar algum a tolerância de atraso, o prazo de guarda de vídeo, a regra de
banheiro/vestiário ou o termo de ciência do colaborador monitorado.**

---

### Departamento Pessoal V3

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Dono do cadastro de pessoas e de tudo o que é trabalhista (admissão, ponto, férias, afastamentos, folha, benefícios, SST, eSocial, desligamento) e de desenvolvimento (avaliação, OKR, PDI, treinamento, clima, recrutamento) — `Departamento_Pessoal_V3.md:39`. Departamento: RH / Departamento Pessoal (polo Rio Verde) — `Departamento_Pessoal_V3.md:315`. |
| Telas de dashboard/BI/indicadores | `/dashboard-executivo` → "Indicadores para a diretoria", [PARCIAL] (`Departamento_Pessoal_V3.md:77`). **O material não diz o que ela calcula nem como: não encontrado.** `/indicadores-pessoal` → turnover, absenteísmo e headcount, [PARCIAL] (`:78`); fórmulas não descritas. `/dashboard` → painel geral do RH (`:76`). `/passivo-trabalhista` → estimativa de passivo (`:81`). `/relatorios` (`:166`). `/admin/sst/dashboard` (`:158`). Metabase embutido (`metabase-embed`, `:202`, `:544`). **Dado inventado apontado:** as visões materializadas dos dashboards contam por uma lista fixa de 7 departamentos genéricos (Administrativo, Comercial, Operações, RH, Financeiro, Tecnologia, Produção), que não é a estrutura da Promo (`:422`); o preview do 9-box usa mock (`:105`); a árvore de departamentos, cargos e locais de trabalho no banco é de demonstração (`:28`, `:376-415`). |
| Tabelas, visões e eventos com indicador útil | `colaboradores` (149 colunas; `status_colaborador` ativo/ferias/afastado/desligado/pendente — `:225`, `:243`); `departamentos`, `cargos`, `times` (`:222-226`); `batidas_ponto` (imutável, com hash), `registros_ponto` (`tipo_dia`: normal, feriado, compensado, folga, falta, atestado, ferias, licenca — `:266`), `pontos.status` (normal, falta, atraso, hora_extra, justificado — `:261`), `periodos_ponto`, `ajustes_ponto`, `solicitacoes_ajuste_ponto`, `ponto_espelhos_assinados` (`:229`, `:262-264`); `ferias`, `periodos_aquisitivos` (status inclui `vencido` — `:260`), `ferias_programacao` (`:231`); afastamentos (`tipo_afastamento` com 12 valores, `status_afastamento` — `:247-248`); `asos`, `exames_agendamentos`, `epis_fichas` (`:267-269`); `folhas_pagamento`, `itens_folha`, `holerites`, `provisoes_*` (`:230`); `admissoes`, `desligamentos` (`tipo_desligamento` separa pedido_demissao de sem_justa_causa etc. — `:250`); `vagas`, `candidaturas` (`:235`); `metas_okrs`, `treinamentos`, `pesquisas*` (`:234`); visão `vw_colaboradores_completo` (lida pelo Sentinela — `Sentinela_V2.md:271`). Evento de saída: `colaborador.criado` por `disparo-webhooks` (`Departamento_Pessoal_V3.md:525`). |
| Painéis do Promo 360 que alimenta | **Pessoas (10):** famílias 1 a 4 inteiras (presença, faltas, atestados, pontualidade, quadro, custo, horas extras, banco de horas, rotatividade, vaga, férias, exames, experiência, documentos, eSocial, jornada, ficha, advertências, treinamentos). **Sentinela (11) e Visão (12):** quem está ativo, de férias ou afastado; jornada e escala; cargo (lista de aplicativos por função). **Comunicação (9):** escala de trabalho para o tempo de resposta. **Financeiro (4) / Rentabilidade (3):** total da folha. **Sistemas (13):** sinal de vida (`healthcheck`, `metrics` — `:203`) e as 5 falhas abertas da `main` (`:24`). |
| Estado de construção e de uso | Declarado "~80% pronto, em manutenção" (`:23`). Placar de telas de 16/08: 0 TOTAL, 74 PARCIAL, 31 SUGERIDO, 4 MORTO (`:70`). **Não está em uso real:** 1 empresa, 16 colaboradores, **1 batida de ponto**, 121 registros de ponto, 4 folhas, 0 holerites; estrutura de demonstração (`:28`, `:33`). eSocial, FGTS, DCTFWeb, CNAB e PIX simulados; 0 eventos eSocial (`:147`, `:540-541`). Integração do relógio Henry/AtecSoft: 61 de 120 etapas, 0 lotes recebidos (`:512`). Sync do Bitrix24 nunca rodou (`:51`). CI da `main` com 5 falhas abertas (`:24`). |
| Como o painel poderia ler hoje | **Nada pronto.** Não há API de leitura para terceiros nem SSO (`:523-524`). Há webhooks de saída com HMAC, mas com 0 assinantes e nenhum gatilho que os chame (`:525-528`). Caminho que já existe em código do lado de fora: o Sentinela lê a visão `vw_colaboradores_completo` com chave de serviço (`Sentinela_V2.md:271`) — inferência: é o modelo mais próximo de uma leitura, mas usa chave de serviço e não tem agendamento. |
| Dado sensível / restrição de saída | Salários (os arquivos reais com nomes e salários não foram abertos "por regra do dono" — `:367-374`; salário não foi lido nem no backup — `:378`). CPF (o espelho do Sentinela já o recebe mascarado — `Sentinela_V2.md:243`). Dado de saúde: afastamentos, ASO, exames. Medidas disciplinares. Biometria do ponto em quiosque (`/ponto/kiosk`, `validar-biometria` — `Departamento_Pessoal_V3.md:119`, `:193`). Repositório é **público** (`:16`). |
| O que teria de ser construído nele | (1) Cadastro real: colaboradores de Rio Verde e São Paulo, departamentos e cargos reais com gestor (`:580`, `:582`). (2) Chegada automática das batidas do relógio Henry/AtecSoft (`:512`, `:581`). (3) Campo e tela da **tolerância de atraso** — não encontrada no material. (4) Endpoint ou evento de leitura para o painel: presença do dia, atrasos, afastados por tipo, férias a vencer, exames, banco de horas, custo por pessoa. (5) Evento "colaborador admitido / desligado / afastado" realmente disparado. (6) Campo "motivo informado pelo colaborador" com autorização, separado do tipo de afastamento — não encontrado. (7) Tela de envio de atestado pelo colaborador (`People_Hub_V2.md:220`). (8) Registro do termo de ciência do monitoramento por colaborador — não encontrado no DP. (9) Conversas formais gestor × colaborador (1:1) — não existe no DP (`People_Hub_V2.md:233`). (10) Saída do total da folha para o Finance, hoje digitado (`Departamento_Pessoal_V3.md:43`). |

**Fórmulas e definições que ele já calcula**
- Estados de dia no ponto: normal, feriado, compensado, folga, **falta, atestado, férias, licença** (`Departamento_Pessoal_V3.md:266`) e situação da marcação: normal, falta, **atraso**, hora_extra, justificado (`:261`). É a base pronta para "presença do dia" e "faltas justificadas × não justificadas".
- Tipos de afastamento: 12 valores, "de doenca a suspensao_disciplinar, mais outros" (`:248`). O dossiê não lista os 12.
- Tipo de desligamento: sem_justa_causa, justa_causa, pedido_demissao, acordo, fim_contrato, falecimento (`:250`) — permite a rotatividade "a pedido × por decisão da empresa" do painel.
- Período aquisitivo de férias: em_aquisicao → adquirido → **vencido** / gozado / pago (`:260`).
- Programação de férias: rascunho → sugerido_gestor → aprovado_gestor → aprovado_rh → convertido (`:245`).
- Homologação da rescisão: rh → financeiro → jurídico → colaborador (`:290`).
- Alertas preditivos de turnover e absenteísmo (`alertas-preditivos`, `:201`); fórmula não descrita.
- **Tolerância de atraso, limite de horas extras, regra de banco de horas: não encontrados no material.**

**Responde pergunta em aberto**
- **Q37/Q38/Q39 (decisão: "segue as regras do DP — tolerância de atraso, tipos de afastamento, o que consta do motivo do atestado")** — parcial. Tipos de afastamento: existem (12 valores, `:248`). Tolerância de atraso: **não encontrada**. O que consta do motivo do atestado: **não encontrado**; o material só cita `documentos_afastamento` e diz que não há tela comprovada de envio pelo colaborador (`People_Hub_V2.md:220`).
- **Dono do ponto** — o material diz: o DP **não é o relógio de ponto**; "o registro legal continua no AtecSoft/Henry; o DP lê as batidas (planejado)" (`Departamento_Pessoal_V3.md:44`). O dono do dado "colaboradores" é o DP; a batida legal nasce no relógio.
- **Q28 / seção 6 (estágio de cada sistema)** — ver quadro "Estágio dos seis sistemas" no fim.
- **Q36 (previsões)** — existe uma função de alerta preditivo de turnover e absenteísmo (`:201`), sem histórico real para alimentá-la (16 colaboradores de demonstração, `:28`).
- **Q14 / Q50 (duas etapas, quem administra)** — no DP, 9 usuários rh/admin e só 1 com TOTP ativado (`:500`); rotas de admin exigem MFA AAL2 (`:490`).
- **Ponto legal "Motivo do atestado"** — o material não registra regra. Fica como está no painel: confirmar com o DP.
- **Ponto legal "Termo de ciência"** — nada no dossiê do DP. Existe `/lgpd` (consentimentos, retenção, solicitações do titular — `:148`) e o padrão de ciência por link em `/ciencia-medida/:token` (`:177`). Inferência: é onde o termo caberia; hoje não existe.

**Dono de indicador duvidoso**
- Ponto/pontualidade: DP é o dono pretendido; hoje o dado legal está no relógio Henry/AtecSoft e não chega ao DP (`:44`, `:512`).
- Chamados de TI: o fluxo de admissão aciona "Suporte TI" (desktop, rede, e-mail, acessos — `:100`), mas não há módulo de chamados no DP (`People_Hub_V2.md:247`).
- Estágio do sistema: `ESTADO_ATUAL.md` do próprio repositório, de 16/08 (`Departamento_Pessoal_V3.md:70`).

**Gaps**
- Tolerância de atraso: o painel usa 5 minutos e diz "Fonte: DP" (`10-pessoas.md:18`); o DP não tem esse parâmetro no material.
- Presença do dia, pontualidade, reincidência, absenteísmo, padrão das faltas (`10-pessoas.md:15-21`): dependem de batidas que não chegam (1 batida no banco — `Departamento_Pessoal_V3.md:28`).
- Folha sobre o faturamento e custo por pessoa (`10-pessoas.md:26-27`): há 4 folhas de teste, 0 holerites, dois motores de INSS divergentes (`Departamento_Pessoal_V3.md:130`) e o Finance recebe a folha por digitação (`:43`).
- Envios ao governo pendentes (`10-pessoas.md:39`): eSocial simulado, 0 eventos (`Departamento_Pessoal_V3.md:147`).
- Tempo para preencher vaga (`10-pessoas.md:31`): KPI "tempo de contratação" NÃO VERIFICADO no código (`Departamento_Pessoal_V3.md:592`); há dois sistemas de recrutamento (ver Match).
- Contratos de experiência a vencer (`10-pessoas.md:37`): não encontrado no material.
- Conversas de retorno com o gestor (`10-pessoas.md:49`): não existe no DP (`People_Hub_V2.md:233`).
- Termo de ciência do monitoramento com "Fonte: DP" (`10-pessoas.md:41`; `11-sentinela.md:64-66`): não existe no DP.
- Setores: o painel fixa 9 setores (`10-pessoas.md:209`); o banco do DP tem 11 de demonstração (`Departamento_Pessoal_V3.md:380-391`), a planilha real tem 11 (`:309-321`) e a lista de 2026 tem 17 (`Visao_V2.md:637-640`). O plano de cargos 2026 está em branco para Artes, Estoque e Triagem, Expedição e Logística, Gravação e Manuseio (`Departamento_Pessoal_V3.md:350`).

**Contradições**
- Decisão Q37-Q39 (23/12): "vêm do DP V3, que é o dono… o painel segue as regras do DP". O dossiê (06/12) mostra que o DP não tem o dado nem a regra de tolerância. Não é contradição de regra; é dependência não atendida. A decisão é a mais recente.
- Dentro do próprio material: o dossiê do DP diz "nenhum sistema consome o DP hoje", com busca que incluiu o Sentinela em 06/12 (`Departamento_Pessoal_V3.md:521-522`); o dossiê do Sentinela registra, no mesmo dia, o commit #546 que passa a espelhar o DP (`Sentinela_V2.md:19`, `:46-48`). Explicação no material: o clone local do Sentinela estava 5 commits atrás (`Sentinela_V2.md:4-5`). O dado do Sentinela é o mais recente — mas o espelho não tem agendamento (`Sentinela_V2.md:314`).

**Insights e melhorias**
- Relatórios que o RH já listou e espera ter: custo provisionado, idade por cargo/departamento, turnover, custo de reposição, aniversários, tempo de casa, férias vencidas, cargos e CBOs, custo por departamento (`Departamento_Pessoal_V3.md:591`). O painel Pessoas não prevê custo de reposição, aniversários nem idade.
- KPIs de RH já pensados: tempo de contratação e índice de aprovação na entrevista técnica (`:592`).
- Rotina diária do Comercial, já definida no servidor: 07:45 vídeo com coordenadores, **08:00 análise de vendas**, 08:30 alinhamento com Compras, Logística e Gravação (`:566-570`). Inferência: coincide com o horário do resumo das 8h do Promo 360 (Q15).
- Diretriz de estrutura: 5 times de 2 closers e 1 SDR; 1 designer atende 2 times, ou seja, 4 vendedores (`:356`). Serve de régua para carga por designer e por SDR.
- Passivo trabalhista estimado (`:81`) e provisões de férias e 13º (`:137`) existem como tela; o painel prevê só as provisões dentro do custo.
- Alerta de folha no Slack (`folha-metrics`) e alertas do DP por e-mail (`alertas-dp`) já existem em código (`:195`, `:200`).
- Portal do colaborador planejado com "pontuação do Task Gifts, férias, holerite, ponto e metas" (`:593`).

**Sobreposição**
- Ponto: DP × Sentinela × Task Gifts × People Hub × My Place × Visão — ver quadro "Dono do ponto" no fim.
- Cadastro de pessoas: Sentinela (`employees`), Task Gifts (`profiles`, `departments`), Visão (`registered_persons`), People Hub, My Place e Match têm cadastro próprio (`Departamento_Pessoal_V3.md:529-532`; `Visao_V2.md:56-59`).
- Recrutamento: DP `/recrutamento` (5 etapas) × Match (12 etapas) — `Match.md:51-59`.
- PDI, 9-box, feedback 360, clima, eNPS, 1:1: DP × Task Gifts × People Hub (`Task_Gifts_V2.md:472-474`).
- Metas e premiação: DP `/premiacoes` × Task Gifts × Champions, sem ligação (`Departamento_Pessoal_V3.md:564`).

---

### Sentinela V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Monitoramento de produtividade e conduta por agente instalado no computador e no celular do colaborador (`Sentinela_V2.md:30-36`). Departamento dono: **não definido** ("a preencher"); na prática Gestão/Diretoria + TI (`:25`). |
| Telas de dashboard/BI/indicadores | `/dashboard` → KPIs; **os gráficos são constantes fixas no código** (`:82`, `:317`). `/analytics`, `/analytics/productivity`, `/analytics/applications`, `/analytics/trends` → produtividade por aplicativo e tendência; `productivity_logs` = 0 (`:102`). `/monitoring` → online/offline (`:85`). `/violations`, `/alerts` (`:108-109`). `/reports`, `/reports/scheduled`, `/reports/metrics` (`:123-124`). `/ai-analysis`, `/ai/recommendations`, `/ai/trends` → **não chamam modelo de IA; são regras e estatística** (`:126`). `/admin/ueba` → risco por comportamento, 0 scores (`:170`). `/admin/dispute-metrics` → contestações, 0 disputas (`:174`). `/admin/acknowledgment-report` → aceites de política (`:173`). `/admin/benchmarking`, `/admin/focus-time`, `/admin/process-mining` (`:154-157`). `/gamification` → ranking e conquistas, pontos = 0 (`:101`). |
| Tabelas, visões e eventos com indicador útil | Cobertura: `devices`, `agent_keys`, `employee_status`, `mobile_devices` (`:238`). Uso: `activity_logs`, `keystroke_logs`, `click_logs`, `productivity_logs`, `screen_captures`, `recording_sessions`, `file_transfers` (`:238`). Conduta: `security_violations` (colaborador, política, dispositivo, IP, local, ciência com IP/assinatura, `dispute_status`, notas de resolução), `violation_disputes`, `violation_rules`, `internet_access_rules`, `policy_acknowledgments`, `dlp_incidents`, `geofences`, `geofence_violations` (`:239`). Ponto: `time_entries`, `attendance_records`, `timesheets`, `work_schedules`, `overtime_requests` (`:240`). Risco: `user_risk_scores`, `risk_score_factors`, `behavioral_baselines` (`:241`). Espelhos: `colaboradores_espelho`, `empresas_espelho`, `fonte_sync_runs` (`:243`). Notificação: `slack_delivery_events`, `whatsapp_message_logs` (`:242`). |
| Painéis do Promo 360 que alimenta | **Sentinela (11):** todas as famílias. **Pessoas (10):** família 6 — tempo ativo no computador, períodos parados, buracos de registro. **Visão geral (1):** itens críticos. **Sistemas (13):** `health-check` (`:210`). |
| Estado de construção e de uso | **Dormente:** última escrita de negócio em 11/08/2026, 2 usuários, 8 funcionários, 52% das tabelas vazias (`:313`). Tabelas de coleta vazias em 16/08: `activity_logs` = 0, `productivity_logs` = 0, `keystroke_logs` = 0, bucket de prints vazio, 6 metadados de gravação sem mídia (`:84`, `:102`, `:110-111`, `:159`). Com dado: 15 violações, 10 transferências de arquivo, 6 dispositivos, 5 cercas e 10 violações de cerca, 42 batidas, 30 presenças (`:94-95`, `:108`, `:112`, `:114-115`). 0 regras de violação cadastradas (`:169`). Live view nunca usado (`:117`). Uso atual NÃO VERIFICADO (`:313`). |
| Como o painel poderia ler hoje | `mcp-query`: gateway SQL com cabeçalho secreto para automações internas, [REAL] (`:213`, `:274`). Webhooks de saída (`send-webhook`): 0 cadastrados (`:134`, `:284`). `siem-forwarder`: sem gatilho (`:226`). `/docs/api` [PARCIAL]; a função de gerar chave de API foi removida (`:133`, `:135`). `health-check` só para sinal de vida (`:210`). Inferência: não há leitura pronta de indicadores; o gateway SQL não é uma interface de indicador. |
| Dado sensível / restrição de saída | **Prints de tela a cada 5 minutos, teclas digitadas, gravação de sessão, visão ao vivo, área de transferência, geolocalização do celular** (`:31-36`). Violações e contestações nominais. Decisão Q18: print e gravação abrem no Sentinela, o painel só lista. Outros pontos: o OCR de prints vai a um serviço externo de IA (`:216`, `:285`); repositório **público**, com segredos ainda no histórico; `seed/` com nomes reais de colaboradores (`:320`). Há segredo em `PROMPT_CONTINUACAO_SENTINELA.md` no servidor (`:320`) — não copiado. |
| O que teria de ser construído nele | (1) Ligar `employees` ao cadastro do DP (`colaboradores_espelho`), hoje sem vínculo (`:298-299`, `:315`). (2) Agendar o espelho (`sync-fonte-externa` não tem cron — `:314`). (3) Campo de **gravidade** da violação — não encontrado no material. (4) Classificação "procedente / falso alarme / em apuração" com data e autor da análise — não encontrada; só existe o estado da contestação. (5) Sinal de vida e **versão** do agente por equipamento — versão não encontrada. (6) Desativar agente e cadastro no desligamento (`:306-307`). (7) Trilha de quem consultou os registros: `audit_logs` = 0 (`:143`). (8) Retenção com agendamento: `data-retention-enforcer` sem cron (`:202`). (9) Termo de ciência do **colaborador monitorado**, que não tem login no painel (`:260`). (10) Endpoint de indicadores agregados para o Promo 360. (11) Decidir e desligar o que não tiver base legal (teclas, prints contínuos) — "decisão do dono" (`:320`). |

**Fórmulas e definições que ele já calcula**
- Coleta do agente: print de tela a cada **5 minutos**, aplicativo ativo a cada **5 segundos**, teclas, tempo ocioso; bloqueio de USB e de Print Screen; DLP da área de transferência; vigia de transferência de arquivos (`:31-34`).
- Tipos de regra de violação: site bloqueado, palavra bloqueada, aplicativo bloqueado, extensão de arquivo bloqueada, **horário de trabalho** (`:248`).
- Ciclo da violação: gerada → gestor avisado (Slack, WhatsApp, e-mail) → colaborador notificado no PC e **dá ciência** (grava IP e assinatura) → pode **contestar** (`:247`).
- Contestação: `pending` → `under_review` → `approved` | `rejected` | `withdrawn`; fora do prazo, é escalada por rotina a cada **15 minutos** (`:205`, `:247`). O prazo do SLA em si não está no dossiê.
- Gravação de sessão: `recording` → `completed` | `failed` | `expired`; expiração por rotina horária (`:249`).
- Risco por pessoa (UEBA): `user_risk_scores` com `risk_score_factors` e linha de base comportamental (`:241`) — é o "pontuação aberta em componentes" que o painel pede (`11-sentinela.md:60`). Fórmula e pesos não descritos. 0 scores.
- Slack: MTTR e resumo semanal (`Sentinela_V2.md:223`).

**Responde pergunta em aberto**
- **Seção 6 — "classificação de alerta no Sentinela"**: parcial. Há tipo de regra (5 tipos, `:248`), ciência do colaborador e estado da contestação (`:239`, `:247`). **Gravidade (crítica/alta/média/baixa) e o veredito "procedente/falso alarme" da análise não aparecem no material.** A "taxa de violações derrubadas" do painel (`11-sentinela.md:36`) só sai hoje pela contestação aprovada.
- **Ponto legal "Captura de digitação e gravação de tela"**: confirmado pelo material — o agente captura tela, teclas, cliques e grava sessão (`Sentinela_V2.md:31-36`, `:196`). O próprio dossiê diz: "Monitorar teclas/tela exige base legal LGPD — decisão do dono" (`:320`).
- **Ponto legal "Termo de ciência"**: existe um mecanismo de aceite de política. `PolicyGate` obriga o aceite da política de monitoramento, mas é **fail-open** e fica no bloco de quem tem login no painel (`:63-64`); o colaborador monitorado **não tem login** (`:260`). Há página pública de políticas (`:74`), tabela `policy_acknowledgments` (`:239`), relatório de aceites (`:173`) e isenções de aceite (`:158`). Inferência: não há prova de que o monitorado assina antes de o agente coletar.
- **Ponto legal "Acesso fora do horário"**: existe o tipo de regra `work_hours` (`:248`).
- **Ponto legal "WhatsApp pessoal"**: inferência — print a cada 5 minutos, teclas e área de transferência capturam qualquer coisa aberta na tela, inclusive conta pessoal. O material não mostra filtro por aplicativo na coleta; há tela de "privacidade das capturas (borrar/pseudonimizar)" [PARCIAL] (`:155`) e de "políticas de monitoramento (o que coletar)" [REAL] (`:168`).
- **Ponto legal "Base legal do monitoramento"**: em aberto no próprio dossiê (`:320`).
- **Q27 (painel Sentinela)**: cobertura de agentes é viável em parte (dispositivos e chaves existem); o resto depende de dado que não existe hoje.
- **Q36 (previsões)**: `predict-anomaly` e `trend-forecasting` são regras, sem modelo (`:126`, `:197`).
- **Q41 (comparação entre pessoas)**: o sistema tem ranking de gamificação e "benchmarking setorial" (`:101`, `:156`).

**Dono de indicador duvidoso**
- Ponto/pontualidade: o Sentinela mantém um **segundo ponto** (`time-clock`, `attendance`, `timesheets`, escalas, cerca geográfica) que duplica o DP (`:55-57`). O dossiê pede: "decidir qual sistema é dono do ponto" (`:316`).
- Tempo no computador: Sentinela (único).
- Estágio: `ESTADO_ATUAL.md` de 16/08 e leitura de cron de 25/11 (`:8-9`).
- Custo de IA: não encontrado. O OCR usa um gateway externo de IA (`:216`).

**Gaps**
- Computadores com agente ativo "X de Y" (`11-sentinela.md:13`): o Y vem do DP ("total de equipamentos em uso" e "quem está ativo") — não há vínculo DP ↔ `employees` ↔ `devices` (`Sentinela_V2.md:298-299`).
- Agentes com versão desatualizada (`11-sentinela.md:15`): não encontrado.
- Agente desligado ou removido (`11-sentinela.md:17`): não encontrado como evento.
- Violações por gravidade (`11-sentinela.md:22`): gravidade não encontrada.
- Saída de arquivos em quantidade e MB por canal; bloqueadas × registradas (`11-sentinela.md:24-25`): existe `file_transfers` (10 linhas) e bloqueio de USB; volume e a marcação "bloqueada" não aparecem no material.
- Dispositivos desconhecidos (`11-sentinela.md:27`): não encontrado (o `notify-new-device` é de login no painel — `Sentinela_V2.md:215`).
- Tempo até a primeira análise e até o tratamento; violações não lidas (`11-sentinela.md:32-34`): carimbos de análise e leitura não aparecem no material.
- Aplicativos de trabalho × fora do trabalho por função (`11-sentinela.md:47`): `application_rules` existe, mas cargo é texto livre em `employees` (`Sentinela_V2.md:237`).
- Retenção contra o prazo da política (`11-sentinela.md:67`): prazo não encontrado; rotina sem agendamento (`Sentinela_V2.md:202`).
- Quem consultou os registros (`11-sentinela.md:68`): `audit_logs` = 0 (`Sentinela_V2.md:143`).
- Tempo ativo, ocioso, primeiro e último uso (`11-sentinela.md:44-46`; `10-pessoas.md:134`): tabelas vazias.

**Contradições**
- **Painel Pessoas × Sentinela real.** O painel diz que o tempo ativo "não registra o que foi digitado nem imagem de tela" (`10-pessoas.md:134`) e que "o Sentinela deve ficar em tempo ativo/parado e programa em uso, sem captura do que se digita e sem foto de tela contínua" (`10-pessoas.md:225`). O Sentinela registra teclas, print a cada 5 minutos, gravação de sessão e visão ao vivo (`Sentinela_V2.md:31-36`). O painel (23/12) é o mais recente; para valer, o Sentinela precisa ser reconfigurado. O próprio `MELHORIAS-E-DECISOES.md:210` já lista o ponto para o advogado.
- **"Sem produtividade %" × telas do Sentinela.** O Promo 360 proíbe percentual composto (`MELHORIAS-E-DECISOES.md:84`, `:183`); o Sentinela tem `/analytics/productivity`, gamificação com ranking e benchmarking (`Sentinela_V2.md:101-102`, `:156`). O painel não deve ler esses números. Decisão do Promo 360 é a mais recente.
- **Termo de ciência "Fonte: DP + Sentinela"** (`11-sentinela.md:64`): o aceite existe só no Sentinela e é fail-open (`Sentinela_V2.md:63-64`).
- **Alerta crítico "agente ativo em equipamento de pessoa sem termo assinado"** (`11-sentinela.md:90`): nada no material impede a coleta sem aceite.

**Insights e melhorias**
- **O que o diretor já recebia:** na V1 (fev/2026), um PDF diário por colaborador, com uso de internet e digitação classificados por IA, entregue por bot do Bitrix24 a **Joaquim e Abner** — análise às 19h, envio às 20h30 (`Sentinela_V2.md:37-40`, `:287`). Os PDFs estão no servidor do RH (`:39-40`). Estado atual do fluxo: NÃO VERIFICADO.
- **Alertas já entregues:** 504 eventos no Slack e 483 mensagens de WhatsApp até 11/08/2026 (`:280-281`); resumo semanal no Slack às segundas (`:223`, `:231-233`). O WhatsApp do Sentinela sai por Meta ou Evolution direto, **não pelo Zapp** (`:281`).
- Ciência do colaborador em cada violação, com IP e assinatura (`:239`, `:247`) — o painel não prevê "violações sem ciência do colaborador".
- Cerca geográfica e celular corporativo (`:115`, `:186`) — o painel prevê "equipamento fora da área permitida" (`11-sentinela.md:28`); o dado existe (5 cercas, 10 violações).
- Pedidos do titular (DSAR) têm tela no Sentinela (`Sentinela_V2.md:163`); o painel aponta a fonte como DP (`11-sentinela.md:69`).
- Custódia da prova (`/admin/forensics`) e verificação pública de relatório assinado (`Sentinela_V2.md:73`, `:153`).
- Indicador novo sugerido (inferência): "espelho do DP atualizado há quanto tempo" (`fonte_sync_runs`, `:243`, `:251`) — entra no painel Sistemas como ligação entre sistemas.

**Sobreposição**
- Ponto e escalas: Sentinela × DP (`:55-57`).
- Cadastro de funcionários e departamentos: Sentinela × DP (`:54-55`, `:315`).
- Cerca geográfica: Sentinela × DP (`PontoGeofencingPainel` — `:57`).
- "Produtividade": Sentinela (por aplicativo) × Visão (por câmera — `Visao_V2.md:149`) × Task Gifts (por tarefa pontuada).
- Presença: Sentinela `attendance` × Visão jornada × DP ponto.

---

### Visão V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Videomonitoramento com IA: câmeras, reconhecimento facial, placas, EPI, alarmes, gravações, e um módulo "Gestão" que mede colaboradores pelas câmeras (`Visao_V2.md:8-14`, `:41-48`). **Não é painel de diretoria** e não lê nenhum outro sistema (`:50-55`). Departamento dono: "a preencher"; na prática segurança patrimonial / diretoria — NÃO VERIFICADO (`:29`). |
| Telas de dashboard/BI/indicadores | `/dashboard` → câmeras, alertas, regras, [REAL] (`:104`). `/cameras/frota` → saúde das câmeras, [REAL] (`:107`). `/event-alerts` → abrir/reconhecer/resolver, [REAL] (`:113`). `/eventos/fora-de-area`, `/eventos/noturnos` [REAL] (`:114-115`). `/relatorio-semanal` [REAL] (`:117`). `/reports` [REAL] (`:131`). `/journey-reports` → entrada/saída por zona e pontualidade, [REAL] desde 02/12 (`:151`). `/collaborator-flow` → ocupação por zona, [REAL] desde 02/12 (`:152`). `/recognition-analytics` [REAL] (`:135`). `/operations` [REAL] (`:156`). **Com número inventado:** `/analytics` usa `Math.random()` nas séries (`:124`); `/heatmap` mostra 100 pontos aleatórios (`:130`); `/license-plate` grava placa aleatória se a IA falha (`:129`); `/behavior-detection` sorteia câmera e usa mock no erro (`:150`); `/goals-alerts` mostra **8 colaboradores fictícios** quando não há cadastro (`:153`); `/productivity` está **sempre vazia** porque a tabela base não existe (`:149`). Um seed de demonstração chegou a inserir 87.433 câmeras e ~24 mil alertas falsos, limpos em 02/12 (`:81-84`). |
| Tabelas, visões e eventos com indicador útil | `cameras` (`camera_status` online/warning/alert/offline — `:266`, `:291`), `stream_health_checks` (`:186`), `alerts` (tipo, gravidade, `is_read`, `is_test` — `:267`), `event_alerts` (open/acknowledged/resolved/dismissed + `alarm_resolution_code` — `:268`, `:294-296`), `zones`, `zone_events` (enter/exit — `:269`), `registered_persons` (departamento e função em texto livre, `face_encoding`, `allowed_cameras`, `access_schedule`, `last_seen_at` — `:270`), `recognition_logs` (`:271`), `registered_plates`, `plate_detections` (`:272`), `ppe_zones`, `ppe_violations` (`:273`), `panic_events` (`:274`), `rules`, `rule_executions` (`:275`), `evidence_exports` (`:276`), `site_plans` (`:279`), `video_clips`, `media_assets` (camada hot/warm/cold — `:280`). Tipos de evento de câmera: `zone_entry`, `zone_exit`, `loitering`, `tampering`, `offline`, `ppe_violation`, `panic` (`:300-301`). |
| Painéis do Promo 360 que alimenta | **Visão (12):** todas as famílias. **Pessoas (10):** família 6 — presença no posto, tempo fora, ausência longa, linha do dia. **Estoque (6) e Logística (8):** só se "conferência de carga em vídeo" for construída (hoje não há ligação — `:382-385`). **Sistemas (13):** `health`, `metrics-prometheus` (`:252-254`). |
| Estado de construção e de uso | Auditoria do próprio repositório: **20,7% pronto** (55 de 266 itens), piso ~10% (`:31`). Uso real: **1 perfil** e 2 papéis em 16/08 (`:30`). 12 pessoas digitadas à mão (`:133`). 35 câmeras, 19 após a limpeza do seed (`:266`). **Nenhuma mídia guardada:** 0 de 10 buckets com objeto, `video_clips` vazia (`:120`, `:280`, `:398`). Credenciais de Telegram e e-mail ausentes em produção; WhatsApp sem configuração (`:350-352`, `:399`). 397 migrations no repositório × 3 registradas (`:28`, `:401`). "Uso real pela Promo não comprovado" (`:83-84`). |
| Como o painel poderia ler hoje | `public-api` v1 (`/v1/cameras`, `/v1/events`, `/v1/alerts`, `/v1/panic`), com OpenAPI e SDK — [PARCIAL], sem consumidor, e a documentação ainda aponta para o servidor antigo (`:249`, `:355`). `metrics-prometheus` para métricas (`:252`). Webhook `alert.created` com HMAC: [PLANEJADO] (`:353`). `health` público (`:254`). É o único dos seis com API de eventos desenhada. |
| Dado sensível / restrição de saída | **Assinatura facial** (`face_encoding`) e fotos de rosto (`:270`); vídeo e clipes; placas; documento das pessoas cadastradas. Decisão Q18: imagem e vídeo abrem no Visão. Pontos de atenção: a IA de visão roda em provedores externos (`:216-217`, `:359-360`) — inferência: imagem de rosto sai da empresa para ser analisada; cadastro de usuário é **aberto** por e-mail e senha (`:318-319`); repositório **público** (`:23`); produto desenhado como SaaS multi-empresa com página de preços (`:33-35`). |
| O que teria de ser construído nele | (1) Receber colaboradores, cargos e departamentos do DP — "não existe e não está planejado em nenhum doc encontrado" (`:404-406`). (2) Entidade **posto de trabalho** ligada a zona, câmera e dono do posto — não encontrada. (3) Regras do tempo fora (ignorar até 5 minutos, descontar almoço e pausas, outra zona prevista) — não encontradas. (4) Tipo de zona "sem medição" e bloqueio de câmera em banheiro e vestiário — não encontrado. (5) Prazo de guarda do vídeo e indicador "dias disponíveis × exigidos" — prazo não encontrado; `run-retention` sem chamador (`:242`). (6) Guardar mídia de fato (`:398`). (7) Fonte de atividade para `/productivity` (`:391-392`) — ou retirar a tela, por regra do Promo 360. (8) Credenciais de aviso em produção (`:399`). (9) Corrigir a documentação da API e publicar os eventos que o painel precisa. (10) Trocar as séries aleatórias por dado real em `/analytics` e `/heatmap`. (11) Classificar alertas na rotina (`/evaluation` é [PARCIAL] — `:118`). |

**Fórmulas e definições que ele já calcula**
- **Ocupação da zona = entradas − saídas** (`/collaborator-flow`, `:152`). É a "pessoas por zona agora" do painel (`12-visao.md:54`), sem identificar ninguém.
- Jornada por câmera: entrada e saída por zona e **pontualidade**, a partir de `registered_persons`, `recognition_logs`, `zone_events` e `zones` (`Visao_V2.md:151`). A regra de pontualidade (tolerância) não está no dossiê.
- Estado da câmera: online → warning → alert → offline, por sonda automática (`:291-292`).
- Alerta de evento: open → acknowledged → resolved | dismissed; código de resolução: `incident_confirmed`, `handled_on_site`, `no_action_needed`, **`false_positive`**, `duplicate`, **`test`** (`:294-296`).
- Revisão de detecção: `true_positive`, `false_positive`, `false_negative`, `uncertain` (`:304`).
- Gravidade: low, medium, high, critical (`:303`).
- Tipos de alerta: security, safety, operations, access, analytics, **absence**, agglomeration, anomaly, **panic**, arm_disarm, scene_change, **camera_offline**, recurrent_vehicle, qr_code_event (`:298-299`).
- Lista da pessoa: whitelist, blacklist, vip, **employee, visitor, contractor**, unknown (`:305-306`).
- Guarda em camadas: quente → morna → fria, por rotina a cada 15 minutos (`:308-309`).
- Metas comportamentais da tela `/goals-alerts`: "Tempo produtivo mínimo, **Máx. pausas por turno**, Pontualidade, Tempo ocioso, Permanência em zona produtiva, Detecções comportamentais" (`:64-66`). Sem fonte de dado (`:153`).

**Responde pergunta em aberto**
- **Seção 6 — "classificação de alerta no Visão"**: **sim, os campos existem** (`alarm_resolution_code` com `false_positive` e `test`; `event_review_verdict`; gravidade — `:294-304`). A rotina de classificar é que não está em uso (`:118`).
- **Seção 6 — "quantas câmeras enxergam cada posto individual"**: **não encontrado.** O material tem câmeras, zonas e planta baixa (`:119`, `:162`, `:279`), mas não tem "posto" nem contagem de câmeras por posto.
- **Q43 (regras do tempo fora — "vem do Visão")**: **o Visão não tem essas regras.** Tem eventos de entrada e saída de zona (`:269`) e uma tela de pessoas fora da área permitida (`:114`). O limite de 5 minutos, o desconto de almoço e a zona alternativa por função precisam ser construídos.
- **Q49 (tempo fora por pessoa, por posto e por departamento)**: por departamento/zona é viável sem identificar (ocupação por zona). Por posto: falta a entidade posto. Por pessoa: exige reconhecimento facial, que existe em código (`:127`, `:211-212`) com 12 pessoas e 250 registros (`:270-271`).
- **Ponto legal "Reconhecimento facial"**: o Visão guarda assinatura facial e envia imagem a provedor externo de IA (`:216-217`, `:270`). Reforça a necessidade do advogado antes de ligar (`MELHORIAS-E-DECISOES.md:206`).
- **Ponto legal "Tempo fora do setor" e banheiro/vestiário**: o material **não tem** regra, tipo de zona nem bloqueio. A meta "Máx. pausas por turno" (`Visao_V2.md:64-66`) é justamente o tipo de controle que o painel aponta como risco (`12-visao.md:143`).
- **Q27 (painel Visão)**: saúde das câmeras, incidentes, pânico, EPI e ocupação por zona têm tabela; retenção, disco e conferência de carga não têm dado.
- **Q11 / dúvida "Gestão → Visão"**: o dossiê registra a decisão pendente — "ou o Visão ganha um módulo de gestão empresarial, ou a pasta Gestão aponta para outro sistema" (`Visao_V2.md:407-410`). O Promo 360 separado (Q11, 23/12) resolve isso.
- **Q24, Q25, Q45 e donos de indicador** — os processos da empresa guardados na pasta do Visão respondem em parte; ver "Processos da empresa" logo abaixo.

**Dono de indicador duvidoso**
- Ponto/pontualidade: o Visão "não controla ponto/folha… mede presença por câmera, mas não emite ponto" (`:60-61`). Presença por câmera como insumo do ponto do DP é só inferência do dossiê (`:382-385`).
- Presença no posto e tempo fora: Visão (único).
- Estágio: `ESTADO_ATUAL.md` e `docs/estado/` do próprio repositório (`:31`, `:80-84`).
- Custo de IA: não encontrado. Provedores listados (`:216-217`, `:359-361`).

**Gaps**
- Gravação funcionando; dias de gravação × exigidos; espaço em disco (`12-visao.md:15-17`): 0 mídia guardada; prazo e disco não encontrados.
- Áreas sem cobertura (`12-visao.md:18`): há planta baixa com câmeras; a marcação "área que deve ter câmera" não aparece.
- Tempo até consertar câmera (`12-visao.md:19`): histórico de saúde existe; indicador não descrito.
- Doca ou portão aberto; saída de emergência obstruída; quedas (`12-visao.md:38`, `:47-48`): não encontrados.
- Cargas com conferência em vídeo (`12-visao.md:39`): sem ligação com Loggi ou Estoki (`Visao_V2.md:345`, `:382-385`).
- Veículos e placas contra a lista de transportadoras do Singu (`12-visao.md:35`): placas existem (15 cadastradas, 100 leituras); ligação com o Singu não existe (`Visao_V2.md:272`, `:345`).
- Pessoas por zona "contra o esperado" e presença dividida pela jornada (`12-visao.md:54-55`): dependem de escala e ponto do DP — sem ligação.
- Identificações corrigidas (`12-visao.md:67`): não encontrado.
- Presença no posto, tempo fora, ausência longa (`10-pessoas.md:135-137`): sem posto, sem regra, sem cadastro vindo do DP.

**Contradições**
- **Q43 diz "vem do Visão"** (23/12) × dossiê (06/12): o Visão não tem a regra. A decisão é a mais recente; vira tarefa para o Visão.
- **"Sem percentual composto" e "tempo fora sem alerta automático por pessoa"** (`MELHORIAS-E-DECISOES.md:84`, `:171`) × telas `/productivity` e `/goals-alerts` do Visão, com metas de "tempo produtivo", "máx. pausas por turno" e "tempo ocioso" por colaborador (`Visao_V2.md:64-66`, `:149`, `:153`). O Promo 360 é o mais recente; o painel não deve ler essas telas.
- **Painel Visão cita "Fonte: Visão + DP / Singu / Loggi / Estoki"** em vários indicadores (`12-visao.md:33-39`, `:54-60`) × "não há uma linha de código que leia dados" de outro sistema (`Visao_V2.md:11-14`, `:344-345`).
- **Q49 — "posto atribuído a cada colaborador"**: não há posto em nenhum dos seis sistemas. O DP tem `locais_trabalho` e `lotacoes` (5 locais fictícios — `Departamento_Pessoal_V3.md:227`, `:413`); o Visão tem zonas.

**Insights e melhorias**
- **O que o diretor já tinha desenhado:** relatório de jornada enviado por Telegram (`Visao_V2.md:151`, `:350`) e relatório semanal consolidado (`:117`). Credencial ausente: não chegava (`:399`).
- Indicadores que o Visão tem e o painel não prevê: **alertas noturnos suspeitos** (`:115`), **pessoas fora da área permitida** por pessoa (`:114`), **veículo recorrente** e evento de QR code (`:299`), **registro probatório** com cadeia de custódia — quantas evidências foram seladas (`:164`, `:276`), **consumo de banda** e saúde dos streams (`:147-148`), cobertura do cofre de credenciais das câmeras (`:230`).
- Pânico de teste × real já tem campo (`is_test` e código `test` — `:267`, `:296`): o indicador do painel (`12-visao.md:46`) é viável.
- Ponto de contato pensado pelo dossiê: placa do veículo da transportadora na expedição e câmera na triagem de São Paulo (`Visao_V2.md:382-385`).
- O plano "Bitrix24 — Vision360º" (centralizar tudo no Bitrix, com Power BI como "plano 2 se o Grafana não funcionar") é o antecessor da ideia do Promo 360 e ficou só no papel (`:69-74`).
- O dono pesquisou em 2025 monitorar produtividade por câmera (`:46-48`).

**Sobreposição**
- Pontualidade: Visão (por câmera) × DP (ponto) × Sentinela (`time-clock`) × Task Gifts (check-in gamificado).
- Cadastro de pessoas: `registered_persons` × DP (`Visao_V2.md:56-59`, `:404`).
- "Produtividade" e "tempo ocioso": Visão × Sentinela.
- Avisos por WhatsApp: Visão e Sentinela usam Evolution direto, fora do Zapp (`Visao_V2.md:352`; `Sentinela_V2.md:281`).

**Processos da empresa guardados na pasta do Visão** (`Visao_V2.md:450-693`) — servem a outros painéis
- **KPIs que a empresa já escreveu** (Processo de Orçamento v1.4, nov/2025 — o mais recente): criação do layout em 15 a 30 minutos; 1º layout em 24 a 48 horas; aprovação na 1ª versão acima de 60%; aprovação técnica acima de 70%; menos de 3 ciclos de revisão; conversão acima de 30%; aprovação financeira acima de 80%; ciclo total de 5 a 7 dias (`:506-507`). Padrão do designer: 15 minutos (`:500-501`).
- Regras do Comercial: prazo padrão de entrega **21 a 30 dias**; pedido com prazo curto precisa de autorização de Vanessa ou Joaquim; amostra só com aprovação do Joaquim (`:514-516`).
- Regras do Financeiro: cliente novo paga **30% de entrada**; cobrança 30 dias após a entrega (45 para alguns clientes grandes); 1ª compra passa por análise de crédito (`:503-504`, `:620-622`). Fabricados: 50% na contratação, com aprovação do gestor administrativo (`:551-553`).
- **Revisões de layout (dono no legado):** etapas `CORREÇÃO - LAYOUT` e `REVISÃO - LAYOUT` no Bitrix24, com o Coordenador de Criação de Artes e o Executivo de Vendas (`:500-502`). O material não cita o Gifts.
- **Data do evento do cliente:** o pedido tem o campo "material de evento" e "data de entrega" com prioridade automática (`:641-643`); o pedido chega a Compras dizendo "se é evento" (`:546-547`). **Uma data do evento separada não aparece.**
- **Causa do erro de gravação:** o processo "Problema com produto gravado" começa pelo "motivo" e segue com Logística levando a peça e o acompanhamento do retrabalho (`:560`); Compras aprova a 1ª peça (`:556-557`). Dono no legado: o processo de Compras/Logística (`:551`). Onde o motivo fica registrado: não encontrado.
- **Tempo padrão por técnica de gravação:** não encontrado. Lista de técnicas: laser claro/escuro, rotativo, digital UV, DTF, CO2, silk, silk cilíndrico, tampografia, adesivo resinado (`:554-555`).
- **Frete (Q45/Q46):** o legado descreve transportadoras, ônibus, aéreo e motorista de aplicativo (Lalamove) para coletas em São Paulo (`:596-602`); conferência do **DACTE × cotação** e planilha de fretes (`:608-610`); NF "com frete se o cliente paga" (`:622`). **Nenhuma menção a veículo próprio nem a registro de saídas.** Inferência: o "frete interno" pode não existir como veículo próprio no processo documentado; confirmar com o dono.
- **Q47 (piso de margem) e Q48 (rateio do frete):** não encontrados. A única fórmula: preço = (produto + gravação) × margem (`:490`).
- **Atraso de tarefa — régua do dono:** vence hoje (alerta ao coordenador) → vencido 1 dia (alerta) → atrasado 2 dias → risco iminente 3 dias → 10, 15 e 30 dias (alerta ao coordenador e à direção) (`:655-658`; `Task_Gifts_V2.md:339-343`). O painel usa só "tarefa atrasada há mais de 5 dias" (`10-pessoas.md:178`).
- Etiquetas de tarefa: Urgente, Alta prioridade, Atrasado, **Evento** (`Visao_V2.md:658`).
- Status da Ordem de Serviço, 13 passos, de "Aguardando Aprovação - Financeiro" a "Finalizado/Cancelado" (`:644-649`) — insumo para a jornada do pedido na Visão geral.
- 17 departamentos em 2026 (`:637-640`) e os 2 polos (`:635-636`).
- Hoje a coordenação real roda em grupos de WhatsApp, etapas do Bitrix e planilhas (`:682-686`).

---

### People Hub V2 e My Place V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | People Hub: desenvolvimento de pessoas (avaliação, OKR, 1:1, PDI, feedback, reconhecimento, sucessão, clima, treinamento). My Place: autoatendimento do colaborador (ponto, férias, holerite, solicitações, atestados, chamados, reservas) — `People_Hub_V2.md:13`. Departamento: Departamento Pessoal e RH, que os "absorveu" no papel (`:25`). |
| Telas de dashboard/BI/indicadores | People Hub: `/dashboard`, `/analytics` (People Analytics), `/relatorios/desenvolvimento` (`:59`, `:64`, `:73`). My Place: `/bi`, `/admin/relatorios` (`:132`, `:134`). O material não descreve fórmulas nem aponta número inventado nessas telas. |
| Tabelas, visões e eventos com indicador útil | People Hub: `one_on_ones`, `one_on_one_actions`, `objectives`, `key_results`, `evaluations`, `nine_box_placements`, `recognitions`, `climate_surveys`, `trainings`, `absences`, `time_entries`, `time_records`, `assets`, `asset_assignments`, `disciplinary_records`, `vacancies` (`:101-115`). My Place: solicitações e aprovações em `/admin/aprovacoes`; `/atestados`, `/chamados`, `/patrimonio` (`:128-134`, `:161`). |
| Painéis do Promo 360 que alimenta | **Nenhum diretamente.** O que serviria ao painel Pessoas (1:1, atestado enviado pelo colaborador, patrimônio, chamados) está aqui e não no DP. |
| Estado de construção e de uso | People Hub: 80,7% implementado em 16/08, mas automações paradas (crons apontavam para outro projeto; 7 de 12 funções sem chamador — `:22`, `:92-95`). Os dois repositórios ativos, os dois apps no ar em 06/12 (`:30`). **Nenhum código portado ao DP** (`:27-29`). Uso com dado real: **NÃO VERIFICADO**; o dono não respondeu se alguém usa (`:32`, `:174`). Sem backup local dos bancos (`:286`). |
| Como o painel poderia ler hoje | People Hub tem `public-api` com token (rotas `employees`, `vacancies`, `departments`) — "o único dos três sistemas de RH com API de leitura para terceiros"; chamador desconhecido (`:45-46`). Webhooks de saída nos dois (`:182-183`). My Place: `bi-export` (`:140`). Inferência: não usar como fonte; servem de molde do que o DP precisa oferecer. |
| Dado sensível / restrição de saída | Folha, remuneração variável, registros disciplinares, dependentes, atestados, empréstimos (`:112-114`, `:129-130`). Registro no material: uma chave de serviço do My Place vazou e a rotação é NÃO VERIFICADA (`:187`) — valor não copiado. |
| O que teria de ser construído nele | Nada neles. O destino é o DP. Levar ao DP antes de arquivar: 1:1, sucessão, plano de carreira, banco de talentos, reconhecimento, patrimônio, reserva de salas, **chamados**, banco de ideias, **API pública de leitura**, análise de sentimento (`:263-275`). |

**Responde pergunta em aberto**
- **Dono de "chamados de TI"**: o único lugar com chamados é o My Place (`/chamados`), **não absorvido** pelo DP (`:132`, `:247`). Equivalente legado: Tarefas/Helpdesk do Bitrix, que vai sair (`:299`, `:305`). Hoje, sem dono.
- **Motivo do atestado**: o My Place tem `/atestados` para o colaborador (`:130`); o DP cobre só em parte (`:220`). O conteúdo do motivo não está descrito.
- **Q28 (estágio)**: "absorvidos" no papel, no ar na prática.

**Gaps**
- Conversas de retorno com o gestor (`10-pessoas.md:49`): existe no People Hub (`one_on_ones`) e no Task Gifts (`checkins`), não no DP (`People_Hub_V2.md:233`).
- Documentos pendentes / entrega de equipamento (`10-pessoas.md:38`): patrimônio com o colaborador não foi absorvido (`People_Hub_V2.md:242`).

**Insights e melhorias**
- Indicadores que o People Hub já avisava: lembrete de 1:1, prazo de treinamento, alerta de remuneração, lembrete e "insights" de ponto (`:87-88`).
- Reconhecimento/kudos e banco de ideias não têm lugar no painel Pessoas nem no DP (`:237`, `:248`).
- Indicador para o painel Sistemas (inferência): "sistemas declarados absorvidos e ainda no ar" — 2 apps, 2 bancos, 1 chave exposta (`:30`, `:187`).

**Sobreposição**
- Ponto: People Hub `/ponto` e My Place `/ponto` × DP (`:217`).
- Avaliação, 9-box, OKR, PDI, feedback, clima: People Hub × DP × Task Gifts (`:228-232`).
- Recrutamento: People Hub (`vacancies`) × DP × Match (`:239`).

---

### Task Gifts V2

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Gamificação, aprendizagem e gestão de pessoas (XP, moedas, jogos, loja de prêmios, trilhas, clima, PDI, campanhas). **Não é gerenciador de tarefas**, apesar do nome (`Task_Gifts_V2.md:33-43`). Departamento dono: "a preencher"; natural seria Gestão/RH (`:25`). |
| Telas de dashboard/BI/indicadores | **`/executivo`** (só admin) → "KPIs de pessoas", [PARCIAL]: **a "economia" em reais é calculada como taxa de conclusão de treinamento × 500** — número fabricado (`:165`). O dossiê não lista os demais KPIs nem suas fórmulas: não encontrado. `/bi` → tendências **fixas** na auditoria de 08/2026 (`:164`). `/reports` → **fórmulas fictícias** na auditoria de 08/2026, correção NÃO VERIFICADA (`:163`). `/analytics` [REAL] (`:166`). `/manager` → equipe, competências, missões, com dado real desde o PR #118 (`:161`). `/estatisticas` (`:93`). `/admin/webhooks/executive` e `/admin/executive-report` são de saúde técnica, não de pessoas (`:181`, `:192`). |
| Tabelas, visões e eventos com indicador útil | `task_scores` (status pending/on_time/late/rejected/rework, atraso, retrabalho, penalidade — `:205`, `:320`), `position_task_templates`, `penalty_rules`, `external_tasks` (`:204`, `:207`, `:209`); `goals`, `checkins`, `development_plans`, `feedback_requests`, `climate_surveys`, `enps_surveys`, `opinions`, `action_plans` (`:300-302`); `attendance_records`, `attendance_streaks` (`:302`); `sales_campaigns`, `campaign_participants` (`:303-304`); `shop_purchases` (`:296`). Eventos de saída sugeridos e **nunca disparados**: `task.completed`, `task.overdue`, `attendance.check_in`, `quest.completed`, `kudos.given` (`:390`). |
| Painéis do Promo 360 que alimenta | **Nenhum hoje.** Candidatos, se a decisão for usar: Pessoas (10) — clima/eNPS, treinamento concluído, 1:1 feitos. **Tarefas delegadas não vêm daqui:** o painel aponta "promo-tarefas" (`10-pessoas.md:57-62`), que é outro sistema, fora dos meus arquivos. |
| Estado de construção e de uso | **Ninguém usa.** ~8 perfis, 4 departamentos, `task_scores` = 0, `team_members` = 0, 1 resgate na loja, 5 campanhas (`Task_Gifts_V2.md:27`). "Nenhum usuário final jamais usou o sistema" (`:27`). Motor de tarefas sem tela e sem fonte: 5 hooks sem consumidor (`:205`, `:441-444`). |
| Como o painel poderia ler hoje | **Nada.** As portas de entrada e a API externa foram apagadas em 13/11/2026 (`:55-57`, `:376`). Webhooks de saída existem só para teste; 0 assinaturas, 0 entregas (`:390`). Sobrou no banco a função de ranking e estatística por API, sem porta (`:376`). |
| Dado sensível / restrição de saída | Opiniões anônimas e clima (regra de **anonimato mínimo de 5 respondentes** — `:152`), feedback 360, 9-box, PDI, previsão de saída por colaborador (`churn-prediction` — `:254`), mapa de riscos psicossociais NR-1 (`:154`). O dossiê aponta incidente aberto de credencial exposta (`:461-463`) — não detalhado aqui. Repositório **público** (`:18`). |
| O que teria de ser construído nele | Antes de tudo, **decisão do dono**: o plano registra "não usar" e a continuidade está em aberto (`:45-52`, `:480-482`). Se continuar: (1) receber pessoas do DP (`:448-449`); (2) fonte de tarefas e tela do colaborador (`:441-444`); (3) emissor real dos eventos (`:445-446`); (4) retirar os números fictícios de `/executivo`, `/bi`, `/reports` (`:451-452`). |

**Fórmulas e definições que ele já calcula**
- Tarefa pontuada: `pending` → `on_time` | `late` | `rejected` | `rework`; a conclusão calcula o atraso e aplica a penalidade; `rework` soma no contador de retrabalho (`:320`). É a mesma definição de "tarefas no prazo" e "retrabalho" do painel (`10-pessoas.md:58`, `:61`) — candidata a reuso de conceito.
- Modelo de tarefa por cargo: frequência diária/semanal/mensal, prioridade low/medium/high/critical, duração, prazo em horas, pontos, penalidade por atraso e por retrabalho (`Task_Gifts_V2.md:204`).
- Regras de penalidade: atraso, retrabalho, incompleto, qualidade; fixa ou percentual; com escalonamento (`:207`).
- Ponto gamificado: pontos por pontualidade e por sequência de dias (`:102`). **Não é ponto legal** (`:62`).
- Campanha de vendas: meta global e individual em reais, rateio em pontos por unidade (`:229-232`); resultado entra por planilha enviada pelo admin (`:233-237`).
- Resgate: pendente → aprovado → entregue, com **aprovação dupla** quando o risco é alto (`:215-220`).
- Diagnóstico de clima: só mostra com 5 ou mais respondentes (`:152`).
- Pergunta do dia: orçamento mensal padrão de 20.000 moedas (`:134`).

**Responde pergunta em aberto**
- **Q40 (como medir produtividade)**: o desenho original do dono era "tarefas atrasadas consomem pontos diariamente" (`:39-41`). Nunca foi ligado.
- **Q41 (comparação entre pessoas)**: o sistema é feito de ranking, ligas, duelos e "guerra de departamentos" (`:120-130`). O Promo 360 decidiu "sem lista do melhor ao pior" (`10-pessoas.md:7`). A gamificação de vendas foi atribuída ao Champions (decisão D24 — `Task_Gifts_V2.md:50-51`).
- **Q42 (cruzamento com tarefas delegadas)**: tarefas **não** saem do Task Gifts. O plano decidiu que tarefas de robô viram estado dentro do sistema dono (Finance, Lalamove…) e que o Task Gifts não vira caixa de aprovações (`:45-50`).
- **Q36 (previsões)**: há previsão de saída por colaborador por IA (`:254`), sem dado.
- **Q28 (estágio)**: sem uso; decisão de continuidade em aberto.
- **Custo de IA por sistema**: não encontrado. Seis funções usam um provedor pago de IA (`:251-267`, `:399`).

**Dono de indicador duvidoso**
- Tarefas delegadas: não é o Task Gifts (`:33`, `:196`).
- Metas e ranking de vendedor: Champions (D24, `:50-51`); o módulo `/campanhas` é sobreposição direta (`:468-471`).
- Ponto: não é dele (`:62`).

**Gaps**
- Qualquer indicador do painel que dependesse dele: 0 tarefas, 0 membros de equipe (`:27`).
- Remuneração variável: planejada e inexistente no código (`:433-434`).

**Contradições**
- **Painel Pessoas — "Tarefa atrasada há mais de 5 dias"** (`10-pessoas.md:178`) × régua escrita pelo dono: alerta ao coordenador no dia do vencimento e com 1 dia de atraso; "risco iminente — liderança intervir" com 3 dias; direção avisada a partir de 2 dias (`Task_Gifts_V2.md:339-343`). As planilhas são anteriores e não têm data; o painel é de 23/12. Vale perguntar ao dono qual régua quer.
- **"Sem lista do melhor ao pior" e "sem percentual composto"** × a razão de existir do Task Gifts (ranking, XP, ligas). Promo 360 é o mais recente; o painel não lê ranking.

**Insights e melhorias**
- **Régua de atraso em 14 degraus** e o resumo "paradas · em execução · concluídas · pendências" (`:339-344`): pronto para virar recorte de tarefas no painel Pessoas.
- Etiqueta **"Evento"** em tarefa (`:345`): casa com os indicadores de evento com data do Comercial e da Logística.
- Anonimato mínimo de 5 respondentes (`:152`): regra útil para qualquer recorte do Promo 360 em setor pequeno (o painel já alerta que percentual engana em equipe pequena — `10-pessoas.md:234`).
- Riscos psicossociais NR-1 e eNPS (`Task_Gifts_V2.md:150-154`): o painel Pessoas não prevê clima, eNPS nem NR-1.
- Loja de prêmios sem ligação com Compras e Financeiro (`:450`): custo de premiação fica invisível.
- Campo "REMUNERAÇÃO VARIÁVEL - TASK GIFTS R$" no Bitrix de recrutamento (`:496-498`): a remuneração variável fazia parte da proposta ao candidato.

**Sobreposição**
- Campanhas de venda: Task Gifts × Champions (`:468-471`).
- PDI, 9-box, 360, clima, eNPS, NR-1, 1:1, cargos: Task Gifts × DP × People Hub (`:472-474`).
- Trilhas e certificados: Task Gifts × Multiplixe (`:477-478`).
- Ponto: mais um "ponto" (`:102`).

---

### Match

| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Recrutamento e seleção (ATS): vagas, candidaturas, triagem por IA, funil de 12 etapas, provas, 14 avaliações comportamentais, proposta com assinatura (`Match.md:36-42`). Departamento dono: "a preencher"; funcionalmente RH (`:27`). |
| Telas de dashboard/BI/indicadores | `/` → KPIs, funil, vagas urgentes, ações pendentes, agenda do dia (8 consultas reais na auditoria de mar/2026 — `:97`). `/relatorios`, `/analytics-basico`, `/analytics` → funil, **tempo por etapa**, fontes de candidato (`:115`). `/vagas/:vagaId/ranking` → candidatos por nota (`:99`). `/gamification` dos recrutadores [PARCIAL] (`:114`). O material não aponta número inventado. Tudo conferido em cópia de set/2026; o que mudou depois é NÃO VERIFICADO (`:3-12`). |
| Tabelas, visões e eventos com indicador útil | `vagas` (status, prioridade, departamento, gestor, recrutador), `processos_seletivos` (etapa atual, **dias na etapa**, nota), `historico_etapas`, `candidaturas`, `entrevistas`, `match_scores`, `indicacoes` (`:156-157`). Fonte do candidato: linkedin, site, indicacao, portal, headhunter, outro (`:168`). |
| Painéis do Promo 360 que alimenta | **Pessoas (10):** "tempo para preencher vaga" e "vagas abertas hoje e há quantos dias" (`10-pessoas.md:31`) — o painel aponta o DP como fonte. |
| Estado de construção e de uso | Sem clone local; lido de cópia do servidor (`Match.md:3-7`). Uso em produção: **NÃO VERIFICADO para tudo** (`:12`). Saída do Lovable incompleta em set/2026 (`:217`). Integrações com sites de vagas e calendários só na tela (`:186`, `:195`). |
| Como o painel poderia ler hoje | `health` público para sinal de vida (`:148`). Nenhuma API de indicador descrita. Sem ligação com DP, Sentinela ou Bitrix (`:187`). |
| Dado sensível / restrição de saída | Currículos, notas de triagem por IA (0 a 100), perfis comportamentais (DISC e outros), dados de candidatos externos (`:104`, `:108`, `:129`). Inferência: nota automática de candidato é decisão automatizada — mesmo cuidado do art. 20 da LGPD citado no painel (`10-pessoas.md:221`). Registro de chave exposta e removida; rotação NÃO VERIFICADA (`Match.md:217`). |
| O que teria de ser construído nele | Primeiro, a decisão do dono: Match ou o recrutamento do DP (`:214`). Se o Match ficar: (1) evento "candidato contratado → nova admissão no DP" (`:215`); (2) evento de vaga aberta e de vaga preenchida com datas; (3) clone local e estado da `main` verificado (`:216`). |

**Fórmulas e definições que ele já calcula**
- Vaga: rascunho → aguardando_aprovacao → aprovada → publicada → em_selecao → pausada | encerrada | cancelada (`:165`).
- Funil: novo → em_triagem → pre_selecao → entrevista_rh → teste_tecnico → entrevista_gestor → entrevista_final → aprovado → proposta_enviada → **contratado**; saídas: reprovado, banco_talentos. Mover de etapa zera "dias na etapa" (`:166`).
- "Deu Match": nota 0 a 100 em 5 faixas, de `match_perfeito` a `nao_recomendado` (`:109`, `:167`).
- Alertas de SLA de entrega de mensagens a cada 5 minutos (`:140`).

**Responde pergunta em aberto**
- **Q28 (estágio)**: indefinido; existe código vivo no GitHub e o servidor diz "sem repositório ativo" (`:216`).
- **Dono do recrutamento**: conflito "grave" registrado — dois sistemas de recrutamento em bancos diferentes, sem troca de dados (`:51-59`).

**Gaps**
- Tempo para preencher vaga (`10-pessoas.md:31`): definido no painel como "abertura da vaga até o aceite da proposta". O Match tem os dois marcos (vaga publicada; proposta assinada — `Match.md:72`, `:165`). O DP, apontado como fonte, tem funil de 5 etapas e KPI NÃO VERIFICADO (`Departamento_Pessoal_V3.md:108`, `:592`). Sem decisão de dono, o indicador não tem fonte.

**Insights e melhorias**
- Indicadores de recrutamento que o Match já calcula e o painel não prevê: funil por etapa, tempo por etapa, fonte dos candidatos, indicações de colaboradores (`Match.md:111`, `:115`).
- Mais uma instância própria de WhatsApp fora do Zapp (`:193`, `:222`).

**Sobreposição**
- Recrutamento: Match × DP × People Hub (`Match.md:51-59`; `People_Hub_V2.md:239`).

---

## Achados transversais

### Dono do ponto e da pontualidade (DP × Sentinela × Visão)

| Sistema | O que tem | Uso | Evidência |
|---|---|---|---|
| Relógio Henry / AtecSoft | Registro **legal** do ponto | em uso (externo) | `Departamento_Pessoal_V3.md:44` |
| DP V3 | Espelho, banco de horas, faltas, quiosque com PIN e biometria; lê o relógio (planejado) | 1 batida; 0 lotes do relógio | `Departamento_Pessoal_V3.md:28`, `:118-121`, `:512` |
| Sentinela V2 | Segundo ponto: `time-clock`, presença, folhas de horas, escalas, cerca | 42 batidas, 30 presenças até 08/2026 | `Sentinela_V2.md:55-57`, `:94-95` |
| Visão V2 | Jornada e pontualidade por câmera; não emite ponto | 250 reconhecimentos de teste | `Visao_V2.md:60-61`, `:151` |
| Task Gifts V2 | Check-in gamificado, não legal | 0 | `Task_Gifts_V2.md:62`, `:102` |
| People Hub / My Place | `/ponto` nos dois | NÃO VERIFICADO | `People_Hub_V2.md:78`, `:128` |

- O material diz: o dono é o DP; o registro legal está no relógio; o dossiê do Sentinela pede a decisão (`Sentinela_V2.md:316`).
- A decisão do Promo 360 (Q37-Q39, 23/12) fecha: **DP**. Falta dizer aos outros sistemas para pararem de bater ponto.
- **Tolerância de atraso: não está escrita em nenhum dos seis dossiês.** O número de 5 minutos vem só do painel e da CLT (`10-pessoas.md:18`, `:237`).

### Chave da pessoa para o cruzamento (Q42)

- Não existe identificador comum. DP: `colaboradores` com `user_id`, `bitrix_id`, `codigo_firebird` (`Departamento_Pessoal_V3.md:225`). Sentinela: `employees` com e-mail e texto livre (`Sentinela_V2.md:237`). Visão: `registered_persons` com nome e documento (`Visao_V2.md:270`). Task Gifts: `profiles` por e-mail; a função de tarefa externa acha a pessoa **pelo e-mail** (`Task_Gifts_V2.md:209`). O espelho do Sentinela traz CPF mascarado (`Sentinela_V2.md:243`).
- Inferência: sem uma chave única entregue pelo DP, a "linha do dia" (`10-pessoas.md:138`) não fecha.

### Estágio dos seis sistemas (para o painel Sistemas, Q28)

| Sistema | No ar | Em uso | Sinal de vida disponível | Evidência |
|---|---|---|---|---|
| DP V3 | sim (06/12) | não | `healthcheck`, `metrics`; CI com 5 falhas | `Departamento_Pessoal_V3.md:20`, `:24`, `:33`, `:203` |
| Sentinela V2 | sim | dormente desde 11/08 | `health-check` | `Sentinela_V2.md:20`, `:210`, `:313` |
| Visão V2 | sim | 1 perfil | `health`, `metrics-prometheus` | `Visao_V2.md:25`, `:30`, `:252-254` |
| People Hub V2 / My Place V2 | sim (06/12) | NÃO VERIFICADO | não descrito | `People_Hub_V2.md:18`, `:30` |
| Task Gifts V2 | sim | ninguém | rotinas internas de confiabilidade | `Task_Gifts_V2.md:21`, `:27`, `:253-258` |
| Match | NÃO VERIFICADO | NÃO VERIFICADO | `health` | `Match.md:24`, `:148` |

- Quatro dos seis têm departamento dono "a preencher" (`Sentinela_V2.md:25`; `Visao_V2.md:29`; `Task_Gifts_V2.md:25`; `Match.md:27`).
- Quatro repositórios são públicos: DP, Sentinela, Visão, Task Gifts (`Departamento_Pessoal_V3.md:16`; `Sentinela_V2.md:18`; `Visao_V2.md:23`; `Task_Gifts_V2.md:18`).
- Segredos: há segredo em `PROMPT_CONTINUACAO_SENTINELA.md` (servidor); registros de chave exposta no My Place, no Task Gifts e no Match. Nenhum valor copiado.

### Task Gifts, People Hub e Match merecem painel próprio?

- **Não, pelo material.** Nenhum tem uso real comprovado; dois têm decisão de continuidade em aberto (Task Gifts, Match) e um foi declarado absorvido (People Hub / My Place).
- O que eles têm de útil entra no painel **Pessoas** quando o dono do dado for definido: tempo de vaga e funil (Match ou DP), 1:1 e reconhecimento (hoje fora do DP), clima/eNPS/NR-1 (Task Gifts ou DP), régua de atraso de tarefas (planilhas do dono).

---

## Lido (deste bloco)

Lidos inteiros, do começo ao fim:

| Arquivo | Linhas |
|---|---|
| `_tmp/claude/promo360-D/INSTRUCOES-LEITOR.md` | 53 |
| `_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 46 |
| `_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 249 |
| `_docs/Promo_360/paineis/10-pessoas.md` | 317 |
| `_docs/Promo_360/paineis/11-sentinela.md` | 174 |
| `_docs/Promo_360/paineis/12-visao.md` | 184 |
| `ECOSSISTEMA/sistemas/Departamento_Pessoal_V3.md` | 661 |
| `ECOSSISTEMA/sistemas/Sentinela_V2.md` | 339 |
| `ECOSSISTEMA/sistemas/Visao_V2.md` | 693 |
| `ECOSSISTEMA/sistemas/People_Hub_V2.md` | 338 |
| `ECOSSISTEMA/sistemas/Task_Gifts_V2.md` | 547 |
| `ECOSSISTEMA/sistemas/Match.md` | 237 |
| **Total** | **3.838** (2.815 de sistemas + 675 de painéis + 348 de regras) |

Não lido, e por quê:
- Os outros 10 painéis e o restante da pasta `ECOSSISTEMA/` (jornada, decisões DD-xx, regras RN-xx): fora da minha tarefa. Por isso **RN-36 (termo de ciência), DD-08 e R13 não foram conferidos no texto de origem**; só aparecem aqui como citados em `MELHORIAS-E-DECISOES.md`.
- Código-fonte, bancos e servidor: proibido pela tarefa. Tudo o que está aqui é o que os dossiês dizem, na data deles (06/12/2026).
- O sistema "promo-tarefas", fonte das tarefas delegadas no painel Pessoas: não está nos meus seis arquivos.


---

<!-- bloco G5-comunicacao-ia-outros -->

## Bloco — G5 — Comunicação, IA e outros sistemas (frente D, fichas por sistema) — Promo 360

Leitura somente leitura em 23/12/2026. Fonte: dossiês em `Promo_Ecossistema/ECOSSISTEMA/sistemas/` (levantados em
06/12/2026; o do Zapp tem adendo de 22/12/2026). Nenhum banco, MCP ou serviço foi consultado.
Marcas do material: **[REAL]** = código ligado · **[PARCIAL]** · **[PLANEJADO]** · **NÃO VERIFICADO**.
"Inferência" = conclusão minha, não está escrita no material.

Aviso geral: os dossiês descrevem **o que existe no código**, quase sempre sem prova de uso. As **fórmulas** dos
dashboards (como cada tela calcula tempo de 1ª resposta, SLA, nível de serviço) **não estão no material** — só os
nomes das telas, tabelas e os prazos decididos. Onde a tarefa pediu "como calcula", a resposta é "não encontrado",
salvo os números listados em cada ficha.

---

## Resumo do que muda o projeto (antes das fichas)

| # | Tipo | Achado | Evidência |
|---|---|---|---|
| 1 | CONTRADIÇÃO | Q34 diz "Fuxico lê o Gmail e registra no Singu". O dossiê mostra o Fuxico como **rastreador de e-mail enviado** (pixel e link), sem leitura de caixa em uso, com **zero** ligação ao Singu, e com decisão de **aposentar** (e-mail→lead vai para o Zapp). Quem tem caixa de e-mail em código é o **Zapp** | `Fuxico_V2.md:16`, `:26`, `:128`, `:256`, `:270`, `:295`; `Zapp_Web_V2.md:110-111`, `:197`, `:225` |
| 2 | GAP | Ligações: o **Hello não é a telefonia em uso**. As 5 linhas seguem no Bitrix24 até a portabilidade (D29, pendente). Não há dado real de ligação em sistema novo | `Hello_V3.md:26-29`, `:437` |
| 3 | GAP | WhatsApp: a equipe **não atende pela tela do Zapp** (3 envios pela tela em 7 dias; 637 respostas dadas no celular e só espelhadas; 0 logins) e, em 22/12, o dono disse que a equipe atende pelo **Whaticket** enquanto o V2 é construído | `Zapp_Web_V2.md:9-12`, `:32-35` |
| 4 | GAP | Resumos por IA "gerados pelo Fator X" (Q35): o Fator X **não tem ligação** com Zapp, Hello nem Fuxico. Os resumos que existem em código estão **dentro do Zapp e do Hello** | `Fator_X_V2.md:43-47`, `:378`, `:390`; `Zapp_Web_V2.md:200`; `Hello_V3.md:246` |
| 5 | GAP | Custo de IA por sistema: o Fator X é dono dos custos de IA **dele**. Zapp, Hello, Fuxico e Multiplixe chamam IA por conta própria, por 4 caminhos diferentes | `Fator_X_V2.md:469`, `:244`; `Zapp_Web_V2.md:147`, `:378`; `Hello_V3.md:22`, `:399`; `Fuxico_V2.md:100`; `Multiplixe_V2.md:88` |
| 6 | RESPONDE (seção 6) | Estágio de cada sistema: **nenhum sistema registra**. O dossiê traz o estágio em texto; o cadastro teria de nascer no próprio painel | tabela "Estágio" no fim |
| 7 | RESPONDE (seção 6) | Chamados de TI: **nenhum** dos 12 sistemas lidos é dono. Não encontrado | todas as fichas |
| 8 | INSIGHT | Já existe prazo decidido pelo dono para 1ª resposta no WhatsApp: **amarelo 15 min, vermelho 30 min, só em horário comercial** (03/11). O painel 09 propõe alerta crítico a 60 min e a Q29 fala em 15 min | `Zapp_Web_V2.md:251-253` |
| 9 | INSIGHT | A fila Zapp→Singu está **parada**: 474 itens nunca tentados, o mais antigo com ~70 dias. É o exemplo real do indicador "idade do dado mais antigo não entregue" do painel Sistemas | `Zapp_Web_V2.md:332-335` |
| 10 | INSIGHT | Três sistemas têm telas de indicador com **número inventado** (Hello, Fator X, Promo Hub) e dois têm botão que **grava dado fictício em produção** (Hello). O painel não pode ler essas telas | `Hello_V3.md:83`, `:137`, `:143`, `:149`, `:187`, `:189`; `Fator_X_V2.md:439-441`; `Promo_Hub.md:72` |

---

## Fichas por sistema

### Zapp Web V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Canal de conversa com o cliente: WhatsApp e e-mail; telefone VoIP em construção (`Zapp_Web_V2.md:41-45`). É o Zapp oficial; o V3 será aposentado (`:9-12`). Departamento dono **não definido** ("a preencher") (`:28`) |
| Telas de dashboard/BI/indicadores | **Dashboard** → KPIs de atendimento, metas, conquistas [REAL] (`:162`) · `/sla`, `/sla/history` → painel e histórico de SLA [REAL tela] (`:86`); vista SLA [PARCIAL] (`:117`) · `/queues/comparison` → comparar filas, sem uso (`:85`) · **War Room** → alertas ao vivo de queda de conexão e SLA, 64 alertas em 7 dias [REAL] (`:120`) · **Supervisão** → monitorar atendentes (`:119`) · **Relatórios** + envio agendado [PARCIAL] (`:161`) · **Consumo IA** (`ai-usage`) (`:147`) · **Sentimento** [Partial] (`:146-147`) · **Previsão Churn** e **NPS/CSAT** [REAL código] (`:130-131`) · **Conquistas** (gamificação do atendente) [REAL] (`:163`) · **Telemetria BD**, **Diagnóstico**, **Monitor Evolution** (`:159`, `:167`). O material **não aponta** número inventado nessas telas; aponta que 11 das 56 vistas são "Partial" (tela sem busca de dados comprovada) e que tela ligada ao banco não prova uso (`:68-70`). **Fórmulas: não encontrado** |
| Tabelas, visões e eventos com indicador útil | `messages` (`contact_id`, `agent_id`, `sender`, `status`, `channel_type`, `transcription`) · `contacts` (`conversation_status`, `assigned_to`, `queue_id`, `contact_type`) · `conversation_sla`, `sla_configurations`, `sla_rules`, `sla_alert_events` · `conversation_events`, `conversation_ownership`, `conversation_closures` (`close_reason`, `outcome`, `classification`) · `agent_presence`, `agent_stats` · `queues`, `queue_goals`, `queue_positions` · `email_threads`, `email_messages`, `gmail_accounts` · `calls` (status ringing, answered, missed, busy, declined, cancelled, ended, failed) · `crm_contact_links`, `crm_sync_outbox` · `talkx_*`, `multiplix_*`, `catalog_send_events`, `scheduled_messages`, `conversation_tasks` · `whatsapp_connections` (`status`, `health_status`) (`:217-230`, `:290`) |
| Painéis do Promo 360 que alimenta | **09 Comunicação**: clientes aguardando agora, tempo de 1ª resposta, resposta durante a conversa, por hora e dia, ativas × passivas, conversas simultâneas, mensagens fora do expediente, contatos sem cadastro; e-mail (se a caixa do Zapp for a escolhida); resumo e sentimento por conversa. **13 Sistemas**: saúde da conexão do WhatsApp, fila de integração parada, rotinas (35 cron jobs), consumo de IA do Zapp. **02 Comercial**: resultado do encerramento ("Venda realizada", "Oportunidade perdida") só como indício. **01 Visão geral**: "cliente sem resposta" |
| Estado de construção e de uso | Em construção: "O ZAPP web V2 está sendo criado"; equipe atende pelo Whaticket (`:9-12`). Medido em 02/12: 10.089 mensagens de clientes em 7 dias, 3 enviadas pela tela, 637 respostas espelhadas do celular, 0 logins, 0 atendentes online (`:32-35`). 4.346 contatos (`:425`). Transferir e encerrar **quebrados em produção**: 0 `conversation_events`, 0 `conversation_closures`, 3.098 conversas sem `resolved_at` (`:108`). Filas: 1 fila, rebalanceamento falhando (`:84`, `:116`). 100% das mensagens são `whatsapp` (`:160`). Uso do e-mail: NÃO VERIFICADO (`:110`, `:373`) |
| Como o painel poderia ler hoje | **Nada pronto.** `public-api` responde 410 (`:185`). Edges `health`, `status`, `metrics` existem mas são órfãs (`:184`). Não há API nem evento de saída para outros sistemas; o gateway com webhooks assinados é plano de 102 etapas, 0 feitas (`:339-345`, `:400`). `send-scheduled-report` envia relatório agendado (`:161`, `:209`) |
| Dado sensível / restrição de saída | Conteúdo das conversas de clientes e fornecedores; contatos com endereço e lat/long (`:217`). Exportar/baixar só com a flag `can_download` (`:304`); exportação para Excel foi proibida pela regra "nenhuma informação sai do sistema" (`:417-418`). O Zapp recebe **tudo** do número oficial, inclusive o que é respondido pelo celular (`:320-321`) |
| O que teria de ser construído nele | Endpoint ou evento de leitura de indicadores (hoje nada sai) · Marcar a mensagem espelhada do celular com o colaborador que respondeu (ver Gaps) · Marcar mensagem automática (robô, campanha, aviso de outro sistema) para não contar como 1ª resposta · SLA pausado fora do horário (pendente, `:253`, `:410`) · Ler a escala do DP em vez do horário comercial próprio · Religar transferência/encerramento (PRs aguardando DDL, `:401-402`) · Religar a fila para o Singu (segredos ausentes, `:332-335`) |

- **Fórmulas e definições que ele já calcula**
  - SLA de 1ª resposta (decisão do dono, 03/11): **amarelo 15 min, vermelho 30 min, só em horário comercial**; push no vermelho; e-mail ao supervisor após **1 h**; admin avisado com **3 ou mais vermelhos na mesma fila**. Estado [PARCIAL]: alertas na tela existem; pausa fora do horário, push/e-mail e regra do admin pendentes (`:251-253`).
  - Conversa = estado no contato: open → waiting → resolved → archived; cliente que escreve em conversa encerrada **reabre a mesma conversa** com o mesmo atendente (`:237-243`).
  - Fechamento automático por 24 h de inatividade existe e está **desligado**; arquivar após 30 dias é só plano (`:249-250`).
  - Motivos de encerramento (7) e resultados (6) fixos na tela (`:244-246`).
  - Conexão em 3 níveis: queda rápida → reconexão esgotada (push e e-mail a admin e supervisores) → mais de 1 h (aviso de hora em hora); sonda a cada 5 min (`:270-272`).
  - Campanha Talk X: limite de **500 envios por conexão por dia** (`:137`).
  - Mensagem enviada: sending → sent → delivered → read / failed / awaiting_manual (`:265-267`).
- **Responde pergunta em aberto**
  - Q28 e seção 6 (estágio/registro de ocorrências): o Zapp não registra estágio; tem alertas operacionais próprios (War Room, `sla_alert_events`) (`:120`, `:221`).
  - Seção 6 ("em qual sistema nasce o motivo de perda"): o Zapp tem resultado de encerramento "Oportunidade perdida", mas é da **conversa**, não do orçamento, e "Venda realizada não gera pedido em lugar nenhum" (`:246-248`). Não é o dono.
  - Ponto legal "cobrança fora do expediente": o SLA do Zapp foi decidido "só em horário comercial", mas a pausa fora do horário **ainda não está feita** — hoje o relógio pode correr à noite (`:251-253`, `:410`).
  - Ponto legal "WhatsApp pessoal": o Zapp só lê o número oficial da empresa (instância `PRINCIPAL`) (`:27`, `:316-321`).
  - Ponto legal "leitura de e-mail corporativo": a vista Gmail é um cliente completo (Inbox, Enviados, Rascunhos, Spam, Lixeira) para admin/supervisor (`:111`); quais contas estão ligadas é NÃO VERIFICADO (`:373`).
- **Dono de indicador duvidoso** — o material não dá ao Zapp nenhum dos itens da lista. Diz que pedido, orçamento, etapa e comissão são do Champions (`:51`) e cadastro é do Singu (`:48`).
- **Gaps**
  - **Por colaborador:** as respostas são dadas no celular e chegam "espelhadas" (`:32-35`, `:320-321`). O material não diz se a mensagem espelhada traz o atendente. Inferência: com um número só e resposta pelo celular, tempo de resposta e ativas × passivas **por pessoa** não saem hoje.
  - **Whaticket** é onde a equipe atende hoje (`:11`) e não é fonte prevista no painel.
  - **Conversa de 24 h** do painel 09 não existe no Zapp: lá a conversa é um estado do contato e reabre sempre (`:237-243`). A regra de 24 h teria de ser calculada sobre as mensagens.
  - **Mensagens automáticas** de outros sistemas (Loggi, Lalamove, DP, Champions, Singu, Sentinela, Fator X) saem direto pela Evolution; se usam o mesmo número, entram como "resposta" espelhada — NÃO VERIFICADO (`:354-367`). Podem falsear tempo de resposta e contagem de ativas.
  - **Contato → orçamento → pedido por canal:** não há ponte Zapp → Champions/Gifts (`:390`, `:381`).
  - **Histórico do cliente no Singu:** nenhum atendimento do Zapp chega lá hoje (`:332-335`). Os indicadores de carteira "Fonte: Singu" ficam vazios.
  - Telefone no Zapp: "somente recebidas por desenho" e gravação dependente do Bitrix (`:112`).
- **Contradições**
  - Painel 09 (alerta crítico a **60 min**) e Q29 (valor inicial **15 min**) × decisão do dono no Zapp (**15/30 min**, 03/11) (`:251`). A decisão do Zapp é anterior (03/11) às do Promo 360 (23/12), mas as duas do Promo 360 não batem entre si.
  - Promo 360 "mede velocidade, nunca encerramento" × Zapp com motivo e resultado de encerramento e `auto-close` (`:244-250`). Não conflita se o painel não ler esses campos.
  - Regra do dono "dados de atendimento não expiram" (03/11) × migration que apaga/anonimiza contatos e mensagens após **730 dias**, posta para rodar no último commit (#3702). O próprio dossiê pede decisão do dono (`:405-408`). Afeta o histórico que o painel leria.
  - Painel 09 "sem lista ordenada do melhor ao pior" × Zapp com **Conquistas** (gamificação) e `agent_stats` (`:163`, `:227`).
- **Insights e melhorias**
  - Indicador novo: **respostas dadas fora da tela** (celular) ÷ total — mede a adoção do Zapp (`:32-35`). Cabe em Sistemas ("usuários ativos").
  - **Saúde do número de WhatsApp** (conectado, nível 0/1/2, minutos caído) merece linha própria em Sistemas: é o canal que recebe 10 mil mensagens por semana (`:158`, `:270-272`).
  - **Avisos saindo fora do Zapp** (7 sistemas) — indicador "mensagens ao cliente fora do canal oficial" (`:354-362`).
  - O que já se recebe: push e e-mail de queda de conexão a admin e supervisores (`:270-272`); requisito de 2024 "painel com 4 contadores" (`:416`); relatório agendado (`:161`).
  - Duas infraestruturas de WhatsApp em paralelo (Evolution GO na Hostinger para o V2; Evolution v2 + RabbitMQ na AtomicaBR para o V3) — o painel Sistemas precisa listar as duas até o corte (`:475-489`).
- **Sobreposição**
  - Telefonia: Zapp (vista Telefonia, `calls`, `sync-call-records`) × Hello (`call_sessions`) × Bitrix (`:112`, `:193`; `Hello_V3.md:318`).
  - Caixa de entrada: Zapp × "Inbox Omnichannel" do Hello (`Hello_V3.md:46-48`).
  - SLA de conversa: Zapp (`conversation_sla`) × Hello (`/sla-policies`, cron `enforce-sla`) (`Hello_V3.md:172`).
  - Carteira: `client_wallet_rules` do Zapp × carteira por vendedor do Singu, sem sincronização (`:423-424`).
  - Pipeline: `sales_deals` do Zapp × pedido no Champions (`:427`).
  - Churn, sentimento, NPS: Zapp × Hello × Promo Hub.

### Hello V3
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Central telefônica com IA (softphone no navegador); substituto decidido da telefonia do Bitrix (D8) (`Hello_V3.md:35-43`). Departamento dono **não definido**; uso principal previsto: Comercial (`:23`) |
| Telas de dashboard/BI/indicadores | `/executive` → "KPIs, previsão de volume, SLA, risco de churn" [REAL] (sup/admin) (`:138`) — **o material não detalha quais KPIs nem as fórmulas** · `/dashboard` → chamadas ativas, fila, metas [PARCIAL]: bloco "Health Score 9.8" é **texto fixo** e o gráfico "Tendência do Dia" usa **número aleatório** (`:137`) · `/queue-dashboard` → espera, abandono, nível de serviço, metas [REAL] (`:139`) · `/analytics` → volume, duração, sentimento [REAL] (`:141`) · `/reports` [PARCIAL] (`:142`) · `/alerts` [REAL], com botão "Criar Testes" que grava **dado fictício** (`:143`) · `/hold-metrics` [PARCIAL]: métrica **sempre zerada** (`:144`) · `/ranking` [PARCIAL]: botão **"Criar Dados" grava chamadas fictícias em produção** (`:149`) · `/financial-impact` → custo/receita por atendente [REAL] (`:153`) · `/status` → "todos os sistemas operacionais" **mesmo sem amostras** (`:83`) · `/observability` → "SIP Gateway Online 45ms / RLS 10/10" **fixos** (`:189`) · `/security-report` → "22 tabelas com RLS" **fixo** (`:187`) · `/admin/slo`, `/admin/database-health`, `/admin/webhook-health`, `/admin/client-errors` [REAL] (`:190`) · `/network-diagnostics`: "aplicar recomendação" não executa e conta como aplicado (`:155`) |
| Tabelas, visões e eventos com indicador útil | `call_sessions` (`agent_name`, `caller_phone`, `direction` inbound/outbound, `status`, `started_at`, `ended_at`, `duration_seconds`, `hold_count`, `contact_id`) · `call_recordings` · `call_transcriptions`, `call_summaries`, `call_analyses`, `call_key_moments` · `agents` (`extension`, `department`, `status`) · `scheduled_callbacks` · `voicemail_messages` · `call_queues` · `conversations`, `conversation_messages` · `crm_sync_queue` (`:318-329`). Estados da chamada: ringing → active → completed, ou `missed`, `abandoned`, `failed`, `cancelled` (`:337`) |
| Painéis do Promo 360 que alimenta | **09 Comunicação**: ligações feitas e recebidas por colaborador, duração, perdidas, retorno (via `scheduled_callbacks`), tentadas sem sucesso, resumo da ligação. **13 Sistemas**: saúde dos troncos, crons. **10 Pessoas**: nada confiável (escala própria [PARCIAL]) |
| Estado de construção e de uso | **Não é a telefonia em uso.** As 5 linhas seguem no Bitrix24 até contratar tronco e portar os números (D29, pendente); HE-01 "não iniciado" (`:26-29`, `:437`). Uso real NÃO VERIFICADO; banco não consultado (`:5`). 108 rotas, 100 edges, 168 tabelas (`:19`). Foi desenhado como produto vendável (4 telas de marketing) (`:86-87`) |
| Como o painel poderia ler hoje | **Nada.** A única saída é o registro da ligação no Bitrix24 (`:389`, `:428-429`). Zero referência a Singu, Champions, Zapp ou Fuxico no código (`:390-391`). Existem `health-check` público (`:248`) e exportação para data lake [PARCIAL] (`:226`, `:393`) |
| Dado sensível / restrição de saída | Gravações de voz (bucket `call-recordings`), transcrições, **biometria de voz** (`enroll-voice`, `verify-voice`, tela `/voice-security`) (`:128`, `:236`, `:275`), perfil de personalidade do contato por IA (`:161`). O painel deve mostrar só contagem, duração e resumo; áudio abre no Hello |
| O que teria de ser construído nele | Tronco SIP e portabilidade das 5 linhas (HE-01) · Fim de ligação → Singu/Champions com resumo e classificação (HE-02) · Funcionários e ramais vindos do DP (HE-03) · Gravar os dois lados da chamada · Consertar a métrica de espera · Remover os botões de dado fictício e os números fixos · Evento de leitura para o painel (ligação encerrada, perdida, retornada) · Cruzar o número com o cadastro do Singu (hoje só Bitrix) |

- **Fórmulas e definições que ele já calcula**
  - Ligação perdida = status `missed` (não atendida); `abandoned` = desistiu na fila (`:337`).
  - A sessão só é gravada **na transição para "ativa"** (`:337`) — inferência: ligação que toca e não é atendida depende do fechamento `missed` para existir.
  - Registro no Bitrix só de ligação **atendida**; falha entra em fila com até **5 tentativas**, cron de **5 min** (`:338`).
  - Previsão de volume de ligações em **28 dias** (`forecast-call-volume`) (`:239`).
  - Proporção de fala atendente × cliente (`analyze-talk-ratio`) (`:207`); nota automática por scorecard (`:209`, `:260`); aderência à escala (`:223`); melhor horário para ligar (`:224`).
  - Meta do plano (não do código): lead por telefone com **1 h útil** para o primeiro retorno (RN-16) (`:417-418`).
  - Volume histórico: **10.293 dos 19.872 leads** do Bitrix vieram de ligações (`:462`).
- **Responde pergunta em aberto**
  - Pedido do dono "ligações por colaborador com resumo": o desenho cobre, mas **não está em uso** (`:26-29`).
  - Ponto legal "gravação e resumo de ligações por IA": o Hello tem registro de consentimento (`record-consent`, `consent_records`), marcação de trecho sensível (`redact-sensitive-audio`), retenção de gravações por cron (`cleanup-recordings`), lista "não ligue" e horário legal (`:221`, `:256-257`, `:325`). Mas a gravação capta **só o microfone do atendente**, sem o cliente (`:121`). Aviso a quem está do outro lado: não encontrado.
  - Ponto legal novo (não está na seção 4): **biometria de voz** de quem liga é dado sensível, como a facial (`:128`).
  - Q36 (previsões): existe previsão de volume de ligações; qualidade não verificada.
- **Dono de indicador duvidoso** — pelo plano (D8), o Hello é dono das **ligações**. Metas, ranking e comissão são do Champions; cadastro do funcionário é do DP (`:49-56`).
- **Gaps**
  - Sem dado real de ligação em sistema novo; a fonte viva é o Bitrix24, que o Promo 360 decidiu não ler (Q6).
  - "Para quem ligou" (cliente, fornecedor, transportadora): o Hello tem contatos próprios e importa do Bitrix, sem Singu (`:49-50`).
  - Resumo de ligação sem o áudio do cliente (`:121`).
  - Escala do colaborador: o Hello tem escala própria [PARCIAL] (`:151`), não a do DP.
  - Quando o Bitrix sair, o Hello fica **sem nenhuma saída** se HE-02 não for feito antes (`:428-429`).
- **Contradições**
  - Painel 09 "sem lista ordenada" × `/ranking` e `/gamification` do Hello (`:149-150`).
  - Promo 360 "nada de número inventado / origem e hora do dado" × 6 painéis do Hello com número fixo e 2 botões que fabricam dado (`:447`).
- **Insights e melhorias**
  - O painel Sistemas deveria ter o indicador **"tela com número fixo ou dado de teste em produção"** — o Hello tem exemplos concretos.
  - `/financial-impact` (custo e receita por atendente) e `/admin/slo` são ideias que o Promo 360 não prevê por esse nome.
  - Recado antigo do comercial: "deixar o processo de ligação mais rápido (sem 02 telas)" (`:489-491`).
- **Sobreposição**
  - CRM paralelo (negócios, contas, renovações, cadências, ranking) × Champions/Sales Machine/Singu (`:51-54`, `:446`).
  - Inbox omnichannel (só recebe; resposta não sai) × Zapp (`:170`, `:445`).
  - Risco de churn e saúde da conta: Hello × Zapp × Fator X.
  - SLA: `/sla-policies` do Hello × SLA do Zapp.

### Fator X V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Plataforma de agentes de IA ("Nexus Agents Studio"); o DataHub é 1 de ~140 telas (`Fator_X_V2.md:19-22`). Dono dos **agentes, prompts, memória e custos de IA** (`:469`). Departamento "a preencher"; na prática TI/Diretoria (`:78`) |
| Telas de dashboard/BI/indicadores | `/dashboard` [REAL] (`:208`) · **Custo:** `/billing`, `/budgets`, `/settings/budget`, `/cost-simulator`, `/llm-cost-by-caller` [REAL]; `/cost-optimizer` [PLANEJADO] (`:241-244`); `/observability/cost-anomalies` [REAL] (`:248`) · **Saúde:** `/monitoring` [PARCIAL], `/monitoring/metrics`, `/traces`, `/observability/slo` [PARCIAL], `/observability/synthetic`, `/observability/oncall`, `/observability/postmortems`, `/observability/dr-drills` [REAL] (`:246-251`) · **Segurança:** `/security/secrets-rotation`, `/security/vulnerabilities`, `/security/sbom`, `/security/risks` etc. [REAL] (`:253-260`) · `/system-jobs`, `/webhook-events` (`:238-239`). **Número inventado apontado:** `/data-storage` com latências fictícias (`:234`); `PromptExperimentsPage` grava 50 execuções aleatórias; gráfico com selo "Live" e série fixa; logs falsos (`:439-441`); painel de saúde do DataHub mostra banco hibernado como "ativo" por erro (`:168`); números divulgados ("5 bancos, 340+ tabelas") não batem com o código (`:182-183`) |
| Tabelas, visões e eventos com indicador útil | `agent_usage`, `agent_traces`, `agents` (`agent_status`), `audit_log`, `alert_rules`, `retention_job_runs`, `bitrix24_webhook_events`, `whatsapp_webhook_events` (`:307-313`); edges `cost-calculator`, `llm-gateway`, `health-check`, `synthetic-runner`, `incident-orchestrator` (`:284-285`, `:299-301`) |
| Painéis do Promo 360 que alimenta | **13 Sistemas**: custo de IA (só o que passa por ele). **09 Comunicação** família 4 (resumos, promessas, reclamações, temas, objeções, tom): **previsto, sem nada construído**. **Previsões** (vendas, impostos, contas): nada encontrado |
| Estado de construção e de uso | "Nenhuma funcionalidade de negócio tem prova de uso em produção": em 08/2026, 210 de 215 tabelas vazias e 2 usuários; em 02/12, 25 tabelas com linhas e 26 jobs ativos (`:8-13`). Único consumidor em código: Sales Machine (3 edges) (`:43-47`). 32 modelos de agente carregados por migration, nenhum operando (`:53-57`, `:436-438`) |
| Como o painel poderia ler hoje | **Nada utilizável.** Servidor MCP do DataHub lê o banco errado (`:167`); protocolo A2A [PARCIAL] (`:372`); as edges de agente atendem por REST (é assim que o Sales Machine chama) (`:363`). Não há edge de "custo por sistema" para fora |
| Dado sensível / restrição de saída | O DataHub lê Singu, Gifts, RH antigo e WhatsApp antigo e **também escreve** neles sem checar papel (`:27-31`, `:178-180`). Campos `cpf`, `salario`, `conta_bancaria`, `pix` bloqueados só para edição (`:136`). Chaves de IA por workspace guardadas em texto claro (`:387`) — há segredo citado em `Fator_X_V2.md:387` e `:442` (só a menção; nenhum valor) |
| O que teria de ser construído nele | Receber as conversas do Zapp, as ligações do Hello e os e-mails (hoje zero ligação) · Rotina de resumo diário por colaborador e sob demanda por cliente · Extração de promessas, reclamações, temas, objeções, tom, com o trecho de origem · Porta única de IA para os outros sistemas, ou coleta do consumo deles, para existir "custo de IA por sistema" · Apontar colaborador para o DP V3 (hoje lê outro projeto) · Tirar a escrita direta nos bancos de origem |

- **Fórmulas e definições que ele já calcula**
  - Custo de LLM por chamador (`/llm-cost-by-caller`) e orçamento (`/budgets`); o último commit unificou "uma única tabela de preço de LLM nas edges" (`:70`, `:244`). Fórmula e valores: não encontrado.
  - Resumo de conversa de WhatsApp (`summarize_conversation`) sobre as **50 últimas mensagens** de um banco de WhatsApp **antigo** (`:137`, `:174-176`).
- **Responde pergunta em aberto**
  - Seção 6 "custo mensal de IA para os resumos": **não encontrado** nenhum valor. O Fator X tem as telas de custo, sem prova de dado.
  - Q35/Q40: o plano original era um "assistente pessoal por colaborador", com "diretório por pessoa" contendo todas as conversas para a IA analisar (`:97-101`) — é a origem da ideia de resumo por colaborador.
  - Q36 (previsões): nada de previsão de vendas, impostos ou contas no Fator X. Agentes de financeiro são só plano (`:411`).
- **Dono de indicador duvidoso**
  - **Custo de IA por sistema:** o material diz que o Fator X é a fonte da verdade de "agentes, prompts, memória, custos de IA" (`:469`). Mas ele só enxerga o que roda nele. Os outros sistemas chamam IA direto (ver Sobreposição).
  - **Ponto do colaborador:** o DataHub lê `controle_ponto` de um projeto de RH antigo, que não é o DP V3 (`:32-35`, `:136`). Não serve de fonte.
- **Gaps**
  - Toda a família 4 do painel 09 (conteúdo) depende de ligação Fator X ↔ Zapp/Hello/e-mail que **não existe** (`:378`, `:390`).
  - Envio de e-mail do Fator X "retorna sucesso sem entregar" (`:377`).
  - Nenhuma integração com Gmail (`:390`).
- **Contradições**
  - Q35 ("resumos gerados pelo Fator X") × estado real: os resumos em código estão no Zapp (`ai-conversation-summary`) e no Hello (`generate-summary`), cada um com seu provedor. O dossiê é de 06/12; a decisão Q35 é de 23/12 (mais recente). A decisão vale como destino; o material mostra que é **obra inteira a fazer**.
  - Regra do próprio Fator X "só espelha, nunca edita" × DataHub que edita, cria e exclui nos bancos de origem (`:27-31`). Para o Promo 360 (que "não grava em sistema nenhum") é um alerta de desenho: não repetir.
- **Insights e melhorias**
  - "Só 3% [das empresas clientes do Singu] têm contacts" (`:131`). Os indicadores de carteira e "contatos sem cadastro" do painel 09 vão nascer muito subestimados.
  - 287 empresas são cliente e fornecedor ao mesmo tempo (`:464`) — o recorte "com quem" do painel 09 precisa aceitar os dois papéis.
  - Telas que o painel Sistemas pode espelhar como ideia: rotação de segredos, vulnerabilidades, plantão, pós-incidente, ensaio de recuperação (`:249-257`).
- **Sobreposição (caminhos de IA diferentes — motivo do gap de custo)**
  - Fator X: DeepSeek + HuggingFace (`:77`).
  - Zapp: provedores próprios (`ai-proxy`, `ai_providers`, vista "Consumo IA", `ai-usage-outbox-drain`), ElevenLabs (`Zapp_Web_V2.md:147`, `:200-205`, `:378`).
  - Hello: OpenRouter em 25 edges + ElevenLabs; uso e custo NÃO VERIFICADO (`Hello_V3.md:22`, `:399-400`).
  - Fuxico e Multiplixe: gateway de IA do Lovable (`Fuxico_V2.md:100`; `Multiplixe_V2.md:88`).
  - CRM próprio do Fator X × Singu, Champions, Sales Machine (`:448-453`).

### Fuxico V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Rastreador de e-mails **enviados** pelo vendedor no Gmail (abriu, clicou, abriu documento, encaminhou), por extensão do Chrome. **Não é** comunicação interna nem leitor de caixa (`Fuxico_V2.md:16-17`, `:34-41`). Departamento "a preencher"; pelo uso, Comercial (`:24`). Plano: **aposentar** (FU-01) (`:26`) |
| Telas de dashboard/BI/indicadores | `/dashboard` com 38 abas (`:20`): Início → enviados, abertos, cliques, taxa [REAL] (`:93`) · Relatórios, Analytics, Tempo Real, Geo, Tendências, Benchmark [REAL] (benchmark "mercado": NÃO VERIFICADO) (`:99`) · Lead Scoring 0–100 (`:101`) · Follow-up "não abriu em X dias" (`:103`) · `/admin/observability` (`:86`). **Número enganoso apontado:** sequências, envio em massa, lote e teste A/B registram "enviado" **sem enviar** — "risco de relatório enganoso" (`:124-131`) |
| Tabelas, visões e eventos com indicador útil | `tracked_emails` (`sender_email`, `recipient_email`, `subject`, `delivery_status`) · `tracking_events` (`event_type`, `is_self_open`) · `tracked_links` (`click_count`) · `tracked_documents` · `contact_scores` · `follow_up_reminders` · visão materializada `email_stats_mv` (`:200-211`). Eventos por webhook assinado: aberto, clicado (`:116`) |
| Painéis do Promo 360 que alimenta | **09 Comunicação**: e-mails **rastreados** enviados por vendedor; "proposta aberta por link" (clique); follow-up feito ou não (lembretes). **Não** alimenta: recebidos, tempo de resposta, sem resposta há 24 h, resumo |
| Estado de construção e de uso | Rastreio completo e funcional em código (`:296`). Uso real (quantos vendedores com a extensão, volume): NÃO VERIFICADO; banco não consultado (`:5`, `:28`). Sem a extensão instalada, o e-mail não é rastreado (`:34-36`) |
| Como o painel poderia ler hoje | **É o que tem mais saída pronta:** webhooks assinados com reenvio (`webhook-dispatch`, `webhook-retry-worker`), chaves de API e Zapier, edge `mcp-query`, relatórios agendados por e-mail (`:116-117`, `:164-165`, `:265-266`) |
| Dado sensível / restrição de saída | Do **cliente**: e-mail, IP, cidade/país e aparelho de quem abriu (`:39`, `:201`). Todas as 52 edges estão com verificação de login desligada na borda (`:133`, `:243`) |
| O que teria de ser construído nele | Para cumprir a Q34: leitura da caixa (recebidos e respostas), ligação com o Singu, cálculo de tempo de resposta, separar cliente/fornecedor/interno — **nada disso existe** · Tirar os "enviados" falsos das sequências e campanhas · Sair da IA do Lovable |

- **Fórmulas e definições que ele já calcula**
  - Pontuação de interesse do contato 0–100 por aberturas, cliques e devoluções (`:101`, `:203`).
  - Descarta "auto-abertura" (o próprio vendedor) e robôs de antivírus (`:40-41`); eficácia NÃO VERIFICADA (`:304`).
  - Estatística agregada atualizada a cada **5 min** (`:192`).
- **Responde pergunta em aberto**
  - Q34a/Q34b (decisão fechada, mas com dependência "a construir"): o dossiê mostra que a dependência é **maior do que "a construir"** — ver Contradições.
  - Ponto legal "leitura de e-mail corporativo": o login Google do Fuxico pede escopo `gmail.readonly` (leitura de toda a caixa); uso efetivo NÃO VERIFICADO (`:128`, `:256`). Contas pessoais × corporativas: não encontrado.
- **Dono de indicador duvidoso** — nenhum da lista.
- **Gaps**
  - E-mails recebidos, tempo de resposta, e-mails sem resposta, resumo de e-mail: sem dado no Fuxico.
  - E-mail enviado sem a extensão (ou pelo celular) não aparece.
  - Nenhum evento chega ao Singu nem ao Champions; a única saída de CRM é o Bitrix (`:286-287`).
- **Contradições**
  - **Q34 do Promo 360 (23/12): "Fuxico lê o Gmail e registra no Singu (DD-03, DD-35, DD-45, DD-74)"** × dossiê (06/12): Fuxico não lê caixa em uso, tem 0 referência ao Singu e o plano manda aposentar, levando o e-mail-que-vira-lead para o Zapp (`:26`, `:49-50`, `:270`, `:295`). As decisões DD citadas não estão nos arquivos desta frente — **não consegui conferir o texto delas**. A decisão Q34 é a mais recente; o dossiê do Fuxico não foi atualizado por ela. Precisa de uma linha do dono: a caixa de e-mail fica no Fuxico (obra nova) ou no Zapp (código de Gmail já existe, `Zapp_Web_V2.md:110-111`, `:197`).
  - Painel 09 "clique no link da proposta, nunca abertura" × Fuxico, cujo número principal é a **abertura** por pixel. O próprio dossiê confirma o risco de aberturas falsas (`:304`). Os cliques e os documentos do Fuxico servem; as aberturas não.
  - Painel 09 dá "proposta aberta por link" ao Gifts; o Fuxico já rastreia clique em link e visualização/download de documento (`:38`, `:96`). Não é contradição de decisão, é fonte duplicada.
- **Insights e melhorias**
  - O vendedor já recebe alerta quando o cliente abre ou clica (extensão, push, Slack) (`:39-40`, `:113`). Se o Fuxico for aposentado, esse aviso some.
  - Relatórios agendados por e-mail já existem (`:97`) — algo que alguém pode esperar continuar tendo.
  - Volume histórico: 5.385 leads por ano nasciam de e-mail no Bitrix (`:49`, `:312`).
- **Sobreposição**
  - Rastreio de e-mail: o plano atribuía ao Sales Machine; o código mostra que está no Fuxico (`:296`).
  - Caixa de e-mail: Fuxico (Q34) × Zapp (vistas Email e Gmail) × Hello (`email-inbound`).
  - Pontuação de contato: Fuxico × `lead_score` do Zapp × ICP do Fator X.

### Multiplixe V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Plataforma interna de **treinamento** (cursos, trilhas, playbooks de vendas, onboarding, avaliações, certificados). Não é o "Multiplix" de disparo do Zapp (`Multiplixe_V2.md:3-6`). Dono: RH/Gestão (`:19`) |
| Telas de dashboard/BI/indicadores | `/dashboard` → progresso, metas, sequência de dias do aluno · `/ranking` → XP e ligas · `/admin` (`:38`, `:50`, `:53`). Sem apontamento de número inventado |
| Tabelas, visões e eventos com indicador útil | `user_course_progress`, `user_lesson_progress`, `user_onboarding_progress`, `certificates`, `skill_assessments`, `user_xp`, `mentorship_requests` (`:63-70`). Eventos: `curso.concluido`, `certificado.emitido`, `conquista.desbloqueada`, `ranking.semanal` (`:74-76`) |
| Painéis do Promo 360 que alimenta | **10 Pessoas**: onboarding concluído do novo colaborador, cursos e certificados por pessoa, avaliação de habilidade. Hoje o painel 10 não prevê treinamento |
| Estado de construção e de uso | Em produção na Vercel; ~75 tabelas, 13 edges (`:16-18`). Uso real: não encontrado |
| Como o painel poderia ler hoje | Webhook assinado de eventos (`webhook-dispatch`) e **resumo semanal de KPIs por e-mail aos administradores** (`weekly-admin-digest`) (`:60-61`, `:87`) |
| Dado sensível / restrição de saída | Notas de avaliação por pessoa. Possível rotação de chave pendente (`:107`) — há menção de segredo em `Multiplixe_V2.md:107` |
| O que teria de ser construído nele | Lista de usuários vinda do DP V3 (hoje não vem) (`:95`, `:106`) · Decidir quem é dono de treinamento |

- **Fórmulas e definições que ele já calcula** — certificado com quiz final **≥ 90%**; +25 XP por aula e +100 XP por curso (`:26`, `:41`).
- **Dono de indicador duvidoso** — treinamento tem **três candidatos**: Multiplixe, People Hub V2 e DP V3 (`:108`). Metas e ranking de **vendas** são do Champions (CH-64) (`:29`).
- **Gaps** — sem integração com DP, Champions, Singu ou Zapp (`:90`).
- **Contradições** — ranking de XP × "sem lista ordenada" do Promo 360; é ranking de estudo, não de desempenho.
- **Insights e melhorias** — indicador "novo colaborador concluiu o onboarding em X dias" e "treinamento obrigatório vencido" cabem em Pessoas (obrigações com prazo). O resumo semanal por e-mail já existe.
- **Parecer:** entra como **fonte secundária de Pessoas**; não merece painel próprio.

### Brindes Web V1 (BrindesHub)
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Marketplace público de empresas de brindes — **negócio à parte**, não canal dos sistemas internos (`Brindes_Web_V1.md:28-30`). Dono NÃO VERIFICADO (`:20`) |
| Telas de dashboard/BI/indicadores | `/painel/admin` → KPIs ao vivo: pendências de moderação, leads, produtos novos (`get_admin_daily_series`) · `/painel` do anunciante → visualizações e leads por dia · `/painel/admin/observabilidade` (`:55`, `:58`) |
| Tabelas, visões e eventos com indicador útil | `leads` (`kind` quote/sample, `status`), `companies` (`plan`), `product_views`, `metrics_daily`, `web_vitals_daily`, `security_events`, `mv_company_stats` (`:111-116`) |
| Painéis do Promo 360 que alimenta | Nenhum dos 13 hoje. Só **13 Sistemas** (estágio, custo, segurança) |
| Estado de construção e de uso | Catálogo público **vazio**: 12 produtos, todos pendentes e sem imagem (02/12) (`:22`). Incidente de 02/12: produção em erro por apontar para banco inexistente (`:175`) |
| Como o painel poderia ler hoje | `/api/public/health` (`:90`). Mais nada |
| Dado sensível / restrição de saída | Leads de terceiros (dados de compradores de outras empresas). Chave de serviço já esteve exposta em arquivo versionado; rotação pendente do dono (`:171`) — há menção de segredo em `Brindes_Web_V1.md:171` |
| O que teria de ser construído nele | Nada para o Promo 360 enquanto o papel no ecossistema estiver indefinido (`:176`) |

- **Fórmulas e definições** — lead: new → contacted → won/lost; planos Free R$ 0, Pro R$ 149/mês, Premium R$ 399/mês (`:28`, `:126`).
- **Gaps** — se a Promo for anunciante, os leads dela ficam presos lá e não chegam ao Singu nem ao Champions (`:165`).
- **Insights e melhorias** — se virar negócio, pede painel próprio (anunciantes pagantes, leads gerados, receita de planos). **Hoje não:** está vazio e sem cobrança.
- **Parecer:** só linha no painel Sistemas.

### Promo Brindes Premium V1
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Vitrine premium — **prévia técnica**, privada, sem coleta de lead (`Promo_Brindes_Premium_V1.md:10-12`, `:21`). Dono previsto: "Coordenação Comercial Premium", sem titular nomeado (`:16`) |
| Telas de dashboard/BI/indicadores | `/operacoes` → console do dono (catálogo, publicação, leads, limites), atrás de chave (`:37`) |
| Tabelas, visões e eventos com indicador útil | `premium_briefings` (`status`, `delivery_status`, `occasion`, `desired_date`, `budget`) (`:47`) |
| Painéis do Promo 360 que alimenta | Nenhum. Só linha em **13 Sistemas** |
| Estado de construção e de uso | Lançamento adiado; ninguém usa; entrega de briefing impossível em produção (`:17`, `:21`, `:65`). Plano de 200 etapas: 116 comprovadas, 41 parciais, 43 sem entrega (`:76`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Nenhum em uso |
| O que teria de ser construído nele | Nada até o dono decidir fundir, encerrar ou manter (`:77`) |

- **Fórmulas e definições** — SLA planejado de **1 dia útil** e rodízio entre vendedores Premium (`:54`).
- **Sobreposição** — dois sites para o mesmo papel (V1 e Premium); se ligado, vira segunda caixa de leads (`:77-78`).
- **Parecer:** não entra em painel; só estágio.

### Promo Brindes V1 (site público)
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Porta de entrada web: catálogo, seleção, briefing e pedido de orçamento com protocolo (`Promo_Brindes_V1.md:21`). Dono: Comercial (recebe) e Marketing (vitrine) (`:16`) |
| Telas de dashboard/BI/indicadores | `/admin/orcamentos` → fila por estágio, linha do tempo, auditoria, painel da fila de notificações (`:49`) · `/admin/contatos` (`:50`). Funil de navegação no Vercel Analytics (`:119`). Sem apontamento de número inventado |
| Tabelas, visões e eventos com indicador útil | `quote_requests` (`status`, `desired_deadline`, `request_metadata` com campanha, `source`), `quote_items`, `quote_request_events`, `proposal_documents`, `quote_adjustment_requests`, `contact_requests`, `notification_deliveries`, `cron_heartbeats`, `status_transitions` (`:76-80`) |
| Painéis do Promo 360 que alimenta | **02 Comercial**: pedidos de orçamento vindos do site, tempo até a triagem, tempo até a proposta publicada, ajustes pedidos. **09 Comunicação**: conversão por canal (canal "site"). **13 Sistemas**: sinais de vida dos crons |
| Estado de construção e de uso | Única versão do site em produção (`:10`, `:12`). Volume de pedidos: não encontrado. Domínio comercial NÃO VERIFICADO (`:138`) |
| Como o painel poderia ler hoje | O ponto previsto é um webhook para o time comercial, **não configurado** (`:60`, `:114`, `:132`). Edge `health` (`:70`). Hoje o aviso vai por e-mail a `adm01@promobrindes.com.br` |
| Dado sensível / restrição de saída | Dados pessoais de visitantes (nome, e-mail, telefone), com retenção de **24 meses** e auditoria de leitura (`:68`, `:76`, `:80`) |
| O que teria de ser construído nele | Ponte lead → Singu/Champions/Gifts (hoje manual, redigitar) (`:23`, `:132`) · Separar ganho de perdido no fechamento, com motivo (`:134`) · Evento de leitura dos tempos da fila |

- **Fórmulas e definições que ele já calcula** — estados: new → triaged → in_progress → quoted → closed; `closed` único, **sem distinguir ganho de perdido** (`:88`, `:128`). Alerta ao comercial a cada **5 min**; fila de notificação com **5 tentativas**; vigia de crons a cada **30 min** (`:59-60`, `:69`).
- **Responde pergunta em aberto** — seção 6 ("onde nasce o motivo de perda"): **não nasce aqui** (`:134`). "Data do evento do cliente": o briefing do site traz **prazo desejado** e campanha (`:37`, `:76`) — é uma origem parcial da data, só para pedidos vindos do site.
- **Gaps** — o lead do site não vira orçamento em sistema interno; o painel não consegue seguir "site → orçamento → pedido" (`:118`, `:126`).
- **Insights e melhorias** — indicador **"pedidos de orçamento do site sem triagem há X horas"** não está no painel Comercial e o dado existe. O time comercial já recebe esse alerta por e-mail (`:60`).
- **Parecer:** entra como **fonte de Comercial** (origem "site"); não merece painel próprio.

### Promo Hub
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Sem repositório ativo e sem uso. Dois produtos com o nome: (A) monorepo de dez/2025, abandonado; (B) protótipo "PromoHub V2 – Central de Operações 360°" de set/2026 (`Promo_Hub.md:3-5`). Dono "a preencher" (`:17`) |
| Telas de dashboard/BI/indicadores | (A) `/executive`, `/bi`, `/bi-executive`, `/analytics`, `/reports`, `/manager` — abandonadas (`:54`). (B) `/` → KPIs **fixos** ("R$ 84.320,00", "2 atrasados") e kanban com dados **gerados aleatoriamente**, cartões que andam por temporizador (`:36-39`, `:72`) |
| Tabelas, visões e eventos com indicador útil | Nenhuma em uso. (A) tinha funções `kpi-alerts`, `analise-preditiva`, `predictive-revenue`, `time-series-forecast`, `anomaly-detection`, `check-lead-sla`, `detect-at-risk-deals` (`:58-67`) |
| Painéis do Promo 360 que alimenta | Nenhum |
| Estado de construção e de uso | Abandonado (A); só tela com dado falso (B) (`:3-5`, `:18`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Nenhum |
| O que teria de ser construído nele | Nada. Recomendo marcar como **encerrado** no cadastro de sistemas do painel |

- **Insights e melhorias**
  - O protótipo (B) é o **antecessor direto** da ideia do Promo 360: uma "torre de controle" do pedido passando por Champions → Finance → Supply/Estoki → Fast → Loggi → Concluído (`:78-81`, `:95-96`). O Promo 360 já tem isso como "Jornada do pedido por etapa" na Visão geral.
  - Duas lições que o material registra: (1) o desenho **omitia Design** (fechamento de OS) e a triagem de entrada (`:81`, `:101-102`) — a jornada do Promo 360 não pode repetir; (2) acompanhar a etapa do pedido é papel do **Champions** (`:41-42`) — o Promo 360 só lê, o que evita o conflito.
  - O monorepo (A) já tentava BI executivo e alertas de KPI com previsão (`:54`, `:58-67`). Foi abandonado por "complexidade de integração" (`:30-32`) — risco conhecido para o Promo 360.
- **Parecer:** não é fonte. **O Promo 360 absorve a ideia** do protótipo (B).

### Cérebro
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Memória/busca de conhecimento para as IAs. Não é sistema de negócio (`Cerebro.md:3-5`) |
| Telas de dashboard/BI/indicadores | Nenhuma |
| Tabelas, visões e eventos com indicador útil | Nenhuma |
| Painéis do Promo 360 que alimenta | Nenhum |
| Estado de construção e de uso | Três gerações; a 2ª (vault + servidor MCP) com último commit em 26/09/2026; alimentação atual NÃO VERIFICADA (`:12-14`, `:22-24`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Endpoint MCP público com chave opcional (`:29-30`); guarda notas de clientes e pessoas (`:19-21`) |
| O que teria de ser construído nele | Nada |

- **Insights e melhorias** — o material cita duas iniciativas antigas do dono: **ARIA** (assistente comercial de IA) e **Customer 360** (`:28`). "Customer 360" tem nome parecido com o Promo 360 e escopo diferente (visão do cliente). Confirmar com o dono se foram absorvidas.
- **Parecer:** sem indicador. Só uma linha de segurança em Sistemas (endpoint público).

### hermes-promo
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Infraestrutura do agente de IA Hermes (bot no Slack, VPS AtomicaBR). Não é sistema de negócio. **Ordem do dono: não trabalhar nele** (`hermes-promo.md:1-7`) |
| Telas de dashboard/BI/indicadores | Nenhuma |
| Tabelas, visões e eventos com indicador útil | Nenhuma |
| Painéis do Promo 360 que alimenta | No máximo **13 Sistemas**, família custo, como "IA que constrói os sistemas" — inferência; o material não traz custo |
| Estado de construção e de uso | Último commit 18/08/2026 (`:3`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Opera infraestrutura por MCPs (Portainer, Supabase, GitHub, Cloudflare) (`:5-6`) |
| O que teria de ser construído nele | Nada (ordem do dono) |

- **Parecer:** sem indicador.

### Ideias de Novos Sistemas (pasta do servidor)
Não é sistema. Uma planilha com **duas** ideias (`Ideias_de_Novos_Sistemas.md:7-9`, `:14-15`). Parecer para cada uma:

| Ideia | O que é | Situação no material | Sobrepõe o Promo 360? | O Promo 360 deveria absorver? |
|---|---|---|---|---|
| **OmniRoute** | "Gestão e economia de tokens", roteando a tarefa para várias IAs (`:14`) | Testado e **descartado**; removido em 08/10/2026 (`:23-25`) | Não | Não a ferramenta. O **objetivo** (economia de tokens) já está no painel Sistemas, em "custo de IA: IA que constrói × IA que roda" |
| **Graphify** | "Memória de contexto" para os agentes (`:15`) | **Em uso**, com rotina noturna (`:21-22`) | Não | Não. No máximo, o custo da rotina noturna entra em "custo de IA" |

O dossiê registra que **nenhuma ideia de sistema de negócio** está nessa pasta; elas estão espalhadas no acervo e nas pastas "01 - Ideias e Requisitos" de cada sistema (`:28-30`). Ideias vizinhas ao Promo 360 achadas nos outros arquivos desta frente:

| Ideia | Onde | Parecer |
|---|---|---|
| "Central de Operações 360°" (kanban do pedido por sistema) | `Promo_Hub.md:36-39` | **Sobrepõe.** Já absorvida como "Jornada do pedido por etapa" |
| BI executivo e alertas de KPI do monorepo | `Promo_Hub.md:54`, `:58-67` | **Sobrepõe.** É o que o Promo 360 faz; não reaproveitar código (abandonado) |
| "Customer 360" e ARIA | `Cerebro.md:28` | Nome parecido, escopo diferente. Confirmar com o dono |
| "Sistema de Notificações Omnichannel" com 16 sistemas | `Hello_V3.md:450` | **Sobrepõe em parte** os avisos por WhatsApp e e-mail do Promo 360. Não existe em código. O Promo 360 absorve só os avisos ao diretor |
| "Painel com 4 contadores" do Zapp (requisito de 2024) | `Zapp_Web_V2.md:416` | Absorver como a entrada do painel 09 |
| Multiplixe original: "gestão de pessoas com prêmios e viagens por metas" | `Multiplixe_V2.md:99-102` | Não absorver: é premiação por meta, que o Promo 360 evita |
| `/executive` do Hello e `/financial-impact` | `Hello_V3.md:138`, `:153` | Sobrepõe em tema (ligações). O painel lê os dados, não a tela |

---

## Respostas diretas aos pontos de atenção da tarefa

| Ponto | Resposta | Evidência |
|---|---|---|
| `/executive` do Hello: o que calcula e como | "KPIs, previsão de volume, SLA, risco de churn", marcado [REAL]. **Quais KPIs e fórmulas: não encontrado.** Banco não consultado | `Hello_V3.md:138`, `:5` |
| Dashboards do Zapp: tempo de 1ª resposta, SLA, ativas/passivas | SLA de 1ª resposta com amarelo 15 min e vermelho 30 min, só horário comercial [PARCIAL]. **Fórmula do tempo de resposta e conceito de ativa/passiva: não encontrado.** O material lista as telas e tabelas | `Zapp_Web_V2.md:86`, `:117`, `:162`, `:221`, `:251-253` |
| Ligações: quem registra feitas/recebidas, duração, gravação, resumo | Desenho: Hello (`call_sessions`, `call_recordings`, `call_summaries`). Real hoje: **Bitrix24** (5 linhas). O Zapp também tem tabela `calls` ligada ao Bitrix. Gravação do Hello pega só o atendente | `Hello_V3.md:26-29`, `:121`, `:318-320`; `Zapp_Web_V2.md:112`, `:193` |
| E-mail: Fuxico lê Gmail? Estado | **Não em uso.** Pede permissão de leitura, uso NÃO VERIFICADO; funciona como rastreador de enviados. Zapp tem caixa Gmail em código, uso NÃO VERIFICADO | `Fuxico_V2.md:128`, `:256`; `Zapp_Web_V2.md:110-111`, `:373` |
| Resumos por IA | Existem em código no Zapp e no Hello; no Fator X só sobre um banco antigo de WhatsApp | `Zapp_Web_V2.md:108`, `:200`; `Hello_V3.md:95`, `:246`; `Fator_X_V2.md:137` |
| Custo de IA por sistema: Fator X é o dono? Há medição? | Dono dos custos **dele**; tem tela de custo por chamador. **Não há medição por sistema do ecossistema.** O Zapp tem a própria tela "Consumo IA" | `Fator_X_V2.md:244`, `:469`; `Zapp_Web_V2.md:147` |
| Chamados de TI: algum é dono? | **Não encontrado em nenhum.** O Fator X tem plantão e pós-incidente próprios | `Fator_X_V2.md:249-250` |
| Estágio de cada sistema: algum registra? | **Nenhum.** Ver tabela abaixo | — |
| Monitoramento de saúde, backup, integrações | Cada sistema tem o seu, sem central. Ver tabela abaixo | — |

### Estágio de cada sistema, conforme o material (candidato a carga inicial do cadastro do painel Sistemas)

| Sistema | Estágio (texto do material) | Dono | Evidência |
|---|---|---|---|
| Zapp Web V2 | Em construção; equipe no Whaticket; recebe mensagens reais | a preencher | `Zapp_Web_V2.md:9-12`, `:28`, `:32-35` |
| Zapp Web V3 | No ar, a aposentar, congelado até o corte (DD-25, DD-78) | — | `Zapp_Web_V2.md:465-471` |
| Hello V3 | Construído, fora de uso (telefonia no Bitrix) | a preencher | `Hello_V3.md:23`, `:26-29` |
| Fator X V2 | Construído, sem uso de negócio (2 usuários em 08/2026) | a preencher (TI/Diretoria) | `Fator_X_V2.md:8-13`, `:78` |
| Fuxico V2 | Construído; uso NÃO VERIFICADO; plano de aposentar × Q34 | a preencher (Comercial) | `Fuxico_V2.md:24-28` |
| Multiplixe V2 | Em produção; uso não encontrado | RH/Gestão | `Multiplixe_V2.md:16`, `:19` |
| Brindes Web V1 | No ar, vazio (12 produtos pendentes) | NÃO VERIFICADO | `Brindes_Web_V1.md:20-22` |
| Promo Brindes Premium V1 | Prévia privada, lançamento adiado | Coordenação Comercial Premium (sem titular) | `Promo_Brindes_Premium_V1.md:16`, `:21` |
| Promo Brindes V1 | Em produção (site público) | Comercial / Marketing | `Promo_Brindes_V1.md:10-16` |
| Promo Hub | Abandonado / protótipo | a preencher | `Promo_Hub.md:3-5` |
| Cérebro | Infraestrutura de IA; alimentação NÃO VERIFICADA | — | `Cerebro.md:12-24` |
| hermes-promo | Infraestrutura de IA; não mexer | — | `hermes-promo.md:1-7` |

Padrão: **o departamento dono está "a preencher" em quase todos**. O nível "departamento" do Promo 360 (empresa → departamento → colaborador) depende desse preenchimento.

### Monitoramento que já existe em cada sistema (para o painel Sistemas)

| Sistema | Saúde | Rotinas | Integração / fila | Backup | Evidência |
|---|---|---|---|---|---|
| Zapp V2 | `connection-health-check` (5 min), War Room, edges `health`/`status`/`metrics` órfãs, Telemetria BD | 35 cron jobs | `crm_sync_outbox` (parada), `webhook-replay` | não encontrado | `Zapp_Web_V2.md:30`, `:120`, `:180-184` |
| Evolution (V3) | Grafana/Loki/Prometheus, watchdogs | — | RabbitMQ | pgBackRest | `Zapp_Web_V2.md:481` |
| Hello V3 | `health-check`, `/admin/slo`, `/admin/database-health`, `voip-trunks-healthcheck`; `/status` e `/observability` com número fixo | `cron-watchdog-hourly` e outros | `crm_sync_queue`, `/admin/webhook-health` | edge `database-backup` acionada por admin | `Hello_V3.md:83`, `:189-190`, `:227`, `:308-312` |
| Fator X V2 | `health-check`, `synthetic-runner` (1 min), SLO, plantão, pós-incidente | 26 jobs ativos; quais: NÃO VERIFICADO | `/webhook-events`; DLQ só do Slack | `dr-orchestrator`, ensaios de recuperação | `Fator_X_V2.md:246-251`, `:299-301`, `:434` |
| Fuxico V2 | `health-check`, `daily-health-score-snapshot` | 7 crons declarados | `webhook-retry-worker` (2 min) | `cold-archive-verifier` | `Fuxico_V2.md:161`, `:192-194` |
| Promo Brindes V1 | `health`, `cron_heartbeats` | `cron-watchdog` (30 min) | `notification_deliveries` | não encontrado | `Promo_Brindes_V1.md:68-70`, `:80` |
| Brindes Web V1 | `/api/public/health`, observabilidade, web vitals | 13 jobs com watchdog | — | não encontrado | `Brindes_Web_V1.md:58`, `:90`, `:116` |
| Multiplixe V2 | não encontrado | `cleanup-security-logs` | `webhook_deliveries` | não encontrado | `Multiplixe_V2.md:57-61` |

Se as rotinas rodam de fato em produção: NÃO VERIFICADO nos dossiês de Hello e Fuxico (`Hello_V3.md:312`; `Fuxico_V2.md:194`). **Teste de restauração de backup: não encontrado em nenhum dos 12.**

---

## Perguntas em aberto — o que este material responde

| Pergunta | Resposta do material |
|---|---|
| Q23, Q24, Q25 (Estoque, Gravação, Logística) | Não encontrado nesta frente |
| Q27 (Sentinela e Visão) | Não encontrado. Só: o Sentinela envia WhatsApp direto pela Evolution, fora do Zapp (`Zapp_Web_V2.md:361`) |
| Q28 (Sistemas) | Parcial: nenhum sistema registra estágio nem ocorrência em lugar comum; cada um tem monitor próprio; há número fixo em telas de saúde (tabelas acima) |
| Q36 (previsões) | Só previsão de volume de ligações em 28 dias no Hello (`Hello_V3.md:239`) e ideias abandonadas no Promo Hub (`Promo_Hub.md:58-67`). Vendas, impostos, contas: não encontrado |
| Q40 (como medir produtividade) | Não responde. Mostra o que os sistemas **já medem por pessoa** (nota de chamada, ranking, conquistas, XP) e que há dado fabricado no ranking do Hello (`Hello_V3.md:149`) |
| Q41 (comparação entre pessoas) | Não responde. Zapp, Hello e Multiplixe têm ranking/gamificação; o material diz que ranking de vendas é do Champions (`Multiplixe_V2.md:29`) |
| Q42 (cruzamento) | Não encontrado |
| Q45, Q46, Q47, Q48 (frete e margem) | Não encontrado nesta frente |
| Q50 (quem entra na administração) | Não encontrado |
| Seção 6 — campos nos sistemas donos | Estágio e registro de ocorrências: **não existem**. Demais campos são de outras frentes |
| Seção 6 — custo de IA para os resumos | Não encontrado valor. Há telas de custo no Fator X e no Zapp, sem número no material |
| Seção 6 — onde nascem motivo de perda, revisões de layout, data do evento | Nenhum dos 12 é dono. Zapp tem "Oportunidade perdida" por conversa; site fecha sem motivo; site guarda "prazo desejado" |
| Seção 4 — gravação e resumo de ligações | Hello tem consentimento, retenção e redação; grava só o atendente (`Hello_V3.md:121`, `:256-257`) |
| Seção 4 — e-mail corporativo | Zapp tem cliente Gmail completo; Fuxico pede leitura de toda a caixa. Quais contas: NÃO VERIFICADO |
| Seção 4 — cobrança fora do expediente | SLA do Zapp ainda sem pausa fora do horário (`Zapp_Web_V2.md:253`) |
| Seção 4 — ponto novo | Biometria de voz no Hello (`Hello_V3.md:128`) não está na lista de pontos legais |

---

## Lido (deste bloco)

Lidos inteiros, do começo ao fim:

| Arquivo | Linhas |
|---|---|
| `_tmp/claude/promo360-D/INSTRUCOES-LEITOR.md` | 53 |
| `_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 47 |
| `_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 250 |
| `_docs/Promo_360/paineis/09-comunicacao.md` | 221 |
| `_docs/Promo_360/paineis/13-sistemas.md` | 200 |
| `sistemas/Zapp_Web_V2.md` | 517 |
| `sistemas/Hello_V3.md` | 505 |
| `sistemas/Fator_X_V2.md` | 547 |
| `sistemas/Fuxico_V2.md` | 338 |
| `sistemas/Multiplixe_V2.md` | 119 |
| `sistemas/Brindes_Web_V1.md` | 191 |
| `sistemas/Promo_Brindes_Premium_V1.md` | 90 |
| `sistemas/Promo_Brindes_V1.md` | 150 |
| `sistemas/Promo_Hub.md` | 111 |
| `sistemas/Cerebro.md` | 39 |
| `sistemas/Ideias_de_Novos_Sistemas.md` | 34 |
| `sistemas/hermes-promo.md` | 7 |
| **Total** | **3.419 linhas em 17 arquivos** (12 de sistema = 2.648 linhas) |

Não lido, e por quê:
- As decisões **DD-03, DD-25, DD-35, DD-45, DD-74, DD-78** e as regras RN-06, RN-16, RN-36 são citadas nos arquivos, mas o texto delas está na Parte 10 do manual, fora da lista desta tarefa. A contradição do e-mail (Fuxico × Zapp) depende desse texto.
- Os painéis 01 a 08 e 10 a 12 não eram desta tarefa; onde cito "painel Comercial" ou "Pessoas", é pelo que está em `MELHORIAS-E-DECISOES.md`.
- Nenhum repositório, banco ou servidor de arquivos foi aberto: tudo o que está aqui vem dos dossiês.


---

# PARTE C — O que o Catálogo de Sistemas acrescenta

Duas metades do catálogo. Trazem o mapa rápido, os 13 conflitos entre dossiês, as telas de BI existentes, o estágio de cada sistema e uma ficha complementar por sistema.


---

<!-- bloco C1-catalogo-1-1621 -->

## Bloco — C1 — Catálogo de sistemas (A-CATALOGO-DE-SISTEMAS.md, linhas 1–1621) × Promo 360

Leitor: frente D, parcial C1. Somente leitura. Evidência no formato `A-CATALOGO:linha` (arquivo
`Promo_Ecossistema/ECOSSISTEMA/capitulos/A-CATALOGO-DE-SISTEMAS.md`). "Inferência" está sempre marcada.
Retrato do catálogo: 06/12/2026, versão 1.3, com emendas até 22/12/2026 (A-CATALOGO:3, 40, 43).

Regra de leitura do catálogo que o painel precisa respeitar (A-CATALOGO:11-19):
- Nenhum sistema está em produção; todos em implantação. Marcas: [CONSTRUÍDO], [CONSTRUÍDO, SEM TESTE], [PARCIAL],
  [A CONSTRUIR], [DEFEITO], NÃO VERIFICADO.
- "Tabela vazia, 0 registros ou dados de teste não são falha" (A-CATALOGO:19). Bate com a regra do Promo 360 de cinza
  para "sem dado" e de separar sinal de vida de movimento (MELHORIAS:83, 196).

---

## Mapa rápido (A-CATALOGO:32-77)

`*` = papel tirado do dossiê; o dono ainda não confirmou (A-CATALOGO:77).

| Categoria (camada) | Sistema | Papel | Estado conforme o catálogo | Linha |
|---|---|---|---|---|
| Comercial e Clientes | Promo Champions V2.1 | Centro e dono do pedido | Construído, exercitado com dados de teste (957 vendas de teste em 02/12). Crédito: ida exercitada, volta sem teste. Não recebe o orçamento completo do Gifts nem chama o Singu | 36 |
| Comercial e Clientes | Promo Gifts V4 | Produtos, gravações e orçamento | Catálogo e gravação construídos (~8,5 mil produtos, ~28,4 mil preços de gravação). Orçamento exercitado (~4 orçamentos, 5 pedidos). Envio ao Champions [DEFEITO]: aponta para o banco antigo | 37 |
| Comercial e Clientes | Singu V2 | Clientes, fornecedores e transportadoras | Cadastro carregado (56.979 empresas ativas; 35.122 clientes com vendedor). Tela de empresas não mostra ao vendedor a própria carteira. Rodízio ligado, à espera das compras do Champions | 38 |
| Comercial e Clientes | Promo Lux V2 | Acha empresas do perfil ideal (ICP) e cadastra no Singu | Nota ICP, raspagem e enriquecimento construídos; banco em implantação (5 empresas). Envio ao Singu [A CONSTRUIR] | 39 |
| Comunicação | Zapp Web V2 | Canal único de conversa (WhatsApp/e-mail) | Zapp oficial (dono, 22/12/2026; DD-25). Construído. A equipe ainda responde pelo celular (06/12: 626 respostas no celular em 7 dias, nenhuma pela tela) e atende pelo Whaticket enquanto o V2 é construído (22/12). Transferir funciona; encerrar sem uso desde 27/09 | 40 |
| Comunicação | Hello V3 | Central telefônica | Construído; uso NÃO VERIFICADO; as 5 linhas seguem no Bitrix24 até a portabilidade | 41 |
| Comunicação | Fuxico V2 | Rastreio de e-mail do Gmail → Champions/Supply | Rastreio construído; hoje só entrega ao Bitrix/Slack. Fica no ecossistema (DD-03) | 42 |
| Comunicação | Zapp Web V3 | Linha paralela do Zapp, a aposentar | Não é a próxima versão; congelado até o corte; falta o dono marcar a data. Em 22/12 ainda no ar na VPS e recebendo código | 43 |
| Comunicação | Evolution API Stack | Servidor de WhatsApp | Em uso por vários sistemas, cada um direto; no alvo só o Zapp fala com ele | 44 |
| Operação do Pedido | Promo Design V2 | Mockup/arte e fechamento de O.S. | O.S. → Fast exercitada (24/11), sem o arquivo. Envio ao Supply desligado desde 03/12 (PND-10). Artes ainda no Bitrix24 e num app da VPS | 45 |
| Operação do Pedido | Promo Supply V2 * | Compras | 284 itens do Champions (24–26/11) parados na triagem, sem valor nem prazo. Compras opera por WhatsApp e planilha | 46 |
| Operação do Pedido | Fast Gravações V2 * | Gravação e manuseio | Fila/Kanban exercitada (~650 ordens). 93% do banco é log de erro; aviso ao Bitrix falha em silêncio | 47 |
| Operação do Pedido | Estoki V2 * | Recebimento, triagem, estoque, romaneio | Recebe o catálogo do Gifts (20.877 produtos); triagem e romaneio em pequena escala (37 lotes, 25 romaneios) | 48 |
| Operação do Pedido | Loggi Flow V2 * | Frete: cotação, coleta, despacho, rastreio | Construído; banco em implantação (teste apagado em 05/12); 5 transportadoras | 49 |
| Operação do Pedido | Lalamove V2 * | Corridas urbanas | 50 pedidos de demonstração; nunca operou corrida real; operação segue no portal/app da Lalamove | 50 |
| Financeiro | Promo Finance V2 * | Crédito, NF, boleto, cobrança, pagamentos | Crédito exercitado em teste (160 análises, nenhuma decidida). Emissão de NF desligada na tela. NF e pagamento reais no Painel Financeiro da VPS | 51 |
| Financeiro | Tributus * | Planejamento tributário | Não é sistema separado: módulo do Finance | 52 |
| Financeiro | Painel Financeiro da VPS | Onde NF e pagamento reais acontecem hoje | Em uso (n8n + Bling); a ser substituído pelo Finance. Sem ficha completa | 53 |
| Pessoas e Gestão | Departamento Pessoal V3 | Colaboradores e cargos | Construído; 16 colaboradores cadastrados (01/12); departamentos e cargos de demonstração | 54 |
| Pessoas e Gestão | Visão V2 | Videomonitoramento com IA | 19 câmeras e 993 alertas após limpeza de dados falsos (PR #268); não lê nenhum sistema | 55 |
| Pessoas e Gestão | Sentinela V2 | Monitoramento dos PCs | Alertas exercitados até 11/08/2026 (483 WhatsApp, 504 Slack). Cópia de Singu, DP e Gifts entrou em 06/12 (#546), com chave de administrador | 56 |
| Pessoas e Gestão | Task Gifts V2 | Gamificação dos colaboradores | Construído; sem usuários finais (auditoria 08/2026) | 57 |
| Pessoas e Gestão | Match * | Recrutamento e seleção | Duplica o recrutamento do DP V3, em outro banco | 58 |
| Pessoas e Gestão | Multiplixe V2 * | Treinamento interno | Construído (320+ testes); uso não informado | 59 |
| Sites para clientes | Promo Brindes V1 | Site público e pedido de orçamento | Pedido chega por e-mail; não vira lead no Singu nem no Champions. WhatsApp pronto e desligado | 60 |
| Sites para clientes | Brindes Sicoob V2 | Portal das cooperativas Sicoob | 14 pedidos de teste; faz pedido, aprovação por link, arte, NF e envio por conta própria, sem ponte com o Champions | 61 |
| Sites para clientes | Promo Brindes Premium V1 | Vitrine premium | Prévia técnica privada, 8 produtos, não coleta leads | 62 |
| Sites para clientes | promo-site-porto | Site WordPress, sem git | Papel NÃO VERIFICADO. Sem ficha completa | 63 |
| Plataforma e IA | promo-tarefas | Componente comum de tarefas, kanban, calendário e robôs (DD-88, DEC-01) | Repositório criado em 06/12; PRs #1 a #4 mescladas; adoção nos sistemas [A CONSTRUIR] | 64 |
| Plataforma e IA | promo-acessos | Componente comum de acessos (matriz no DP V3) | [A CONSTRUIR] | 65 |
| Plataforma e IA | Fator X V2 | Fábrica dos agentes de IA | Construído; nenhuma função de negócio com execução registrada; só o Sales Machine o usa; lê bancos antigos de RH e WhatsApp | 66 |
| Plataforma e IA | Cérebro * | Memória das IAs | Não é sistema de negócio | 67 |
| Descontinuados / fora do fluxo | Sales Machine V1 * | Prospecção ativa (motor vai para o Champions, plano-D21) | Ligação com o Lux [DEFEITO]. Porte não começou | 68 |
| Descontinuados / fora do fluxo | Brindes Web V1 (BrindesHub) * | Marketplace de brindes de terceiros | Negócio à parte; 12 produtos pendentes | 69 |
| Descontinuados / fora do fluxo | People Hub V2 e My Place V2 * | "Absorvidos" pelo DP V3 | Só no papel: apps no ar, nenhum código portado | 70 |
| Descontinuados / fora do fluxo | Promo Hub * | Nenhum papel ativo | Protótipo com dados aleatórios / monorepo abandonado | 71 |
| Descontinuados / fora do fluxo | Singu V1 | Versão antiga do Singu | Arquivar depois de conferir. Sem ficha completa | 72 |
| Descontinuados / fora do fluxo | Bitrix24 | A aposentar | Leads vivos (~17 por dia útil) e cadastros; cartões de processo eram teste | 73 |
| Descontinuados / fora do fluxo | Ideias de Novos Sistemas * | Planilha, não é sistema | — | 74 |
| Descontinuados / fora do fluxo | hermes-promo * | Bot de infraestrutura | Só identificação (ordem do dono: não trabalhar nele) | 75 |

Leituras para o Promo 360 (inferência, a partir do mapa):
- O painel "Sistemas" (13) tem de listar 38 linhas de sistema, não só os ~20 donos de indicador. O estágio de cada
  um hoje só existe neste catálogo (texto), não em tabela ou evento.
- Fontes que os painéis 01/02/09/05 citam e que hoje NÃO estão em uso real: Zapp V2 (equipe no celular e no
  Whaticket — A-CATALOGO:40), Hello V3 (linhas no Bitrix — :41), Fuxico (só entrega a Bitrix/Slack — :42), Supply
  (Compras em WhatsApp e planilha — :46), Finance (NF e pagamento reais na VPS — :51, 53). Esses painéis nascem cinza.
- O painel não prevê fonte para: Brindes Sicoob V2 (pedido, aprovação, NF e envio próprios, sem ponte com o
  Champions — :61), Promo Brindes V1 (pedido de orçamento por e-mail, fora de Singu/Champions — :60) e Bitrix24
  (~17 leads por dia útil ainda vivos — :73). Vendas e leads desses três ficam fora de "funil" e "faturamento".

---

## Conflitos entre dossiês (A-CATALOGO:79-124) e o que cada um afeta no Promo 360

| Nº | Conflito (o material diz) | Estado | Efeito no Promo 360 (inferência) | Linha |
|---|---|---|---|---|
| 1 | Fuxico V2: mantido. DD-03 (06/12) substitui plano-D34 e plano-D8/FU-01 (aposentar o Fuxico) | Resolvido | Confirma Q34a/Q34b: e-mail entra pelo Fuxico. Ver ficha do Fuxico para o que ele já mede | 83-85 |
| 2 | Dono das transportadoras: Singu (DD-03); o Loggi guarda só os dados de API ligados ao cadastro do Singu | Resolvido | Painel Logística: cadastro de transportadora vem do Singu; cotação/rastreio do Loggi. Uma chave só (id do Singu) | 86-87 |
| 3 | Recrutamento duplicado: Match e `/recrutamento` do DP V3, em bancos diferentes | Aberto | Painel Pessoas: dois números para "vagas/candidatos". Escolher um dono antes de ligar | 88 |
| 4 | Destino da O.S.: hoje toda O.S. "Pronta" vira trabalho no Fast. DD-11 (14/12/2026): Fast recebe só a O.S. interna; a externa vai ao fabricante por e-mail, com aviso por WhatsApp — [A CONSTRUIR] | Decidido, não construído | Painel Gravação: hoje o Fast conta como "interna" ordens que são de gravadora externa. Gravação externa não terá evento de sistema (vai por e-mail): o indicador "gravadora externa" fica sem fonte | 89-95 |
| 5 | Champions → Supply: 284 itens parados na triagem; Champions não manda valor nem prazo; e-mails dos vendedores não batem com usuários do Supply; plano-D12 manda pausar; nada novo desde 26/11 | Aberto | Painel Compras: "tempo do pedido fechado até a compra emitida" e "fila aguardando compra" nascem com fila falsa de 284 itens de teste e sem valor. "Economia realizada" impossível sem valor no item | 96-100 |
| 6 | DP V3 → Sentinela: dossiê do DP diz que ninguém consome o DP; o Sentinela tem leitura nova (06/12, #546), sem agendamento | Aberto | Painel Pessoas/Sentinela: a cópia de colaboradores no Sentinela pode estar velha (sem agendamento). O painel deve ler colaborador do DP, não da cópia | 101-102 |
| 7 | Multiplixe × Multiplix: Multiplixe só faz treinamento; disparo em massa é o módulo "Multiplix" do Zapp | Esclarecido | Painel Comunicação: "disparo em massa não conta como contato" (09-comunicacao.md:37) — a fonte do disparo é o Zapp/Multiplix | 103-104 |
| 8 | Duas Evolution: `wpp2` (VPS) em Champions, Singu e Zapp V3; `PRINCIPAL` (Evolution GO, Hostinger) no Zapp V2 e no Loggi. Mesmo número? NÃO VERIFICADO | Aberto | Painel Comunicação: mensagens de WhatsApp podem sair por fora do Zapp V2 (Champions, Singu, Loggi, Zapp V3). Tempo de resposta e volume medidos só no Zapp V2 ficam subcontados | 105-107 |
| 9 | Segurança: senha de produção no histórico público do Estoki (SEC-01); chave do My Place vazada sem troca confirmada; chave e senha no Brindes Web V1 | A tratar com o dono | Painel Sistemas: três itens para "Aguardando sua aprovação"/risco. Há segredo citado (sem valor) no catálogo | 108-110 |
| 10 | Saldo do fabricado: RN-21 — sinal de no máximo 50%; saldo só depois que a triagem do Estoki aprova (RN-34: pagamento retido com ocorrência aberta) | Decidido | Painel Financeiro/Compras: "contas a pagar previstas" de fabricado dependem do evento de triagem aprovada do Estoki. Regra pronta para alerta "saldo pago antes da triagem" | 111-114 |
| 11 | Modo fiscal do pedido: DEC-04 (06/12) — vendedor escolhe no pedido, campo obrigatório, sem padrão por cliente (RN-18) | Decidido | Painel Financeiro/Rentabilidade: recorte por modo fiscal nasce no pedido (Champions), não no cadastro (Singu) | 115-117 |
| 12 | Quem decide o vendedor do cliente: três lugares — carteira do Singu (`customers.vendedor_id`), regra de distribuição do Zapp e `/lead-routing` do Champions (PR #878). Sugestão: a carteira do Singu manda | Aberto (dono) | **Afeta todo recorte "por vendedor"** (Comercial, Comunicação, Rentabilidade): o mesmo cliente pode ter três vendedores. Sem a decisão, "cobertura de carteira" e "carga por vendedor" dão números diferentes conforme a fonte | 118-121 |
| 13 | Telas de venda no Singu: comissão, funil e metas são do Champions, mas o Singu ganhou comissões do vendedor (PR #453, 02/12) e funil de vendas (PR #378, 26/11). Sugestão: congelar no Singu | Aberto (dono) | **Dois números para o mesmo indicador:** funil e comissão em Singu e em Champions. O painel Comercial deve ler só do Champions | 122-124 |

---

## Dashboards executivos existentes (telas de BI/dashboard citadas no catálogo, linhas 1–1621)

**Regra de leitura:** "reuso" aqui é reuso de **definição ou consulta**, nunca da tela. Quatro sistemas têm tela de gestão com número que não vem de dado real (marcados ⚠). O catálogo quase nunca dá a rota nem a fórmula das telas de BI; onde não dá, está escrito "rota não listada" / "fórmula não descrita".

| Sistema | Tela / rota | O que calcula (segundo o catálogo) | Estado e confiabilidade | Reuso possível no Promo 360 | Outro sistema calcula o mesmo? | Linha |
|---|---|---|---|---|---|---|
| Champions | Painéis geral, SDR, Closer, por vendedor, painel montável (rotas não listadas) | Indicadores de vendas por papel e por vendedor | [CONSTRUÍDO]; 957/957 vendas e 574/575 cotações são de teste | Definições de funil e de papel (SDR × Closer) para o painel 02. Recorte "por vendedor" só sem ranking | Singu (`/pipeline`, `/metas`), Lux (Deals), Hello (`/deals`), Zapp (`sales_deals` vazia) | 155, 194 |
| Champions | `/pipeline` (Kanban 7 colunas) | Negócios por etapa; ao mover para "Perdido" grava motivo, concorrente e detalhe (`sales.loss_reason`) | [PARCIAL] — motivo é opcional | **Fonte do motivo de perda** (painel 02) | Singu `/pipeline` (3 negócios); Lux Deals (6) | 156-157 |
| Champions | "BI e previsão" (~40 telas; rotas não listadas) | Análises, relatórios e previsão de vendas | [CONSTRUÍDO], "exercitado só com dados de teste" | Previsão (Q36): conferir a fórmula antes de pedir outra ao Fator X | Singu forecast; Fator X (previsão do painel 02) | 168 |
| Champions | Pós-venda: NPS, saúde do cliente, visão 360, alertas de churn | Satisfação e risco de perda do cliente | Só dados de teste | Definição de "cliente em risco" — mas a regra oficial é a DD-41 do Singu | Singu `/carteira` (em risco), Zapp (risco de perda por IA) | 169 |
| Champions | Metas, ranking, "Race Arena", `/desafios`, `/competitive-seasons` | Placar e gamificação entre vendedores | [CONSTRUÍDO] | **Não reusar:** contraria "sem placar entre pessoas" | Fast (ranking), Loggi (ranking/XP), Hello (ranking), Singu (`/metas`) | 167, 173 |
| Gifts | "BI e IA" (rotas não listadas) | Painéis e inteligência comercial | [CONSTRUÍDO]; volume mínimo (~4 orçamentos) | Baixo, até haver orçamento real | Champions BI | 287, 331 |
| Gifts | Kanban de orçamentos | Orçamentos por situação; lembrete de follow-up em 2+ dias | [CONSTRUÍDO] | Definição de "orçamento parado" | Champions `/pipeline` | 279, 282 |
| Gifts | Inteligência de estoque/preço do fornecedor; `/admin/validade-precos` | Velocidade de venda 7/30/90 dias, dias até a ruptura, curva ABC, sinais (hot, risco de ruptura, parado, oportunidade de negociação); preço defasado > 60 dias | [CONSTRUÍDO]; uso NÃO VERIFICADO; depende das leituras do fornecedor (Spot parou sem aviso) | **Alto** para os painéis 05 e 06: definições prontas de ruptura e de item parado | Estoki "Análises"; Supply (recompra) | 292-293 |
| Singu | `/carteira` | Carteira do vendedor e do gestor: quem ativou, inativou, está em risco | [PARCIAL] — falta a entrada das compras | **Alto**: é a fonte da regra DD-41 (ativo / ex-cliente / prospect; avisos 90/60/30/15) | Champions (churn), Zapp (`client_wallet_rules` vazia) | 430 |
| Singu | `/pipeline`, `/metas`, `/comissoes`, forecast | CRM de vendas paralelo | [PARCIAL], 3 negócios; sobrepõe o Champions | Não reusar (conflito 13: funil e comissão em dois sistemas) | Champions | 404, 433 |
| Singu ⚠ | "Inteligência e IA" (dashboard, insights, DISC) | Insights de cliente | **"há números fixos e dados fictícios"** | Não reusar | Fator X; Zapp copiloto | 436 |
| Singu | Lead scoring; `/empresas` analytics; nota de fornecedor e de transportadora | Nota de empresa; nota 0–100 de fornecedor e de transportadora (motor de mar/2026) | Scoring: 100% "novo". Motores de nota: existem, **sem uso** | **Alto** para 05 e 08: um só motor de nota, em vez de três | Supply (desempenho), Estoki (score de fornecedor), Loggi (escolha de transportadora), n8n (ranking) | 432, 423, 1166, 1498 |
| Lux | Mapa por nota; Pipeline Deals; painel "Gmaps/Promo" (VPS) | Empresas prospectadas por nota IPC; negócios próprios | Base quase vazia (5 empresas) | Só a definição "qualificada = nota ≥ 60" | Champions (funil); Singu (scoring); Fuxico (scoring) | 576, 579, 588 |
| Zapp V2 | Filas, SLA e distribuição | Prazo de 1ª resposta por fila; rebalanceio | [CONSTRUÍDO]; sem uso real (0 respostas pela tela) | **Alto** quando a equipe usar a tela: é a medida central do painel 09. Metas de 5 min/2 h dos documentos não são regra do dono | Whaticket (operação real, fora do ecossistema); Zapp V3 | 689, 728, 746 |
| Zapp V2 | Monitor Evolution | Saúde e reconexão da conexão de WhatsApp | [CONSTRUÍDO] | Painel 13 e "alarme de silêncio" | — | 700, 767 |
| Hello ⚠ | "Supervisão e qualidade" | Painéis, notas de qualidade, coaching, escalas, ranking | **"números fixos e botões que criam dados fictícios em produção"** | Não reusar. Telefonia real está no Bitrix | Zapp (discador) | 823, 844 |
| Hello | `/deals`, `/accounts`, `/renewals`, `/cadences` | CRM paralelo | [PARCIAL], fora do papel | Não reusar | Champions | 825 |
| Fuxico | "Analytics" | Abertura e clique por período, hora, país e aparelho | [CONSTRUÍDO, SEM TESTE]; benchmark NÃO VERIFICADO | Só o **clique** (o painel 09 trocou "aberto" por "clique") | Gifts (`quote_approval_tokens`), Champions (link do PDF) | 908 |
| Fuxico ⚠ | Sequências, massa, lote, mala direta, A/B | "Enviados" e métricas de campanha | **[DEFEITO]: contam e-mails que nunca saíram; "os relatórios dessas telas não valem"** | Não reusar | — | 911, 935 |
| Design | "Painel"; painel de O.S. por status/técnica | Métricas do dia, custo/uso de IA; O.S. por status e por técnica | [CONSTRUÍDO]; 20 O.S.; processo real no Bitrix | Custo de IA por organização (painel 13); fila de O.S. quando houver uso | Fast (fila por técnica) | 988, 991 |
| Supply | Acompanhamento (kanban, faixa de prazo); desempenho de fornecedor; centro de custo | Compra por etapa, prazo, nota do fornecedor, orçamento por centro de custo | [PARCIAL]; último pedido em 06/08 | Estrutura das etapas da compra (painel 05) | Painel Compras da VPS (operação real); Singu (nota); Estoki (score) | 1098, 1101, 1103, 1134 |
| Supply ⚠ | Sourcing, licitações, negociação IA, recompra | Sugestões e leilão reverso | **"várias telas com números fixos"** | Não reusar | Gifts (oportunidade de negociação) | 1105 |
| Fast | "Indicadores" | KPIs, **OEE**, controle estatístico, BI, custeio ABC (fórmulas não descritas) | [CONSTRUÍDO, SEM TESTE]; exercício NÃO VERIFICADO; base real de ~650 ordens | **O mais promissor da faixa** para o painel 07: há dado real e API de consulta (`erp-api`). Conferir fórmulas antes | — (nenhum outro calcula OEE) | 1221, 1216 |
| Fast | Fila/Kanban por técnica; painel do operador; turnos | Ordens por técnica e status; quantidade, perdas, tempos | [CONSTRUÍDO], em uso | Alto: fila, perdas e tempo real por ordem | Design (O.S. por técnica); Bitrix (histórico até mar/2026) | 1213-1214 |
| Fast | Gamificação (produtividade, ranking) | Ranking por operador | [CONSTRUÍDO] | **Não reusar** (sem placar) | Champions, Loggi, Hello | 1220 |
| Estoki | "Análises" | KPIs, alertas, divergências, score de fornecedor, rastreabilidade | [CONSTRUÍDO]; 37 lotes, 11 triagens; NF nasce "recebida" e volumes inventados na tela [DEFEITO] | Definições de divergência e de trocas/devoluções (painel 06) | Supply (recebimento/estoque próprios); Singu (nota de fornecedor) | 1331, 1391 |
| Loggi ⚠ | Dashboard, Analytics, **Executivo**, **SLA**, **OTIF**, Calendário | KPIs de coleta e entrega | **[PARCIAL]: "sem dado, o dashboard mostra números inventados ('92% no prazo')"**; banco com dados fictícios de 26/08 | Só os nomes dos indicadores (OTIF, SLA). Não reusar consulta sem auditoria | Lalamove (SLA próprio); n8n (tracking, ranking de transportadoras) | 1426, 1472 |
| Loggi | Financeiro do frete (Custos, Inteligência, Conciliação, Alertas) | Custo por transportadora; fatura de frete | [PARCIAL]: "conciliação pode pagar duas vezes"; "R$ 1.500" vira R$ 1,50 | Estrutura de custo por transportadora (painéis 08 e 03) | Finance (pagamento do frete); Estoki (frete próprio) | 1436, 1482 |
| Lalamove | Analytics e relatórios; "Guardian" | Métricas, SLA, mapa de calor; motorista parado, desvio, atraso | [CONSTRUÍDO, SEM TESTE]; **relatório avançado lê colunas nunca gravadas**; dados de demonstração | Definições de alerta de corrida (parado, desvio, atraso) e fórmula do custo real da corrida | Loggi (integração Lalamove própria) | 1549, 1552, 1572, 1590 |

**Mesma conta em mais de um lugar (escolher uma fonte antes de construir):**
1. **Funil/negócios:** Champions × Singu × Lux × Hello × Zapp (conflito 13, A-CATALOGO:122-124). Dono no desenho: Champions.
2. **Comissão e metas:** Champions × Singu (conflito 13).
3. **Previsão de vendas:** Champions ("BI e previsão") × Singu (forecast) × Fator X (02-comercial.md:40).
4. **Cliente em risco / inativo:** Singu `/carteira` (DD-41) × Champions (churn) × Zapp (risco por IA) × painel 02 ("inativo = 12 meses").
5. **Nota de fornecedor:** Singu (motor) × Supply (desempenho) × Estoki (score) — A-CATALOGO:1166, 1101, 1331.
6. **Nota de transportadora:** Singu (motor) × Loggi (pesos 40/30/20/10 da escolha) × n8n "Ranking de Transportadoras" — A-CATALOGO:1498, 1483, 1508.
7. **Entrega no prazo (OTIF/SLA):** Loggi × Lalamove × n8n ("Risco de Atraso", "Entregas Paradas") — A-CATALOGO:1426, 1552, 1508.
8. **Ranking entre pessoas:** Champions, Fast, Loggi, Hello — todos contrários à regra do Promo 360.
9. **Custo de IA:** só o Design mede o próprio; Zapp (8 funções), Hello (22), Supply (7), Estoki (7), Loggi (3), Fast (2), Lalamove (1) chamam o provedor direto, sem o Fator X (A-CATALOGO:699, 822, 1147, 1365, 1479, 1224, 1585). O "custo de IA por sistema" do painel 13 não tem fonte única.

---

## Fichas por sistema

### Promo Champions V2.1
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Centro do ecossistema e dono do pedido: envia orçamento, follow-up, registra aprovação, converte em pedido, acompanha etapas, pós-venda, metas e comissão. Dono: Comercial (A-CATALOGO:134, 150) |
| Telas de dashboard/BI/indicadores | Painéis: geral, SDR, Closer, por vendedor, painel montável [CONSTRUÍDO] (:155). BI e previsão: cerca de 40 telas de análise, relatórios e previsão [CONSTRUÍDO], "exercitado só com dados de teste" (:168). Pós-venda: NPS, saúde do cliente, visão 360, alertas de churn — só dados de teste (:169). Metas, ranking, "Race Arena", desafios (:167). `/pipeline` (Kanban 7 colunas, :156-157), `/lead-routing` (:158), `/desafios`, `/competitive-seasons` (:173), `/automacoes` [DEFEITO] (:165). O catálogo não lista as rotas das ~40 telas de BI. Não aponta número inventado/aleatório nelas; aponta que 957/957 vendas, 101/101 clientes e 574/575 cotações são de teste (:194) |
| Tabelas, visões e eventos com indicador útil | `sales.loss_reason` (:157); `quotes_inbound` (:178); `quote_sync_logs` (vazio, :179); `salespeople` (:233); `clients` (:204); `products` (17 linhas, :203); `channel_credentials` (vazio, :197); `workflow_rules` (:165); filas `supply_outbox`, `webhook_outbox` (`deal.won`, `deal.lost`, `deal.stage_changed`, `client.created`), `winloss_webhook_outbox`, `sales_outbox` (:187, 190, 217, 241); eventos `credito.solicitado` (:181), `credito.decidido` (:182), `pedido.criado` (:183), `design.created/updated` (:184); função `fn_convert_quote_to_sale` (:160); gatilho `trg_auto_assign_lead_on_sale` (:158). A construir: `champions.cliente.resumo`, `champions.pedido.status`, `champions.orcamento.status`, `champions.cadencia.passo`, `champions.credito.status`, `champions.posvenda.nps` (:190); `comissao.apurada` (:191) |
| Painéis do Promo 360 que alimenta | 01 Visão geral: vendas fechadas × meta, "já garantido", jornada (etapas 2–4). 02 Comercial: realizado × meta, pedidos fechados por vendedor, ticket, conversão (lado "fechado"), motivo de perda, comissão, carteira (ativos/novos/recompra), previsão. 03 Rentabilidade: comissão. 05 Compras: início do relógio "pedido fechado → compra emitida". 09 Comunicação: reclamações ligadas a pedido, NPS. 10 Pessoas: premiação/comissão (via DP, a construir) |
| Estado de construção e de uso | Em implantação, exercitado com dados de teste; última atividade fora do teste em 15/08/2026; 385 pedidos vêm do teste automático (:194). Porte: 186 rotas, 179 edge functions, 767 migrations, 405 tabelas, 32 crons (:196). Pedido: só "Confirmado" e o crédito são gravados; faltam as etapas seguintes [PARCIAL] (:160). Nenhuma cadência, nenhuma regra de roteamento, nenhuma credencial de WhatsApp cadastrada (:158, 165, 197) |
| Como o painel poderia ler hoje | Fila genérica `webhook_outbox` com `deal.won`, `deal.lost`, `deal.stage_changed`, `client.created` — o catálogo diz que "pode ser reaproveitada"/"servir de modelo" (:190, 217). Fora isso, nada pronto para terceiros: contrato único de integração (CH-11: `integration_outbox` + `integration-inbound`) não existe [A CONSTRUIR] (:241) |
| Dado sensível / restrição de saída | Comissão por vendedor; dados de cliente (auditoria com mascaramento de dado pessoal, :233); transcrição de ligações (:170). Repositório é público (:148) |
| O que teria de ser construído nele | Etapas reais do pedido depois de "Confirmado" e retorno de status de Supply/Design/Fast/Estoki/Finance/Loggi (:160, 217) · motivo de perda obrigatório e também no "Rejeitar" do orçamento (:157, 225) · valor, prazo e vendedor em cada item enviado ao Supply (:224) · gravação (técnica, local, cores) no item do pedido (:210) · id do Singu no cliente (:204, 242) · chamada a `registrar_pedido_erp` do Singu (:186, 221) · venda aprovada → contas a receber no Finance (:187) · evento `comissao.apurada` (:191) · data do evento do cliente: não encontrado na faixa lida |

- **Fórmulas e definições que ele já calcula**
  - Comissão nasce quando a venda vira "ganha"; closer e SDR; aprovar/pagar (:166). Só "Converter" gera comissão; "Aprovar" deixa a venda "Arquivada" e sem comissão — três caminhos, três resultados (:212).
  - Etapas do pedido no desenho: Criado → Confirmado → Em preparação → Enviado → Entregue (:160). Pipeline em 7 colunas (:156).
  - Crédito de 1ª venda: pedido nasce "aguardando crédito" e volta aprovado/reprovado com limite e parcelas (:161, 182).
  - Proposta por e-mail: link do PDF assinado válido por 30 dias (:185).
  - Roteamento de leads: regras por origem, valor e cargo do contato, 3 estratégias (:158).
  - Despachos: `credit-dispatch` e `supply-dispatch` a cada 1 min; `notify-v4-quote-status` a cada 5 min (:180-183). Inferência: cadência de 1 min casa com Q3 (atualizado em até 1 minuto); a de 5 min não.
- **Responde pergunta em aberto**
  - Seção 6 "em qual sistema nasce o motivo de perda" (MELHORIAS:246): nasce no **Champions**, no `/pipeline`, ao mover o negócio para "Perdido": motivo (lista fixa), concorrente e detalhe, em `sales.loss_reason` (PR #889, 04/12/2026) — [PARCIAL], opcional; o "Rejeitar" do orçamento não pede motivo (:157, 225). Não é o Gifts.
  - Q36 (previsões): o Champions já tem "BI e previsão" construído, só com dado de teste (:168). O painel 02 atribui a previsão ao Fator X (02-comercial.md:40). Ver Sobreposição.
  - Q40/Q41 (produtividade e comparação): o Champions tem ranking, "Race Arena", gamificação e painel por vendedor (:155, 167) — é placar entre vendedores, o oposto do que o painel decidiu (02-comercial.md:9).
- **Dono de indicador duvidoso**
  - Motivo de perda: Champions (`sales.loss_reason`), parcial (:157).
  - Comissão, funil e metas: Champions, segundo o catálogo (:122).
  - Data do evento do cliente: não encontrado na ficha do Champions.
- **Gaps**
  - "Pedido fechado = cliente aprovou e formalizou por e-mail" (02-comercial.md:6): não existe aprovação do cliente por e-mail; aprovar é um clique do vendedor (:209). O relógio "aprovação → formalização" não tem evento.
  - Jornada do pedido (01-visao-geral.md:99-112): depois de "Confirmado" nenhuma etapa é gravada (:160) e não há retorno de status dos outros sistemas (:217). A faixa de 12 etapas não tem dado no dono do pedido.
  - "Valor dos pedidos fechados" × Compras: item vai ao Supply sem valor nem prazo (:183).
  - Margem por item/técnica: a gravação se perde na conversão em pedido (:160, 210).
  - Recorte por cliente/ramo: `clients` próprio, casado por e-mail/telefone; o id do Singu é descartado [DEFEITO] (:204, 242). Ramo "vem do Singu" (02-comercial.md:37) não cruza sem essa chave.
  - Premiações reais de incentivo (jul–set/2026) rodam fora dos sistemas: n8n soma as vendas do dia e avisa pelo bot do Bitrix (:173).
- **Contradições**
  - Painel 02: "não há placar entre vendedores" (02-comercial.md:9) × Champions com ranking e "Race Arena" construídos (:167). Decisão do Promo 360 é mais recente (23/12 × retrato 06/12). Não impede: o painel só não exibe o ranking.
  - Painel 02 atribui motivo de perda, funil e conversão ao Gifts (02-comercial.md:16-21); o catálogo põe funil/pipeline e motivo de perda no Champions (:156-157, 122).
- **Insights e melhorias**
  - Campo "concorrente" já gravado junto do motivo de perda (:157): o painel prevê motivo "concorrente", mas não o recorte "perdido para quem".
  - Pós-venda pronto e sem lugar no painel: NPS, saúde do cliente, alertas de churn (:169).
  - Premiações diárias/semanais, bolão e campeonato "100 + 100": o dono já recebe aviso diário das vendas pelo bot do Bitrix (:173). Inferência: é um resumo que ele espera continuar tendo.
  - Curva ABC de clientes, ranking de produtos mais vendidos, mapa de clientes e territórios ficam no Champions (:207) — fonte pronta para "concentração da receita" e "classificação da carteira".
  - Limites de contato por vendedor (ligações e mensagens por dia) configuráveis mas não lidos [DEFEITO] (:165).
- **Sobreposição**
  - Funil e comissão: Champions × Singu (PRs #378 e #453) (:122-124).
  - Vendedor do cliente: Champions `/lead-routing` × carteira do Singu × regra do Zapp (:118-121, 211).
  - Catálogo/preço/estoque/fornecedor locais no Champions sobrepõem Gifts, Supply, Estoki (:171, 203); saída planejada (CH-40 a CH-46), ainda no menu em 07/12 (:207).
  - WhatsApp ao cliente sai direto pelo provedor do vendedor, sem passar pelo Zapp (:185, 205): mensagens fora da medição do painel Comunicação.
  - Previsão de vendas: Champions (BI e previsão) × Fator X (painel 02).

### Promo Gifts V4
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Dono dos produtos e de como cada um é personalizado (técnicas, locais, preço de gravação); onde o vendedor monta o orçamento, que segue para o Champions. Dono: Comercial (orçamento) e Produtos/Compras (catálogo); dono formal NÃO VERIFICADO (A-CATALOGO:251, 268) |
| Telas de dashboard/BI/indicadores | "BI e IA": painéis, inteligência comercial, assistentes de IA [CONSTRUÍDO] (:287) — rotas não listadas no catálogo. Kanban de orçamentos (:279). Histórico de estoque e preço no fornecedor: velocidade de venda 7/30/90 dias, dias até a ruptura, curva ABC, sinais "hot", "risco de ruptura", "parado", "oportunidade de negociação" [CONSTRUÍDO], uso atual NÃO VERIFICADO (:292). `/admin/validade-precos` (:293). O catálogo não aponta número inventado nessas telas; aponta volume mínimo (~4 orçamentos) (:331) |
| Tabelas, visões e eventos com indicador útil | `quote_approval_tokens` (guarda quando o cliente abriu o link) (:280); `discount_approval_requests` (vazia) (:281); `quote_item_personalizations` (sem linhas) (:331); `orders` (5 linhas, sem tela) (:288); `product_deactivation_requests` (:308); `suppliers.default_markup_percent` (:352); `product_group_location_techniques`, `product_component_location_techniques` (:277); `color_equivalences` (:309); funções `can_approve_discount` (:260), `fn_apply_crm_callback` (:318), `get_quote_token_public`, `submit_quote_response` (:280); eventos `quote.sent`, `quote.<status>` (:316-317); callbacks recebidos: approved, rejected, order_created, sent_to_client, expired (:318). A construir: `produto.*`, `gravacao.*`, `ftpt.validada`, `ftpt.versionada`, `ftpt.ajuste_proposto` (:324-326) |
| Painéis do Promo 360 que alimenta | 02 Comercial: orçamentos enviados, em aberto, desconto concedido, alçada, validade/expirado ("sem decisão"), calendário de datas comemorativas. 01 Visão geral: orçamentos abertos em valor. 03 Rentabilidade: custo do produto + gravação, markup, frete CIF/FOB por orçamento. 05 Compras: preço cotado (base da "economia realizada"), variação de preço do fornecedor, fornecedor com reincidência. 06 Estoque: não (estoque é do fornecedor, não o físico). 13 Sistemas: atraso da entrada de fornecedores |
| Estado de construção e de uso | Usado sobretudo como catálogo e motor de gravação: ~8,5 mil produtos, 26,7 mil variantes, 28,4 mil preços de personalização (:330). Orçamento em pequena escala: ~4 orçamentos, 10 itens, 5 pedidos (:331). Banco: 441 tabelas, 149 crons, 5,5 GB (:332). Spot/Stricker sem atualização desde 22/06/2026 (:333). Envio ao Champions [DEFEITO] (:316) |
| Como o painel poderia ler hoje | `mcp-server` expõe orçamentos e pedidos [CONSTRUÍDO] técnico (:290); views públicas de catálogo sem preço (:322); trigger `quote.<status>` com `net.http_post` para URL no Vault — NÃO VERIFICADO (:317). Nenhuma API de indicadores pronta |
| Dado sensível / restrição de saída | Custo e markup; guarda a chave de administrador do Singu na `crm-db-bridge` (há segredo referido em `crm-db-bridge/index.ts`; valor não copiado) (:319, 387); chave PIX de fornecedor em texto livre em `notes` (:385); regra "cada vendedor vê só os próprios orçamentos" NÃO VERIFICADA no código (:299) |
| O que teria de ser construído nele | Envio do orçamento completo ao Champions (itens, gravação, NCM, arquivos) (:357) · aceitar `sent → approved → converted` (:358) · página pública de aprovação (dá "proposta aberta por link") (:365) · alarme de atraso da entrada de fornecedores (:370) · alertas para Compras ("hot", urgente < 3 dias, ABC semanal, lista mensal de negociação) (:292) · marca "fornecedor com reincidência" (:300) · motivo de perda, revisões de layout, data do evento do cliente: não encontrados no Gifts |

- **Fórmulas e definições que ele já calcula**
  - Preço = (produto + gravação) × markup (:276). O markup entra na hora do orçamento e nunca é gravado no custo; o setup é custo e leva o mesmo markup (:294, 301).
  - Preço sugerido nasce como custo × 1,5 (markup 50%); **margem mínima = 2× o custo (V5-13)**; abaixo disso cai na aprovação do diretor comercial; **markup padrão 115% para todos os fornecedores (DD-56, 13/12/2026)** (:352).
  - **Comissão de 4% (DD-32, 14/12/2026)** (:345). Histórico 2019: preço somava tarifa do boleto, frete por peça, comissão 5%, imposto 5%, BV 10–15% (:345).
  - Alçada de desconto por vendedor: padrão 5%/10%; acima, só supervisor, manager ou admin (coordenador não) (:281, 260).
  - Lembrete de follow-up: orçamento parado há 2+ dias (:282).
  - Preço defasado: mais de 60 dias sem conferir com o fornecedor trava o orçamento; estoque baixo = 10 unidades ou menos (Asia: 50) (:293).
  - Sinais de fornecedor: "risco de ruptura" < 7 dias; urgente < 3 dias; leitura a cada 15 min (7h–19h), retrato de 14 dias (:292).
  - Reincidência: 3 ocorrências com o fornecedor do mesmo produto em 90 dias (:300).
  - Gravação: piso R$ 1,50 por peça; 2ª cor +0,80, 3ª +0,75, 4 cores ×3,20, ou desconto da tabela; fotolito A3 +R$ 50 por cor; silk 360° ×1,5 (:294, 301). Mínimo do orçamento = maior entre mínimo da categoria e o da técnica (R8d) (:302).
  - Frete no orçamento: CIF/FOB (:279); o simulador calcula caixas mas não cota transportadora (:283).
  - Selo "Lançamento" expira em 30 dias; campanha de data comemorativa 30 dias antes (:298, 303).
  - Alarme proposto da entrada de fornecedor: 2 ciclos sem atualizar, sincronia que não termina em 4 h, mais de 5% de itens com erro (:370).
- **Responde pergunta em aberto**
  - **Q47 (piso de margem):** o manual já tem regra — margem mínima de 2× o custo (V5-13); abaixo, aprovação do diretor comercial; markup padrão 115% (DD-56) (:352). Inferência: 2× o custo equivale a 50% de margem bruta sobre o preço; serve de valor inicial do alerta "abaixo do piso".
  - Q45/Q48 (frete): o orçamento distingue CIF/FOB (:279); a planilha de 2019 rateava "frete por peça" (:345). Não decide o critério, mas indica o hábito histórico: por quantidade.
  - Seção 6 "motivo de perda, revisões de layout e data do evento atribuídos ao Gifts por dedução" (MELHORIAS:246): **não confirmado**. Motivo de perda está no Champions (:157). Layout oficial é do Design; o mockup do Gifts é rascunho (1 linha gerada) (:257, 284). O Gifts é dono do calendário de **datas comemorativas** (:303), não da data do evento do cliente (não encontrada).
- **Dono de indicador duvidoso**
  - Revisões de layout/arte: Promo Design (o Gifts só tem rascunho) (:257).
  - Custo de IA: 7 funções chamam a IA direto, 17 contando o módulo comum; pela DD-03 a IA deve passar pelo Fator X (:287, 305). Custo por sistema: não encontrado.
- **Gaps**
  - "Orçamentos enviados / conversão" (02-comercial.md:16-18): só ~4 orçamentos; o envio ao Champions vai ao banco antigo e só com cabeçalho (:316, 337). A conversão Gifts → Champions não fecha.
  - "Proposta aberta por link" (09-comunicacao.md:63): a tabela existe, a página pública não; acesso anônimo revogado em 02/12 (:280). A proposta hoje sai por `wa.me` à mão + PDF baixado (:327) — sem rastro.
  - "Desconto concedido" por alçada: `discount_approval_requests` vazia (:281).
  - "Margem por item": `quote_item_personalizations` sem linhas (:331).
  - "Pedido de orçamento recebido" (02-comercial.md:15): nenhum registro no Gifts do momento em que o cliente pediu; não encontrado.
- **Contradições**
  - MELHORIAS Q47 diz "não há referência para propor"; o catálogo traz margem mínima de 2× o custo (V5-13) e markup 115% (DD-56, 13/12/2026). O manual é anterior (13/12) à dúvida (23/12): a regra já existia.
  - Painel 02 trata o Gifts como dono do funil e do motivo de perda (02-comercial.md:16-21); o catálogo diz que envio ao cliente, follow-up, pedido e metas são do Champions (:254-255) e que a aprovação do cliente é registrada no Champions (DD-20) (:348).
- **Insights e melhorias**
  - Sinais de mercado do fornecedor (hot, ruptura, parado, oportunidade de negociação) e similares de outros fornecedores (69 grupos, ~35% do catálogo) (:292, 310): indicador novo para Compras — "itens vendáveis em risco de ruptura no fornecedor".
  - "Preço defasado" (> 60 dias) como indicador de qualidade do orçamento (:293).
  - Tetos diários de consulta dos fornecedores (SPOT 96/dia de estoque; XBZ 36 por CNPJ, com bloqueio em mar/2026) (:369): alerta para o painel Sistemas.
  - A Spot parou em 09/02 e em 22/06/2026 "sem ninguém perceber" (:370): caso concreto de "fonte parada" para o painel 13.
  - Cadastro incompleto para compra (XBZ sem código) (:297) e 124 variantes esperando decisão de cor (:307): fila de qualidade de cadastro.
- **Sobreposição**
  - Lembrete de follow-up (2+ dias) no Gifts × follow-up do Champions (:282, 342). O painel usa 3 dias úteis (02-comercial.md:56) e 2 dias úteis (09-comunicacao.md:60): três limites para o mesmo conceito.
  - Restos de pedido, comissão e metas no Gifts (`orders`, 5 linhas) × Champions (:288, 342).
  - Catálogo: Gifts (dono) × espelho no Singu (`products`, 7.974) × catálogo do Champions (17) (:343).

### Singu V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Dono de clientes, fornecedores e transportadoras (empresas, contatos, telefones); guarda a carteira de cada vendedor, o rodízio de ex-clientes (DD-41) e o histórico de toda interação, para sempre (DD-45). Dono: "(a preencher)"; na prática, Comercial (A-CATALOGO:396-400, 418) |
| Telas de dashboard/BI/indicadores | `/carteira`: painel do vendedor e do gestor (quem ativou, inativou, está em risco) [PARCIAL] — falta a entrada das compras (:430). `/empresas` com analytics (:423). `/rodizio` (:431). CRM de vendas: `/pipeline`, `/metas`, `/comissoes`, forecast, `/erp` [PARCIAL], 3 negócios, sobrepõe o Champions (:404, 433). "Inteligência e IA (dashboard, insights, DISC, assistente)" [PARCIAL] — **"há números fixos e dados fictícios"** (:436). Lead scoring: 100% das empresas como "novo" (:432). Qualidade cadastral: só varre 2.000 registros do próprio usuário (:427) |
| Tabelas, visões e eventos com indicador útil | `interactions` (10.461 linhas) e leituras `get_contact_timeline`, `get_interaction_history` (:434); `customers.vendedor_id` (35.122 clientes com vendedor) (:474); `companies`, `customers`, `suppliers`, `carriers` (:476); `pix_accounts` (vazia) (:435); notas e homologação: `supplier_scores`, `carrier_homologations`, `carrier_scores` [CONSTRUÍDO, SEM TESTE] (:535); RPC `registrar_pedido_erp` (:454), `sync_interaction_from_zapp` (:453). A construir: `interacao.registrada` (:458), `singu.carteira.transferida`, `singu.consentimento.alterado` (:460), `empresa.icp_captada` (:457), `fornecedor.chave_pix.validada/.trocada` (:459), `empresa.criada/atualizada`, `contato.*` (:505) |
| Painéis do Promo 360 que alimenta | 02 Comercial: ramo, grupo econômico (cadeia confederação → central → singular → PAC), carteira por vendedor, cobertura da carteira, clientes sem contato, ex-clientes. 09 Comunicação: família "Carteira" inteira (dias desde o último contato, contatos por cliente, contatos sem cadastro). 05 Compras e 08 Logística: cadastro e nota de fornecedor e transportadora. 04 Financeiro: chave PIX validada (DD-43) |
| Estado de construção e de uso | Cadastro carregado: 56.979 empresas ativas (54.919 clientes, 754 fornecedores, 114 transportadoras), 4.755 contatos, 11.451 cooperativas (:473). 18 logins, 12 vendedores com carteira (:410). Compras não chegam: 2 clientes com compra registrada, 542 "ativado" (:475). Rodízio roda toda segunda 03:00, sempre 0 elegíveis (:431). Banco: 432 tabelas, 3,35 GB; 370 migrations fora do registro de produção; testes rodam contra produção (:481) |
| Como o painel poderia ler hoje | "Não há API de leitura publicada nem fila de eventos (outbox)" (:494). Existem a porta genérica `external-data` (ler, gravar, apagar, chamar função) e um servidor MCP de CRM, que "podem virar a API do Singu (SI-01)" se a gravação for fechada (:465, 494). Hoje cada consumidor lê direto no banco com chave própria (Gifts, Zapp, Sentinela) (:463-464, 469) |
| Dado sensível / restrição de saída | Chave PIX e gravação da videochamada de validação (DD-43) (:399); dado pessoal do contato vindo do WhatsApp só entra após parecer de LGPD (V5-38) (:408); carteira: "vendedor vê só a dele" (:503); consulta "já tem dono?" não mostra quem é o dono (:519). Há chave de administrador do Singu espalhada em Gifts, portal Sicoob e Sentinela (:492) |
| O que teria de ser construído nele | API assinada de consulta + eventos `empresa.*`/`contato.*` (:505) · `interactions` com canal separado, colaborador do DP (hoje só nome em texto), pedido/orçamento ligado (:434, 511) · receber Hello e Fuxico por `interacao.registrada` (:458) · casar contato do Zapp com o do Singu (479 itens mortos) (:506) · trava única por CNPJ (221 repetidos) (:504) · ficha de fornecedor e transportadora (:508) · carteira conforme DD-41 (:510) |

- **Fórmulas e definições que ele já calcula**
  - **Status do cliente (DD-41, 06/12): ativo / ex-cliente / prospect; "inativo" aposentado.** Cada vendedor protege 20 empresas por 6 meses; avisos a 90, 60, 30 e 15 dias; teto de 100 por semana (:397).
  - Motor atual do rodízio (não segue a DD-41): passa clientes inativos há 180 dias, toda semana (:431).
  - Prazo de 15 dias para o vendedor agir sobre lead de fora (RN-06/RN-20): não programado; existe o de 7 dias para o primeiro contato depois do rodízio (:478).
  - Rodízio (regras de 24/09/2026, a conferir no motor): anel só com closers ativos; SDR só na 1ª venda, troca a cada 6 meses (:443).
  - Histórico: alerta aos 150/165/180 dias e ciclo EM_RISCO/CRÍTICO/INATIVO — superado pela DD-41 (:498).
- **Responde pergunta em aberto**
  - Q41 (comparação entre pessoas): a carteira é o recorte "dono" no Singu; a regra do dono é o vendedor ver só a dele (:503, 528). Reforça "sem placar".
  - Seção 4 "Leitura de e-mail / resumo só de conversas com clientes e fornecedores": a DD-45 manda registrar no Singu toda interação (WhatsApp, e-mail, voz, ligação de WhatsApp, SMS), para sempre (:398). O painel pode ler a linha do tempo do Singu em vez de ler cada canal.
- **Dono de indicador duvidoso**
  - Ponto/pontualidade: não trata. Colaborador: é do DP; no Singu a interação guarda só o nome em texto (:434).
  - Canal de pedido do fornecedor (API, site, e-mail, WhatsApp): Singu ou Supply — "conferir" (:442).
  - Nota de fornecedor e de transportadora: tabelas já no Singu (o manual dizia [A CONSTRUIR] em Supply/Loggi) (:535).
- **Gaps**
  - "Cobertura da carteira / clientes sem contato" (02-comercial.md:55-57; 09-comunicacao.md:37-42): a fonte prevista é a linha do tempo do Singu, mas (a) do Zapp só entra item quando o atendente **encerra** a conversa na tela, e a equipe não usa a tela; 479 itens morreram por contato não casado (:453, 506); (b) Hello e Fuxico → Singu [A CONSTRUIR], 0 referências no código (:458). Hoje a linha do tempo é carga antiga.
  - "Clientes ativos, novos, reativados, recompra" (02-comercial.md:45-47): as compras não chegam ao Singu (:475) e o Champions não usa o id do Singu (:204). Sem a chave, não há carteira × compra.
  - Nível "por colaborador" nas interações: sem id do DP (:434).
  - "Concentração da receita por cliente": 221 CNPJs em 445 cadastros ativos (:424); 13% dos clientes sem CNPJ (:477).
  - "Contatos sem cadastro" (09-comunicacao.md:42): nas memórias de 2026, 46% dos contatos sem empresa ligada; número de hoje NÃO VERIFICADO (:483). O Zapp mantém 4.346 contatos próprios (:488).
- **Contradições**
  - Painel 02 define "inativo = sem pedido há mais de 12 meses" e "ativo = comprou em 12 meses" (02-comercial.md:45-46). O manual: "inativo" foi aposentado; vocabulário ativo / ex-cliente / prospect, com proteção de 6 meses (DD-41, 06/12) e motor em 180 dias (:397, 431). O painel (23/12) é mais recente, mas cria uma segunda definição de "ativo" ao lado da do dono do dado. Recomendação (inferência): o painel usa o status que o Singu entregar.
  - O dono não mede "encerramento" (MELHORIAS:165), mas a entrega de interações Zapp → Singu depende de o atendente encerrar a conversa (:453). Quem não encerra, não gera histórico.
- **Insights e melhorias**
  - Avisos de proteção de carteira vencendo (90/60/30/15 dias) e "empresas protegidas por vendedor (de 20)": indicador de carteira pronto na regra, ausente do painel 02 (:397).
  - Qualidade do cadastro como indicador (CNPJ duplicado, cliente sem IE/CNPJ, contato sem empresa, endereço sem tipo padronizado) (:424, 477, 483) — mexe em faturamento e em todo recorte por cliente.
  - Sinais de compra vindos do Lux (vaga aberta, compra pública de brindes) sobem a prioridade no rodízio (:518): alerta comercial novo.
  - Cores do logo e transportadora principal com prazo na ficha do cliente (:513) — recorte para Logística.
- **Sobreposição**
  - **Funil, metas, comissões e forecast:** Singu (`/pipeline`, `/metas`, `/comissoes`, PRs #378 e #453) × Champions (:433, 491).
  - Vendedor do cliente: `customers.vendedor_id` × regra do Zapp × `/lead-routing` do Champions (:118-121).
  - Contatos: Singu × 4.346 contatos próprios do Zapp × `clients` do Champions × `companies` do Lux (:486-488).
  - WhatsApp direto pela Evolution (`wpp2`), fora do Zapp (:489).

### Promo Lux V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Capta empresas e contatos do perfil ideal (ICP) em redes sociais e fontes públicas e alimenta o Singu, que é o dono (DD-46). Dono: Comercial — coordenador comercial + inteligência comercial (RN-27); vendedor não acessa (A-CATALOGO:546, 557, 565) |
| Telas de dashboard/BI/indicadores | Mapa de empresas por nota, com raio [CONSTRUÍDO] (:579). Pipeline (Deals) próprio: Lead → Ganho/Perdido [CONSTRUÍDO], fora do papel, 6 negócios (:576). Operação: workspaces, status, monitoramento (:583). Painel "Gmaps / Promo" na VPS (4 telas), embutido no Bitrix; se ainda roda: NÃO VERIFICADO (:588). O catálogo não aponta número inventado; aponta base quase vazia (5 empresas) (:604) |
| Tabelas, visões e eventos com indicador útil | `companies` (5), `scrape_jobs` (1), `lusha_contacts` (12), `scrape_results` (vazia) (:604-605); webhooks genéricos `companies.insert`, `deals.update` (1 webhook, 63 entregas) (:598); nota IPC 0–100, qualificada ≥ 60 (:570). A construir: `empresa.icp_captada` (:593) |
| Painéis do Promo 360 que alimenta | 02 Comercial (topo do funil: empresas captadas, qualificadas, enviadas ao Singu; sinais de compra). 13 Sistemas (custo e teto das ferramentas pagas de captação). Hoje: nenhum, com dado real |
| Estado de construção e de uso | Banco em implantação; "ainda não abastece os leads da empresa" (:604). Raspagem exercitada (24.919 execuções), resultado bruto não guardado; worker do CNPJá rodou 12.460 vezes sem enriquecer nenhuma empresa (:605-606). Envio ao Singu [A CONSTRUIR]; única saída de lead é o Bitrix (:616). Captação real corre por quatro caminhos paralelos fora do Lux (:611) |
| Como o painel poderia ler hoje | Webhooks genéricos de saída [CONSTRUÍDO] (:598); API pública com chaves [CONSTRUÍDO, SEM TESTE], nenhuma chave criada (:581); MCP `mcp`/`mcp-query` (:582). Sem dado real por trás |
| Dado sensível / restrição de saída | Só dado profissional público do contato; nada de foto, formação, conta pessoal (:553); LGPD = pendência jurídica. Botões "Exportar CSV" e PDF conflitam com "nenhuma informação sai do sistema" (:620). Resultado do Oráculo separado por usuário (:595) |
| O que teria de ser construído nele | Ponte Lux → Singu (`empresa.icp_captada`) (:626) · persistir raspagem e enriquecimento (:627) · monitor de créditos e teto de gasto das APIs pagas, aviso a 80% do plano (:633, 638) · sinais de compra (:586) |

- **Fórmulas e definições que ele já calcula**
  - Nota IPC 0–100; qualificada = nota ≥ 60 (:570). Situação da fila: encontrada → enriquecida → validada → enviada (:555).
  - Custo: teto por busca, não repetir busca já feita, aviso à TI com 80% do plano gasto (:638).
- **Responde pergunta em aberto**
  - Seção 6 "custo de IA/hospedagem": não responde valor; registra que a conta da Apify foi bloqueada por estourar o teto do mês em 3 dias (179 execuções, 06/03/2026) (:610). Serve de argumento para o painel 13 mostrar gasto de ferramenta paga.
- **Dono de indicador duvidoso**
  - Critérios do ICP: o dono ainda não escreveu (campo em branco desde 28/01/2026) (:587). Meta de empresas por mês e teto de gasto: decisão pendente (:584).
- **Gaps**
  - Painel 02 não tem "empresas novas captadas / prospects enviados ao Singu". Mesmo que tivesse, o dado real está em Bitrix (SPA 1316: 3.415 cartões; SPA 1328: 1.464), planilhas e schema `prospeccao` (:611, 630).
- **Insights e melhorias**
  - Sinais de compra (vaga aberta na área compradora, compra pública de brindes, expositor em feira, época do Natal set–out) (:586) — antecedem o orçamento; cabem como indicador antecedente em Comercial.
  - "Época forte em setembro e outubro" (:587) — referência para "peso de cada mês no ano" (02-comercial.md:61).
- **Sobreposição**
  - Funil próprio (Pipeline Deals) × Champions (× Singu) — terceiro funil (:618).
  - `companies` próprio × Singu (:617). Campanhas de e-mail × Champions/Zapp (:619).

### Zapp Web V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Canal único de toda comunicação da empresa (interna e com o cliente); Zapp oficial (DD-25; dono, 22/12/2026). Departamento dono: NÃO DEFINIDO ("(a preencher)") (A-CATALOGO:40, 663, 683) |
| Telas de dashboard/BI/indicadores | Filas, SLA e distribuição, com prazos de 1ª resposta [CONSTRUÍDO] (:689). Monitor Evolution: saúde e reconexão da conexão (:700). Painel de contexto ao lado da conversa (DD-47) [PARCIAL]; aba "Propostas em aberto" [DEFEITO]: lê a tabela local vazia `sales_deals` (:703). Tela de negócios `sales_deals` nunca usada (:740). O catálogo não lista rotas de relatório/BI do Zapp nesta ficha |
| Tabelas, visões e eventos com indicador útil | Mensagens recebidas via `evolution-webhook`, **"inclusive respostas dadas pelo celular"** (:714); fila `enqueue_outbound_message` → `message-delivery` (:715); `crm_sync_outbox` → `sync_interaction_from_zapp` (:717); `crm_contact_links` (vazio) (:739); `contacts` (4.346, por telefone) (:488, 669); `sales_deals` (vazia), `client_wallet_rules` (vazia) (:740-741); `audit_logs` (:777); gatilhos `auto_assign_contact`, `auto_assign_to_queue_agent` (:749). A construir: `interacao.registrada` por mensagem (:717, 760); gateway `integration-send` (:725) |
| Painéis do Promo 360 que alimenta | 09 Comunicação: famílias Velocidade (aguardando agora, 1ª resposta, resposta durante a conversa, por horário), Volume (ativas × passivas, simultâneas, fora do expediente), Conversão por canal, Fornecedores. 01 Visão geral: número-chave de Comunicação; etapa 1 da jornada. 02 Comercial: início do relógio do orçamento. 13 Sistemas: conexão do WhatsApp |
| Estado de construção e de uso | Construído, em implantação. 06/12: 9.187 mensagens recebidas em 7 dias, 626 respostas dadas no celular, **nenhuma pela tela**; último login em 21/11 (:728). 22/12: equipe atende pelo **Whaticket** enquanto o V2 é construído (:40). 3.098 conversas abertas; 17 encerramentos na vida toda, o último em 27/09 (:729). 1 conexão ativa; 100% das mensagens são WhatsApp (:700-701). Teams: 4 mensagens (:690). 4 admins, 3 supervisores, 4 atendentes em 03/11 (:675). 94 edges, 228 tabelas, 35 crons (:731) |
| Como o painel poderia ler hoje | Nada para terceiros: `public-api` responde 410; o gateway existe só em plano (0 de 102 etapas) (:725, 737). Só leitura direta de banco (como o Fator X faz, e no banco errado — :721) |
| Dado sensível / restrição de saída | Conteúdo de conversas guardado para sempre (limpeza de 730 dias desligada; prazos 36.500 dias) (:665, 759); voz guardada para sempre (DD-101) (:783). Regra do dono: cada atendente vê só as conversas atribuídas a ele — aplicação NÃO VERIFICADA (:706). Mídia de clientes em 7 buckets públicos (set/2026), estado atual NÃO VERIFICADO (:768). Perfil comportamental do contato visível a qualquer atendente (:703). Pedido de eliminação e opt-out: pendência jurídica (DD-51) (:759) |
| O que teria de ser construído nele | Evento por mensagem (`interacao.registrada`) com colaborador do DP e pedido/orçamento ligado (:760) · porta de leitura de indicadores (não existe) · linha por vendedor e por setor, com prazo de 1ª resposta, limite de conversas e horário (:708) · tipo de cada mensagem (transacional/marketing/interna) (:707) · alarme de silêncio (:767) · casar contato do Zapp com o do Singu (:755) |

- **Fórmulas e definições que ele já calcula**
  - Prazos de 1ª resposta por fila; distribuição por rodízio, menos ocupado ou habilidade; rebalanceio a cada 5 min; fechamento automático de conversa inativa por cron (:689, 749).
  - Janelas de envio (plano, [A CONSTRUIR]): transacional 7h–21h todo dia; marketing seg–sex 8h–18h, dia útil (:707).
  - Disparo em massa: até 500 mensagens por dia por conexão; 200 destinatários por envio; intervalo de 5 a 15 s; pausa após 3 falhas seguidas (ADR-007; aceite do dono NÃO VERIFICADO) (:696, 705).
  - Fator X fora do ar: resposta automática no máximo 1 vez por hora por contato [A CONSTRUIR] (:709). Aparelho desconectado há 10 min avisa a TI [A CONSTRUIR] (:708). Aquecimento de número novo: 14 dias (CH-52) ou 2–3 semanas (plano-D28) (:708).
  - Metas de atendimento que circulam nos documentos (1ª resposta em 5 min, 2 min se urgente; resolução em 2 h; fechamento automático em 7 dias) **não são regra do dono** (:746).
- **Responde pergunta em aberto**
  - Seção 4 "WhatsApp pessoal": a equipe responde pelo celular (626 respostas em 7 dias) e o webhook da Evolution registra essas respostas (:714, 728). É o número da empresa na Evolution, não leitura de aparelho pessoal. Se o aparelho é pessoal ou da empresa: não encontrado.
  - Seção 4 "Cobrança fora do expediente": o plano do Zapp já limita marketing a seg–sex 8h–18h (:707). Serve de definição de "fora do expediente" para envio; a escala por pessoa continua sendo do DP.
  - Q34a/Q34b: o Zapp também tem "E-mail e Gmail" próprio (caixa ligada ao contato, 3.427 e-mails, último em 08/10; sincronização a cada 5 min) (:691, 723). O e-mail tem duas portas no ecossistema: Zapp e Fuxico. Ver Contradições.
- **Dono de indicador duvidoso**
  - Tempo de 1ª resposta do WhatsApp: Zapp (:689). SMS: Zapp é o dono (DD-45, DD-75, 13/12/2026), [A CONSTRUIR] (:704).
  - Disparo em massa: Multiplix é o oficial (ZA-19); Talk X fica lado a lado sem definição (:747).
  - Custo de IA: 8 funções chamam o provedor direto, sem o Fator X; 77% das chamadas falhavam antes da PR #3544 (:699).
- **Gaps**
  - **"Por colaborador" não existe hoje:** há 1 conexão ativa (:700), as respostas saem pelo celular e nenhuma pela tela (:728), e em set/2026 99,5% dos contatos não tinham dono (:749). O tempo de resposta da empresa é mensurável; o de cada pessoa, não, até existir linha por vendedor (:708) e a equipe atender pela tela.
  - A operação real está no Whaticket (:40) e, em parte, no Zapp V3 (outro banco, outra Evolution) (:732). Nenhum dos dois é fonte prevista no painel 09.
  - "Conversa" e "encerramento": só 17 encerramentos na vida toda (:729); a definição do painel (silêncio de 24 h — 09-comunicacao.md:9) terá de ser calculada sobre mensagens, não sobre o status da conversa.
  - Conversa → orçamento → pedido (09-comunicacao.md:58): encerrar com "Venda realizada" não gera pedido; não há ligação com o Champions (0 referências) (:719, 744).
  - Mensagens de WhatsApp fora do Zapp: oito sistemas (Singu, Champions, Fator X, DP V3, Sentinela, Visão, Loggi, site) e 4 fluxos n8n mandam direto (:738). Volume e "contatos por pedido de compra" ficam subcontados.
  - "Clientes × fornecedores × transportadoras" (09-comunicacao.md:130): depende de casar contato com o Singu; `crm_contact_links` vazio; ~77% dos contatos do WhatsApp não existiam no CRM em 24/09/2026 (:739, 764).
- **Contradições**
  - MELHORIAS Q34 diz que o e-mail entra por "Fuxico lê o Gmail e registra no Singu". O catálogo mostra também o Zapp com cliente Gmail completo e papel "WhatsApp/e-mail" (plano-D8: Zapp = WhatsApp e e-mail) (:40, 691, 794). Dois sistemas tocam o e-mail. **Resolvido pela DD-74 (13/12/2026): o e-mail 1-a-1 do vendedor é o Gmail, lido pelo Fuxico** (:924). O cliente Gmail do Zapp fica como sobreposição a desligar ou ignorar.
  - Painel 09 diz que o tempo conta só na escala do colaborador (DP); o Zapp tem horário por linha no plano (:708). Não é choque, mas são duas fontes de "expediente".
- **Insights e melhorias**
  - **Alarme de silêncio:** "não chega mensagem há X horas em horário comercial" — em 2026 um número ficou um mês desconectado sem ninguém notar (:767). Indicador novo para Comunicação e Sistemas ("câmera muda" do WhatsApp). Alertas internos precisam de segundo canal além do WhatsApp (:767) — vale para os avisos do próprio Promo 360 (Q9).
  - Percentual de respostas dadas pela tela × pelo celular (0 × 626) (:728): indicador de adoção do sistema; hoje é o número que explica por que o painel 09 nasce cinza.
  - Contatos sem dono (99,5% em set/2026) (:749) e contatos fora do CRM (~77%) (:764): linhas de base para "contatos sem cadastro".
  - RN-06: número geral em fila única com distribuição **manual** pelo coordenador comercial (:749): "tempo até a distribuição" é um pedaço do tempo de 1ª resposta que o painel não separa.
  - Mensagens por tipo (transacional × marketing × interna) (:707): recorte que o painel não prevê.
- **Sobreposição**
  - Resumo, objeções e risco de perda por IA: Zapp (copiloto) × Fator X (painel 09) × Hello (resumo de ligação) × Champions (transcrição) (:699, 822, 170).
  - Telefonia: discador SIP no Zapp [PARCIAL] × Hello (:692).
  - E-mail: Zapp (Gmail) × Fuxico (:691).
  - Carteira/dono do contato: `client_wallet_rules` (vazia) × Singu × Champions (:741).
  - Zapp V2 × Zapp V3 × Whaticket: três lugares com conversa de cliente (:40, 732).

### Hello V3
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Central telefônica (softphone no navegador, filas, gravação, IA); voz é do Hello (DD-18; plano-D8, 26/11). Deve substituir a telefonia do Bitrix24. Departamento dono: não definido (A-CATALOGO:794, 811) |
| Telas de dashboard/BI/indicadores | "Supervisão e qualidade": painéis, notas de qualidade, coaching, escalas, ranking — [CONSTRUÍDO]/[PARCIAL]: **"há números fixos e botões que criam dados fictícios em produção"** (:823, 863). `/calls` (histórico), `/call-flow-designer`, `/routing-rules` (:816-818). CRM paralelo `/deals`, `/accounts`, `/renewals`, `/cadences` [PARCIAL] (:825). `/inbox` omnichannel: a resposta não sai do sistema (:826) |
| Tabelas, visões e eventos com indicador útil | `contact_interactions` (ligação, transcrição e resumo, próprio do Hello) (:837); fila `crm_sync_queue` (registro no Bitrix) (:836); `contacts`, `accounts` próprios (:850). A construir: `interacao.registrada` (canal voz: data, direção, duração, quem atendeu, resumo/transcrição, referência da gravação), `lead.criado (origem=telefone)` (:837) |
| Painéis do Promo 360 que alimenta | 09 Comunicação: ligações feitas e recebidas por colaborador, perdidas e tempo de retorno, tentadas sem sucesso, fora do expediente, resumo de ligações. 02 Comercial: canal telefone no funil |
| Estado de construção e de uso | Construído; uso NÃO VERIFICADO (banco não consultado) (:845). **Não é a telefonia de produção:** as 5 linhas seguem no Bitrix24 (Fale Fácil); portabilidade depende de contratar operadora (plano-D29 pendente) (:844). Telefonia viva no Bitrix: 1.768 ligações desde 01/11, 914 gravadas (:876). 108 rotas, 100 edges, 168 tabelas (:847) |
| Como o painel poderia ler hoje | Nada. A única saída de dados é o registro de ligação no Bitrix24 (a desligar na onda 4) (:846). Outbox para Singu/Champions [A CONSTRUIR], 0 referências (:837) |
| Dado sensível / restrição de saída | Gravação e transcrição de ligações; análise de sentimento (:821). A gravação fica no Hello; os outros guardam só a referência (:837). Lista "não ligue" e horário legal no discador de campanha (:819) |
| O que teria de ser construído nele | Portar as 5 linhas (:858) · `interacao.registrada` por ligação (:859) · gravar os dois lados (:860) · receber funcionários, ramais e ausências do DP (:861) · remover dados fictícios e números fixos dos painéis (:863) · ler contato do Singu (:839) |

- **Fórmulas e definições que ele já calcula**
  - Campos previstos por ligação: data, direção, duração, quem atendeu, resumo/transcrição (:837). Limites de "perdida", "retorno", "tentada sem sucesso (< 20 s)": não encontrados no catálogo.
- **Responde pergunta em aberto**
  - Seção 4 "Gravação e resumo de ligações por IA": o Hello grava só o microfone do atendente, sem o áudio do cliente (`useCallRecording.ts:32-33`) (:821). Inferência: hoje o resumo cobriria só um lado; e gravar o cliente exigirá o aviso prévio que o painel 09 cita.
  - Seção 6 "se cada sistema registra os campos": telefonia real está no Bitrix (:844, 876); o painel não lê legado (Q6). Ligações ficam sem fonte até a portabilidade.
- **Dono de indicador duvidoso**
  - Ponto/escala: o Hello tem "escalas" na supervisão (:823) e usuários/departamentos vindos do Bitrix, não do DP (:854). Escala oficial é do DP.
  - Custo de IA: 22 funções com IA chamando o provedor direto, sem o Fator X (:822).
- **Gaps**
  - Todas as medidas de ligação do painel 09 (09-comunicacao.md:21, 27-28, 32): sem dado em sistema novo; o dado vivo é do Bitrix.
  - "Por colaborador": usuário do Hello vem do Bitrix; não há mapa cargo → papel nem id do DP (:803, 854).
  - "Para quem ligou (cliente, fornecedor, transportadora)": contatos próprios importados do Bitrix, sem ligação com o Singu (:850).
  - Ramal de ausente (férias/licença) [A CONSTRUIR] (:829): ligação perdida por ausência não é separável.
- **Contradições**
  - Painel 09 conta "ligações perdidas" como fonte Hello; o catálogo diz que o Hello não é a telefonia em uso (:844). Mais recente: catálogo 06/12; painel 23/12 não considerou.
- **Insights e melhorias**
  - "Ligação recebida vira lead no Champions" (`lead.criado origem=telefone`) (:837): mede o canal telefone no funil.
  - Painéis de supervisão do Hello têm números fixos e botões de dado fictício **em produção** (:823): não reutilizar tela nem consulta sem limpar.
- **Sobreposição**
  - CRM paralelo (negócios, contas, renovações, cadências, ranking) × Champions (:853).
  - Inbox de WhatsApp/e-mail × Zapp (:852). Discador × discador SIP do Zapp (:692).
  - Histórico de interações: `contact_interactions` do Hello × `interactions` do Singu (:837).

### Fuxico V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Integrado ao Gmail; deve levar informação ao Champions, ao Supply e ao Singu. Hoje é um rastreador dos e-mails que o vendedor manda pelo Gmail (abre, clica, encaminha). Mantido pela DD-03; dono do rastreio (DD-15); e-mail 1-a-1 = Gmail lido pelo Fuxico (DD-74, 13/12/2026). Departamento dono: não definido; na prática, Comercial (A-CATALOGO:886, 894, 902, 924) |
| Telas de dashboard/BI/indicadores | "Analytics": abertura e clique por período, hora, país e aparelho — [CONSTRUÍDO, SEM TESTE]; "o benchmark está NÃO VERIFICADO" (:908). Lead scoring/engajamento (:910). Telas de sequências, massa, lote, mala direta e A/B — **[DEFEITO]: contam como "enviados" e-mails que nunca saíram; "os relatórios dessas telas não valem"** (:911, 935). Relatórios agendados por e-mail (Resend) [CONSTRUÍDO] (:923) |
| Tabelas, visões e eventos com indicador útil | Eventos de rastreio: abertura (pixel), clique em link, documento aberto, voto em enquete, assinatura `/sign/:token`, devoluções (:907, 912, 918-919); lista de descadastro LGPD (:910). Nomes de tabela: não encontrados no catálogo (139 tabelas, :928). A construir: `interacao.registrada` (canal e-mail) e eventos de abertura/clique para Champions e Supply (:924, 939) |
| Painéis do Promo 360 que alimenta | 09 Comunicação: "proposta aberta por link" (clique), e — depois de construído — e-mails enviados/recebidos, tempo de resposta, sem resposta > 24 h. 02 Comercial: canal e-mail no funil; formalização do pedido por e-mail |
| Estado de construção e de uso | Rastreio construído; quanto foi exercitado e quantos vendedores usam: NÃO VERIFICADO (:894, 927). Única saída: Bitrix24 e Slack; "nada chega ao Champions, ao Supply nem ao Singu"; quando o Bitrix sair, fica isolado (:929). 52 edges, todas com `verify_jwt = false`; 139 tabelas (:928) |
| Como o painel poderia ler hoje | Webhooks/Zapier de alerta de abertura e clique [CONSTRUÍDO, SEM TESTE] (:922). Nada de leitura de indicadores |
| Dado sensível / restrição de saída | Lê o Gmail do vendedor (escopo `gmail.readonly`, [PARCIAL]) e roda como extensão Chrome no Gmail (:889, 899, 920). 52 edges sem verificação de login (:928). Lista de descadastro LGPD (:910) |
| O que teria de ser construído nele | Ler a caixa (recebidos e enviados) e medir resposta — hoje só rastreia o que o vendedor envia (:886, 889) · `interacao.registrada` por e-mail no Singu, com contato casado (:942) · saída de eventos para o Champions no lugar do `bitrix24-sync` (:939) · esconder telas com "enviado" falso (:940) · trocar a IA do Lovable (:941) |

- **Fórmulas e definições que ele já calcula**
  - Abertura por pixel; clique por link rastreado; abertura de documento; encaminhamento (:886, 907). Nota do contato (lead scoring) (:910).
- **Responde pergunta em aberto**
  - Q34a/Q34b (dependência "integração a construir"): confirmado. A decisão é DD-03 + DD-45 + **DD-74 (13/12/2026)**; a ligação Fuxico → Singu/Champions/Supply é [A CONSTRUIR], 0 referências no código (:924).
  - Seção 4 "Leitura de e-mail corporativo": o acesso é `gmail.readonly`, pelo login Google do vendedor (:889, 920). Se há filtro para só `@promobrindes.com.br` e só conversas com cliente/fornecedor: não encontrado.
- **Dono de indicador duvidoso**
  - Rastreio de e-mail (abertura/clique): Fuxico (DD-15) (:886). O plano antigo dizia que estava no Sales Machine; o código mostra que está no Fuxico (:933).
- **Gaps**
  - **O painel 09 pede do Fuxico o que ele não faz:** tempo de resposta de e-mail, e-mails sem resposta há mais de 24 h, enviados × recebidos por colaborador, separação cliente/fornecedor/interno (09-comunicacao.md:22-23, 30). O Fuxico hoje rastreia e-mail **enviado** (pixel e link); não mede caixa de entrada nem resposta. Tudo isso é construção nova.
  - "Formalização por e-mail" (02-comercial.md:28): nenhum sistema registra hoje (Champions: aprovar é clique do vendedor — :209; Fuxico não captura — :890).
  - Contato rastreado não é ligado ao contato do Singu (:942): sem recorte por cliente/ramo.
- **Contradições**
  - MELHORIAS 3.9: "'E-mail aberto' trocado por 'clique no link da proposta'" (MELHORIAS:162). O Fuxico é construído em cima do pixel de abertura (:907) e avisa "quando o cliente abre" (:886). A decisão do painel (23/12) é mais recente; o Fuxico continuará emitindo "aberto" — o painel deve ignorar e usar só o clique.
  - Painel 09 atribui "proposta aberta por link" ao Gifts (09-comunicacao.md:63); quem rastreia link e documento hoje é o Fuxico (:907). O Gifts tem só a tabela de token sem página (:280).
- **Insights e melhorias**
  - Assinatura de documento pelo cliente (`/sign/:token`) [CONSTRUÍDO] (:912): terceira peça pronta para a "aprovação/formalização" (junto de `quote_approval_tokens` do Gifts e do link do portal Sicoob — :209).
  - "E-mail encaminhado" pelo cliente (:886): sinal de que a proposta foi para outro decisor — indicador de avanço que o painel não prevê.
  - Relatórios agendados por e-mail já existem (:923). Uso NÃO VERIFICADO; se algum vendedor/gestor recebe, é hábito a preservar.
  - Autenticação do domínio (SPF só Google, DMARC só monitorando — medido em 2026, hoje NÃO VERIFICADO) (:943): afeta a entrega do resumo das 8h por e-mail do próprio Promo 360 (inferência).
- **Sobreposição**
  - Clique/abertura de proposta: Fuxico × `quote_approval_tokens` do Gifts × link de PDF do Champions (30 dias) × link do mockup do Design.
  - Follow-up por IA no Fuxico × lembrete do Gifts × cadência do Champions (:909).
  - Lead scoring: Fuxico × Singu × Lux (:910, 432, 570).

### Promo Design V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Criação de mockup/arte junto do orçamento e fechamento da O.S. de produção com a especificação da gravação. Dono: Artes (Criação/Design e Fechamento de O.S.) (A-CATALOGO:967, 983) |
| Telas de dashboard/BI/indicadores | "Painel": métricas do dia, widgets, custo/uso de IA [CONSTRUÍDO] (:988). Ordens de Serviço: lista com próximo status e **painel por status/técnica** [CONSTRUÍDO] (:991). Integrações: fila `integration_queue` com "Reprocessar" (:995). Auditoria e cota de IA por organização (:1000). O catálogo não aponta número inventado nessas telas |
| Tabelas, visões e eventos com indicador útil | `service_orders` (`quantity`, `qtd_compra`, `qtd_liberada` em texto livre, `technique` em texto livre, `gravacao_detalhe`, `art_asset_id`, caixa "aprovar primeira peça") (:992-994, 1012, 1033); `integration_queue` (:995); fila legada `os_webhook_queue` (:1018). Eventos: `os.closed`, `os.completed` → Fast [CONSTRUÍDO/PARCIAL]; `design.created/updated` → Champions [CONSTRUÍDO], 1 entrega (:1012-1016). Decisão do cliente no link `/mockup/approve/:token` (aprovado/rejeitado) — fica só no Design (:990, 1008) |
| Painéis do Promo 360 que alimenta | 02 Comercial: revisões de layout por pedido, etapa "arte em aprovação". 01 Visão geral: jornada (arte/O.S.), fila de Artes. 07 Gravação: O.S. por técnica (origem). 13 Sistemas: custo de IA |
| Estado de construção e de uso | Em implantação. Exercitado: 20 O.S. em 24/11; 1 evento entregue ao Champions e 4 na fila do Fast (28/11) (:1021). **O processo real de Artes continua no Bitrix24 (SPAs 1114 e 1118) e no app `fechamento-artes` da VPS** (:1022). Integração com o Fast provada em 24/11 (:1023). IA espera chave em produção (:1024) |
| Como o painel poderia ler hoje | Webhook assinado de saída (`design.created/updated`, `os.closed/completed`) (:1012-1016). Nenhuma porta de indicadores |
| Dado sensível / restrição de saída | Link público de aprovação de mockup e link público de guia de marca (:990, 997). Arte pode ficar gravada dentro do banco (`art_file_data_url`) (:1033). Guarda na tela "só exige login"; recorte por organização (:1054). Exporta PDF/PNG do mockup (já existente) (:989) |
| O que teria de ser construído nele | Nº do pedido/item/orçamento na O.S. (DE-01/02) (:1038) · fila e aprovação da coordenação com **SLA** (DE-09..13) (:1001, 1040) · contador de versões/correções do layout e motivo · campo "destino da produção" (interna × externa) (:1032) · estados do Bitrix: Diário/Urgente, Correção, Arquivo enviado (DE-16/20) (:1043) · devolver a aprovação do cliente ao Champions (:1031) |

- **Fórmulas e definições que ele já calcula**
  - Quantidades da O.S. (regra do dono, 06/12/2026): peça lisa — quantidade vendida e quantidade liberada pela triagem do Estoki; peça fabricada — O.S. sai com +2% (:992). Hoje digitado à mão.
  - Primeira peça (DD-39): toda O.S. tem; o coordenador de design aprova, com o vendedor, a foto contra a arte; reprovada → ajuste com motivo (:994).
  - Prioridade enviada ao Fast: sempre "high" (fixo) (:1012).
- **Responde pergunta em aberto**
  - Seção 6 (MELHORIAS:246) "revisões de layout atribuídas ao Gifts por dedução": **o catálogo aponta o Design como dono**. O layout nasce no Mockup Studio do Design; o Gifts só tem mockup automático da proposta (:970); a correção de layout é entrada [A CONSTRUIR] no Design (DE-08/DE-12) (:1010); o Design herda a SPA 1114 do Bitrix com o robô "Revisão de Layout" (:1061). Hoje **nenhum sistema novo conta revisões**: não encontrado campo de versão/contagem de correções no catálogo.
- **Dono de indicador duvidoso**
  - Revisões de layout/arte: Design (ver acima); dado vivo no Bitrix (SPA 1114).
  - Custo de IA por sistema: o Design mede o próprio (painel e cota por organização) (:988, 1000); as 5 funções passam por módulo comum próprio, não pelo Fator X (:1024, 1035). Imagens por IA são geradas no Freepik/Magnific, **fora do sistema**: 250 mil créditos acabaram em menos de 1 mês em set/2026 e o plano anual foi comprado 3 vezes em 2026 (:1046) — custo que nenhum painel enxerga.
  - Estágio do sistema: em implantação, processo real no Bitrix (:1021-1022).
- **Gaps**
  - "Revisões de layout por pedido" e "pedidos com mais de 3 revisões" (02-comercial.md): a O.S. não tem nº do pedido, cliente é texto livre (:1029). Não dá para ligar revisão a pedido nem a cliente.
  - Tempo de arte (pedido de layout → mockup → aprovação): não há pedido de layout entrando (DE-08 [A CONSTRUIR]) nem SLA da coordenação (:1001, 1010). O relógio não tem início.
  - Aprovação do cliente: o link é copiado e enviado "por fora"; o resultado não volta ao Champions (:1031).
  - Técnica é texto livre, sem ligação com o cadastro de técnicas do Gifts (:993): "por técnica" no painel 07 não agrupa de forma confiável.
- **Contradições**
  - MELHORIAS:246 (23/12) atribui revisões de layout ao Gifts "por dedução"; o catálogo (06/12, emendas até 22/12) dá o layout ao Design (:967, 970). Não é decisão do dono em nenhum dos dois; a evidência de código favorece o Design.
  - DD-11 (14/12/2026): O.S. interna vai ao Fast; a externa vai ao fabricante por e-mail, com aviso por WhatsApp. O código manda toda O.S. ao Fast — "mandar a externa ao Fast passa a ser defeito" (:1032). Mais recente: DD-11.
- **Insights e melhorias**
  - "Aprovado/rejeitado pelo cliente no link do mockup" (:990) é o único registro real de decisão do cliente sobre arte hoje. Serve para taxa de aprovação de primeira e tempo até a resposta do cliente.
  - Estados do Bitrix "Diário/Urgente" e "Correção" (:1043): urgência e correção já são conceitos da operação de Artes; o painel pode separar fila urgente × diária.
  - Créditos de imagem por IA (Freepik/Magnific) como linha do painel Sistemas/custo de IA (:1046; RN-28).
  - Eventos na fila que viram `skipped` (:1017) e fila legada que responde `disabled` (:1018): "integração parada/ignorada" como indicador de saúde no painel 13.
- **Sobreposição**
  - Cadastro de clientes próprio (`/clients`) × Singu; catálogo local × Gifts (:1030).
  - Mockup: Mockup Studio do Design × `generate-mockup` do Gifts (:970).
  - Primeira peça: caixa na O.S. do Design × situação "primeira peça" no Supply × registro no Fast (:994, 1109).
  - Mesmo item pode virar duas solicitações no Supply (id do item do Champions × id da O.S. do Design) (:1145).

### Promo Supply V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Receber a necessidade de compra do pedido, cotar, gerar a ordem de compra, acompanhar a produção no fornecedor até a coleta, homologar fornecedor e **pedir** pagamento ao Finance (DD-43: Supply pede, Finance paga). Dono: Compras (A-CATALOGO:1070-1071, 1088) |
| Telas de dashboard/BI/indicadores | Kanban de solicitações e alçada (:1095); cotação com comparação e pontuação (:1096); Acompanhamento: kanban cotação → entregue, status de produção, **faixa de prazo** [PARCIAL] (:1098); Fornecedores: qualificação, risco por IA, desempenho [PARCIAL] (:1101); Centro de custo: orçamento e trava (só na tela) (:1103); **"Sourcing, licitações, negociação IA, recompra — várias telas com números fixos"** (:1105); tela `/pagamentos` (a desligar) (:1099) |
| Tabelas, visões e eventos com indicador útil | Solicitações (296), cotações (61), pedidos (34), pagamentos (3), fornecedores (10) (:1133); `estoque` (24 linhas, duplica o Estoki) (:1100); `spot_pedidos.status` (texto livre) (:1162); espelho de pedidos XBZ (217, 198 pagos) (:1129); `system_alerts` (alerta "Sincronização XBZ parada") (:1129); `produtos.tipo_produto` (:1094); `integration_outbox` = 0 (:1136); aprovações pendentes (294) (:1095). A construir: `compra.criada`, status da compra → Champions; `pagamento.solicitado` → Finance; `compra.coleta_autorizada` → Loggi/Lalamove (:1123-1127) |
| Painéis do Promo 360 que alimenta | 05 Compras (todos os indicadores). 01 Visão geral: etapa "compra" da jornada, pedidos parados. 03 Rentabilidade: custo real × custo do orçamento. 04 Financeiro: pagamentos a fornecedor pedidos. 08 Logística: coleta autorizada |
| Estado de construção e de uso | Em implantação. **Compras opera por WhatsApp, planilha e Bitrix; a última cotação e o último pedido no sistema são de 06/08/2026** (:1134). Operação real: Painel Compras da VPS, ~3.350 itens em `vendas.ordens_compra` (25/11) × 34 pedidos no Supply (:1182). 284 pedidos do Champions (24–26/11) parados na triagem, sem valor nem prazo; nada novo desde 26/11 (:1093, 1118). Cópia XBZ parada desde 04/12 (:1135). 145 tabelas, 42 edges, 28 crons (:1137) |
| Como o painel poderia ler hoje | Nada: "o Supply recebe, mas não avisa ninguém" (`integration_outbox` = 0) (:1136). Só leitura direta de banco |
| Dado sensível / restrição de saída | Preço e condição de fornecedor (ex.: desconto de revenda Spot 45%) (:1110); portal do fornecedor (papel `supplier`) (:1080); trilha de auditoria só de inclusão com elo de hash; SCIM (:1174). Edge `xbz-api-fetch` existe só em produção, sem código no repositório (:1146) |
| O que teria de ser construído nele | Valor, prazo e vendedor na entrada (correção no Champions) (:1151) · eventos de status da compra (:1153) · quantidade vendida × a comprar (+2%/+3%) (:1158) · campos da gravação externa (qtd pedido/comprada/produzida, data de envio e retirada) (:1159) · prazos e hora de corte por fornecedor (:1161) · tradução dos status SPOT (8) e XBZ (14) para o kanban (:1162-1163) · alçada real (:1156) · alerta da XBZ chegar a uma pessoa (:1157) |

- **Fórmulas e definições que ele já calcula**
  - Quantidade a comprar (DD-44): vendida +2%; vidro e porcelana +3%; vale também com gravadora externa; pedido da LTP de 15–20% recusado (:1072, 1094). [A CONSTRUIR] no código.
  - Alçada provisória desde 06/12: qualquer valor precisa da aprovação da conta "TI 02" em 24 h, sem escalonamento (:1095).
  - Nota de fornecedor 0–100 (preço, prazo, qualidade, histórico de entrega) em 5 faixas: Excelente, Bom, Regular, Insuficiente, Crítico. **O motor já existe no Singu desde mar/2026, sem uso** (:1166).
  - Prazos Spot: liso pedido até 16h sai no dia útil seguinte (Grande SP); gravação expressa 48 h só com pedido até 15h; demais de 48 h a 10 dias, contados da aprovação da arte (:1110, 1161).
  - LTP (gravadora externa): reclamação em 30 dias da retirada; variação de cor até 20%; urgência 48 h +50%, 24 h +100%, mesmo dia +150% (:1160).
  - RN-21/RN-34: saldo do fornecedor só sai depois da triagem do Estoki; pagamento retido com ocorrência aberta. Hoje o pagamento nasce na entrega (:1141).
  - XBZ: separação só começa depois do pagamento → pagamento XBZ é urgente (:1163).
- **Responde pergunta em aberto**
  - Q45/Q46 (frete): fronteira confirmada — cotar frete é do Loggi/Lalamove, não do Supply (plano-D2) (:1076). Regra de custo de frete por fornecedor: SM Revenda CIF em SP e região, FOB no resto (:1165). Não responde quem paga nem rateio.
  - Q47 (piso de margem): indireto — "se o fornecedor cobrar mais que o custo do orçamento, o Comprador pede, o Financeiro aprova e o pagamento espera" (V5-12) [A CONSTRUIR] (:1158). É o ponto onde a margem real se descola da orçada.
  - Seção 6 "se cada sistema registra os campos": para Compras, **não** — o dado vivo está fora (Painel Compras da VPS, planilhas, Bitrix) (:1134, 1182).
- **Dono de indicador duvidoso**
  - Perdas na gravação externa (RN-13, DD-50 de 13/12/2026): campos ficam no Supply (:1159, 1195).
  - Crédito com fornecedor: fica no Supply (K4-09), não no Finance (:1181).
  - Nota/homologação de fornecedor: motor no Singu, uso pelo Supply; resultado vai para a ficha do fornecedor no Singu (:1071, 1166).
  - Primeira peça de fornecedor/gravadora: acompanhada pelo Supply, registrada no Fast (DD-39) (:1109, 1195).
- **Gaps**
  - **Painel 05 nasce cinza:** 34 pedidos e última cotação em 06/08 (:1134); fonte viva é a VPS (legado, que o painel não lê — Q6).
  - "Valor comprado", "economia na cotação", "custo real × orçado": 284 solicitações sem valor (:1093); vínculo com o catálogo do Gifts em 0% (:1120); fornecedor próprio (~10) sem ponte com o Singu (:1143).
  - "Prazo do fornecedor cumprido": prazos por fornecedor não guardados (NÃO VERIFICADO) (:1110); `spot_pedidos.status` é texto livre (:1162).
  - "Por comprador": o e-mail do vendedor não casa com usuário do Supply (:1118); aprovador único "TI 02" (:1095).
  - "Aprovações pendentes" hoje mostraria 294, todas artificiais (regra provisória) (:1095) — número enganoso se lido cru.
  - Mesmo item pode virar duas solicitações (:1145): contagens dobradas.
- **Contradições**
  - Supply paga sozinho (gatilho na entrega; `usePagamentos.ts`) × DD-10/DD-43 e plano-D1 (Finance paga). Mais recente: DD-43 (06/12); PR #865 aberta em 06/12 (:1140, 1180).
  - `tipo_produto`: o comentário do código chama "fabricado" de "liso", ao contrário dos termos do dono (:1094).
  - Dossiê diz que XBZ e Asia recebem pedido "por e-mail"; documentos dizem que Asia e Só Marcas são só catálogo e XBZ/SPOT aceitam pedido por API (:1148).
- **Insights e melhorias**
  - **Fonte parada com agendamento "com sucesso":** a cópia XBZ parou em 04/12, o cron segue verde e o alerta do vigia ficou aberto sem dono (:1129, 1135). Terceiro caso do padrão (Spot no Gifts, número do WhatsApp). O painel 13 precisa medir "último dado novo", não "último job".
  - Cronograma do dia seguinte fechado por Compras (URGENTE primeiro; depois data, destino, quantidade), visto por Vendas, Logística, Financeiro e gestões GO/SP (:1112): é uma visão transversal que o Promo 360 pode espelhar na Visão geral.
  - Hora de corte do fornecedor (16h/15h) (:1161): indicador "pedidos aprovados depois do corte" explica atraso sem culpa de Compras.
  - Solicitação de alteração de valor (V5-12) (:1158): contagem e valor = erosão de margem depois da venda.
  - Taxas de urgência da gravadora (+50/+100/+150%) (:1160): custo de urgência como linha de rentabilidade.
  - Trava do pedido automático: em erro, não reenvia sozinho (risco de pedido em dobro) (:1113).
- **Sobreposição**
  - Pagamentos: Supply × Finance (`pedidos_compra` próprio no Finance) (:1140).
  - Recebimento/estoque: Supply × Estoki (:1100, 1142).
  - Fornecedor: Supply × Singu; produto: Supply × Gifts (:1143).
  - Compras: Supply × Painel Compras da VPS × Bitrix × planilhas (:1134, 1182).
  - 22 fluxos n8n herdados (17 ativos) fazem hoje cotação, pedido SPOT/XBZ e envio de comprovante (:1176).

### Fast Gravações V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Executor da gravação interna (chão de fábrica: fila, máquina, operador, perdas) e dono do manuseio/embalagem (plano-D32; emite `manuseio.concluido`). Dono: Gravação; Manuseio e Embalagem (A-CATALOGO:1191, 1208) |
| Telas de dashboard/BI/indicadores | **"Indicadores": KPIs, OEE, controle estatístico, BI, custeio ABC — [CONSTRUÍDO, SEM TESTE]; exercício NÃO VERIFICADO** (:1221). Fila de produção e Kanban por técnica, com 3 "No Jeito" por técnica (:1213). Painel do operador: iniciar/pausar/finalizar, quantidade, perdas e fotos (:1214). Máquinas, operadores, turnos, **gamificação: produtividade, passagem de turno, ranking** [CONSTRUÍDO] (:1220). Agenda por máquina com alerta de conflito (:1289). Embalagem com checklist, **SLA**, defeitos, retrabalho — sem nenhuma tarefa no banco (:1218). O catálogo não aponta número inventado nos indicadores; aponta que nunca foram exercitados |
| Tabelas, visões e eventos com indicador útil | Ordens/jobs (~650) com status, quantidade, perdas, fotos, início/pausa/fim (:1213-1214); cadastro de técnicas (nome, cor, **tempo de preparação**) (:1225); máquinas (10 recebem ordens; 50 a carregar do Bitrix) (:1220, 1289); `shipments` (vazia, fora do papel) (:1259); inspeção de qualidade do lote com aprovado/rejeitado (:1226); `packaging_checklist_items` (:1290); `error_logs` (~2,9 milhões de linhas) (:1251); `login_audit` (:1283). API `erp-api` (criar e consultar ordens) (:1216). A construir: `gravacao.primeira_peca_pronta`, `primeira_peca.aprovada/reprovada`, conclusão, perdas, `manuseio.concluido`, `os.aceita/os.devolvida` (:1236, 1241-1243) |
| Painéis do Promo 360 que alimenta | 07 Gravação (todos os indicadores). 01 Visão geral: etapa "gravação" e "manuseio" da jornada, fila. 03 Rentabilidade: perdas e retrabalho. 10 Pessoas: produtividade por operador (com a ressalva "sem placar") |
| Estado de construção e de uso | **É o sistema operacional mais usado da faixa:** fila/Kanban com ~650 ordens; o Bitrix deixou de ser usado para gravação desde mar/2026 (:1250, 1253). Embalagem, remessa, manutenção, lotes: sem registros (:1250). ~10 contas de login (:1200). As 37 linhas do plano FA (240 etapas) "não iniciado" (:1252). Processos paralelos (Apps Script, Painel Compras, planilha): uso NÃO VERIFICADO (:1253) |
| Como o painel poderia ler hoje | **API `erp-api` [CONSTRUÍDO]** — consulta de ordens por chave (:1216); página pública `/track` (status sem nome do cliente) (:1217). É a única porta de leitura pronta entre os sistemas de operação desta faixa. Se a API devolve tempos e perdas: não encontrado no catálogo |
| Dado sensível / restrição de saída | Produtividade e ranking por operador (dado de pessoa) (:1220). Fotos de produção. `/track` público sem o nome do cliente (:1217). Auditoria com elo de hash (:1283) |
| O que teria de ser construído nele | Nº do pedido e data real na ordem (hoje chega sem nº e com prioridade "high" fixa) (:1233) · registro da primeira peça (:1226) · causa/motivo de perda e aviso de perdas (FA-06) (:1269) · fila por estúdio/máquina com capacidade por dia (FA-03) (:1272) · eventos de início/conclusão para o Champions (:1241) · ordem "aguardando material" até a triagem (FA-01) (:1266) · padronizar nomes de técnica (:1261) |

- **Fórmulas e definições que ele já calcula**
  - OEE, controle estatístico e custeio ABC (fórmulas não descritas no catálogo) (:1221).
  - 3 ordens "No Jeito" por técnica, automáticas (:1213).
  - Margem de perdas: +2% na maioria, +3% vidro e porcelana; acima disso abre reposição (regra do dono, 06/12/2026) [A CONSTRUIR] (:1269).
  - Alerta de conflito de agenda por máquina: marca, não impede (:1289).
- **Responde pergunta em aberto**
  - Seção 6 "se cada sistema registra os campos": para gravação interna, **sim em parte** — status, quantidade, perdas e tempos de início/fim são registrados pelo operador (:1214). Falta nº do pedido (:1233).
- **Dono de indicador duvidoso**
  - **Tempo padrão por técnica:** o Fast guarda só "tempo de preparação" por técnica (:1225). Tempo padrão por peça/técnica: não encontrado. A ficha técnica Produto × Técnica (FTPT) fica no Gifts e só os líderes técnicos do Fast a editam (:1225) — dono do padrão = Gifts (FTPT), editor = Fast. Ainda [A CONSTRUIR].
  - **Causa do erro de gravação:** o Fast registra perdas (quantidade) e fotos (:1214); motivo estruturado da perda: não encontrado no catálogo. Há "defeitos, retrabalho" na embalagem, sem uso (:1218), e inspeção de lote aprovado/rejeitado (:1226). "Reprovada → nova peça com motivo" existe só como regra da primeira peça [A CONSTRUIR] (:1226).
  - Perdas da gravadora externa: Supply (DD-50) (:1195).
  - Cadastro de máquinas e manutenção: disputa Fast × Finance/Patrimônio (RN-32, plano 19) — **decisão pendente** (:1263).
  - Custo de IA: 2 funções com IA direta, sem o Fator X (:1224).
- **Gaps**
  - Ligação ordem → pedido → cliente: a ordem chega do Design sem nº do pedido (:1233); ordens antigas do Bitrix têm id `BTX-<id>` (:1238). "Atraso de gravação por pedido" e a jornada não fecham.
  - Prazo: prioridade sempre "high" e sem data real (:1012, 1233) — "no prazo × atrasado" não tem data-alvo confiável.
  - "Por técnica": nomes desencontrados (banco `laser`/`serigrafia`, código `silk-textile`) (:1261).
  - Primeira peça: fora do sistema (fluxo n8n + grupo do Bitrix) (:1226, 1285).
  - Manuseio/embalagem: construído, zero registros (:1218) — etapa da jornada sem dado.
  - Capacidade: só 10 de 50 máquinas no sistema (:1220, 1289).
- **Contradições**
  - "Bitrix deixou de ser usado para gravação desde mar/2026" (:1253) × "toda mudança de status tenta avisar o Bitrix24 e falha em silêncio" (:1258) e a peça piloto ainda vai ao grupo do Bitrix (:1226). Não é choque de data; é resto de integração.
  - Manutenção: ficha põe no Fast; RN-32 põe no Finance (:1263). Sem decisão.
- **Insights e melhorias**
  - **Erro em silêncio como indicador:** o banco é 93% log de erro (~2,9 milhões de linhas, 1,3 GB) e o aviso ao Bitrix falha calado (:1251, 1258). Painel 13: "erros por sistema por dia" e "integrações que falham sem alarme".
  - Avisos de manutenção por WhatsApp/SMS "são falsos" (:1262): outro caso de função que aparenta funcionar.
  - Três listas do cronograma: a despachar, a revisar, prontos aguardando despacho (:1228) — recorte pronto para o painel 07/08.
  - Taxa de aprovação da primeira peça de primeira e tempo de espera da aprovação (vendedor + coordenador de design + cliente) (:1226): gargalo fora da fábrica que hoje ninguém mede.
  - Plano antigo de a Fast atender terceiros (R$ 100–125 mil/mês) — decisão pendente (:1274); se voltar, o painel 07 precisa separar Promo × externo.
- **Sobreposição**
  - Remessa (`/logistics`) × Estoki/Loggi (:1259). Máquinas × Finance/Patrimônio (:1263). Ficha técnica × Gifts (:1260).
  - Ranking/gamificação por operador × regra do Promo 360 "sem placar entre pessoas" (:1220).
  - Indicadores próprios (OEE, BI) × painel 07 do Promo 360: mesma conta em dois lugares se o painel recalcular.

### Estoki V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Estoque e Triagem: recebe o material, confere quantidade e avaria, faz triagem peça a peça com fotos, endereça, guarda, inventaria, trata trocas/devoluções e prepara a saída (romaneio, box). Dono: Estoque e Triagem; Expedição – Entrada; Expedição – Saída (SP) (A-CATALOGO:1299, 1317) |
| Telas de dashboard/BI/indicadores | "Análises": KPIs, alertas, divergências, **score de fornecedor**, rastreabilidade [CONSTRUÍDO] (:1331). Painel de trocas e devoluções (:1330). Mapa de armazenagem (:1325). Percentuais ao lado dos módulos (43%, 39%, 65%, 47%, 71%) são grau de conclusão do módulo, não indicador de negócio (:1322-1330). O catálogo não aponta número inventado nas análises; aponta **volumes inventados na tela** na importação de NF [DEFEITO] (:1391) |
| Tabelas, visões e eventos com indicador útil | `lotes` (37), `eventos_triagem` (11), `orders` (5), `romaneios` (25), `comprovantes_entrega` (vazia), `receivings` (vazia) (:1354); posições/endereços (:1325); ocorrências de perda na custódia (:1326); ajustes de inventário (:1327); `login_logs` (:1385). `stock_reservations` não existe no banco (:1335). A construir: `triagem.ok`, divergência/devolução, romaneio → coleta (:1348-1350) |
| Painéis do Promo 360 que alimenta | 06 Estoque (todos). 01 Visão geral: etapas "recebimento/triagem" e "expedição" da jornada. 05 Compras: divergência e qualidade do fornecedor. 08 Logística: romaneio e comprovante de entrega |
| Estado de construção e de uso | Em implantação; pouco exercitado (37 lotes, 11 triagens, 25 romaneios). Exceção: 20.877 produtos replicados do Gifts (:1354-1355). **"É uma ilha": nenhuma integração com Champions, Supply, Fast, Loggi, Lalamove, Finance ou Bling** (:1361). 247 edges: 100 publicadas, a tela chama 22; 43 tabelas supostas não existem (:1356) |
| Como o painel poderia ler hoje | Nada publicado para terceiros. Só leitura direta de banco |
| Dado sensível / restrição de saída | Há segredo no histórico do git do repositório `Estoki_V2` (SEC-01), repositório público (:1358). Pagamentos (PIX/boleto/Stripe) e marketplaces próprios, fora do papel (:1333) |
| O que teria de ser construído nele | Pedido e itens do Champions (ES-02) e ligação com a compra do Supply (:1370) · recebimento criado pela coleta (ES-01) (:1371) · `triagem.ok` e ocorrência com o fornecedor na reprovação (ES-08) (:1372) · saída e retorno da gravação (ES-03) (:1373) · comprovante de entrega (ES-17) (:1374) · bip e foto por volume (ES-24) (:1375) · reserva por pedido (:1335) |

- **Fórmulas e definições que ele já calcula**
  - Triagem por amostragem, com fotos obrigatórias e aprovado/reprovado (:1324).
  - Regras alvo: saldo do fornecedor só depois da triagem aprovada (RN-21); pagamento retido com ocorrência aberta (RN-34); segundo 50% do fabricado depois da triagem (DD-48, 06/12/2026) (:1348). Material não anda sem bipar (RN-33); todo volume tem responsável com aceite e foto (RN-35) (:1375).
  - Endereço de SP: Rua 1–2 · Módulo 1–30 · Andar A–D (:1336).
- **Responde pergunta em aberto**
  - Q45/Q46 (frete interno/veículo próprio): o Estoki tem romaneio com **carga, motorista, rota; entregue/recusado**, sem comprovante [PARCIAL] (:1329) — 25 romaneios já registrados (:1354). É o único registro de saída com motorista nesta faixa. Se é veículo próprio: não encontrado.
  - Seção 6 "se cada sistema registra os campos": não — aprovar a triagem "não move nada" (:1348) e a NF importada nasce "recebida" (:1391).
- **Dono de indicador duvidoso**
  - Saídas do veículo próprio/frete interno: candidato = romaneio do Estoki (:1329); o plano manda o frete para o Loggi Flow (:1306). A confirmar na faixa do Loggi/Lalamove.
  - Score de fornecedor: terceiro lugar que calcula (Estoki "Análises" × Supply "desempenho" × motor do Singu) (:1331, 1101, 1166).
  - Estoque: também existe no Champions (CH-45, NÃO VERIFICADO) e no Supply (:1367).
- **Gaps**
  - Todo indicador "por pedido" do painel 06: pedidos e clientes são próprios e manuais (5 `orders`) (:1332, 1354); sem ligação com o Champions.
  - "Tempo recebimento → liberação para gravação": `triagem.ok` não existe; nada sai do Estoki (:1348).
  - "Divergência por fornecedor": avaria não é gravada na conferência; conferência não é cega (:1323).
  - "Saldo/ruptura": não há reserva por pedido (:1335); ciclo de inventário não gera contagens (:1327).
  - "Entregue com comprovante": `comprovantes_entrega` vazia (:1354).
  - Recebimento confiável: NF importada já nasce "recebida" e os volumes são inventados na tela (FA-30) [DEFEITO] (:1391) — "recebido" superestima.
- **Contradições**
  - Papel "só estoque" × código com pagamentos, frete (22 rotinas), marketplaces e WhatsApp próprios (:1363-1366). O plano (plano-D5/ES-17) manda desligar.
- **Insights e melhorias**
  - Ocorrências de perda na custódia por zona (:1326): "perda interna por zona" é indicador que o painel 06 não prevê.
  - Setor de conserto na triagem (:1324): material em conserto = estoque parado que atrasa pedido.
  - Trocas e devoluções já têm painel (:1330): reuso direto de definição.
  - Segundo pagamento do fabricado preso à triagem (DD-48): "triagens pendentes que seguram pagamento" liga Estoque a Financeiro.
- **Sobreposição**
  - Recebimento/estoque: Estoki × Supply (:1367). Pedidos/clientes × Champions/Singu (:1362). Frete × Loggi (:1364). Pagamentos × Finance (:1363). Remessa × Fast `/logistics` (:1259).

### Loggi Flow V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Sistema da Logística: decide como o material se move e quanto custa — coleta no fornecedor/gravadora, saída ao cliente, cotar frete, escolher transportadora, despachar com NF, rastrear, ocorrências, comprovante, conciliar a fatura de frete. O Loggi decide e cota; o Lalamove executa (plano-D2, dono 25–26/11). Dono: Logística + Expedição (A-CATALOGO:1401, 1407, 1421) |
| Telas de dashboard/BI/indicadores | **Painéis Dashboard, Analytics, Executivo, SLA, OTIF, Calendário — [PARCIAL]: "sem dado, o dashboard mostra números inventados ('92% no prazo')"** (:1426). Financeiro do frete: Custos, Inteligência, Conciliação, Alertas — [PARCIAL]: "conciliação pode pagar duas vezes" (:1436). Kanban de Entregas (:1428). Central de rastreio, mapa, página pública `/rastrear` (:1433). Dashboard de cotação "Nexus Blast" (:1430). Gamificação: ranking/XP/loja (:1440). Usuários previstos incluem "Gestão (painéis)" (:1413) |
| Tabelas, visões e eventos com indicador útil | `entregas` (`ENT-<ano>-<seq>`), `coletas`, `cotacoes_frete`, `ocorrencias`, `clientes`, `fornecedores` — todas sem linhas em 05/12 (:1466); `tabelas_frete` (53 faixas reais ficaram no projeto antigo) (:1472); `business_rules`, `business_rules_config`, `freight_selection_rules` (:1472, 1496); fretes internos (motorista em texto livre) (:1435); boxes de expedição (16) (:1435). `entregas` e `coletas` não têm `pedido_id` (:1487). Webhook de status de saída [CONSTRUÍDO, SEM TESTE] (:1461). A construir: `pedido.entregue` + comprovante, `coleta.realizada`, `corrida.solicitada` (:1451-1456) |
| Painéis do Promo 360 que alimenta | 08 Logística (todos). 01 Visão geral: etapas "coleta" e "entrega" da jornada; entregas em risco antes do evento. 03 Rentabilidade: frete real × frete cobrado. 04 Financeiro: fatura de frete, ressarcimentos. 13 Sistemas |
| Estado de construção e de uso | Em implantação; **a operação segue em planilhas, telefone e WhatsApp** (:1470). Tabelas de negócio vazias; 77 coletas e 68 entregas inseridas e apagadas (exercício) (:1466). **O banco oficial recebeu dados fictícios de 26/08 (56 transportadoras, 90 clientes, 48 coletas, 45 entregas) e não recebeu a configuração real de frete**; recuperação NÃO VERIFICADA (:1472). 940 etapas de plano, 34 completas (3,6%) (:1468). 7 contas, nenhuma com 2FA (:1413). Usuário comum não consegue mudar status (:1469) |
| Como o painel poderia ler hoje | Webhook de status de saída (sem teste) (:1461). Nada de indicadores. O dado vivo de entrega está no n8n ("Tracking Painel - 30 Minutos", "Entrega Confirmada → Bitrix24", "Ranking de Transportadoras") (:1508) |
| Dado sensível / restrição de saída | **Módulo "Exportação de Dados" (CSV/PDF de entregas, cotações e transportadoras) [CONSTRUÍDO] — "conflita com a regra 'nenhuma informação sai do sistema'"** (:1438). Há credenciais de transportadoras legíveis por qualquer usuário logado (:1437). Recorte: "autenticado vê tudo" (:1506). Página pública de rastreio por código/NF (:1433). Qualquer usuário aprova estorno (:1434) |
| O que teria de ser construído nele | `pedido_id` em entregas e coletas e troca de eventos com o Champions (LO-01, LO-20/21) (:1487) · trazer a tabela real de frete (:1472) · remover números inventados dos dashboards (:1426) · herdar do n8n cotação Jamef/Braspress/Total e o rastreio (:1488, 1508) · data-limite de reclamação por envio (:1442) · metas configuráveis (:1497) · conferência peso romaneio × fatura (:1495) |

- **Fórmulas e definições que ele já calcula**
  - **OTIF e SLA** têm tela própria (:1426); fórmula não descrita no catálogo.
  - Escolha automática de transportadora (auditoria de 15/03/2026): preço 40%, prazo 30%, desempenho 20%, cobertura 10%; pesos no código atual NÃO VERIFICADOS (:1483).
  - Nota de homologação de transportadora 0–100: pontualidade 30%, conservação da carga 25%, preço 20%, cobertura 15%, rastreamento 10%; 5 faixas. **Já existe no Singu, sem uso** (:1498).
  - Peso cobrado (Total Express): o maior entre real e cubado (A×L×P/6000) (:1471).
  - Regras de seleção: > ~30 kg Rodonaves (se o CEP está na malha); até 5 kg capital J&T; urgência < 48 h aéreo/SEDEX; Norte Azul Cargo; NF > R$ 3.000 conferir seguro (:1496).
  - **Metas propostas, a confirmar pelo dono:** entrega no prazo ≥ 94–95%; divergência de peso cobrado ≤ 5%; frete mais barato em ≥ 85% dos pedidos. Referência real: mar/2026, Rodonaves, 124 fretes, 94,4% entregues, 1 extravio (:1497).
  - Prazos de reclamação (Total Express): 15 dias corridos da entrega; 90 dias para extravio; ressarcimento vira crédito a receber no Finance, não abate da fatura (:1442).
  - Melhor Envio: alerta de saldo baixo em R$ 200 (:1444).
- **Responde pergunta em aberto**
  - **Q45 (frete interno):** o Loggi tem o módulo "Fretes internos": **frete próprio com motorista em texto livre** [CONSTRUÍDO] (:1435). É o registro previsto para as saídas do veículo próprio. Sem dado hoje (:1466).
  - **Q46 (frete externo):** fonte = Loggi (cotação, despacho, custo por transportadora, fatura de frete) (:1428-1436); o frete final hoje é cotado no n8n (Jamef, Braspress, Total Express — P35) (:1430, 1458).
  - **Q48 (rateio do frete):** não encontrado no catálogo. Há só: "frete grátis acima de R$ 299" é variável do n8n **nunca decidida pelo dono** e não deve ser herdada (:1496).
  - Q29/Q30 (quem ajusta metas e limites): o catálogo já pede metas "configuráveis no Loggi e não fixas no código" (:1497) — mesma direção do admin de metas que o dono pediu.
  - Seção 4 (pontos legais): contrato da Total Express com contratante "Levai Logística" e CNPJ da Brasil Marcas — a conferir com o dono (:1484). BlaBlaCar/ônibus: validação de motorista com antecedentes criminais e situação financeira registrados no Loggi (:1441) — dado pessoal sensível.
- **Dono de indicador duvidoso**
  - **Saídas do veículo próprio/frete interno:** Loggi ("Fretes internos") (:1435); romaneio com motorista e rota fica no Estoki (:1329, 1406). Dois registros da mesma saída até a integração `romaneio.pronto`.
  - Nota de transportadora: motor no Singu (:1498); "Ranking de Transportadoras" vivo no n8n (:1508).
  - Custo de IA: 3 funções direto, sem o Fator X (:1479).
- **Gaps**
  - **Painel 08 nasce cinza e com risco de número falso:** tabelas vazias (:1466), banco com dados fictícios (:1472) e dashboard que inventa "92% no prazo" (:1426). Qualquer leitura hoje mostraria ficção.
  - Jornada do pedido: `entregas`/`coletas` sem `pedido_id` (:1487); nenhuma linha de código fala com Champions, Estoki, Singu, Finance (:1475).
  - "Entregue": webhook genérico marca "saiu para entrega" como entregue; rotina diária inventa data de entrega (:1482) — "no prazo" seria falso.
  - "Custo do frete": cotação "R$ 1.500" vira R$ 1,50 (:1482); conciliação pode pagar duas vezes (:1436).
  - "Previsão de atraso": nunca roda (:1433).
  - Divergência de peso: no Melhor Envio ~80% dos envios tiveram peso divergente (:1495) — sem medição no sistema.
- **Contradições**
  - Plano-D34 ("Loggi é mestre de transportadoras") × DD-03 (06/12): Singu é dono; Loggi guarda só dados de API. Mais recente: DD-03 (:1408, 1476).
  - Dois conjuntos de pesos para "nota de transportadora" (escolha por envio × homologação) (:1483, 1498): "são duas notas diferentes"; pesos da escolha a confirmar pelo dono.
  - Total Express e Correios marcadas "API homologada" sem integração (:1467).
- **Insights e melhorias**
  - **Terceiro sistema com número inventado em tela de gestão** (Singu, Hello, Loggi; + Supply com "números fixos"): regra para o Promo 360 — não reusar tela nem consulta desses painéis sem auditoria de mock.
  - Prazo para reclamar na transportadora vencendo (:1442): alerta financeiro que o painel 08 não prevê (dinheiro perdido por decurso de prazo).
  - Saldo pré-pago do Melhor Envio (:1444): "saldo baixo" para o painel 08/04.
  - Entregas paradas e risco de atraso já são alertas vivos no n8n (:1508): definição pronta para herdar (o que é "parada", o que é "risco").
  - Frete mais barato escolhido em ≥ 85% (:1497): mede disciplina de cotação, não só custo.
  - Hora de corte/cobertura: Rodonaves não atende Nordeste nem AC, AM, AP, RR (:1496) — recorte por UF explica custo e prazo.
- **Sobreposição**
  - Lalamove: integração própria do Loggi × Lalamove V2 (:1456, 1478).
  - Frete/etiqueta/rastreio: Loggi × 22 rotinas do Estoki × `/logistics` do Fast (:1481, 1259).
  - Cadastros de cliente/fornecedor/transportadora × Singu (:1476).
  - WhatsApp de status direto na Evolution × Zapp (:1460).
  - Painéis executivos próprios (Executivo, SLA, OTIF) × painel 08 do Promo 360.
  - 20 fluxos n8n herdados (16 ativos) fazem hoje cotação, rastreio e alertas (:1508).

### Lalamove V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Executa corridas urbanas rápidas pela API da Lalamove (cota, cria o pedido, acompanha o motorista, avalia risco, recebe fotos de coleta e entrega, trata exceções). Só executa a corrida que o Loggi pedir (plano-D2, dono 25–26/11); cadastro mestre de motoristas (plano-D34). Dono: Logística (LEIA-ME do servidor diz "a preencher") (A-CATALOGO:1523, 1541) |
| Telas de dashboard/BI/indicadores | "Analytics e relatórios": métricas, **SLA**, mapa de calor, relatórios — [CONSTRUÍDO, SEM TESTE]; **"relatório avançado lê colunas nunca gravadas"** [PARCIAL] (:1552). "Guardian": mapa ao vivo, motorista parado, desvio, atraso, escalonamento — 1.497 alertas gerados, envio desligado (:1549). Fila de aprovação de motoristas com score de risco (:1548). Quadro "Pedidos declinados" (canceladas, rejeitadas, expiradas, com motivo) (:1556). UAPI: carteira, extrato, histórico (:1551) |
| Tabelas, visões e eventos com indicador útil | Pedidos/corridas (50, 8 `COMPLETED`) (:1546, 1572); `lalamove_stops` (vazia; fotos POP/POD) (:1550); alertas do Guardian (1.497) (:1549); motoristas (20), contatos (30), incidentes (15), eventos (216) — de demonstração (:1572); `audit_log`, `auth_logs`; `user_roles` com `expires_at`; **espelho do DP (colaboradores, cargos, departamentos) só leitura** (:1610). A construir: `corrida.status` → Loggi e Champions (:1567) |
| Painéis do Promo 360 que alimenta | 08 Logística: corridas urbanas, custo por corrida, atraso do motorista, corridas declinadas. 05 Compras: coleta no fornecedor. 04 Financeiro: saldo da carteira pré-paga. 01 Visão geral: perna de coleta/entrega da jornada |
| Estado de construção e de uso | Em implantação. **Nenhuma corrida real pelo V2:** os 50 pedidos (29/07–27/08/2026) são demonstração criada de uma vez (:1572); a ficha também diz "se eram de teste está NÃO VERIFICADO" (:1577). **As corridas são pedidas direto no portal/app da Lalamove**; SPA 1690 + 8 fluxos n8n receberam no máximo ~11% das corridas de 23/09/2025 a 06/03/2026 (:1580). Webhook: 1 evento válido, 214 sem assinatura, 223 com assinatura inválida (:1578). ~50 corridas/mês na conta (mar/2026) (:1603) |
| Como o painel poderia ler hoje | Nada publicado. O dado real está no portal da Lalamove (extrato da carteira e histórico), fora de qualquer sistema da Promo (:1580) |
| Dado sensível / restrição de saída | Há credenciais vazadas no histórico do repositório `Lalamove_V2` (público segundo auditoria de 05/12); rotação NÃO VERIFICADA (:1539, 1581). Dados do motorista (nome, placa, telefone, foto, foto da CNH) ficam na corrida (:1556-1557); **RG e CPF do motorista não ficam guardados fora da XBZ** (:1600). Score de risco e validação com restrições jurídicas e financeiras do motorista (:1548, 1560). Importa CSV de pedidos (:1547) |
| O que teria de ser construído nele | Solicitante, pedido, departamento e centro de custo em cada corrida (:1588, 1596) · `corrida.status` para Loggi/Champions (:1593) · webhook com assinatura válida e alarme de corrida sem status (:1594, 1601) · ligar corrida cancelada-e-clonada para não contar duas (:1590) · valor pago fora do aplicativo (:1590) · aviso de saldo mínimo da carteira (:1603) |

- **Fórmulas e definições que ele já calcula**
  - **Custo real de uma corrida** = cotação + taxa de urgência/prioridade + tempo de espera + ajuda na carga/descarga + taxa de cancelamento (depois do aceite) + pedágio e estacionamento pagos ao motorista (:1590).
  - Estados: recusada por 2 motoristas seguidos = "rejeitada"; ninguém aceitou = "expirada"; + cancelada → quadro único "Pedidos declinados" com motivo (:1556).
  - Troca de motorista: só 15 min depois da designação e com motivo padrão (atrasado/parado, pediu para cancelar, não responde, falta de educação) (:1556).
  - Cotação vale 5 minutos; cancelar só até 5 min (V5-46 — a conferir se a regra veio da validade da cotação) (:1602-1603). Motorista com menos de 70 corridas precisa de aprovação (:1599).
  - Cada corrida: 1 coleta e até 15 entregas (:1556); tela só com 2 paradas (:1546).
  - "Ajuda do motorista" R$ 20–25 na perna até o terminal da transportadora (:1561).
- **Responde pergunta em aberto**
  - **Q48 (rateio do frete) e Q49 (por pessoa, posto, departamento):** "a corrida não guarda quem pediu, departamento nem centro de custo; **não dá para ratear custo por pedido**" (:1588). O rateio exige construção no Lalamove V2 antes de qualquer conta no painel.
  - **Q46 (frete externo):** o frete de saída tem **duas pernas** — Lalamove até o terminal + transportadora; "o Loggi soma as duas na cotação e registra as duas no despacho" (:1561). O custo de frete por pedido tem de somar as duas.
  - Q45 (frete interno): Lalamove não é veículo próprio; a decisão coleta interna × externa é do Supply (SU-29) (:1528). Regra "quando usar Lalamove × transportadora" não existe (Q59 do manual, aberta) (:1589).
  - Seção 4 (pontos legais): guarda de CNH, score de risco e restrições jurídicas/financeiras de motorista terceirizado (:1548, 1557, 1560).
- **Dono de indicador duvidoso**
  - Custo de corrida urbana: hoje só no portal da Lalamove (conta pré-paga, saldo R$ 2.574,80 em mar/2026); a Lalamove não manda fatura; o Finance concilia o extrato da carteira contra as corridas (:1558, 1603).
  - Cadastro de motoristas: Lalamove V2 (plano-D34) (:1523).
  - Custo de IA: 1 função direto, sem o Fator X (:1585).
- **Gaps**
  - Dado real fora do sistema: corridas pedidas no portal (:1580). Qualquer número do V2 hoje é demonstração (:1572).
  - Custo por pedido/cliente: sem pedido nem centro de custo na corrida (:1588).
  - Contagem de corridas: cancelar-e-clonar gera novo número; sem a ligação, conta em dobro (:1590).
  - Status: webhook com assinatura inválida na quase totalidade (:1578); a Lalamove desliga o endereço depois de 10 tentativas sem resposta em 24 h e "nenhum status chega até alguém recadastrar" (:1601).
  - Comprovante de entrega por foto: `lalamove_stops` vazia (:1550).
- **Contradições**
  - Mesma ficha: "Novo pedido [CONSTRUÍDO] exercitado: 50 pedidos, 8 concluídos" (:1546) e "corrida automática exercitada → [CONSTRUÍDO]" (:1616) × "os 50 pedidos são demonstração criada de uma vez; nenhuma corrida real pelo V2" (:1572) × "se eram de teste está NÃO VERIFICADO" (:1577). A emenda mais recente é a COB-C5 (:1572): tratar como demonstração.
  - Repositório: AGENTS diz privado; auditoria de 05/12 diz público (:1539).
  - Integração Lalamove em dois sistemas que "não se falam" (Loggi × Lalamove V2) (:1584).
- **Insights e melhorias**
  - **Alarme "corrida ativa sem status há mais de X minutos"** (:1601) e "webhook desligado pela Lalamove": mais um caso do padrão fonte muda. Somado: Spot (Gifts), XBZ (Supply), número do WhatsApp (Zapp), Lalamove.
  - 1.497 alertas gerados com envio desligado (:1549): "alertas gerados × entregues a alguém" como indicador de saúde no painel 13 — vale para o próprio Promo 360.
  - Corridas declinadas com motivo (:1556) e trocas de motorista por motivo: indicador de qualidade do serviço Lalamove.
  - Saldo da carteira pré-paga: sem saldo a corrida não sai (erro 402) (:1558) — alerta operacional simples para o painel 08/04.
  - Papel com prazo de validade (`expires_at`) e espelho do DP só leitura (:1610): modelo de acesso mais próximo do alvo; referência para o acesso do Promo 360.
  - Portador XBZ: sem cadastrar o motorista no portal da XBZ "a coleta volta vazia" (:1600) — causa de coleta perdida que vale medir.
- **Sobreposição**
  - Integração com a API Lalamove: Lalamove V2 × Loggi (`lalamove-api`, `lalamove-tracking`, `lalamove-webhook`) × 9 fluxos n8n ativos (:1584, 1612).
  - SLA/analytics próprios × painéis do Loggi × painel 08.
  - WhatsApp direto na Evolution (instância `lalamove`) × Zapp (:1571).

---

**Fim da faixa:** a linha 1621 é o separador depois do Lalamove V2; a faixa não corta nenhum sistema no meio. Sistemas da seção "2. Comunicação" presentes na faixa: Zapp Web V2, Hello V3, Fuxico V2 (Zapp Web V3 e Evolution API Stack aparecem no Mapa rápido, mas a ficha deles não está entre as linhas 1 e 1621).

## Lido (deste bloco)

Lidos inteiros (7 arquivos + 1 faixa do catálogo; 2.774 linhas no total):

| Arquivo | Linhas lidas |
|---|---|
| `/home/joaquim_ataides/projetos/_tmp/claude/promo360-D/INSTRUCOES-LEITOR.md` | 53 (inteiro) |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 47 (inteiro) |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 250 (inteiro) |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/01-visao-geral.md` | 310 (inteiro) |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/02-comercial.md` | 211 (inteiro) |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/09-comunicacao.md` | 221 (inteiro) |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/05-compras.md` | 61 (inteiro) |
| `/home/joaquim_ataides/projetos/Promo_Ecossistema/ECOSSISTEMA/capitulos/A-CATALOGO-DE-SISTEMAS.md` | **1 a 1621** de 3.100 (faixa inteira, em 11 blocos) |

Não lido, e por quê:
- `A-CATALOGO-DE-SISTEMAS.md`, linhas 1622 a 3.100: fora da faixa deste leitor. Por isso não há ficha de Zapp Web V3, Evolution API Stack, Finance, DP V3, Sentinela, Visão, Fator X e demais; deles só há a linha do Mapa rápido.
- Painéis 03, 04, 06, 07, 08, 10, 11, 12 e 13 do Promo 360: a tarefa mandou ler só 01, 02, 05 e 09. **As referências a esses painéis nas fichas (Design, Fast, Estoki, Loggi, Lalamove) são inferência pelo nome do painel**, não conferência do texto deles.
- Dossiês `sistemas/*.md` e anexos citados pelo catálogo: cobertos por outro leitor. Tudo aqui é "o que o catálogo diz"; onde o catálogo cita o dossiê, a evidência dada é a linha do catálogo.
- Nenhum banco, código, git, MCP ou internet foi consultado. Números (contagens, datas) são os do catálogo (retrato de 06/12/2026, emendas até 22/12) e não foram reconferidos.


---

<!-- bloco C2-catalogo-1622-3100 -->

## Bloco — C2 — Catálogo de Sistemas (linhas 1–127 e 1622–3100) × Promo 360

Leitor: frente D, parcial C2. Fonte única: `Promo_Ecossistema/ECOSSISTEMA/capitulos/A-CATALOGO-DE-SISTEMAS.md` (retrato de 06/12/2026, com acréscimos até 22/12/2026).
Citação: `CATALOGO:N` = linha N desse arquivo. `04-financeiro.md:N`, `10-pessoas.md:N`, `13-sistemas.md:N` e `MELHORIAS:N` = arquivos do Promo 360.
"O material diz" = está escrito na linha citada. "Inferência" = conclusão minha, marcada assim.
Regra de leitura do catálogo: nenhum sistema está em produção, todos em implantação; tabela vazia não é falha (`CATALOGO:11`, `CATALOGO:19`).

---

## A. Dashboards executivos existentes

O catálogo quase nunca dá a rota das telas de indicador; onde não dá, está "rota não encontrada na faixa".

| # | Sistema · tela | Rota | O que calcula / mostra | Número inventado? | Reuso possível pelo Promo 360 | Outro sistema calcula o mesmo de forma diferente? |
|---|---|---|---|---|---|---|
| 1 | DP V3 · Painel do RH, painel executivo, turnover/absenteísmo/headcount | não encontrada | Rotatividade, absenteísmo e quadro. Marca [PARCIAL] (`CATALOGO:1820`). Regra herdada: turnover e absenteísmo **mensais** (`CATALOGO:1844`) | 9-box de prévia usa mock (`CATALOGO:1831`); governo e bancos simulados (`CATALOGO:1830`); departamentos e cargos de demonstração (`CATALOGO:1869`) | Fórmula de turnover/absenteísmo do DP é a que o painel Pessoas deve mostrar (Q37–Q39). Hoje base = 16 colaboradores | Task Gifts (clima, check-in, ponto gamificado), Sentinela (ponto/presença próprios), Visão (jornada por câmera) — `CATALOGO:1880`, `CATALOGO:1990`, `CATALOGO:2083`, `CATALOGO:2179` |
| 2 | Task Gifts V2 · Painel do gestor, relatórios, BI, **painel executivo** | não encontrada | XP, missões, metas/OKR, clima, campanhas de vendas | **Sim**: "relatórios/BI/executivo com métrica fictícia" (`CATALOGO:2149`); lacuna "corrigir painéis com métrica fictícia" (`CATALOGO:2190`) | Nada direto. Reaproveitar só o desenho das faixas de prazo de tarefa (`CATALOGO:2153`) | Campanhas de vendas com meta em R$ e ranking sobrepõem o Champions (`CATALOGO:2178`); OKR/PDI/9-box/clima sobrepõem o DP (`CATALOGO:2179`) |
| 3 | Sentinela V2 · Dashboard, Relatórios e "IA", UEBA, ranking | não encontrada | Violações, risco por comportamento, relatórios agendados | **Sim**: "Dashboard com números fixos no código" (`CATALOGO:2078`); segurança avançada "telas sem dado" (`CATALOGO:2050`); "análises" são regra e estatística, 0 função com IA (`CATALOGO:2051`) | Só a cadeia violação → ciência/contestação, que é [CONSTRUÍDO] com 15 violações (`CATALOGO:2048`) | Ponto e jornada duplicam o DP (`CATALOGO:2083`); cadastro de funcionários próprio (`CATALOGO:2082`) |
| 4 | Visão V2 · Relatórios, semanal, analytics; "Gestão de colaboradores por câmera" (jornada, fluxo, produtividade, Metas & KPIs); mapa de calor | não encontrada | Jornada por zona e fluxo entre zonas [CONSTRUÍDO] desde 02/12 (`CATALOGO:1954`) | **Sim**: analytics "com números sorteados" (`CATALOGO:1956`); mapa de calor "com pontos aleatórios" (`CATALOGO:1955`); produtividade "sempre vazia" e metas "com 8 colaboradores fictícios" (`CATALOGO:1954`); EPI com dado de demonstração e comportamento com mock (`CATALOGO:1953`); grava placa aleatória se a IA falha (`CATALOGO:1952`) | Jornada por zona e fluxo entre zonas (únicos reais). Não reusar analytics, calor, produtividade nem metas | Presença por câmera sobrepõe o ponto do DP e do Sentinela (`CATALOGO:1990`) |
| 5 | Promo Finance V2 · DRE, balanço, centro de custo, fluxo de caixa | não encontrada | Demonstrativos por competência, 8 centros de custo — [PARCIAL] (`CATALOGO:1660`) | Simulador de NF com `Math.random` ficou no código sem tela (`CATALOGO:1655`) | É a fonte declarada do painel Financeiro, mas com ~20 contas de teste (`CATALOGO:1688`) | Painel Financeiro da VPS tem o dado real (`CATALOGO:1689`); módulo Compras próprio concorre com o Supply (`CATALOGO:1661`) |
| 6 | Promo Finance V2 · `gerar-resumo-executivo-semanal` e fluxos n8n "Resumo Diario Executivo", "CALC - Vendas Mensais", "CALC - Ano Consolidado" | edge / n8n | Resumo executivo semanal existe (`CATALOGO:1664`); os três fluxos n8n estão ativos e marcados [A CONSTRUIR] no herdeiro (`CATALOGO:1729`) | não informado | **É o que o diretor já recebe hoje** (inferência a partir dos nomes). O resumo das 8h do Promo 360 substitui | — |
| 7 | Tributus (módulo do Finance) · ~40 telas `/tributario/*` | `/tributario/*` (`CATALOGO:1756`) | Simulação de regime, apuração, SPED, projeção da Reforma 2026–2033 com split payment (`CATALOGO:1764-1768`) | Cálculo duplicado navegador × servidor (`CATALOGO:1764`) | Projeção da Reforma serve ao OKR "simulação de caixa de 2027" (`04-financeiro.md:149`) | — |
| 8 | Fator X V2 · Custos de IA | `/billing`, `/budgets`, `/llm-cost-by-caller` (`CATALOGO:2580`) | Gasto por agente e por quem chama — [CONSTRUÍDO] | `/prompts/experiments` grava dado inventado (`CATALOGO:2579`) | Fonte do "Custo de IA" do painel Sistemas, **mas só enxerga o que passa pelo Fator X** | 126 funções (216 com módulos comuns) chamam IA direto, fora do Fator X (`CATALOGO:2622`) |
| 9 | Fator X V2 · DataHub | `/datahub` (10 abas) (`CATALOGO:2581`) | Visor ao vivo de 4 bancos de outros sistemas | 5 abas dão erro 400; edição é [DEFEITO] | **Não copiar o modelo** (lê banco alheio com chave guardada) | — |
| 10 | Brindes Sicoob V2 · Verba do PA e alçadas; telemetria admin | não encontrada | Verba mensal: planejado, reservado, comprometido, consumido (`CATALOGO:2434`) | Defeito de fuso horário na verba (`CATALOGO:2434`); PDF com total diferente do gravado (`CATALOGO:2462`) | Só depois da ponte com o Champions | Pedido próprio `sicoob_orders` fora do Champions (`CATALOGO:2465`) |
| 11 | Promo Brindes V1 · back-office comercial | `/admin/orcamentos`, `/admin/contatos` (`CATALOGO:2352`) | Fila de pedidos de orçamento por estágio | `closed` não distingue ganho de perdido (`CATALOGO:2376`) | Entrada do funil (pedidos de orçamento vindos do site) | Fila e proposta próprias sobrepõem Champions e Gifts (`CATALOGO:2374`) |
| 12 | Promo Brindes Premium V1 · console | `/operacoes` (`CATALOGO:2525`) | Catálogo, publicação, leads, limites | — | Nenhum: prévia técnica, não coleta leads (`CATALOGO:2504`) | Segundo site para o mesmo papel do V1 (`CATALOGO:2536`) |
| 13 | Sales Machine V1 · Entregabilidade e orçamento por canal; alertas operacionais | não encontrada | Saúde dos remetentes, limite diário, custo por canal (`CATALOGO:2740`) | Rastreio de abertura "forjável" (`CATALOGO:2742`) | Nenhum antes do porte para o Champions | Cadência duplicada em Champions, Fator X e Lux (`CATALOGO:2764`) |
| 14 | Promo Hub (B) · "Central de Operações 360°" | `/` (`CATALOGO:2908`) | Kanban do pedido Champions → Finance → Supply/Estoki → Fast → Loggi | **Sim**: "dados aleatórios e sem banco", timer aleatório (`CATALOGO:2890`, `CATALOGO:2908`) | Nenhum. É o antecessor da "Jornada do pedido" da Visão geral | Conflita com o Champions, torre de controle do pedido (`CATALOGO:2916`) |
| 15 | Painel Financeiro da VPS + Metabase | `financeiro.atomicabr.com.br` (`CATALOGO:3091`) | Vendas, parcelas, notas, pagamentos diários, vales, empréstimos — **dado real** | não | Proibido pela Q6 (`MELHORIAS:22`). Depois do corte vira base de relatórios do Metabase (`CATALOGO:3095`) | Finance V2 (alvo) tem dado de teste |
| 16 | Painéis de Compras e de Cotações da VPS | fora dos repositórios (`CATALOGO:3076`) | 7 abas, 3 funis, "entrega parada", "risco de atraso" 2 dias antes, rateio do frete | não | Regras viram requisito de Supply, Loggi e Finance (`CATALOGO:3078`) | Supply e Loggi (alvo) têm 34 pedidos e 0 coletas contra ~3.350 itens reais (`CATALOGO:3076`) |
| 17 | Apps Script "CRM Vendas / Painel de Vendas 2.0" | Google Apps Script (`CATALOGO:3084`) | Aprovação do pedido pelo Financeiro; **aviso de margem abaixo de 2× o custo** | não | A regra de margem responde a Q47 (ver seção D) | Terceiro sistema de orçamento e pedido em uso (`CATALOGO:3084`) |
| 18 | Sentinela V1 · PDF diário por colaborador | n8n + Gemini + Drive + bot do Bitrix (`CATALOGO:2071`) | Relatório diário por colaborador para a diretoria (rodou em fev/2026) | não informado | **O diretor já recebia** resumo diário por colaborador; Q35 repõe isso pelo Fator X | — |
| 19 | Singu V2 · comissões do vendedor e funil de vendas (contexto) | não encontrada | Telas de venda novas no Singu (PR #453 e #378) | não informado | Não usar: comissão, funil e metas são do Champions (`CATALOGO:122-124`) | Champions |

**Leitura geral (inferência):** dos painéis internos existentes, os de Sentinela, Visão e Task Gifts têm número fixo, sorteado ou fictício. Reusar a tela deles levaria número inventado ao diretor. O que se reusa é a regra de negócio, não a tela.

---

## B. Sistemas fora dos 13 painéis

Sistemas da faixa que os arquivos `04`, `10` e `13` não citam como fonte. O que cada um traria:

| Sistema | O Promo 360 considerou? | O que traria | Evidência |
|---|---|---|---|
| Brindes Sicoob V2 | Não | Pedidos, orçamentos e verba das cooperativas Sicoob. Hoje é "o maior pedido paralelo fora do centro": venda que **não aparece** no Champions, logo ficaria fora dos painéis Comercial, Rentabilidade e Financeiro | `CATALOGO:2407`, `CATALOGO:2454` |
| Promo Brindes V1 (site) | Não | Topo do funil: pedidos de orçamento do site, com protocolo; hoje só chegam por e-mail | `CATALOGO:2325`, `CATALOGO:2361` |
| Promo Brindes Premium V1 | Não | Nada hoje (não coleta lead) | `CATALOGO:2504` |
| Tributus | Indireto (via Finance) | Apuração de impostos e projeção da Reforma; é módulo do Finance, não sistema | `CATALOGO:1745` |
| Task Gifts V2 | Não | Clima, eNPS, NR-1, feedback 360, check-in 1:1, pontos de premiação | `CATALOGO:2142`, `CATALOGO:2148` |
| Match | Não (o painel atribui vagas ao DP) | Tempo de vaga, funil de 12 etapas, candidatos | `CATALOGO:2213` |
| Multiplixe V2 | Não (o painel atribui treinamento ao DP) | Cursos concluídos, certificados, onboarding do vendedor | `CATALOGO:2284-2287` |
| People Hub V2 / My Place V2 | Não | 1:1, sucessão, carreira; **chamados**, patrimônio, reserva de salas — funções que não existem no DP V3 | `CATALOGO:2853`, `CATALOGO:2856` |
| promo-acessos | Não | Quem está ativo, quem tem acesso a quê; evento de revogação no desligamento | `CATALOGO:2674-2678` |
| Cérebro | Não | Nada de negócio | `CATALOGO:2684` |
| Sales Machine V1 | Não | Prospecção ativa: contatos, respostas, custo por canal | `CATALOGO:2714`, `CATALOGO:2740` |
| Brindes Web V1 | Não | Negócio à parte; leads de anunciantes | `CATALOGO:2778` |
| Bitrix24 | Excluído (a aposentar) | **Leads vivos**: ~17 por dia útil e 19.102 parados em "Não designado" | `CATALOGO:2962-2963` |
| Painel Financeiro da VPS | Excluído pela Q6 | Todo o financeiro real: ~5.256 parcelas, ~3.281 vendas, ~1.278 NFs, 212 vales, 44 empréstimos | `CATALOGO:3091` |
| Painéis de Compras e de Cotações da VPS | Excluído pela Q6 | Toda a compra e o frete reais: ~3.350 itens, 777 aguardando compra | `CATALOGO:3076` |
| Apps Script "CRM Vendas" | Não | Pedido real aprovado pelo Financeiro e aviso de margem | `CATALOGO:3084` |
| Zapp Web V3 | Não | Atendimento real por WhatsApp no número comercial até ago/2026; a aposentar | `CATALOGO:3060-3063` |
| Evolution API Stack | Não | Saúde do servidor de WhatsApp (fila, vigias, backup, painéis de monitoramento) | `CATALOGO:3068` |
| hermes-promo | Não | Operação da infraestrutura por MCP; ordem do dono: não trabalhar nele | `CATALOGO:3015`, `CATALOGO:3029` |
| n8n da VPS (contexto, linha 29) | Não | Onde NF e pagamento reais rodam hoje: 41 fluxos herdados só pelo Finance, 22 ativos | `CATALOGO:29`, `CATALOGO:1729` |
| Google Workspace | Não | Login único de todos os apps; Vault de e-mail e Drive por 5 anos | `CATALOGO:3037` |
| Singu V1, promo-site-porto, Promo Hub, Ideias de Novos Sistemas | Não | Nada: arquivar, vazio, abandonado, planilha | `CATALOGO:3046-3056`, `CATALOGO:2888`, `CATALOGO:2995` |

---

## C. Estágio de cada sistema (serve ao painel Sistemas)

Regra do dono (06/12/2026): **nenhum sistema está em produção; todos em implantação** (`CATALOGO:11`). O catálogo não usa "construção / implantação / uso"; usa cinco marcas por função (`CATALOGO:13-18`). A coluna "Estágio sugerido" é inferência minha para o cadastro do painel.

| Sistema | O que o catálogo diz do estado | Uso real | Estágio sugerido (inferência) | Evidência |
|---|---|---|---|---|
| Promo Finance V2 | Crédito exercitado em teste (160 análises, nenhuma decidida); NF desligada na tela; 188 de 272 tabelas com coluna divergente | 1 empresa, ~20 contas a pagar, ~20 a receber | Em implantação | `CATALOGO:51`, `CATALOGO:1688`, `CATALOGO:1692` |
| Tributus | Módulo do Finance; código sem teste, uso NÃO VERIFICADO | — | Em construção | `CATALOGO:52`, `CATALOGO:1765` |
| Painel Financeiro da VPS | [CONSTRUÍDO], em operação com dado real; a substituir na onda 4 | NF e pagamento reais | **Em uso (legado)** | `CATALOGO:53`, `CATALOGO:3092-3093` |
| Departamento Pessoal V3 | "~80% pronto" declarado; 0 telas completas, 74 parciais; `main` com 5 alertas de falha | 16 colaboradores; operação real não entrou | Em implantação | `CATALOGO:1868-1872` |
| Visão V2 | Maturidade 20,7% (55 de 266 itens); 0 mídia guardada; credenciais ausentes | 19 câmeras, 993 alertas, 1 perfil | Em construção | `CATALOGO:1979-1982`, `CATALOGO:1933` |
| Sentinela V2 | 52% das tabelas sem registro; coleta vazia | Última escrita de negócio em 11/08/2026; 2 usuários, 8 funcionários, 6 dispositivos | Em implantação, parado desde ago/2026 | `CATALOGO:2075`, `CATALOGO:2045-2049` |
| Task Gifts V2 | Construído; continuidade é decisão aberta do dono (TG-01) | Nenhum usuário final (ago/2026) | Em implantação, sem uso | `CATALOGO:2170`, `CATALOGO:2173`, `CATALOGO:2185` |
| Match | Código de set/2026; produção NÃO VERIFICADA; banco ainda na conta Lovable | NÃO VERIFICADO | Em implantação | `CATALOGO:2222-2227` |
| Multiplixe V2 | Construído, 320+ testes | Não informado | Em implantação | `CATALOGO:2301-2302` |
| Promo Brindes V1 | Construído; lead só por e-mail; WhatsApp desligado | Quantidade de orçamentos não informada | Em implantação | `CATALOGO:2367-2370` |
| Brindes Sicoob V2 | "Em implantação"; 14 pedidos de teste (último 16/10/2026) | ~10 usuários, 0 orçamentos | Em implantação | `CATALOGO:2458` |
| Promo Brindes Premium V1 | Prévia técnica; lançamento adiado (23/09/2026) | Nenhum cliente | Em construção (adiado) | `CATALOGO:2534` |
| Fator X V2 | Nenhuma função de negócio com execução registrada; 0 de 32 agentes publicados | 2 usuários; só o Sales Machine o chama | Em construção | `CATALOGO:2609-2613` |
| promo-tarefas | Versão 0.3.1; 4 PRs mescladas em 06/12; adoção [A CONSTRUIR] em todos | Nenhum sistema adotou | Em construção | `CATALOGO:2655`, `CATALOGO:2663-2666` |
| promo-acessos | [A CONSTRUIR]; não há repositório | — | Só no plano | `CATALOGO:2678` |
| Cérebro | Ativo até 26/09/2026; não é sistema de negócio | IAs do dono | Fora do fluxo | `CATALOGO:2684`, `CATALOGO:2702` |
| Sales Machine V1 | Fim de vida como app; porte ao Champions não começou; 61 de 478 testes falhando | NÃO VERIFICADO | Descontinuado (a portar) | `CATALOGO:2714`, `CATALOGO:2756-2763` |
| Brindes Web V1 | Negócio à parte; 12 produtos pendentes | Sem produto publicado | Fora do fluxo | `CATALOGO:2815`, `CATALOGO:2819` |
| People Hub V2 / My Place V2 | "Absorvidos só no papel"; apps no ar; nada portado | NÃO VERIFICADO | Descontinuado no papel, **ainda no ar** | `CATALOGO:70`, `CATALOGO:2867-2868` |
| Promo Hub | Abandonado / protótipo com dado aleatório | Nenhum | Descontinuado | `CATALOGO:2888-2894` |
| Bitrix24 | A aposentar; modo "arquivo só-leitura" | Leads vivos; última movimentação de processo em 10/05/2026 | **Em uso (legado), a aposentar** | `CATALOGO:2928-2929`, `CATALOGO:2962-2964` |
| Ideias de Novos Sistemas | Planilha, não é sistema | — | Fora | `CATALOGO:2995` |
| hermes-promo | Só identificado (ordem do dono) | Não levantado | Fora (infraestrutura) | `CATALOGO:3029` |
| Singu V1 | [CONSTRUÍDO, SEM TESTE]; se roda algo: NÃO VERIFICADO | — | Descontinuado (arquivar) | `CATALOGO:3047-3048` |
| promo-site-porto | Sem código, pastas vazias | — | Inexistente | `CATALOGO:3054` |
| Zapp Web V3 | [CONSTRUÍDO], no ar na VPS; aposentar (dono, 22/12/2026); ainda recebeu 3 PRs nesse dia | NÃO VERIFICADO | **Em uso (legado), congelado, sem data de corte** | `CATALOGO:3061-3062` |
| Evolution API Stack | [CONSTRUÍDO], em operação | Zapp V3 + 4 automações n8n | **Em uso (infraestrutura)** | `CATALOGO:3068-3069` |
| Painéis de Compras e Cotações da VPS | [CONSTRUÍDO], em uso com dado real; sem backup externo | ~3.350 itens | **Em uso (legado)** | `CATALOGO:3076-3077` |
| Apps Script "CRM Vendas" | [CONSTRUÍDO], em uso | NÃO VERIFICADO | **Em uso (legado)** | `CATALOGO:3085` |

**Dono do "estágio" (indicador duvidoso):** o material diz que o estado de cada sistema está no próprio manual (Mapa rápido, `CATALOGO:32-75`) e nos dossiês. Nenhum sistema guarda esse dado. O painel Sistemas prevê "cadastro de sistemas do painel" (`13-sistemas.md:69`): confere. Sugestão (inferência): carregar o cadastro inicial a partir do Mapa rápido e incluir um quarto estágio, **"em uso (legado)"**, porque a operação real roda em cinco lugares fora dos sistemas novos.

---

## D. Respostas a perguntas em aberto (resumo da faixa)

| Pergunta | O material responde? | Trecho |
|---|---|---|
| **Q47** piso de margem | **Sim, em parte.** O Apps Script em uso mostra "aviso de margem abaixo de 2× o custo" desde 23/11/2026 (`CATALOGO:3084`). Inferência: preço abaixo de 2× o custo = margem bruta abaixo de 50% do preço. É a única regra de piso em uso; o destino é Gifts/Champions/Finance (`CATALOGO:3086`) | RESPONDE |
| **Q48** rateio do frete | **Em parte.** O painel de Cotações da VPS já faz "rateio do frete" e "cotação ligada a vários pedidos com saldo por item" (`CATALOGO:3076`). O critério (quantidade, peso ou valor) **não está na faixa**: está no código do painel, fora dos repositórios | parcial |
| **Q45 / Q46** frete interno e dono | Não encontrado na faixa. Pista (inferência): o Visão tem leitura de placas com veículos cadastrados e histórico (`CATALOGO:1952`) e o desenho do dono pede "foto de todo veículo na carga e descarga" (`CATALOGO:2000`); o Sentinela tem cerca geográfica e coletor de celular (`CATALOGO:2047`, `CATALOGO:2061`). Nenhum registra saída do veículo próprio | GAP |
| **Q36** previsões | Não há previsão construída. Fator X: nenhuma função de negócio executada (`CATALOGO:2610`). Tributus tem projeção da Reforma 2026–2033, sem teste (`CATALOGO:1768`). A assistente "Clara" ("prevê quem tende a fechar") é [A CONSTRUIR] (`CATALOGO:2633`) | GAP |
| **Q40** produtividade | O desenho do dono liga "detecção de ausência" ao "painel de produtividade" (`CATALOGO:2000`); no Bitrix, a SPA "Produtividade" herda para o DP V3 (`CATALOGO:2946`); a Produtividade do Visão é "sempre vazia" porque a tabela `activity_logs` não existe (`CATALOGO:1954`, `CATALOGO:1998`). O PCS 2026 dá um critério pronto: subir de nível exige **3 meses seguidos acima da meta** (`CATALOGO:1896`) | parcial |
| **Q41** comparação entre pessoas | O ecossistema foi desenhado com ranking: ligas, duelos e "guerra de departamentos" no Task Gifts (`CATALOGO:2145`), ranking no Sentinela (`CATALOGO:2052`) e no Multiplixe (`CATALOGO:2288`). O Promo 360 decidiu "sem placar" (`10-pessoas.md:7`). Ver Contradições | CONTRADIÇÃO |
| **Q42** o que o cruzamento mostra | O desenho do dono para o cruzamento é **prova de medida disciplinar**: advertência verbal → escrita → suspensão, anexando vídeo e áudio do Visão ou print do Sentinela (`CATALOGO:1838`). O Promo 360 trata o cruzamento como indício | CONTRADIÇÃO parcial |
| **Q50** quem entra na administração | Proposta do manual: matriz única de acessos editada no DP V3 ("Central de Acessos"), aplicada em cada sistema (`CATALOGO:2674`), aguardando 5 decisões do dono. Login único já existe pelo Google Workspace (`CATALOGO:3037`). Regra análoga já decidida: só **uma pessoa** (Abner) com acesso ao modo de produção dos bancos (`CATALOGO:1716`) | parcial |
| **Q27** Sentinela e Visão | Dashboard do Sentinela com números fixos (`CATALOGO:2078`); analytics do Visão com números sorteados (`CATALOGO:1956`). Nenhuma das duas telas pode ser espelhada | insumo |
| **Q28** Sistemas | Ver seção C e fichas | insumo |
| **Q23, Q24, Q25** | Fora da faixa (Estoque, Gravação, Logística estão em 127–1621) | não lido |
| Seção 6 · campos exigidos | Sentinela: violação com ciência ou contestação [CONSTRUÍDO] (`CATALOGO:2048`). Visão: reconhecer/resolver alerta [CONSTRUÍDO] (`CATALOGO:1948`). Classificação "falso alarme": não encontrado. Registro de ocorrências do ecossistema: não encontrado (só "postmortems" internos do Task Gifts, `CATALOGO:2152`) | parcial |
| Seção 6 · quantas câmeras enxergam cada posto | Não encontrado. O desenho do dono pede "câmera geral por setor e câmera por bancada ou máquina"; o que o Visão cobre: NÃO VERIFICADO (`CATALOGO:2000`). Hoje: 19 câmeras (`CATALOGO:1980`) | GAP |
| Seção 6 · onde nasce o motivo de perda | "Motivo de perda do orçamento" está na lista de "regras que nunca existiram e precisam ser construídas" (`CATALOGO:2983-2984`). O funil de Orçamento herda para o Gifts (`CATALOGO:2937`). No site, `closed` não distingue ganho de perdido (`CATALOGO:2376`, `CATALOGO:2385`) | RESPONDE (não existe em lugar nenhum) |
| Seção 6 · custo de hospedagem e de IA | Valor não encontrado. Regra de orçamento de IA do Fator X [A CONSTRUIR]: alerta à TI com 80% do orçamento do sistema (`CATALOGO:2589`) | GAP |
| Seção 4 · termo de ciência (RN-36) | Confirmado: nenhum monitoramento é ligado antes de todos assinarem; a **trava de ativação é [A CONSTRUIR]** no Visão e no Sentinela (`CATALOGO:2001`, `CATALOGO:2096`). O termo, no desenho do dono, inclui **áudio** e um termo separado do celular corporativo (`CATALOGO:1838`) | RESPONDE |
| Seção 4 · captura de digitação e tela | Confirmado: o agente "captura telas, teclas, aplicativos" (`CATALOGO:2024`); um fluxo n8n ativo "lê texto digitado pelos colaboradores" às 19h, seg–sex, e outro publicava PDF por link público (`CATALOGO:2109`). Base legal: decisão pendente do dono (`CATALOGO:2094`) | RESPONDE (o risco é real e está ligado) |
| Seção 4 · reconhecimento facial | O Visão tem 3 funções de rosto (`compare-faces`, `detect-faces`, `generate-face-encoding`) que chamam IA por provedor externo (SiliconFlow ou gateway do Lovable) (`CATALOGO:1991`); 12 pessoas cadastradas com foto (`CATALOGO:1951`). Inferência: imagem de rosto sai para terceiro — ponto a levar ao advogado | INSIGHT |
| Seção 4 · impostos | Regime da empresa: não encontrado. Há 3 empresas emissoras, uma conta Bling por empresa (`CATALOGO:1718`); o Tributus simula Simples × Presumido × Real (`CATALOGO:1745`) | parcial |
| Seção 4 · leitura de e-mail | O e-mail 1-a-1 do vendedor fica no Gmail (DD-74, 13/12/2026); o Google Vault guarda e-mail e Drive por 5 anos (plano-D59), se ligado: NÃO VERIFICADO (`CATALOGO:3037`) | insumo |

---

## E. Fichas por sistema

### Promo Finance V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Crédito na 1ª venda, boleto, NF, cobrança, único que paga fornecedor, contas a pagar e a receber, conciliação, fluxo de caixa, DRE, centro de custo, paga a comissão apurada pelo Champions. Dono: Financeiro e Controladoria (`CATALOGO:1628`, `CATALOGO:1647`) |
| Telas de dashboard/BI/indicadores | DRE, balanço, centro de custo, fluxo de caixa — [PARCIAL] (`CATALOGO:1660`); "saúde" e observabilidade na administração (`CATALOGO:1665`); rotas não encontradas. Número inventado: simulador de NF com `Math.random`, sem tela que o chame (`CATALOGO:1655`) |
| Tabelas, visões e eventos com indicador útil | `contas_receber` (`CATALOGO:1674`); `fornecedor_chaves_pix` (`CATALOGO:1733`); campos `decidido_em` e `callback_em` da análise de crédito (`CATALOGO:1673`); eventos `credito.solicitado`, `credito.decidido`, `pedido.formalizado`, `comissao.apurada`, `pagamento.solicitado`, `pagamento.efetuado`, `aviso.financeiro.*`, `nf.autorizada` (`CATALOGO:1672-1678`, `CATALOGO:1709`); `audit_logs` (`CATALOGO:1727`) |
| Painéis do Promo 360 que alimenta | **Financeiro** (todas as 7 famílias); **Visão geral** (caixa, margem); **Rentabilidade** (custos lançados); **Pessoas** (folha sobre faturamento, medidas do setor Financeiro, `10-pessoas.md:118-124`); **Sistemas** (custo por fornecedor via contas a pagar, `13-sistemas.md:63-64`) |
| Estado de construção e de uso | Em implantação: 1 empresa, ~10 clientes, ~20 a pagar, ~20 a receber, 6 boletos, 5 NFs (`CATALOGO:1688`). Contas a receber [PARCIAL]; contas a pagar [PARCIAL]; conciliação [PARCIAL]; DRE/fluxo [PARCIAL]; comissão [A CONSTRUIR]; NF de saída desligada; Asaas nunca configurado (`CATALOGO:1653-1663`). 188 de 272 tabelas com coluna divergente (`CATALOGO:1692`) |
| Como o painel poderia ler hoje | Nada pronto. Previsto e [A CONSTRUIR]: consulta só-leitura para o bot Lia — recebimentos do dia, atrasados por cliente, a pagar no dia, por empresa (plano FI-50, `CATALOGO:1685`). São os mesmos números da entrada do painel Financeiro. Kit de eventos do `promo-tarefas` tem a primeira adoção na PR Finance #777, aberta (`CATALOGO:2664`) |
| Dado sensível / restrição de saída | Chave PIX de fornecedor (só cópia de leitura validada, `CATALOGO:1733`); dados bancários: só uma pessoa com acesso ao modo de produção e às senhas (`CATALOGO:1716`); folha. Há chave de API citada pelo nome da variável no material, sem valor |
| O que teria de ser construído nele | (1) Conta a receber nascendo do pedido do Champions (FI-21) e ligação título ↔ pedido — hoje só por `bitrix_deal_id` (`CATALOGO:1702`, `CATALOGO:1708`). (2) Comissão vinda do Champions (`CATALOGO:1711`). (3) Total da folha vindo do DP sem digitação (`CATALOGO:1858`). (4) Plano de contas e centros de custo em lista fechada (`CATALOGO:1715`). (5) Endpoint de leitura de indicadores (ampliar o FI-50). (6) Evento "entregue sem faturamento" (DD-42) |

- **Fórmulas e definições que ele já calcula**
  - Alçada de pagamento: até R$ 5.000 o analista financeiro; acima, só a Diretora Financeira; sem teto (DD-43, `CATALOGO:1629`). No código: 3 faixas (a partir de R$ 5 mil, R$ 50 mil e R$ 999.999), 1 aprovador que não pode ser quem lançou (`CATALOGO:1658`).
  - Fabricado: sinal de até 50%; saldo só depois da triagem aprovada (RN-21); saldo retido com ocorrência aberta (RN-34) (`CATALOGO:1629`).
  - Boleto em 14 dias (RN-10); o prazo antigo de 30 e 45 dias não vale (`CATALOGO:1704`).
  - Avisos (DD-42): contas a pagar e a receber da semana, **segunda às 07h**; boleto 1 dia antes, no dia e em atraso, ao cliente e ao vendedor; relatório **semanal** "entregue sem faturamento" (`CATALOGO:1630`).
  - Régua de cobrança diária às 09:00 (`CATALOGO:1657`).
  - Troca de chave PIX: 24 h de espera + videochamada gravada (`CATALOGO:1629`).
  - Depreciação: bem de R$ 1.200 ou mais e vida útil acima de 1 ano; 10% ao ano (máquinas, móveis) e 20% (computadores, veículos, software), até o contador confirmar (`CATALOGO:1667`).
  - Alertas de patrimônio: garantia e seguro 30 dias antes; assinaturas 30 e 7 dias antes (`CATALOGO:1667`).
  - Saldo "a faturar" (NF de venda) e saldo "a remeter" (NF de simples remessa) andam separados (`CATALOGO:1717`).
- **Responde pergunta em aberto**
  - Seção 4 "Impostos": 3 empresas emissoras, cada uma com conta Bling; o Bling emite NF-e e NFS-e (`CATALOGO:1718`). Regime: não encontrado.
  - Q36: nenhuma previsão no Finance; os "CALC" são fluxos n8n (`CATALOGO:1729`).
- **Dono de indicador duvidoso**
  - Comissão: Champions apura, Finance paga (plano-D10, `CATALOGO:1628`); comissão de 4% (DD-32, 14/12/2026, `CATALOGO:2191`).
  - Folha: DP calcula; Finance recebe o total digitado ou por CSV (`CATALOGO:1801`).
- **Gaps**
  - **Todo o painel Financeiro fica sem dado real.** O financeiro que a empresa usa é o Painel da VPS (`CATALOGO:1689`); a Q6 proíbe lê-lo; a troca é a onda 4 (`CATALOGO:1707`).
  - "Dias de dinheiro empatado por pedido" (`04-financeiro.md:47`): o título não tem coluna de pedido do Champions (`CATALOGO:1702`).
  - "Despesas por centro de custo contra o orçamento" (`04-financeiro.md:56`): plano de contas e centros de custo ainda por definir (`CATALOGO:1715`); nada sobre orçado na faixa.
  - "Comissões a pagar" (`04-financeiro.md:45`): [A CONSTRUIR] (`CATALOGO:1663`).
  - "Conciliação bancária pendente" e "saldo por conta": conciliação [PARCIAL], Open Finance em sandbox (`CATALOGO:1659`).
  - "Impostos pagos / a pagar": Tributus sem teste e NF-e de entrada sem certificado (`CATALOGO:1656`, `CATALOGO:1765`).
  - "Tempo da análise de crédito": há os campos, mas nenhuma análise foi decidida (`CATALOGO:1673`).
  - "Pedidos entregues sem nota": relatório [A CONSTRUIR] (`CATALOGO:1664`).
- **Contradições**
  - Q6 ("banco antigo da VPS não é lido", 23/12/2026, mais recente) × fato do catálogo de 06/12: NF e pagamento reais estão só na VPS. Não é erro de decisão; é consequência: o painel Financeiro abre cinza até a onda 4.
  - Categorias de despesa do painel (`04-financeiro.md:55`: produto, gravação, frete, pessoal, comissão, impostos, ocupação, sistemas, financeiras, outras) × semente real do plano de contas de 2024 (Produção, Transporte, Embalagens, DP, Financeiro, Investimento, Operacional, Expediente, Marketing, Tributário, Retirada de sócio — `CATALOGO:1715`). O painel deve usar a lista fechada do Finance, não a própria.
- **Insights e melhorias**
  - **Recorte por empresa (CNPJ) falta no painel Financeiro.** O Finance é multiempresa (`CATALOGO:1727`); há 3 empresas emissoras e bancos por empresa — Sicoob, Inter e Asaas nas 3; Transfeera só na Brasil Marcas (`CATALOGO:1716`).
  - "A faturar" × "a remeter" como dois saldos (`CATALOGO:1717`).
  - Vales e empréstimos a colaboradores em aberto (212 vales, 44 empréstimos no legado, `CATALOGO:3091`; vale = 30%, RN-15, `CATALOGO:1912`): não previstos nos painéis Financeiro nem Pessoas.
  - "Retirada de sócio" é categoria real da conciliação (`CATALOGO:1715`): não prevista.
  - Assinaturas e seguros a vencer (RN-32) servem ao painel Sistemas ("gasto sem uso").
  - Pagamentos a fornecedor por exceção e trocas de chave PIX nas últimas 24 h: alerta de fraude não previsto.
  - O diretor já recebia: "Resumo Diario Executivo", "CALC - Vendas Mensais", "CALC - Ano Consolidado", "Bot Financeiro - Lia" (`CATALOGO:1729`).
- **Sobreposição**
  - Compras: módulo próprio do Finance × Supply (`CATALOGO:1661`).
  - Clientes e fornecedores: tabela própria × Singu (`CATALOGO:1695`).
  - Cobrança por WhatsApp fora do Zapp, contra a DD-42 (`CATALOGO:1657`).
  - Três códigos financeiros: Finance V2 (alvo), Painel da VPS (em uso), Finance-Hub v2.0 (parado) (`CATALOGO:2914`); e um quarto banco hibernado `financeiro_promo` (`CATALOGO:1719`).

### Tributus
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Planejamento e apuração tributária da empresa (não do pedido). Não é sistema: módulo do Finance. Dono: Financeiro / Fiscal (`CATALOGO:1745`, `CATALOGO:1759`) |
| Telas de dashboard/BI/indicadores | `/tributario/*`, ~40 telas: simulação de regime, ICMS-ST, SPED, DARF, Reforma (`CATALOGO:1662`, `CATALOGO:1756`). Cálculo duplicado navegador × servidor (`CATALOGO:1764`) |
| Tabelas, visões e eventos com indicador útil | Não encontrado na faixa |
| Painéis do Promo 360 que alimenta | **Financeiro**, família 6 (impostos pagos, apurados, calendário, interestadual) e previsão de impostos |
| Estado de construção e de uso | Simulação [PARCIAL]; apuração, SPED, NF-e recebidas e Reforma [CONSTRUÍDO, SEM TESTE]; uso NÃO VERIFICADO (`CATALOGO:1764-1768`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Dado fiscal; ainda envia dado tributário ao Bitrix24 (`CATALOGO:1773`) |
| O que teria de ser construído nele | Fonte única de cálculo; um mês de apuração exercitado de ponta a ponta; saída de "impostos apurados e vencimentos" para o painel (`CATALOGO:1785-1787`) |

- **Fórmulas**: projeção IBS/CBS e split payment 2026–2033 (`CATALOGO:1768`) — reuso para a "simulação de caixa de 2027".
- **Gaps**: calendário de vencimentos e guias (`04-financeiro.md:67`) sem exercício registrado.
- **Sobreposição**: imposto item a item no orçamento é do Gifts; se o Gifts consulta este motor: NÃO VERIFICADO (`CATALOGO:1749`).

### Painel Financeiro da VPS (ficha curta)
- **Papel:** onde NF e pagamento reais acontecem (n8n + Bling, 3 contas) (`CATALOGO:3091`).
- **Estado:** [CONSTRUÍDO], em operação com dado real; telas, regras e dono NÃO VERIFICADOS (`CATALOGO:3092`).
- **Indicador útil:** sim, todo o financeiro real — vendas, parcelas, notas, pagamentos diários, vales, empréstimos.
- **Algum painel deveria considerá-lo?** O Financeiro depende dele até a onda 4, mas a Q6 veda a leitura. O painel **Sistemas** deveria listá-lo como "em uso (legado)", com backup e segurança: o banco é o mesmo do Zapp V3 e guarda chaves PIX de fornecedores, tabela sem RLS em mai/2026 (`CATALOGO:3095`); exclusão de NF sem trilha de auditoria (`CATALOGO:3097`).
- **Regras a herdar:** aprovação de pedido pelo Financeiro, alteração de valor, liquidação e prorrogação de parcela, unificação de pedidos irmãos, NF ligada a vários pedidos (`CATALOGO:3093`). Na troca migram só os títulos em aberto (plano-D31) — inferência: o histórico financeiro não chega ao Promo 360; comparações "mesmo mês do ano anterior" (`04-financeiro.md:161`) ficam sem base.

### Departamento Pessoal V3
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Dono de colaboradores e cargos; fonte única de pessoas e de tudo o que é trabalhista (admissão, ponto, férias, folha, benefícios, SST, eSocial, desligamento). Dono: Departamento Pessoal e RH (`CATALOGO:1797`, `CATALOGO:1815`) |
| Telas de dashboard/BI/indicadores | Painel do RH, painel executivo, turnover/absenteísmo/headcount — [PARCIAL] (`CATALOGO:1820`); portal do colaborador `/portal` (`CATALOGO:1836`). Mock: 9-box de prévia (`CATALOGO:1831`); eSocial, FGTS, CNAB e PIX simulados (`CATALOGO:1830`) |
| Tabelas, visões e eventos com indicador útil | View `vw_colaboradores_completo` (`CATALOGO:1856`); `ponto_espelhos_assinados` (`CATALOGO:1886`); `controle_acesso` (`CATALOGO:1906`); eventos `colaborador.criado` (`CATALOGO:1855`), `colaborador.desligado` e ausência temporária com substituto, [A CONSTRUIR] (`CATALOGO:1864-1865`); `acesso.provisionar/alterado/revogar` (`CATALOGO:1907`) |
| Painéis do Promo 360 que alimenta | **Pessoas** (famílias 1 a 4: presença, faltas, atestados, pontualidade, quadro, custo, férias, exames, experiência, eSocial, termo de ciência); **Comunicação** (escala de trabalho para o tempo de resposta); **Financeiro** (folha); **Sistemas** (desligamentos para "contas de ex-colaboradores" e "quem deveria usar") |
| Estado de construção e de uso | Em implantação: 16 colaboradores, 1 batida, 121 registros de ponto, 4 folhas, 0 holerites; operação real não entrou (`CATALOGO:1868`). **Todos** os módulos [PARCIAL] (`CATALOGO:1820-1837`). Departamentos (11) e cargos (14) de demonstração; o alvo são 23 departamentos (`CATALOGO:1869`). `main` com 5 alertas de falha (`CATALOGO:1872`) |
| Como o painel poderia ler hoje | Nada adequado. "Não há SSO, API de leitura nem webhook com assinante" (`CATALOGO:1877`). O único consumidor (Sentinela) lê a view com a chave de administrador do DP (`CATALOGO:1856`) — modelo a não repetir |
| Dado sensível / restrição de saída | Salário, medidas disciplinares, atestado, holerite. O DP tem mascaramento e permissão "exportar" por perfil (`CATALOGO:1906`). Assinatura do espelho de ponto continua no papel, por decisão do dono (`CATALOGO:1886`) |
| O que teria de ser construído nele | (1) Porta de saída: API de leitura ou eventos com credencial só de leitura (`CATALOGO:1890`). (2) Ponto automático do Henry/AtecSoft: 61 de 120 etapas, 0 lotes recebidos (`CATALOGO:1892`). (3) Carga dos 23 departamentos, cargos e colaboradores reais (`CATALOGO:1889`). (4) Evento `colaborador.desligado` (`CATALOGO:1864`). (5) Total da folha ao Finance (`CATALOGO:1894`). (6) Indicador "termo de ciência assinado" (RN-36) |

- **Fórmulas e definições (regras herdadas do RH antigo, "confirmar com o dono", `CATALOGO:1844`)**
  - Jornada padrão 44 h (8h48 por dia, seg–sex); outras: 44 h seg–sáb, 40 h, estágio 6 h/4 h, 12x36. **Sábado é sempre hora extra.**
  - **Tolerância de 10 minutos.**
  - 18 motivos de falta da CLT.
  - Banco de horas por acordo individual, 6 meses (até 12), teto de 40 h, alerta com −8 h.
  - Venda de férias até 10 dias.
  - Turnover e absenteísmo mensais.
  - Vale = 30% (RN-15, `CATALOGO:1912`).
  - Medidas disciplinares gradativas: verbal → escrita → suspensão; motivos padrão: conversa paralela, uso indevido do computador, do celular corporativo e celular pessoal no expediente (`CATALOGO:1838`).
  - Carteira redistribuída em até 48 h no desligamento (RN-19); acessos revogados **no mesmo dia** (`CATALOGO:1864`).
  - Promoção no PCS Comercial 2026: 3 meses seguidos acima da meta do nível, cursos do PDI, avaliação positiva e tempo mínimo de casa (`CATALOGO:1896`).
- **Responde pergunta em aberto**
  - Q37–Q39 (já decididas): confirmam o DP como dono, mas o dado ainda não flui (ponto com 1 batida).
  - Seção 4 "termo de ciência": pré-condição das medidas disciplinares é o termo de ciência de monitoramento **com áudio** e o termo do celular corporativo; "validar com o jurídico antes de usar áudio" (`CATALOGO:1838`).
  - Seção 4 "motivo do atestado": o colaborador abre pedido de atestado no DP; se o DP já tem: NÃO VERIFICADO (`CATALOGO:1839`). Sobre CID: não encontrado.
- **Dono de indicador duvidoso**
  - **Ponto:** o registro legal é do AtecSoft/Henry; "o DP só lê as batidas" (`CATALOGO:1802`). O Sentinela pede decisão: "quem é dono do ponto: DP V3 ou Sentinela" (`CATALOGO:2091`). A decisão Q37–Q39 do Promo 360 (23/12) resolve: DP.
  - Feriados e horas úteis: DP como fonte única (DEC-02/RB-005), PR #1045 aberta (`CATALOGO:1913`).
- **Gaps**
  - "Conversas de retorno com o gestor" (`10-pessoas.md:49`, fonte DP): 1:1 **não existe no DP V3**; existe só no People Hub (`CATALOGO:2853`) e no Task Gifts (`CATALOGO:2142`).
  - "Tempo para preencher vaga" (`10-pessoas.md:31`): há dois recrutamentos, Match e DP (`CATALOGO:2215`).
  - "Treinamentos" (`10-pessoas.md:48`): três candidatos a dono — Multiplixe, People Hub, DP (`CATALOGO:2307`).
  - "Envios ao governo pendentes" (`10-pessoas.md:39`): eSocial simulado (`CATALOGO:1830`).
  - "Termo de ciência do monitoramento" (`10-pessoas.md:41`): nenhum campo citado no DP; a trava é [A CONSTRUIR] (`CATALOGO:2096`).
  - "Setores" do painel (9, `10-pessoas.md:209`) × 23 departamentos da taxonomia 2026 (`CATALOGO:1889`).
  - Lista diária de presença 30 minutos após o expediente (`10-pessoas.md:15`): depende do coletor do Henry, com 0 lotes recebidos.
- **Contradições**
  - Tolerância de atraso: painel usa 5 minutos (`10-pessoas.md:18`, `10-pessoas.md:159`); regra herdada do RH antigo é 10 minutos (`CATALOGO:1844`, marcada "confirmar com o dono"). Mais recente: a decisão do Promo 360 (23/12) manda seguir a regra do DP (`MELHORIAS:43`) — então o número do painel deve vir do DP, não ser fixado em 5.
  - Revogação de acesso: painel Sistemas alerta 24 horas após o desligamento (`13-sistemas.md:90`); o manual manda revogar no mesmo dia (`CATALOGO:1864`).
  - Painel "sem advertência automática" × desenho do dono em que a prova do Visão e do Sentinela anexa a advertência (`CATALOGO:1838`). Não é automática, mas liga monitoramento a punição; o painel precisa deixar claro que só mostra indício.
- **Insights e melhorias**
  - **Vendedores podem virar PJ, todos em casa** (dono, 25/10/2026; feito? NÃO VERIFICADO; `CATALOGO:1874`). Se ocorrer: ponto, hora extra, presença no posto e câmera deixam de valer para o Comercial; a comissão sai da folha e vira pagamento a PJ no Finance. Muda a "folha sobre faturamento" e a ficha do colaborador.
  - Teletrabalho sem controle de jornada (`CATALOGO:1840`): marcar "fora do posto por função".
  - Ausência com substituto (`CATALOGO:1865`): o tempo de resposta do painel Comunicação deve ir para o substituto.
  - Indicador de carreira: "meses seguidos acima da meta" (`CATALOGO:1896`).
  - MFA quase não ativado: 9 usuários rh/admin, 1 com TOTP (`CATALOGO:1873`) — dado pronto para "contas sem verificação em duas etapas".
  - Pedidos do colaborador com dono, prazo e resposta (folga, atestado, empréstimo, desligamento, `CATALOGO:1839`): indicador não previsto.
- **Sobreposição**
  - Pessoas cadastradas em paralelo: Task Gifts (`departments`), Sentinela (`employees`), Visão (`registered_persons`) (`CATALOGO:1880`); o Fator X lê um RH antigo (`CATALOGO:1881`).
  - Ponto: DP × Sentinela × Visão × Task Gifts (`CATALOGO:1990`, `CATALOGO:2083`, `CATALOGO:2143`).

### Visão V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Central de videomonitoramento com IA das sedes, com um módulo "Gestão" que mede presença, jornada e fluxo por câmera. **Não é** painel de diretoria. Dono: "(a preencher)"; na prática Segurança/Gestão, NÃO VERIFICADO (`CATALOGO:1924`, `CATALOGO:1941`) |
| Telas de dashboard/BI/indicadores | Relatórios, semanal, analytics; jornada por zona, fluxo entre zonas, produtividade, Metas & KPIs; mapa de calor; saúde da frota. Rotas não encontradas (só `/people`, `CATALOGO:1928`). **Número inventado em analytics, calor, produtividade, metas, EPI, comportamento e placas** (`CATALOGO:1952-1956`) |
| Tabelas, visões e eventos com indicador útil | `registered_persons` (`CATALOGO:1987`); evento `alert.created` por webhook com HMAC (`CATALOGO:1973`); API pública v1 de câmeras, eventos e alertas (`CATALOGO:1975`); `activity_logs` **não existe** (`CATALOGO:1998`) |
| Painéis do Promo 360 que alimenta | **Visão** (cobertura de câmeras, alertas, retenção); **Pessoas** família 6 (presença no posto, tempo fora, ausência longa); **Visão geral** (atenção) |
| Estado de construção e de uso | Maturidade 20,7% (`CATALOGO:1979`). 19 câmeras e 993 alertas depois de limpar 87.433 câmeras e ~24 mil alertas falsos (`CATALOGO:1980`). 0 mídia guardada (`CATALOGO:1981`). 1 perfil (`CATALOGO:1933`). Facial ao vivo [PARCIAL] (`CATALOGO:1951`) |
| Como o painel poderia ler hoje | Webhook `alert.created` [CONSTRUÍDO, SEM TESTE]; API pública v1 [PARCIAL], documentação aponta para host antigo, sem consumidor (`CATALOGO:1959`, `CATALOGO:1975`) |
| Dado sensível / restrição de saída | Vídeo, rosto (biometria), placa, áudio. Q18 já decide: imagem abre no Visão. Faces passam por provedor de IA externo (`CATALOGO:1991`) |
| O que teria de ser construído nele | (1) Ler colaboradores do DP no lugar de `registered_persons` (`CATALOGO:1995`). (2) Posto atribuído a cada colaborador (Q49): nada na faixa. (3) Guardar mídia (`CATALOGO:1997`). (4) Trava RN-36 (`CATALOGO:2001`). (5) Indicador "câmera gravando" e retenção. (6) Classificação de alerta falso. (7) Alertas pelo Zapp (`CATALOGO:1996`) |

- **Fórmulas e definições**: gravar 6 câmeras sem parar = ~130 GB por dia (~4 TB por mês); servidor com 52 GB livres; por quantos dias guardar: **decisão pendente** (`CATALOGO:2002`).
- **Responde pergunta em aberto**: Q27 (não há tela confiável a espelhar); seção 6 "câmeras por posto" (não encontrado; desenho pede câmera por bancada, `CATALOGO:2000`).
- **Dono de indicador duvidoso**: presença por câmera é do Visão, mas "sobrepõe o ponto do DP V3 e do Sentinela" (`CATALOGO:1990`). Produtividade por câmera: sem fonte.
- **Gaps**
  - "Retenção de vídeo disponível contra a exigida" (`MELHORIAS:189`): não há "exigida" — decisão pendente — e nenhuma gravação guardada.
  - "Presença no posto" por pessoa (`10-pessoas.md:135`): Visão não lê o DP; pessoas digitadas à mão (12).
  - "Cobertura do monitoramento" (`10-pessoas.md:140`): sem registro de câmera fora do ar na faixa além de "saúde da frota".
- **Contradições**: Q11 do Promo 360 revê a DD-08/R13; o catálogo trazia a mesma pendência por outro lado — "Decisão do dono: o Visão ganha módulo de gestão com indicadores dos sistemas, ou a pasta Gestão aponta para outro sistema" (`CATALOGO:1994`). A decisão de 23/12 (sistema separado) é a mais recente e fecha as duas.
- **Insights e melhorias**
  - **Uniforme por cor de setor** em SP (Manuseio verde 1, Expedição azul-marinho, Gravação verde 2, Triagem roxo): "a cor ajuda a ver pela câmera quem está fora do seu setor" (`CATALOGO:1961`). Inferência: mede "fora do setor" sem reconhecimento facial — caminho menos invasivo para a Q49.
  - "Atestado de trajetória" e "prova selada" (`CATALOGO:1957`): o Visão já tem cadeia de custódia; o painel só lista.
  - Desenho do dono: uma TV com as câmeras para cada coordenador, alarme ligado à sirene, foto de veículo na carga e descarga (`CATALOGO:2000`).
  - Custo de armazenamento de vídeo cresce todo mês até a decisão de retenção (`CATALOGO:2002`): entra no painel Sistemas (custo e limite).
  - O produto foi desenhado como SaaS multiempresa com planos pagos (`CATALOGO:1984`).
- **Sobreposição**: jornada por câmera × ponto do DP × ponto do Sentinela.

### Sentinela V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Monitoramento de produtividade e conduta: agente no PC captura telas, teclas, aplicativos e tempo ocioso, bloqueia USB, gera violações. Dono: "(a preencher)"; na prática Gestão/Diretoria + TI (`CATALOGO:2024`, `CATALOGO:2040`) |
| Telas de dashboard/BI/indicadores | Dashboard (**números fixos no código**, `CATALOGO:2078`); relatórios e agendados; DLP/UEBA/SIEM (telas sem dado, `CATALOGO:2050`); ranking e pontos (= 0, `CATALOGO:2052`). Rotas não encontradas |
| Tabelas, visões e eventos com indicador útil | `employees` (`CATALOGO:2082`); `colaboradores_espelho`, `empresas_espelho`, `produtos_espelho` (`CATALOGO:2062-2064`); edges `agent-collector`, `mobile-collector`, `check-geofence`, `siem-forwarder`, `send-webhook` (`CATALOGO:2060-2070`) |
| Painéis do Promo 360 que alimenta | **Sentinela** (cobertura de agentes, violações, contestação, uso do computador); **Pessoas** família 6 (tempo ativo); **Visão geral** |
| Estado de construção e de uso | Parado: última escrita de negócio em 11/08/2026; 2 usuários, 8 funcionários, 6 dispositivos, 0 regras, 15 violações; tabelas de coleta vazias (`CATALOGO:2045-2049`, `CATALOGO:2075`). Alertas exercitados até 11/08: 483 WhatsApp, 504 Slack (`CATALOGO:2066-2067`) |
| Como o painel poderia ler hoje | `send-webhook` e `siem-forwarder` [PARCIAL], 0 cadastrados (`CATALOGO:2070`); `mcp-query` (consulta SQL interna) [CONSTRUÍDO] (`CATALOGO:2065`) — inadequado para o painel |
| Dado sensível / restrição de saída | Texto digitado, prints e gravação de tela. Repositório público com segredos no histórico (`CATALOGO:2079`) — há segredo em `Sentinela_V2` (histórico git) |
| O que teria de ser construído nele | (1) Sinal de vida por agente/PC (cobertura). (2) Ligar `employees` ao DP (`CATALOGO:2090`). (3) Desativar agente no desligamento (`CATALOGO:2092`). (4) Trava RN-36 (`CATALOGO:2096`). (5) Evento de violação com desfecho (ciência, contestação aceita). (6) Tempo ativo/ocioso por pessoa em saída só-leitura. (7) Alertas pelo Zapp (`CATALOGO:2093`) |

- **Fórmulas e definições**: violação → alerta ao gestor → ciência ou contestação do colaborador (`CATALOGO:2048`); "análises" = regras e estatística, sem IA (`CATALOGO:2051`).
- **Responde pergunta em aberto**: seção 4 (captura de teclas e tela confirmada e base legal pendente, `CATALOGO:2094`, `CATALOGO:2109`); seção 6 (classificação de violação existe; "falso positivo" só pela contestação).
- **Dono de indicador duvidoso**: ponto — o Sentinela tem ponto, presença, folhas de horas, escalas e cerca geográfica (42 pontos, 30 presenças, 5 cercas, `CATALOGO:2047`), duplicando o DP.
- **Gaps**: "computadores com agente ativo, de quantos" (`MELHORIAS:179`) — sem inventário de PCs além de 6 dispositivos; "tempo ativo no computador" (`10-pessoas.md:134`) — coleta vazia.
- **Contradições**: o painel diz que o Sentinela "não registra o que foi digitado nem imagem de tela" (`10-pessoas.md:134`) e que "deve ficar em tempo ativo/parado" (`10-pessoas.md:225`); o catálogo mostra que **registra e que um fluxo lê o texto digitado** (`CATALOGO:2024`, `CATALOGO:2109`). O painel descreve um Sentinela que ainda não existe; exige mudança no Sentinela (decisão do dono + advogado).
- **Insights e melhorias**
  - O diretor já recebia: PDF diário por colaborador (V1, fev/2026) e resumo semanal no Slack (`CATALOGO:2066`, `CATALOGO:2071`); relatórios iam para Joaquim e Abner (`CATALOGO:2032`).
  - Cerca geográfica e coletor de celular (`CATALOGO:2061`): possível fonte de "em visita" para vendedor externo — inferência.
  - O espelho do Sentinela copia tabelas inteiras com chave de administrador, sem paginar (máx. 1.000 linhas) e sem agendamento (`CATALOGO:2077`): exemplo do que o Promo 360 não deve fazer.
- **Sobreposição**: funcionários (`employees` × DP); ponto (× DP); alertas por WhatsApp e Slack fora do Zapp (`CATALOGO:2084`); gamificação (× Task Gifts).

### Task Gifts V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Gamificação e engajamento (XP, moedas, loja, trilhas, metas, PDI, clima). **Não é** gerenciador de tarefas. Dono: "(a preencher)"; pelo conteúdo, Gestão/RH (`CATALOGO:2118`, `CATALOGO:2136`) |
| Telas de dashboard/BI/indicadores | Meu progresso; painel do gestor; relatórios, BI e painel executivo **com métrica fictícia** (`CATALOGO:2149`); 22 abas de admin com runbooks, orçamento de erro e postmortems (`CATALOGO:2152`) |
| Tabelas, visões e eventos com indicador útil | Eventos `task.completed`, `user.level_up` (sem gatilho, `CATALOGO:2163`); `audit_logs` (`CATALOGO:2198`); tabelas `bitrix24_*` órfãs (`CATALOGO:2159`) |
| Painéis do Promo 360 que alimenta | Nenhum previsto. Poderia: **Pessoas** (clima, eNPS, NR-1) |
| Estado de construção e de uso | ~8 perfis, 0 tarefas, 1 resgate, 5 campanhas; nenhum usuário final (`CATALOGO:2169-2170`). Continuar ou aposentar: decisão aberta (TG-01, `CATALOGO:2185`) |
| Como o painel poderia ler hoje | Nada: chaves de API sem API; webhooks sem emissor (`CATALOGO:2151`) |
| Dado sensível / restrição de saída | Clima e feedback 360 (anonimato: diagnóstico exige 5 respondentes, `CATALOGO:2148`); credencial exposta em incidente aberto (`CATALOGO:2174`) — há segredo em `Task_Gifts_V2` (`migrate-helper`) |
| O que teria de ser construído nele | Só se o dono mantiver: ler pessoas do DP; saída de clima agregada |

- **Fórmulas e definições (desenho do dono para tarefas, `CATALOGO:2153`)**
  - Faixas antes do prazo: sem prazo → este mês → em 2 semanas → próxima semana → esta semana → **prestes a vencer (2 dias antes)** → amanhã → hoje (alerta ao coordenador).
  - Depois do vencimento: risco iminente (+3 dias), +10, +15 e +30 dias, com alerta ao coordenador e à direção.
  - Etiquetas: Urgente, Alta prioridade, Atrasado, Evento.
  - Resumo por pessoa e departamento: paradas, em execução, concluídas, pendências.
  - Matriz de Eisenhower e registro do meio (telefone, e-mail, WhatsApp, pessoalmente) (`CATALOGO:2182`).
  - Premiação: tarefa atrasada perde pontos por dia; mudança de regulamento avisada com 30 dias; Champions mede, Task Gifts mostra, DP paga (DD-55, `CATALOGO:2191`).
- **Responde pergunta em aberto**: Q40/Q41 — o modelo do dono por cargo: tarefas da semana, tarefas gerais, rotina diária, virtudes/skills (`CATALOGO:2154`).
- **Dono de indicador duvidoso**: tarefas não são do Task Gifts ("só lê tarefas concluídas para dar pontos", `CATALOGO:2204`).
- **Contradições**: ranking, ligas e "guerra de departamentos" (`CATALOGO:2145`) × "sem placar" do Promo 360 (`10-pessoas.md:7`). DD-55 é de 13/12 (valores 22/12); o Promo 360 é de 23/12 e vale para o painel. As duas convivem: o painel não mostra ranking; a gamificação fica no Task Gifts.
- **Insights e melhorias**: limites de atraso de tarefa do painel (5 dias, `10-pessoas.md:178`) podem adotar as faixas do dono (+3, +10, +15, +30); o painel não tem clima nem eNPS.
- **Sobreposição**: campanhas de vendas × Champions; PDI/9-box/360/clima/ponto × DP; trilhas × Multiplixe (`CATALOGO:2178-2180`).

### Match (ATS de recrutamento)
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Recrutamento e seleção do RH, da vaga ao `contratado`. Dono: não definido; na prática RH (`CATALOGO:2213`, `CATALOGO:2225`) |
| Telas de dashboard/BI/indicadores | Kanban de 12 etapas e ranking (`CATALOGO:2231`); nenhuma tela de BI citada |
| Tabelas, visões e eventos com indicador útil | Edges `public-apply`, `hunter-sync` (`CATALOGO:2242`); estado `contratado` |
| Painéis do Promo 360 que alimenta | **Pessoas**: "tempo para preencher vaga" e vagas abertas (`10-pessoas.md:31`), hoje atribuídos ao DP |
| Estado de construção e de uso | Código de set/2026; produção e uso NÃO VERIFICADOS; chaves de envio são placeholders (`CATALOGO:2227`, `CATALOGO:2247`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Currículo e avaliações comportamentais; candidato "caçado" entra sem consentimento (`CATALOGO:2256`) — há segredo exposto citado em `Match_V2` (`migrate-helper`) |
| O que teria de ser construído nele | Decisão DD-09 primeiro (Match ou DP); depois evento "vaga aberta / proposta aceita" |

- **Dono de indicador duvidoso**: recrutamento tem dois donos (Match e `/recrutamento` do DP), em bancos diferentes (`CATALOGO:88`, `CATALOGO:2215`).
- **Gaps**: tempo de vaga sem dono único.
- **Sobreposição**: funil de 12 etapas (Match) × funil de 5 etapas do DP (`CATALOGO:1823`).

### Multiplixe V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Treinamento interno (cursos, trilhas, playbooks, onboarding, avaliações, certificados). Dono: RH / Gestão, foco em vendas (`CATALOGO:2264`, `CATALOGO:2279`) |
| Telas de dashboard/BI/indicadores | Ranking de XP de estudo, ligas (`CATALOGO:2269`, `CATALOGO:2288`); nenhuma tela de BI citada |
| Tabelas, visões e eventos com indicador útil | Eventos `curso.concluido`, `certificado.emitido`, `conquista.desbloqueada`, `ranking.semanal` por `webhook-dispatch` (`CATALOGO:2296`) |
| Painéis do Promo 360 que alimenta | **Pessoas**: treinamentos em dia × vencidos, horas de treinamento (`10-pessoas.md:48`) |
| Estado de construção e de uso | Construído, 320+ testes; alunos e cursos concluídos: não informado (`CATALOGO:2301-2302`) |
| Como o painel poderia ler hoje | Webhook `curso.concluido` [CONSTRUÍDO, SEM TESTE], destinos NÃO VERIFICADOS |
| Dado sensível / restrição de saída | Notas de avaliação; chave `service_role` a conferir (`CATALOGO:2315`) |
| O que teria de ser construído nele | Receber usuários do DP (`CATALOGO:2313`); marcar treinamento "obrigatório" e vencimento; registro assinado (AU-11) |

- **Fórmulas**: certificado com nota ≥ 90% (`CATALOGO:2287`).
- **Dono de indicador duvidoso**: treinamento — Multiplixe, People Hub ou DP; o plano diz "DP V3 cobre" (`CATALOGO:2307`).
- **Gaps**: o painel atribui treinamento ao DP; o sistema que tem cursos é o Multiplixe.
- **Insights**: onboarding do vendedor novo (`CATALOGO:2291`) — indicador "vendedor novo com integração concluída" não previsto.

### Promo Brindes V1
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Site público: vitrine sem preço e porta de entrada dos pedidos de orçamento. Dono: Comercial / Marketing; servidor diz "a preencher" (`CATALOGO:2325`, `CATALOGO:2341`) |
| Telas de dashboard/BI/indicadores | `/admin/orcamentos` (fila por estágio), `/admin/contatos`, `/minha-conta` (`CATALOGO:2351-2352`) |
| Tabelas, visões e eventos com indicador útil | `commercial_operators` (`CATALOGO:2333`); protocolo do pedido; webhook comercial previsto e não configurado (`CATALOGO:2361`); `lead.criado` ao Singu [A CONSTRUIR] (`CATALOGO:2398`) |
| Painéis do Promo 360 que alimenta | **Comercial** (pedidos de orçamento do site, tempo até a proposta) — não previsto hoje |
| Estado de construção e de uso | Construído; em produção com e-mail; quantidade de orçamentos não informada (`CATALOGO:2367-2370`) |
| Como o painel poderia ler hoje | Nada; alerta só por e-mail para uma caixa única |
| Dado sensível / restrição de saída | Dados de contato do comprador; apaga dados após 24 meses (`CATALOGO:2354`) |
| O que teria de ser construído nele | Ponte lead → Singu e → Champions; ganho ou perdido com motivo (`CATALOGO:2380`, `CATALOGO:2385`) |

- **Responde pergunta em aberto**: seção 6 — motivo de perda não existe aqui (`CATALOGO:2376`).
- **Gaps**: o lead do site não vira lead no Singu nem no Champions (`CATALOGO:60`): fica fora do funil do painel Comercial.
- **Sobreposição**: fila, estágio e proposta próprios × Champions e Gifts (`CATALOGO:2374`).

### Brindes Sicoob V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Portal das cooperativas Sicoob; no código, sistema comercial completo com pedido próprio. Dono: NÃO VERIFICADO; pelo desenho, Comercial (carteira Sicoob) (`CATALOGO:2407`, `CATALOGO:2423`) |
| Telas de dashboard/BI/indicadores | Verba do PA (planejado, reservado, comprometido, consumido); consolidação; telemetria admin (`CATALOGO:2434-2441`); `/pedidos` legado |
| Tabelas, visões e eventos com indicador útil | `sicoob_orders`, `orders`, `quotes`, `profiles` (`CATALOGO:2458`, `CATALOGO:2465`); edge `quote-approval` com trilha de evidência (`CATALOGO:2432`) |
| Painéis do Promo 360 que alimenta | **Comercial**, **Rentabilidade**, **Financeiro** — só depois da ponte com o Champions |
| Estado de construção e de uso | Em implantação; 14 pedidos de teste; 0 orçamentos (`CATALOGO:2458`). Vercel publica sem esperar o CI; Sentry desligado (`CATALOGO:2460`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Grava direto no banco do Singu para papéis admin/dev — [DEFEITO] (`CATALOGO:2447`) |
| O que teria de ser construído nele | Ponte pedido Sicoob → Champions, com status de volta (`CATALOGO:2475`) |

- **Fórmulas**: SLA de aprovação de 48 h (sem feriados — defeito); alçada de desconto desligada para 100% dos vendedores; desconto em R$ fura a alçada (`CATALOGO:2431`, `CATALOGO:2462`).
- **Gaps**: venda Sicoob invisível ao painel enquanto não passar pelo Champions.
- **Insights**: aprovação do cliente por link com assinatura e trilha (`CATALOGO:2432`) é o ponto de partida do "pedido formalizado" — data confiável para o relógio "aprovação → formalização" (`MELHORIAS:103`).
- **Sobreposição**: orçamento com motor copiado do Gifts, sem sincronia; arte, parcelas, NF e envio duplicados (`CATALOGO:2466-2467`).

### Promo Brindes Premium V1 (ficha curta)
- **Papel:** vitrine premium, 8 produtos; dono previsto "Coordenação Comercial Premium" (`CATALOGO:2504`, `CATALOGO:2518`).
- **Estado:** prévia técnica privada; lançamento adiado em 23/09/2026 (`CATALOGO:2534`).
- **Indicador útil:** nenhum (não coleta lead).
- **Algum painel deveria considerá-lo?** Só o Sistemas, como "em construção". Decisão pendente: fundir com o V1, encerrar ou manter (`CATALOGO:2539`).

### Fator X V2
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Fábrica dos agentes de IA; dono de agentes, prompts, memória e **custos de IA**. Dono: "a preencher"; na prática TI/Diretoria (`CATALOGO:2551`, `CATALOGO:2569`) |
| Telas de dashboard/BI/indicadores | `/billing`, `/budgets`, `/llm-cost-by-caller` [CONSTRUÍDO]; `/agent-evals`; observabilidade; `/datahub`. Inventado: `/prompts/experiments` grava dado inventado (`CATALOGO:2579-2581`) |
| Tabelas, visões e eventos com indicador útil | `crm_companies`, `crm_contacts`, `crm_deals`, `crm_cadences` (cópia do Bitrix, a apagar, `CATALOGO:2619`); edges `datahub-query`, `datahub-mcp-server` |
| Painéis do Promo 360 que alimenta | **Sistemas** (custo de IA); **todos** os que têm resumo por IA (Q35) e previsão (Q36): Financeiro, Comercial, Comunicação, Pessoas |
| Estado de construção e de uso | Nenhuma função de negócio com execução registrada; 0 de 32 agentes publicados; 2 usuários; só o Sales Machine o chama (`CATALOGO:2609-2613`) |
| Como o painel poderia ler hoje | Nada. As saídas para outros sistemas são [A CONSTRUIR] (`CATALOGO:2606`) |
| Dado sensível / restrição de saída | Repositório público; histórico já teve chave de serviço (`CATALOGO:2614`) — há segredo em `Fator_X_V2` (histórico git). DataHub edita bancos de outros donos (`CATALOGO:2601`) |
| O que teria de ser construído nele | (1) Agente de resumo diário por colaborador e por cliente (Q35). (2) Agentes de previsão de vendas, impostos e contas a pagar (Q36). (3) Ler DP e Zapp — hoje lê RH antigo e WhatsApp antigo (`CATALOGO:2596-2598`). (4) Medição de custo por sistema para IA chamada fora dele |

- **Fórmulas e definições**: orçamento de IA estourado — prioridade 1º atendimento transacional, 2º classificação operacional, 3º cadência e marketing, **4º relatórios**; alerta à TI com 80% do orçamento do sistema; usuário avisado com 80% e cortado em 100% (`CATALOGO:2589`).
- **Responde pergunta em aberto**: Q36 (nada construído); seção 6 "custo de IA" (regra existe, valor não).
- **Dono de indicador duvidoso**: **custo de IA por sistema** — o Fator X é o dono declarado, mas 126 funções (216 com módulos comuns) chamam IA direto: Champions 47, Singu 33, Hello 22, Finance 18, Gifts 17, Sicoob 17 (`CATALOGO:2622`). O custo real por sistema está nas faturas dos provedores, não no Fator X.
- **Gaps**
  - Q35 e as previsões dependem de um sistema que nunca executou função de negócio.
  - Resumos por colaborador leriam o RH antigo e o WhatsApp antigo — bancos errados, [DEFEITO] (`CATALOGO:2596-2598`).
  - Os resumos do painel ficam na **última** prioridade (relatórios) quando o orçamento de IA estoura.
- **Insights e melhorias**
  - Atalho: em 7 sistemas a IA passa por um módulo único; trocar o módulo leva 105 funções ao Fator X de uma vez (`CATALOGO:2622`) — destrava custo de IA por sistema.
  - Agentes fora do Fator X: OpenClaw com 6 agentes por departamento na VPS, Hermes, Typebot parado (`CATALOGO:2623`) — custo de IA que o painel não veria.
  - Agente do centro de custos [A CONSTRUIR]: classifica extratos, aponta pagamento em duplicidade, relatórios por conta, CNPJ, fornecedor, cliente e pedido (`CATALOGO:2635`) — indicador "pagamento em duplicidade" não previsto no painel Financeiro.
  - A Lia só responde a papel Financeiro ou Diretoria, com código no e-mail na 1ª conversa do mês e registro de toda resposta (`CATALOGO:2559`) — modelo de controle de acesso para os avisos do Promo 360.
- **Sobreposição**: CRM próprio × Singu/Champions; cadência × Sales Machine/Champions/Lux; WhatsApp próprio × Zapp (`CATALOGO:2619-2620`).

### promo-tarefas
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Fonte única de tarefas, kanban, calendário e robôs por etapa (DD-88, DEC-01). Componente, sem departamento dono (`CATALOGO:2657`) |
| Telas de dashboard/BI/indicadores | Nenhuma própria; cada sistema mostra os seus quadros e o Zapp mostra "Minhas tarefas" (`CATALOGO:2657`) |
| Tabelas, visões e eventos com indicador útil | `tarefas`, quadros, colunas, checklist, comentários, anexos, eventos, regras, inbox, `acesso_usuario`; função `tarefas_meu_colaborador_id()`; edges `tarefas-inbox`, `tarefas-api`; kit de eventos: outbox, entregas, `evento_inbox`, `eventos-despachante`, `eventos-inbox` (`CATALOGO:2663-2664`) |
| Painéis do Promo 360 que alimenta | **Pessoas** família 5 (tarefas concluídas, no prazo, atrasadas, retrabalho, quem delega) e linha do dia; **Sistemas** (chamados, "a confirmar"); **Visão geral** |
| Estado de construção e de uso | v0.3.1; módulo extraído [CONSTRUÍDO]; migration-modelo e kit de eventos [CONSTRUÍDO, SEM TESTE]; **adoção em cada sistema [A CONSTRUIR]** (`CATALOGO:2662-2666`) |
| Como o painel poderia ler hoje | Nada: não há banco central. É cópia versionada dentro de cada sistema (`CATALOGO:2659`) |
| Dado sensível / restrição de saída | Não informado |
| O que teria de ser construído nele | (1) Adoção nos sistemas. (2) Motor de robôs (RB-218/RB-222). (3) Calendário com feriados do DP (RB-005). (4) Saída de indicadores de tarefa por pessoa |

- **Dono de indicador duvidoso**: **chamados de TI** — o painel Sistemas aponta o promo-tarefas "a confirmar" (`13-sistemas.md:17`). O catálogo diz: Tecnologia/Processos do Bitrix (acessos, auditoria, backup, compras de TI) está "sem sistema" (`CATALOGO:2978`); "chamados" existiam só no My Place e não existem no DP V3 (`CATALOGO:2856`). **Sem dono.**
- **Gaps**
  - Toda a "base comum" de produtividade do painel Pessoas depende de adoção que não começou.
  - **Não há um lugar único para ler tarefas**: cada sistema guarda as suas. O painel teria de receber de 8 sistemas (Finance, Supply, Design, Fast, Estoki, Loggi, Champions, DP) mais o Zapp.
  - "Retrabalho" (tarefa reaberta ou devolvida, `10-pessoas.md:61`): campo não citado na migration-modelo.
- **Insights e melhorias**
  - **O kit de eventos (outbox + despachante assinado com retentativa + recebedor que não duplica) é o transporte pronto para os sistemas entregarem indicadores ao Promo 360** (inferência; `CATALOGO:2664`). Evita o painel ler banco alheio.
  - "Idade do dado mais antigo não entregue" (`13-sistemas.md:23`) sai da tabela de outbox/entregas desse kit.
  - Conta inativa ou vencida perde acesso (`CATALOGO:2663`).

### promo-acessos (ficha curta)
- **Papel:** matriz de acessos editada no DP V3 ("Central de Acessos"), aplicada em cada sistema por eventos `acesso.provisionar`, `acesso.alterado`, `acesso.revogar`, `acesso.matriz.publicada` (`CATALOGO:2674`).
- **Estado:** [A CONSTRUIR], sem repositório; proposta aguardando 5 decisões do dono (`CATALOGO:2674`, `CATALOGO:2678`).
- **Indicador útil:** sim, para o painel Sistemas — "só 3 de 14 sistemas conferem no banco se a pessoa está ativa" (`CATALOGO:2678`); alimentaria "contas de ex-colaboradores ativas", "acessos de administrador" e "usuários que deveriam usar".
- **Algum painel deveria considerá-lo?** Sistemas (segurança) e a própria área de administração do Promo 360 (Q50).
- **Contradição:** proposta do manual = uma matriz só, no DP; decisão do Promo 360 (Q8, Q14, Q29/Q30, 23/12, mais recente) = usuários e permissões na administração do painel. Compatíveis se o Promo 360 **receber** `acesso.revogar` do DP — senão um desligado continua com acesso ao painel do diretor.
- **Dados prontos de risco:** `has_any_role` do Finance não confere se a pessoa está ativa, ~307 usos (`CATALOGO:1734`); no Fator X todo cadastro vira admin do próprio workspace (`CATALOGO:2642`); Task Gifts aceita auto-cadastro aberto (`CATALOGO:2177`).

### Cérebro (ficha curta)
- **Papel:** memória de conhecimento das IAs do dono; não é sistema de negócio (`CATALOGO:2684`).
- **Estado:** ativo até 26/09/2026; continuidade a decidir (`CATALOGO:2702`, `CATALOGO:2704`).
- **Indicador útil:** nenhum. **Painel:** nenhum.

### Sales Machine V1
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Motor de prospecção ativa com IA; como app, em fim de vida (motor vai para o Champions, plano-D21). Dono: Comercial (SDR) (`CATALOGO:2714`, `CATALOGO:2729`) |
| Telas de dashboard/BI/indicadores | Entregabilidade, orçamento e custo por canal; fila de aprovações; alertas operacionais (`CATALOGO:2735-2742`). Rastreio "forjável" |
| Tabelas, visões e eventos com indicador útil | Webhooks `lux`, `singu`, `singu-bounce`, `fatorx`, `fuxico`; cron `tick-cadence` (`CATALOGO:2748-2752`) |
| Painéis do Promo 360 que alimenta | Nenhum previsto. Poderia: **Comercial** (prospecção: contatados, respostas, leads quentes) |
| Estado de construção e de uso | Código sem teste de ponta a ponta; 61 de 478 testes falhando; uso NÃO VERIFICADO; crons chamam URL de preview do Lovable (`CATALOGO:2726`, `CATALOGO:2756-2758`) |
| Como o painel poderia ler hoje | Nada |
| Dado sensível / restrição de saída | Consentimento LGPD e opt-out (`CATALOGO:2739`) |
| O que teria de ser construído nele | Nada no app; o indicador de prospecção deve nascer no Champions depois do porte |

- **Gaps**: "nenhum código grava o estado 'respondeu' nem faz handoff ao Champions" (`CATALOGO:2759`) — prospecção sem medida de resultado.
- **Insights**: painel Comercial não tem família de prospecção ativa; os números existirão no Champions (`/sdr`, `CATALOGO:3038`).
- **Sobreposição**: quatro motores de cadência — Sales Machine, Champions, Fator X, Lux (`CATALOGO:2763-2764`).

### Brindes Web V1 (ficha curta)
- **Papel:** marketplace de empresas de brindes de terceiros; negócio à parte (`CATALOGO:2778`).
- **Estado:** em implantação; 12 produtos pendentes; não consta da arquitetura aprovada (`CATALOGO:2815`, `CATALOGO:2819`).
- **Indicador útil:** nenhum para a Promo hoje. **Painel:** só Sistemas (segurança) — há segredo exposto em arquivo versionado de `Brindes_Web_V1` (`CATALOGO:2817`).

### People Hub V2 e My Place V2 (ficha curta)
- **Papel:** RH estratégico e autoatendimento do colaborador, "absorvidos" pelo DP V3 no papel (`CATALOGO:2833`).
- **Estado:** apps no ar, nenhum código portado; desligar só com 100% de paridade (RN-31) (`CATALOGO:2867`, `CATALOGO:2880`).
- **Indicador útil:** sim — 1:1, sucessão, carreira, banco de talentos (People Hub); **chamados**, patrimônio, reserva de salas, banco de ideias (My Place). São 12 itens que o DP não tem (`CATALOGO:2877`).
- **Algum painel deveria considerá-lo?** Pessoas (conversas com o gestor) e Sistemas (chamados) dependem de funções que só existem aqui. O People Hub tinha API pública de leitura de colaboradores, vagas e departamentos com token (`CATALOGO:2854`) — modelo para a porta de saída do DP.
- **Risco:** chave de serviço do My Place vazou em 24/11, rotação não confirmada (`CATALOGO:2870`); sem backup local dos dois bancos (`CATALOGO:2868`).

### Promo Hub (ficha curta)
- **Papel:** nenhum. (A) monorepo abandonado; (B) protótipo "Central de Operações 360°" com dados aleatórios (`CATALOGO:2888-2890`).
- **Estado:** descontinuado.
- **Indicador útil:** nenhum. **Painel:** nenhum.
- **Aviso:** o nome "360°" e o kanban do pedido por sistema já existiram como protótipo com número aleatório. O catálogo manda levar a "torre de controle" para dentro do Champions (`CATALOGO:2920`). A "Jornada do pedido" da Visão geral (`MELHORIAS:100`) deve ler do Champions, não recriar o acompanhamento. O protótipo omitia Design/O.S. e logística de entrada e triagem (`CATALOGO:2916`).

### Bitrix24 (a aposentar)
| Campo | Conteúdo |
|---|---|
| Papel e departamento dono | Nenhum no fluxo futuro; modo "arquivo só-leitura" (`CATALOGO:2928-2929`) |
| Telas de dashboard/BI/indicadores | Não descritas na faixa |
| Tabelas, visões e eventos com indicador útil | 124 SPAs, 452 funis (211 nunca configurados), 170 BizProc (`CATALOGO:2955-2956`) |
| Painéis do Promo 360 que alimenta | Nenhum (Q6). Guarda os **leads vivos** |
| Estado de construção e de uso | Cartões de processo eram teste; dado real = cadastro (51.916 empresas, 7.868 contatos, 591 fornecedores) e leads (~17 por dia útil; 19.102 em "Não designado") (`CATALOGO:2961-2963`) |
| Como o painel poderia ler hoje | Não deve |
| Dado sensível / restrição de saída | Cadastro de clientes |
| O que teria de ser construído nele | Nada: nenhum defeito é consertado; cada um vira requisito do herdeiro (`CATALOGO:2989`) |

- **Responde pergunta em aberto**: seção 6 — "motivo de perda do orçamento", "régua de cobrança", "formalização do pedido com o cliente" e "parcelamento na análise de crédito" **nunca existiram** e precisam ser construídos (`CATALOGO:2983-2984`).
- **Dono de indicador duvidoso**: mapa de herdeiros (`CATALOGO:2935-2948`) — motivo de perda segue o Orçamento → Gifts; "Produtividade" → DP V3; Tecnologia/Processos → nenhum.
- **Gaps**: **leads** — enquanto a telefonia e o e-mail criarem leads no Bitrix, o painel Comercial não vê a entrada do funil. Assinatura eletrônica e listas com aprovação (despesas, viagem): sem destino (`CATALOGO:2979`).
- **Insights**: "leads sem dono" (19.102) é indicador que o painel Comercial não prevê. O Bitrix chama o n8n 139 vezes, 17 no endereço de teste (`CATALOGO:2989`) — ligações quebradas reais que o painel Sistemas não enxergaria. 12 sistemas ainda têm ligação com o Bitrix (`CATALOGO:2969`).

### Ideias de Novos Sistemas · hermes-promo · Ferramentas antigas (fichas curtas)
- **Ideias de Novos Sistemas:** planilha com 2 ferramentas de TI (Graphify em uso; OmniRoute descartado). Sem indicador. Nenhum painel (`CATALOGO:2995`, `CATALOGO:3004-3005`).
- **hermes-promo:** bot no Slack que opera a infraestrutura (Portainer, Supabase, GitHub, Cloudflare). Ordem do dono: não trabalhar nele. Poderia servir ao painel Sistemas, mas fica fora (`CATALOGO:3015`, `CATALOGO:3029`).
- **Google Workspace:** login único de todos os apps [CONSTRUÍDO] (plano-D36); Vault de 5 anos, se ligado: NÃO VERIFICADO (`CATALOGO:3037`). Serve ao login do Promo 360 e ao indicador "contas sem verificação em duas etapas".
- **Heranças:** Mailtrack → Fuxico; Asana e listas em Excel → Task Gifts; planilhas de vendas, boletos, vales e fretes → Champions, Finance, DP, Loggi (`CATALOGO:3038`).

### Sem ficha completa (seção 9)
| Sistema | Papel | Estado | Indicador útil? | Painel que deveria considerá-lo | Evidência |
|---|---|---|---|---|---|
| Singu V1 | Versão antiga do Singu | Código completo; se algo roda: NÃO VERIFICADO; arquivar | Não | Sistemas ("gasto sem uso", se ainda no ar) | `CATALOGO:3046-3048` |
| promo-site-porto | NÃO VERIFICADO (WordPress) | Pastas vazias, sem git | Não | Nenhum | `CATALOGO:3053-3054` |
| Zapp Web V3 | Linha paralela do Zapp na VPS | No ar; aposentar (22/12/2026); sem data de corte | Sim: atendimento real até ago/2026 | Sistemas (estágio "a aposentar", com data de corte como item "aguardando sua aprovação"); Comunicação não deve lê-lo | `CATALOGO:3060-3063` |
| Evolution API Stack | Servidor de WhatsApp (`wpp2`) | Em operação; ordem do dono: não trabalhar no repositório | Sim: fila, vigias, backup, painéis de monitoramento | Sistemas (disponibilidade do WhatsApp) | `CATALOGO:3068-3070` |
| Painéis de Compras e Cotações da VPS | Compras, gravação externa e frete reais | Em uso; sem backup externo | Sim: 777 aguardando compra, entrega parada, risco de atraso | Compras e Logística (vedado pela Q6); Sistemas (backup) | `CATALOGO:3076-3078` |
| Apps Script "CRM Vendas" | Terceiro sistema de orçamento e pedido | Em uso | Sim: aprovação do Financeiro, margem 2× | Comercial e Rentabilidade (regra, não dado) | `CATALOGO:3084-3086` |
| Painel Financeiro da VPS | NF e pagamento reais | Em uso | Sim | Financeiro (vedado pela Q6); Sistemas | `CATALOGO:3091-3097` |

- **Fórmulas dos painéis da VPS a reusar** (`CATALOGO:3076`): "risco de atraso" **2 dias antes** — igual ao limite inicial do Promo 360 (`MELHORIAS:41`); "entrega parada"; pagamento de gravação externa limitado a teto aprovado pelo Financeiro; rateio do frete; cotação ligada a vários pedidos com saldo por item.
- **Regras do Apps Script** (`CATALOGO:3084`): margem abaixo de 2× o custo gera aviso; exige CNPJ e Cidade/UF; "fornecedor escrito pelo vendedor é sugestão, o comprador troca" — afeta "diferença entre preço cotado e preço pago" do painel Pessoas/Compras (`10-pessoas.md:93`).

---

## F. Achados transversais

### Gaps
1. **O painel Financeiro não tem fonte real até a onda 4** (`CATALOGO:1689`, `CATALOGO:1707`; `MELHORIAS:22`).
2. **Resumos e previsões por IA (Q35, Q36) dependem do Fator X, que nunca rodou função de negócio** (`CATALOGO:2610`, `CATALOGO:2613`).
3. **Tarefas não têm leitura central**; adoção do promo-tarefas não começou (`CATALOGO:2659`, `CATALOGO:2666`).
4. **Chamados de TI sem dono** (`CATALOGO:2856`, `CATALOGO:2978`).
5. **Custo de IA por sistema**: a maior parte da IA roda fora do Fator X (`CATALOGO:2622`).
6. **DP sem porta de saída** e com dado de demonstração (`CATALOGO:1869`, `CATALOGO:1877`).
7. **Ponto**: coletor do relógio com 0 lotes recebidos (`CATALOGO:1892`).
8. **Venda Sicoob e lead do site fora do Champions** (`CATALOGO:2454`, `CATALOGO:2364`).
9. **Registro de ocorrências do ecossistema**: não encontrado.
10. **Frete interno (Q46)**: nenhum sistema da faixa registra saída do veículo próprio.

### Contradições (com a data mais recente)
| Tema | Promo 360 (23/12/2026) | Catálogo | Mais recente |
|---|---|---|---|
| Sentinela não registra digitação nem tela | `10-pessoas.md:134` | Registra, e um fluxo ativo lê o texto digitado (`CATALOGO:2024`, `CATALOGO:2109`) | Promo 360 é intenção; o código (06/12) é o fato |
| Tolerância de atraso | 5 minutos (`10-pessoas.md:18`) | 10 minutos, herdada, a confirmar (`CATALOGO:1844`) | Promo 360, que manda seguir o DP (`MELHORIAS:43`) |
| Revogar acesso de desligado | 24 horas (`13-sistemas.md:90`) | No mesmo dia (`CATALOGO:1864`) | Promo 360; o manual é mais rígido |
| Usuários e permissões | Administração do painel (`MELHORIAS:41`) | Matriz única no DP (proposta, `CATALOGO:2674`) | Promo 360 |
| Comparação entre pessoas | Sem placar (`10-pessoas.md:7`) | Ranking e ligas no Task Gifts (DD-55, 13/12; `CATALOGO:2145`, `CATALOGO:2191`) | Promo 360, só para o painel |
| Categorias de despesa | Lista do painel (`04-financeiro.md:55`) | Lista fechada do Finance, ainda por definir (`CATALOGO:1715`) | — (o painel deve seguir o Finance) |
| Fonte de treinamento, vagas e 1:1 | DP (`10-pessoas.md:31`, `:48`, `:49`) | Multiplixe, Match e People Hub (`CATALOGO:2215`, `CATALOGO:2307`, `CATALOGO:2853`) | Decisões DD-09 e de treinamento pendentes |

### Regra que o painel precisa obedecer ao avisar
- **Todo WhatsApp passa pelo Zapp** (plano-D22, plano-D27, `CATALOGO:2623`); "no desenho-alvo, só o Zapp fala" com o servidor de WhatsApp (`CATALOGO:3070`). O padrão já decidido é "o Finance gera e o Zapp entrega" (DD-42, `CATALOGO:1630`). Logo os alertas do Promo 360 por WhatsApp (Q9, Q15) devem ser pedidos ao Zapp, não enviados direto. DP, Visão, Sentinela e Finance fazem errado hoje (`CATALOGO:1882`, `CATALOGO:1989`, `CATALOGO:2084`, `CATALOGO:1699`).
- **Só espelha, não edita; credencial só de leitura** (`CATALOGO:2558`, `CATALOGO:1890`). Contraexemplos: Sentinela e DataHub.
- **Conferir qual banco respondeu**: há 7 bancos antigos ainda citados por conectores (`CATALOGO:30`).
- **Onde roda:** tela na Vercel, banco Supabase próprio por sistema, mudança só por PR (`CATALOGO:29`) — a Q17 do Promo 360 segue o padrão.

### Insights para o painel Sistemas (dados já levantados no catálogo)
- **Credenciais expostas conhecidas**, sem valores: há segredo em `Sentinela_V2` (histórico), `Fator_X_V2` (histórico), `Estoki_V2` (SEC-01), `My_Place_V2` (chave vazada em 24/11), `Brindes_Web_V1` (arquivo versionado), `Task_Gifts_V2` e `Match_V2` (`migrate-helper`) (`CATALOGO:108-110`, `CATALOGO:2079`, `CATALOGO:2174`, `CATALOGO:2247`, `CATALOGO:2614`, `CATALOGO:2817`, `CATALOGO:2870`). O indicador "credenciais expostas sem trocar" já nasce com 7 itens.
- **Verificações automáticas quebradas**: DP com `main` vermelha (5 alertas) e publicação vermelha (`CATALOGO:1871-1872`); Sicoob publica sem esperar o CI e sem Sentry (`CATALOGO:2460`); Sales Machine sem CI, 61 testes falhando (`CATALOGO:2758`); Visão com 397 migrations no repositório × 3 no banco (`CATALOGO:1983`).
- **Backup**: Painéis de Compras/Cotações sem backup externo (`CATALOGO:3077`); People Hub e My Place sem backup local (`CATALOGO:2868`).
- **Rotinas agendadas por sistema**: Finance 43 (`CATALOGO:1691`), Task Gifts 35 (`CATALOGO:2172`), Fator X 26 (`CATALOGO:2609`), Sentinela 6 (`CATALOGO:2076`).
- **Sistemas no ar sem dono nem uso** (candidatos a "desligar, juntar ou retomar"): People Hub, My Place, Singu V1, Promo Hub, Premium, Task Gifts.
- **Legado em uso é onde a operação roda** (n8n, Evolution, Painéis da VPS, Apps Script, Bitrix): o painel Sistemas, como escrito, só olha os sistemas novos. Uma queda do n8n ou da `wpp2` para a empresa e não apareceria.

---

## Lido (deste bloco)

| Arquivo | Faixa | Linhas | Como |
|---|---|---|---|
| `_tmp/claude/promo360-D/INSTRUCOES-LEITOR.md` | inteiro | 53 | inteiro |
| `_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | inteiro | 46 | inteiro |
| `_docs/Promo_360/MELHORIAS-E-DECISOES.md` | inteiro | 249 | inteiro |
| `_docs/Promo_360/paineis/04-financeiro.md` | inteiro | 225 | inteiro |
| `_docs/Promo_360/paineis/10-pessoas.md` | inteiro | 317 | inteiro |
| `_docs/Promo_360/paineis/13-sistemas.md` | inteiro | 200 | inteiro |
| `Promo_Ecossistema/ECOSSISTEMA/capitulos/A-CATALOGO-DE-SISTEMAS.md` | 1–127 | 127 | inteiro |
| idem | 1622–3100 | 1.479 | inteiro, em 7 blocos |

Total: 7 arquivos, 2.696 linhas.

**Não lido, e por quê:**
- `A-CATALOGO-DE-SISTEMAS.md` linhas 128–1621 (Comercial, Comunicação, Operação do Pedido): fora da faixa desta tarefa. Por isso Q23, Q24, Q25, frete e gravação não foram respondidos aqui.
- Dossiês `sistemas/*.md`: cobertos por outro leitor. As citações "dossiê §N" do catálogo não foram conferidas na origem.
- Anexos citados (`FALHAS-E-LACUNAS`, `GESTAO-DE-ACESSOS`, `TAREFAS-KANBAN-CALENDARIO`, `PLANO-REPLICACAO-BITRIX`, Parte 10.2): não lidos; as decisões pendentes "ver Parte 10.2" não foram verificadas.
- Painéis `01`, `02`, `03`, `05` a `09`, `11`, `12`: não lidos (a tarefa pedia só se precisasse conferir um indicador). As referências a Comercial, Compras, Logística, Sentinela e Visão vêm do resumo em `MELHORIAS-E-DECISOES.md`.
- Nenhum banco, repositório de código, MCP ou internet foi consultado.
