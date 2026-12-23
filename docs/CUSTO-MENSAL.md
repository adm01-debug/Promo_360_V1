# Painel 360 — custo mensal para aprovação

Levantado em 23/12/2026. Só pesquisa e leitura: nada foi criado nem alterado em serviço nenhum.
Câmbio usado: **US$ 1 = R$ 5,6635** (dólar PTAX de venda do Banco Central de 22/12/2026; a de 23/12 ainda não tinha saído).
Os valores em R$ são a conversão direta. No cartão entram ainda IOF e a taxa do banco (percentuais NÃO VERIFICADOS).

## 1. Resumo

| Item | Opção recomendada | US$/mês | R$/mês | Observação |
|---|---|---|---|---|
| Banco de dados (Supabase) | Projeto novo dentro da organização que já é paga, tamanho "Small" | 15,00 | 84,95 | Cobrado por hora de uso; cópia de segurança diária de 7 dias incluída |
| Recebimento de eventos (Supabase) | Reserva para passar da franquia | 2,00 | 11,33 | Franquia de 2 milhões de chamadas/mês; excedente US$ 2 por milhão |
| Tela (Vercel) | Projeto novo dentro da equipe paga que já existe | 2,00 | 11,33 | Não há mensalidade por projeto; paga-se só o tempo de publicação |
| IA (resumos e explicação das previsões) | Modelo pequeno, volume provável | 2,00 | 11,33 | Cobrado pelo Fator X; conta completa no item 2.3 |
| Monitoramento de erros | Plano gratuito | 0,00 | 0,00 | 5.000 erros/mês, 1 usuário |
| Endereço do painel | Subdomínio de um domínio que a empresa já tem | 0,00 | 0,00 | Domínio novo só se o dono quiser |
| Verificações automáticas de código (GitHub) | Repositório público | 0,00 | 0,00 | Privado pode custar até ~US$ 6 (item 2.4) |
| Cópia de segurança fora do provedor | Rotina que já existe (cópia na pasta de rede) | 0,00 | 0,00 | Sem serviço novo |
| Avisos por WhatsApp e e-mail | Pelo sistema interno | 0,00 | 0,00 | Sem custo novo aqui |
| **Total recomendado** | | **21,00** | **118,93** | |

### Os três cenários

| Cenário | O que muda | US$/mês | R$/mês |
|---|---|---|---|
| **Mínimo** | Banco "Micro" (10) + tela (1) + IA modelo pequeno, volume baixo (1). Eventos dentro da franquia. | **12,00** | **67,96** |
| **Recomendado** | Banco "Small" (15) + reserva de eventos (2) + tela (2) + IA modelo pequeno, volume provável (2). | **21,00** | **118,93** |
| **Folgado** | Banco "Medium" (60) + eventos (4) + disco extra (3) + tela (5) + IA modelo intermediário, volume alto (90) + monitoramento pago (29) + repositório privado (6). | **197,00** | **1.115,71** |

Os três partem de duas condições: a organização do Supabase já é paga e a equipe da Vercel já é paga. Se uma delas não valer, veja o item 4.

## 2. Item por item

### 2.1 Banco de dados — Supabase

Como é cobrado: o plano é da organização, não do projeto. Cada projeto paga o "tamanho da máquina" por hora.

| Opção | Preço | O que tem |
|---|---|---|
| Organização gratuita | US$ 0 | 500 MB de banco, 5 GB de tráfego, 500 mil chamadas de função, 50 mil usuários, no máximo 2 projetos. Pausa depois de 1 semana sem uso. Sem cópia de segurança automática. Registro de 1 dia. |
| Pro (por organização) | US$ 25/mês | Inclui crédito de US$ 10 de máquina (cobre um projeto "Micro"). 8 GB de disco por projeto, 250 GB de tráfego, 2 milhões de chamadas de função, 100 mil usuários. Cópia diária guardada 7 dias. Nunca pausa. |
| Team (por organização) | US$ 599/mês | Igual ao Pro, com cópia de 14 dias e registro de 28 dias. Não se justifica. |
| Projeto adicional em organização Pro | Micro ~US$ 10 · Small ~US$ 15 · Medium ~US$ 60 · Large ~US$ 110 por mês | O crédito de US$ 10 é um só para a organização inteira e já é consumido pelos sistemas atuais. Projeto pausado não paga máquina. |

