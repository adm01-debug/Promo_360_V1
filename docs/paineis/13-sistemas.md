# Painel Sistemas

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - A view `evento_fila_saude` do kit já calcula a idade do dado mais antigo não entregue, mas só para uso interno, sem porta de saída.
> - Novos indicadores vindos do legado: "alerta que não chegou a ninguém" e "último envio do resumo diário" (rotina de saúde rodou 83 vezes sem entregar; WhatsApp um mês caído sem aviso).
> - Despacho de eventos: a cada minuto, sem garantia de ordem; em falha, novas tentativas de 1 a 32 minutos. Estágio de cada sistema e chamados de TI não têm dono.


**A pergunta que o painel responde:** os sistemas da empresa estão de pé, conversando entre si, protegidos e dentro do orçamento — e o que depende de mim para destravar?

> Como ler: este painel não mede programador. Mede se a operação pode confiar nos sistemas. Cada sistema aparece com o seu **estágio** (em construção, em implantação, em uso): sistema em implantação sem usuários ou sem dados não é defeito e não gera alerta de uso.

---

## 1. Disponibilidade e experiência — os sistemas estão de pé e quem usa sente isso?

- **Sistemas fora do ar agora:** quantos e quais sistemas não responderam ao teste automático de acesso (abrir a tela inicial e fazer uma consulta simples ao banco) no último minuto. Fonte: verificação automática do próprio painel + provedor de hospedagem.
- **Minutos de interrupção em horário comercial, no mês:** soma dos minutos em que cada sistema ficou fora ou inutilizável entre a abertura e o fechamento da empresa, com cada ocorrência listada pelo nome e pelo processo afetado (orçamento, pedido, emissão de NF, expedição). Substitui o "percentual no ar", que esconde quando a queda aconteceu. Fonte: verificação automática do painel.
- **Tempo para perceber e tempo para voltar:** dois relógios que partem do início real do problema — até o primeiro aviso (e quem percebeu primeiro: o alarme ou o usuário; se foi o usuário, o monitoramento falhou) e até o sistema voltar a funcionar. Mostrados em mediana e no pior caso do mês, nunca só em média. Fonte: painel + registro de ocorrências.
- **Ocorrências repetidas:** das ocorrências do mês, quantas já tinham acontecido antes pelo mesmo motivo. Repetição alta = está se remendando, não resolvendo. Fonte: registro de ocorrências.
- **Erros vistos pelo usuário:** quantas vezes uma tela mostrou erro ou uma ação falhou ÷ total de ações, por sistema, e quantos usuários diferentes foram atingidos. Fonte: registro de erros de cada sistema.
- **Lentidão:** percentual das telas e ações que demoraram mais de 3 segundos para responder, por sistema, e as 5 telas mais lentas. Fonte: registro de desempenho de cada sistema + provedor de hospedagem.
- **Chamados abertos:** pedidos de ajuda e relatos de problema em aberto, por sistema, com dias em aberto e o mais antigo em destaque. Fonte: promo-tarefas (canal de chamados a confirmar).

## 2. Integrações — os sistemas estão conversando e o dado chega inteiro?

- **Ligações paradas:** quantas ligações entre sistemas estão sem entregar agora (ex.: pedido fechado que não chegou a compras), com a origem, o destino e há quanto tempo. Fonte: fila de mensagens de cada sistema.
- **Mensagens enviadas contra entregues:** das mensagens que um sistema mandou a outro no dia, quantas foram confirmadas como recebidas e processadas; a diferença é o que se perdeu ou está preso. Fonte: sistema de origem (enviadas) + sistema de destino (confirmadas).
- **Idade do dado mais antigo não entregue:** há quanto tempo está esperando a mensagem mais velha de cada fila. Uma fila pequena com um item parado há 2 dias é pior que uma fila grande andando. Fonte: fila de mensagens de cada sistema.
- **Mensagens rejeitadas aguardando conserto:** mensagens que o destino recusou (dado incompleto, formato errado) e que estão separadas esperando correção, por ligação e por motivo. Fonte: fila de rejeitadas de cada sistema.
- **Divergência entre o dono do dado e as cópias:** conferência diária que compara, para cada dado com dono único (produtos, clientes, fornecedores, colaboradores), a contagem e uma amostra de registros no sistema dono contra os sistemas que consomem; resultado em número de registros diferentes. Fonte: sistema dono + sistemas consumidores.
- **Há quanto tempo cada sistema não manda indicador ao painel:** minutos desde o último envio de cada sistema, separando "o sistema está mudo" (problema) de "o sistema está no ar mas não houve movimento" (normal à noite e em implantação). Fonte: painel + sinal de vida de cada sistema.
- **Rotinas automáticas com falha:** tarefas agendadas (sincronizações, envios, cálculos noturnos) que falharam ou não rodaram no horário, por sistema, com a última vez que funcionaram. Fonte: agendador de cada banco/sistema.

