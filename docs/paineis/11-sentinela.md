# Painel Sentinela

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - O Sentinela captura tela e teclas; a trava do termo de ciência (RN-36) está a construir. Acesso só para a Diretoria e depois do termo.
> - A tela de indicadores atual do Sentinela tem número fictício; não serve de fonte.


**A pergunta que o painel responde:** a informação da empresa está saindo por onde não devia, as regras de uso do computador estão sendo seguidas — e dá para confiar no que o monitoramento está mostrando?

> Print de tela e gravação **não** vêm ao painel: cada item tem o botão "abrir no Sentinela". O painel só mostra nome, tipo, local, horário e contagens.

---

## 1. Cobertura — dá para confiar nos outros números?

É a primeira família de propósito: se o agente não está rodando, a ausência de violação não significa nada.

- **Computadores com agente ativo:** computadores e celulares corporativos que enviaram sinal nas últimas 24 horas úteis, dividido pelo total de equipamentos em uso cadastrados; mostrado como "X de Y". Fonte: Sentinela (agentes) + DP (quem está ativo, de férias ou afastado).
- **Agentes parados:** equipamentos de pessoas que estão trabalhando hoje e cujo agente não envia sinal há mais de 24 horas, com dias parados e dono do equipamento. Fonte: Sentinela + DP.
- **Agentes com versão desatualizada:** equipamentos rodando versão anterior à atual do agente, em quantidade e dias de atraso. Fonte: Sentinela.
- **Pessoas sem equipamento monitorado:** colaboradores ativos que usam computador e não têm nenhum agente vinculado. Fonte: DP + Sentinela.
- **Agente desligado ou removido:** vezes em que o agente foi interrompido, desinstalado ou bloqueado no período, por equipamento. Fonte: Sentinela.
- **Buracos de registro:** horas de jornada de cada pessoa em que não houve nenhum dado do agente (nem ativo, nem ocioso), somadas por dia. Fonte: Sentinela + DP (ponto).

## 2. Segurança da informação — a informação está saindo ou correndo risco?

- **Violações abertas por gravidade:** quantidade de violações ainda sem tratamento, separadas em crítica, alta, média e baixa. Fonte: Sentinela.
- **Violações por tipo de regra:** contagem por regra disparada (cópia para pendrive, envio para nuvem pessoal, e-mail pessoal, site bloqueado, programa não autorizado etc.), comparada ao mês anterior. Fonte: Sentinela.
- **Saída de arquivos para fora da empresa:** quantidade de arquivos e volume (MB) copiados para pendrive, enviados para nuvem pessoal ou anexados em e-mail pessoal, por canal de saída. Fonte: Sentinela (prevenção a vazamento).
- **Saídas bloqueadas × apenas registradas:** das tentativas de saída, quantas o sistema impediu e quantas só registrou. Fonte: Sentinela.
- **Acessos fora do horário:** sessões iniciadas fora da jornada cadastrada da pessoa (noite, fim de semana, férias, afastamento), com horário e duração. Fonte: Sentinela + DP (jornada e ponto).
- **Dispositivos desconhecidos:** pendrives, HDs externos e celulares conectados que não estão na lista de equipamentos autorizados, por computador e pessoa. Fonte: Sentinela.
- **Equipamento fora da área permitida:** vezes em que notebook ou celular corporativo saiu da cerca geográfica definida, dentro do horário de trabalho. Fonte: Sentinela (localização).

## 3. Tratamento e contestações — resolve-se a tempo, e o sistema está acertando?

