# Frente E — O que o legado e as fontes ensinam ao Promo 360

> Análise somente de leitura, feita em 23/12/2026. Nenhum banco, serviço ou internet foi consultado. Nenhum arquivo foi alterado além deste.
> "O material diz" = está escrito na fonte citada. "INFERÊNCIA" = conclusão minha. "Não encontrado" = procurei e não achei.
> Nenhum segredo foi copiado. Onde há segredo, está só o aviso "há segredo em <arquivo>".

## Como ler as evidências

Base dos caminhos: `/home/joaquim_ataides/projetos/Promo_Ecossistema/ECOSSISTEMA/`.

| Sigla | Arquivo |
|---|---|
| `cap08` | `capitulos/08-BITRIX24-DE-PARA.md` |
| `08b` | `capitulos/08b-N8N-AUTOMACOES.md` |
| `COBF` | `anexos/COBERTURA-DAS-FONTES.md` |
| `TEL` | `anexos/PLANO-TELEFONE-HELLO-WHATSAPP-ZAPP.md` |
| `CORR` | `anexos/PLANO-CORRENTE-COMPRA-TRIAGEM.md` |
| `PCS` | `anexos/PLANO-COMPRAS-E-ORCAMENTOS-NO-SINGU.md` |
| `FTD` | `anexos/FICHA-TECNICA-DESIGN-FAST.md` |
| `FPT` | `anexos/FICHAS-POR-TECNICA.md` |
| `AUF` / `AUL` / `AUC` | `anexos/AUDITORIA-N8N-FINANCEIRO-21-FLUXOS.md` / `-LOGISTICA-30-FLUXOS.md` / `-CRM-BITRIX-24-FLUXOS.md` |
| `C1` … `C6` | `fontes/COB-C1.md` … `fontes/COB-C6.md` |
| `LT` | `anexos/BITRIX24-LINHA-DO-TEMPO.md` |
| `AT` / `PRB` / `FA` | `fontes/e13/automacao-tarefas.md` / `fontes/e13/plano-rb.md` / `fontes/e13/falhas-fa.md` |
| `LEDGER` | `anexos/LEDGER-ANTIPERDA-PRS.md` |
| `D/…` | `fontes/canal-claude/2026-12-21/documentos/…` |
| `MD` | `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` |

Formato: `sigla:linha`. Marcas de estado: **[CONSTRUÍDO]**, **[PARCIAL]**, **[A CONSTRUIR]** — sempre o estado do dado no sistema herdeiro, como o material o descreve.

Dois tipos de evidência neste arquivo:
- **Leitura direta minha**: `cap08`, `08b` (linhas 1–152, 542–820, 1221–1407), `COBF`, `TEL`, `CORR`, `PCS`, `FTD`, `AUF`, `AUL`, `AUC`.
- **Leitura por leitor auxiliar** (cada um leu sua fatia inteira e gravou notas com linha): todo o resto. As notas estão em `/home/joaquim_ataides/projetos/_tmp/claude/promo360-E/`. Não reconferi cada linha citada por eles.

---

## 0. Resumo em uma tela

1. **O resumo das 8h já existia.** O fluxo "Resumo Diario Executivo" mandava 7 números por WhatsApp todo dia às 8h. Está ativo e quebrado desde, no mínimo, 05/12, e ninguém foi avisado (`08b:145`, `08b:804`, `08b:1248`).
2. **A gestão recebia cerca de 20 avisos do legado.** Quase todos estão desligados, quebrados ou falham em silêncio. O herdeiro de quase todos está [A CONSTRUIR].
3. **Ranking de vendas contra a meta era o hábito do Comercial.** Cerca de 30 fluxos, todos desligados. O Promo 360 não tem esse bloco (`08b:159-195`).
4. **Quatro perguntas de frete e margem (Q45–Q48) não têm resposta pronta no material.** Há só insumos: comissão "sobre a venda sem frete", peso cubado, números de markup em conflito.
5. **Tempo padrão, capacidade e causa do erro da gravação não existem em sistema nenhum.** O painel Gravação nasce sem esses três dados (`FTD:153-154`).
6. **A maior lição do legado é a falha em silêncio.** O WhatsApp ficou um mês caído "sem ninguém notar"; 90.473 respostas de cliente não geraram nenhum aviso; o resumo diário parou e ninguém soube.
7. **O canal de alerta do Promo 360 nasce frágil.** O e-mail (Resend) está com a cota estourada e o WhatsApp de alerta é ponto único de falha.
8. **Os bancos dos sistemas novos têm dado de teste e só 1 das 47 ligações entre sistemas passa dado real.** Painel ligado hoje mostraria número falso ou vazio.

---

## 1. Respostas a perguntas em aberto

### 1.1 Perguntas da seção 5 do MELHORIAS-E-DECISOES (`MD:226-235`)

| Pergunta | O que o material diz | Regra / evidência | Situação |
|---|---|---|---|
| **Q23** Estoque | Régua proposta de tempo máximo por etapa: "recebimento 4 h · triagem 8 h · … estoque sem pedido 30 d"; "volume urgente sem movimento há 2 h gera alerta"; aceite de volume em 15 min (alerta) e 1 h (pendência). O legado já mandava aviso diário de "quantidade faltante" e de "material aguardando compra há mais de 24 horas". | plano-D51 (proposta, pendente do dono) `C5:902-919`; `08b:269-270`; DD-65 ("no mesmo dia") `08b:269` | Responde em parte. Os números são proposta, não regra. |
| **Q24** Gravação | Mesma régua: "laser 24 h · manuseio 8 h". Prazo de cadastro por técnica no Gifts (`tempo_producao_dias`, dias úteis): laser UV e CO2 3; maioria 5; decalque e emborrachado 10; heat transfer 15 — "são de cadastro (2026) e não medição real". Perda acima de 2% é refeita (RN-13). Toda O.S. tem primeira peça (DD-39). | `C5:902-919`; `C5:1219-1231`; `FTD:52`; `FTD:173-176` | Responde em parte. Ver 3.7 e a tabela (c). |
| **Q25** Logística | O legado já tinha as definições: "Atrasado" e "Risco de atraso" (R-N1-02), "horas parado" com prioridade, e "no prazo / N dias antes / N dias em atraso" contra a **data combinada**, mais envio total ou parcial. Metas propostas: no prazo ≥ 94% a 95%; divergência de peso ≤ 5%; melhor frete em ≥ 85% dos pedidos. Avisos propostos: atraso ≥ 1 dia, carga parada ≥ 3 dias, diferença de fatura > R$ 500. "Parado" = mais de 48 h sem evento. | `08b:556`; `08b:341`; `08b:353`; `08b:362`; `08b:98`; `C5:1763-1776`; `C3:503-504` | Responde em boa parte. Metas "a confirmar pelo dono". Atenção: o alvo conta atraso em **dias úteis** (`08b:717`). |
| **Q27** Sentinela e Visão | Sentinela legado: relatório às 19h por colaborador (sites por classe, WhatsApp pessoal, **textos digitados**), análise por IA; envio à diretoria às 20h30 estava **desligado** e publicava o PDF por link aberto. Visão: 6 câmeras no projeto; cerca de 130 GB por dia; prazo de guarda sem decisão. RN-36: nenhum monitoramento liga antes de 100% assinar o termo. | `08b:414-415`; `08b:817`; `C5:1919`; `C5:1924-1934`; `C5:378-383` | Não responde "o que mostrar". Dá limites e riscos. Classificação de alerta: não encontrada. |
| **Q28** Sistemas | O legado tinha vigias (saúde da VPS, saúde do Zapp, QR do WhatsApp, banco, backup semanal). Vários quebrados ou sem destino. Proposta CH-71: fila de integração de todos os sistemas (pendentes, com erro, idade) e alerta se erro por mais de 30 min. Retrato de 21–22/12: 7 contas ou itens vencendo ao mesmo tempo. | `08b:425-442`; `08b:1111`; `C5:325-329`; `D/cota-da-resend-o-que-estourou-e-os-caminhos.md:15-18` | Responde em boa parte. Ver seção 6. |
| **Q36** Previsões | Nada sobre previsão de venda, de caixa ou de demanda. Só datas de reposição do fornecedor nas APIs. No Singu as views de previsão devolviam vazio. | busca sem resultado em `C5`; `C5:1315-1333`; `LEDGER:3182-3192` | **Não encontrado.** |
| **Q40** Produtividade | "Produtividade por pessoa sai do registro de auditoria, não de funil" (DP-28). No legado só o Comercial era medido: ranking de vendas contra meta. | `C5:730-731`; `08b:159-195` | Responde a fonte, não a fórmula. |
| **Q41** Comparação entre pessoas | O legado comparava vendedores por ranking, com prêmio. O Painel Compras tinha ranking de solicitantes e de quem negocia desconto. Há relatório de retrabalho de layout por vendedor e por cliente (DE-12, planejado). | `08b:170`; `C5:2195-2205`; `C5:455-459` | Não responde a regra. Mostra que comparação com prêmio era prática só no Comercial. |
| **Q42** Cruzamento | Não encontrado. | — | **Não encontrado.** |
| **Q45** Frete interno × externo | O material **não usa** "frete interno" como veículo próprio. No legado, "interna" é a logística de entrada de Compras (via corrida urbana) e "externa/cliente" é a saída. No Painel Compras, o par é de **coleta** ("a externa é só de produto, sem gravação, e o destino é sempre PROMO BRINDES"). O frete de saída tem duas pernas: corrida (Promo → terminal) + transportadora (terminal → cliente). O portal da XBZ separa 4 modos: transportadora; gravação retira; veículo próprio; app ou motoboy. O n8n grava "frete por conta": 0 CIF, 1 FOB, 2 terceiros, 3 próprio, 9 sem. | `C3:142`; `C3:452`; `C5:2201`; `C5:1690-1703`; `fontes/canal-claude/2026-12-21/xbz/mapa-xbz-2026-12-21.md:208`; `08b:626` | Responde em parte. O vocabulário do painel não bate com o do legado. Ver contradição 5.6. |
| **Q46** Dono do frete interno | Nenhum fluxo, plano ou sistema registra saída de veículo próprio. O mais próximo: conta de corridas pré-paga, "ninguém está dono da recarga". | busca sem resultado em `C5`, `C6`, `08b`, `FA`; `C5:1705-1727` | **Não encontrado.** Confirma o vazio. |
| **Q47** Piso de margem | Há piso escrito no manual: "venda abaixo de 2× o custo do fornecedor precisa de aprovação do diretor comercial" (V5-13, "confirmar com o dono"). Outros números: ×1,5 no cadastro; ×2,15 (sugerido ×2,50) no catálogo; corte de 2,2× no regulamento de carteira; markup 2,5 como variável antiga do n8n. Fórmula do manual: "(VP + VG) × M", sem valor de M. Gravação: piso de R$ 1,50 por unidade. Alçada de desconto de 10% confirmada (DD-150, 14/12). | `C5:1042-1052`; `C5:1237-1250`; `C3:350-352`; `C3:589`; `C4:134`; `08b:95`; `FA:72` | Responde em parte. Falta o dono dizer o "M". Ver 5.3. |
| **Q48** Rateio do frete | O material diz que o dono decide o rateio entre **valor ou peso**. O custo real da corrida tem 6 parcelas e hoje não é rateado; o caso real de rateio é a corrida com até 15 entregas. Insumos: comissão é "% sobre a venda sem frete" (RN-01); no legado o CIF era "frete grátis" e a gravação era dividida pela quantidade; o peso cobrado é o maior entre o real e o cubado. | `FA:77`; `C3:463-469`; `C3:490`; `C6:1888-1908`; `08b:625`; `C5:1729-1745` | Não respondida: é decisão do dono. INFERÊNCIA: peso cubado é o critério coerente com a cobrança das transportadoras. |
| **Q50** Quem entra na administração | Não encontrado em nenhuma fatia. Só a regra geral: login nominal com MFA, sem conta compartilhada, revisão mensal "quem tem acesso a quê". | `C5:626-640` | **Não encontrado.** |

### 1.2 Itens da seção 6 "Não verificado"

| Item | O que o material diz | Evidência | Situação |
|---|---|---|---|
| Causa do erro no Fast | O Fast tem `production_losses` e `machine_downtime` como cadastro básico. "Perdas com motivo" é desenho futuro. As 5 causas do painel não aparecem em nenhum arquivo lido. | `FTD:111`; `FTD:153` | **Não existe** como o painel precisa. |
| Tempo padrão no Fast | No Fast: "técnica só com nome, cor e tempo de preparação; máquina só com código, nome e técnica". Tempo por peça e perda esperada: "nenhum campo nem tabela". O padrão existe só no Gifts (prazo em dias por técnica). | `FTD:153-154`; `C5:1219-1231` | **Não existe no Fast.** |
| Classificação de alerta no Sentinela e no Visão | Não encontrado. | — | Não encontrado. |
| Custo de hospedagem e de IA | Valores não encontrados. Há a ordem de prioridade do orçamento de IA: relatórios são a **4ª e última** prioridade; alerta em 80% do orçamento. Hospedagem: US$ 141,21 em 13 dias, 88% é build. | `C5:556-568`; `D/conta-vercel-limite-de-gastos.md:11` | Parcial. |
| Câmeras por posto | 6 câmeras no projeto. Por posto: não encontrado. | `C5:1924-1934` | Parcial. |
| Onde nasce o motivo de perda | No Bitrix o campo existe com 4 valores: "Valor, Prazo, Atendimento, Desistiu da compra". No processo de orçamento, "declinado" tem motivo obrigatório (preço, prazo, atendimento, outro) e "recusado" é sem resposta. Nasce no pipeline do Closer, isto é, no Champions (desde 02/12, opcional e com lista diferente). | `cap08:88`; `C4:139`; `V6:73` | Responde. É do **Champions**, não do Gifts. Ver 9.2. |
| Onde nascem as revisões de layout | No Design: cada correção é nova rodada; contador de rodadas; cada rodada reinicia as 8 h úteis (DE-12; RN-16; RN-23). | `C5:455-459` | Responde. É do **Design**, não do Gifts. |
| Onde nasce a data do evento | Não existe como campo. O que existe é a "data-limite de despacho", definida pela Logística, e prazos de entrega prometidos (14, 21, 28, 35, 45 dias). "A maioria dos pedidos é para evento." | `V6:82`; `ANX:1222` (ver 9.2) | Não encontrado como campo. |
| Limites iniciais de alerta | O material tem números para calibrar: ver 2.3. | — | Parcial. |
| Campos existem nos sistemas donos? | "0 de 31 regras construídas, 27 de 45 eventos a construir, 12 de 122 robôs prontos"; etapa do pedido, NF, triagem, comissão e metas estão [A CONSTRUIR]. Vários bancos só têm dado de teste. | `AT:792`; `AT:825-826`; `08b:1400-1405`; `C5:1666-1688` | **Não.** Ver gap 4.1. |

### 1.3 Pontos legais da seção 4