## 3. Mudanças nos sistemas — as correções e novidades chegam rápido e sem quebrar?

> São as medidas de entrega de software mais usadas no mundo (conhecidas como DORA), traduzidas. Leem-se em conjunto: velocidade sem estabilidade não vale, e vice-versa. Como aqui o código é escrito por agentes de IA, a atenção vai primeiro para a estabilidade.

- **Frequência de publicação:** quantas vezes por semana cada sistema recebeu uma versão nova em uso real. Fonte: repositório de código + provedor de hospedagem.
- **Tempo até publicar:** horas entre uma mudança ficar pronta e ela estar em uso real, separando o tempo de máquina (verificações automáticas) do tempo de espera por aprovação. Fonte: repositório de código + provedor de hospedagem.
- **Publicações com falha:** das publicações do mês, percentual que exigiu intervenção imediata (voltar à versão anterior ou correção de emergência). Fonte: repositório de código + registro de ocorrências.
- **Tempo de recuperação de publicação com falha:** minutos entre a publicação que quebrou e o sistema voltar ao normal. Fonte: provedor de hospedagem + registro de ocorrências.
- **Publicações de emergência:** percentual das publicações que não estavam planejadas e só existiram para apagar incêndio. Fonte: repositório de código.
- **Verificações automáticas quebradas:** sistemas cuja bateria de testes automáticos está falhando ou impedida de rodar, e há quantos dias. Enquanto está quebrada, nenhuma mudança naquele sistema é conferida antes de ir ao ar. Fonte: repositório de código.
- **Aguardando sua aprovação:** mudanças prontas que só o dono pode liberar (alteração no banco de dados em uso real, custo novo, exclusão de dado, configuração de segurança), em quantidade e dias de espera, com a mais antiga em destaque e botão para decidir. Fonte: repositório de código + mural de tarefas dos agentes.

## 4. Dados e backup — se algo se perder hoje, quanto eu recupero e em quanto tempo?

- **Último backup de cada banco:** data e hora da última cópia de segurança concluída com sucesso, por banco, e onde ela está guardada (no provedor e fora dele). Fonte: provedor do banco + rotina de backup externa.
- **Quanto de trabalho eu perderia:** horas desde o último backup válido de cada banco — é o tanto de digitação e movimento que sumiria se o banco se perdesse agora. Fonte: provedor do banco + rotina de backup.
- **Último teste de restauração:** data em que o backup de cada banco foi de fato restaurado num ambiente de teste e conferido (tabelas e contagens batem). Backup nunca restaurado é uma esperança, não uma garantia. Fonte: rotina de teste de restauração.
- **Tempo para restaurar:** quanto demorou a última restauração de teste de cada banco — é o tempo que a empresa ficaria parada num desastre. Fonte: rotina de teste de restauração.
- **O que fica fora do backup:** para cada sistema, se os arquivos anexados (artes, fotos, documentos, áudios) têm cópia própria — o backup do banco normalmente não os inclui. Fonte: provedor do banco + rotina de backup.
- **Crescimento do banco:** tamanho atual de cada banco, crescimento no mês e percentual do limite do plano contratado já usado, com a data estimada em que o limite será atingido. Fonte: provedor do banco.
- **Backups com falha:** rotinas de backup que falharam ou não rodaram nos últimos 7 dias, por banco. Fonte: rotina de backup.

## 5. Segurança — tem porta aberta?