- **Tempo até a primeira análise:** do disparo da violação até alguém abri-la e classificá-la (procedente, falso alarme, em apuração); mostrar mediana e o pior décimo, separados por gravidade. Fonte: Sentinela.
- **Tempo até o tratamento:** do disparo até o encerramento com decisão registrada; mediana e pior décimo, por gravidade, com a fila por responsável e dias parados. Fonte: Sentinela.
- **Violações não lidas:** quantidade que ninguém abriu, com a idade da mais antiga. Fonte: Sentinela.
- **Contestações abertas e prazo de resposta:** quantas aguardam decisão, idade da mais antiga, e tempo do pedido do colaborador até a resposta (mediana e quantas passaram do prazo combinado). Fonte: Sentinela.
- **Taxa de violações derrubadas:** violações anuladas (contestação aceita ou marcadas como falso alarme na análise) dividido pelo total de violações analisadas — é o falso positivo do sistema. Fonte: Sentinela.
- **Regras que mais erram:** a mesma taxa calculada regra por regra, ao lado de quantas violações cada regra gera por semana; regra com muito volume e muita derrubada está só fazendo barulho. Fonte: Sentinela.
- **Reincidência e desfecho:** pessoas com 3 ou mais violações procedentes do mesmo tipo em 30 dias, e como as violações encerradas terminaram (orientação, advertência, ajuste de regra, sem medida). Fonte: Sentinela + DP (advertências).

## 4. Uso do computador — como o equipamento é usado no dia a dia?

Fatos de uso, sem nota: nada aqui vira "produtividade %".

- **Tempo ativo:** horas do dia com teclado ou mouse em uso, por pessoa, comparado à própria média e à média do setor. Fonte: Sentinela.
- **Tempo ocioso:** horas com o computador ligado e sem uso, dentro da jornada. Fonte: Sentinela + DP (jornada).
- **Hora do primeiro e do último uso:** primeiro e último registro de atividade do dia, ao lado da entrada e saída do ponto. Fonte: Sentinela + DP (ponto).
- **Aplicativos e sites de trabalho × fora do trabalho, por função:** horas em aplicativos e sites da lista "de trabalho" do cargo contra horas fora dela; a lista é por função (o que é trabalho para vendas não é para o financeiro). Fonte: Sentinela + DP (cargo).
- **Aplicativos e sites sem classificação:** horas em itens que ainda não estão em nenhuma lista; enquanto esse número for alto, o indicador anterior não vale. Fonte: Sentinela.
- **Pessoas online agora:** quantas estão com sessão ativa neste minuto, por setor. Fonte: Sentinela.

## 5. Risco por pessoa — onde olhar primeiro?

Mostrado em componentes abertos, não em nota única. Serve para ordenar a fila de análise, não como prova contra ninguém.

- **Violações procedentes nos últimos 30 dias,** por gravidade. Fonte: Sentinela.
- **Saída de arquivos acima do próprio padrão:** volume da semana comparado à média das 8 semanas anteriores da própria pessoa e à média de quem tem a mesma função. Fonte: Sentinela.
- **Acessos fora do horário no mês,** em quantidade e horas. Fonte: Sentinela + DP.
- **Dispositivos desconhecidos conectados no mês.** Fonte: Sentinela.
- **Situação de atenção:** pessoa em aviso prévio, desligamento agendado ou com acesso a dados sensíveis (financeiro, carteira de clientes, preços). Fonte: DP + Singu (carteira).
- **Pontuação do Sentinela, aberta:** se o sistema calcular pontuação, mostrar ao lado quanto cada um dos componentes acima pesou e a data do último evento. Fonte: Sentinela.

## 6. Conformidade — o monitoramento está de pé perante a lei?

- **Termo de ciência assinado:** colaboradores com termo assinado e vigente dividido pelo total de colaboradores monitorados; lista nominal dos que faltam. Fonte: DP + Sentinela.
- **Monitorados sem termo:** equipamentos com agente ativo cujo usuário não tem termo assinado — deve ser sempre zero. Fonte: Sentinela + DP.
- **Política publicada e atualizada:** data da versão vigente da política de uso e quantos colaboradores deram ciência nessa versão (termo antigo não cobre coleta nova). Fonte: DP.
- **Retenção dos registros:** idade do registro mais antigo guardado, contra o prazo definido na política. Fonte: Sentinela.
- **Quem consultou os registros:** quantos acessos aos dados de monitoramento houve no período e por quem. Fonte: Sentinela (trilha de acesso).
- **Pedidos de colaboradores sobre seus dados:** pedidos de acesso ou explicação recebidos e prazo de resposta. Fonte: DP.

