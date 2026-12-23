# Frente C — Decisões, regras e estado real (análise do manual do ecossistema para o Promo 360)

Data: 23/12/2026. Somente leitura. Nenhum banco, serviço externo ou internet foi usado.

**Como ler**
- "O material diz" = está escrito no manual, com `arquivo:linha`. "Inferência" = conclusão minha, marcada.
- "Não encontrado" = não está no material lido.
- Datas: o manual é um retrato de 06 a 22/12/2026. O estado de hoje não foi conferido ao vivo (regra C21-08 do dono: estado só vale conferido ao vivo — DDD:29).
- Segredos: há segredo em arquivos citados pelo manual (ver seção 8). Nenhum valor foi copiado.

**Abreviações das fontes** (todas em `/home/joaquim_ataides/projetos/Promo_Ecossistema/ECOSSISTEMA/`)

| Sigla | Arquivo |
|---|---|
| MD | `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` |
| C02 | `capitulos/02-FONTES-DA-VERDADE.md` |
| C09 | `capitulos/09-ESTADO-REAL-E-PLANO.md` |
| C10 | `capitulos/10-DECISOES-E-GLOSSARIO.md` |
| B | `capitulos/B-MATRIZ-DE-INTEGRACOES.md` |
| RN | `anexos/REGRAS-DE-NEGOCIO.md` (R1 a R208, versão de 22/12) |
| PG | `anexos/PERGUNTAS-REGRAS-NEGOCIO-13-12.md` |
| DDD | `anexos/CANAL-CLAUDE-21-12-DECISOES-DO-DONO.md` |
| REG | `anexos/CANAL-CLAUDE-21-12-REGISTRO.md` |
| DT | `anexos/CANAL-CLAUDE-21-12-DIARIO-DAS-TAREFAS.md` |
| MF | `anexos/CANAL-CLAUDE-21-12-MUDANCAS-FORA-DE-REPOSITORIO.md` |
| RPF | `anexos/REGRAS-PAGAMENTO-FORNECEDOR.md` |
| CC | `anexos/CONSULTA-AO-CONTADOR.md` |
| FA | `anexos/FALHAS-E-LACUNAS-DA-ARQUITETURA.md` |
| VM | `anexos/VALIDACAO-MALHA-EVENTOS.md` |
| E13 | `anexos/ESTADO-ECOSSISTEMA-13-12.md` |
| AE | `anexos/ANDAMENTO-EXECUCAO.md` |
| P100 | `anexos/PLANO-100-ETAPAS.md` |
| PRB | `anexos/PLANO-REPLICACAO-BITRIX.md` |
| GOAL | `anexos/GOAL-SUBSTITUICAO-BITRIX24.md` |
| AUD | `anexos/AUDITORIA-DUPLICACAO-DADOS.md` |
| D20 | `anexos/DIARIO-2026-12-20-BARRAMENTO-EM-PRODUCAO.md` |
| D21 | `anexos/DIARIO-2026-12-21-PAGAMENTO-SEM-BITRIX-ESTADO-REAL.md` |
| REC | `anexos/RECADOS-ENTRE-AGENTES.md` |
| SPL | `anexos/SENHAS-POR-LIGACAO.md` |
| M19 | `anexos/REGISTRO-DE-MUDANCAS-1.9.md` |

---

## 1. Respostas a perguntas em aberto

### 1.1 Perguntas da seção 5 do MD

| Pergunta | Resposta do material | Evidência | Situação |
|---|---|---|---|
| **Q48** rateio do frete | **Respondida pelo dono.** Por peso para frete de transportadora. Por valor só quando o frete é cobrado do cliente como percentual. Decidida em 13/12. O plano técnico aceita só `valor` ou `peso` (não existe "quantidade"); sem peso por item, cai em valor. Frete de carga com vários pedidos: rateia entre os pedidos pelo valor de venda | DD-112 C10:229; R167 RN:275; PG:139; P100:1004-1007, 1016-1020 | **Fechar a Q48.** Tirar "quantidade" das opções |
| **Q47** piso de margem | **Respondida em boa parte.** Venda abaixo de 2× o custo gera aviso, não bloqueio. Markup oficial: custo × 2,15. O vendedor não vê custo; a margem aparece só ao Coordenador Comercial. No plano técnico, o piso e a ação (bloqueia ou alerta) ficam em `configuracoes_margem` do Finance, como decisão do dono (etapa E067) | DD-150 C10:68; DD-56 C10:111; R55 RN:98; R67 RN:113; P100:1003-1004; FA:101, FA:133 | Propor 2× o custo como valor inicial. O painel lê o piso do Finance, não cria limite próprio (inferência) |
| **Q45** frete externo × interno | **Parcial.** O material não fala em veículo próprio. "Interno" no manual = corrida urbana em São Paulo pela Lalamove (fornecedor ↔ gravadora ↔ Promo). "Externo" = transportadora. Os dois são pagos a terceiros. O Loggi tem a tabela `fretes_internos`, separada de entregas e cotações, com 0 linhas | DD-12 C10:19; PRB:192; B:218; E13:739 | O termo tem dois sentidos. Levar ao dono com as duas alternativas |
| **Q46** dono do frete interno | **Parcial.** Se "interno" = corrida entre endereços: Loggi decide e cota, Lalamove executa (R162). Se = veículo próprio: não encontrado dono. Candidato: Loggi (tabela `fretes_internos` já existe). Despesa pequena de operação vai ao Finance (teto R$ 150) | R162 RN:270; R165 RN:273; E13:739; PRB:201 | Inferência: Loggi. O MD:233 diz "nenhum sistema registra"; a tabela existe, vazia |
| **Q23** Estoque | **Parcial.** Tempos máximos já decididos: recebimento 4 h, triagem 8 h, expedição 24 h, estoque sem pedido 30 dias. Aceite de volume em 15 min. Volume sumido: 24 h para achar. Baixa por perda até R$ 500. Lacuna: a triagem do Estoki não grava quantidades aprovadas e reprovadas (FA-30) | DEC-13 C10:178; R153 RN:253; R157 RN:260; R160 RN:263; R154 RN:254; P100:1152 | Confirma "tempo parado por etapa". "Reprovação na triagem" não tem dado hoje |
| **Q24** Gravação | **Parcial.** Primeira peça com foto em toda O.S., em 4 h úteis; reprovação com motivo. Perda acima de 2% é reposta. O.S. entra na fila no mesmo dia útil da triagem. Fast aceita ou devolve em 4 h e agenda em 1 dia útil. Manuseio 8 h. "Causa do erro" e "tempo padrão por ordem": não encontrado (`loss_category` existe só nos tipos, sem tabela) | R138 RN:230; R142-R145 RN:234-237; C10:384; PRB:223 | Dois campos do painel não existem no Fast |
| **Q25** Logística | **Parcial.** Não há prazo fixo de entrega: vale a promessa de cada pedido (DD-154). Data-limite de despacho em 1 dia útil. Risco de entrega = previsão da transportadora depois da data prometida. Envio parado = 48 h sem evento. Contestar avaria ou entrega: 15 dias corridos; extravio: 90 dias. Loggi em produção: 0 linhas | DD-154 C10:72; R170 RN:278; PRB:253; P100:1180; B:568; E13:739 | As três réguas têm definição; não têm dado |
| **Q27** Sentinela e Visão | **Pouco.** Visão: 6 câmeras, cerca de 130 GB por dia; prazo de guarda sem número (sugestão 30 dias); nenhuma ligação com outros sistemas e não lê o DP. Câmera no acesso a banheiro: nada instalado sem parecer. Biometria facial sem base legal e processada no exterior; coletor do Sentinela não confere o termo de ciência (FA-08). Estado real dos dois: não medido em 13/12 nem em 20/12 | DD-82 C10:153; DD-83 C10:154; FA:91; B:105, 252 | Estado real: não encontrado |
| **Q28** Sistemas | **Bem servida.** Limites já escritos: fila parada 30 min; rotina parada 45 min; mesmo incidente por 7 dias vira tarefa; backup com teste de restauração; divergência repositório × banco diária. Matéria-prima: migrations pendentes, último deploy bom, fila "aguardando o dono", filas com mensagens paradas | P100:1458-1468, 1414, 1345; C09:375; AE:184, 191, 232, 261 | Ver seção 6 |
| **Q36** Previsões | **Não encontrado** como regra. Insumo: título só ganha vencimento na entrega completa; Finance já tem telas de previsão e DRE; Singu tem `vw_forecast_mensal`, que devolvia vazio | P100:862; E13:368; AE:268 | Aberta |
| **Q40** Produtividade | **Parcial.** Base comum já regulada: tarefas com prazo (31 regras, DD-159), toques de cadência, metas do orçamento. Task Gifts só dá pontos. O Singu constrói pontuação própria de vendedor (risco de duas fontes) | DD-159 C10:77; DD-84 C10:160; PRB:327; AE:264 | Método: não encontrado |
| **Q41** Comparação entre pessoas | **Há precedente do dono.** Ranking ao vivo mostra posição e valor "sem o nome do vendedor (o nome só no resultado final)". Vendedor nunca vê a carteira do colega | DD-55 PG:80; R40 RN:75 | Usar o precedente como padrão (inferência) |
| **Q42** Cruzamento | **Parcial.** As regras de conduta que o cruzamento checaria (celular pessoal, pausa por setor, outro andar) esperam o dono confirmar a lista e entram no termo de ciência. Trilha "tarefas": 0 tarefas em todos os sistemas com o motor | DD-81 C10:152; PG:162; D20:26, 320 | Sem dado hoje |
| **Q50** Quem entra na administração | **Parcial.** TI não vê dado de negócio (só "quebrar o vidro"). Acessos nascem na Central de Acessos do DP V3 ("o DP manda, os sistemas obedecem"). Exportar desligado até para a diretoria. Margem só para o Coordenador Comercial | DD-96 C10:193; DD-99 C10:197; DD-97 C10:194; DD-150 C10:68 | Ver contradição 5.3 |