Excedentes: disco US$ 0,125 por GB/mês · tráfego US$ 0,09 por GB · chamadas de função US$ 2 por milhão · usuários US$ 0,00325 cada.
Recuperação "até o minuto" (PITR): US$ 100/mês para 7 dias. Não recomendo: o painel guarda cópias de indicadores, que podem ser refeitas a partir dos sistemas de origem.

**Recomendada:** projeto novo "Small" (2 GB de memória) na organização paga, US$ 15/mês. Por quê: o "Micro" (1 GB) aguenta o volume descrito, mas US$ 5 a mais dobram a memória para 270 regras de alerta rodando a cada minuto.

Qual tamanho basta: alguns milhares a poucas dezenas de milhares de eventos por dia dá menos de 1 evento por segundo, com 1 a 5 pessoas usando. O "Micro" basta para funcionar; o "Small" dá folga.

Volume de eventos na conta: 5 mil/dia = 150 mil/mês · 20 mil/dia = 600 mil/mês · 50 mil/dia = 1,5 milhão/mês. Todos cabem na franquia de 2 milhões. Reservei US$ 2 porque a franquia pode ser dividida com os outros sistemas da organização (NÃO VERIFICADO). Atenção de projeto: consultar 15 sistemas a cada minuto por função gastaria sozinho ~648 mil chamadas/mês; o desenho deve receber eventos e usar o agendador do próprio banco.

Por que não o gratuito: 500 MB enchem em poucos meses, não tem cópia de segurança, e 20 mil eventos/dia já estouram as 500 mil chamadas.

**Se crescer:** o banco guarda histórico e cresce. Estimativa: ~0,5 a 1 GB por mês se guardar todos os eventos. Os 8 GB incluídos duram de 8 a 16 meses; depois, cada 10 GB a mais custam US$ 1,25/mês. Próximo degrau de máquina: "Medium", US$ 60/mês. Guardar cada um dos 640 indicadores a cada minuto geraria ~27 milhões de linhas por mês — o desenho deve guardar só mudanças e fechamentos por hora/dia.

### 2.2 Tela — Vercel

| Opção | Preço | Observação |
|---|---|---|
| Hobby | US$ 0 | Os termos de uso dizem: só uso pessoal ou não comercial (seção 4). Não serve para a empresa. 1 pessoa, 100 publicações/dia. |
| Pro | US$ 20/mês por pessoa que publica | Inclui US$ 20 de crédito de uso. Quem só olha não paga. Projetos ilimitados. Tempo de publicação: US$ 0,007 por minuto na máquina básica. |
| Projeto novo em equipe Pro que já existe | US$ 0 de mensalidade | Paga só o tempo de publicação: ~1,5 min por publicação. 100 publicações/mês ≈ US$ 1. |
| Cloudflare Pages (alternativa) | US$ 0 | Acessos a arquivos estáticos gratuitos e ilimitados, 500 publicações/mês, 1 por vez. Não achei restrição de uso comercial (termos NÃO VERIFICADOS). |

O que uma tela Vite consome: são arquivos prontos, sem processamento no servidor. Com 1 a 5 usuários, o tráfego é desprezível. O único gasto real é o tempo de publicação.

**Recomendada:** projeto novo na equipe Pro que já existe, ~US$ 2/mês, como já decidido (Q17). Por quê: não cria mensalidade nova e usa o mesmo caminho dos outros sistemas.

Risco que o dono precisa conhecer: os registros do projeto dizem que a Vercel pausou todos os projetos 3 vezes em dezembro por limite de gasto (14, 15 e 17/12). O painel cairia junto, justamente quando serviria para avisar. A alternativa Cloudflare Pages custa US$ 0 e não depende desse limite. Trocar é decisão do dono, porque muda a Q17.