---

## Na tela de entrada

1. **Agentes ativos: X de Y** — vem primeiro porque diz se os outros cinco valem.
2. **Violações críticas e altas abertas** — o que precisa de decisão hoje (clique abre a lista: nome, tipo, local, horário).
3. **Saídas de arquivo para fora hoje** (pendrive, nuvem pessoal, e-mail pessoal) — é o risco que não se desfaz depois.
4. **Violações não lidas e idade da mais antiga** — mede se alguém está olhando.
5. **Contestações pendentes** (e quantas fora do prazo) — colaborador esperando resposta é passivo trabalhista crescendo.
6. **Pessoas online agora** — retrato do momento, por setor.

"Violações do dia" continua disponível a um clique, mas sai da entrada: contagem bruta sobe quando se liga uma regra nova e não diz nada sobre risco.

## Alertas

| O que sobe para "Precisa da sua atenção" | Limite inicial (ajustável) | Canal |
|---|---|---|
| Saída de arquivos em massa para destino pessoal | mais de 50 arquivos ou 200 MB em 1 hora, mesma pessoa | WhatsApp na hora |
| Violação crítica sem primeira análise | 1 hora útil | WhatsApp na hora |
| Agente ativo em equipamento de pessoa sem termo assinado | qualquer ocorrência | WhatsApp na hora |
| Agente desligado ou removido em equipamento de pessoa em aviso prévio ou com acesso sensível | qualquer ocorrência | WhatsApp na hora |
| Acesso fora do horário por pessoa de férias, afastada ou desligada | qualquer ocorrência | WhatsApp na hora |
| Cobertura do agente abaixo do mínimo | abaixo de 95% dos equipamentos em uso | Resumo das 8h |
| Agente parado | mais de 24 horas úteis | Resumo das 8h |
| Violação alta sem tratamento | mais de 1 dia útil | Resumo das 8h |
| Contestação sem resposta | mais de 5 dias úteis | Resumo das 8h |
| Regra errando demais | mais de 30% das violações da regra derrubadas no mês (mínimo 10 casos) | Resumo das 8h |
| Reincidência | 3 violações procedentes do mesmo tipo em 30 dias | Resumo das 8h |
| Dispositivo desconhecido conectado | qualquer ocorrência (agrupadas) | Resumo das 8h |
| Acesso fora do horário recorrente | mais de 3 dias no mês, mesma pessoa | Resumo das 8h |
| Registro guardado além do prazo da política | qualquer ocorrência | Resumo das 8h |

## OKRs

**Objetivo 1 — Confiar no que o monitoramento mostra.**
- Manter agentes ativos em [SUA META]% dos equipamentos em uso.
- Reduzir agentes parados há mais de 24 horas úteis para no máximo [SUA META].
- Zerar equipamentos monitorados sem termo de ciência assinado.

**Objetivo 2 — Tratar rápido o que é grave.**
- Reduzir o tempo até a primeira análise de violação crítica (mediana) para [SUA META] horas.
- Reduzir violações altas e críticas abertas há mais de 1 dia útil para [SUA META].

**Objetivo 3 — Menos alarme falso, mais alarme útil.**
- Reduzir a taxa de violações derrubadas de [VALOR ATUAL] para [SUA META]%.
- Revisar as [SUA META] regras que mais erram a cada mês.
- Responder contestações em até [SUA META] dias úteis.

**Objetivo 4 — Fechar as portas de saída da informação.**
- Reduzir o volume de arquivos enviados a destinos pessoais para [SUA META] por mês.
- Reduzir pessoas reincidentes no mesmo tipo de violação para [SUA META].