| Ponto | O que o material acrescenta | Evidência |
|---|---|---|
| Termo de ciência | RN-36: "nenhum monitoramento de colaborador é ligado antes de todos assinarem o termo de ciência"; "minha trilha" visível ao colaborador; registro por 5 anos; relatório mensal à diretoria. Execução [A CONSTRUIR]. O dono pediu termo cobrindo áudio e celular corporativo. | `C5:378-383`; `C5:921-936`; `C2:154-181` |
| Captura de digitação | O Sentinela legado lê arquivos com "textos digitados". O manual pede "decisão do dono antes de herdar". | `08b:414`; `08b:737` |
| WhatsApp pessoal | O Sentinela legado detectava WhatsApp pessoal aberto no navegador. | `08b:414` |
| Vazamento do monitoramento | O PDF de monitoramento era compartilhado com "qualquer pessoa com o link". Requisito: relatório só na tela, com permissão (DD-07). | `08b:817`; `08b:1372` |
| Advertência com prova de monitoramento | O legado previa advertência com prova de vídeo, áudio ou print. A Q43 aprovada diz "sem advertência automática". | `C2:154-181` |
| Câmera em banheiro | Um plano antigo previa câmera no **acesso** a banheiros. A Q43 aprovada proíbe câmera em banheiro e vestiário. | `C1:576` |
| Tempo fora e ponto | Teletrabalho com termo aditivo não pode ter horário medido: controlar "na prática" desfaz o acordo. Quem bate no relógio físico bate só nele. Assinatura do espelho fica no papel. | `C6:2623-2628`; `C6:2563-2577` |
| Hora extra e acesso fora do horário | Comissão entra na base da hora extra do vendedor interno (valor-hora = (fixo + comissões) ÷ 220). Sábado é sempre hora extra. Tolerância herdada de 10 min. | `C5:2279-2289`; `C5:2265-2277`; `C5:1533-1546` |
| Cobrança fora do expediente | Classes de mensagem: transacional das 7h às 21h todos os dias; marketing de segunda a sexta, 8h às 18h (RN-17). | `C5:502-525` |
| Gravação e resumo de ligação por IA | O resumo por IA só existe para ligação de 60 s ou mais e não sai do Hello. "Falta a regra de aviso de gravação." Hoje não há nenhuma ligação registrada. | `fontes/canal-claude/2026-12-21/documentos/hello-com-singu-e-champions…:58-61` (nome exato nas notas CANAL-DOCS); `TEL:59` |
| Reconhecimento facial | Não encontrado. | — |
| Dado pessoal em peça | Nome gravado por peça é dado pessoal; a planilha é apagada ao fim do pedido. | `FPT:2644`; `FPT:2649` |

---

## 2. Regras e decisões do dono que o painel precisa obedecer

### 2.1 Regras de desenho

| Código | Regra (texto do material) | Efeito no Promo 360 | Evidência |
|---|---|---|---|
| Dono, 06/12 | "Não consertar o n8n": aprender e replicar corrigido nos sistemas novos. | O painel não lê o n8n nem conserta o resumo antigo. Cada sistema dono entrega o número. | `08b:7` |
| DD-07 | Planilhas somem; relatório só na tela, com permissão; nada impresso. | Sem exportar, sem link público, sem PDF. | `08b:719`; `08b:817`; `FTD:135` |
| DD-08 / RB-152 / DEC-16 | Painel de diretoria e resumo diário dentro do Champions (Onda 5). | **Revistos pela Q11** (Promo 360 separado, 23/12). O manual ainda aponta DD-08 como herdeiro do resumo diário. Ver 5.1. | `08b:145`; `C5:708-718`; `PRB:591`; `PRB:773` |
| DD-42 | O sistema dono gera o aviso; o Zapp entrega. | Os alertas do Promo 360 saem pelo Zapp. | `08b:718`; `08b:341` |
| DD-47 | Documento não é copiado; é lido na hora no sistema dono. | Coerente com "só lê". | `PCS:15` |
| DD-03 / DD-45 | Singu é dono de clientes, fornecedores, transportadoras e do histórico de relacionamento. | Recortes por cliente e ramo vêm do Singu. | `PCS:11` |
| DD-88 | Tarefas avulsas do Bitrix viram "Minhas tarefas". | Fonte das "tarefas delegadas". | `cap08:75`; `cap08:84` |
| DD-90 | Não se cria fluxo de erro no n8n; aviso de falha é critério de pronto de cada herdeiro. | O painel Sistemas depende de cada sistema avisar a própria falha. | `08b:1111` |
| DD-159 | 31 regras "gatilho → tarefa → cargo → prazo", todas com prazo fechado. Régua de atraso: 2 dias antes, no dia, 1 dia, 2 dias = "atrasado", 3 dias = "risco iminente", 10/15/30 dias para a direção. | É a régua oficial de atraso de tarefa. O painel deve usar estas palavras. | `fontes/canal-claude/2026-12-21/documentos/desligar-o-bitrix…:78-123` |
| DEC-18 | Troca de segredo é decisão do dono. | O painel só mostra a contagem; não age. | `08b:1304`; `08b:1324` |
| RB-004 | Nenhum endereço que move dinheiro, NF ou pedido aceita chamada sem assinatura. | Indicador de controle no painel Sistemas. | `08b:474` |
| RN-36 | Monitoramento só depois do termo assinado por 100%. | Trava para Sentinela, Visão e Pessoas. | `C5:921-936` |
| Dono, 10/12 | Nenhuma interação é apagada. | Histórico de Comunicação é completo; PRs de retenção por idade esperam decisão. | `D/conta-whaticket…:74`; `D/decidir-as-prs…:34-39` |
| Dono, 12/12 | Todo telefone no Hello; todo WhatsApp no Zapp. | Ligações só existem no Hello; conversas só no Zapp. | `TEL:3` |
| Dono, 16/12 | Todo orçamento e toda compra ligados ao Singu. | Carteira e status do cliente dependem dessa ligação, que ainda não roda. | `PCS:6` |

### 2.2 Regras de negócio com número

| Assunto | Regra | Código | Evidência |
|---|---|---|---|
| Comissão | "% sobre a venda sem frete". Nasce na formalização e fica firme 15 dias depois. Apuração no dia 1. Inadimplência não mexe em comissão. | RN-01; RN-02; CH-77 | `C6:1888-1908`; `C5:269-274`; `C5:286-291` |
| Comissão (percentual) | Pendente (DD-32). 2,5% aparece num painel de 05/02/2026, NÃO VERIFICADO. No código, a comissão nasce na venda e não na formalização, e o percentual do DP não é lido pelo Champions. | DD-32 | `C6:1888-1908`; notas CANAL-DOCS (`mapa-do-ecossistema…:339`) |
| Premiação | Fora da comissão. Só o 1º ganha a diária; ativação R$ 100 só em venda acima de R$ 5 mil. Confirmada em 22/12. Valores e forma legal de pagamento pendentes. | DD-55 | `08b:760`; `08b:16` |
| Meta do mês | "Venda cancelada antes da consolidação sai da meta do mês". Meta de 30 pedidos por closer (manual). Em férias ou falta, comissão e meta se dividem 50/50 — a mesma venda pode contar para dois vendedores. | CH-64 | `C5:269-274`; `C5:2245`; `C4:173` |
| Compra do cliente | "Compra do cliente = pedido formalizado no Champions, não a nota fiscal". Proteção de 180 dias após cada pedido. | DD-52 (e); dono 24/09 | `PCS:21` |
| Carteira | Ativo = compra pelo menos 1 vez a cada 6 meses; ex-cliente; prospect. "Inativo" não é mais usado. 20 empresas protegidas por vendedor por 6 meses. Avisos a 90, 60, 30 e 15 dias. | DD-41 (06/12) | `C5:1475-1500`; `08b:735`; `C4:134` |
| Validade da proposta | 7 dias. O PDF antigo dizia 15. | RN-05 | `08b:732`; `LEDGER:66` |
| Desconto | Alçada de 10% confirmada em 14/12. | DD-150 | `08b:95` |
| Crédito | Limite inicial R$ 5.000. Análise em 2 h úteis. | RN-08; RN-16 | `08b:95`; `C5:299-304` |
| Boleto e inadimplência | Boleto 14 dias. Inadimplência a partir de 15 dias. "Acordo de parcelamento suspende a inadimplência". Régua de cobrança 1/3/7/30/60. | RN-10; RN-09 | `C5:332`; `C5:286-291`; notas BX-TEMPO seção C |
| NF de venda | Depois da entrega; mais de 3 dias é urgente. | — | `08b:552`; `C5:2291-2300` |
| Alçada de pagamento | "Pago" só com aprovação: até R$ 5.000 analista; acima, coordenadora. Alvo antigo R$ 3.000. | FI-07/08; DD-43; DEC-19 | `08b:771`; `C5:157-162`; `C5:948` |
| Chave PIX nova | 24 horas em quarentena e confirmação por outro canal. PIX só em chave validada. | FI-06 | `C5:150-155` |
| Pagamento ao fornecedor de fabricado | Saldo só depois da triagem aprovada. | DD-48; RN-21 | `CORR:4` |
| Sobra de compra | +2% na maioria; +3% em vidro e porcelana. | Dono 06/12; DD-34 | `FTD:49` |
| Perda na gravação | Limite de 2%; acima disso é refeita. | RN-13 | `FTD:52`; `C5:410-418` |
| Primeira peça | Toda O.S. tem. Aprovam vendedor e coordenador de design; cliente em casos definidos (pendente). | DD-39; DD-40 | `FTD:175-176` |
| Corrida urbana | Acima de R$ 150 precisa de aprovação. | DD-13 | `08b:714`; `08b:790` |
| Prazo do layout | 8 h úteis; rodadas ilimitadas. | RN-16; RN-23 | `C5:455-459` |
| Lead | 1º contato em 1 h útil depois da atribuição. | RN-06 | `C5:720-725` |
| Vale | Até 30% do salário, 1 por mês; dia 14. | RN-15 | `08b:642`; `C5:570-578` |
| Formalização | Só por e-mail corporativo; WhatsApp não formaliza. | RN-24 | `cap08:90`; `C5:2302-2308` |
| Antifraude | Compras e Finance separados: quem compra não paga. | — | `cap08:55`; `cap08:78` |

### 2.3 Números que servem de limite inicial para a área de administração (Q29/Q30)

Todos são **propostas ou práticas do legado**, não decisões fechadas, salvo quando há código de decisão.

| Limite | Valor no material | Evidência |
|---|---|---|
| Tarefa atrasada | 2 dias = "atrasado"; 3 dias = "risco iminente"; direção só em 10, 15 e 30 dias (DD-159) | `D/desligar-o-bitrix…:78-123`; `C1:246-249` |
| Material aguardando compra | legado: mais de 24 h; dono: "no mesmo dia" (DD-65) | `08b:269`; `08b:627` |
| Entrega atrasada (aviso ao vendedor) | ≥ 1 dia | `08b:98` |
| Carga parada | mais de 48 h sem evento; ≥ 3 dias na filial | `C3:503-504`; `08b:98` |
| Diferença na conciliação de frete | > R$ 500 | `08b:98` |
| Parcela vencida (aviso antigo) | mais de 1 dia | `08b:84` |
| Faixas de inadimplência | 1–30, 31–60, 61–90, mais de 90 dias | `08b:146`; `08b:661` |
| NF de venda pendente | mais de 3 dias após a entrega | `08b:552` |
| Ruptura no fornecedor | alerta com menos de 7 dias; urgente com menos de 3 | `C3:650-667` |
| Erro de integração | mais de 30 min | `C5:325-329` |
| WhatsApp desconectado | checar a cada 5 min; mais de 1 h fora = aviso de hora em hora | `C5:1835-1852` |
| Volume sem aceite | alerta em 15 min; pendência em 1 h | `C5:364-376` |
| Parado por etapa | 4 h, 8 h, 24 h, 30 dias | `C5:902-919`; notas BX-TEMPO seção C |
| Divergência de peso contra a cotação | mais de 20% obriga a recotar; meta ≤ 5% | `C5:1729-1745` |
| Orçamento de IA | alerta em 80% | `C5:556-568` |
| Catálogo sem atualizar | mais de 2 ciclos do fornecedor | `C5:1091-1106` |
| Conversão de orçamento e ciclo | conversão > 30%; ciclo de 5 a 7 dias (metas do orçamento v1.4) | `C1:126-139` |
| Janela do cronograma de produção | lançar das 16h às 17h30 para o dia seguinte | `08b:614`; `08b:333` |
| Fila de orçamento (BizProc 4852) | Alta 4 h, Média 24 h, Baixa 48 h — manual, nada dispara | `cap08:32` |
| Resposta no WhatsApp | prazo de 5 e 60 min gerou 1.352 violações em 14 dias, "na maioria falsas" (sem horário comercial cadastrado) | `D/whatsapp-da-empresa-analise-2026-12-22…:8-19` |

---

## (a) O que o diretor já recebia

Aviso de leitura: a linha do tempo do Bitrix diz que **não existia painel, meta nem indicador para a diretoria** no Bitrix. As SPAs de Metas, KPI, Task Score, Remuneração Variável, Gestão de Resultados e Centro de Custos nunca foram configuradas (`LT:190-192`; `LT:576-577`; `LT:746`). O que a gestão recebia vinha do n8n, das planilhas e dos painéis da VPS.

