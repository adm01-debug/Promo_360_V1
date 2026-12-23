# Painel Visão

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - O Visão não tem posto individual nem a regra dos 5 minutos (Q43, Q49); a trava do termo de ciência está a construir.
> - A tela de indicadores atual do Visão tem número fictício; não serve de fonte.


**A pergunta que o painel responde:** as câmeras estão enxergando e gravando, os alertas estão sendo atendidos, o patrimônio e as pessoas estão protegidos — e quem está (ou não está) no posto agora?

> Vídeo e foto **não** vêm ao painel: cada item tem o botão "abrir no Visão". O painel só mostra câmera, tipo, local, horário e contagens.

---

## 1. Saúde das câmeras — a empresa está enxergando e gravando?

Vem primeiro: câmera fora do ar ou sem gravar produz "nenhum alerta", igual a um dia tranquilo.

- **Câmeras no ar, degradadas e fora:** quantas estão transmitindo normalmente, quantas com imagem ruim (escura, borrada, obstruída, deslocada) e quantas sem sinal; mostrado como "X de Y". Fonte: Visão.
- **Tempo fora do ar:** minutos sem sinal por câmera no período, e câmeras que caem repetidamente (candidatas a troca). Fonte: Visão.
- **Gravação funcionando:** câmeras que estão no ar **e** com gravação confirmada nas últimas 24 horas, dividido pelo total — câmera ao vivo sem gravar não serve de prova. Fonte: Visão.
- **Dias de gravação disponíveis × exigidos:** quantos dias para trás existe vídeo de cada câmera, contra o prazo de guarda definido na política. Fonte: Visão.
- **Espaço em disco:** percentual ocupado do armazenamento e dias estimados até encher no ritmo atual. Fonte: Visão.
- **Áreas sem cobertura:** áreas da planta marcadas como "devem ter câmera" (entradas, docas, estoque, expedição, caixa) que estão sem nenhuma câmera no ar agora. Fonte: Visão (mapa de zonas).
- **Tempo até consertar:** da queda da câmera até voltar ao ar; mediana e pior caso. Fonte: Visão.

## 2. Incidentes e resposta — os alertas estão sendo atendidos?

- **Alertas por tipo e gravidade:** contagem do período por tipo (pessoa não reconhecida, área restrita, falta de equipamento de proteção, pânico, placa desconhecida etc.) e gravidade. Fonte: Visão.
- **Alertas não lidos:** quantidade que ninguém abriu, com a idade do mais antigo. Fonte: Visão.
- **Tempo até reconhecer:** do disparo do alerta até alguém assumir; mediana e pior décimo, por gravidade. Fonte: Visão.
- **Tempo até resolver:** da abertura do incidente até o encerramento; mediana e pior décimo, por gravidade. Fonte: Visão.
- **Incidentes abertos por situação:** quantos estão em aberto, reconhecido e resolvido, com dias parados e responsável. Fonte: Visão.
- **Alertas sem tratamento:** alertas que expiraram ou foram fechados sem nenhuma classificação (procedente ou falso). Fonte: Visão.
- **Incidentes por local e horário:** onde e em que faixa de hora os incidentes procedentes se concentram. Fonte: Visão.

## 3. Acesso, perímetro e patrimônio — quem entra, e o que acontece fora do horário?

- **Pessoas não reconhecidas:** detecções de pessoa que não está no cadastro, por entrada e horário, e quantas foram depois identificadas como visitante, entregador ou prestador. Fonte: Visão + DP (cadastro).
- **Entradas fora do horário:** pessoas detectadas nas entradas fora do expediente, identificadas ou não, com local e hora. Fonte: Visão + DP (jornada).
- **Veículos e placas desconhecidos:** placas lidas que não estão na lista de colaboradores, transportadoras e fornecedores, e tempo que o veículo ficou parado. Fonte: Visão + Singu (transportadoras e fornecedores).
- **Permanência em área restrita:** entradas em zonas restritas (estoque de valor, servidor, financeiro) por quem não tem permissão, e tempo de permanência. Fonte: Visão.
- **Movimento em estoque e expedição fora do horário:** detecções de pessoa ou veículo nessas zonas fora do expediente. Fonte: Visão.
- **Doca ou portão aberto sem operação:** minutos com doca/portão aberto sem coleta, entrega ou recebimento programado naquele horário. Fonte: Visão + Loggi (coletas) + Estoki (recebimentos).
- **Cargas com conferência em vídeo:** expedições e recebimentos do dia que têm registro de vídeo localizável da carga na doca, dividido pelo total — é o que resolve a discussão de "saiu faltando" com a transportadora. Fonte: Visão + Loggi + Estoki.