### 1.2 Seção 6 do MD ("Não verificado")

| Item | Resposta | Evidência |
|---|---|---|
| Onde nasce o **motivo de perda** | **No Champions, não no Gifts.** Obrigatório desde 07/12 (RB-042). Lista fechada: Valor, Prazo, Atendimento, Desistiu da compra. Campos `sales.loss_reason` e `quotes.rejection_reason`. Ainda há perda sem motivo (rejeição sem campo, PR aberta em 10/12) | PRB:37, 129; AE:9, 162; C09:261; P100:375 |
| Onde nascem as **revisões de layout** | Estados no Gifts (solicitação, revisão, correção). Motivo de correção (6 motivos) e 4 marcos de data e hora no **Design**. Contagem de revisões: não encontrado | PRB:123, 162; P100:1210 |
| **Data do evento do cliente** | **Não existe como campo.** Só há "material de evento" marcado na compra | PRB:173 |
| Desfecho "sem decisão" | Regra do dono: todo orçamento termina aprovado, declinado com motivo, ou recusado por falta de resposta. Status oficial e métricas ficam no Champions | R63 RN:106; DD-147 C10:65; DT:164, 174 |
| Campos no Fast, Sentinela, Visão | Fast: sem primeira peça registrada e sem perdas por evento; causa do erro sem tabela. Sentinela e Visão: não medidos | E13:769; PRB:223 |
| Custo de hospedagem e de IA | Vercel pausou todos os projetos 3 vezes por orçamento (14, 15 e 17/12). Supabase Pro US$ 25/mês por projeto (caso Fast). IA: créditos em tokens geridos pelo Fator X, chave por sistema; valor não encontrado | DT:1583; E13:540; DD-156 C10:74 |
| Câmeras por posto | Só o total: 6. Por posto: não encontrado | C10:153 |
| Limites iniciais "são propostas" | Vários têm fonte no manual: ver seção 2.3 | — |
| Documento só no disco | Ordem do dono de 21/12: "não deixe nada local" | REG:3; DT:1780 |

### 1.3 Seção 4 do MD ("Pontos legais")

| Ponto | O material diz | Evidência |
|---|---|---|
| Termo de ciência | Nenhum monitoramento de colaborador é ligado antes de todos assinarem o termo (RN-36). Trava de ativação [A CONSTRUIR]. Entra no roteiro de entrada em uso de cada sistema. O coletor do Sentinela hoje não confere o termo | `capitulos/A-CATALOGO-DE-SISTEMAS.md:2001, 2096`; C09:114; FA:91 |
| RN-36 tem dois sentidos | Também é a regra "tudo fica registrado, sem apagar". O MD usa o sentido do termo; o manual confirma os dois | C10:193; B:72; PRB:377 |
| Reconhecimento facial | Biometria facial no Visão sem base legal e processada no exterior. Funções de comparação e detecção de rosto existem no código | FA:91; DT:1525 |
| Tempo fora do setor / banheiro | Pendência jurídica. Nada é instalado nem medido antes de parecer escrito (LGPD e trabalhista) | DD-83 C10:154; PG:164 |
| Guarda de vídeo | Falta fixar os dias. Até lá, nada é apagado | DD-82 C10:153 |
| Guarda de dados | Tudo guardado para sempre, auditável. Encarregado: Joaquim. Pedido de exclusão vira registro para decisão humana. Falta parecer jurídico por escrito | DD-155 C10:73; R9 RN:28 |
| Interações | Nunca são apagadas. WhatsApp, e-mail, voz e SMS ficam no Singu para sempre. Limpeza de 730 dias do Zapp desligada | DD-45 C10:35; R17 RN:44; DDD:38; C09:369 |
| Ligações gravadas | Guardadas para sempre. Parecer jurídico para gravar e resumir: não encontrado | DD-101 C10:46 |
| Perfil comportamental do contato | Só para o vendedor da carteira e o Coordenador Comercial | R24 RN:51 |
| Salário e CPF | Proposta técnica do DP: "nunca CPF/salário para fora" (não é decisão do dono) | AUD:165-166 |
| Captura de tela | Sentinela faz leitura de print por IA fora do Fator X (dado pessoal saindo) | FA:122 |
| Motivo do atestado | Não encontrado. Atestado hoje "é só um tipo de falta" no DP | PRB:310 |
| Cobrança fora do expediente | Serviço: 7h às 21h. Marketing: segunda a sexta, 8h às 18h | R201 RN:338 |
| Avaria no transporte | Plano usa 15 dias (avaria e entrega) e 90 dias (extravio). Prazos da lei: não encontrado | P100:1180 |
| Impostos | Ver 1.4. Consulta ao contador pronta e **não enviada** | CC:3 |

### 1.4 Impostos e empresas do grupo (perguntas c e d)

| Ponto | O material diz | Evidência |
|---|---|---|
| Quantas empresas | **3 empresas emissoras**: Brasil Marcas, João Batista e Joaquim Ataides. Cadastro no Finance (tabela `empresas`) | R4 RN:23; DD-17 C10:21; C02:24 |
| Nomes divergem | O diário de 21/12 chama as outras duas de "João Rosa" e "Joaquim Rosa". O Bitrix lista 4 emitentes. Grafia oficial: NÃO VERIFICADA. Há duas tabelas `empresas` (DP e Finance) | DT:1763; D20:294; C10:21; PRB:467; AUD:158 |
| Papel de cada empresa | "Ainda está sendo arquitetado". Hoje: compra sai pela Brasil Marcas (SP); pagamento e faturamento por outra empresa (Roraima) | GOAL:78; D20:294; R182 RN:302 |
| Risco conhecido | Fatura por Roraima e despacha por São Paulo. Já houve mercadoria retida | R182 RN:302; CC:18 |
| **Regime tributário** | **Não encontrado.** É item a enviar ao contador ("o regime tributário de cada uma das três empresas"). Único indício: funil "Simples" na auditoria de saídas | CC:115; PRB:262 |
| ICMS-ST, DIFAL, IBS/CBS | "Vistos caso a caso, fora do sistema". Tabela de imposto por empresa × estado × cliente × modo: vazia | CC:64, 72-80; DD-106 C10:223 |
| Simples remessa | Dois modos fiscais: remessa + nota de venda até 3 dias após a entrega; ou venda na saída. O vendedor escolhe, campo obrigatório. Remessa sai sempre pela Brasil Marcas | R175 RN:291; R74; FA:100 |
| Nota de remessa com 1/4 do valor | Proibida sem parecer. Já está em uso ("um painel interno calcula") | R177 RN:293; CC:43; C09:448 |
| Venda à ordem | Terceiro modo, só depois do aval do contador. Gera duas notas em dois CNPJs para um pedido | R176 RN:292; DD-26 C10:290 |
| Quem emite a nota hoje | O Painel Financeiro da VPS (legado, n8n + Bling com 3 contas). Emissão desligada no Finance novo. "Emitida" só vale com autorização da SEFAZ | C09:101; B:304, 437; DT:725; R178 RN:294 |
| Estado do cadastro | Finance tem 1 empresa, fictícia (CNPJ de zeros). Supply tem a Brasil Marcas desde 21/12 | D21:45, 57; RN:404; D20:300 |

**Inferência para o painel:** precisa de visão consolidada **e** por empresa emissora em Financeiro, Rentabilidade e Impostos. O recorte "por empresa do grupo" não existe nos três níveis do Promo 360 (MD:23). Venda à ordem não pode somar duas vezes. O painel de impostos não tem regra para calcular: só pode mostrar o que o Finance registrar.

---

## 2. Regras e decisões que o painel precisa obedecer

### 2.1 Regras de desenho (obrigam ou proíbem)