- **Credenciais expostas:** senhas e chaves de acesso encontradas onde não deveriam estar (no código, em conversas, em arquivos), em quantidade, e há quantos dias a mais antiga está sem ser trocada. Só conta como resolvida quando a chave é trocada — apagar do lugar não basta. Fonte: varredura automática do repositório de código.
- **Idade da pior falha conhecida:** dias em aberto da falha de segurança grave mais antiga em componentes de terceiros usados pelos sistemas, e quantas falhas graves estão abertas ao todo. Fonte: varredura automática do repositório de código.
- **Acessos de administrador:** quantas contas têm poder total em cada sistema e em cada fornecedor de nuvem, quantas foram criadas no mês, e quantas chaves de acesso total existem e quando foram trocadas pela última vez. Fonte: cada sistema + provedores de nuvem.
- **Contas de ex-colaboradores ativas:** pessoas desligadas que ainda têm conta ativa em algum sistema, e-mail ou fornecedor, com os dias desde o desligamento. A meta natural é zero em 24 horas. Fonte: DP (desligamentos) cruzado com as contas de cada sistema.
- **Tentativas de login suspeitas:** sequências de senha errada, acesso de país ou horário fora do padrão e acesso simultâneo de lugares diferentes, por sistema e por conta. Fonte: registro de acesso de cada sistema.
- **Contas sem verificação em duas etapas:** percentual das contas (e, à parte, das contas de administrador) que entram só com senha. Fonte: cada sistema + provedores de nuvem.
- **Tabelas com dado exposto:** tabelas dos bancos sem regra de "quem pode ver o quê" ativada, por sistema. Fonte: verificação automática de cada banco.

## 6. Custo e uso — quanto custa manter e quem está usando?

- **Custo mensal por sistema:** soma de banco, hospedagem, armazenamento, envio de mensagens e IA atribuída a cada sistema, contra o mês anterior; para sistemas já "em uso", também dividido pelos usuários ativos (custo por usuário). Fonte: faturas dos fornecedores de nuvem + Finance (contas a pagar) + registro de acesso.
- **Custo mensal por fornecedor de nuvem:** quanto vai para cada fornecedor (banco, hospedagem, repositório de código, IA, mensageria), contra o orçamento e com projeção para o fim do mês pelo ritmo atual. Fonte: faturas dos fornecedores + Finance.
- **Custo de IA:** gasto do mês com inteligência artificial, separado em dois: IA que constrói os sistemas (agentes programadores) e IA que roda dentro dos sistemas (resumos, previsões, atendimento); por sistema e por tipo de tarefa. Fonte: Fator X + faturas dos fornecedores de IA.
- **Estouro contra o orçamento:** diferença entre o gasto projetado para o mês e o orçamento, por fornecedor, e os itens que mais cresceram na semana. Fonte: faturas dos fornecedores + Finance.
- **Gasto sem uso:** recursos pagos sem utilização no mês (projetos parados, bancos de teste esquecidos, complementos contratados e não usados), em reais. Fonte: faturas dos fornecedores + provedor.
- **Usuários ativos por sistema:** pessoas diferentes que usaram cada sistema na semana ÷ pessoas que deveriam usar (pelo cargo e setor), mostrado só para sistemas já "em uso". Fonte: registro de acesso de cada sistema + DP (quem deveria usar).
- **Estágio e uso de cada sistema:** cada sistema marcado como em construção, em implantação ou em uso, com a data prevista de entrada em uso; para os "em uso", dias desde o último acesso real. Sistema "em uso" sem acesso há 30 dias vira pergunta: desligar, juntar a outro ou retomar? Fonte: cadastro de sistemas do painel + registro de acesso.
---

## Na tela de entrada

1. **Sistemas fora do ar agora** (e minutos de interrupção em horário comercial no mês) — é a pergunta número um; zero é o estado normal.
2. **Ligações paradas e idade do dado mais antigo não entregue** — sistema no ar com integração parada é a falha que ninguém vê até o pedido sumir.
3. **Backup: banco com cópia mais antiga e banco sem teste de restauração há mais tempo** — o risco de maior dano e o mais silencioso.
4. **Segurança: credenciais expostas sem trocar e contas de ex-colaboradores ativas** — duas portas abertas que se fecham com ação simples.
5. **Aguardando sua aprovação** (quantidade e dias) — o único número da tela que depende só do dono para andar.
6. **Custo do mês contra o orçamento, com projeção** — evita a surpresa na fatura.

Ficam um clique abaixo as medidas de mudança (frequência, falha, recuperação) e de uso: são tendência, não urgência.

## Alertas