| O que era | Onde e como | Frequência | Estado no legado | Equivalente no Promo 360 |
|---|---|---|---|---|
| **Resumo Diario Executivo** | WhatsApp, a um número fixo da empresa | todo dia, 8h | ativo, **com erro diário** | Visão geral + resumo das 8h (Q15). Ver detalhe abaixo. |
| Alerta de entregas paradas | bot no chat do Bitrix, para direção, logística e vendedores | seg–sex, 8h (o nome promete 8h e 13h) | ativo | Logística. Herdeiro Loggi [A CONSTRUIR] (`08b:341`). |
| Risco de atraso | bot no chat, ao vendedor do pedido | por evento | ativo; sem controle de repetição | Logística / Visão geral ("entrega em risco"). Loggi [PARCIAL] (`08b:362`; `AUC:28`). |
| Entrega confirmada, com pontualidade | bot no chat, a 5 gestores fixos e ao vendedor | por evento | ativo; duplica aviso | Logística. Loggi [PARCIAL] (`08b:353`; `AUF:37`). |
| Entregas da semana | chat do Bitrix | semanal | desligado desde mar/2026 | Logística. **FALTA** como bloco "semana" (`08b:359`). |
| Parcelas vencidas há mais de 1 dia | chat do Bitrix | diário | desligado; o fluxo ativo "não faz nada" | Financeiro (inadimplência) (`08b:84`; `08b:796`). |
| Recebimentos da semana | chat do Bitrix | semanal | desligado | Financeiro (caixa previsto) (`08b:84`). |
| Emitir NF há 3 dias ou mais | chat do Bitrix | diário | desligado | Financeiro. **FALTA** "remessa sem venda" e "NF pendente" (`08b:552`; `C5:2291-2300`). |
| Material aguardando compra há mais de 24 h | chat do Bitrix | diário | desligado | Compras [A CONSTRUIR] (`08b:269`). |
| Quantidade faltante para envio | chat do Bitrix | diário | desligado | Estoque / Compras [A CONSTRUIR] (`08b:270`). |
| Ranking de vendas do dia, da semana e do fim de mês contra a meta | bot no chat, individual e em grupo | até 7 vezes por dia em campanha | **todos desligados**; datas fixas no código | Comercial. **FALTA** ranking contra a meta e clientes novos ou reativados por vendedor (`08b:159-195`). |
| Aviso de premiação quando bate a faixa | n8n + bot | diário e semanal | fora dos sistemas novos | **FALTA** no projeto. DD-55 ainda sem valores (`C6:1888-1908`). |
| CALC Ano Consolidado e Vendas Mensais (ranking de vendedores, top clientes, ticket médio) | cálculo no n8n | sob chamada | ativo; cai em dados fixos de 2025 se o ano não é 2026 | Comercial (`08b:118-120`; `AUC:30`). |
| Status do pedido no fornecedor (8 status) | cartão do Bitrix | a cada 30 min | ativo | Compras. Supply [A CONSTRUIR] (`08b:253`). |
| Ranking de transportadoras (melhor valor e melhor prazo) | cartão do Bitrix | por cotação | ativo; pode gerar número inválido | Logística. Loggi [PARCIAL] (`08b:361`; `AUL:33`). |
| "Artes, novo pedido" | bot no chat | por evento (27 vezes num dia) | ativo | Gravação / Comercial (`08b:330`). |
| Relatório do Sentinela por colaborador | PDF no Drive | seg–sex, 19h | ativo, com erro | Sentinela [PARCIAL] (`08b:414`). |
| Alerta do Sentinela à diretoria | bot, link do PDF a 2 diretores | seg–sex, 20h30 | **desligado** | Sentinela. Sem link público (`08b:415`; `C5:1919`). |
| Alerta de infraestrutura e do Zapp | WhatsApp, número fixo | por evento | ativos; sem autenticação; destino único | Sistemas (`08b:437`; `08b:442`; `AUF:41`). |
| QR do WhatsApp pedindo nova leitura | WhatsApp | por evento | ativo | Sistemas / Comunicação (`08b:440`). |
| 10 consultas do banco que mais pioraram | WhatsApp | segunda, 8h | ativo; o alerta "se perde" (destino desligado) | Sistemas (`08b:438`; `08b:441`). |
| Pendências vencidas viram tarefa do diretor | tarefa no Bitrix | diário, 7h | ativo, com erro | Visão geral ("tarefas delegadas") (`08b:428`). |
| Vale do dia 14 | bot no chat | dia 14, às 8h, 13h e 17h | ativo, mas depende de clique; o receptor das respostas está desligado | Pessoas / Financeiro. **FALTA** (`08b:416-419`). |
| Lia, o bot financeiro | chat, sob pergunta | sob demanda | ativo; controle de acesso falsificável | "Resumo financeiro sob demanda". **FALTA** no projeto (`C5:306-310`; `AUF:34`). |
| Painel Financeiro, Painel de Compras e Painel de Cotação (VPS) | telas próprias | uso diário | em uso; é onde está o dado real | Financeiro, Compras, Logística. A VPS não é lida (Q6). |
| Painel Compras: ranking de solicitantes, de quem negocia desconto e de fornecedores | tela | — | em uso | Compras. **FALTA** "economia negociada por comprador" (`C5:2195-2205`). |
| Briefings diários e semanais de operação (robô na VPS) | Slack | diário e semanal | existia | Visão geral (`C5:2069-2078`). |
| Relatórios de produção do Fast (diário, semanal, mensal) | e-mail à coordenação | agendados | **nunca enviaram nada** | Gravação (`LEDGER:3725-3728`). |
| Avisos de fatura e de limite de serviços | e-mail | por evento | não lidos (13 não lidos numa caixa) | Sistemas. **FALTA** "contas e vencimentos" (`D/conta-cloudflare-fatura-em-aberto.md:23-24`). |
| Reunião diária de alinhamento | presencial | 08:20, 08:30–09:12 e 09:20 | prática | O resumo das 8h chega antes. INFERÊNCIA: bom encaixe (`C5:2449`). |

**O que o dono já tinha desenhado e nunca saiu** (todos [A CONSTRUIR], `C2:72-102`):

| Relatório automático desenhado | Quando | Equivalente no Promo 360 |
|---|---|---|
| Contas a pagar e a receber | segunda, 7h | Financeiro |
| Vendas diárias, individual e geral, à direção | diário | Comercial / resumo das 8h |
| Pendências de produção | semanal | Gravação |
| Banco de horas | semanal | Pessoas |
| **Pedidos entregues sem faturamento** (sem NF e sem pagamento agendado) | semanal | Financeiro — **FALTA** no projeto |

Não encontrado: relatório periódico formal à diretoria de margem ou comissão; fala do dono listando o que quer ver no painel.

### Detalhe do "Resumo Diario Executivo"

| Item | O que o material diz | Evidência |
|---|---|---|
| Identificação | posição 240 do inventário; ativo | `08b:83`; `08b:145` |
| Horário | todo dia às 8h | `08b:145` |
| Canal | WhatsApp (instância wpp2), para um número fixo | `08b:145` |
| De onde lê | faz login no Metabase interno com um usuário-robô e lê 7 cartões | `08b:145` |
| Os 7 indicadores | cartão 38 Faturamento; 39 Ticket médio; 41 Inadimplência; 42 NFs; 44 Mensagens; 45 Contatos ativos; 47 Execuções do n8n | `08b:145` |
| Fórmula de cada um | **Não encontrada.** Está dentro do Metabase, que nenhuma fonte leu. Só a inadimplência tem faixas escritas: 1–30, 31–60, 61–90, mais de 90 dias. | `08b:146`; `08b:661` |
| Por que está com erro | O material registra só o sintoma: "erro diário às 08h (cai em 0,1 s)", em 05 e 06/12. A causa não foi lida: as ferramentas de log do conector são "stubs". Em outra fonte o Metabase aparece parado (réplica 0). | `08b:804`; `08b:1248`; `08b:1292`; `C5:1991-2012` |
| INFERÊNCIA sobre a causa | Queda em 0,1 s é compatível com o login no Metabase falhar porque o serviço está parado. Não está provado. | — |
| Segredo | O manual avisa que a senha de reserva do Metabase está escrita no nó do fluxo. O valor não está no manual nem aqui. Há segredo no fluxo do n8n, não no arquivo. | `08b:145` |
| Herdeiro no manual | "painel de diretoria (DD-08)", cartão RB-152, [A CONSTRUIR] | `08b:145` |
| O que falta no Promo 360 | Dos 7, o projeto cobre faturamento, ticket, inadimplência e NFs (Financeiro) e mensagens e contatos (Comunicação). "Execuções do n8n" vira sinal de vida no painel Sistemas. | — |

---

## (b) Kanbans e etapas reais por departamento

Aviso de leitura: a linha do tempo do Bitrix diz que **os cartões dos kanbans de processo eram teste, não operação**. A rotina real estava em planilhas, grupo de WhatsApp e painéis da VPS. "Volume real de pedidos NÃO MEDIDO." Não há tempo por etapa medido em nenhum arquivo (`LT:71-77`; `FA:427`; `AT:843`). As etapas abaixo são o desenho, não um histórico confiável.

| Departamento | Funil ou tabela | Etapas | Prazo conhecido | Evidência |
|---|---|---|---|---|
| Comercial | cadeia do pedido no Bitrix | orçamento → negócio → item do negócio → fila de arte → compra → gravação → expedição | fila de orçamento: Alta 4 h, Média 24 h, Baixa 48 h (manual, nada dispara) | `cap08:13-23`; `cap08:32` |
| Comercial | motivo de perda | "Valor, Prazo, Atendimento, Desistiu da compra" | — | `cap08:88` |
| Artes | etapas do layout | na fila, em criação, em aprovação, pronto | 8 h úteis por rodada (RN-16) | `C5:2325-2335`; `C5:455-459` |
| Compras | pedido no fornecedor (SPA 2226) | Aguardando arte, Aguardando aprovação de layout, Em produção, Aguardando estoque, Processado, Faturado, Expedido, Cancelado | atualiza a cada 30 min | `08b:253` |
| Compras | pedido na XBZ (portal) | aguardando aprovação de vendas → pedido emitido → aguardando pagamento → em separação → pronto para retirada → cancelado | 14 contadores por etapa | `fontes/canal-claude/2026-12-21/xbz/mapa-xbz-2026-12-21.md:267-283` |
| Compras | item do negócio | 3 grupos: Fabricado personalizado, Fabricado liso, Pronta-entrega liso | — | `08b:174` |
| Gravação | Planejamento da Gravação | 9 etapas | — | `cap08:34-36` |
| Gravação | posto de gravação (10 funis internos) | 11 etapas, com "peça piloto" em todo posto | — | `cap08:34-36`; `08b:480` |
| Gravação | máquinas | 50 máquinas em 15 tipos; reserva por horário [A CONSTRUIR] | — | `cap08:62` |
| Logística | acompanhamento de entrega (SPA 1230) | Na transportadora → Em trânsito → Risco → Atrasado → entregue | — | `08b:339` |
| Logística | rastreio no painel da VPS | aguardando coleta, coletado, em trânsito, em rota de entrega, em risco de atraso, atrasado | a cada 30 min, das 8h às 23h | `08b:342`; `08b:363` |
| Logística | corrida urbana (SPA 1690) | procurando motorista, motorista a caminho, coletado, entregue, cancelado, rejeitado, expirado | cotação vale 5 min | `08b:384`; `C5:1705-1727` |
| Financeiro | contas a pagar | fila Programado / Urgente / Diário; parcela "aguardando gatilho" | — | `C5:171-176`; `C5:481` |
| Financeiro | ordem de compra (SPA 2216) | "aguardando confirmação de pagamento PIX"; "ANULADA" | — | `08b:259`; `08b:272` |
| Estoque | conserto | consertável, troca pelo fornecedor ou perda (3 desenhos no Bitrix) | — | `C5:797-816` |
| Tarefas | tarefas avulsas | 107 abertas, 17 atrasadas | régua DD-159 | `cap08:75` |
| Pessoas | ponto | relógio → coletor do DP V3 | — | `cap08:118` |

Defeitos de estrutura que mudam a leitura do kanban:
- 54 BizProc chamados por robôs estão **apagados**: "a cadeia robô cria cartão → BizProc preenche está quebrada no 2º passo" (`COBF:550`).
- 17 de 118 chamadas dos robôs apontam para endereço de teste e "não disparam" (`08b:472`).
- Departamentos sem chefe no Bitrix (`cap08:136`). INFERÊNCIA: o recorte "por departamento" (Q49) precisa vir do DP V3.

O detalhe coluna a coluna dos funis está no complemento 9.1.

---

## (c) Gravação: o que o material traz

| Tema | O que existe | O que não existe | Evidência |
|---|---|---|---|
| Lista de técnicas | 79 técnicas descritas; 24 com uso comprovado | — | `FTD:61`; `FPT:121-127` |
| Interno × externo | 10 funis de gravação interna (laser de fibra, CO2, UV, silk têxtil, silk vinílico plano e rotativo, tampografia, hot stamping, prensa térmica, silk decalque). UV digital, bordado, patches e resinado são só externos. Gravação externa: 24 técnicas fixas escolhem a gravadora. | Um 3º tipo: gravado pelo próprio fornecedor (não passa pelo Fast). | `08b:480`; `FPT:1205`; `08b:257`; `C5:1288-1313` |
| Tempo padrão | No Gifts, prazo em dias úteis por técnica (16 técnicas). Único tempo medido: tampografia em caneta, 1 cor: 500 un = 40 min; 1.000 un = 70 min (cerca de 10 min de preparação + 3,6 s por peça). | Tempo de preparação e tempo por peça "em quase todas as técnicas": "a medir no Fast". | `C5:1219-1231`; `FPT:764`; `fontes/tecnicas/98-lacunas.md:32` |
| Capacidade | 50 máquinas em 15 tipos no Bitrix (desenho). | Peças por hora e por dia por máquina; número físico de máquinas provado. | `cap08:62`; `fontes/tecnicas/98-lacunas.md:46` |
| Esperas obrigatórias | Decalque: 16–24 h + fornada de 6–8 h. Resinado: 24–36 h. DTF UV: 24 h. | Lugar para essas esperas nos 4 pedaços do ciclo do painel. | `FPT:1667`; `FPT:1713`; `FPT:2298`; `FPT:1292` |
| Limite de perda | 2% (RN-13). Sobra comprada: +2% ou +3%. Sobra real: cerca de +5% em 2024 e +2% em 2025. | Perda esperada por produto × técnica. | `FTD:52`; `FTD:49`; `COBF:454` |
| Custos | Multiplicador de custo por técnica no Gifts [CONSTRUÍDO]. Valores soltos de gravadora: clichê de R$ 187,50 a R$ 895; decalque com faturamento mínimo e perda de 10%; R$ 1,50 por nome no laser. | "Custo real da gravação por produto × técnica (tinta por peça, tempo de máquina, perda esperada)" é melhoria proposta, não dado. | `FTD:146`; `FTD:127`; `C5:1054-1066` |
| Primeira peça | Regra aprovada (DD-39). | Registro no Fast: "nenhuma ocorrência de 'piloto' nem de 'primeira peça' na main de 06/12/2026". | `FTD:149`; `FTD:175` |
| Máquina parada | `machine_downtime` no Fast. Dono em conflito: Fast × Patrimônio do Finance (RN-32). | Regra única. | `FTD:153`; `C5:779-786` |

---

## (d) Compra e triagem

| Tema | O que o material diz | Evidência |
|---|---|---|
| Liberação do pagamento pela triagem | O "triagem ok" do Estoki deve liberar a parcela do fornecedor no Finance (DD-48; RN-21). Hoje **não funciona**: o lote do Estoki não carrega os ids do pedido. Plano de 4 PRs. Até lá "a parcela continua sendo liberada à mão". | `CORR:4`; `CORR:14`; `CORR:67` |
| Tolerâncias da conferência pedido × recebimento × nota | Existem como decisão pendente DD-136 (achado C9-A-11). Ver complemento 9.4 para os valores. | `COBF:434` |
| Quarentena | Só para chave PIX nova (24 h). Quarentena de material: ver complemento 9.4. | `C5:150-155` |
| Liberação parcial | "Parte boa de um lote com defeito: liberar ou segurar" é decisão pendente DD-129. Expedição parcial: plano dá a autorização ao vendedor; manual, à Gestão Administrativa — "a confirmar com o dono". | `COBF:410`; `C5:448-453` |
| Reprovação | Ocorrência comunicada ao fornecedor em menos de 4 h úteis; resposta em 24 h; "3 OCF do mesmo SKU em 90 dias" marca o produto. Conserto interno: no máximo 2 rodadas. | `C5:220-225`; `C5:397-402` |
| Nota do fornecedor | Pesos definidos em DD-137; hoje a nota no Singu vem só de avaliação manual. Confiabilidade medida em 3 lugares (Gifts, Supply, Estoki). | `COBF:435`; `PCS:106`; `C5:1413-1424` |
| Relógio do prazo do fornecedor | Conta do "aceite do fornecedor". | `C5:185-190` |
| Compra real hoje | 73 pedidos na XBZ e R$ 113,8 mil em 30 dias **pagos por fora** dos sistemas novos; contas a pagar controladas no Painel da VPS. | `D/pagar-fornecedor-sem-bitrix…:22-23` |