**Se crescer:** não muda com mais usuários. Sobe só se houver muitas publicações de teste por agentes (88% do gasto da equipe já foi tempo de publicação, segundo os registros). Desligar publicação de teste para ramos de agentes mantém em ~US$ 1.

### 2.3 IA — resumos e explicação das previsões

Preços por milhão de tokens (token ≈ pedaço de palavra), lidos em 23/12/2026:

| Modelo | Tipo | Entrada | Saída | Em lote (não urgente) | Cache (texto repetido) |
|---|---|---|---|---|---|
| Claude Haiku 5.5 | pequeno | US$ 0,10 | US$ 0,50 | 50% de desconto | leitura a US$ 0,01 |
| Claude Sonnet 5.6 | intermediário | US$ 2,00 | US$ 10,00 | 50% de desconto | leitura a US$ 0,10 |
| GPT-5.4-nano | pequeno | US$ 0,20 | US$ 1,25 | 50% de desconto | leitura a US$ 0,02 |
| GPT-5.4-mini | intermediário | US$ 0,75 | US$ 4,50 | 50% de desconto | leitura a US$ 0,075 |
| Gemini 3.5 Flash-Lite | pequeno | US$ 0,30 | US$ 2,50 | 50% de desconto | leitura a US$ 0,03 |
| Gemini 3.8 Flash | intermediário | US$ 0,75 até 31/12/2026; US$ 1,50 a partir de 01/01/2027 | US$ 3,75; depois US$ 7,50 | 50% de desconto | US$ 0,075 em 2026 |

Volumes usados na conta (22 dias úteis):

| Uso | Baixo | Provável | Alto |
|---|---|---|---|
| (a) Resumo diário por colaborador | 60/dia × 3.000 entrada + 300 saída | 70/dia × 5.000 + 400 | 80/dia × 10.000 + 600 |
| (b) Resumo sob demanda | 20/dia × 4.000 + 300 | 35/dia × 8.000 + 400 | 50/dia × 15.000 + 600 |
| (c) Texto de 15 previsões | 15/dia × 1.500 + 250 | 15/dia × 2.500 + 300 | 15/dia × 4.000 + 500 |
| Total de tokens no mês (entrada / saída) | 6,2 mi / 0,61 mi | 14,7 mi / 1,02 mi | 35,4 mi / 1,88 mi |

Exemplo da conta, uso (a) provável no Claude Haiku 5.5: 70 × 5.000 × 22 = 7,7 milhões de entrada × US$ 0,10 = US$ 0,77; 70 × 400 × 22 = 0,616 milhão de saída × US$ 0,50 = US$ 0,31. Total US$ 1,08.

Custo mensal por uso, em US$ (baixo / provável / alto):

| Modelo | (a) Diário | (b) Sob demanda | (c) Previsões | **Total** | Total em R$ |
|---|---|---|---|---|---|
| Claude Haiku 5.5 | 0,59 / 1,08 / 2,29 | 0,24 / 0,77 / 1,98 | 0,09 / 0,13 / 0,21 | **0,93 / 1,98 / 4,48** | 5,27 / 11,21 / 25,37 |
| GPT-5.4-nano | 1,29 / 2,31 / 4,84 | 0,52 / 1,62 / 4,12 | 0,20 / 0,29 / 0,47 | **2,01 / 4,22 / 9,44** | 11,38 / 23,90 / 53,46 |
| Gemini 3.5 Flash-Lite | 2,18 / 3,85 / 7,92 | 0,86 / 2,62 / 6,60 | 0,35 / 0,49 / 0,81 | **3,39 / 6,96 / 15,33** | 19,20 / 39,42 / 86,82 |
| GPT-5.4-mini | 4,75 / 8,55 / 17,95 | 1,91 / 6,01 / 15,35 | 0,74 / 1,06 / 1,73 | **7,41 / 15,62 / 35,03** | 41,97 / 88,46 / 198,39 |
| Gemini 3.8 Flash (preço de 2027) | 8,91 / 16,17 / 34,32 | 3,63 / 11,55 / 29,70 | 1,36 / 1,98 / 3,22 | **13,90 / 29,70 / 67,24** | 78,72 / 168,21 / 380,81 |
| Claude Sonnet 5.6 | 11,88 / 21,56 / 45,76 | 4,84 / 15,40 / 39,60 | 1,81 / 2,64 / 4,29 | **18,54 / 39,60 / 89,65** | 105,00 / 224,27 / 507,73 |