## Recortes e níveis

- **Níveis:** empresa → departamento → colaborador → equipamento.
- **Recortes:** gravidade; tipo de regra; canal de saída (pendrive, nuvem pessoal, e-mail pessoal); dentro × fora da jornada; local (sede, externo, fora da cerca); função/cargo; situação da pessoa (ativa, férias, afastada, aviso prévio); período (hoje, semana, mês, comparado ao mês anterior).
- **Comparações permitidas:** a pessoa contra a própria média e contra a média do setor ou da função. Sem lista ordenada de pessoas.
- **Descida:** número → lista (nome, tipo, local, horário) → botão que abre o item no Sentinela.

## Armadilhas

1. **Zero violação não é boa notícia sem cobertura.** Agente parado, versão velha ou regra desligada produzem o mesmo "zero" que um dia limpo. Por isso a cobertura abre o painel. (Uma regra alimentada por um único agente parece precisa só porque enxerga pouco — ClearPath.)
2. **Contagem bruta de violações engana.** Ligar uma regra nova faz o número subir; desligar uma regra barulhenta faz cair. O que mede o sistema é a taxa de derrubadas **por regra** e o tempo de tratamento — sempre em mediana e pior décimo, porque a média esconde o caso que ficou semanas parado.
3. **Nota de risco única aponta a pessoa errada.** Vendas e compras movimentam arquivo o dia todo e ficam "arriscadas" por fazer o trabalho; quem faz uma única cópia grave pode pontuar menos que quem faz cem exportações de rotina; e a nota cai com o tempo enquanto o arquivo copiado continua fora. Um estudo citado pela Jazz encontrou menos de 1 infrator real a cada 200 pessoas sinalizadas. Use os componentes para ordenar a fila; a decisão é de uma pessoa, olhando o que foi copiado, para onde e se há motivo de trabalho.
4. **Tempo ativo não é trabalho feito.** Teclado e mouse mexendo mostram presença, não entrega — e existe aparelho de mexer o mouse sozinho. O número só serve cruzado com tarefas, pedidos e atendimento no painel Pessoas. Decisão tomada só pelo sistema, sem análise humana, dá ao colaborador o direito de pedir revisão e explicação dos critérios (LGPD, art. 20).
5. **"Acesso fora do horário" tem dois lados.** É sinal de segurança, mas o mesmo registro é prova de jornada: o TST já aceitou horário de login e logout como base de cálculo de hora extra. Cada ocorrência recorrente precisa de destino: ou é risco, ou é hora a pagar/compensar.
6. **O que derruba o monitoramento na Justiça não é monitorar, é como.** Resumo objetivo do que a lei e os tribunais pedem: (a) **equipamento e e-mail da empresa**, com regra interna conhecida dizendo que há monitoramento e que não há expectativa de privacidade — o TST valida; e-mail e contas **pessoais** são vedados; (b) **termo que diga o que é coletado**, não um genérico "ferramentas de trabalho" — foi essa distância que expôs o caso de um grande banco em 2025; termo antigo não cobre coleta nova; (c) **só o necessário para a finalidade declarada**: captura de tela, registro de tudo que é digitado, câmera/microfone e localização fora do horário são o degrau de risco mais alto e pedem justificativa escrita; (d) **registro da análise** (teste de equilíbrio do legítimo interesse; relatório de impacto pode ser exigido pela autoridade de proteção de dados); (e) **prazo de guarda definido e cumprido** e acesso restrito com trilha. A família Conformidade existe para manter esses cinco itens à vista.

## Referências de mercado

Referências externas — não são metas.