## 4. Segurança do trabalho — as pessoas estão protegidas?

- **Uso de equipamento de proteção por área:** pessoas detectadas com o equipamento exigido na zona, dividido por todas as pessoas detectadas naquela zona; por área e turno, não por pessoa. Fonte: Visão.
- **Minutos sem equipamento de proteção:** tempo somado de detecções sem o equipamento, por área — distingue esquecimento rápido de hábito. Fonte: Visão.
- **Acionamentos de pânico:** quantidade, local, horário e tempo até alguém chegar ou responder. Fonte: Visão.
- **Pânico de teste × real:** dos acionamentos, quantos foram teste programado, engano e ocorrência real; e há quantos dias cada botão não é testado. Fonte: Visão.
- **Quedas e aglomeração** (se a detecção estiver ligada): ocorrências por área e tempo até o atendimento. Fonte: Visão.
- **Saída de emergência obstruída:** minutos por turno com objeto parado em rota de fuga ou saída. Fonte: Visão.

## 5. Presença e ocupação — quem está no posto?

É a base do cruzamento com computador (Sentinela) e tarefas (promo-tarefas) no painel Pessoas.

- **Pessoas por zona agora:** quantas pessoas há em cada setor neste minuto, contra o esperado para o horário. Fonte: Visão + DP (escala).
- **Presença no posto:** horas do dia em que o colaborador foi detectado na zona do seu posto ou setor, dividido pelas horas da jornada cumprida (excluídos intervalo legal e atividades externas registradas). Fonte: Visão + DP (ponto, escala).
- **Tempo fora da estação ou do setor:** soma dos períodos, dentro da jornada, em que o colaborador não foi detectado na zona do seu setor, descontados intervalo e saídas registradas; mostrado em total do dia, número de saídas e duração da mais longa. Fonte: Visão + DP.
- **Onde esteve quando fora do setor:** distribuição do tempo fora entre as demais zonas monitoradas (outro setor, expedição, recepção, área externa) e "fora de cobertura". Fonte: Visão.
- **Posto descoberto:** minutos em que um posto que exige alguém (recepção, expedição, triagem) ficou sem ninguém durante o expediente. Fonte: Visão.
- **Fluxo por horário:** entradas e saídas por zona a cada hora — mostra pico, horário morto e gargalo. Fonte: Visão.
- **Primeira e última detecção do dia:** ao lado da entrada e saída do ponto. Fonte: Visão + DP.

## 6. Qualidade da IA — dá para confiar nos alertas?

- **Taxa de alarme falso:** alertas classificados como falsos dividido por todos os alertas classificados, por tipo de detecção e por câmera. Fonte: Visão.
- **Alarmes falsos por câmera por dia:** contagem simples; é o número que diz se o operador ainda aguenta olhar. Fonte: Visão.
- **Taxa de reconhecimento:** detecções de pessoa em que o sistema conseguiu identificar quem era, dividido por todas as detecções de pessoa nas entradas. Fonte: Visão.
- **Identificações corrigidas:** vezes em que alguém corrigiu manualmente a pessoa ou a placa que o sistema apontou. Fonte: Visão.
- **Câmeras sem detecção há muito tempo:** câmeras no ar que não geram nenhuma detecção há mais dias que o normal para aquele local — suspeita de lente suja, câmera deslocada ou detecção desligada. Fonte: Visão.
- **Alertas sem classificação:** percentual de alertas que ninguém marcou como procedente ou falso; enquanto for alto, a taxa de alarme falso não vale. Fonte: Visão.
- **Tempo fora de cobertura na presença:** percentual da jornada em que a pessoa não aparece em nenhuma zona — mede o buraco da medição, não a pessoa. Fonte: Visão.