| Nº | O que manda | Efeito no Promo 360 | Evidência |
|---|---|---|---|
| DD-07, DD-97, R8 | Nenhuma informação sai do sistema. Exportar desligado para todos, **inclusive a diretoria**, salvo exceção escrita com prazo | Sem exportar, baixar, imprimir ou "copiar tudo" em nenhum painel, nem para o master | C10:17; C10:194; RN:27 |
| DD-96, R10 | TI não vê dado de negócio. Emergência com prazo, motivo e aviso ao dono | Quem administra o painel tecnicamente não vê dinheiro, salário nem conversas | C10:193; RN:29 |
| DD-99 | Acessos nascem na Central de Acessos do DP V3 | Usuário do painel deveria nascer no DP (ver 5.3) | C10:197 |
| DD-150 | Vendedor não vê custo. Margem só ao Coordenador Comercial | Painel Rentabilidade nunca liberado a perfil de vendedor | C10:68 |
| DD-95, R40 | Vendedor só vê a própria carteira | Nível "colaborador" não mostra dado de colega | RN:75 |
| DD-55 | Ranking sem nome até o resultado final | Padrão para comparação entre pessoas | PG:80 |
| DD-03, DD-42, DD-80 | Toda comunicação automática sai pelo Zapp. "Cada sistema gera, o Zapp entrega" | O Promo 360 gera o alerta; o Zapp entrega. Sem conexão própria de WhatsApp | C10:13, 32, 146; B:785 |
| DD-155, R9 | Guardar tudo, para sempre, com quem fez, quando e como | Registro de acesso do painel é permanente e não se apaga | C10:73; RN:28 |
| RN-36 | Monitoramento só depois do termo assinado por todos | Sentinela e Visão ficam cinza até lá (já previsto no MD) | `A-CATALOGO-DE-SISTEMAS.md:2001, 2096` |
| DD-83 | Sem câmera nem medição em acesso a banheiro | Já previsto no Q43 | C10:154 |
| DD-41, R32 | Vocabulário: ativo / ex-cliente / prospect. "Inativo" não se usa. Ativo = comprou nos últimos 6 meses | Trocar "inativos" no painel Comercial | C10:31; C10:403; RN:67 |
| DD-17 | 3 empresas; cadastro no Finance | Recorte por empresa lê do Finance | C10:21 |
| DD-90, R11 | Legado não é consertado; segue até o corte | Reforça "ler só os sistemas novos" | RN:30 |
| DD-158 | "Regra 01: automatizar o máximo" | Nada de digitação no painel | C10:76 |
| C21-08 | Estado só conta se conferido ao vivo | Reforça "origem e hora do dado" em cada número | DDD:29 |

### 2.2 Regra de consumo de dado (pergunta g)

Fonte principal: C02:122-140 (padrão de leitura) e P100 (desenho técnico).

**O que obriga**
1. Ler pela **API de leitura do dono**, com credencial própria e só de leitura, uma por sistema, trocável (C02:125; P100:660).
2. Ou manter **espelho só-leitura alimentado só por evento do dono**, com número único e versão em cada evento (C02:126-131).
3. **Conferência toda noite**: compara contagem e amostra com o dono e corrige a diferença (C02:126-131; P100:784).
4. Dono fora do ar: o espelho segue, com o aviso **"dados de HH:MM"** (C02:132).
5. O espelho guarda **só os campos necessários**. Nada de CPF ou telefone se não usa (C02:126-131; P100:428).
6. Mudança de campo só com versão de contrato (C02:126-131).
7. **Totais e indicadores não são cadastro**: quem publica é o dono do documento (C02:134).
8. Correção sempre no dono: botão **"abrir no…"** (C02:135).
9. Arquivos ficam no dono; o painel guarda o link (C02:136).
10. Cada ligação tem senha própria (quem envia → quem recebe). O valor só o dono digita (SPL:3).
11. Toda leitura do DP fica registrada com o nome do sistema que leu (P100:436).
12. Somar no banco do dono, não na tela: leitura corta em 1.000 linhas (AE:273-274).

**O que proíbe**
- Guardar a chave de administrador de outro sistema (C02:125). Contraexemplo marcado como defeito: Sentinela copia tabela inteira com chave de administrador (C02:96).
- Chamada direta fora do kit de eventos (P100:256).
- Usar ID do Bitrix como chave (C02:137; P100:648).
- Copiar CPF, salário ou dado bancário (P100:428).
- Tela de criar, editar ou apagar dado de outro dono (P100:796) — bate com o Q4.
- Consultar banco de produção direto: a própria CI derrubou o Singu por excesso de conexões em 09/12 (AE:258, 270).

**O que falta para o Promo 360 cumprir (inferência sobre o material)**
- O painel **não está** na lista fechada de 12 leitores autorizados (P100:272). Precisa entrar.
- Precisa ser cadastrado como destino em cada emissor **antes** de querer histórico: evento publicado sem destino "nunca é entregue, nem retroativamente" (P100:292). Remédio: reenvio de janela (P100:243).
- Pré-requisito aberto: Singu e DP não tinham fila nem API de leitura; Gifts não publica evento de produto (C02:126; B:242, 646). A porta planejada do DP entrega só 8 campos cadastrais: **sem ponto, falta, atestado ou atraso** (P100:428, 440, 600).

### 2.3 Números de regra → fonte → painel (pergunta b)