Valores sem desconto. Os usos (a) e (c) não são urgentes e podem rodar em lote pela metade do preço. O uso (b) é na hora e não tem esse desconto.

**Recomendada:** modelo pequeno nos três usos, ~US$ 2/mês no volume provável. Por quê: resumir texto curto é tarefa simples, e o modelo intermediário custa de 4 a 20 vezes mais sem ganho comprovado aqui.

**Se crescer:** o custo sobe na proporção do texto lido. Dobrar o tamanho das conversas dobra a conta. Próximo degrau: modelo intermediário só no resumo sob demanda, +US$ 6 a 15/mês. Teto do cenário alto com modelo intermediário em tudo: ~US$ 90/mês.

Margem de erro: a contagem de tokens é estimativa. Texto em português e os modelos mais novos gastam mais tokens pelo mesmo texto (a documentação fala em ~30% a mais). O cenário alto cobre essa diferença.

### 2.4 Outros custos

| Item | Opções | Recomendada | Se crescer |
|---|---|---|---|
| Endereço | Subdomínio de domínio existente: US$ 0. Domínio novo: preço NÃO VERIFICADO. | Subdomínio. Não cria conta nova para renovar. | Não muda. |
| Monitoramento de erros (Sentry) | Gratuito: 1 usuário, 5.000 erros/mês, 30 dias. Team: US$ 29/mês, usuários ilimitados, 50.000 erros. | Gratuito. Com 1 a 5 usuários, 5.000 erros/mês sobram. | Team a US$ 29 se mais de uma pessoa precisar entrar no monitoramento. |
| Verificações automáticas (GitHub Actions) | Repositório público: gratuito. Privado: franquia de ~2.000 min/mês na conta gratuita (~3.000 nas pagas), dividida entre todos os repositórios privados; depois US$ 0,006 por minuto. | Público, como os outros sistemas: US$ 0. | Se for privado e a franquia já estiver gasta: ~1.000 min/mês ≈ US$ 6. |
| Cópia fora do provedor | Rotina atual de cópia para a pasta de rede: US$ 0. | Incluir o banco novo na rotina que já existe. | Não muda; o banco é pequeno. |

Sobre o repositório: é um painel da diretoria. Se o dono quiser o código privado, entra o custo de até ~US$ 6/mês e o risco já visto de as verificações pararem quando a franquia acaba.

## 3. Custo único de criação

- Supabase, Vercel, Cloudflare Pages e Sentry não cobram taxa de criação.
- IA: sem custo de entrada se o Fator X já tem crédito no fornecedor escolhido. Conta nova no fornecedor do Claude exige compra mínima de US$ 5 em crédito.
- Domínio novo, se o dono quiser: anuidade (valor NÃO VERIFICADO).
- Custo de construção (trabalho dos agentes de IA para programar o painel): fora deste levantamento.

## 4. O que depende do dono

1. **A organização paga do Supabase continua paga?** A anotação de 09/12 diz que os 11 bancos estão numa organização no plano Pro. Não consegui confirmar hoje. Se não for paga: o banco passa de US$ 15 para US$ 30/mês (plano US$ 25 + máquina "Small" US$ 15 − crédito US$ 10). Recomendado iria a US$ 36 (R$ 203,89).
2. **A equipe nova da Vercel virou paga?** A anotação de 10/12 diz que estava em período de teste até 23/12 (hoje), sem cartão visível. Se voltou ao gratuito, ele não pode ser usado pela empresa. Saídas: pagar o Pro (US$ 20/mês, vale para todos os sistemas, não só o painel) ou publicar a tela no Cloudflare Pages (US$ 0).
3. **Vercel ou Cloudflare Pages para a tela?** Custo quase igual. A diferença é o risco de pausa por limite de gasto (item 2.2).
4. **Repositório público ou privado?** Público: US$ 0. Privado: até ~US$ 6/mês.
5. **Qual modelo o Fator X usa hoje e quem paga a conta de IA?** Define se a linha de IA é custo novo ou entra num crédito já comprado.
6. **Endereço:** qual subdomínio usar.