---

## (e) Telefone e WhatsApp

| Tema | O que o material diz | Evidência |
|---|---|---|
| Ligações no legado | 1.768 ligações desde 01/11 (1.565 de saída, 203 de entrada, 914 gravadas) no Bitrix. Duração média de 32 s (mar/2026). | `cap08:85`; `C6:445-457` |
| Ligações no Hello | Em 12/12: `call_records` 0. "O Hello está pronto e parado." Nenhum evento de ligação existe em lugar nenhum. | `TEL:59`; `TEL:613` |
| Campos que o Hello vai publicar | início, direção, resultado (atendida, não atendida, ocupado, falha, cancelada), atendida em, encerrada em, duração, agente, ramal, link da gravação, notas, sistema de origem. | `TEL:106-124` |
| O que trava | O despachante do Hello não subiu: limite de funções do plano (erro 402). "A ligação é registrada na fila do Hello e não sai de lá". As 5 linhas telefônicas seguem no Bitrix. | `TEL:635`; `TEL:365` |
| Resumo de ligação por IA | Só para ligação de 60 s ou mais; fica no Hello, "não viaja". | notas CANAL-DOCS (`hello-com-singu…:20,58`) |
| Onde a equipe atende de verdade | **No Whaticket, não no Zapp.** Em 14 dias: 15.026 mensagens recebidas e 1.033 enviadas gravadas. | `D/whatsapp-da-empresa-analise-2026-12-22…:8-19` |
| Mensagens no Zapp | 101.299 mensagens; 90.473 respostas de cliente; em 30 dias, 37.636 recebidas de 1.426 contatos. | `TEL:561`; `TEL:578`; `D/conta-whaticket…:52-55` |
| Aviso de "cliente respondeu" | Dois mecanismos paralelos no Zapp e **nenhum entrega**: 90.473 respostas e 0 avisos, "sem erro, sem exceção, sem log". Decisão do dono pendente. | `TEL:578-583` |
| Tempo de resposta | Existe medição com prazo de 5 e 60 min, mas sem horário comercial cadastrado: 1.352 violações em 14 dias, "na maioria falsas". "O que conta como atraso" segue pendente do dono. | `D/whatsapp-da-empresa…:8-19`; `C5:2386-2397` |
| Resumo de conversa | Os resumos de conversa encerrada vão ao Singu sem texto; a cópia parou em 15/12. | notas CANAL-DOCS (`validacao…:122`); `D/singu-contatos…:19` |
| Armadilhas de contagem | 44.064 registros com identificador interno gravado como telefone; cerca de 29 mil mensagens duplicadas; 960 de 965 contatos sem dono (set/2026). | `C5:1854-1866`; `C5:1876-1881`; `C5:1820-1833` |
| Histórico não volta ao sistema de origem | Fase D não iniciada: a ligação sai pelo Hello e o Singu não registra. | `TEL:420`; `TEL:528` |

---

## (f) Indicadores com fórmula já escrita

| Indicador | Fórmula ou definição | Painel | Evidência |
|---|---|---|---|
| Pontualidade da entrega | data da entrega − data combinada → no prazo / N dias antes / N dias em atraso | Logística | `08b:353` |
| Atrasado e risco de atraso | previsão da transportadora depois da data prometida = risco (R-N1-02). No alvo, em dias úteis. | Logística | `08b:556`; `08b:717` |
| Entrega completa | itens enviados × itens pedidos (total ou parcial) | Logística | `08b:362` |
| Horas parado | por entrega, com prioridade; "parado" = mais de 48 h sem evento | Logística | `08b:341`; `C3:503-504` |
| Peso cobrado | maior entre o real e A×L×C/6000 | Logística | `C5:1729-1745` |
| Divergência de peso | envios com peso faturado maior ÷ envios. Real: cerca de 80% | Logística | `C5:66`; `C6:2592` |
| Inadimplência por faixa | 1–30, 31–60, 61–90, mais de 90 dias | Financeiro | `08b:146`; `08b:661` |
| Juros na conciliação | 2% + 0,1% ao dia; tolerância R$ 1,00 no n8n × R$ 0,50 no Finance | Financeiro | `08b:609`; `08b:724` |
| Saldo a faturar e saldo a remeter | quantidade do pedido − quantidade em NF de venda; idem para simples remessa. Independentes. | Financeiro | `C6:2558-2561` |
| Preço | "(VP + VG) × M", sem valor de M; catálogo usa custo × 2,15 | Rentabilidade | `C5:1042-1052` |
| Comissão | % sobre a venda sem frete; consolida no dia 1 o que fez 15 dias sem cancelar | Comercial | `C6:1888-1908`; `C5:269-274` |
| % da meta da semana | vendas ÷ meta, em barra de 10 partes | Comercial | `08b:170` |
| Clientes novos ou reativados no dia | por vendedor, com valor | Comercial | `08b:187` |
| Conversão de lead | convertidos ÷ total. Linha de base: 6,3%; 93,6% sem dono | Comercial | `C6:445-457` |
| Conversão de orçamento | meta > 30%; ciclo de 5 a 7 dias | Comercial | `C1:126-139` |
| Pipeline e valor ponderado (Singu) | soma do valor em jogo; valor × probabilidade ÷ 100 | Comercial | `LEDGER:3077-3079`; `LEDGER:3227` |
| Retrabalho de layout | contador de rodadas por vendedor e por cliente | Comercial / Gravação | `C5:455-459` |
| Nota de transportadora | pontualidade 30%, conservação 25%, preço 20%, cobertura 15%, rastreio 10% | Logística | `C5:2310-2323` |
| Nota do Sentinela legado | 0 a 100, fórmula composta | Sentinela | `08b:653` |
| Hora extra do vendedor | (fixo + comissões) ÷ 220 | Pessoas | `C5:2279-2289` |
| Uso de cota | enviados ÷ cota | Sistemas | `D/cota-da-resend…:15-18` |

Aviso: nota de transportadora e nota do Sentinela são **percentuais compostos**. O Promo 360 decidiu não usar composto. Mostrar os componentes abertos.

Não encontrado: fórmula de OTIF escrita (só "as metas de OTIF estão fixas no código" do Loggi, `C5:1763-1776`); fórmula de margem com frete.

---

## (g) Lições de falha do legado

### g.1 Falha em silêncio

| Caso | O que aconteceu | Evidência |
|---|---|---|
| Resumo diário | Erro todo dia às 8h; ninguém avisado | `08b:804` |
| WhatsApp de produção | Desconectado de 13/05 a 12/06 "sem ninguém notar"; todos os alertas saem pelo mesmo número | `C5:1835-1852` |
| "Cliente respondeu" | 90.473 respostas, 0 avisos, sem erro nem log | `TEL:578` |
| Pedido de fornecedor | Fluxo ativo só com a entrada: desde 26/08/2025 recebe "200 OK" e descarta | `AUC:18` |
| Token do Bling | Falha de renovação só no log: "todos os fluxos Bling param sem ninguém saber" | `AUF:31` |
| Pagamentos de teste | Dois fluxos de teste ativos respondem sempre "APPROVED" e descartam o evento real | `AUF:22` |
| Catálogo | Sincronia parou duas vezes: "ninguém percebeu nas duas vezes" | `C5:1091-1106` |
| Relatórios do Fast | Os 3 agendados nunca enviaram | `LEDGER:3725-3728` |
| Sistemas pausados | Hospedagem pausou tudo 3 vezes; "ficaram pausados por horas sem ninguém perceber" | `D/conta-vercel-limite-de-gastos.md:85` |
| Vigias quebrados | Alerta de banco vai a receptor desligado; monitor de privilégio sem ligações; heartbeat vigia serviço desligado | `08b:441`; `08b:439`; `08b:797` |
| Fila morta | Nenhum alarme de fila morta nos 21 repositórios; o primeiro pagamento real seria recusado em silêncio | notas CANAL-DOCS (`validacao…:164-180`) |
| Venda sem faturar | Venda entregue sem faturar por cerca de 7 meses | `FA:428` |
| Regra geral | "Nenhum fluxo avisa quando falha" | `08b:1111` |

### g.2 Erro tratado como sucesso

- Cancelar corrida: qualquer erro vira "cancelado com sucesso"; a corrida segue cobrada (`AUL:18`).
- Uma função do Hello "fabricava connected: true" sem chamar nada (`TEL:35`).
- Preço do fornecedor "parece atualizado mas não é" (`AUL:42`).
- Indisponibilidade da transportadora lida como "sem evento ainda" (`AUL:29`).

### g.3 Número errado que não parece errado

- Relatório do Fast somava 1.000 de 1.500 O.S.: "um terço a menos, apresentado como total" (`LEDGER:3705-3710`).
- Painel do time no Singu mostrava zero para todos por erro, não por falta de dado (`LEDGER:3072-3075`).
- Vendas mensais caem em dados fixos de 2025 quando o ano não é 2026 (`AUC:30`).
- Ranking de transportadoras com valor inválido sem erro (`AUL:33`).
- Violações de prazo de resposta "na maioria falsas" por falta de horário comercial (`D/whatsapp-da-empresa…:8-19`).
- "Padrão apresentado como diagnóstico é pior que tela vazia" (`LEDGER:1899-1900`).

### g.4 Mês e ano fixos no código

- Aprovação de pedidos e carga de vendas só leem as abas de novembro e dezembro; "em janeiro param de pegar pedido novo" (`08b:158`; `08b:185`; `08b:18`).
- `ANO = 2026` fixo na sincronia de contas a pagar (`AUF:30`).
- Campanhas com data fixa: reativadas, rodariam uma vez por ano (`08b:1359`).

### g.5 Duplicidade

- Trava de pagamento "só grava, nunca lê": pagamento duplicado possível (`AUF:20`).
- 3 fluxos de NF quase iguais, sem trava: NF duplicada (`AUF:23`).
- Compra na XBZ: duplo clique pode gerar 2 compras (`AUC:19`).
- Comprovante saía duas vezes no Bitrix (`C5:164-169`).
- Aviso de entrega e de risco duplicam em reenvio (`AUF:37`; `AUC:28`).
- Comissão e meta divididas 50/50 em férias podem contar a mesma venda duas vezes (`C4:173`).

### g.6 Número diferente em dois lugares

| Número | Lugares | Evidência |
|---|---|---|
| Markup | ×1,5 no cadastro; ×2,15 no catálogo; 2× no manual; 2,2× no regulamento; 2,5 no n8n | `C5:1237-1250`; `C3:350-352` |
| Alçada de pagamento | R$ 3.000 no Bitrix; R$ 5.000 no Finance | `C5:948` |
| Tolerância de conciliação | R$ 1,00 no n8n; R$ 0,50 no Finance | `08b:724` |
| Validade da proposta | 15 dias no PDF; 7 dias na regra | `08b:732` |
| Confiabilidade do fornecedor | Gifts, Supply e Estoki, cada um com a sua | `C5:1413-1424` |
| "Negócio em jogo" | tela e banco do Singu usam listas de status diferentes | `LEDGER:3078`; `LEDGER:3221` |
| Dia do vale | dia 14 nos lembretes; dia 12 no código do bot | `08b:416-419` |
| Atraso de entrega | dias corridos no n8n; dias úteis no alvo | `08b:717` |
| Colaboradores | 16 no DP (12 fictícios e 3 de teste); 59 reais no Bitrix | notas CANAL-DOCS (`validacao…:213-218`) |
| Respostas pelo WhatsApp | "2.441 pelo Zapp" × atendimento real no Whaticket | `D/conta-whaticket…:52-55`; `D/whatsapp-da-empresa…:8-19` |

### g.7 Alerta que mata o alerta

- Mesmo alerta repetido a cada 30 min estourou a cota de e-mail; "quando um alerta de verdade acontecer, ele chega no meio de 100 repetidos por dia, ou nem chega" (`D/cota-da-resend-o-que-estourou-e-os-caminhos.md:79`; `:89`).
- Relatório vazio enviado de hora em hora (`D/cota-da-resend…:45-67`).
- Alertas "na lixeira da caixa do TI"; "ninguém está lendo" (`D/cota-da-resend…:110-112`).
- "Artes, novo pedido" 27 vezes num dia (`D/desligar-o-bitrix…:58-62`).
- Vigia que religa sozinho esconde o problema (`D/conta-vercel…:83`).

### g.8 Fraude e travas antifraude

| Trava ou furo | O que o material diz | Estado | Evidência |
|---|---|---|---|
| Quem compra não paga | Compras e Finance separados | regra | `cap08:55`; `cap08:78` |
| Porta em Compras | Permite forjar pedido de pagamento; o Financeiro libera parcela sem conferir a origem | furo aberto | notas CANAL-DOCS (`validacao…:182-185`) |
| Validação da chave PIX | No n8n, "validar uma chave validava todas" — a trava era anulada | defeito do legado | `cap08:126`; `C5:150-155` |
| Quarentena de chave PIX | 24 h + confirmação por outro canal | [A CONSTRUIR] | `C5:150-155` |
| Alçada | Não pode ser burlada por divisão em parcelas menores | regra; furo achado em simulação | `C5:157-162`; `C5:943` |
| Valor de conta a pagar | Validação aceitava "0" e "-100" | defeito do legado | `AUF:21` |
| Comprovante | Gerador imita comprovante bancário a partir de dado digitado, não do extrato | defeito do legado | `AUF:39` |
| Formalização | Só e-mail corporativo de contato ativo; houve disputa por pedido autorizado por ex-colaborador do cliente | RN-24 | `C5:2302-2308` |
| Cadastro em massa | 33 empresas criadas no Bitrix em 3 s, sem explicação | sem causa | notas CANAL-DOCS (`validacao…:268`) |
| Golpe de domínio falso contra clientes | registrado | — | `C6:1624-1634` |

**Vendas forjadas em outubro de 2026:** o caso existe no material, sem valor nem mecanismo; causa registrada "comissão antecipada"; travas: aprovação de todo pedido pelo Financeiro, status "Fake" com motivo e RN-24. Detalhe e indicadores em 9.3.