| Regra | Número | Fonte | Painel |
|---|---|---|---|
| **Comercial** | | | |
| Meta por vendedor | R$ 400 mil por mês (confirmado em 22/12) | R65 RN:108 | Comercial, Visão geral |
| Conversão | acima de 30% | DD-84 C10:160; R65 | Comercial |
| Ciclo do orçamento | 5 a 7 dias | DD-84; R65 | Comercial |
| Montar orçamento | 4 / 24 / 48 h por prioridade | R51 RN:94 | Comercial |
| Validade do orçamento | 7 dias | R53 RN:96 | Comercial ("sem decisão") |
| Cadência padrão | 4 h, 24 h, 48 h, 5º e 7º dia útil | R62 RN:105; DD-151 C10:69 | Comercial, Comunicação |
| Finais do orçamento | aprovado, declinado com motivo, recusado por falta de resposta | R63 RN:106 | Comercial |
| Layout | 8 h úteis; revisão 2 h; vendedor responde 4 h | R64 RN:107 | Comercial |
| Desconto | até 10% sozinho; acima, Coordenador, sem teto; aprovar em 2 h | R54 RN:97; DD-150 | Comercial, Rentabilidade |
| Lead | distribuir em 1 h útil; 1º contato em mais 1 h | R38 RN:73 | Comercial, Comunicação |
| Lead parado | volta à fila em 15 dias; alerta no 10º | R39 RN:74 | Comercial |
| Carteira | 20 protegidas por 6 meses; avisos a 90/60/30/15 dias; 100 empresas por semana; sem contato: aviso em 7 dias, volta em 15 | R33-R36 RN:68-71 | Comercial |
| Formalização | sempre por e-mail; lembrete em 24 h | R72-R73 RN:123-124 | Comercial |
| **Rentabilidade** | | | |
| Preço | custo × 2,15 | R55 RN:98; DD-56 | Rentabilidade |
| Aviso de margem | abaixo de 2× o custo (aviso, não bloqueio) | R67 RN:113; DD-150 | Rentabilidade, Comercial |
| Gravação | preço da gravadora × 2,15; piso R$ 1,50 por peça | R68 RN:114 | Rentabilidade |
| Preço de fornecedor velho | sem conferência há mais de 60 dias trava o fechamento | R69 RN:115 | Compras, Rentabilidade |
| Comissão | 4% sobre a venda sem frete; provisória na formalização; firme 15 dias depois do pedido; estorno só em cancelamento ou devolução total | R191-R193 RN:323-325; DD-143 C10:61; DD-21 C10:24 | Rentabilidade, Financeiro |
| Comissão do SDR | 4%, uma vez, na 1ª compra | R195 RN:327 | Financeiro |
| Rateio do frete | por peso; por valor só se cobrado como % | R167 RN:275 | Rentabilidade |
| Perda aceita | 2% (3% vidro e porcelana) | R91 RN:159; R142 RN:234 | Rentabilidade, Gravação |
| **Financeiro** | | | |
| Vencido | só conta depois da entrega completa; título aguardando entrega, suspenso por ocorrência ou em acordo **não é vencido** | P100:862, 888 | Financeiro |
| Boleto | 14 dias; 3 parcelas só acima de R$ 5.000 | R80 RN:131 | Financeiro |
| Sinal | 30 / 50 / 100% para cliente novo ou ex-cliente | R76 RN:127 | Financeiro |
| Crédito | limite inicial R$ 5.000; análise em 2 h úteis; vencido há 15 dias ou mais → pagamento antecipado | R78, R86, R79 RN:129, 136, 130 | Financeiro |
| Avisos | boleto: 1 dia antes, no dia e em atraso. Segunda 7h: contas da semana. Semanal: "entregue sem faturar" | R179-R181 RN:295-297 | Financeiro |
| Nota fiscal | no mesmo dia útil do pedido completo; cancelamento em 24 h, alerta às 20 h | R184 RN:298 | Financeiro |
| Alçada de pagamento | até R$ 5.000 analista; acima, Diretora Financeira; sem teto | R114 RN:190; DD-141 C10:59 | Financeiro, Compras |
| Comprovante | em 4 h úteis | R125 RN:200 | Financeiro |
| Juros de atraso | 2% + 0,1% ao dia | P100:888 | Financeiro |
| Conciliação | tolerância R$ 1,00 × R$ 0,50 (fontes divergem; pendente) | RN:410-419; M19:12 | Financeiro |
| Negativar | só Joaquim autoriza | R186 RN:305 | Financeiro |
| **Compras** | | | |
| Alçada de compra | até R$ 2.500 sozinha; até R$ 10.000 Coordenador (4 h); até R$ 50.000 + diretor; acima, Diretora Financeira | R93-R96 RN:161-164; MF:63-72 | Compras |
| Prazos | compra e O.S. no mesmo dia útil; cotação em 8 h úteis | R90, R106 RN:158, 174 | Compras |
| Tolerâncias pedido × recebimento × nota | 3% quantidade; R$ 0,50 unitário; R$ 50 total; atraso até 2 dias só registrado | R103-R104 RN:171-172; DD-136 C10:278 | Compras, Estoque |
| Nota do fornecedor | pontualidade 30, qualidade 25, preço 20, resposta 15, flexibilidade 10; abaixo de 50 bloqueia | R27 RN:54 | Compras |
| Ocorrência | abrir em 4 h; fornecedor sem resposta 24 h → Coordenador, 48 h → diretor; 3 do mesmo produto em 90 dias = reincidência; meta de até 2% de divergência por mês | R132-R137 RN:216-224 | Compras, Estoque |
| **Estoque** | | | |
| Tempos máximos | recebimento 4 h; triagem 8 h; expedição 24 h; estoque sem pedido 30 dias | R153 RN:253; DEC-13 | Estoque |
| Custódia | aceite em 15 min; até 4 repasses; sumiço: 24 h | R157-R160 RN:260-263 | Estoque |
| **Gravação** | | | |
| Primeira peça | 4 h úteis (era 8 h) | R144 RN:236; DD-159 | Gravação |
| Fila | O.S. no mesmo dia útil da triagem; aceite 4 h; agenda 1 dia útil; manuseio 8 h | R143, R145 RN:235, 237; RN:366-393 | Gravação |
| **Logística** | | | |
| Despacho | data-limite definida em 1 dia útil; planejar coleta 4 h; expedição 24 h | R170 RN:278; RN:366-393 | Logística |
| Corrida urbana | até R$ 150 na Grande SP sem aprovação; motorista com 100 corridas ou mais | R163-R164 RN:271-272 | Logística |
| Cotação | 3 melhores opções; fatura conferida contra cotação e CT-e | R171, R174 RN:282, 285 | Logística |
| Envio parado | 48 h sem evento | P100:1180; B:568 | Logística |
| Status do pedido | Normal / Risco / Atrasado (campo do Champions) | B:626 | Visão geral, Logística |
| Reentrega | paga por quem errou | R168 RN:276 | Logística, Rentabilidade |
| **Comunicação** | | | |
| 1ª resposta no WhatsApp | 15 ou 30 min conforme a linha; amarelo 15, vermelho 30, só horário comercial | R203 RN:340; DD-93 C10:44 | Comunicação |
| Nota do atendimento | 1 a 5; atraso = passou do prazo da linha em horário útil | DD-79 C10:145 | Comunicação |
| **Pessoas** | | | |
| Vale | dia 14 ou 15; 1 por mês; até 30% do salário | R122 RN:198 | Pessoas, Financeiro |
| Feriados e horas úteis | fonte única: DP V3 | R200 RN:333 | Todos |
| Tarefa vencida | sobe ao coordenador no 1º dia e à direção no 2º | R208 RN:348 | Pessoas, todos |
| **Sistemas** | | | |
| Fila parada | 30 min → alerta à TI | P100:1458; B:71 | Sistemas |
| Rotina parada | 45 min | P100:1468 | Sistemas |
| Entrega de evento | menos de 2 min (aceite); reenvio até 32 min | P100:243, 297 | Sistemas |
| Fornecedor sem sincronizar | 2 ciclos sem atualizar; sincronia acima de 4 h; mais de 5% de erro | C09:374 | Sistemas, Compras |

Tabela completa dos 22 prazos por etapa: RN:366-393 (todos em horas úteis, DD-159).

**Sem número no manual:** "em risco" e "atrasado" não têm verbete no glossário; "margem" também não (C10, glossário). Faixas de frete e de prazo de entrega: sem número fixo, política do Coordenador Comercial (R61 RN:104; DD-153, DD-154). Meta do SDR, saldo mínimo, pesos da escolha de frete: pendentes (M19:12).

---

## 3. Dados disponíveis por painel

Marcas: [CONSTRUÍDO] existe e já passou dado real · [PARCIAL] existe pela metade ou só com dado de teste · [A CONSTRUIR] só no plano. Estado de 13 a 22/12.

| Painel | Fonte nova | O que existe | Estado | Evidência |
|---|---|---|---|---|
| **Visão geral** | Champions + todos | Jornada do pedido por etapa depende de cada sistema devolver o status ao Champions. Nenhuma etapa devolve hoje. Status por item (RB-054) não existe | [A CONSTRUIR] | C09:92-103; PRB:152; B:27-28, 123 |
| **Comercial** | Champions | Pedidos reais (231 confirmados em dez/26); motivo de perda obrigatório; cadência; metas | [PARCIAL] banco sem leitura por conector; migration de cadência pendente | DT:199; AE:9, 224 |
| | Gifts | Orçamento (nasce aqui), validade, versões, prioridade | [PARCIAL] chegada ao Champions sem teste | DT:243; E13:282 |
| | Singu | 59.833 empresas; carteira; 82% da amostra sem responsável; views de negócio devolviam vazio | [PARCIAL] | AE:257, 265, 268 |
| **Rentabilidade** | Finance (`configuracoes_margem`, custo por pedido) | Nada em produção. Custo por item e margem são etapas E067-E069 | [A CONSTRUIR] | P100:1003-1026; PRB:263 |
| **Financeiro** | Finance | 20 contas a pagar e 20 a receber de teste; 1 empresa fictícia; 0 PIX; emissão de nota desligada; nenhum banco ligado de verdade; nenhum login do Financeiro | [PARCIAL] só teste | D21:45-57; DT:725, 1730-1737; B:306 |
| | Champions → Finance | Fila de vendas parada (241 desde 07/12); nenhuma venda abre título | [PARCIAL] quebrado | AE:191; B:657-661 |
| **Compras** | Supply | 34 pedidos (último em 06/08); 255 pedidos XBZ reais espelhados; quadro Compras ligado em 21/12 com 4 regras, 0 tarefas; alçada nova | [PARCIAL] | D21:80-93; DT:1722; MF:63-76 |
| **Estoque** | Estoki | Recebe compra emitida do Supply (provado com teste). Triagem sem quantidades. Banco sem leitura | [PARCIAL] | D20:104-126; P100:1152 |
| **Gravação** | Fast | Banco fora do ar em 11-12/12, 0 backups; relatório de produção informava 33% a menos; fora do kit de eventos | [PARCIAL] estado atual não encontrado | E13:540-543; AE:274; DT:723 |
| **Logística** | Loggi, Lalamove | Loggi: produção vazia (0 entregas, 0 coletas, 0 cotações). Lalamove: 50 pedidos de demonstração; operação real no app | [A CONSTRUIR] na prática | E13:739; B:313, 722 |
| **Comunicação** | Zapp → Singu | **Dado real**: cópia a cada 3 min; 80.441 mensagens no Singu; 37.636 recebidas em 30 dias. Mas a equipe atende pelo Whaticket e "ainda responde pelo celular"; Zapp V2 "está sendo criado" | [CONSTRUÍDO] para volume; [PARCIAL] para tempo de resposta | DT:558, 1168-1174; C10:26; B:257 |
| | Hello → Singu | Ligação construída nos dois lados, destino inativo, sem dado | [PARCIAL] | DT:489, 535 |
| | Fuxico → Singu (e-mail) | 0 referências no código. Cartão só na última onda (RB-199) | [A CONSTRUIR] | B:133; PRB:345, 574 |
| **Pessoas** | DP V3 | 15-16 colaboradores que "parecem de teste"; 28 feriados; ponto com 0 lotes; DP → Zapp passa dado real (em até 1 min). Porta de leitura planejada: 8 campos cadastrais, sem ponto nem falta | [PARCIAL] | D20:165, 174; D21:103; B:352; P100:428 |
| **Sentinela** | Sentinela | Não medido. Copia cadastro com chave de administrador (defeito). Sem conferência do termo. Alertas próprios pararam em 11/08 | não encontrado | C02:96; FA:91; B:514-515 |
| **Visão** | Visão | Não medido. Nenhuma ligação; chave de IA de visão ausente em produção (pista) | não encontrado | B:252; DT:1525 |
| **Sistemas** | cada sistema | Tela do barramento no Finance; issues de falha na main; teste diário do barramento; registros de migration e deploy | [PARCIAL] espalhado, sem ponto único | AE:254; D20:123; P100:1458 |