| O que sobe | Limite inicial (ajustável) | Canal |
|---|---|---|
| Sistema já em uso fora do ar em horário comercial | 5 minutos seguidos | WhatsApp na hora |
| Ligação entre sistemas parada | dado mais antigo não entregue há mais de 30 minutos em horário comercial | WhatsApp na hora |
| Credencial exposta | qualquer ocorrência | WhatsApp na hora |
| Conta de ex-colaborador ainda ativa | 24 horas após o desligamento | WhatsApp na hora |
| Backup de banco em uso real sem sucesso | mais de 26 horas desde o último | WhatsApp na hora |
| Login suspeito em conta de administrador | qualquer ocorrência | WhatsApp na hora |
| Gasto fora do padrão em um fornecedor | gasto do dia 3 vezes acima da média diária, ou projeção do mês acima de 120% do orçamento | WhatsApp na hora |
| Publicação com falha que não voltou ao normal | 30 minutos | WhatsApp na hora |
| Sistema mudo para o painel | sem enviar sinal de vida há 15 minutos (sinal de vida, não movimento) | resumo das 8h (na hora se o sistema é crítico) |
| Rotina automática com falha | 2 falhas seguidas | resumo das 8h |
| Teste de restauração vencido | mais de 90 dias sem teste | resumo das 8h |
| Falha grave de segurança em componente de terceiro | aberta há mais de 10 dias úteis | resumo das 8h |
| Mudança aguardando aprovação do dono | mais de 2 dias úteis | resumo das 8h |
| Verificações automáticas quebradas | mais de 1 dia | resumo das 8h |
| Divergência entre dono do dado e cópia | qualquer diferença na conferência diária | resumo das 8h |
| Banco perto do limite do plano | 80% do limite | resumo das 8h |
| Projeção de gasto acima do orçamento | acima de 100% | resumo das 8h |

Sistemas "em construção" ou "em implantação" não disparam alertas de disponibilidade, uso ou falta de dados — só de segurança, backup e custo.

## OKRs

**Objetivo 1 — A operação nunca para por causa de sistema.**
- Minutos de interrupção em horário comercial nos sistemas em uso: no máximo [SUA META] por mês.
- Problemas percebidos pelo alarme antes do usuário: [SUA META]%.
- Ocorrências repetidas pelo mesmo motivo: no máximo [SUA META] por trimestre.

**Objetivo 2 — Nenhum dado se perde entre os sistemas nem em desastre.**
- 100% dos bancos em uso com backup de menos de 24 horas e teste de restauração feito no trimestre: [SUA META] bancos.
- Idade máxima de dado não entregue entre sistemas em horário comercial: [SUA META] minutos.
- Divergências entre dono do dado e cópias na conferência diária: [SUA META].

**Objetivo 3 — Fechar as portas abertas.**
- Credenciais expostas trocadas em até [SUA META] horas; nenhuma pendente no fim do trimestre.
- Contas de ex-colaboradores ativas após 24 horas: [SUA META].
- Contas de administrador com verificação em duas etapas: [SUA META]%.

**Objetivo 4 — Mudar com segurança e gastar com controle.**
- Publicações com falha abaixo de [SUA META]%.
- Tempo de espera por aprovação do dono abaixo de [SUA META] dias úteis.
- Gasto mensal de nuvem e IA dentro de [SUA META]% do orçamento, com gasto sem uso abaixo de R$ [SUA META].

## Recortes e níveis

- **Níveis:** empresa (todos os sistemas) → sistema → componente (banco, telas, rotinas automáticas, ligações). Onde houver pessoa (acessos, contas, uso): empresa → departamento → colaborador.
- **Recortes:** sistema; estágio (em construção, em implantação, em uso); criticidade para a operação (para o pedido se cair? sim/não); fornecedor de nuvem; ligação (origem → destino); dono do dado; tipo de ocorrência; horário comercial × fora de horário; agente/origem da mudança; departamento usuário.
- **Descida típica:** número da entrada → lista de sistemas com semáforo → sistema → item (ocorrência, fila, backup, conta), com botão que abre o sistema ou o fornecedor dono do item.

## Armadilhas