---

## Na tela de entrada

1. **Câmeras no ar e gravando: X de Y** — diz se o resto do painel vale.
2. **Incidentes abertos** (críticos em destaque) — o que precisa de decisão hoje.
3. **Alertas não lidos e idade do mais antigo** — mede se alguém está olhando.
4. **Acionamentos de pânico hoje** — sempre visível, mesmo zerado.
5. **Áreas-chave sem cobertura agora** (entradas, docas, estoque, expedição) — ponto cego em tempo real.
6. **Pessoas por setor agora × esperado** — retrato do momento; porta de entrada para "tempo fora do setor".

Clicando em qualquer um abre a lista com câmera, tipo, local e horário.

## Alertas

| O que sobe para "Precisa da sua atenção" | Limite inicial (ajustável) | Canal |
|---|---|---|
| Acionamento de pânico (não marcado como teste) | qualquer ocorrência | WhatsApp na hora |
| Movimento em estoque ou expedição fora do horário | qualquer detecção de pessoa ou veículo | WhatsApp na hora |
| Doca ou portão aberto fora do expediente | mais de 5 minutos | WhatsApp na hora |
| Câmera de área-chave fora do ar | mais de 15 minutos | WhatsApp na hora |
| Várias câmeras fora ao mesmo tempo | 3 ou mais, ou 20% do total | WhatsApp na hora |
| Gravação parada | qualquer câmera sem gravar há mais de 1 hora | WhatsApp na hora |
| Incidente crítico sem reconhecimento | mais de 10 minutos | WhatsApp na hora |
| Pessoa não autorizada em área restrita | permanência acima de 2 minutos | WhatsApp na hora |
| Câmera comum fora do ar | mais de 4 horas | Resumo das 8h |
| Dias de gravação abaixo do exigido | qualquer câmera abaixo do prazo da política | Resumo das 8h |
| Disco enchendo | acima de 85% ou menos de 7 dias até encher | Resumo das 8h |
| Câmera barulhenta | mais de 10 alarmes falsos por dia na mesma câmera | Resumo das 8h |
| Câmera muda | no ar e sem detecção há mais de 3 dias úteis | Resumo das 8h |
| Doca aberta sem operação no expediente | mais de 30 minutos | Resumo das 8h |
| Uso de equipamento de proteção caindo | área abaixo de 90% na semana | Resumo das 8h |
| Posto descoberto | recepção, expedição ou triagem sem ninguém por mais de 15 minutos | Resumo das 8h |
| Alertas sem classificação | mais de 20% dos alertas da semana | Resumo das 8h |
| Botão de pânico sem teste | mais de 30 dias | Resumo das 8h |

Tempo fora do setor **não** gera alerta automático por pessoa: aparece no painel Pessoas, para leitura do gestor junto com computador e tarefas (ver Armadilhas 3 e 4).

## OKRs

**Objetivo 1 — Enxergar e gravar sempre.**
- Manter [SUA META]% das câmeras no ar e gravando (áreas-chave: [SUA META]%).
- Reduzir o tempo até consertar câmera de área-chave para [SUA META] horas.
- Ter [SUA META] dias de gravação disponíveis em 100% das câmeras.

**Objetivo 2 — Responder rápido ao que importa.**
- Reduzir o tempo até reconhecer incidente crítico (mediana) para [SUA META] minutos.
- Reduzir alertas não lidos com mais de 24 horas para [SUA META].

**Objetivo 3 — Alerta em que se pode confiar.**
- Reduzir a taxa de alarme falso de [VALOR ATUAL] para [SUA META]%.
- Classificar [SUA META]% dos alertas (procedente ou falso).
- Nenhuma câmera acima de [SUA META] alarmes falsos por dia.

**Objetivo 4 — Proteger carga e pessoas.**
- Ter conferência em vídeo localizável em [SUA META]% das expedições.
- Zerar minutos de doca aberta sem operação fora do expediente.
- Elevar o uso de equipamento de proteção nas áreas obrigatórias para [SUA META]%.

## Recortes e níveis

