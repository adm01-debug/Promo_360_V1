# Promo 360 — decisões do dono e melhorias sugeridas

Registro de 23/12/2026. Sistema ainda não criado: nenhum repositório, banco ou hospedagem existe.
Este documento junta o que o dono decidiu na revisão por perguntas e tudo o que foi sugerido para melhorar
cada painel, com o motivo de cada sugestão.

- Protótipo visual da primeira tela: https://claude.ai/artifact/NziwVrz1Bf1Ku8qvfFUXiP (números de exemplo)
- Página única de aprovação (23/12): https://claude.ai/artifact/XsWX3g1GoXZdd3DborqNCD — fontes em `pagina-aprovacao/` (`build.py`, `modelo.html`) e fichas corrigidas dos 13 painéis em `paineis/fichas/NN.json`
- Detalhe de cada painel: pasta `paineis/`, um arquivo por painel, com indicadores, alertas, OKRs, armadilhas e fontes
- **Confirmação final do dono em 23/12/2026** (respondeu "1" ao item "sua confirmação final do desenho"; interpretado como aprovado). Em andamento: PR de correção do manual (painel sai do Champions) e levantamento de custo em `CUSTO-MENSAL.md`. Repositório, banco e pedidos aos sistemas donos só depois de o dono aprovar o custo.
- Estado anterior: página de aprovação criada. As fichas em `paineis/fichas/` são a versão corrigida de cada painel (o corpo dos arquivos `paineis/NN-*.md` continua com os limites antigos). Pontos em que foi preciso escolher estão na seção "Onde tive de escolher" da página e no campo `divergencias` de cada ficha

---

## 1. Decisões fechadas pelo dono