1. **"99,9% no ar" como manchete.** 99,9% ainda permite cerca de 43 minutos fora por mês, e o percentual não diz se foram às 3h de domingo ou no fechamento do mês, nem se foi uma queda ou doze. Mostrar minutos de interrupção em horário comercial, com cada ocorrência pelo nome. E 100% não é meta: cada degrau a mais de disponibilidade custa muito mais que o anterior.
2. **Tempo médio de recuperação.** Uma única queda grande triplica a média (exemplo publicado: cinco ocorrências de 18, 25, 32, 41 e 290 minutos dão média de 81 e mediana de 32). Com poucas ocorrências por mês, a média oscila por acaso: usar mediana + pior caso e ler a tendência no trimestre. O relógio começa quando o problema começou, não quando alguém o registrou.
3. **"A rotina rodou" não quer dizer "o dado chegou".** Tarefa concluída sem erro pode ter levado dado velho ou pela metade. E dado antigo no destino pode ser só falta de movimento na origem (noite, sistema em implantação), não falha. Por isso o painel separa sinal de vida de movimento, e confere contagens na origem contra o destino.
4. **"Tem backup" sem teste de restauração.** O número que protege é a data do último teste de restauração, não a do último backup. O backup do banco também não inclui os arquivos anexados nem sobrevive à exclusão do projeto no provedor: por isso a cópia fora do provedor aparece à parte.
5. **Velocidade de publicação como troféu.** As medidas de entrega servem para o sistema melhorar contra ele mesmo, não para comparar sistemas ou agentes; viradas em meta, passam a ser manipuladas. Com código feito por IA a pesquisa aponta o risco do lado da estabilidade: ler sempre frequência junto com publicações com falha, e nunca uma sozinha.
6. **"Sem uso" tratado como defeito, e contagens que crescem por bom motivo.** Sistema em implantação sem usuário é estágio, não problema. E mais ocorrências registradas ou mais falhas de segurança encontradas no começo costuma ser sinal de que se passou a olhar — não de que piorou.

## Referências de mercado

*(Referência externa — não é meta. São números de empresas de software e de pesquisas internacionais; nenhum é específico de PME brasileira.)*

- **Entrega de software (pesquisa DORA 2024), por faixa de desempenho:** elite — publica sob demanda, menos de 1 dia até publicar, 5% de publicações com falha, recupera em menos de 1 hora; alta — de diária a semanal, 1 dia a 1 semana, 20%, menos de 1 dia; média — de semanal a mensal, 1 semana a 1 mês, 10%, menos de 1 dia; baixa — de mensal a semestral, 1 a 6 meses, 40%, 1 semana a 1 mês. Menos de 20% das organizações estão na faixa elite. As faixas mudam todo ano e os dados são declarados pelos respondentes. Fonte: Octopus Deploy, resumindo o relatório DORA 2024.
- **IA e estabilidade (DORA 2024):** cada 25% a mais de adoção de IA esteve associado a 7,2% menos estabilidade de entrega e 1,5% menos vazão (correlação, não causa); o relatório de 2025 apontou melhora na vazão, com a preocupação de estabilidade mantida. Fonte: relatório DORA 2024 e cobertura, vistos no resumo da busca.
- **Disponibilidade:** 99,9% permite cerca de 43 minutos fora por mês (CIO.com); 97% a 99% é descrito como comum e aceitável, com alguns setores entre 99,5% e 99,9% (Insight Partners). "100% provavelmente nunca é a meta certa" e cada incremento de confiabilidade pode custar 100 vezes mais que o anterior (livro de SRE do Google).
- **Backup do provedor de banco usado:** cópia diária com 7 dias de retenção no plano Pro, 14 no Team e até 30 no Enterprise; recuperação a qualquer instante é complemento pago, com perda máxima de 2 minutos no pior caso; plano gratuito não tem backup automático; arquivos anexados não entram no backup do banco; excluir o projeto apaga os backups. Fonte: documentação da Supabase.
- **Teste de backup:** mais de 60% das empresas testam o plano de recuperação menos de uma vez por ano ou nunca (Kroll Ontrack, Reino Unido e Alemanha); 72% das PMEs alemãs raramente ou nunca testam a recuperação. Recomendação citada: testar ao menos a cada 12 meses, e a cada 3 meses nos sistemas críticos. Fontes vistas no resumo da busca (BetaNews, Silicon.eu, Entrepreneur); várias são de fornecedores de backup.
- **Credenciais expostas:** 23,8 milhões de novas chaves e senhas vazadas em repositórios públicos em 2024 (+25%); 70% das chaves detectadas em 2022 continuavam válidas. Fonte: GitGuardian, State of Secrets Sprawl 2025, visto no resumo da busca.
- **Credenciais roubadas:** vetor inicial em 22% das violações de dados (Verizon DBIR 2025); ransomware presente em 88% das violações envolvendo pequenas e médias empresas. Fonte: cobertura do relatório, vista no resumo da busca (o infográfico oficial não pôde ser lido).
- **Contas de ex-colaboradores:** pesquisas declaratórias variam muito — de 28% a quase 80% dos ex-funcionários dizem ter mantido algum acesso depois de sair. Fontes vistas no resumo da busca (Augmentt, PasswordManager.com, Sagiss 2026); são pesquisas de fornecedores, usar só como ordem de grandeza.
- **Custo de nuvem:** 29% do gasto com nuvem é estimado como desperdício (primeira alta em cinco anos; era 27% no ano anterior), puxado por custos de IA. Fonte: Flexera, State of the Cloud 2026 (estimativa dos próprios respondentes). Variação saudável entre orçado e realizado: ±5% a 10%; precisão de previsão para o mês seguinte: 90% ou mais. Fonte: guias de gestão de custo de nuvem (Ramp, DoiT), vistos no resumo da busca.
- **Prazo para corrigir falha grave:** exemplo de regra interna citado — falhas críticas corrigidas em até 10 dias úteis. Fonte: Device42, visto no resumo da busca.