**Chave comum:** não existe chave única de pedido, cliente, produto nem colaborador entre os sistemas. A chave de fato é o ID do Bitrix, que vai sair (C02:85; AUD:98-102, 323, 329; DT:717, 1728; FA:90, 107).

---

## 4. Gaps

### 4.1 Estado real das ligações (pergunta e)

**Frase de cada data**
- 06/12: "nenhum sistema está em produção; todos estão em implantação" (C09:3).
- 13/12: arquitetura pronta no código e desligada em produção; nenhum aviso real passou entre sistemas (E13:10).
- 21/12 (fala do dono): "nenhum dos sistemas está operante" (DDD:22).
- 21-22/12: de 38 ligações do manual, 1 funciona, 2 sem teste, 13 pela metade, 1 desligada, 17 a construir, 4 não verificadas (DT:266-272). Dos 47 eventos da malha: 1 construído, 2 sem teste, 15 parciais, 2 com defeito, 27 a construir (B:633-634).

| Grupo | Ligações | Evidência |
|---|---|---|
| **Passam dado real** | Zapp → Singu (mensagens, a cada 3 min) · DP → Zapp (colaboradores, até 1 min) · XBZ → Supply (pedidos, a cada 30 min) · Singu → Supply (espelho de fornecedores) · Champions → Finance (pedido de crédito; 160 análises eram de teste) | DT:558, 1168; D20:165; DT:1722; E13:77, 287; B:164 |
| **Construídas, só com teste ou sem dado** | Supply → Estoki (compra emitida; ciclo de 15 min) · Supply ↔ Finance (pagamento; 0 eventos reais; o primeiro real seria recusado pelo CNPJ fictício) · Hello → Singu (destino inativo) · Supply → Loggi/Singu (destinos inativos) · Gifts → Champions (orçamento, sem teste) | D20:104-126, 182-187; D21:11-12; DT:489, 739, 243 |
| **Quebradas** | Champions → Finance (venda aprovada; 241 paradas) · Champions → Gifts (status) · Zapp → Singu por encerramento (parado desde 15/12) · Singu → Finance (chave PIX; função não publicada) | AE:191; E13:285; DT:551-556; D20:184 |
| **A construir** | Tudo o que devolve etapa ao pedido: O.S., triagem, gravação, manuseio, nota autorizada, coleta, romaneio, despacho, entrega, cancelamento, alteração. 19 de 30 contratos sem produtor nem consumidor em 12/12 | VM:210-278; E13:761-777; SPL:27-68 |

**A operação real ainda roda no legado** (C09:10): 17 fluxos n8n com Bitrix ativos no dia 21/12 (DT:647); financeiro e nota no Painel Financeiro da VPS (D21:36; B:304; FA-26 C09:440); compras e frete no Painel Compras da VPS e em planilha (B:291); pagamento real por fora (69 pedidos XBZ pagos em 30 dias — D21:13, 30); atendimento no Whaticket (C10:26).

**Ordem de implantação.** Não há data em nenhum arquivo. Só ordem.
- Ordem de corte por área: Financeiro pagar → Compras → Comercial → Orçamento e arte → Logística → Triagem e estoque → Gravação → Manuseio → Financeiro receber e faturar → Telefonia → RH → TI (C09:221). Duas semanas em paralelo por área (C09:218).
- Ordem técnica de adoção de eventos e tarefas: Finance → Supply → Estoki → Fast → Loggi → Champions → Design → Singu → Gifts → DP → Zapp (P100:1110-1268).
- Em 11/12, das 100 etapas só a E021 tinha trabalho real, em parte (P100:1602).
- **Painel da diretoria estava na Onda 5** do plano antigo (C09:155, 265).

**Quais painéis acendem primeiro (inferência):** Sistemas (matéria-prima já existe) → Comunicação (volume de mensagens) → Pessoas (só cadastro) → Compras (XBZ) → Comercial mínimo. Financeiro, Rentabilidade, Logística, Estoque e Gravação abrem em cinza até o corte de cada área. Sentinela e Visão: sem estado conhecido.

### 4.2 Lista de gaps

| # | Gap | Painel atingido | Evidência |
|---|---|---|---|
| G1 | Dado real de compras, frete, gravação externa, nota e caixa está no legado, que o painel não lê (Q6) | Financeiro, Rentabilidade, Compras, Logística | FA-26 C09:440; D21:36; B:304, 291 |
| G2 | Nenhuma etapa devolve status ao Champions; não há status por item | Visão geral (jornada) | B:27-28; PRB:152 |
| G3 | Sem chave comum de pedido, cliente e colaborador; nenhum sistema lê o DP; vendedor mora em 3 cadastros | Todos; três níveis; ficha do colaborador | AUD:98-102, 147-162; FA:90, 107 |
| G4 | Regime tributário das 3 empresas não está escrito; consulta ao contador não enviada | Financeiro (impostos) | CC:3, 115 |
| G5 | Finance com 1 empresa fictícia das 3; sem recorte por empresa no painel | Financeiro, Rentabilidade | D21:45; MD:23 |
| G6 | Data do evento do cliente não existe como campo | Visão geral, Logística, Comercial ("entrega em risco") | PRB:173 |
| G7 | Frete de veículo próprio sem registro e sem dono | Rentabilidade | E13:739; PRB:192 |
| G8 | DP não entrega ponto, falta, atestado nem atraso na porta planejada | Pessoas | P100:428, 600 |
| G9 | Alerta por WhatsApp depende do gateway do Zapp, a construir ("102 etapas, 0 feitas"; porta responde 410); um número só | Alertas, resumo das 8h | B:618, 791-793; E13:289; FA:121, 178 |
| G10 | E-mail: serviço no plano grátis, bloqueado de 21 a 30/12; domínio sem SPF/DKIM para sistemas | Alertas por e-mail | DT:1638-1655; C09:377 |
| G11 | Resumos por IA: o Fator X não aceita chamada de outro sistema e lê bancos antigos | Comunicação, resumo das 8h | FA:122; B:125, 225, 254 |
| G12 | O painel não está na lista de leitores nem é destino de evento em nenhum sistema | Todos | P100:272; D20 (não encontrado) |
| G13 | "Até 1 minuto" não cabe nas rotinas atuais: 2, 3, 5, 15 e 30 min | Todos | B:257, 167, 600, 193; D20:108 |
| G14 | Dado de teste misturado com real (160 análises de crédito, 50 pedidos de demonstração, 20 contas) | Financeiro, Logística | B:164, 313, 449; D21:45 |
| G15 | Mesmo documento em vários sistemas (pedido em 9 lugares, compra em 4, entrega em 5, conversa em 6, título em 2) → soma em dobro | Todos | AUD:294-304 |
| G16 | "Zero falso": telas e relatórios mostraram zero com dado existente | Todos ("sem dado ≠ verde") | AE:265, 268, 274 |
| G17 | Triagem não grava aprovadas e reprovadas; Fast sem causa do erro | Estoque, Gravação | P100:1152; PRB:223 |
| G18 | Termo de ciência não conferido pelo coletor; biometria sem base legal | Sentinela, Visão | FA:91 |
| G19 | Hospedagem: a conta pausou todos os projetos 3 vezes em dezembro | Disponibilidade do painel | DT:1583 |
| G20 | Nenhuma etapa do plano cria o produtor de `pedido.cancelado` | Comercial, Financeiro | P100:1574 |

### 4.3 Falhas FA que atingem o Promo 360 (pergunta f)