INFERÊNCIA — indicadores de controle que o legado justifica (hoje o projeto não tem um bloco "controles"):
1. Pagamentos acima da alçada sem aprovação registrada.
2. Vários pagamentos ao mesmo fornecedor no mesmo dia, cuja soma passa da alçada.
3. Chave PIX trocada nos últimos N dias e já usada.
4. Pedido de pagamento sem ordem de compra de origem.
5. Pedido formalizado sem e-mail de aprovação arquivado.
6. Venda que entra na meta ou no prêmio e é cancelada depois da apuração.
7. Entregue sem NF de venda há mais de 3 dias.
8. Pagamento "manual" sem comprovante.
9. Mesmo documento emitido duas vezes (NF, pedido de compra, pagamento).
10. Cadastros criados em rajada.

---

## 3. Dados disponíveis por painel

Estado = como o material descreve o dado no sistema dono. "Só teste" = existe a tabela, mas com seed.

**Retrato das ligações entre sistemas (validação de 22/12, 22h50):** das 47 ligações, só 1 passa dado real (Zapp → Singu, cópia de mensagens). Contagem: 1 com dado real; 15 e 18 em estágios intermediários; 13 que não existem. "Nenhuma ligação do caminho do pedido tem dado real" (notas CANAL-DOCS, `validacao-do-mapa-das-47-ligacoes-2026-12-22…:7-21`).

### 3.1 Visão geral
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Resumo diário (7 números) | era Metabase + n8n | [A CONSTRUIR] | `08b:145` |
| Aprovações esperando o dono | GitHub, por sistema | [PARCIAL] — 109 itens em 15/12, contagem manual | `D/decidir-as-prs…:9-28` |
| Tarefas delegadas | Bitrix hoje; "Minhas tarefas" no alvo | [A CONSTRUIR] | `cap08:75`; `08b:428` |

### 3.2 Comercial
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Pedido formalizado | Champions | [PARCIAL] — `pedido.formalizado` não tem quem publique | `PCS:64` |
| Ranking por vendedor e meta | VPS hoje; Champions no alvo | [PARCIAL]; metas [A CONSTRUIR] | `08b:159-195`; `AT:825-826` |
| Carteira (ativo, ex-cliente, prospect) | Singu | [PARCIAL] — "o código ainda usa os valores antigos"; 0 compras registradas; 2 de 48.623 clientes com data de última compra | `C5:1475-1500`; `PCS:35` |
| Negócios e pipeline | Singu | quase sem dado: 3 linhas | `LEDGER:3069` |
| Orçamentos | Gifts | [PARCIAL] — leva a empresa, não o contato | `PCS:90` |
| Motivo de perda | Bitrix (4 valores) | herdeiro não dito | `cap08:88` |
| Premiação | n8n + bot | fora dos sistemas | `C6:1888-1908` |

### 3.3 Rentabilidade
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Custo e preço do produto | Gifts | [PARCIAL] — preço em 4 lugares, markup em conflito | `C5:1237-1250` |
| Preço de compra por item | planilha de vendas (legado) | some com a planilha (DD-07) | `08b:158` |
| Custo da gravação | Gifts (multiplicador) | [PARCIAL]; custo real [A CONSTRUIR] | `FTD:146`; `FTD:127` |
| Frete por pedido | cotações (VPS); Loggi no alvo | [PARCIAL]; "falta log de cotação de frete" | `08b:347`; `FA:147` |
| Custo incorrido em cancelamento | cada setor devolve ao Champions | [A CONSTRUIR] | `C5:340-353` |
| Margem aparente × real | Gifts (PR aberta em 09/12) | [PARCIAL] | `LEDGER:319` |

### 3.4 Financeiro
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Contas a pagar e a receber | Finance | só teste — "nenhum dos dois sistemas novos tem hoje pagamento real" | `08b:1400-1405` |
| Faturamento real | Bling (3 contas) | "a única fonte real" hoje | `C5:1625-1636` |
| Emissão de NF | n8n "Nota Fiscal \| Painel Financeiro" | único caminho em uso | `08b:1382` |
| Motivos de falha de pagamento | Finance | padronizados | `C5:178-183` |
| Totais do painel | Finance | [PARCIAL] — soma no navegador, teto de 1.000 linhas | `LEDGER:3640-3643` |
| Vales | Painel Financeiro (212) × Finance × DP | dono indefinido | `C5:2207-2217` |

### 3.5 Compras
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Status do pedido no fornecedor | Supply | [A CONSTRUIR]; cópia da XBZ a cada 30 min [PARCIAL] | `08b:253`; `D/xbz-mapa-completo-das-apis.md:57` |
| `compra.emitida` | Supply | [A CONSTRUIR] | `CORR:22` |
| Economia negociada e critério do vencedor | Supply | planejado | `C5:201-204` |
| Nota do fornecedor | Singu / Supply | [PARCIAL] — só avaliação manual | `PCS:106` |
| Pagamento a fornecedor | Supply → Finance | só teste; RB-008 aberta | `08b:1394` |

### 3.6 Estoque
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Lote e triagem | Estoki | [PARCIAL] — sem ids do pedido | `CORR:14` |
| `triagem.ok` | Estoki | [A CONSTRUIR] | `CORR:52-57` |
| Ocorrência aberta | Estoki → Supply | [CONSTRUÍDO] — 1 evento real entregue em 15/12, em 2 s | `TEL:602-611` |
| Ruptura no fornecedor | Gifts | [PARCIAL] — PRs abertas | `LEDGER:56`; `C3:650-667` |
| Foto da entrega | n8n | quebrado em produção | `AUL:20` |

### 3.7 Gravação
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Técnicas, máquinas, trabalhos, perdas, paradas | Fast | [CONSTRUÍDO] como cadastro básico | `FTD:153` |
| Tempo por peça, perda esperada, capacidade | — | [A CONSTRUIR] | `FTD:154` |
| Primeira peça | Fast | [A CONSTRUIR] | `FTD:149` |
| O.S. | Design | [CONSTRUÍDO, sem teste de ponta a ponta] | `FTD:147` |
| Relatório de produção por técnica | Fast | [PARCIAL] | `LEDGER:3712-3715` |
| Fila do dia seguinte | app externo | sai | `08b:333` |

### 3.8 Logística
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Entregas, data combinada, quem recebeu | VPS hoje; Loggi no alvo | [PARCIAL] | `08b:353` |
| Entregas paradas | Loggi | [A CONSTRUIR] | `08b:341` |
| Dados do Loggi e do Lalamove | — | **só teste**: "56 transportadoras fictícias… 48 coletas e 45 entregas" | `C5:1666-1688` |
| Fatura × romaneio | Loggi | [A CONSTRUIR] | `C6:2597` |
| Saldo da conta de corridas | Lalamove | sem dono da recarga | `C5:1705-1727` |

### 3.9 Comunicação
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Mensagens, contatos, prazo de resposta | Zapp | [CONSTRUÍDO], mas a equipe atende no Whaticket | `D/conta-whaticket…:52-68`; `D/whatsapp-da-empresa…:8-19` |
| Aviso de cliente respondeu | Zapp | inerte | `TEL:578` |
| Ligações | Hello | [CONSTRUÍDO], sem dado | `TEL:59` |
| E-mail | — | O dono disse que os e-mails serão integrados ao ecossistema. No material não há sistema dono descrito; as caixas estão no Google. | contexto do coordenador |

### 3.10 Pessoas
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Colaboradores | DP V3 | **só teste**: 16 no DP, 12 fictícios e 3 de teste; os 59 reais estão no Bitrix | notas CANAL-DOCS (`validacao…:213-218`) |
| Batidas de ponto | DP V3 (coletor do relógio) | [PARCIAL] | `cap08:118`; `C6:2575` |
| Espelho assinado | papel | fora do sistema por decisão | `C6:2563-2577` |
| Vale | DP V3 | [A CONSTRUIR] | `08b:416-419` |
| Escala e tolerância de atraso | — | as fontes do servidor não trazem regra; "Gestão Total 5X1" é biblioteca de terceiros | `C2:28` |

### 3.11 Sentinela
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Atividade por colaborador | Sentinela V2 | [PARCIAL]; copia colaboradores sem agenda | `08b:414`; notas CANAL-DOCS |
| Termo de ciência | DP | [A CONSTRUIR] | `C5:626-640` |

### 3.12 Visão
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Câmeras | Visão | 6 no projeto; gravações [PARCIAL]; o Visão não lê o DP | `C5:1924-1934`; notas CANAL-DOCS |
| Funções de imagem | Visão | sem dado: "sem provedor configurado" | `D/conta-siliconflow…:10` |

### 3.13 Sistemas
| Dado | Dono | Estado | Evidência |
|---|---|---|---|
| Fluxos do n8n (305 no inventário de 06/12; 312 e 143 ativos em 23/12) | n8n | o conector de auditoria é "stub"; guarda só cerca de 2 dias de execução | `08b:1292`; `08b:1294`; `08b:1223` |
| Segredos expostos | n8n | cerca de 226 de 305 fluxos; 5 segredos em 58 ocorrências | `08b:19`; `08b:1314-1324` |
| Entradas sem autenticação | n8n | 89 de 89 | `08b:1107` |
| Barramento de eventos | kit | [CONSTRUÍDO]; 7 de 10 sistemas têm receptor | `TEL:620-627` |
| Contas, cotas e vencimentos | 7 documentos | [A CONSTRUIR] — não há tabela | `D/…` |
| Saúde do Gifts | Gifts | [CONSTRUÍDO] no banco (34 números), "nenhuma tela lê" | `D/seguranca-supabase…:36-42` |
| Fila do Actions | GitHub | teto de cerca de 20 jobs; 114 enfileirados | `TEL:424` |

---

## 4. Gaps

1. **Só 1 das 47 ligações passa dado real, e os bancos oficiais têm seed.** Loggi, Lalamove, Supply, Finance e DP têm dado de teste. O painel não distingue teste de real.
2. **O dado real está fora dos sistemas novos.** Compras pagas por fora, contas a pagar no painel da VPS, NF no Bling, atendimento no Whaticket, colaboradores no Bitrix. A decisão Q6 de não ler a VPS deixa isso sem fonte.
3. **O painel Comercial nasce cinza.** O Singu tem 0 compras e 3 negócios; o Champions não publica o pedido formalizado (`PCS:35`; `PCS:64`).
4. **Ranking contra meta e premiação não têm lugar no projeto.** Era o principal hábito do Comercial (`08b:159-195`).
5. **Gravação sem tempo padrão, sem capacidade e sem causa do erro** (`FTD:153-154`).
6. **Frete interno sem dono e sem registro** (Q46). Não há log de cotação de frete (`FA:147`).
7. **Vários números de markup.** Sem o "M", piso de margem e cascata saem errados.
8. **Ligações: zero registro.** O painel Comunicação não tem telefone até o Hello publicar (`TEL:635`).
9. **Nenhum sistema avisa a própria falha.** O painel Sistemas não tem de onde ler "rotina parada" (`08b:1111`).
10. **Canais de alerta frágeis.** E-mail bloqueado por cota; WhatsApp é ponto único.
11. **"Atualização em 1 minuto" não bate com as fontes.** Há fontes de 3 min, 30 min e semanais.
12. **Seis bancos recusaram leitura** num inventário recente (`D/conta-siliconflow…:36-49`).
13. **Contas e vencimentos não têm tabela.**
14. **Vales sem dono único** (`C5:53`).
15. **Tolerância de recebimento, liberação parcial e nota do fornecedor** são decisões pendentes (DD-136, DD-129, DD-137).
16. **Motivo de perda e data do evento** sem herdeiro escrito.
17. **"Entregue sem faturar"** não é indicador do projeto. O legado teve venda entregue sem faturar por cerca de 7 meses.
18. **Bloco "controles" (antifraude) não existe** no projeto.
19. **Tempo de resposta do WhatsApp sem horário comercial** gera violação falsa.
20. **O Promo 360 não aparece** nos desenhos do ecossistema nem no plano de replicação.

---

## 5. Contradições

| # | Assunto | Lado A | Lado B | Mais recente |
|---|---|---|---|---|
| 5.1 | Onde mora o painel da diretoria | Visão V2 (plano de 26/11) → Champions (DD-08, RB-152, DEC-16, 06/12). O manual ainda escreve "painel de diretoria (DD-08)" (`08b:145`; `PRB:591`) | Promo 360 separado (Q11) | **Promo 360 (23/12).** O manual e o plano RB precisam de nota. |
| 5.2 | De onde vêm os relatórios | plano-D23 (26/11): Metabase sobre o banco antigo da VPS (`C5:1991-2012`) | Q6: a VPS não é lida | **Promo 360.** As 25 views do schema `analytics` servem só como especificação. |
| 5.3 | Markup e piso de margem | ×1,5 (cadastro, fev/2026) | ×2,15 no catálogo, piso 2× no manual, 2,2× no regulamento | Sem decisão. O manual pede decisão nova. |
| 5.4 | Material aguardando compra | mais de 24 h (legado) | "no mesmo dia" (DD-65) (`08b:269`) | **DD-65.** |
| 5.5 | Atraso de entrega | dias corridos (n8n) | dias úteis (alvo) (`08b:717`) | **Dias úteis.** |
| 5.6 | "Frete interno × externo" | Painel do Promo 360: interno = veículo próprio | Legado: "interna" = entrada de Compras; "externa" = saída ao cliente; sem registro de veículo próprio (`C3:142`; `C5:2201`) | Sem decisão (Q45, Q46). |
| 5.7 | Política de frete | "frete grátis para todo o Brasil" (perfil antigo, `C2:218-231`); "frete cortesia" (2024) | Política de 05/11/2026: grátis só acima de R$ 10 mil em entrega única (`C6:1919`) | **05/11/2026.** |
| 5.8 | Monitoramento | Sentinela legado lê texto digitado e WhatsApp pessoal (`08b:414`); advertência com prova de vídeo (`C2:154-181`); câmera no acesso a banheiro (`C1:576`) | Pontos legais do Promo 360, Q43 aprovada e RN-36 | **Q43 e RN-36.** |
| 5.9 | Relatório de monitoramento | link público no Drive (`08b:817`) | DD-07 e Q18 | **DD-07.** |
| 5.10 | Espelho de ponto | DP V3 tem tabela de espelho assinado | Dono: assinatura fica no papel (`C6:2563-2577`) | **Dono.** Não medir "espelhos assinados". |
| 5.11 | Alçada de pagamento | R$ 3.000 | R$ 5.000 (`C5:948`; `08b:771`) | R$ 5.000 por papel (DD-43/DEC-19). |
| 5.12 | Carteira | motor do Singu (pool frio, 250 por onda) | decisão de 06/12 (sem pool frio, 100 por semana) (`C5:1495`) | **06/12.** O código ainda não segue. |
| 5.13 | Distribuição de conversa | automática no Zapp | RN-06: gestor distribui (`C5:52`) | Sem decisão. |
| 5.14 | Cobrança | prática de 2024: 30 a 45 dias após a entrega | RN-10: boleto 14 dias (`C6:1960-1969`) | **RN-10.** O limite "vencida há mais de 7 dias" precisa dizer de qual vencimento parte. |
| 5.15 | Mapa das ligações | mapa de 21/12 | validação de 22/12 (ligações 39, 36, 45, 23 e 4 divergem) | **Validação de 22/12.** |
| 5.16 | Onde se atende o WhatsApp | "2.441 respostas pelo Zapp" | atendimento real no Whaticket (22/12) | **22/12.** |
| 5.17 | Capítulo 08b publicado × fonte | publicado em 23/12 00:50, maior | fonte de 22/12 21:50 | **Publicado.** A pasta `_fonte` está atrás; o manual único também. |
| 5.18 | Pagamento a fornecedor parado? | alarme em 22/12 (`08b:1394`) | correção em 23/12: é dado de teste (`08b:1400-1405`) | **23/12.** |
| 5.19 | Vendedores CLT × PJ | folha e ponto valem para vendedor | dono, 25/10: mudar para PJ — NÃO VERIFICADO se feito (`C6:2038-2054`) | Sem confirmação. Muda Pessoas, Sentinela e Visão para o Comercial. |