## Fontes

Lidas na íntegra:
- https://dora.dev/guides/dora-metrics/
- https://octopus.com/blog/2024-devops-performance-clusters
- https://sre.google/sre-book/embracing-risk/
- https://www.cio.com/article/4239738/the-metric-that-makes-your-it-org-look-healthier-than-it-is.html
- https://supabase.com/docs/guides/platform/backups
- https://rootly.com/incident-response/metrics
- https://www.datadoghq.com/knowledge-center/data-freshness/
- https://www.insightpartners.com/ideas/non-technical-ceo-here-are-the-6-metrics-you-should-care-about/
- https://www.flexera.com/about-us/press-center/flexera-finds-cloud-value-is-rising-while-ai-waste-grows

Consultadas pelo resumo da busca (página não aberta ou ilegível):
- https://services.google.com/fh/files/misc/2024_final_dora_report.pdf
- https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report
- https://getdx.com/blog/2024-dora-report
- https://www.splunk.com/en_us/blog/learn/sre-metrics-four-golden-signals-of-monitoring.html
- https://betterstack.com/community/guides/monitoring/sre-golden-signals/
- https://www.infoq.com/articles/mtt-metrics-incident-response
- https://incident.io/incident-metrics-pulse
- https://conduktor.io/glossary/data-freshness-monitoring-sla-management
- https://docs.aws.amazon.com/streams/latest/dev/data-delivery-monitoring.html
- https://www.kaseya.com/blog/backup-testing/
- https://betanews.com/2015/12/02/two-thirds-of-companies-dont-regularly-test-their-disaster-recovery-plans
- https://silicon.eu/three-quarters-of-german-smes-do-not-regularly-test-their-backups-17399.html
- https://www.entrepreneur.com/science-technology/how-to-ensure-your-data-backup-recovery-system-doesnt-fail/498233
- https://www.kaseya.com/pt-br/blog/backup-strategy-guide/
- https://ramp.com/blog/finops-kpis
- https://www.doit.com/blog/finops-kpis/
- https://www.finops.org/framework/scope/public-cloud/
- https://stackpulsar.com/blog/ai-coding-agent-finops/
- https://dev.to/naveedkumbhar/finops-for-ai-how-to-track-and-reduce-llm-token-costs-2l9m
- https://www.verizon.com/business/resources/infographics/2025-dbir-smb-snapshot.pdf (PDF ilegível pela ferramenta)
- https://www.helpnetsecurity.com/2025/04/23/verizon-2025-data-breach-investigations-report-dbir/
- https://blog.gitguardian.com/the-state-of-secrets-sprawl-2025/
- https://www.channelinsider.com/security/managed-services/sagiss-employee-offboarding-security-risks/
- https://jumpcloud.com/blog/former-employee-accounts-in-your-saas-stack
- https://www.darkreading.com/threat-intelligence/almost-half-of-former-employees-say-their-passwords-still-work
- https://www.device42.com/vulnerability-management-best-practices/vulnerability-management-metrics/
- https://cmitsolutions.com/overlandpark-ks-1046/blog/visibility-vs-noise-what-every-ceo-needs-to-see-on-their-it-dashboard-and-what-to-ignore/
- https://www.datadoghq.com/blog/datadog-executive-dashboards/