| FA | Gravidade | Por que atinge | Evidência |
|---|---|---|---|
| FA-26 | crítica | Operação real nos painéis da VPS, banco sem backup e sem trilha | C09:440 |
| FA-34 | alta | Backup roda no computador do dono; 7 bancos sem backup; o semanal "nunca rodou sozinho" | C09:450; FA:144 |
| FA-01 | crítica | Chaves de administrador de 9 ou mais bancos em texto, sem troca comprovada (**há segredo** nos arquivos citados; não copiado) | C09:438 |
| FA-02 | alta | 26-30 repositórios públicos, entre eles todos os sistemas em uso. O repositório do Promo 360 deve nascer privado (inferência) | C09:442; REG:34 |
| FA-05 | alta | Singu legível com chave pública | C09:446 |
| FA-06 | alta | Ex-colaborador com acesso ao Finance; CPF e salário copiados com chave de administrador | C09:445 |
| FA-07, FA-13, FA-14 | — | Sem identificador único de colaborador e de cliente | FA:90, 107; C09:453 |
| FA-08 | — | Biometria e termo de ciência | FA:91 |
| FA-11 | alta | Nota de remessa com 1/4 do valor sem aval | C09:448 |
| FA-23 | — | IA fora do Fator X | FA:122 |
| FA-30 | — | Triagem sem quantidades | P100:1152 |
| FA-33 | alta | Agentes já apagaram tabela de 202 mil linhas; conectores de produção devem ser só leitura | C09:449 |
| FA-36 | — | "Pronto" sem prova | C09:456 |
| FA-53 | crítica | WhatsApp depende de 1 número, 1 servidor, 1 chave, 1 pessoa | C09:437 |

Outros riscos: VPS é servidor único, sem atualização desde 05/2025 e sem backup externo (C09:371); a rota que entrega a chave do banco segue aberta em vários conectores (MF:167); 6 conectores alterados cujo código não está em repositório nenhum (MF:135).

---

## 5. Contradições

Regra usada: vale a decisão mais recente do dono. O MD é de 23/12.

| # | MD (23/12) | Manual | Mais recente | O que fazer |
|---|---|---|---|---|
| **5.1** | Q11: Promo 360 é sistema separado; revê DD-08 e R13 (MD:27) | DD-08 (13/12): painel "No Champions (módulo Diretoria)" + `Resumo Diario Executivo` pelo Zapp (C10:87). R13 repete (RN:32). DEC-16 "painel no Champions" (C10:181). RB-152 é o cartão (PRB:269). Onda 5 (C09:155, 265) | **MD** | Atualizar o manual junto (lista 5.1-A) |
| **5.2** | Q6: banco da VPS não é lido (MD:22) | plano-D23 (26/11): banco "BrasilMarcas" da VPS vira base de relatórios; schema `analytics` (25 visões + 3 materializadas) recebe cópia dos donos; Metabase lê dele; "cópia para relatórios da diretoria" (C02:193; B:262). Metabase parado | **MD** | Registrar que o plano-D23 foi substituído. Lista 5.2-A |
| **5.3** | Q8/Q14/Q29: o master cria usuários e permissões dentro do painel (MD:24, 30, 41) | DD-99 (13/12): Central de Acessos no DP, que cria e revoga acesso em todos os sistemas em menos de 5 min; conta sem colaborador vira divergência diária (C10:197; B:623, 631; P100:576-591) | MD é mais recente, mas não cita a DD-99 | Perguntar ao dono. Recomendação: usuário nasce no DP; o painel só define quais painéis cada um vê |
| **5.4** | Q9/Q15: alertas por WhatsApp e e-mail do painel (MD:25, 31) | Toda comunicação automática sai pelo Zapp (DD-03, DD-42, DD-80) | Compatíveis | Escrever: o painel gera, o Zapp entrega |
| **5.5** | Q48 em aberto (MD:235) | DD-112 decidida em 13/12 (C10:229) | Manual | Fechar a Q48 |
| **5.6** | Q47 "não há referência" (MD:234) | Aviso abaixo de 2× o custo (DD-150; R67) | Manual | Propor 2× |
| **5.7** | Seção 6: motivo de perda atribuído ao Gifts "por dedução" (MD:246) | É do Champions (PRB:129; AE:9) | Manual (medido) | Corrigir o MD |
| **5.8** | "Clientes inativos" (MD:109; painel Comercial) | "Inativo" não se usa (DD-41; C10:403) | Manual | Trocar por ex-cliente / prospect |
| **5.9** | Metas "em branco por 3 meses" (MD:79, 110) | Dono já fixou: R$ 400 mil por vendedor, conversão > 30%, ciclo 5-7 dias (R65; DD-84) | Manual (22/12) | Preencher essas metas |
| **5.10** | Estoque: sai "parado há mais de 60 dias" (MD:138) | "Estoque sem pedido há 30 dias" já vale (DEC-13; R153) | Manual | Usar 30 dias |
| **5.11** | "Sem percentual composto" (MD:84) | Nota única do fornecedor de 0 a 100 bloqueia abaixo de 50 (R27) | Manual | Mostrar a nota com os 5 componentes abertos; não criar outra |
| **5.12** | Q3: tudo em até 1 minuto (MD:19) | Evento em até 2 min; ciclos de 15 min; conferência 1 vez por noite (P100:297, 784; D20:108) | MD | Manter a meta e mostrar a hora do dado; não prometer 1 min por painel |
| **5.13** | Alerta "sistema fora do ar há mais de 5 min" (MD:41) | Fila parada 30 min; rotina parada 45 min (P100:1458, 1468) | — | Alinhar, para não haver dois alarmes do mesmo fato |
| **5.14** | "Conta vencida há mais de 7 dias" (MD:41) | Título aguardando entrega, suspenso ou em acordo não é vencido (P100:888) | — | Somar à definição |
| **5.15** | "Cliente sem resposta há mais de 15 min" (MD:41) | Amarelo 15, vermelho 30, com escada de avisos no Zapp (DD-93) | Confirma | Alerta ao diretor depois da escada |
| **5.16** | "Entrega em risco a 2 dias do prazo" (MD:41) | Painel da VPS usa "risco de atraso 2 dias antes" (FA:131); plano usa "previsão da transportadora depois da data prometida" (PRB:253) | Confirma o número | Usar as duas condições |
| **5.17** | Resumo das 8h gerado pelo painel (MD:31) | Champions tem "briefing executivo" e relatórios por e-mail (DD-126 C10:252); Finance manda o de segunda 7h (DD-42) e um resumo executivo semanal (B:629) | — | Decidir o dono de cada resumo; evitar três |
| **5.18** | Rentabilidade liberável pelo master (MD:30) | Margem só ao Coordenador Comercial (DD-150) | Manual | Bloquear para perfil de vendedor |
| **5.19** | Q34: e-mail entra por Fuxico → Singu (MD:42) | Decidido (DD-74, 13/12), mas C02:23 ainda escreve "CONFLITO"; e o cartão está na última onda | Coerentes na decisão | Corrigir o texto do cap. 02 |

**Contradições dentro do manual**
- Nome das empresas: "João Batista / Joaquim Ataides" (RN:23) × "João Rosa / Joaquim Rosa" (DT:1763). Mais recente: RN (22/12).
- Meta mensal: "R$ 300 mil ou R$ 400 mil em aberto" (DT:834, 21/12) × R$ 400 mil confirmado (RN:108, 22/12). Vale RN.
- Rateio: decidido por peso (DD-112) × E067 ainda lista como pendente (P100:36). Vale DD-112.
- Prazo de recebimento: 14 dias (P100:862) × 21/28 dias em cenário de teste (P100:1188, 1625).
- Primeira peça: 8 h × 4 h. Vale 4 h (RN:410-419).
- Conciliação R$ 1,00 × R$ 0,50; hora extra 55% × 50%: abertas (RN:410-419).
- "Legado não é consertado" (R11) × "manter e melhorar os fluxos n8n da XBZ" (DDD:50, 21/12). A segunda é exceção mais recente.

### 5.1-A O que mais depende da DD-08 / R13 e precisa mudar junto (pergunta a)

| Onde | O que diz hoje | Evidência |
|---|---|---|
| DD-08 | Painel no Champions, módulo "Diretoria" | C10:87 |
| DEC-16 | "painel no Champions"; trava RB-043, RB-148, RB-149, RB-152 | C10:181; PRB:481 |
| R13 | "O painel da diretoria fica no Champions" | RN:32 |
| RB-152 | Cartão no Champions; pronto quando "resumo de teste chega ao diretor às 8h"; depende de RB-054 e RB-141 | PRB:269 |
| Plano de ondas | Onda 5: painel da diretoria | C09:155, 265 |
| Painel de saúde das integrações | "No Champions (módulo da DD-08)" | C09:375 |
| DD-84 | Metas "como indicadores no Champions" | C10:160 |
| Resumo diário | `Resumo Diario Executivo` do n8n vira resumo pelo Zapp, entregue pelo Champions | C10:87; PRB:576 |
| "Briefing executivo" do Champions | Usa chave de IA própria | DD-126 C10:252 |
| Matriz | "Power BI (ideia de 2025): painel da diretoria, depende da DD-08" | B:322 |
| Outros capítulos que citam DD-08 / RB-152 | `04-DEPARTAMENTOS.md` (76, 104, 547, 563, 713, 776, 1122), `05-COLABORADORES.md` (17, 56), `08b-N8N-AUTOMACOES.md` (21, 83, 118, 145, 804, 965, 1037, 1248), `A-CATALOGO-DE-SISTEMAS.md` (236, 1729, 1924), `00-CAPA-E-VISAO-GERAL.md:347`, `anexos/ORGANOGRAMA.md:78`, `anexos/planos-tarefas/PLANO-200-ETAPAS-TAREFAS.md` (72, 2760-2777, 3397) | busca por texto; linhas não lidas uma a uma |