---

## 6. Insights e melhorias

1. **Dizer no painel que o resumo das 8h substitui o antigo.** E pôr no painel Sistemas o próprio resumo como item vigiado: "enviado hoje às 8h? sim ou não".
2. **"Vigia do vigia".** Cada monitor mostra a idade do último sinal. Ausência de dado é alerta (o legado só alertava erro).
3. **Um aviso por causa por dia.** Regra "já avisei hoje" na área de administração (Q29/Q30). O legado perdeu o canal de e-mail por falta dela.
4. **Segundo canal para alerta crítico.** Alerta de "WhatsApp caiu" não pode sair pelo WhatsApp.
5. **Idade do dado por fonte**, ao lado de cada número.
6. **Selo "dado de teste"** enquanto o sistema dono não tiver movimento real.
7. **Bloco "Controles"** (antifraude), com os indicadores de (g.8).
8. **Bloco "Contas e vencimentos"** no painel Sistemas: fatura em aberto, cobrança recusada, uso de cota, token que vence, licenças pagas × em uso.
9. **Ranking contra a meta** no Comercial, sem prêmio enquanto a DD-55 não fechar valores.
10. **"Entregue sem faturar"** como lista no Financeiro. O dono já tinha pedido esse relatório.
11. **Gravação com 3 tipos**: interna, externa e gravada pelo fornecedor. E um estado "em cura" fora do tempo de máquina.
12. **Logística: frete cotado × frete cobrado.** O legado mostra 80% de divergência de peso.
13. **Usar a régua de atraso da DD-159** (atrasado, risco iminente, direção em 10/15/30 dias) em todos os painéis, em vez de criar outra.
14. **Horário comercial antes de medir tempo de resposta.** Sem ele o indicador nasce falso.
15. **Reaproveitar o que já existe**: saúde do Gifts (34 números), painel do barramento do Singu, relatório de produção do Fast.
16. **Notas compostas abertas em componentes** (transportadora, fornecedor, Sentinela).
17. **Agrupar "aguardando sua aprovação" por sistema.** Eram 109 itens; o teto da tela é 7.
18. **Régua única por indicador.** Antes de mostrar pipeline, margem ou confiabilidade, escolher uma das fontes em conflito de (g.6).
19. **Recorte por sistema cooperativo e por estado** no Comercial (`C5:2427-2436`).
20. **Custo dos resumos por IA**: relatórios são a última prioridade do orçamento de IA.

Como gerenciar frete e margem (pedido do dono sobre Q45–Q48) — proposta, é INFERÊNCIA:
- **Palavras:** trocar "interno × externo" por três tipos que o legado já usa: entrada (do fornecedor ou da gravadora para a Promo), saída (da Promo ao cliente) e veículo próprio. Cada um com quem paga (CIF, FOB, terceiros, próprio).
- **Dono do dado:** Loggi para todo frete; Finance para o custo pago; Champions para o frete cobrado do cliente.
- **Veículo próprio:** registrar a saída no Loggi como "transportadora interna", com pedidos levados. Custo por saída definido na área de administração.
- **Rateio:** por peso cubado, que é como as transportadoras cobram. Valor como reserva quando faltar dimensão (o catálogo tem produtos sem peso e medida). Corrida com várias entregas: dividir pelas entregas.
- **Piso de margem:** o dono escolhe um só "M". Partida sugerida: o piso de 2× já escrito no manual, com alerta abaixo dele.
- **Onde ajustar:** tudo na área de administração (Q29/Q30), com histórico de quem mudou.

---

## 7. Tarefas para outros sistemas

**Champions**
- Publicar `pedido.formalizado` com os ids do Singu.
- Entregar ranking por vendedor (dia, semana, mês) contra a meta, e clientes novos e reativados.
- Guardar o motivo de perda com os 4 valores do legado.
- Registrar custo incorrido em cancelamento, por fase.
- Fazer a comissão nascer na formalização e ler o percentual do DP.

**Finance**
- Entregar faturamento, ticket médio, inadimplência por faixa e NFs emitidas.
- Lista de "entregue sem NF de venda há mais de 3 dias".
- Registrar aprovação por alçada, origem do pedido de pagamento e motivo de falha.
- Marcar dado de teste.
- Definir o dono dos vales com o DP.

**Supply**
- Publicar `compra.emitida` e status do pedido no fornecedor.
- Fila "aguardando compra" com idade.
- Registrar economia negociada e critério do vencedor.
- Fechar a porta que permite forjar pedido de pagamento.

**Estoki**
- Carregar os ids do pedido no lote e publicar `triagem.ok`.
- Registrar liberação parcial e reprovação com motivo.

**Fast**
- Criar tempo de preparação e tempo por peça por técnica, e capacidade por máquina.
- Criar motivo da perda (as 5 causas do painel).
- Registrar a primeira peça (aprovada ou reprovada, com motivo).
- Consertar o relatório de produção.

**Design**
- Publicar contador de rodadas de layout por O.S.
- Mandar o id do pedido na O.S.

**Gifts**
- Gravar o markup oficial num só lugar.
- Mandar o contato no orçamento.
- Abrir a leitura da saúde do sistema (34 números).
- Entregar prazo por técnica e peso e medida dos produtos.

**Loggi**
- Entregar entregas paradas, risco de atraso em dias úteis, pontualidade contra a data combinada e total ou parcial.
- Assumir o registro do veículo próprio e guardar o log de cotação.
- Conferir fatura × cotação (peso).
- Carregar transportadoras e tabelas reais; marcar seed.

**Lalamove**
- Publicar saldo da conta e corridas acima de R$ 150 com aprovação.
- Marcar seed.

**Singu**
- Registrar compras e orçamentos por evento; aplicar as definições de carteira de 06/12.
- Unificar a régua de "negócio em jogo".

**Zapp**
- Escolher um só mecanismo de "cliente respondeu" e ligar.
- Cadastrar o horário comercial antes de medir prazo de resposta.
- Entregar saúde das instâncias e minutos sem mensagem.
- Entregar os alertas do Promo 360 (DD-42).

**Hello**
- Subir o despachante e publicar `ligacao.registrada`.
- Receber as 5 linhas que estão no Bitrix.
- Definir o aviso de gravação.

**DP V3**
- Carregar os colaboradores reais e remover os fictícios da contagem.
- Entregar departamento e chefe de cada colaborador.
- Termo de ciência assinado por colaborador.
- Vale: pedido, pendente, pago.
- Marcar quem está em teletrabalho.

**Sentinela**
- Relatório só na tela, com permissão.
- Decidir com o jurídico a captura de digitação antes de herdar.

**Visão**
- Dizer quantas câmeras enxergam cada posto.
- Definir o prazo de guarda.
- Ler os colaboradores do DP.

**Fator X**
- Informar orçamento e consumo de IA por sistema.

**Todos**
- Avisar a própria falha de rotina à TI.
- Entrada assinada em tudo que move dinheiro, NF ou pedido (RB-004).
- Liberar credencial só de leitura para o Promo 360.

**Coordenação do manual**
- Atualizar DD-08, RB-152 e DEC-16 para apontar o Promo 360.
- Acertar a pasta `_fonte`, que está atrás do publicado.

---

## 8. Lido

Ver a seção 10, no fim.

---

## 9. Complementos das fatias entregues por último

Estas notas chegaram depois da primeira redação. Onde corrigem algo acima, **vale o que está aqui**.
Siglas novas: `ANX` = `anexos/BITRIX24-AUTOMACOES-E-KANBANS.md`; `V6` = `fontes/V6-SERVIDOR-BITRIX.md`; `RES` / `VAL` = `fontes/bx2/ROBOS/ROBOS-RESUMO.md` / `fontes/bx2/VALIDACAO-TELAS.md`; `C9-A`, `C9-B` = `fontes/C9-A.md`, `fontes/C9-B.md`; `MUD-Ex` / `MUD-Fx` = `fontes/MUDANCAS-Ex.md` / `-Fx.md`; `V5A` = `fontes/V5-ACERVO.md`; `K2`, `K4`, `K5`, `k4/…`, `k5/…` = análises das conversas com IA em `fontes/` (nomes exatos nas notas CONVERSAS); `P:nn:linha` = painel nn do Promo 360 em `/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/`.

### 9.1 Kanbans e etapas — detalhe (complementa a tabela b)

Três dispositivos se repetem em todas as áreas do desenho do dono (INFERÊNCIA do leitor, com base em `ANX:350`, `ANX:276`, `ANX:593`):
1. Fila por prioridade: **Programado / Urgente / Diário**.
2. Semáforo de prazo: **Normal / Risco de atraso / Atrasado**.
3. Coluna separada de **Pendências**.

| Área | Quadro | Etapas em ordem | Evidência |
|---|---|---|---|
| Pedido | "Visão 360º \| Pedidos" (funil 42; vazio, é a jornada desenhada) | Planejamento Compras → Cotação → Pedido comprado → Em separação no fornecedor → Em produção no fornecedor → Transporte externo → Armazenado aguardando manuseio → Em triagem → Pendência/Troca → Armazenado aguardando gravação → Gravação interna → Gravação terceirizada → Manuseio → Expedição → Entregue | `ANX:81` |
| Item | "Visão 360º \| Item" (funil 1722; vazio) | Pedido emitido → Cotação → Comprado → Transporte externo → Transporte interno → Triagem → Fabricação → Armazenado → Gravação interna → Gravação externa → Manuseio → Expedição → Transporte cliente → Entregue → Pendência | `ANX:82` |
| Comercial | Orçamento (11 etapas) | Solicitações → Fazendo → Solicitação de layout → Revisão de layout → Correção de layout → Revisão do PDF → Enviar ao cliente → Negociação → Follow-up → Aprovado / Perdemos | `ANX:182` |
| Comercial | Emissão de pedido (funil 30) | Validar dados → Análise cadastral 1ª venda → Aprovado Financeiro → Desagrupar itens / Reprovado Financeiro | `ANX:74` |
| Artes | Criação (coordenação) | Aguardando fila → Fila → Prioridades → Em criação → Correção → Aprovação do coordenador → Aprovado → Enviado ao vendedor → Aprovado pelo cliente | `ANX:189` |
| Artes | Mockup por item | Pendente → Em criação → Aguardando aprovação → Aprovado / Reprovado | `ANX:195` |
| Compras | Ordem de compra, pronta-entrega | Ordem → Pedido automático → Semi-automático → Pedido realizado, aguardando pagamento → Pagamento realizado → Enviar pagamento → Pagamento validado pelo fornecedor | `ANX:263` |
| Compras | Acompanhamento, fabricado | Pedido enviado → **Produção prazo normal → Risco de atraso → Atrasada** → Aprovação da peça piloto → Finalizado parcial → Finalizado total → Pagamento restante → Liberado para coleta | `ANX:276` |
| Compras | Homologação | Validar → Receita → Escavador → Financeira → Street View → Comentários → Reclame Aqui → Visita presencial → Validado / Risco de fraude | `ANX:274` |
| Estoque | Recebimento | Remessa entrada → Separação → Conferência → Divergência → Enviado à triagem → Pedido parcial → Armazenagem | `ANX:349` |
| Estoque | Triagem de itens | Programada → Urgente → Diária → Em triagem → Repescagem → Relatório final → Conserto interno → Aprovadas / Reprovadas | `ANX:350` |
| Estoque | Liberação para gravação | Liberação total → Liberação parcial → Aprovação | `ANX:370` |
| Estoque | Inventário (vazio) | Planejado → 1ª, 2ª e 3ª contagem → Divergência → Ajustado → Concluído | `ANX:367` |
| Gravação | Planejamento por técnica | Criar agendamento → Material agendado → Gravação urgente → Gravação diária → Em gravação → Aprovação da peça piloto → Material finalizado → Material coletado | `ANX:426` |
| Gravação | Estúdio (máquina) | Material agendado → Urgente → Diária → Em gravação → Peça piloto → Finalizado → **Registro de perdas** (em parte dos funis) → Coletado | `ANX:427`; `ANX:477-481` |
| Manuseio | 10 times | Fila → Diário → Em manuseio → Peça piloto → Finalizado → Registro de perdas → Liberado → Contagem → Coletado. "O manuseio nunca recebeu cartão no Bitrix." | `ANX:557`; `ANX:541` |
| Logística | Acompanhamento | Coletado → Em trânsito normal → **Risco de atraso → Atrasado** → Entregue → Finalizada | `ANX:593` |
| Logística | Corrida urbana | Solicitação → Agrupar pedidos → Cotação → Encontrando motorista → Taxa de urgência → A caminho → Trocar motorista → Coletado → Entregue → Pagamento | `ANX:595` |
| Expedição | Saídas | Liberado → Contagem → Agrupar itens → Presente do comprador → Relatório final → NF e etiquetas → Conferência final → Box → Coletado | `ANX:597` |
| Expedição | Coletas | **Futura → Diária → Atrasada** → Coletado. 16 boxes de saída. | `ANX:598`; `ANX:599` |

Máquinas nomeadas nos funis (base para "capacidade", é desenho): fiber laser 4; laser CO2 2; laser UV 1; silk têxtil 9; silk plano 5; silk rotativo 5; tampografia 4; hot stamping 1; prensa térmica 11; silk decalque 1 (`ANX:417-468`).

Tamanho real da automação: 457 funis lidos; 3.227 etapas; só 246 etapas com automação; 107 funis com robô e 350 sem. **Sem nenhum robô**: centro de custos, férias, folha, jornada, manuseio, armazenagem, inventário, conciliação, gestão de notas, patrimônio (`RES:9-21`; `RES:89-169`). O legado avisava por chat (71 mensagens e 44 grupos criados por robô), quase nunca por tarefa formal (`RES:23`).

Tarefas — o único dado "vivo" de quem faz o quê no legado (`ANX:908-922`): desde 01/10, 107 tarefas, 87 concluídas, 17 atrasadas; "mediana de 0 dias para concluir". Quem mais delega: Coordenação de Gravação e Diretor, para vendedores. Uma tarefa recorrente "MANDAR VENDAS" gerou de 10/2021 a 10/2024 e parou: era um relatório manual de vendas (`ANX:919`).