## 5. O que NÃO foi verificado

- Plano e número de projetos da organização atual do Supabase. A chave local foi recusada ("Invalid access token") e a ferramenta de leitura só enxerga a organização antiga, que está no plano Pro e com 0 projetos.
- Plano atual da equipe da Vercel (Pro, teste ou gratuito) e se o limite de gasto com pausa continua ligado. Vem só das anotações de 09 e 10/12.
- Se a franquia de 2 milhões de chamadas de função do Supabase é por organização ou por projeto.
- Plano do GitHub da conta e quanto da franquia de minutos privados já foi usado. Hoje as verificações rodaram com sucesso num repositório público (14:21 UTC); para privados não testei.
- Se a empresa paga algum plano na Cloudflare e os termos de uso comercial do Cloudflare Pages.
- Preço de domínio novo, IOF e taxa do cartão.
- Modelo e fornecedor de IA que o Fator X usa hoje, e preço de modelos de outros fornecedores (ex.: DeepSeek).
- Tamanho real dos textos de entrada dos resumos. Os tokens são estimativa; só medem-se de verdade com dados reais.
- Página de preços do Gemini foi lida só em parte (os primeiros 100 mil caracteres); pode haver modelo mais novo não listado aqui.
- Cotação de 23/12/2026: ainda não publicada na hora da consulta.

## 6. Fontes (todas lidas em 23/12/2026)

| Assunto | Endereço |
|---|---|
| Supabase, planos e excedentes | https://supabase.com/pricing |
| Supabase, cobrança de máquina por projeto e crédito | https://supabase.com/docs/guides/platform/manage-your-usage/compute |
| Supabase, cópias de segurança e PITR | https://supabase.com/docs/guides/platform/backups |
| Vercel, preços | https://vercel.com/pricing |
| Vercel, plano Hobby e limites (página atualizada em 12/11/2026) | https://vercel.com/docs/plans/hobby |
| Vercel, termos de uso, seção 4 (Hobby só pessoal ou não comercial) | https://vercel.com/legal/terms |
| Vercel, uso razoável e excedentes (página atualizada em 15/12/2026) | https://vercel.com/docs/limits/fair-use-guidelines |
| Cloudflare Pages, limites do plano gratuito | https://developers.cloudflare.com/pages/platform/limits/ |
| Cloudflare Pages, arquivos estáticos gratuitos e ilimitados | https://developers.cloudflare.com/pages/functions/pricing/ |
| Claude, preços, lote e cache | https://platform.claude.com/docs/en/about-claude/pricing |
| OpenAI, preços e lote | https://developers.openai.com/api/docs/pricing |
| Gemini, preços, lote e cache | https://aistudio.google.com/docs/pricing |
| GitHub Actions, franquia e preço por minuto | https://docs.github.com/en/billing/concepts/product-billing/github-actions |
| Sentry, planos | https://sentry.io/pricing/ |
| Dólar PTAX de 22/12/2026 (compra 5,6629 · venda 5,6635) | https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao='12-22-2026'&$format=json |

Fontes internas (leitura): anotações locais de 04, 08, 09, 10 e 13/12/2026 sobre Vercel, Supabase e GitHub; `/home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md` (Q17, Q35, Q64, Q66); `/home/joaquim_ataides/projetos/_docs/Promo_360/analise-ecossistema/C-decisoes-regras-estado.md` linha 74 (pausas da Vercel em 14, 15 e 17/12).