Risco (inferência): enquanto o manual não mudar, outro agente pode construir o módulo "Diretoria" no Champions.

### 5.2-A Legado: reforça ou contradiz "ler só os sistemas novos" (pergunta h)

- **Reforça:** DD-90/R11 (legado não é consertado); "nenhum dado das SPAs migra" (C09:219-220); "nada novo nasce na VPS" (FA:179); ID do Bitrix só como ponte (C02:137); vendas e metas "sem planilha" (PRB:268).
- **Contradiz:** só o plano-D23 (26/11), anterior. Citado em C02:193, C09:264, B:262, B:357, `08b-N8N-AUTOMACOES.md` (20, 83, 145, 804, 965, 1037), `A-CATALOGO-DE-SISTEMAS.md` (29, 1707, 3077, 3093, 3095), `04-DEPARTAMENTOS.md:1205`.
- **Pesa contra, de fato:** o vazio de dado (G1). O plano manda levar as regras do Painel Financeiro da VPS para o sistema novo **antes** de desligá-lo (C09:264); a nota só sai do legado depois de 5 dias úteis em sombra (P100:965, 978).
- **DD-116** autoriza cópia só-leitura do código e do SQL dos painéis antigos (C10:233). Dá acesso às **fórmulas**, não aos dados (inferência): é o caminho para herdar as regras sem ler a VPS.
- Regras dos painéis da VPS a herdar: critérios de "entrega em risco", nota de remessa ao aprovar frete (C02:84); rankings do Painel Compras (C02:89); aviso de margem abaixo de 2× (C02:113).

---

## 6. Insights e melhorias

**O que o diretor já recebia no legado (e vai esperar continuar tendo)**

| Item | Detalhe | Evidência |
|---|---|---|
| `Resumo Diario Executivo` (n8n) | Origem do resumo das 8h. Conteúdo: não está nos arquivos lidos (está nos estudos do n8n) | C10:87; PRB:269, 576 |
| Alerta de entregas paradas | Roda às 8h | PRB:253 |
| Risco de atraso | 2 dias antes | FA:131; PRB:253 |
| Contas da semana | Segunda, 7h | R180 RN:296 |
| "Entregue sem faturar" | Semanal. Furo medido: venda entregue cerca de 7 meses sem faturar | R180; P100:990 |
| Resumo executivo semanal do Finance | Semanal | B:629 |
| PDF diário por colaborador (Sentinela V1) e alertas do Sentinela | Alertas pararam em 11/08 | B:521, 514-515 |
| Campeonato de vendas | Ranking ao vivo, prêmio do dia às 18h (9 fluxos, desligados) | PG:80 |
| Bot "assistente do diretor" | Perguntas por chat | PRB:329 |
| Rankings do Painel Compras | Quem pede compra, quem negocia desconto, fornecedores | C02:89 |
| Aviso de margem abaixo de 2× | Planilha e painel | C02:113 |
| Avisos de carteira | 90/60/30/15 dias | PRB:141 |
| 4 alertas de infraestrutura no n8n | — | B:920 |

**Indicadores e alertas que o material sugere e o Promo 360 não tem**

| # | Sugestão | Painel | Evidência |
|---|---|---|---|
| I1 | "Entregue sem faturar" como indicador fixo | Financeiro, Visão geral | R180; P100:990 |
| I2 | Leads distribuídos em 1 dia útil; % das 20 protegidas que viraram cliente; conversão por origem (linha de base de 09/03: 93,6% dos leads sem dono) | Comercial | C09:118-122 |
| I3 | Carteira sem responsável e concentração em poucas pessoas | Comercial | AE:257 |
| I4 | Perdas sem motivo; "outros" como motivo | Comercial | AE:162 |
| I5 | Nota do fornecedor com os 5 componentes; fornecedores abaixo de 50 | Compras | R27 |
| I6 | Reincidência: 3 ocorrências do mesmo produto em 90 dias; divergência do mês contra a meta de 2% | Compras, Estoque | R137 |
| I7 | Notas de fornecedor sem pedido (24 notas, R$ 162 mil) | Compras, Financeiro | P100:951 |
| I8 | Prazo de reclamação vencendo (15 e 90 dias na transportadora; 30 dias e 7 dias úteis em fornecedores). Caso real: carga de R$ 11 mil virou prejuízo por prazo perdido | Logística, Compras | P100:1180, 1498 |
| I9 | Preço de fornecedor sem conferência há mais de 60 dias | Compras, Rentabilidade | R69 |
| I10 | Comissão provisória × firme × estornada | Financeiro | R192-R193 |
| I11 | Fila "só o dono pode fazer", com idade (migrations, segredos, aprovações de alçada) | Sistemas | AE:29-140; C09:423-426 |
| I12 | Mensagens paradas por fila e idade da mais antiga; destinos cadastrados × esperados | Sistemas | AE:184, 191 |
| I13 | Migrations pendentes por sistema; último deploy bom; conector de leitura sem acesso | Sistemas | AE:232, 261, 298 |
| I14 | Cotas e contas: hospedagem, e-mail, imagens, token que vence, certificado digital (30/15/7 dias) | Sistemas | DT:1583, 1638, 999; P100:939 |
| I15 | Fornecedor sem sincronizar (Spot parou duas vezes sem ninguém ver; XBZ parou em 04/12) | Sistemas, Compras | C09:366, 374 |
| I16 | Dependência do legado por área: quanto ainda roda no Bitrix e no n8n (mede o corte) | Sistemas, Visão geral | DT:647; GOAL:105-111 |
| I17 | Adoção por sistema: logins reais × de teste; uso por ferramenta (linha de base do Bitrix: chat 91%, CRM 35%, tarefas 14%) | Sistemas | C09:124-129; D21:45 |
| I18 | Selo "teste" × "real" em cada número enquanto os bancos tiverem dado de teste | Todos | B:164; D21:45 |
| I19 | Conferência de contagem contra o dono em cada indicador (anti "zero falso") | Todos | AE:265, 274; C02:126-131 |
| I20 | Recorte por empresa emissora | Financeiro, Rentabilidade | DD-17 |
| I21 | Para cada documento, ler de um dono só e não somar as cópias (pedido, compra, entrega, conversa, título) | Todos | AUD:294-304 |

**Melhorias de desenho**
1. Fixar por escrito as definições que o glossário não tem: "em risco", "atrasado", "margem", "fechado" (= formalizado, pois meta e ranking contam na formalização — C10:24).
2. Ler os limites do sistema dono, não criar limite próprio: piso de margem no Finance (P100:1004), prazos por etapa nas 31 regras de tarefa (DD-159), tempo de resposta no Zapp (DD-93). A área de administração (Q29/Q30) passa a guardar só os limites que não têm dono.
3. Painel Comunicação pode ler **um lugar só** (interações do Singu) para WhatsApp, ligação e e-mail (C10:138-140, 213).
4. Herdar as fórmulas dos painéis da VPS pela cópia de código autorizada (DD-116), sem ler o banco.
5. Repositório do Promo 360 privado desde o início (REG:34).
6. O MD "existe só no disco": contraria "não deixe nada local" (REG:3).

---

## 7. Tarefas para outros sistemas

Uma linha cada. Nenhuma foi distribuída; são pedidos a levar ao coordenador.

**Manual do ecossistema (coordenador)**
- Registrar nova decisão que revoga a DD-08 e a R13 e reescrever DEC-16 e RB-152 (C10:87, 181; RN:32; PRB:269).
- Marcar o plano-D23 (BrasilMarcas + `analytics` + Metabase) como substituído (C02:193; B:262).
- Tirar o painel da diretoria da Onda 5 e o "módulo da DD-08" do painel de saúde (C09:155, 265, 375).
- Incluir o Promo 360 na lista de leitores autorizados e nas ligações por senha (P100:272; SPL:27).
- Corrigir "CONFLITO" do e-mail no cap. 02 (C02:23) e os nomes das 3 empresas (RN:23 × DT:1763).
- Escrever no glossário "em risco", "atrasado", "margem" e "formalizado".

**Champions**
- Publicar os eventos do pedido (criado, alterado, cancelado, status) — hoje nenhuma função publica (REC:30-33; P100:1574).
- Escoar as 241 vendas paradas para o Finance (AE:191).
- Gravar status por item e por departamento (RB-054, PRB:152).
- Criar o campo "data do evento do cliente" (PRB:173).
- Expor leitura de pedidos, orçamentos, motivo de perda, metas e comissão.
- Decidir o destino do "briefing executivo" (C10:252).