Papéis de gestão que os robôs reconhecem (cargos): Diretor; Diretora Financeira; coordenações de Arte-Criação, Arte-Final, Tecnologia e Processos, Gravação, Logística, Expedição-Entrada, Triagem e Compras; analistas de Compras e Financeiro (`VAL:88`). INFERÊNCIA: é a lista de partida para a "visão por gestor" (Q49) e para quem entra na administração (Q50). No Bitrix não havia separação real de visão por cargo: "só 3 papéis no CRM" (`VAL:87`).

### 9.2 O desenho do dono que nunca saiu do papel (planilhas do servidor)

| Item | Regra (texto do material) | Efeito no Promo 360 | Evidência |
|---|---|---|---|
| Régua de prazo | "Prestes a vencer (2 dias antes) → Hoje → Vencido (+1 dia, alerta ao coordenador) → Atrasado (+2, coordenador + diretor) → Risco iminente (+3, coordenador + diretor)" | A direção entra a partir de +2 dias. Use estas 5 palavras nos painéis. | `V6:83` (A-13) |
| Faturamento | "Quem dispara o faturamento é o Closer no pós-venda, depois da entrega." A carga sai com NF de remessa. | "Vendido", "entregue" e "faturado" são três datas. Pesa na data de corte do faturamento (Q26). | `V6:71` (A-01) |
| Prazo do pedido | A Logística "define a DATA-LIMITE DE DESPACHO" e todos trabalham para cumpri-la; "a maioria dos pedidos é para evento". | A data operacional de referência é a **data-limite de despacho**. "Data do evento" não existe como campo. | `V6:82` (A-12) |
| Metas do Closer | "R$ 400 mil/mês e 30 pedidos/mês"; prêmio de dia acima de R$ 100 mil; rotina 07:45 vídeo, 08:30 alinhamento, 1h30 de prospecção, 17:00 atualizar CRM. | Valores iniciais de meta para a área de administração (Q30). | `V6:75` (A-05) |
| Motivo de perda | Lista do dono: "Valor, Prazo, Atendimento, Desistiu da compra". Nasce no pipeline do Closer. | Nasce no **Champions**, não no Gifts. Hoje a lista do Champions é diferente e não é obrigatória. | `V6:73` (A-03); `ANX:1217` |
| Pagamento | "Processo para impossibilitar o mesmo pagamento mais de uma vez." Auditoria antes de pagar gravação terceirizada e frete (pela cotação). | Indicadores de controle (g.8). | `V6:76-77` |
| Manuseio | "START/STOP com hora"; perdas com motivo e foto. | É o desenho do tempo real de execução. | `V6:79` (A-09) |
| Pendências | Lista padrão de causas: falta no fornecedor, defeito da importadora, do fabricante e da gravação; "motivos de transporte interno (8 tipos)". | Taxonomia pronta de "causa do atraso". A planilha não foi lida. | `V6:84` (A-14) |
| Logística | Aviso por etapa ao vendedor, ao cliente e ao diretor; "nota de 1 a 10 do frete dada pelo coordenador". | Indicador de qualidade do frete. | `V6:81` (A-11) |
| Segurança | "Login com 2 fatores, login restrito a IP, proibir download." | Coerente com "nada sai do sistema". | `V6:86` (A-16) |
| NF de transporte | "NF de transporte com valor 1/4" — "não publicar sem validar com o dono e o contador". | **Ponto legal novo** (fiscal) para a seção 4. | `V6:81`; `ANX:637` |

### 9.3 Fraude de vendas forjadas (outubro de 2026) e travas

**O material diz:**
- "Em out/2026 houve fraude de vendas forjadas." O relato do caso está numa conversa do Acervo-IA de 26/10/2026, **fora das fontes lidas**. Não há, nas fontes lidas, valor, número de vendas nem o mecanismo (`V5A:35`; `V5A:48`; `MUD-E3:15`).
- Linha do tempo: descoberta na sexta 23/10; senha do WhatsApp trocada no domingo 25/10; e-mail e Bitrix só na segunda 26/10, à mão; senha nova repassada por WhatsApp (`k5/G5:28`; `k5/G5:44`).
- Causa registrada: "comissão antecipada como causa da fraude → já tratada no manual (DD-31, 3 travas)". A DD-31 segue na lista de decisões em conflito (`k5/G5:51`; `MUD-F3:72`).
- Lição 1: "comissão só depois do título pago". O dono decidiu depois regra diferente (comissão na formalização, firme em 15 dias — RN-02). "Como a D10 é mais recente e é decisão expressa dele, ela vale. Mesmo assim, ele precisa saber que as duas existem" (`V5A:35`).
- Lição 2: "o aceite só vale se vier do contato cadastrado" → RN-24 (só e-mail corporativo) (`V5A:53`).
- Travas criadas no legado: aprovação de todo pedido pelo Financeiro no Painel Financeiro (desde out/2026); status de venda "Ativa / Cancelada / **Fake** com motivo" (29/10); "restrição do analista no dashboard" (29/10) (`V5A:52-53`; `k5/G1b:30`).
- Furos ainda abertos: a proposta ainda traz a cláusula que diz que o WhatsApp vale (`V5A:53`); papel revogado continua valendo no Finance; o DP não revoga acesso (`K5:55`); nenhum caminho de pagamento cumpre as regras de 06/12 (alçada R$ 5.000, PIX só em chave validada, 24 h + vídeo na troca de chave) (`fontes/BRIEF-V1.2.md:12`).
- Casos vizinhos achados em revisão de código: "vendedor se premiar com R$ 999.999" (corrigido); autoaprovação de desconto pelo vendedor (corrigida) (`k2/A:19`; `k2/C2:49`).

**O Promo 360 não tem nenhum indicador de fraude.** A palavra "fraude" não aparece em nenhum dos 13 painéis (notas PAINEIS).

INFERÊNCIA — o que o caso pede ao painel, além da lista de (g.8):
1. Vendas marcadas "Fake" ou canceladas, por vendedor e motivo.
2. Comissão ou prêmio provisionado sobre venda depois cancelada.
3. Pedido formalizado sem e-mail de contato cadastrado.
4. Pedido sem aprovação do Financeiro.
5. Acessos ativos de pessoa desligada e tempo entre desligamento e revogação.
6. Venda abaixo de 2× o custo sem aprovação.

### 9.4 Compra e triagem — números (complementa a tabela d)

| Tema | O que o material diz | Situação | Evidência |
|---|---|---|---|
| Tolerância da conferência pedido × recebimento × nota | quantidade ±3%; preço unitário ±R$ 0,50; total ±R$ 50; prazo +2 dias (só registra atraso) | **proposta, não decidida** (DD-136). O painel Compras já usa estes números como "do manual" (`P:05:23`). | `C9-A:398-404` |
| Alçada da solicitação de compra | R$ 2.500 / R$ 10.000 / R$ 50.000 | proposta | `C9-A:390-412` |
| Pesos da nota do fornecedor | 30 / 25 / 20 / 15 / 10 | proposta (DD-137) | `C9-A:390-412` |
| Reprovação | "Toda reprovação abre ocorrência numerada, quarentena e pagamento retido" (RN-34). Fornecedor responde em 24 h úteis → coordenador → 48 h diretor. | regra | `V5A:66` |
| Prática do dono | "Compra-se 102; 1 com defeito → 101 seguem e o defeito vira crédito." | conflita com RN-34 (quarentena em toda reprovação) | `k4/C:52` |
| Fórmula da triagem | "defeitos = soma das 4 reprovações; aprovados = comprado − defeitos; completar gravação = comprado − aprovados" | fórmula pronta; o BizProc tem defeito | `ANX:383` |
| Meta de triagem | divergência ≤ 2% ao mês | meta | `V5A:66` |
| Conferência de recebimento | compara volumes recebidos × a caminho; falta → "motorista retido aguardando autorização"; igual → "100% auditado" | regra do Bitrix | `ANX:628` |
| Conferência de expedição | "enviada < pedido → não lacre a caixa, recontagem"; ≥ pedido → "liberado para faturamento" | regra do Bitrix | `ANX:632` |
| Sobra real por faixa | 2024: +5% (até 100 peças), +3,3% (100–499), +2% (500 ou mais). 2025: +4%, +2%, +2%. | medido na planilha | `C9-B:262-278` |
| Perda no código × regra | perda de 5% no código × 2% na regra | conflito | `MUD-E11:148-153` |

### 9.5 Linha de base real do negócio (planilha de Ordens de Compra, 2024–2025)

É o único histórico medido. Serve para calibrar metas e limites (Q23–Q25) e previsões (Q36).

| Medida | Valor | Evidência |
|---|---|---|
| Volume | 130 a 200 pedidos e 250 a 400 itens por mês | `C9-B:178-203` |
| Sazonalidade | 35% a 67% dos itens são "evento" | `C9-B:178-203` |
| Venda → entrega marcada | mediana de 14,5 a 16 dias corridos (10,5 a 12 úteis); 75% até 21 dias; 90% até 25 | `C9-B:280-298` |
| Gravadora externa, envio → retirada | mediana de 3 dias úteis; 90% em 7 a 10 dias úteis | `C9-B:280-298` |
| Rede de gravadoras | cerca de 87 por ano; as 5 maiores fazem 60% dos itens | `C9-B:300-328` |
| Corridas urbanas | 7.740 corridas; cerca de 400 por mês e R$ 30 mil por mês; média de R$ 80; pelo menos 89% pedidas fora de sistema; cerca de 52% entre terceiros | `C9-B:370-386` |
| Vendas no painel da VPS | cerca de 3.281 vendas, 1.278 NFs e 2.960 pagamentos | `K5:13` |
| Compras no painel da VPS | cerca de 3.350 itens, 777 aguardando compra (25/11) | `K4:9` |

Atenção: a data de entrega da planilha é a **marcada**, não a confirmada (`C9-B:280-298`).

### 9.6 Frete e margem — o que mais apareceu (complementa Q45–Q48)

| Pergunta | Achado novo | Evidência |
|---|---|---|
| Q45 | No Bitrix a regra está escrita: "XBZ → Interno São Paulo/SP (Lalamove)"; "SPOT sem esse local → Externo pela transportadora contratada". **"Interno" = corrida dentro de São Paulo; "Externo" = transportadora.** Nos funis da jornada há "Transporte externo", "Transporte interno" e "Transporte cliente". | `ANX:301`; `ANX:82` |
| Q45 | Na NF, os robôs gravam "frete PRÓPRIO" quando não há transportadora. A modalidade "próprio = 3" existe. | `ANX:732`; `08b:626` |
| Q46 | O Loggi já tem a tabela `fretes_internos` no código, sem dado. Recomendação das fontes: tabela e regras de frete no Loggi. O "frete interno" real é motorista pago por PIX em texto livre. | `fontes/V4-DADOS.md:52`; notas CONVERSAS |
| Q47 | O piso "venda ≥ 2× o custo" **está em uso** desde 23/11: aviso aos vendedores no painel de vendas e checagem no Painel Financeiro, com exceção para kit. "O financeiro pode recusar." Veio da equipe, não é decisão formal do dono. Finance e Champions não têm. | `K2:46`; `K5:71`; `k5/G1a2:35` |
| Q47 | INFERÊNCIA do leitor: 2× o custo = margem bruta de 50% sobre o preço. | notas CONVERSAS |
| Q48 | Três critérios em uso ao mesmo tempo: partes **iguais** na planilha (gravou R$ 16,7066666666667); proporcional ao **valor** no painel e no manual (frete de saída); **peso** na recomendação da engenharia (DD-112, "sem fonte do dono"). Recomendação escrita: "Dono: escolher uma regra única (por valor ou por peso) para entrada e saída", com cálculo em centavos. | `k4/F1:46`; `V5A:62`; `MUD-E16:24` |
| Política de frete | 05/11/2026, Diretoria Financeira: "até R$ 2.999,99 FOB; até R$ 4.999,99 CIF até R$ 150; até R$ 9.999,99 CIF até R$ 250; acima, grátis; entrega única". Existe só no sistema de orçamentos antigo. | `k4/F2:30` |
| Valor da nota para frete | "valor ÷ 4 (manual)" — ponto fiscal a validar. | `ANX:637` |

Correção da minha inferência da seção 1.1 (Q48): o material tem **valor** como prática registrada no frete de saída e **peso** só como recomendação da engenharia. Continua sendo decisão do dono.
Indicador sugerido pelo material: "frete subsidiado acima do teto por pedido" (R$ 150 / R$ 250).

### 9.7 Onde o código diverge da regra do dono (afeta limites de alerta)

| Assunto | No código | Regra do dono | Evidência |
|---|---|---|---|
| Vale | 40% | 30% (RN-15) | `MUD-E11:148-153` |
| Desconto | 5% | 15% (RN-04) × alçada 10% (DD-150) | `MUD-E11:148-153` |
| Prazo do lead | 8 h | 1 h útil (RN-06). O Promo 360 propõe 15 min para cliente sem resposta. | `MUD-E14:19` |
| Perda na gravação | 5% | 2% (RN-13) | `MUD-E11:148-153` |
| Rodízio de carteira | 250 | 100 | `MUD-E14:23` |
| Validade da proposta | 30 dias | 7 dias (RN-05); PDF diz 15 | `MUD-E14:23`; `V6:113` |
| Comissão | nasce quando a venda é ganha | nasce na formalização (RN-02) | `MUD-E3:43` |

Sem dono único: metas têm 6 ou mais cópias; comissão está em Champions e Singu; centro de custo em 4 lugares; feriados em 4; departamentos são 27 no Bitrix, 23 ou 24 na taxonomia e 11 no DP. Não há chave comum de pessoa. Singu e DP não têm porta de leitura nem fila de eventos (notas N8N-VALID, achado 5; `MUD-E8:29`). Isso trava a Q49 (por pessoa, por posto, por departamento).

### 9.8 Pessoas, Sentinela e Visão — o que mais apareceu

- Parecer jurídico da própria empresa (29/10/2026): "keylogger permanente e leitura sistemática de conversas dificilmente se justificam" (`k5/G5:25`; `k5/G5:41`). INFERÊNCIA: o painel Sentinela só deve mostrar agregados de tempo, domínio e ociosidade, e só de quem assinou o termo.
- Faltam termo de ciência, encarregado de dados, relatório de impacto e base legal para a biometria facial, inclusive de visitantes (`k5/G5:25-27`).
- Sentinela, Visão e DP têm cada um seu cadastro, ponto e produtividade, "sem dono decidido" (`k5/G5:37`). Sobre a fala do dono "essa informação já vem do DP V3": o material mostra que **ainda não vem** — o DP está isolado dos outros sistemas.
- O Bitrix tinha um avaliador de ligações por IA ("ruim ≤ 30, boa ≥ 80"), manual (`ANX:104`). É nota composta.
- Contradições internas dos painéis do Promo 360 (INFERÊNCIA do leitor PAINEIS): "nunca para onde a pessoa foi" (`P:10:136`) × "onde esteve quando fora do setor" (`P:12:57`); sistema atrasado em 1 min (`P:01:153`) × 5 min (`P:13:87`) × 15 min (`P:01:195`); capacidade em 10 dias úteis (`P:07:16`) × 5 (`P:07:75`).

