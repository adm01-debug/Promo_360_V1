# Brief comum — análise exaustiva do ecossistema para o projeto Promo 360

## O projeto
Promo 360 = sistema novo, separado, de dashboards do diretor. Só LÊ indicadores que cada sistema dono entrega,
atualizados em até 1 minuto; não grava em sistema nenhum; 13 painéis (Visão geral, Comercial, Rentabilidade,
Financeiro, Compras, Estoque, Gravação, Logística, Comunicação, Pessoas, Sentinela, Visão, Sistemas); três
níveis (empresa → departamento → colaborador); alertas por WhatsApp e e-mail; área de administração.
LEIA ANTES, inteiros:
- /home/joaquim_ataides/projetos/_docs/Promo_360/MELHORIAS-E-DECISOES.md (decisões do dono, melhorias, perguntas em aberto)
- os arquivos de painel em /home/joaquim_ataides/projetos/_docs/Promo_360/paineis/ que tocarem a sua frente.

## Sua missão
Ler EXAUSTIVAMENTE o material da sua frente (lista na sua tarefa) — arquivo por arquivo, do começo ao fim, não só
grep — e extrair tudo o que serve ao Promo 360. O dono disse: "isso vai responder muitas perguntas e gerar
insights, gaps e melhorias". Entregue exatamente isso, com evidência `arquivo:linha` em cada item.

Escreva UM arquivo .md no caminho indicado na sua tarefa, com estas seções:
1. **Respostas a perguntas em aberto** — para cada pergunta da seção 5 de MELHORIAS-E-DECISOES.md (Q23, Q24, Q25,
   Q27, Q28, Q36, Q40, Q41, Q42, Q45, Q46, Q47, Q48, Q50) e para cada item da seção 6 "Não verificado" e da seção 4
   "Pontos legais": o material já responde? Cite a regra/decisão (ex.: DD-xx, RN-xx, RB-xx) e o texto.
2. **Regras e decisões do dono que o painel precisa obedecer** — prazos, tolerâncias, alçadas, metas, SLAs,
   definições (o que é "atrasado", "em risco", "formalizado", margem, comissão, frete CIF/FOB…) já escritas.
   Cada uma com o número exato: são candidatas a limite de alerta e a definição de indicador.
3. **Dados disponíveis** — o que já existe (evento, tabela, tela, campo) que alimenta cada um dos 13 painéis;
   estado de construção ([CONSTRUÍDO]/[PARCIAL]/[A CONSTRUIR]) conforme o próprio material.
4. **Gaps** — indicador que o painel prevê e para o qual o material mostra que NÃO há dado, dono ou evento.
5. **Contradições** — onde uma decisão tomada no Promo 360 (MELHORIAS-E-DECISOES.md) bate de frente com regra
   ou decisão do manual. Diga qual das duas é mais recente.
6. **Insights e melhorias** — indicadores, alertas, recortes ou painéis que o material sugere e que o projeto
   ainda não tem; coisas que o diretor já recebia no legado (relatórios, resumos, alertas) e espera continuar tendo.
7. **Tarefas para outros sistemas** — o que cada sistema dono teria de construir para alimentar o painel
   (campo, evento, endpoint), em uma linha cada, agrupado por sistema.
8. **Lido** — lista dos arquivos lidos inteiros, com nº de linhas; e o que NÃO deu para ler e por quê.

## Regras
- SOMENTE LEITURA em tudo, exceto o seu arquivo de saída. Não rode git que altere estado, não consulte banco,
  não chame serviço externo, não use internet.
- PT-BR, linguagem de negócio, frases curtas. Sem inventar: o que não estiver no material = "não encontrado".
- Diferencie sempre "o material diz" de "minha inferência".
- Segredos (chave, senha, token) que aparecerem no material NÃO vão para o seu arquivo nem para a resposta;
  só anote "há segredo em <arquivo>".
- Tamanho: o necessário para ser completo; prefira tabelas e listas a prosa.

## Devolução
Devolva só: caminho do arquivo, nº de arquivos e linhas lidos, e os 8 achados mais importantes (uma linha cada),
marcando quais RESPONDEM pergunta em aberto, quais são GAP e quais são CONTRADIÇÃO. Não cole o arquivo.