- **Níveis:** empresa → departamento/zona → colaborador (só presença e tempo fora do setor) → câmera.
- **Recortes:** câmera; zona/área; tipo e gravidade do alerta; dentro × fora do expediente; faixa de horário e dia da semana; turno; tipo de pessoa (colaborador, visitante, prestador, não reconhecida); pedido/expedição e transportadora (conferência de carga).
- **Comparações permitidas:** a pessoa contra a própria média e contra a média do setor. Segurança do trabalho é sempre por área e turno, nunca por pessoa. Sem lista ordenada de pessoas.
- **Descida:** número → lista (câmera, tipo, local, horário) → botão que abre o item no Visão.

## Armadilhas

1. **Sem alerta não é sem problema.** Câmera fora, gravação parada, lente suja ou detecção desligada geram o mesmo silêncio de um dia calmo. Por isso saúde das câmeras abre o painel e "câmera muda" é alerta. Câmera no ar com área sem cobertura é problema de posição, não de manutenção — são correções e orçamentos diferentes (Ambient.ai).
2. **"99% de acerto" não diz nada.** O que derruba o sistema é quantos alarmes falsos chegam por dia: operador que recebe dezenas deixa de olhar, e há casos de empresas que desligaram a detecção por isso (IPVM). Meça alarme falso por câmera por dia e por tipo; um número geral bom esconde a detecção fraca de um item pequeno. E a taxa só vale se os alertas forem classificados.
3. **Tempo fora do setor mede a câmera antes de medir a pessoa.** A pessoa some atrás de uma prateleira e "saiu"; volta e é contada de novo; erro pequeno de contagem acumula ao longo do dia (Ultralytics). Reunião, expedição, visita a cliente e trabalho em outro setor aparecem como "fora". Por isso o indicador vem com "onde esteve" e "tempo fora de cobertura", e só é lido cruzado com computador e tarefas — nunca sozinho, e nunca como número exato ao minuto.
4. **Banheiro e vestiário: fora de qualquer medição.** Posição firme do TST: câmera em banheiro ou vestiário gera indenização, mesmo com a justificativa de evitar furto (RRAg-25170-78.2017.5.24.0003, R$ 8 mil). E controlar ida ao banheiro também: limitar número ou tempo, exigir autorização ou **atrelar o tempo de ausência a prêmio ou remuneração** é tratado como abuso (RR-1127-40.2017.5.09.0021, R$ 10 mil — o tempo era medido por sistema e reduzia o prêmio). Na prática: nenhuma zona em banheiro/vestiário; o painel não separa nem rotula "tempo de banheiro"; tempo fora do setor não entra automaticamente em comissão, prêmio ou advertência. Câmera em refeitório ou copa, sem abuso nem desvio de finalidade, foi considerada lícita (RR-0000114-56.2023.5.05.0037).
5. **Reconhecimento facial é dado sensível — a base legal é mais estreita que a das câmeras comuns.** O rosto usado para identificar a pessoa é biometria (LGPD, art. 5º, II). Para dado sensível **não vale o "legítimo interesse"** que sustenta a câmera comum; consentimento de empregado é frágil (quem depende do emprego não consente livremente e pode retirar). O tratamento precisa de uma das hipóteses do art. 11 documentada, de registro de por que um meio menos invasivo (crachá, ponto) não resolve, e de relatório de impacto com medidas concretas — a autoridade de proteção de dados já recusou relatório genérico em caso de reconhecimento facial e está preparando norma específica sobre biometria. Decisão prática a levar ao advogado antes de ligar: presença por **ocupação de zona** (contagem sem identificar) atende "posto descoberto" e "pessoas por setor" sem biometria; o **tempo fora do setor por colaborador** é o que exige identificação e, portanto, o que precisa dessa base e do termo de ciência específico.
6. **Contar câmeras e alertas é número de vaidade.** "Câmeras instaladas" e "alertas gerados" mostram atividade, não proteção (ViewGuard, Ambient.ai). Trimestre sem incidente pode ser falha de detecção. As fontes recomendam medir dois a três meses antes de fixar meta.

## Referências de mercado

Referências externas — não são metas.