**Gifts**
- Confirmar por teste que o orçamento chega ao Champions (DT:243).
- Publicar evento de produto (C02:126) e expor prioridade, validade e versões do orçamento.

**Finance**
- Cadastrar as 3 empresas reais (D21:57; DDD seção 5 item 17).
- Fechar piso de margem, ação e rateio em `configuracoes_margem` (P100:1004).
- Entregar custo e margem por pedido e por empresa; totais somados no banco (AE:273).
- Construir "contas da semana" e "entregue sem faturar" (C09:286).
- Registrar impostos pagos e a pagar por tributo, empresa e estado, depois do parecer do contador (CC:64-80).

**Supply**
- Gravar o id do pedido do Champions em pedidos e solicitações (DT:717).
- Expor leitura de compras, ocorrências, nota do fornecedor e tolerâncias.

**Estoki**
- Gravar quantidades aprovadas e reprovadas na triagem (P100:1152).
- Publicar triagem, recebimento conferido e romaneio, com o id do pedido (E13:767-774; DT:725).

**Fast**
- Registrar primeira peça, perdas e causa do erro (E13:769; PRB:223).
- Adotar o kit de eventos e publicar gravação e manuseio concluídos (DT:723).
- Corrigir o relatório de produção que soma a menos (AE:274).

**Design**
- Publicar ciclo de layout, motivo de correção e marcos de data e hora (PRB:162).

**Loggi e Lalamove**
- Publicar despacho, entrega, coleta e frete final, por remessa (E13:775-776; DT:723).
- Definir e preencher `fretes_internos` (E13:739).
- Guardar data prometida e data-limite de despacho (PRB:194, 253).

**Singu**
- Publicar as funções de evento e a leitura de cadastro (D20:184; C02:126).
- Preencher o responsável das empresas (AE:257).
- Expor interações por canal, colaborador e contato (C10:138).

**Zapp**
- Abrir o gateway de envio para sistemas internos (E13:289; B:791-793).
- Expor tempo de 1ª resposta e nota do atendimento por linha (DD-93, DD-79).

**Hello**
- Ativar o destino Singu para as ligações (DT:489).

**Fuxico**
- Registrar cada e-mail no Singu e expor "clicou" (DD-74 C10:140; PRB:345).

**DP V3**
- Ampliar a porta de leitura: ponto, faltas, atestados, atrasos, escala, departamento (P100:428).
- Publicar eventos do colaborador a todos os sistemas e o calendário de feriados (D20:132; DT:662).
- Incluir o Promo 360 na Central de Acessos (DD-99).
- Trocar os cadastros de teste pelos colaboradores reais (D21:103).

**Fator X**
- Abrir o gateway de IA para outros sistemas, com chave e orçamento por sistema (FA:122; P100:1520).

**Sentinela e Visão**
- Conferir o termo de ciência antes de coletar (FA:91).
- Trocar a cópia com chave de administrador por leitura do DP (C02:96).
- Informar o estado real e os campos disponíveis (não encontrado).

**Dono (só ele pode)**
- Enviar a consulta ao contador, com o regime de cada empresa (CC:3, 115).
- Pedir os pareceres jurídicos: guarda permanente, biometria, câmera, gravação de ligações (C10:73, 154).
- Fixar os dias de guarda do vídeo (C10:153).
- Decidir 5.3 (usuários no DP ou no painel) e o sentido de "frete interno".

---

## 8. Lido

### 8.1 Lidos inteiros por mim

| Arquivo | Linhas |
|---|---|
| `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/BRIEF-ANALISE.md` | 47 |
| `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` | 249 |
| `capitulos/02-FONTES-DA-VERDADE.md` | 198 |
| `capitulos/09-ESTADO-REAL-E-PLANO.md` | 460 |
| `anexos/REGRAS-DE-NEGOCIO.md` | 434 |
| `anexos/PERGUNTAS-REGRAS-NEGOCIO-13-12.md` | 203 |
| `anexos/CANAL-CLAUDE-21-12-DECISOES-DO-DONO.md` | 129 |
| `anexos/CANAL-CLAUDE-21-12-REGISTRO.md` | 246 |
| `anexos/CANAL-CLAUDE-21-12-MUDANCAS-FORA-DE-REPOSITORIO.md` | 168 |
| `anexos/REGRAS-PAGAMENTO-FORNECEDOR.md` | 49 |
| `anexos/CONSULTA-AO-CONTADOR.md` | 119 |
| `anexos/VALIDACAO-MALHA-EVENTOS.md` | 285 |
| `anexos/DIARIO-2026-12-21-PAGAMENTO-SEM-BITRIX-ESTADO-REAL.md` | 125 |
| `anexos/RECADOS-ENTRE-AGENTES.md` | 50 |
| `anexos/REGISTRO-DE-MUDANCAS-1.9.md` | 12 |
| `anexos/REGISTRO-DE-MUDANCAS-1.8.md` | 3 |
| `anexos/SENHAS-POR-LIGACAO.md` (só estrutura e estado das 36 ligações; o arquivo traz nomes de variáveis, nenhum valor) | 79 |

### 8.2 Lidos inteiros por leitores auxiliares

Cada leitor declarou "lido até a última linha" e gravou notas em `/home/joaquim_ataides/projetos/_tmp/claude/promo360-C/`. Eu li as notas por seções (resumo, estado, respostas, contradições), não cada linha das notas. As citações desses arquivos vêm das notas e dos relatórios dos leitores; não reconferi cada linha no original, exceto as do capítulo 10, que conferi.

| Arquivo | Linhas | Notas |
|---|---|---|
| `capitulos/10-DECISOES-E-GLOSSARIO.md` | 480 | `notas-1-cap10-goal.md` |
| `anexos/GOAL-SUBSTITUICAO-BITRIX24.md` | 161 | `notas-1-cap10-goal.md` |
| `capitulos/B-MATRIZ-DE-INTEGRACOES.md` | 924 | `notas-2-matriz-auditoria.md` |
| `anexos/AUDITORIA-DUPLICACAO-DADOS.md` | 418 | `notas-2-matriz-auditoria.md` |
| `anexos/FALHAS-E-LACUNAS-DA-ARQUITETURA.md` | 304 | `notas-3-falhas-estado-diario20.md` |
| `anexos/ESTADO-ECOSSISTEMA-13-12.md` | 1.018 | `notas-3-falhas-estado-diario20.md` |
| `anexos/DIARIO-2026-12-20-BARRAMENTO-EM-PRODUCAO.md` | 339 | `notas-3-falhas-estado-diario20.md` |
| `anexos/PLANO-100-ETAPAS.md` | 1.662 | `notas-4-plano100-parte1.md` e `notas-5-plano100-parte2.md` |
| `anexos/ANDAMENTO-EXECUCAO.md` | 302 | `notas-6-andamento.md` (notas lidas inteiras por mim) |
| `anexos/CANAL-CLAUDE-21-12-DIARIO-DAS-TAREFAS.md` | 1.792 | `notas-7-diario-tarefas.md` |
| `anexos/PLANO-REPLICACAO-BITRIX.md` | 578 | `notas-8-replicacao-bitrix.md` |

Total: 28 arquivos, 10.834 linhas.

### 8.3 O que não deu para ler, e por quê

- **Notas 2 (matriz e auditoria):** o leitor terminou depois de eu começar a escrever. Usei o resumo, a tabela de estado e o relatório final dele; as seções de detalhe (regras, tabela de duplicação por documento, 15 contradições) não foram lidas por mim linha a linha. Vale consultar `notas-2-matriz-auditoria.md`, seção DUP.2, para "de quem ler e o que não somar".
- **Arquivos de painel** (`/home/joaquim_ataides/projetos/_docs/Promo_360/paineis/`, 13 arquivos, 2.672 linhas): não lidos inteiros. Fiz só busca por termos para cruzar com as regras.
- **Texto original das RN-01 a RN-36 e dos plano-Dxx:** fica em `~/Acervo-IA/...` (C10:5), fora da pasta pedida. Há segredos em arquivos do Acervo (C09:355); não abri.
- **Conteúdo do `Resumo Diario Executivo`:** está nos estudos do n8n (cap. 08b), fora da minha lista.
- **`anexos/TAREFAS-KANBAN-CALENDARIO.md` §3** (as 31 regras de prazo): fora da lista. Usei a tabela de 22 prazos de RN:366-393.
- **Linhas dos capítulos 04, 05, 08b e A que citam DD-08 e plano-D23:** achadas por busca; não lidas uma a uma.
- **Estado de hoje (23/12):** não conferido. Nenhum banco foi consultado, por regra do brief.

**Segredos:** há segredo em arquivos citados pelo manual (pasta de APIs de fornecedores no servidor, histórico de repositórios públicos, fluxos do n8n, conectores na Cloudflare — C09:355-358; MF:166; B:317). Nenhum valor foi copiado para este arquivo.