| Nº | Assunto | Decisão |
|---|---|---|
| Q1 | Para que serve | Bater o olho e agir: a primeira tela mostra o que está fora do normal e os poucos números do mês |
| Q2 | Onde olhar | Computador. Celular não é prioridade |
| Q3 | Tempo real | Tudo atualizado em até 1 minuto |
| Q4 | Ver ou agir | Só enxergar. O painel não aprova nem grava nada em outro sistema |
| Q5 | Áreas | Operação separada em quatro painéis: Compras, Estoque, Gravação, Logística |
| Q6 | Origem dos números | Cada sistema novo alimenta os indicadores. O banco antigo da VPS não é lido |
| Q7 / Q31 | Nível de detalhe | Três níveis em tudo: empresa → departamento → colaborador, e os recortes cliente, ramo e produto |
| Q8 | Quem acessa | O dono é o usuário master. Outros usuários nascem no DP V3 (Q52) e o dono define no painel o que cada um vê |
| Q9 | Avisos | WhatsApp e e-mail já na primeira versão |
| Q10 | Visual | Tema claro e escuro, com troca por botão |
| Q11 | Onde fica | Sistema separado. Revê a decisão DD-08 e a regra R13 do manual, que diziam "no Champions" |
| Q12 | Sentinela e Visão | Um painel para cada um |
| Q13 | Detalhe de Sentinela e Visão | Visão global (contagens) e detalhada (lista com quem, o quê, quando, onde) |
| Q14 | Usuário criado | Enxerga só os painéis que o master liberar; todos com confirmação em duas etapas e registro de acesso |
| Q15 | Frequência dos avisos | Imediato só do crítico (WhatsApp); resumo diário às 7h (WhatsApp e e-mail); eram 8h até o dono mudar em 24/12, quando aprovou o texto e os indicadores "Notas emitidas" = Faturamento e "Contas da semana" = A pagar em 7 e em 30 dias |
| Q16 | Nome | "Promo 360", repositório `Promo_360_V1` |
| Q17 | Hospedagem | Supabase próprio e tela na Vercel; custo mensal exato aprovado pelo dono antes de criar |
| Q18 | Imagem e vídeo | Print, foto e vídeo abrem no Sentinela ou no Visão; o painel mostra só a lista |
| Q19 | Visão geral | Decidida por delegação do dono (seção 3.1) |
| Q20 | Comercial | Lista inicial aprovada; ampliada pelos pedidos do dono e pela pesquisa |
| Q22 | Compras | Aprovado no formato novo: quatro famílias, cinco números na entrada, OKRs |
| Q32 | Comunicação × Pessoas | Dois painéis separados |
| Q33 | Rentabilidade | Painel próprio |
| Q35 | Resumos por IA | Diário por colaborador e sob demanda por cliente ou conversa, gerados pelo Fator X |
| Q29 / Q30 | Período, metas e limites | Uma área de administração dentro do painel. Nela se ajustam: período padrão ao abrir, metas e OKRs do trimestre, limites de cada alerta, tolerâncias (atraso, ausência), quem recebe cada aviso e por qual canal, usuários e permissões, dono de cada posto e quais trilhas valem para cada função. Valores iniciais: abre em "este mês" contra o mês anterior e a meta; entrega em risco a 2 dias do prazo; conta vencida há mais de 7 dias; cliente sem resposta há mais de 15 minutos; sistema fora do ar há mais de 5 minutos. Metas comerciais continuam vindo do Champions |
| Q34a / Q34b | E-mail | O painel não liga caixa de e-mail nenhuma. Os e-mails entram no ecossistema pela integração própria (Fuxico lê o Gmail e registra no Singu, decisões DD-03, DD-35, DD-45 e DD-74), e o painel só consome os indicadores e os resumos que ela entregar. Dependência: essa integração está marcada "a construir" no manual |
| Q37 / Q38 / Q39 | Faltas, atestados, pontualidade e resumo do colaborador | Vêm do Departamento Pessoal V3, que é o dono. O painel mostra o que o DP entregar e segue as regras do DP (tolerância de atraso, tipos de afastamento, o que consta do motivo do atestado). O painel não cria regra própria sobre esses dados. Só define quem vê: salário, advertências e motivo médico ficam para o master por padrão |
| Q43 | Regras do tempo fora | Vem do Visão. Ignora saídas de até 5 minutos; desconta almoço, pausas e tempo em outra zona de trabalho prevista para a função; sem câmera em banheiro ou vestiário; sem advertência automática. Limites ajustáveis na área de administração |
| Q51 | Dado do legado | Confirmada a Q6: o painel lê só os sistemas novos. Sem ponte para a VPS, o Bling, o Whaticket ou o Bitrix. Cada painel mostra "aguardando implantação" até a área migrar |
| Q55 | Histórico inicial | Sem carga do passado: o painel conta de agora para a frente, a partir da data em que cada sistema é ligado. Gráficos de 12 meses, comparação com o mês ou ano anterior e previsões se formam com o tempo, e mostram "histórico em formação" até lá |
| Q52 | Onde nasce o usuário do painel | No Departamento Pessoal V3, pela Central de Acessos (DD-99), como em todos os sistemas: todo usuário do painel é colaborador cadastrado no DP. O painel não cria nem remove pessoas; nele o dono só define o que cada uma vê. Revê a resposta anterior do mesmo dia ("painel") e ajusta a Q8. Sem exceção a registrar no manual |
| Q50 | Área de administração | Só o dono e o desenvolvedor. Sem papel de administrador para outros usuários. Toda alteração fica registrada (quem, quando, valor anterior) |
| Q53 | Margem e custo | Painel Rentabilidade restrito ao dono e ao Coordenador Comercial, sem liberação para outros (segue a DD-150) |
| Q57 | Botão "delegar" | O botão abre o quadro de tarefas do sistema dono; o painel não grava nada (mantém a Q4) |
| Q28 | Painel Sistemas | Aprovado na versão pesquisada (minutos fora do ar em horário comercial, último teste de restauração, "aguardando sua aprovação"), com os dois indicadores do legado: "alerta que não chegou a ninguém" e "último envio do resumo diário" |
| Q54 | Três empresas emissoras | Juntas e separadas: um seletor no topo deixa o dono escolher "todas" (consolidado) ou uma empresa; vale para todo número financeiro, fiscal e de vendas |
| Q56 | Controles antifraude | Aprovado: bloco "Controles" no painel Financeiro com pedido formalizado sem pagamento, comissão sobre pedido cancelado, desconto acima da alçada e venda abaixo de 2× o custo |
| Q58 | Data do evento do cliente | Aprovado: pedir ao Champions o campo "data do evento", obrigatório no pedido. Até existir, o painel mede só contra a data prometida de entrega |
| Q46 | Frete com veículo próprio | A empresa não tem veículo próprio. O indicador sai do painel. Frete interno = corrida Lalamove em São Paulo; frete externo = transportadora |
| Q41 | Comparação entre pessoas | O dono quer os dados de cada pessoa e o comparativo dela com os outros colaboradores. Cada indicador da ficha mostra o valor da pessoa, a posição no grupo, a média e o melhor do grupo; lista ordenável do maior ao menor; comparação lado a lado de duas ou mais pessoas escolhidas. Substitui a proposta "sem placar". O grupo de comparação padrão é a mesma função ou setor, com opção de comparar com a empresa toda. Visível só a quem o dono liberar |
| Q27 | Sentinela e Visão | Aprovado com os dois blocos pesquisados: risco de furto (50 alertas: físicos, de informação e cruzados) e ausência do setor (39 alertas, setor antes de pessoa). Detalhe em `paineis/complementos/27a` e `27b` |
| Q36 | Previsões | Aprovado o bloco pesquisado: vendas ligam no dia 1 só com fatos (pedidos fechados + orçamentos com chance-padrão por etapa); conta por regra ou estatística, com a IA só explicando em texto; cartão padrão com número mais provável, faixa, acerto histórico e selo de maturidade; os 5 maiores orçamentos como "sim ou não"; caixa em 13 semanas pela data provável de pagamento; impostos em três estados com ficha por empresa; sem 14º painel, com a página "posso confiar?". Detalhe em `paineis/complementos/36-previsoes.md` |
| Q42 | Cruzamento Visão × Sentinela × tarefas | Aprovado o bloco pesquisado: duas leituras (linha do dia da pessoa e linha do pedido); quatro estados por trecho (ativo, parado, fora previsto, sem dado) com "% do dia explicado" como primeiro número; ligação, WhatsApp e reunião como trilhas; indício só com duas fontes e repetição, com a regra revista quando mais de 30% forem descartados; trabalho fora do expediente com destino obrigatório no DP. Detalhe em `paineis/complementos/42-cruzamento-linha-do-dia.md` |
| Q59 | Tempo fora por pessoa | O dono quer uma área de administração para gerenciar essa informação por cargo, setor e afins. Na administração do painel, cada cargo e cada setor tem a sua regra: qual sinal conta como "em posto" (computador, ordem em andamento, coletor, câmera do setor), tolerância de saída curta, pausas previstas, zonas de trabalho válidas para a função, a partir de quanto tempo vira alerta e quem vê. Exceção por pessoa permitida. Proposta do Claude, a confirmar: o detalhe "onde esteve" por pessoa nasce desligado em todos os cargos e só é ligado depois do parecer do advogado; toda mudança de regra fica registrada (quem, quando, valor anterior) |
| Q60 | Turnos e horários por setor | O dono quer um local para gerenciar essa informação (turnos por setor, em vez de horário único fixo). Proposta do Claude, a confirmar: o local é a tela de escalas do DP V3, dono dos dados de jornada; lá se cadastra turno por setor, por cargo e por pessoa, com vigência. O painel lê do DP e não tem cadastro próprio de horário. Enquanto um setor não tiver escala cadastrada, o painel usa 08h–18h e marca o número como "escala não cadastrada". Os turnos 05h30–14h e 14h–22h30 do manual seguem não confirmados |
| Q61 | Cadastro de "qual posto é de quem" | No Departamento Pessoal (DP V3), junto da lotação de cada colaborador. O painel só lê. Inclui quem cobre quem na ausência, a pedir ao DP |
| Q62 | Canal de aviso | Aprovado: criar um canal de aviso simples e anônimo. Sistema dono sugerido pelo Claude: DP V3 (o dono aprovou a pergunta sem nomear o sistema; confirmar ao distribuir o pedido). O painel só lê a contagem e o desfecho, nunca a identidade de quem avisou |
| Q63 | Quem recebe o alerta de posto crítico descoberto | O dono, o coordenador do setor e o coordenador de RH. Coordenadores recebem só o alerta (WhatsApp/e-mail); não ganham acesso ao painel por isso. Quem é o coordenador de cada setor e o de RH vem do cadastro do DP |
| Q64 | Livro de previsões | Aprovado: a previsão de cada dia fica guardada no Fator X (dono da IA) e o painel lê de lá, para medir depois acerto, viés e ganho sobre a conta simples. O custo de construção é levantado e apresentado ao dono antes de construir |
| Q66 | Previsões que já existem no Champions e no Finance | Aprovado: uma previsão só para a empresa toda, calculada uma vez e guardada no Fator X (Q64). O painel, o Champions e o Finance mostram o mesmo número; as telas deles continuam existindo e passam a ler de lá. Pedido aos dois sistemas pelo mural, depois da confirmação final |
| Q65 | Momento em que a empresa emissora é escolhida | Informado pelo dono: no fechamento do pedido (formalização). O orçamento não tem empresa. Consequência: a previsão de vendas feita sobre orçamentos abertos sai só no total; a divisão entre as três empresas é estimada pelo histórico de cada cliente e marcada como estimativa. O realizado e os pedidos já formalizados saem por empresa. Alternativa não adotada, a oferecer: campo "empresa prevista" no orçamento do Champions |
| Q67 | Limites iniciais e forma de ligar os alertas | O dono escolheu a opção B: nas primeiras 2 a 4 semanas os alertas aparecem só dentro do painel, sem mensagem a ninguém; nesse período compara-se o que disparou com o que de fato aconteceu, corrigem-se os números e só os alertas que se provarem confiáveis passam a chegar no WhatsApp. Assumido pelo Claude, salvo objeção: os limites iniciais são os propostos nos complementos, ajustáveis na administração; e os poucos alertas de segurança física (ex.: máquina de gravação ligada sem operador) vão ao WhatsApp desde o primeiro dia |
| Q68 | Reprocessar integração que falhou | Decidido pelo dono em 23/12: cada sistema reprocessa a própria fila, na própria tela. O painel Sistemas do Promo 360 mostra a saúde de todas as filas, só lê, e abre a tela do sistema dono. O alerta de erro há mais de 30 min sai pelo Zapp para a TI. Revê o "painel de saúde no Champions" do manual (PR #124) |
| Q69 | Custo e hospedagem | Decidido pelo dono em 23/12, no lugar do cenário recomendado: banco Supabase no plano gratuito e GitHub. Repositório `Promo_360_V1` criado privado em 23/12. Revê a Q17 (dizia tela na Vercel). Limites do plano gratuito a acompanhar: 500 MB de banco, sem cópia de segurança do provedor, teto mensal de chamadas |
| Q70 | Como o painel recebe os dados | Aprovado pelo dono em 23/12: cada sistema dono publica a porta somente-leitura `indicadores-360` e o banco do Promo 360 lê por ela; a porta entra como contrato oficial do kit de integração (pedido ao kit no mural). Avisos críticos continuam por evento |
| Q71 | Hospedagem da tela | Aprovado em 23/12: Cloudflare (sem custo, código privado). Completa a Q69 |
| Q72 | Verificação automática no GitHub | Aprovado em 23/12: sem workflow por enquanto; cada agente roda `npm run verificar` na máquina antes do merge. Rever quando houver dado real |
| Q73 | O que o desenvolvedor vê | Aprovado em 23/12: administração e painel Sistemas; demais painéis só com liberação do master; nunca Rentabilidade nem dado sensível. Detalha a Q50 |
| Q74 | Quem liga as chaves jurídicas | Aprovado em 23/12: só o master liga e desliga; o desenvolvedor apenas vê o estado |
| Q75 | Números na tela de entrada | Aprovado em 23/12: cinco em destaque e o sexto em "ver todos" |
| Q76 | Usuário antes do DP ficar pronto | Aprovado em 23/12: master e desenvolvedor entram sem vínculo com colaborador do DP até o DP entregar a chave única. Exceção temporária à Q52 |
| Q77 | Avisos assinados sem carimbo de hora | Aprovado em 23/12: o painel aceita em modo de transição os avisos de Champions, Gifts, Design e Estoki enquanto cada um corrige (correção pedida no mural) |
| Q78 | Substituto nos alertas de furto | Aprovado pelo dono em 23/12: o alerta vai ao dono; sem leitura em 10 min vai ao substituto nomeado pelo dono; em 30 min o painel marca "ninguém viu". Substituto nomeado pelo dono em 23/12: Danila, do Financeiro. No sistema o substituto é cadastrado na administração pela chave do colaborador no DP, nunca fixo no código; ela precisa de usuário com duas etapas e liberação do master para ver esse alerta |
| Q79 | Saída do silêncio (completa a Q67) | Aprovado pelo dono em 23/12: o painel mede o acerto de cada alerta e o dono libera um a um para o WhatsApp na administração; referência sugerida: acerto em 8 de cada 10 |
| Q80 | Resumo das 8h | Aprovado pelo dono em 23/12: saem do resumo "mensagens", "contatos ativos" e "execuções de automação" (volume, que o dono não quer medir) |
| Q81 | Texto dos resumos por IA | Aprovado pelo dono em 23/12: guardado por 30 dias e apagado, até o advogado dar o prazo definitivo |
| Q82 | Cliente sem resposta | Aprovado pelo dono em 23/12: avisa com 15 min e marca grave com 30 min, em horário útil. Vale sobre a regra antiga de 1 hora (RN-16) |
| Q83 | Tolerância de atraso no ponto | Aprovado pelo dono em 23/12: vale a regra cadastrada no DP; o painel não cria regra própria |
| Q84 | Acesso de quem foi desligado | Aprovado pelo dono em 23/12: conta ativa de desligado vira alerta no mesmo dia |
| Q85 | Volume não localizado e envio parado | Aprovado pelo dono em 23/12: 2 horas para volume não localizado; 24 horas úteis para envio parado; ambos ajustáveis na administração |
| Q86 | Etapas da jornada do pedido | Aprovado pelo dono em 23/12: usar as 14 etapas reconstruídas do manual; o dono confere na tela da Visão geral |
| Q87 | Bloco Controles do Financeiro | Aprovado pelo dono em 23/12: os quatro sinais nascem com definição mínima; dono e contador ajustam depois |
| Q88 | Canal de aviso anônimo | Aprovado pelo dono em 23/12: construído no DP V3. Fecha a Q62 |
| Q89 | Guarda de vídeo do Visão | Aprovado pelo dono em 23/12: 30 dias; o trecho ligado a um alerta fica até o caso ser encerrado. A confirmar com o advogado |
| Q90 | Empresa no orçamento | Aprovado pelo dono em 23/12: orçamento segue sem empresa; a previsão por empresa usa o histórico do cliente. Confirma a Q65 |
| Q91 | Referência visual | Aprovado pelo dono em 23/12: o template "Kinora" (Aniq UI) passa a ser a referência visual principal, no lugar do MO CRM (revê a Q1 e a Q10 quanto ao estilo; claro e escuro continuam). Código próprio, sem comprar nem copiar. Cor de destaque = cor da marca Promo Brindes. Detalhe em `docs/design/REFERENCIA-VISUAL.md` |
| Q92 | Cor de destaque | Decidido pelo dono em 23/12: verde-limão do Kinora (`#9ae600`), sem esperar o logotipo. Revê a parte da Q91 que falava em cor da marca. O "ok" do semáforo usa outro verde e todo estado vem com ícone e texto |
| Q93 | Números principais dos 13 painéis | Aprovados pelo dono em 24/12: os 77 números de entrada de `docs/paineis/catalogo/entrada.json` (6 por painel; Compras com 5). Trocar, tirar ou incluir um deles só com nova decisão dele |
| Q94 | Filtros e períodos | Aprovados pelo dono em 24/12: hoje, semana, mês, mês anterior, trimestre, ano e meta; empresa (juntas ou separadas); departamento, pessoa, unidade, cliente, ramo, produto, fornecedor, pedido, canal, técnica, máquina, transportadora, rota, câmera, sistema, turno, cargo; comparar pessoas lado a lado e linha do dia (essas duas seguem atrás da chave legal). Dado de folha, advertência e atestado é sensível, com permissão por tipo |
| Q95 | Caixa mínimo | Aceito pelo dono em 24/12: vale uma folha mais os impostos do mês e a pior semana das próximas 13; falta o dono informar o valor em reais (A-P01-G0-02 e A-P04-G0-01 pendentes) |
| Q96 | Pedido de cliente em atraso | Aceito pelo dono em 24/12: avisar todos, mesmo os já autorizados (A-P04-G0-07 ligada) |
| Q97 | Cliente grande e magro | Aceito pelo dono em 24/12: margem abaixo da média da empresa, no lugar de abaixo do piso (A-P03-G0-09 ligada) |
| Q98 | Perda de margem | Aceito pelo dono em 24/12: medida em pontos percentuais; pendente até o sistema de origem mandar em pontos (A-P03-G0-11) |
| Q99 | Material parado | Aceito pelo dono em 24/12: avisar ao passar do prazo da etapa, só no resumo diário (A-P06-G0-07 ligada) |
| Q100 | Espaço | Aceito pelo dono em 24/12: ligar só "área acima de 85% ocupada"; embalagem depois (A-P06-G0-11 ligada) |
| Q101 | Aprovação na primeira vez | Aceito pelo dono em 24/12: ligar só "abaixo de 95% na semana"; queda por técnica depois (A-P07-G0-08 ligada) |
| Q102 | Entrega sem comprovante | Aceito pelo dono em 24/12: limite de 5 dias, contado na origem (A-P08-G0-09 ligada) |
| Q103 | Reclamação | Aceito pelo dono em 24/12: avisar toda reclamação detectada (A-P09-G0-03 ligada) |
| Q104 | Jornada | Aceito pelo dono em 24/12: inclui menos de 11 horas de descanso (A-P10-G0-16 ligada) |
| Q105 | Fora do expediente | Aceito pelo dono em 24/12: não avisar quando há hora extra lançada; pendente até a origem descontar (A-P10-G0-22) |
| Q106 | Ausência repetida | Aceito pelo dono em 24/12: só "3 dias com ausência longa em 10 dias úteis", sem o tempo somado; segue atrás do advogado (A-P12-G5-03 ligada) |
| Q107 | Desligado ou ausente com acesso | Aceito pelo dono em 24/12: conta de desligado ativa vale como confirmada e avisa na hora, depois do silêncio (A-P11-G1-09 ligada); presença de ausente espera a batida de ponto no mesmo número (A-P12-G7-09 pendente) |
| Q108 | Pedido sem rastro | Aceito pelo dono em 24/12: "sem aprovação do cliente localizável", sem os 30 dias sem conversa, só no resumo diário (A-P11-G1-16 ligada) |
| Q109 | Sistema fora do ar | Aceito pelo dono em 24/12: só sistemas em uso; pendente até o número vir assim (A-P13-G0-01) |
| Q110 | Backup atrasado | Aceito pelo dono em 24/12: só bancos em uso real; pendente até o número vir assim (A-P13-G0-04) |
| Q111 | Login suspeito | Aceito pelo dono em 24/12: só conta de administrador; pendente até existir o número separado (A-P13-G0-05) |
| Q112 | Falha grave de segurança | Aceito pelo dono em 24/12: 14 dias corridos no lugar de 10 dias úteis (A-P13-G0-11 ligada) |
| Q49 | Tempo fora da estação | Em todos os níveis: por pessoa, por posto e por departamento. Por pessoa nasce do posto atribuído a cada colaborador (posto vazio = dono do posto ausente), cruzado com o ponto e o computador; o reconhecimento facial só entra para saber onde a pessoa esteve, depois de validado com o advogado |

**Pedidos diretos do dono, incorporados como requisito:**
- Ligações por colaborador: feitas (para quem, duração) e recebidas (de quem); resumo das ligações.
- WhatsApp: tempo de resposta, mensagens ativas e passivas, resumo das conversas.
- E-mails de cada colaborador: enviados, recebidos, resumos.
- Orçamentos enviados e fechados; ticket médio por vendedor, cliente e ramo de atividade.
- Tempo de atuação no computador.
- Margem de lucro por vendedor, produto, item do pedido e cliente.
- Frete externo e interno, por produto e por pedido.
- Resumo de todas as despesas e custos; impostos pagos.
- IA preditiva de vendas, de impostos a pagar e de contas a pagar.
- Quem faltou, quem está de atestado e o motivo; resumo do colaborador na empresa.
- Quem chegou atrasado e quem chegou no horário, com alertas.
- Produtividade individual de cada um em cada setor.
- Cruzamento de Visão, Sentinela e tarefas delegadas.
- Tempo fora da estação de trabalho ou do setor.
- Sentinela e Visão integrados ao painel.

**Lista final: treze painéis**
1. Visão geral · 2. Comercial · 3. Rentabilidade · 4. Financeiro · 5. Compras · 6. Estoque · 7. Gravação ·
8. Logística · 9. Comunicação · 10. Pessoas · 11. Sentinela · 12. Visão · 13. Sistemas

---

## 2. Melhorias que valem para todos os painéis

| Melhoria | O que muda | Por quê |
|---|---|---|
| Molde único de painel | Famílias de indicador em forma de pergunta de negócio; cinco números na entrada; o resto por clique | O dono lê cinco números; trinta na mesma tela escondem o que importa |
| Descer de nível por clique | Empresa → departamento → pessoa, em vez de um botão "global / detalhista" | Um caminho só serve para todos os painéis |
| Ficha do colaborador | Uma página por pessoa juntando ligações, WhatsApp, e-mails, orçamentos, margem, tarefas, ponto e tempo no computador | Quase tudo que o dono pediu é "por colaborador" |
| Linha do dia | Três trilhas alinhadas por horário: presença no posto, atividade no computador, tarefas; mais o ponto | É o cruzamento Visão × Sentinela × tarefas pedido pelo dono |
| KPI e OKR lado a lado | O indicador e, ao lado, o objetivo do trimestre com o percentual atingido | KPI acompanha; OKR muda o número com prazo |
| Metas em branco por 3 meses | OKRs com [SUA META] até haver histórico real | Sem histórico, qualquer alvo seria chute |
| Limites de alerta ajustáveis | Tela de configurações só para o master, com valores iniciais | O dono calibra depois de ver os alertas reais |
| Dois tipos de aviso | Crítico na hora por WhatsApp; o restante no resumo das 8h | Evita o celular virar ruído |
| Regras de "Precisa da sua atenção" | Só o que é real, urgente e pede ação; um item por causa; no máximo 7; não some por "marcar como lido" | Lista longa deixa de ser lida |
| Cor cinza no semáforo | "Sem dado" nunca aparece como verde; amarelo vira vermelho após 5 dias úteis | Sistemas em implantação: silêncio não é saúde |
| Sem percentual composto | Nada de "produtividade %", "segurança %", eficiência única de máquina ou "pedido perfeito" | Fórmula que multiplica percentuais não diz onde agir |
| Cobertura antes do resultado | Sentinela, Visão e Sistemas abrem por "quantos estão ativos de quantos" | Agente parado ou câmera sem gravar mostram o mesmo zero de um dia tranquilo |
| Mediana e pior caso | Tempos de resposta e de recuperação em mediana e pior caso, nunca em média | Um caso extremo distorce a média |
| Previsão honesta | 30, 60 e 90 dias em faixa, marcada "previsão"; vendas só com 3 meses de dado real | Sem histórico o painel diz "histórico insuficiente" |
| Botão para o sistema dono | Cada item abre no sistema de origem; o painel não guarda cópia de dado sensível | Regra do manual: cada sistema guarda só a referência |
| Origem e hora do dado | Cada número mostra de onde veio e quando foi atualizado | O dono sabe se pode confiar no número |

---

## 3. Melhorias por painel

### 3.1 Visão geral
- **"Precisa da sua atenção" sobe para o topo.** É por onde o dono age.
- **Quatro números trocados:** caixa disponível (com dias de despesa cobertos), margem do mês, orçamentos abertos em valor e pedidos com entrega em risco. Saíram "conversão" (vai para Comercial) e "tempo de 1ª resposta" (vai para Comunicação).
- **Projeção de fechamento do mês** a partir dos pedidos em carteira com data de entrega, em faixa. Regra de três por dias úteis não serve: o faturamento vem em blocos ligados a eventos.
- **Semáforo por área com regra de cor calculada** e um número-chave por área.
- **Jornada do pedido por etapa** com quantidade, valor, dias parados e gargalo.

### 3.2 Comercial
- **O relógio do orçamento em quatro pedaços,** em mediana e pior quarto, não em média: pedido do cliente → orçamento enviado; espera pela arte; decisão do cliente; aprovação → formalização.
- **"Sem decisão" vira desfecho próprio,** separado de "perdido": o orçamento que venceu em silêncio.
- **Motivo de perda obrigatório,** com alerta quando "outros" passar de 15% das perdas.
- **Indicadores do negócio de evento com data:** "folga até o evento", "recompra do mesmo evento" (comprou para a data no ano passado e ainda não tem orçamento este ano) e "antecedência dos pedidos por ramo".
- **Ticket médio sempre com a mediana ao lado,** por vendedor, cliente e ramo. Um pedido grande distorce a média.
- **"Realizado" contra a meta é o pedido fechado,** com o faturado ao lado.
- **Carteira de clientes:** ativos, novos, reativados, inativos, recompra e concentração.
- **Sem meta copiada de mercado:** não existe referência pública confiável de conversão de orçamento nem de tempo de orçamento. Os números que circulam são de blogs de fornecedor, sem método.
- **Previsão de vendas com aviso:** liga com 3 meses de dado, mas a sazonalidade só aparece com 12 a 18 meses.

### 3.3 Rentabilidade
- **Margem em três estados: prevista, provisória e fechada.** A nota do fornecedor, a fatura do frete e o retrabalho chegam depois da venda; sem essa distinção o mês parece melhor do que foi.
- **Perda de margem calculada só sobre pedido entregue com custos lançados,** com a causa: desconto, retrabalho, frete urgente, variação de custo.
- **Cascata de margem do pedido,** do preço de lista até a margem de contribuição.
- **Margem desce até o item do pedido,** para achar a linha deficitária escondida em pedido positivo.
- **"Recuperação de frete":** frete cobrado do cliente dividido pelo frete pago.
- **Critério de rateio do frete fixado uma vez:** o mesmo frete dá valores diferentes por linha conforme se rateie por quantidade, peso ou valor.
- **Margem por vendedor, produto, cliente e ramo,** sempre com a mediana ao lado da média.
- **Pedidos com margem negativa** em lista própria.

### 3.4 Financeiro
- **"Caixa livre":** saldo em conta menos imposto apurado, folha, comissão e compras comprometidas.
- **Reforma tributária no painel:** a pesquisa aponta substituição de PIS e Cofins a partir de 2027 e início gradual do pagamento dividido (imposto separado quando o cliente paga). Faturamento deixa de ser igual a dinheiro em conta.
- **"Dias de dinheiro empatado por pedido"** no lugar do ciclo financeiro tradicional, que é feito para quem estoca.
- **Cobrança pelo "atraso médio além do prazo"** e vencidos por idade, não só pelo prazo médio de recebimento.
- **Despesas por categoria contra o orçado, impostos pagos, calendário de vencimentos, previsões de contas e impostos a pagar.**
- **Sete famílias** em vez de seis, para caber crédito e controle.

### 3.5 Compras (aprovado)
- **Quatro famílias:** custo, prazo, fornecedor, controle.
- **Entrada:** tempo do pedido fechado até a compra emitida, fila aguardando compra, entrega no prazo e completa, economia realizada, reprovação na triagem.
- **Economia sempre ao lado do prazo e da qualidade:** desconto de fornecedor que atrasa custa mais do que economiza.

### 3.6 Estoque
- **Mede tempo parado por etapa, não giro nem valor.** A empresa compra depois de vender, então o estoque é material de passagem.
- **Sai "itens parados há mais de 60 dias".** Entram "pedidos com material parado além do normal da etapa" e "valor imobilizado", com a fatia sem pedido (sobras, devoluções, amostras).
- **Reprovação na triagem ao lado de "defeito que passou pela triagem".** Conferência por amostra não mede o lote.
- **Acuracidade com duas medidas:** quantos itens divergem e o tamanho do desvio.

### 3.7 Gravação
- **Entrada olha para a frente:** "ordens em risco de atraso" e "vai caber?" (carga contra capacidade dos próximos dias).
- **O relógio começa com arte aprovada e material liberado.** Ordens paradas por arte ou por material viram número próprio.
- **Qualidade é "aprovado de primeira", com causa do erro:** arte, operação, produto, gravadora externa, informação do pedido.
- **Tempo de ciclo em quatro pedaços:** esperando liberação, fila, gravando, manuseio.
- **Sem eficiência única de máquina:** os três componentes aparecem separados.

### 3.8 Logística
- **Três réguas de prazo:** primeira data prometida ao cliente, data do evento, prazo da transportadora.
- **Data renegociada não conta como "no prazo".** Conta por pedido.
- **"Entregue antes do evento" e "dias de folga"** na entrada.
- **Transportadora medida por cobrança e comunicação:** frete cotado contra cobrado, quem avisou primeiro, comprovante com ou sem ressalva.
- **Avaria separada:** de transporte ou de embalagem própria.

### 3.9 Comunicação
- **Só canal da empresa:** WhatsApp, telefone e e-mail corporativos. Nenhuma leitura de conta pessoal, mesmo aberta no computador da empresa.
- **Tempo de resposta em mediana e em "percentual dentro do alvo",** por canal e por horário, não em média.
- **Tempo de resposta conta só dentro da escala de trabalho** registrada no DP.
- **"Mensagens fora do expediente" entra como sinal de sobrecarga,** não como mérito nem cobrança.
- **Volume de ligações e mensagens fica fora da tela de entrada e sem meta.** Os números por colaborador (feitas, recebidas, para quem, duração, ativas e passivas) estão a um clique, como o dono pediu.
- **"E-mail aberto" trocado por "clique no link da proposta":** programas de e-mail marcam abertura sozinhos.
- **Resumos de IA extraem pendências:** o que foi prometido ao cliente e ainda não foi cumprido.
- **Cobertura de carteira:** clientes sem contato há X dias e clientes aguardando resposta agora.
- **Mede velocidade, nunca encerramento,** como o dono definiu.

### 3.10 Pessoas
- **Faltas, atestados e pontualidade** como o dono pediu: lista diária 30 minutos após o início do expediente, reincidência com 3 atrasos no mês, tipo de afastamento sempre e motivo médico só se informado e só para o master.
- **Produtividade pela entrega real de cada setor:** base comum (tarefas concluídas e no prazo, pontualidade) mais 4 a 6 medidas concretas para cada um de 9 setores.
- **Tempo ativo no computador e presença no posto aparecem como contexto ao lado da entrega,** não como medida de desempenho.
- **Tempo fora do setor só com duração total,** sem destino, e fora de prêmio ou advertência automática. Mantidas as regras do dono: ignorar até 5 minutos, descontar pausas, indício e não veredito.
- **Sem fator de Bradford** (índice composto de faltas): pune doente crônico e é percentual composto.
- **Obrigações trabalhistas com prazo:** férias vencendo, exames periódicos, contratos de experiência, documentos pendentes.
- **Quadro e custo:** custo total por pessoa e por departamento, folha sobre o faturamento, horas extras e banco de horas.
- **Movimentação:** admissões, desligamentos, rotatividade voluntária e involuntária.
- **Três canais de aviso:** crítico na hora, lista diária de presença e resumo das 8h.

### 3.11 Sentinela
- **Abre pela cobertura:** computadores com agente ativo, de quantos.
- **"Violações do dia" sai da entrada** e fica a um clique: a contagem bruta sobe sempre que uma regra nova é ligada.
- **Risco por pessoa em componentes abertos,** não em nota única, que pune quem movimenta arquivo por função (vendas, compras).
- **Falso positivo medido regra a regra:** taxa de violações derrubadas em contestação.
- **Uso do computador sem "produtividade %":** tempo ativo, ocioso, primeiro e último uso.

### 3.12 Visão
- **Abre pela cobertura:** câmeras no ar e gravando, de quantas.
- **"Pessoas por setor" e "posto descoberto" por contagem de zona,** sem identificar ninguém.
- **Qualidade do alerta por câmera:** alarmes falsos por câmera por dia e "câmera muda".
- **Retenção de vídeo disponível contra a exigida, e pontos cegos.**
- **Sem zona em banheiro ou vestiário** e sem rótulo "tempo de banheiro".

### 3.13 Sistemas
- **Minutos fora do ar em horário comercial,** com cada ocorrência pelo nome, no lugar de "percentual no ar".
- **Backup medido pela data do último teste de restauração.** Novos indicadores: "o que fica fora do backup" e "cópia fora do provedor".
- **"Aguardando sua aprovação" na entrada,** com a idade de cada item.
- **Sinal de vida separado de movimento:** sistema em implantação sem movimento não é sistema quebrado.
- **Ligações entre sistemas:** idade do dado mais antigo não entregue e conferência diária do dono contra as cópias.

---

## 4. Pontos legais a confirmar antes de ligar

| Ponto | O que a pesquisa indica | Quem confirma |
|---|---|---|
| Termo de ciência | O manual (RN-36) só permite ligar monitoramento depois de todos assinarem | Dono e DP |
| Reconhecimento facial por colaborador | Biometria é dado sensível na LGPD; a justificativa da câmera comum não serve para ela | Advogado |
| Tempo fora do setor por pessoa | Notícias de condenações no TST por controle de ida ao banheiro, inclusive indireto. Painel sem alerta automático por pessoa | Advogado |
| Motivo do atestado | Dado de saúde; o diagnóstico só consta se o colaborador autorizar | DP |
| Leitura de e-mail corporativo | Só caixas `@promobrindes.com.br`; resumo só de conversas com clientes e fornecedores | Advogado |
| Captura de digitação e gravação de tela no Sentinela | O guia de legítimo interesse da ANPD dá como não admitido o software que registra o que o empregado digita e usa webcam para medir produtividade. O Sentinela registra tela e teclas | Advogado |
| WhatsApp pessoal | Em 2026 o TST anulou uma justa causa porque a empresa leu WhatsApp pessoal aberto no computador corporativo | Advogado |
| Gravação e resumo de ligações por IA | Sem orientação da ANPD encontrada | Advogado |
| Cobrança fora do expediente | Há condenações por horas extras e dano moral por cobrança via WhatsApp fora do horário | DP |
| Base legal do monitoramento | O termo de ciência informa, mas consentimento de empregado é base fraca; a base precisa ser outra | Advogado |
| Acesso fora do horário | Login e logout já foram aceitos como prova de hora extra | DP |
| Avaria e prescrição no transporte | Prazos de 10 dias e de 1 ano não lidos no texto da lei | Jurídico |
| Impostos | Datas de vencimento e regras do Simples (ICMS-ST, diferencial de alíquota, sublimite) | Contabilidade |
| Pagamento dividido da reforma | Data de início incerta; fontes divergem | Contabilidade |

Os acórdãos do TST citados vêm de notícias jurídicas; os originais não foram conferidos.

---

## 5. Perguntas ainda em aberto

**Respondidas pelo manual do ecossistema (seção 7.1), aguardando só o "de acordo" do dono:** Q23, Q24, Q25, Q40, Q45, Q47, Q48.

**Ainda abertas (23/12, depois das quatro pesquisas de aprofundamento — seção 8):**

**Assumido, salvo aviso do dono:** alertas críticos instantâneos; botão que abre o item no sistema dono; destaque em preto, com a cor da marca só no logotipo; "cada sistema" na Q12 entendido como Sentinela e Visão.

---

## 6. Não verificado

- Se cada sistema dono já registra os campos que os indicadores exigem (causa do erro e tempo padrão no Fast; classificação de alerta no Sentinela e no Visão; registro de ocorrências e estágio de cada sistema). Nenhum banco foi consultado.
- Custo mensal de hospedagem e de IA para os resumos: a levantar antes de criar.
- Quantas câmeras enxergam cada posto individual.
- O corpo dos arquivos de `paineis/` ainda traz os limites antigos; o bloco de correções no topo de cada um diz o que vale.
- Não existe referência de mercado publicada específica para o setor de brindes na maioria dos indicadores.
- Os limites iniciais de alerta são propostas, não vêm de fonte.
- Este documento existe só no disco, em `~/projetos/_docs/Promo_360/`, que não é repositório. Passa para o repositório `Promo_360_V1` quando ele for criado.

---

## 7. Análise do ecossistema (23/12/2026)

Leitura das pastas `Promo_Ecossistema` e `Promo_Tarefas_Integra-o_Sistemas`, em cinco frentes. Relatórios completos, com `arquivo:linha` em cada item, na pasta `analise-ecossistema/`:

| Arquivo | Conteúdo |
|---|---|
| `A-kit-tarefas-eventos-acessos.md` | Tarefas, os 63 contratos de evento, acessos, calendário de horas úteis |
| `B-jornada-areas-pessoas.md` | Jornada do pedido, departamentos e funções reais, quadros e robôs, regras de acesso |
| `C-decisoes-regras-estado.md` | Decisões e regras do dono, estado das ligações, impostos, empresas do grupo |
| `D-sistemas-fichas.md` | Ficha dos 32 sistemas e o que o catálogo acrescenta |
| `E-legado-e-fontes.md` | O que a diretoria já recebia, etapas reais do legado, fórmulas, lições de falha |

Só leitura de arquivos: nenhum banco consultado. Os estados "construído / parcial / a construir" são os do manual.

### 7.1 Perguntas que o manual já responde

| Pergunta | Resposta do manual | Fonte |
|---|---|---|
| Q23, Q24, Q25 — prazos de Estoque, Gravação, Logística | Prazos por etapa já valem como regra: aceite 15 min, recebimento 4 h, triagem 8 h, laser 24 h, manuseio 8 h, expedição 24 h; estoque sem pedido 30 dias | DD-159 (21/12), conferida |
| Q40 — produtividade | Régua por função já escrita: closer R$ 400 mil e 30 pedidos por mês; mockup e cotação 8 h úteis; crédito 2 h úteis; perda de gravação até 2%. Tarefas: atribuídas concluídas no prazo, em horas úteis, sem contar tarefa criada para si | Relatório B |
| Q45 — frete interno × externo | No uso da empresa, interno = corrida Lalamove em São Paulo; externo = transportadora. A definição "interno = veículo próprio" do painel estava errada | Relatórios B, C e E |
| Q47 — piso de margem | Venda abaixo de 2× o custo gera aviso, não bloqueio. Alçada do vendedor 10%; acima, o Coordenador Comercial aprova. Markup padrão: custo × 2,15 | DD-150 (14/12), conferida; DD-56 |
| Q48 — rateio do frete | Por peso para transportadora; por valor só quando o frete é cobrado do cliente como percentual | DD-112 (13/12) e R167, conferidas |
| Calendário de horas úteis | Régua única: 08h–18h, segunda a sexta, feriados do DP | Relatório A |
| Frete por pedido | Evento `frete_final.apurado` já traz estimado, real, cobrado e assumido (assumido = real − cobrado, piso zero) | Relatório A |
| Tolerância de recebimento (Compras) | Quantidade ±3%, unitário ±R$ 0,50, total ±R$ 50, atraso até 2 dias só registrado | DD-136 (08/12), conferida |
| Comissão | Provisionada na formalização, firme 15 dias depois do pedido; único estorno é cancelamento | DD-21, conferida |

### 7.2 Limites do painel que divergem de regra do dono (vale a do dono)

| Item | Estava no painel | Regra do dono |
|---|---|---|
| 1ª resposta ao cliente | 60 min (Comunicação) | 15 e 30 min em horário comercial; RN-16 fala em 1 h útil — confirmar qual vale |
| Cliente parado | "inativo há 12 meses" | Palavra "inativo" saiu do vocabulário: ativo / ex-cliente / prospect; proteção de 180 dias (DD-41) |
| Perda de peças na gravação | 3% | 2% (RN-13) |
| Análise de crédito | 4 h | 2 h úteis (RN-07) |
| Inadimplência | 30 dias | 15 dias (RN-09) |
| Tarefa atrasada chega à direção | 5 dias | +2 dias; risco iminente com +3 |
| Tolerância de atraso no ponto | 5 min | 10 min no RH atual — confirmar com o DP |
| Revogação de acesso | 24 h | No mesmo dia |
| Setores do painel Pessoas | 9 setores | Faltam Manuseio e Embalagem (maior time), Logística e Tecnologia; "Atendimento" não é departamento; Arte são dois times |
| Ordem da jornada | Formalização antes do crédito; nota depois do despacho | Crédito vem antes da formalização; nota sai antes do despacho |
| Sentinela (painel Pessoas) | "não registra digitação nem tela" | Registra telas e teclas, e um fluxo ativo do legado lê o texto digitado. Ponto jurídico da seção 4 mantido |
| Origem do dado | Motivo de perda, revisões de layout e data do evento atribuídos ao Gifts | Motivo de perda = Champions; revisões de layout = Promo Design; data do evento = não existe |

Cada arquivo de `paineis/` abre com um bloco "CORREÇÕES PENDENTES" listando o que vale. O corpo do texto de cada painel ainda **não foi reescrito**; isso entra na página de aprovação.

### 7.3 Contradições com o manual

- **Painel no Champions.** DD-08, R13, DEC-16, RB-152 e a Onda 5 do plano ainda mandam construir o painel da diretoria dentro do Champions, com o resumo diário pelo Zapp. A Q11 (23/12) é mais recente. Enquanto o manual não for corrigido por PR, outro agente pode construir em duplicidade.
- **Relatórios sobre a VPS.** O plano-D23 (26/11) previa Metabase sobre o banco da VPS como base dos relatórios da diretoria. A Q6 é mais recente.
- **Usuários.** DD-99 (Central de Acessos no DP) × Q8 (master cria usuários). Decidido na Q52 (23/12): o usuário nasce no DP, conforme a DD-99; o painel só define o que cada um vê.
- **Margem.** DD-150 (margem só para o Coordenador Comercial) × liberação livre de painéis. Decidido na Q53: Rentabilidade só para o dono e o Coordenador Comercial.
- **Alertas.** A regra é "o sistema gera, o Zapp entrega". O painel pede o envio ao Zapp; a porta de envio do Zapp ainda está a construir.
- **Resumos por IA.** O Fator X hoje não está ligado ao Zapp, ao Hello nem ao e-mail; os resumos existentes estão dentro do Zapp e do Hello. Custo de IA por sistema não tem fonte única.
- **"Até 1 minuto".** O despacho de eventos roda a cada minuto, sem garantia de ordem; em falha, novas tentativas de 1 a 32 minutos. O painel mostra a hora de cada dado.
- **Ranking.** O Task Gifts tem ranking e desconto de pontos; o painel propôs "sem placar". Decidido na Q41: o painel compara as pessoas entre si.

### 7.4 Lacunas

- **Operação real fora dos sistemas novos.** Financeiro na VPS (cerca de 5.256 parcelas contra cerca de 20 títulos no Finance), compras e frete na VPS (cerca de 3.350 itens contra 34 pedidos no Supply), atendimento no Whaticket, telefonia no Bitrix. Das ligações entre sistemas, 1 passa dado real. Virou a Q51.
- **Promo 360 não é destino de nenhum dos 63 eventos** nem está na lista de leitores autorizados. A inscrição exige uma configuração em cada um dos 12 sistemas produtores.
- **Sem histórico.** Os eventos não reenviam o passado. Virou a Q55.
- **Sem chave comum** de pedido, cliente e colaborador entre os sistemas; o cruzamento por pessoa depende dela.
- **Tarefas.** O quadro é copiado em cada sistema, sem uso ainda, e não publica criação nem mudança de tarefa. "Quem delega para quem", "abertas por pessoa" e "tempo médio" não saem dos eventos. Não há visão de diretoria sobre tarefas.
- **Jornada por etapa.** O Champions tem 5 status; nenhuma etapa de produção devolve status a ele.
- **Sem evento algum:** contas a receber e caixa, ponto, falta e atestado, tempo de resposta do WhatsApp, e-mail, Lalamove, Sentinela, Visão, fila e causa de erro da gravação, motivo de perda, margem.
- **Gravação:** sem tempo padrão por técnica, capacidade nem causa do erro no Fast.
- **E-mail:** o Fuxico só rastreia e-mail enviado; a leitura do Gmail (DD-74) não está construída.
- **Pessoas:** o DP está com dados de demonstração e sem porta de saída; o ponto aparece em três sistemas (DP, Sentinela, Visão); a trava do termo de ciência (RN-36) está a construir no Sentinela e no Visão; o Visão não tem posto individual nem a regra dos 5 minutos.
- **Impostos:** três empresas emissoras, regime tributário não escrito, consulta ao contador pronta e não enviada.
- **Telas de indicadores existentes** em vários sistemas mostram número fixo ou sorteado; não servem de fonte. Leitura pronta hoje: a API do Fast e o aviso de status do Loggi.
- **Sem dono:** data do evento do cliente, chamados de TI, estágio de cada sistema.
- **Campos que faltam nos donos (adendo da frente de legado):** Promo Design sem fila de arte nem marcos de horário; Fast com a técnica fundida num campo só; Estoki sem tempo parado por setor; Supply marca pagamento como pago sozinho; a data-limite de despacho não existe no Loggi nem no Estoki.

### 7.5 O que a diretoria já recebia e precisa continuar

- **Resumo diário das 8h por WhatsApp**, com 7 números (faturamento, ticket médio, inadimplência, notas, mensagens, contatos ativos, execuções de automação). Com erro diário desde 05/12, sem aviso a ninguém. O resumo das 8h do Promo 360 (Q15) é o herdeiro.
- **Entregas paradas às 8h, contas da semana na segunda às 7h, "entregue sem faturamento".** Entram como itens do resumo diário e de "Precisa da sua atenção".
- **Lição do legado: alerta sem dono.** Uma rotina de saúde rodou 83 vezes em 6 meses sem entregar nada, e o WhatsApp ficou um mês caído sem ninguém notar. O painel Sistemas ganha "alerta que não chegou a ninguém" e "último envio do resumo diário".

### 7.6 Pedidos aos sistemas donos (depois da confirmação do dono, pelo mural)

Lista completa, uma linha por pedido, na seção 7 de cada relatório. Os principais:
- **Todos os produtores:** cadastrar o Promo 360 como destino de evento e liberar leitura dos indicadores. Sem carga do passado (Q55).
- **Champions:** motivo de perda obrigatório; data do evento do cliente; status por etapa da jornada.
- **Promo Design:** rodadas e versões de layout.
- **Fast:** tempo padrão, capacidade e causa do erro.
- **Loggi:** frete interno com pedido, quilometragem e custo.
- **DP:** porta de saída para ponto, faltas e afastamentos; usuários do painel na Central de Acessos.
- **Zapp:** porta de envio de alertas; tempo de resposta por conversa.
- **Fuxico:** leitura do Gmail e registro no Singu.
- **Kit de tarefas:** publicar criação e mudança de tarefa, com quem delegou.
- **Sentinela e Visão:** trava do termo de ciência; posto individual e regra dos 5 minutos no Visão.

### 7.7 Avisos

- Uma das frentes relatou cópia acidental de arquivo de credenciais em `~/projetos/_tmp/claude/manual/validacao/srv/H7/`. A pasta não existe nesse caminho na conferência feita depois: NÃO VERIFICADO.
- Ficou um rascunho duplicado em `~/projetos/_tmp/claude/promo360-E/notas-CONVERSAS.md.raw-bak`. Não foi apagado.
- Notas de trabalho das frentes em `~/projetos/_tmp/claude/promo360-C/`, `promo360-D/` e `promo360-E/`.

---

## 8. Pesquisas de aprofundamento pedidas pelo dono (23/12/2026)

Arquivos em `paineis/complementos/`. Conteúdo vindo dos relatórios das frentes; ainda não conferido linha a linha nem fundido nos painéis principais.

| Arquivo | Pedido do dono | Conteúdo |
|---|---|---|
| `27a-risco-de-furto.md` | "alertas de risco de furto" | 50 alertas (14 físicos, 18 de informação, 18 cruzados), indicadores, fluxo até o desfecho, pedidos aos sistemas |
| `27b-ausencia-do-setor.md` | "alertas de ausência do setor" | 39 alertas em 5 grupos, tabela de postos reais, pedidos aos sistemas |
| `36-previsoes.md` | "IA preditiva de vendas, impostos e contas a pagar" | Escada de maturidade, catálogo de previsões, desenho do cartão, 25 perguntas ao contador |
| `42-cruzamento-linha-do-dia.md` | "cruzamento Vision, Sentinela e tarefas" | 35 cruzamentos, linha do dia e linha do pedido, produtividade por função, regras da comparação entre pessoas |

### 8.1 Risco de furto
- Zero alerta não é zero furto: poucas fraudes são descobertas por vigilância ou monitoramento automático; a maior parte vem de aviso de alguém. O bloco abre com "pontos cegos" e mede como cada perda foi descoberta.
- Só vai ao WhatsApp o alerta com segundo sinal de outro sistema (câmera × romaneio × ponto × estoque).
- Controles de processo entram como indicador: cargas reconferidas de surpresa, conferência cega, quem pede e aprova a própria baixa.
- Fraude de vendas forjadas vira três alertas: comissão contada sem compra, nota ou entrega; pedido sem aprovação do cliente localizável; cancelamento depois da comissão firme.
- Janela de risco de quem vai sair: 90 dias antes, não só o aviso prévio; o gatilho vem do DP.
- Prova preservada antes de qualquer conversa; desfecho "inconclusivo"; pontuação por pessoa só em componentes, para ordenar a fila.
- Hoje não liga: o Visão não guarda vídeo; o Sentinela está sem regra; o Estoki não registra amostra, sobra, saída para gravação nem reconferência; não há chave comum de pedido.

### 8.2 Ausência do setor
- O manual registra 6 câmeras (DD-82, conferida): mede-se por setor, não posto por posto. Por pessoa e por posto nasce de sinais sem câmera: login e atividade no computador, início e fim de ordem no Fast, leitura de coletor ou crachá.
- Setor antes de pessoa: os 12 alertas críticos são de posto (expedição vazia com veículo na doca, máquina em uso sem operador, porta aberta sem ninguém). Nenhum alerta individual é crítico.
- "Minutos fora de cobertura" por pessoa vira cronômetro de banheiro por eliminação: sai do nível pessoa (Q59).
- O registro prova para os dois lados: presença após a batida, no intervalo ou fora do expediente é indício de hora extra; vira pedido de regularização.
- Faltam cadastros sem dono: efetivo mínimo por setor e horário, posto atribuído, quem cobre quem.
- O manual indica escritório em Rio Verde e operação em São Paulo; o painel precisa do recorte por unidade.

### 8.3 Previsões
- Vendas liga no dia 1, só com fato: pedidos fechados e orçamentos com chance-padrão por etapa, rotulada "premissa inicial". A parte estatística só sobe de degrau quando errar menos que a previsão simples.
- Guardar a previsão do dia é o pedido nº 1 (Q64): sem o registro não há como medir acerto.
- A conta é por regra ou estatística; o modelo de linguagem só explica em texto, e todo número citado tem de existir nos dados.
- Cartão padrão: número mais provável, faixa ("em 8 de cada 10 meses"), fato × estimado, acerto histórico, data da previsão, selo de maturidade ("Baseada em fatos", "Estimativa simples", "Modelo testado").
- Pedido grande sai da soma ponderada: os 5 maiores orçamentos aparecem como "sim ou não", em dois cenários.
- Caixa título a título, em 13 semanas, pela data provável de pagamento de cada cliente; três cenários; resposta = semana em que o caixa cruza o mínimo.
- Impostos em três estados (guia emitida, apurado, estimado), com uma ficha tributária por empresa emissora; sem a ficha, fica "aguardando contador".
- Sem 14º painel: as previsões ficam em Visão geral, Comercial e Financeiro, com uma página "posso confiar?" aberta por clique.
- Mudanças tributárias para 2027 citadas pela pesquisa vêm de fonte secundária: NÃO VERIFICADO no texto legal.

### 8.4 Cruzamento
- Linha do pedido além da linha da pessoa: tempo trabalhado × tempo de espera por etapa, voltas e passagem entre setores. Depende de eventos de início, que hoje não existem.
- Quatro estados por trecho do dia: ativo, parado, fora previsto, sem dado. Primeiro número da tela: "% do dia explicado".
- Ligação, WhatsApp e reunião entram como trilhas. Reunião, treinamento e visita não têm sistema dono.
- Indício só com duas fontes e repetição; o painel mede a taxa de indício descartado e revê a regra acima de 30%.
- Não há chave única de pessoa entre os sistemas: primeiro pedido, com o DP como dono.
- Comparação (Q41): posição só em grupo de 5 ou mais e amostra mínima de 20 (hoje closers e manuseio); nos demais, pessoa × prazo da etapa e × ela mesma; faixa em vez de posição quando a diferença é ruído; nunca em tela coletiva.
- Atividade fora do expediente tem destino obrigatório no DP.

### 8.5 Para o advogado e o contador
**Lista única e situação de cada pergunta (desde 25/12/2026):** `docs/juridico/PERGUNTAS-PENDENTES.md`. O dono leva as pautas ao advogado e ao contador.

Cada arquivo traz a própria lista (8 itens em furto, 10 em ausência, 8 no cruzamento; 25 perguntas ao contador em previsões). Quase todas as decisões trabalhistas citadas foram lidas em notícia, não no texto original, e estão marcadas assim nos arquivos.