- **Disponibilidade de câmera:** exemplo de alvo usado no setor: 99,9% para câmeras críticas, com no máximo 15 minutos fora para qualquer câmera (Anela Tek — exemplo ilustrativo; *visto em resumo de busca*).
- **Alarme falso:** exemplo de alvo: reduzir de 10% para 2% dos alertas com calibração (Anela Tek — idem). As fontes mais completas (Ambient.ai, ViewGuard, Bosch) **não** dão número-padrão: recomendam linha de base própria, por tipo de alarme.
- **Problemas de imagem:** estimativa de que cerca de 50% das câmeras instaladas têm algum problema de visão (borrão, deslocamento, obstrução) ao longo de um ano (Ai-RGUS — estimativa de fornecedor; *visto em resumo de busca, página bloqueada*).
- **Guarda de vídeo:** não há prazo legal único no Brasil; 30 dias é o padrão de mercado mais citado para segurança patrimonial, e a regra da LGPD é guardar só pelo tempo necessário à finalidade (*vários blogs jurídicos, vistos em resumo de busca*).
- **Segurança do trabalho por câmera:** fórmulas de referência — uso de equipamento de proteção = pessoas com equipamento ÷ pessoas que entraram na zona; alarme falso = eventos marcados "incorreto" ÷ eventos revisados; medir por zona e turno, não por pessoa (Roboflow).
- **Contagem de pessoas:** fornecedores anunciam 90% ou mais de acerto, sem verificação independente; a recomendação é validar com contagem manual na pior condição do próprio local (Ultralytics; R-Zero *em resumo de busca*).
- **Relatório ao dono:** poucos números, cada um com direção (subiu/caiu), tradução em risco ou custo e uma decisão possível (Ambient.ai).

## Fontes

Páginas lidas:
- https://www.ambient.ai/learn/physical-security-kpis
- https://viewguard.com.br/en/blog/security-management-kpis
- https://roboflow.com/blog/ai-factory-safety-program
- https://www.ultralytics.com/blog/people-counting-occupancy-analytics
- https://www.spot.ai/blog/loading-dock-security (fornecedor)
- https://conexaotrabalho.portaldaindustria.com.br/noticias/detalhe/trabalhista/-geral/tst-afasta-dano-moral-coletivo-por-camera-instalada-em-refeitorio/
- https://www.lex.com.br/operador-vigiado-por-cameras-em-vestiario-sera-indenizado-por-industria-de-alimentos/
- https://www.conjur.com.br/2022-set-13/empresa-condenada-reduzir-gratificacao-idas-banheiro/
- https://www.correiobraziliense.com.br/cbradar/ponto-reconhecimento-facial-lgpd-dado-biometrico/
- https://grandolimberger.com/blog/monitoramento-digital-lgpd-caso-itau

Vistas só no resumo da busca (não lidas por inteiro; acórdãos originais do TST não conferidos):
- https://ipvm.com/reports/3216 (bloqueada)
- https://www.securityinfowatch.com/video-surveillance/press-release/53081658/ai-rgus-camera-health-issues-estimated-to-impact-50-percent-of-installed-surveillance-cameras-each-year (bloqueada)
- https://knowledge.keenfinity-group.com/video-systems/article/how-to-benchmark-video-analytics-and-evaluate-vide (corpo não carregou)
- https://anela-tek.com/measuring-what-matters-key-performance-indicators-kpis-for-physical-security-2/
- https://www.gov.br/participamaisbrasil/ts-dados-biometricos (não respondeu)
- https://www.mattosfilho.com.br/unico/anpd-legitimo-interesse-lgpd/
- https://ambitojuridico.com.br/uso-de-reconhecimento-facial-para-controle-de-ponto-e-permitido/
- https://www.ufrgs.br/proprivacidade/videomonitoramento
- https://www.migalhas.com.br/depeso/312670/o-empregador-pode-restringir-o-uso-do-banheiro-no-ambiente-de-trabalho
- https://www.asisonline.org/security-management-magazine/articles/2026/04/warehouse-and-distribution-center-security/modern-warehouse/
- https://roboflow.com/ai/ppe-compliance-monitoring