### 9.9 Mais lições de falha

- Rotina diária de verificação de saúde rodou 83 vezes em 6 meses; 78 pararam no limite de uso; nenhuma entregou relatório útil. "Ninguém percebeu por 6 meses" (`k5/G5:33`). Outra leitura do mesmo material diz que 122 a 266 execuções avisaram falhas no celular do dono e "nada foi corrigido"; "alerta diário virou ruído" (`k4/F2:27`). As duas apontam para o mesmo defeito: **alerta sem dono e sem prazo**.
- Cotação de frete por um provedor ficou 5 meses com erro de acesso, em 59 relatórios (`k4/F2:27`).
- "Leads" do Bitrix eram ligações: 473 de 474; 19.265 parados em "Não designado". Contar lead do Bitrix como demanda é erro (`ANX:35`; `ANX:47`).
- Alerta que nunca rodou: o prazo da fila de orçamento é manual e "nada o dispara" (`ANX:223`).
- "Automação que roda mas não entrega": os 54 BizProc apagados deixam os cartões nascerem vazios (`RES:29`).
- Status do pedido diverge entre o cartão-mãe e o estúdio por defeito de regra (`ANX:490-518`).
- Envio gravado como "enviado" sem enviar (Fuxico) (`MUD-E11:9-10`).
- Levantamento de extravios disse "nenhum"; depois apareceram 2 e "1 frete parado há 430 dias" (notas CONVERSAS, l.69).
- Cópia da XBZ parada desde 04/12 e WhatsApp desde 05/12 17:36, sem aviso (`C9-A:374-380`).
- Conferência de 23/12 do n8n: 312 fluxos, 143 ativos. Dois motores da XBZ com erro recorrente (8 em 28 e 6 em 17 execuções), causa não verificada. Dois catálogos da XBZ gravados em paralelo, um no banco da VPS (`08b:1414-1449`).

### 9.10 Contradições adicionais

| Assunto | Lado A | Lado B | Mais recente |
|---|---|---|---|
| Comissão | lição da fraude: "só depois do título pago" | RN-02: na formalização, firme em 15 dias | **RN-02** (26/11). DD-31 ainda em conflito. |
| Tolerância de recebimento | painel Compras cita ±3%, ±R$ 0,50, ±R$ 50 como "do manual" (`P:05:23`) | o material diz "NÃO decididas" (`C9-A:398-404`) | Pendente (DD-136). |
| Faixas de inadimplência | painel Financeiro: 1–15, 16–30, 31–60, 61–90, mais de 90 (`P:04:23`) | legado: 1–30, 31–60, 61–90, mais de 90 (`08b:146`) | Promo 360. A faixa 1–15 casa com "inadimplência a partir de 15 dias". |
| Motivo de perda | painel: Gifts "por dedução" | material: Champions (`V6:73`; `ANX:1217`) | **Champions.** |
| Reprovação na triagem | RN-34: quarentena em toda reprovação | prática do dono: o defeito vira crédito e o resto segue | Sem decisão (liga com DD-129). |
| Onde mora o piso de margem | Finance, na liberação de crédito | Champions, no fechamento | Sem decisão (`k5/G1a2:35`). |
| Fontes dos painéis | "promo-tarefas" aparece como fonte em 4 painéis; "Design" não aparece em nenhum | revisões de layout nascem no Design | Corrigir a fonte nos painéis. |
| Estado dos sistemas | Lalamove em três versões de estado nas fontes | — | Vale a revisão final de 06/12 (`MUD-F1` a `F4`). |

---

## 10. Lido

### 10.1 Lido por mim, direto

| Arquivo | Linhas | Como |
|---|---|---|
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 46 | inteiro |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 249 | inteiro |
| `capitulos/08-BITRIX24-DE-PARA.md` | 161 | inteiro |
| `capitulos/08b-N8N-AUTOMACOES.md` | 1.449 | linhas 1–152, 542–820, 1221–1449 por mim; o resto pelo leitor CAP08B |
| `anexos/COBERTURA-DAS-FONTES.md` | 562 | inteiro |
| `anexos/PLANO-CORRENTE-COMPRA-TRIAGEM.md` | 69 | inteiro |
| `anexos/PLANO-COMPRAS-E-ORCAMENTOS-NO-SINGU.md` | 130 | inteiro |
| `anexos/FICHA-TECNICA-DESIGN-FAST.md` | 176 | inteiro |
| `anexos/AUDITORIA-N8N-FINANCEIRO-21-FLUXOS.md` | 49 | inteiro |
| `anexos/AUDITORIA-N8N-CRM-BITRIX-24-FLUXOS.md` | 50 | inteiro |
| `anexos/AUDITORIA-N8N-LOGISTICA-30-FLUXOS.md` | 60 | inteiro |
| `anexos/PLANO-TELEFONE-HELLO-WHATSAPP-ZAPP.md` | 635 | inteiro |
| `/home/joaquim_ataides/projetos/Promo_Ecossistema/_fonte/LEIAME.md` | 46 | inteiro |

Aviso: o capítulo 08b **mudou durante a análise** (gravado às 09:35 de 23/12; passou de 1.407 para 1.449 linhas, com a seção 8B.24 nova). Li o trecho novo. As linhas citadas das partes antigas não mudaram de posição (o acréscimo foi no fim).

### 10.2 Lido por leitores auxiliares (cada um gravou notas com `arquivo:linha`)

| Fatia | Arquivos | Linhas | Como | Notas |
|---|---|---|---|---|
| Capítulo 08b, inventário | 1 | 789 (linhas 153–541 e 821–1220) | faixas inteiras | `notas-CAP08B-INVENTARIO.md` |
| Cobertura C1–C4 (servidor) | 4 | 4.064 | inteiros | `notas-COB-SERVIDOR.md` |
| Cobertura C5 | 1 + 11 partes | 3.471 + 3.618 | C5 inteiro; partes por diferença (são cópia do C5) | `notas-COB-C5.md` |
| Cobertura C6 | 1 + 4 partes | 2.927 + 2.733 | C6 inteiro; partes conferidas por `diff` (idênticas) | `notas-COB-C6.md` |
| C8, C9, C10, MUDANCAS E1–E17 e F1–F4, regras de pagamento | 36 | 5.523 | inteiros | `notas-C8-C10-MUD.md` |
| Linha do tempo do Bitrix, automação de tarefas, plano RB, falhas FA | 5 | 4.844 | inteiros | `notas-BX-TEMPO.md` |
| Kanbans e robôs do Bitrix (anexo de automações, BX-B1 a B3, V6, robôs, roteiros, campos, acessos) | ver nota abaixo | ver nota abaixo | inteiros, em blocos | `notas-BX-KANBANS.md` |
| n8n (N1–N5, e13) e validações V1–V5, briefs | 29 | 4.492 | inteiros | `notas-N8N-VALID.md` |
| Conversas com IA (análises K e parciais k2, k4, k5) | 30 | 4.644 | inteiros | `notas-CONVERSAS.md` |
| Fichas por técnica e fontes de técnicas | 16 | 5.696 | 7 inteiros (3.203 linhas); 9 fragmentos por comparação automática com a ficha | `notas-TECNICAS.md` |
| Canal de dezembro: contas, cotas, XBZ, Singu, e o LEDGER | 16 + LEDGER | cerca de 1.950 + LEDGER 3.953 | documentos inteiros; LEDGER lido em parte (ver 10.3) | `notas-CANAL-LEDGER.md` |
| Canal de dezembro: retrato, desligar o Bitrix, Hello, pagar fornecedor, mapa e validação das 47 ligações, WhatsApp, diário, teste de dialeto, n8n desligados A–D, contexto do Zapp | 15 + 3 cabeçalhos | 2.382 + 25 | inteiros | `notas-CANAL-DOCS.md` |
| Os 13 painéis do Promo 360 | 13 | 2.672 | inteiros | `notas-PAINEIS.md` |

Pasta das notas: `/home/joaquim_ataides/projetos/_tmp/claude/promo360-E/` (13 arquivos de notas, cerca de 8.700 linhas).

**Total aproximado:** cerca de 195 arquivos e 50 mil linhas lidos de ponta a ponta, mais cerca de 9 mil linhas conferidas por comparação automática (cópias). A soma exata depende da fatia de kanbans, abaixo.

Atualização da fatia de kanbans (relatório final chegou depois): 10 arquivos inteiros, 6.163 linhas (anexo de automações 2.145; `BX-B1` 1.845; `e13/bitrix-robos` 530; roteiro-lista 460; `BX-B2` 371; `BX-B3` 292; `ROBOS-RESUMO` 237; `V6` 157; `VALIDACAO-TELAS` 96; roteiro 30). Por amostra: `BX-B1-anexo-campos.md` e `bx2/ACESSOS-TELAS.md` (7.017 linhas, cerca de 550 lidas mais buscas; as matrizes de permissão por funil não foram lidas). Dos 128 arquivos `ROBOS-*.md`: 2 inteiros, 6 por leitura sem as repetições (são cópias do mesmo molde) e 120 só por título, totais e buscas. As notas finais têm 1.767 linhas; a parte após a linha 1.207 (`BX-B1` e a consolidação) **não foi lida por mim** — entra aqui só pelo resumo abaixo.

Achados do relatório final dessa fatia, não conferidos por mim nas notas:
- A única mensagem automática direta ao Diretor era o prazo de cancelamento de NF, 20 h após a emissão; "Nenhum roda por agenda", 0 gatilhos (`ANX:13`; `fontes/e13/bitrix-robos.md:370`).
- "Nenhum dado de SPA migra"; 57 SPAs vazias; 314 de 456 funis sem item; margem tem 0 campos; data do evento tem 0 campos, só a marca "MATERIAL / EVENTO = SIM" (`ANX:24`; `fontes/BX-B1.md:1829-1831`).
- O prazo de entrega (14, 21, 28, 35, 45 dias) conta da aprovação do pedido e do layout. A data-limite de despacho não existe no Loggi nem no Estoki (`fontes/BX-B1.md:1557`; `:1620`).
- Frete: além de interno × externo, o legado separa entrada (fornecedores) × saída (clientes) × corrida. Não há veículo próprio no desenho: só transportadora, motorista de aplicativo e terceirizado. Reforça a Q46.
- Campos que faltam nos donos: Design sem fila de arte, sem os 4 marcos de horário e sem motivo de correção; Fast com a técnica fundida (laser/uv/serigrafia); Estoki sem tempo parado por setor e com painel de perda de dado fixo; Supply marca toda compra como `material` e marca pagamento como pago sozinho (`fontes/BX-B1.md:1282-1322`; `:1417`).
- Já existem painéis nos donos, para reaproveitar: `DashboardExecutivo` no Finance, `useDashboardMetrics` no Loggi, `FeriasInsights` no DP.
- Contradição: o desenho do dono escalava ao diretor em +2 e +3 dias × "avisos só no painel". Task Score com pontos e remuneração variável pelo Task Gifts × "sem placar" (Q41), não decidido (`fontes/BX-B1.md:1820`).
- Zapp e Hello ainda mandam lead para o Bitrix, não para o Champions (`fontes/BX-B1.md:1736`).

Nota anterior, mantida para registro: quando fechei a primeira versão, o leitor dessa fatia ainda não tinha entregue o relatório final. As notas dele já cobriam, com leitura declarada como inteira: o anexo de automações e kanbans (2.145 linhas), `BX-B2` (371), `BX-B3` (292), `V6-SERVIDOR-BITRIX` (157), `ROBOS-RESUMO` (237), `VALIDACAO-TELAS` (96), `e13/bitrix-robos` (530), dois roteiros (30 e 460) e estava em `BX-B1`. Usei só o que estava gravado. A contagem final desta fatia é **não verificada**.

### 10.3 O que não foi lido, ou foi lido em parte, e por quê

| Item | Situação | Por quê |
|---|---|---|
| `ECOSSISTEMA/fontes/` inteira | A tarefa dizia "~27 mil linhas". A pasta tem 335 arquivos e **98.808 linhas** contando planilhas e arquivos de dados. Foram lidos os textos listados em 10.2. | Divergência de tamanho. Arquivos `.csv` e `.json` (exportações do Bitrix e do n8n) não foram lidos linha a linha; entram só pelo que os relatórios dizem deles. |
| `anexos/LEDGER-ANTIPERDA-PRS.md` (3.953 linhas) | lido em parte (cerca de um terço, os blocos por sistema com impacto em indicador) | É lista de PRs; o resto é prova de cobertura. |
| Relato da fraude de out/2026 | **não lido** | Está no Acervo-IA, fora da pasta da tarefa (`conversas/claude/…/2026-10-26_vendedora-com-vendas-forjadas…`). |
| Fórmulas dos 7 cartões do Metabase | **não lidas** | Não estão em nenhum arquivo da pasta. Ficam dentro do Metabase. |
| Texto das 3 travas da DD-31 | não lido | Está no capítulo de decisões do manual, fora da minha frente. |
| Planilhas do dono no servidor (prazos de tarefas, tipos de pendência, motivos de transporte interno, metas, auditorias) | não lidas | Só os resumos (`V6`). Há cópias citadas em `/home/joaquim_ataides/projetos/_tmp/claude/manual/validacao/srv/`. |
| Lista dos 25 status de compra do painel da VPS | não encontrada | A fonte cita a contagem, não a lista. |
| `_fonte/` (fora o LEIAME) | não lido | É só a geração do manual; o publicado é mais novo (ver 5.17). |
| Banco, n8n, Bitrix, internet | não consultados | Regra da tarefa. |
| Originais do Acervo-IA resumidos em C1–C6 | não lidos | Li os relatórios de cobertura, não os originais. Os estados [CONSTRUÍDO] etc. vêm deles, sem conferência em código. |

### 10.4 Segredos e pendências de higiene (sem valores)

- Há segredo em fluxos do n8n (cerca de 226 de 305), descrito sem valor em `capitulos/08b-N8N-AUTOMACOES.md` (seções 8B.20 e 8B.24.1).
- Há fragmentos de endereço com token em `anexos/BITRIX24-LINHA-DO-TEMPO.md` (linhas 1028, 1845, 1861, 1873, 2108) e campos de folha na 1357.
- Há segredo descrito em `fontes/V6-SERVIDOR-BITRIX.md`, `fontes/COB-C3.md` e `fontes/COB-C4.md` (mais de 30 documentos do servidor com chave ou senha em texto aberto; só os caminhos).
- Há segredo em repositório público de dois sistemas, segundo a validação de 22/12.
- Um leitor relatou cópia acidental de arquivo de credenciais em `/home/joaquim_ataides/projetos/_tmp/claude/manual/validacao/srv/H7/`. Não foi aberto nem tocado. Fica para o coordenador avisar o dono.
- Ficou um rascunho duplicado em `/home/joaquim_ataides/projetos/_tmp/claude/promo360-E/notas-CONVERSAS.md.raw-bak`. Não apaguei (regra de não excluir).