- **Demora para conter incidente interno:** média de 72 dias em 2018, com só 16% contidos em menos de 30 dias (Ponemon 2018, via Proofpoint). Edições mais recentes do mesmo estudo citam 81 dias (relatório 2025) e 67 dias (relatório 2026) — *números vistos em resumo de busca, relatório original não lido*.
- **Descuido pesa mais que má-fé:** 64% dos incidentes internos vieram de colaborador ou terceiro descuidado (Ponemon 2018, via Proofpoint); 56% em 2022 (Ponemon 2022, via Proofpoint).
- **Pontuação de risco tem muito falso alarme:** menos de 1 em 200 usuários sinalizados era de fato um infrator (estudo de 2026 citado pela Jazz Security — fornecedor com interesse no tema).
- **Como fornecedores pesam a pontuação:** alerta crítico 30 pontos, alto 15, médio 5, baixo 1 (Proofpoint); peso do incidente cai pela metade a cada ~30 dias (Palo Alto) — ambos citados pela Jazz Security.
- **Cobertura de agente:** o exemplo usado em relatório executivo é "98% dos equipamentos cobertos", com a orientação de explicar o que são os 2% restantes; exemplo de prazo para conter incidente grave em equipamento: 4 horas (Clearnetwork — são exemplos, não padrão de mercado).
- **Tempo de resposta:** a recomendação é reportar mediana e percentil 90, não média (Clearnetwork).
- **Falso positivo:** as fontes consultadas não dão número-alvo; a orientação é medir por regra e fixar meta a partir do próprio histórico (ClearPath; CISO Platform fala em "próximo de zero" sem valor).
- **Sanção:** multa de até 2% do faturamento, limitada a R$ 50 milhões por infração (LGPD, citado por Grando Limberger Advogados).

## Fontes

Páginas lidas:
- https://www.cisoplatform.com/profiles/blogs/top-6-metrics-for-your-data-loss-prevention-program
- https://jazz.security/dlp-explained/dlp-basics/what-is-user-risk-scoring/
- https://clearnetwork.com/security-operations-metrics-that-matter-kpis-for-risk-reduction-response-speed-and-executive-reporting/
- https://clearpathsecurity.co.uk/measuring-detection-quality-and-false-positives-for-technical-teams/
- https://www.proofpoint.com/us/blog/insider-threat-management/new-ponemon-institute-study-insider-threats-lead-big-losses-and
- https://www.proofpoint.com/us/blog/insider-threat-management/role-of-cyber-negligence-in-insider-threats-how-to-fix
- https://www.psychologytoday.com/ca/blog/the-art-of-self-improvement/202405/the-dangers-of-confusing-activity-with-productivity
- https://grandolimberger.com/blog/monitoramento-digital-lgpd-caso-itau
- https://monitorcorp.com.br/sua-empresa-pode-monitorar-funcionarios-o-que-a-lgpd-realmente-diz/ (fornecedor de software de monitoramento)
- https://blog.grancursosonline.com.br/o-monitoramento-de-e-mails-e-o-direito-do-trabalho/ (processos do TST citados: AIRR-1461-48.2010.5.10.0003; AIRR-1417-87.2010.5.10.0016; RR-61300-23.2000.5.10.0013 — acórdãos originais não conferidos)

Vistas só no resumo da busca (não lidas por inteiro):
- https://www.helpnetsecurity.com/2026/02/26/insider-risk-costs-2026/
- https://ponemon.org/news-updates/blog/security/lessons-learned-from-the-2026-global-cost-of-insider-risks.html
- https://www.conjur.com.br/2019-nov-12/tst-permite-calculo-hora-extra-base-login-sistema/
- https://www.mattosfilho.com.br/unico/anpd-legitimo-interesse-lgpd/
- https://www.migalhas.com.br/depeso/327743/impactos-da-lgpd-no-monitoramento-de-empregados
- https://www.advisory.com/daily-briefing/2022/06/29/employee-monitoring
- https://blog.7ai.com/how-to-reduce-alert-fatigue
- https://www.acinh.com.br/noticia/uso-indevido-de-e-mail-e-equipamentos-corporativos-pode-justificar-justa-causa-decide-tst (leitura falhou)
