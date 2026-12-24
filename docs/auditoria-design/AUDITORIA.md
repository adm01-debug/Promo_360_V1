# Auditoria de design — Promo 360

Documento para o dono. O detalhe técnico está nos quatro anexos: [fase 0](_partes/fase0.md) · [escala e tokens](_partes/inventario-escala-tokens.md) · [componentes e estados](_partes/inventario-componentes-estados.md) · [telas renderizadas](_partes/telas-renderizadas.md). Padrão a seguir: [PADRAO-ALVO.md](PADRAO-ALVO.md). Etapas de execução: [PLANO-150.md](PLANO-150.md).

> **Atenção ao ler os números de tela.** As telas foram medidas antes de entrar no sistema o motor de indicadores (a parte que passa a preencher números reais). Parte dos arquivos de tela mudou depois; os endereços de código deste relatório (`arquivo:linha`) valem para o código atual, e as medidas em pixels valem para a versão medida.

---

## 1. Resumo para o dono

### O que foi auditado e como

Todo o visual e a experiência de uso, em **4 varreduras**: (1) o que importa no sistema; (2) tamanhos, cores, espaços e fontes no código; (3) peças reaproveitadas, estados, acessibilidade e textos; (4) telas abertas no navegador. A quarta gerou **747 capturas** em **3 larguras** (celular 375, notebook 1366, monitor 1920) e **2 temas** (claro e escuro). Foram capturadas e medidas 234 combinações de tela, das quais 37 foram abertas e olhadas como imagem; o resto foi medido por programa ([telas §0 e §8](_partes/telas-renderizadas.md)).

### A nota, e a régua

**Régua, igual para todas as linhas:**

1. Nota = percentual de casos dentro do padrão ÷ 10 (uma casa decimal).
2. Se a própria dimensão tem um dos três defeitos que o briefing não tolera (**espaço vazio**, **quebra de design** ou **elemento fora de proporção**) confirmado em tela de trabalho, a nota **não passa de 5,0**.

| Dimensão | Nota | O número que sustenta | Como foi calculado |
|---|--:|---|---|
| Escala e proporção | **5,0** | 61 de 86 (71%); título da página com 34 px, o teto é 28 | título 1/6 + altura de botão e campo 17/20 + respiro interno de cartão 9/13 + ícone ao lado de texto 34/47. Valeria 7,1; limitada pelo título gigante |
| Espaços vazios | **1,1** | só 7 de 64 telas, nas larguras 1366 e 1920, sem área morta | contagem sobre a tabela da [seção 4](#4-espaços-vazios-e-quebras) |
| Quebras de design | **1,3** | só 12 de 96 telas, nas três larguras, sem nada cortado, estourado ou desalinhado | idem |
| Fontes (tipo de letra) | **10,0** | 142 de 142 | uma família só e 4 pesos |
| Texto (tamanhos) | **5,0** | 121 de 200 (61%) usam um tamanho da escala; 21 tamanhos diferentes em tela | valeria 6,1; limitada pelos tamanhos fora de proporção |
| Cor | **9,5** | 583 de 612 (95%) | cor vinda do padrão 350/351 + variáveis de cor e estilo em uso 110/131 + contraste 123/130 (7 combinações fracas) |
| Espaçamento | **8,4** | 348 de 415 (84%) | distâncias na grade de 4 px |
| Forma (cantos, sombras, bordas, camadas, animação) | **7,3** | 99 de 136 (73%) | cantos 54/68 + sombras 5/5 + bordas 37/42 + ordem de camadas 0/16 + tempo de animação 3/5 |
| Layout (larguras e adaptação) | **5,0** | 45 de 57 (79%); no celular 62 de 78 telas rolam para o lado | pontos de adaptação 44/53 + largura de página pelo padrão 1/4. Valeria 7,9 |
| Componentes (peças reaproveitadas) | **4,6** | 19 de 41 botões e links (46%) usam o estilo comum | — |
| Ícones | **5,0** | 35 de 47 (74%) em tamanho padrão; bolinhas de ícone até 3 vezes o texto ao lado | valeria 7,4 |
| Estados (passar o mouse, clicar, desligado, carregando, erro) | **5,6** | 44 de 79 (56%) presentes | — |
| Acessibilidade (uso por teclado, leitor de tela, alvos de clique) | **7,2** | 62 de 86 (72%) | — |
| Textos de interface | **6,9** | 41 de 59 (69%) | mensagens de erro que dizem o que fazer 20/29 + botões com inicial maiúscula 21/30 |
| Navegação | **6,4** | 18 de 28 (64%) respostas "sim" no percurso das tarefas | 4 perguntas por tarefa ([seção 5](#5-percurso-das-tarefas-e-achados-por-tela)); "parcial" conta como "não" |

### Os 10 piores problemas

1. **O que precisa de atenção está escondido.** Na Visão geral, "Precisa da sua atenção" começa 2,1 telas abaixo (posição 1644 px numa tela de 768). No teste com dados de exemplo nenhum dos 4 itens era clicável ([telas T-10](_partes/telas-renderizadas.md)). Com dado real, o item pode abrir o sistema de origem, mas nunca o painel da área.
2. **O topo de cada painel gasta a tela com o que não é número.** O cartão de saudação e título ocupa de 21% a 26% da primeira tela; só 2 dos 5 números aparecem inteiros, nos 13 painéis (T-02, T-03).
3. **Não dá para ler qual período e qual empresa estão valendo.** No notebook, com a chave de exemplo ligada, aparecem cortados "Todas …" e "Est…". Trocar o período não dá retorno visível, e ao mudar de painel ele volta para "Este mês" sem avisar (T-07, T-13).
4. **O detalhe não mostra o número clicado.** Com dados de exemplo, o cartão diz "9" e o detalhe diz "aguardando implantação" (T-12).
5. **O sino contradiz a página.** A página diz "4 precisam de ação" e o sino abre "nenhum alerta está ativo"; não tem contagem (T-11).
6. **Letras fora de proporção.** O nome do painel (34 px) é maior que qualquer número, e há 21 tamanhos de letra em uso, muitos quase iguais (T-04, T-05).
7. **O menu esconde painéis.** No notebook, 8 dos 13 aparecem inteiros; nada indica que há mais abaixo (T-06).
8. **Buracos brancos na tela principal.** Sem dado, que é o estado de hoje, "Precisa da sua atenção" tem 259 px vazios (77% do cartão no notebook) e "Jornada do pedido" 125 px (T-35).
9. **Páginas sem fim.** A lista de alertas previstos abre inteira: o painel de câmeras tem 14,8 telas de altura (T-24).
10. **No celular o sistema não se adapta.** O menu fica fixo e sobram 109 px para o conteúdo (T-01). O uso principal é em computador, por isso é o último da lista.

### O que o usuário vai perceber depois do refinamento

Nada muda de lugar no menu nem no jeito de usar. O que muda:

- abre a Visão geral e vê primeiro o que precisa de atenção, com clique para chegar lá;
- os 5 números de um painel aparecem de uma vez no notebook;
- o nome do painel deixa de ser o maior texto; o número passa a ser;
- sempre dá para ler o período e a empresa, e eles acompanham a troca de painel;
- clicar num número mostra aquele número, e o sino concorda com a página;
- os 13 painéis ficam à vista no menu;
- somem cortes, sobreposições, buracos brancos e a rolagem lateral;
- botões respondem ao passar o mouse e ao clicar; erros dizem como corrigir.

---

## 2. O que importa neste sistema

Fonte: [fase0.md](_partes/fase0.md).

**Para que serve.** Painel de gestão da diretoria: "bater o olho e agir". Só mostra, não grava em outro sistema. São 13 painéis, em 5 grupos de menu, todos desenhados por um único molde (`src/paineis/MoldeDePainel.tsx:186`): um defeito no molde aparece 13 vezes. Na fase 0 não havia número real na tela; o motor que os lê entrou depois (`src/paineis/MoldeDePainel.tsx:193`).

### Quem usa

| Perfil | Quem é | O que vê |
|---|---|---|
| Master | O dono | Painéis da sua lista, Administração, chave do modo de exemplo |
| Dev | O desenvolvedor | Administração e, em desenvolvimento, o catálogo de peças |
| Leitor | Colaborador liberado | Só os painéis da sua lista |
| Leitor marcado como Coordenador Comercial | Variante do leitor, não é um perfil | No cenário de teste, painéis 2 e 3 e o dado de margem |

### Tarefas mais frequentes

A frequência é **inferida** das decisões do dono e do que o sistema abre por padrão. Não existe registro de uso por tela.

| Perfil | Tarefas |
|---|---|
| Master | entrar · ver o que precisa de atenção · abrir um painel pelo menu · abrir o detalhe de um número · responder a uma pergunta na tabela · trocar empresa ou período · ir a um painel pela busca · conferir alertas |
| Leitor | entrar · abrir o seu painel · ler os números e abrir um detalhe · abrir uma pergunta · trocar o período · primeiro acesso · senha esquecida · perdi o autenticador |
| Dev | entrar · ver a prévia sem login · conferir peças · conferir temas · ver como o master vê · abrir Administração · usar o menu por teclado |

O passo a passo, com a rota de cada passo, está em [fase0 §2](_partes/fase0.md).

### Onde é usado

Computador (notebook e monitor), em consultas curtas e repetidas ao longo do dia. Celular entra só como verificação de quebra. A sessão cai após 30 minutos parada, então a tela de entrada é vista várias vezes. Uso em televisão ou telão: nenhuma decisão encontrada.

### Tipos de tela e peso

| Peso | Telas | Tipo |
|---|---|---|
| A (toda sessão) | entrada, inicial, Visão geral, Comercial, Rentabilidade, Financeiro, Compras, Estoque, Gravação, Logística, Sistemas | formulário e painel |
| M | definir senha, Comunicação, Pessoas, Sentinela, Visão | formulário e painel |
| B | recuperação rara, Administração, catálogo, páginas de erro, prévia | configuração, referência, estado |

Entrada é tela de **vitrine** (letras maiores permitidas). Todo o resto é tela de **trabalho**.

### Referências de proporção (para inspirar, não copiar)

| Referência | O que serve |
|---|---|
| [Geckoboard](https://www.geckoboard.com/best-practice/dashboard-design/) | tamanho e posição destacam o mais importante; não esticar um item só para preencher espaço |
| [Grafana, boas práticas](https://grafana.com/docs/grafana/latest/dashboards/build-dashboards/best-practices/) e [cartão de número](https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/stat/) | menos enfeite; em cartão pequeno fica o número e sai o gráfico |
| [Datadog](https://docs.datadoghq.com/dashboards/widgets/query_value/) | título discreto, valor dominante, tendência ao fundo |
| [Carbon (IBM)](https://carbondesignsystem.com/data-visualization/dashboards/) | o dado mais importante no alto, com mais contraste e área |
| [Stripe](https://docs.stripe.com/stripe-apps/style) | escala curta de espaçamento |

Ressalvas registradas na fase 0: as páginas foram lidas por ferramenta automática (conferir no link antes de citar as frases); nenhuma publica o tamanho em pixels do número, do título de página ou de cartão; os limites de tamanho vêm do [briefing](BRIEFING.md); o guia do Geckoboard fala de televisão; Linear não foi pesquisado.

---

## 3. Inventário e linha de base

É o ponto de partida para medir o progresso. "Local no código" significa uma vez escrito, não quantas vezes aparece na tela.

| Dimensão | Dentro do padrão | Total | % | Padrão usado | Anexo |
|---|--:|--:|--:|---|---|
| Título de página | 1 | 6 | 17% | 20 a 28 px | [escala](_partes/inventario-escala-tokens.md) |
| Ícone ao lado de texto | 34 | 47 | 72% | desenho de 16 a 20 px | escala |
| Altura de botão e campo | 17 | 20 | 85% | 36, 40 ou 44 px | escala |
| Respiro interno de cartão | 9 | 13 | 69% | 16 a 24 px | escala |
| Famílias e pesos de letra | 142 | 142 | 100% | 1 família, até 4 pesos | escala |
| Tamanho de texto | 121 | 200 | 61% | escala nomeada do projeto | escala |
| Tamanho mínimo de texto | 193 | 200 | 97% | 12 px ou mais | escala |
| Espaçamento entre letras | 7 | 17 | 41% | classe nomeada | escala |
| Cor em tela | 350 | 351 | 99,7% | cor com nome de função | escala |
| Contraste conferido pelo programa do projeto | 106 | 106 | 100% | 53 pares × 2 temas | escala |
| Contraste dos pares fora do programa | 17 | 24 | 71% | mínimo de cada par × 2 temas (contado à mão) | escala §6.4 |
| Variáveis de estilo em uso | 110 | 131 | 84% | declarada e usada | escala |
| Espaçamento na grade | 348 | 415 | 84% | múltiplos de 4 px | escala |
| Cantos arredondados | 54 | 68 | 79% | classe do padrão | escala |
| Sombras | 5 | 5 | 100% | classe do padrão | escala |
| Bordas | 37 | 42 | 88% | 1 px ou nenhuma | escala |
| Ordem de camadas | 0 | 16 | 0% | escala com nomes | escala |
| Tempo de animação | 3 | 5 | 60% | 150 a 250 ms | escala |
| Respeito a "reduzir movimento" | 4 | 4 | 100% | tratado | escala |
| Pontos de adaptação de largura | 44 | 53 | 83% | padrão da ferramenta de estilo | escala |
| Largura de página pelo padrão | 1 | 4 | 25% | uma largura só | escala |
| Botões e links com estilo comum | 19 | 41 | 46% | peça compartilhada | [componentes](_partes/inventario-componentes-estados.md) |
| Ícones em 16, 20 ou 24 px | 35 | 47 | 74% | — | componentes |
| Estados presentes | 44 | 79 | 56% | — | componentes |
| Acessibilidade | 62 | 86 | 72% | — | componentes |
| Erros que dizem o que fazer | 20 | 29 | 69% | — | componentes |
| Botões com inicial maiúscula | 21 | 30 | 70% | — | componentes |
| Telas sem área morta (1366 e 1920) | 7 | 64 | 11% | ver seção 4 | [telas](_partes/telas-renderizadas.md) |
| Telas sem quebra (375, 1366, 1920) | 12 | 96 | 13% | ver seção 4 | telas |
| Respostas "sim" no percurso | 18 | 28 | 64% | 4 perguntas por tarefa | telas §6 |

---

## 4. Espaços vazios e quebras

Fonte: [telas §1, §2, §4 e §5](_partes/telas-renderizadas.md). Claro e escuro têm a mesma geometria; uma linha vale para os dois.

**Como contar.** *Quebra*: rolagem lateral, elemento fora da janela, texto cortado sem dica, peça que sai do cartão ou cartões vizinhos com alturas diferentes. *Vazio*: cartão com bloco sem conteúdo de 32 px ou mais.

**Como foram contadas as duas notas.** Universo: os 13 painéis (sem dado e com exemplo), Administração, entrada, definir senha, perdi o autenticador, "não encontrada" e "painel inexistente" (32 telas × largura). Ficam fora o catálogo, a prévia vazia da Administração e as cópias "sem ambiente". Em vazios, somei como área morta a sobra lateral da Administração e os vãos da entrada a 1920, que não são "cartão" mas estão registrados no anexo. Sem quebra, por largura: 3 de 32 a 375, 3 de 32 a 1366, 6 de 32 a 1920.

### Por tela e largura

Cada célula: **quebras / cartões com vazio** (maior vazio em px). Os dois modos dos painéis: E = dados de exemplo, S = sem dado. "Rola" = rolagem lateral.

| Tela | 375 E | 375 S | 1366 E | 1366 S | 1920 E | 1920 S |
|---|---|---|---|---|---|---|
| Visão geral | rola / 7 (68) | rola / 6 (261) | sim / 4 (144) | sim / 6 (259) | sim / 2 (40) | sim / 5 (259) |
| Comercial | rola / 7 (67) | rola / 3 (40) | sim / 3 (54) | sim / 4 (54) | sim / 3 (50) | sim / 4 (50) |
| Rentabilidade | rola / 7 (68) | rola / 2 (40) | sim / 5 (70) | sim / 7 (98) | sim / 5 (67) | sim / 6 (81) |
| Financeiro | rola / 7 (68) | rola / 2 (40) | sim / 4 (54) | sim / 3 (54) | sim / 3 (50) | sim / 3 (50) |
| Compras | rola / 7 (68) | rola / 2 (40) | sim / 4 (117) | sim / 4 (117) | sim / 4 (65) | sim / 4 (65) |
| Estoque | rola / 6 (66) | rola / 2 (40) | sim / 3 (54) | sim / 3 (54) | sim / 3 (50) | sim / 3 (50) |
| Gravação | rola / 6 (67) | rola / 3 (40) | sim / 4 (70) | sim / 5 (98) | sim / 4 (60) | sim / 5 (84) |
| Logística | rola / 7 (67) | rola / 2 (40) | sim / 3 (54) | sim / 6 (54) | sim / 3 (50) | sim / 4 (50) |
| Comunicação | rola / 6 (59) | rola / 2 (40) | sim / 3 (54) | sim / 4 (54) | sim / 3 (50) | sim / 4 (50) |
| Pessoas | rola / 7 (67) | rola / 2 (40) | sim / 4 (58) | sim / 5 (85) | sim / 4 (50) | sim / 5 (70) |
| Sentinela | rola / 8 (67) | rola / 5 (40) | sim / 7 (75) | sim / 7 (97) | sim / 6 (60) | sim / 6 (83) |
| Visão | rola / 14 (60) | rola / 10 (40) | sim / 12 (77) | sim / 13 (104) | sim / 12 (60) | sim / 13 (83) |
| Sistemas | rola / 6 (54) | rola / 2 (40) | sim / 3 (54) | sim / 4 (54) | sim / 3 (50) | sim / 4 (50) |

| Outras telas | 375 | 1366 | 1920 |
|---|---|---|---|
| Entrada | sem quebra, sem vazio | idem | sem quebra; vãos de cerca de 235 px na metade esquerda |
| Definir senha / perdi o autenticador | sem quebra, sem vazio | idem | idem |
| Administração | rola | quebra (texto cortado); 332 px mortos à direita | sem quebra; 800 px mortos à direita |
| Não encontrada (dentro do sistema) | rola | quebra (texto cortado) | sem quebra |
| Painel inexistente | rola | quebra; 1 vazio (67) | sem quebra; 1 vazio (67) |
| Catálogo de peças (desenvolvimento) | rola / 18 (206) | quebra / 21 (569) | sem quebra / 22 (194) |

A 375, 62 das 78 combinações rolam para o lado; a 1366 e 1920, nenhuma.

### Altura gasta antes do primeiro número, a 1366×768

| Item | Medida |
|---|---|
| Barra do topo | 70 px; o conteúdo começa em 95 px (12% da tela) |
| Primeiro número, com exemplo | 164 a 177 px (21% a 23%) |
| Primeiro dado, sem dado | 237 a 255 px (31% a 33%) |
| Cartão de saudação e título | 486 × 450 a 552 px (21% a 26% da primeira tela) |
| Cartões de número inteiros sem rolar | **2 de 5** nos 13 painéis, nos dois modos |
| Painéis inteiros no menu | 8 de 13 |
| Altura total da página | de 2,7 a 7 telas; Visão (câmeras) 14,8 |

### Conteúdo extremo (testado na tela, sem mudar código)

| Caso | O que aconteceu |
|---|---|
| Nome de 80 letras no título do painel | não corta nem diminui: 5 linhas a 1920, 8 a 1366 |
| Nome de 80 letras em "Precisa da sua atenção" | 12 linhas, sem reticências nem dica |
| Nome de 80 letras na área ou no menu | cortado sem dica |
| Nome de 80 letras na etapa da jornada | 8 linhas |
| Nome de 80 letras em fontes e alertas | cortado **com** dica: correto |
| Palavra de 80 letras sem espaço | sai 545 px do cartão e 220 px da janela a 1366 |
| Valor "R$ 123.456.789,00" | fica por cima da coluna "Meta" (hoje o formato abrevia em "mi") |
| Lista com 0 itens | sobra título e rodapé, sem frase de vazio (o teste não passa pela regra da própria peça) |
| Lista com 1 item | cartão fica com a altura da fileira e o resto vazio |
| Lista com 200 itens | sem limite nem rolagem própria: cartão com 19.849 px |

---

## 5. Percurso das tarefas e achados por tela

Fonte: [telas §6, §7 e §9](_partes/telas-renderizadas.md). Percurso do diretor a 1366×768, tema claro. Perguntas: **1** sabe o que fazer? **2** vê onde clicar? **3** entende o controle? **4** vê que funcionou?

| Tarefa | 1 | 2 | 3 | 4 | Causa do "não" |
|---|---|---|---|---|---|
| Saber em 1 minuto o que precisa de atenção | não | não | sim | — | o que salta é o cartão de saudação; a lista de atenção está 2,1 telas abaixo; o único sinal à vista são bolinhas de cor no menu, sem legenda |
| Abrir um painel e achar o número | sim | sim | sim | sim | — (os demais indicadores ficam atrás de perguntas fechadas, sem busca) |
| Trocar empresa e período | sim | sim | não | não | seletores cortados; nada muda na tela; empresa só tem uma opção |
| Abrir o detalhe e voltar | sim | sim | sim | não | o detalhe não repete valor, meta nem gráfico |
| Ir de um painel a outro (menu e busca) | sim | parcial | sim | parcial | 4 painéis fora da vista; busca sem resultado fica muda |
| Ver alertas | sim | sim | não | não | sino sem contagem e com texto fixo |
| Entrar e definir senha | sim | sim | sim | parcial | sem título na entrada; envio vazio mostra o balão do navegador (em inglês na captura); link de ajuda minúsculo |
| Administração | sim | — | — | — | página só de leitura, sem controles |

O que funcionou: o detalhe fecha com Esc, clique fora e voltar, devolve o foco e mantém a rolagem; voltar do navegador restaura o período; o item atual fica marcado no menu; a busca por nome de painel e os atalhos "/" e Ctrl+K funcionam.

### Achados por tela

Os códigos T- são dos achados de [telas §9](_partes/telas-renderizadas.md); A- de [escala](_partes/inventario-escala-tokens.md); B- de [componentes](_partes/inventario-componentes-estados.md).

**Topo, menu e estrutura (todas as telas)**

| Achado | Onde | Ref. |
|---|---|---|
| Menu não recolhe no celular | `src/casca/Casca.tsx:53`, `src/design/tokens.css:55` | T-01 |
| Menu esconde painéis sem sinal de rolagem | `src/casca/TrilhoLateral.tsx:106` | T-06 |
| Título de grupo cortado ("Pessoas e monitoram…") | `src/casca/TrilhoLateral.tsx:122` | T-18 |
| Seletores cortados | `src/casca/Topo.tsx:96`, `src/design/Seletor.tsx:29` | T-07 |
| Caminho setor e pessoa estoura o topo (visto em imagem, sem medida) | `src/design/MigalhasNivel.tsx:22` | T-08 |
| Período se perde ao trocar de painel | `src/casca/TrilhoLateral.tsx:42`, `src/casca/Topo.tsx:84` | T-13 |
| Busca sem resultado fica muda | `src/casca/Topo.tsx:82` | T-14, B-09 |
| Sino contradiz a página e não fecha ao clicar fora | `src/casca/Topo.tsx:164`, `src/casca/Topo.tsx:173` | T-11, B-08 |
| Aba do navegador sempre "Promo 360" | `index.html:7` | T-15, B-15 |
| Sem atalho "pular para o conteúdo" (24 toques de Tab) | `src/casca/Casca.tsx:73` | T-34, B-16 |
| Lista do seletor é a do sistema operacional | `src/design/Seletor.tsx:29` | T-31 |

**Visão geral**

| Achado | Onde | Ref. |
|---|---|---|
| Lista de atenção no meio da página; item não abre o painel da área | `src/paineis/MoldeDePainel.tsx:338`, `src/design/ListaAtencao.tsx:139` | T-10 |
| Botão "ver alertas" da lista nunca é ligado | `src/design/ListaAtencao.tsx:160` | T-10 |
| Quadrados das áreas estouram as células | `src/paineis/CapaDaVisaoGeral.tsx:87` | T-09 |
| Blocos grandes e vazios sem dado | `src/paineis/CapaDaVisaoGeral.tsx:119`, `src/design/tokens.css:635` | T-35 |

**Painel (molde dos 13)**

| Achado | Onde | Ref. |
|---|---|---|
| Cartão de saudação domina a primeira tela | `src/paineis/MoldeDePainel.tsx:253`, `src/design/tokens.css:626` | T-02 |
| Só 2 de 5 números inteiros | `src/design/tokens.css:627`, `src/design/CartaoNumero.tsx:185` | T-03 |
| Título com 34 px | `src/paineis/MoldeDePainel.tsx:265`, `src/design/tokens.css:31` | T-04, A-01 |
| Tamanhos de letra quebrados | `src/paineis/MoldeDePainel.tsx:169`, `src/paineis/BlocosDoPainel.tsx:72` | T-05, A-04 a A-11 |
| Títulos de cartão em 2 ou 3 linhas desalinham os valores | `src/design/CartaoNumero.tsx:116` | T-16 |
| Legenda cortada sem dica | `src/design/CartaoNumero.tsx:180` | T-17 |
| Valor longo sobrepõe a meta; palavra longa estoura | `src/design/CartaoNumero.tsx:51`, `src/design/CartaoNumero.tsx:116` | T-22, T-23 |
| Vazio em "Saúde das fontes" | `src/paineis/BlocosDoPainel.tsx:154` | T-20 |
| "Ver todos" deixa um cartão sozinho na fileira | `src/paineis/textos.ts:2`, `src/paineis/MoldeDePainel.tsx:319` | T-21 |
| Perguntas em 3 a 5 linhas e fileiras desiguais | `src/paineis/MoldeDePainel.tsx:352` | T-19 |
| Tabela com linhas de 99 px numa caixa que rola | `src/design/TabelaIndicadores.tsx:98` | T-27 |
| Alertas previstos abrem a lista inteira | `src/paineis/MoldeDePainel.tsx:367` | T-24 |
| Círculo do enfeite cortado na borda | `src/paineis/MoldeDePainel.tsx:256` | T-25 |
| Bolinhas de ícone pesam mais que o texto | `src/design/ChipDeIcone.tsx:7` | T-26, A-12 |
| "Aguardando implantação" repetido 3 vezes no alto | `src/casca/Topo.tsx:122` | T-32, B-31 |
| Cartão de número não mostra que é clicável | `src/design/CartaoNumero.tsx:121` | B-05 |

**Detalhe (gaveta lateral)**

| Achado | Onde | Ref. |
|---|---|---|
| Não mostra o número clicado | `src/paineis/MoldeDePainel.tsx:397` | T-12 |
| Meta sempre "[SUA META]", mesmo quando o cartão recebe a meta real (lido no código, não visto em tela) | `src/paineis/MoldeDePainel.tsx:415` | T-12, B-34 |
| Código interno no subtítulo | `src/paineis/MoldeDePainel.tsx:400` | B-36 |
| Esc pode parar de funcionar após clicar no texto (não testado no navegador) | `src/design/Gaveta.tsx:82` | B-07 |

**Entrada e senha**

| Achado | Onde | Ref. |
|---|---|---|
| Sem título na entrada; link de ajuda com 16 px de altura | `src/auth/Entrar.tsx:65` | T-30, B-10, B-13 |
| Cartão pequeno e vãos na metade esquerda a 1920 | `src/casca/MolduraDaEntrada.tsx:21` | T-29 |
| Erro não aparece junto do campo | `src/auth/DefinirSenha.tsx:174` | B-17 |
| Senha salva sem confirmação | `src/auth/DefinirSenha.tsx:235` | B-18 |

**Administração, catálogo e estados de página**

| Achado | Onde | Ref. |
|---|---|---|
| Coluna estreita encostada à esquerda | `src/administracao/Administracao.tsx:33` | T-28, A-17 |
| Hora do semáforo com contraste baixo (só no catálogo hoje) | `src/design/Semaforo.tsx:47` | T-33, A-20 |
| Barra de progresso quase invisível no tema claro (1,25:1) | `src/paineis/MoldeDePainel.tsx:124` | A-19 |
| Carregando, erro e sem permissão feitos à mão | `src/auth/RotaProtegida.tsx:50`, `src/App.tsx:35` | B-14, B-19 |

Os achados só de código (cores, camadas, variáveis sem uso, peças duplicadas, grafias) estão em A-19 a A-32 e B-01 a B-40, nos anexos.

### Conferência com as 10 heurísticas de Nielsen

| Heurística | Situação |
|---|---|
| 1. Mostrar o estado do sistema | falha: período sem retorno, filtro cortado, sino sem contagem |
| 2. Falar a língua do usuário | ok, com ressalvas: "[SUA META]" e código interno na tela |
| 3. Controle e liberdade | ok no detalhe; o quadro de alertas não fecha ao clicar fora |
| 4. Consistência | falha: 21 tamanhos de letra, título de página em 34, 30, 24, 16 ou 14 px |
| 5. Prevenir erros | ok (só leitura); validação da entrada é o balão do navegador |
| 6. Reconhecer em vez de lembrar | falha: período só se lê abrindo o seletor; painéis fora da vista |
| 7. Eficiência | parcial: atalhos existem mas não aparecem; período não acompanha |
| 8. Desenho enxuto | falha: saudação e enfeite ocupam a primeira tela; aviso repetido |
| 9. Ajudar a sair do erro | parcial: mensagens claras na entrada; busca sem resultado em silêncio |
| 10. Ajuda | ok: "Sobre este painel"; há textos cortados sem dica |

---

## 6. Tabela de cobertura

**Código** = lido na auditoria. **Tela** = medido no navegador. **Imagem** = captura aberta e olhada. "Sim" em uma rota não significa todas as larguras e temas; o quadro completo está em [telas §8](_partes/telas-renderizadas.md).

### Rotas (27 da fase 0, mais 1 criada depois)

| # | Rota | Código | Tela | Imagem | Observação |
|--:|---|---|---|---|---|
| 1 | `/entrar` | sim | sim | sim | só o passo da senha; código e autenticador não |
| 2 | `/entrar/perdi-o-autenticador` | sim | sim | sim | |
| 3 | `/entrar/definir-senha` | sim | sim | sim | sem link válido |
| 4 | `/` | sim | não | não | passagem para o primeiro painel |
| 5 | `/painel/visao-geral` | sim | sim | sim | painéis medidos pela prévia sem login |
| 6 | `/painel/comercial` | sim | sim | sim | só em variante de tela |
| 7 | `/painel/rentabilidade` | sim | sim | não | |
| 8 | `/painel/financeiro` | sim | sim | sim | |
| 9 | `/painel/compras` | sim | sim | não | |
| 10 | `/painel/estoque` | sim | sim | sim | só no percurso |
| 11 | `/painel/gravacao` | sim | sim | sim | |
| 12 | `/painel/logistica` | sim | sim | não | |
| 13 | `/painel/comunicacao` | sim | sim | não | |
| 14 | `/painel/pessoas` | sim | sim | sim | |
| 15 | `/painel/sentinela` | sim | sim | não | |
| 16 | `/painel/visao` | sim | sim | não | |
| 17 | `/painel/sistemas` | sim | sim | sim | |
| 18 | `/painel/<inexistente>` | sim | sim | não | |
| 19 | `/administracao` | sim | não | não | a tela foi montada na prévia, medida e olhada; a rota real não foi aberta |
| 20 | `/dev/componentes` | sim | não | não | a mesma tela foi medida na linha 25 |
| 21 | `/dev/*` (outro) | sim | sim | não | |
| 22 | `*` dentro do sistema | sim | não | não | medida só a versão da prévia (linha 27) |
| 23 | `/dev/casca` | sim | não | não | redireciona para a linha 24 |
| 24 | `/dev/casca/painel/:slug` | sim | sim | sim | é por onde as linhas 5 a 17 foram medidas |
| 25 | `/dev/casca/dev/componentes` | sim | sim | sim | só a primeira tela foi olhada |
| 26 | `/dev/casca/administracao` | sim | sim | sim | é só uma frase |
| 27 | `/dev/casca/*` | sim | sim | não | |
| 28 | `/dev/motor` (nova, `src/App.tsx:61`) | **não** | **não** | **não** | página de desenvolvimento criada depois das medições |

### Componentes compartilhados (39)

| # | Componente | Código | Tela | Imagem | Observação |
|--:|---|---|---|---|---|
| 1 | Anel | sim | sim | sim | |
| 2 | BarraDeMeta | sim | sim | sim | |
| 3 | BarraEtapas | sim | sim | não | só no catálogo |
| 4 | CartaoNumero | sim | sim | sim | |
| 5 | Cascata | sim | sim | não | só no catálogo |
| 6 | ChipDeIcone | sim | sim | sim | |
| 7 | Comparacao | sim | sim | sim | |
| 8 | ComparacaoLadoALado | sim | sim | não | só no catálogo |
| 9 | Esqueleto | sim | sim | não | carregamento não foi visto em tela do produto |
| 10 | EstadoVazio | sim | sim | sim | |
| 11 | FaixaPrevisao | sim | sim | não | só no catálogo |
| 12 | Fundo | sim | sim | sim | |
| 13 | Gaveta | sim | sim | sim | |
| 14 | Icone | sim | sim | sim | |
| 15 | LinhaDoDia | sim | sim | não | só no catálogo |
| 16 | LinhaDoPedido | sim | sim | não | só no catálogo |
| 17 | ListaAtencao | sim | sim | sim | |
| 18 | MapaCalor | sim | sim | não | só no catálogo |
| 19 | MarcaDeExemplo | sim | sim | sim | |
| 20 | MigalhasNivel | sim | sim | sim | |
| 21 | Pilula | sim | sim | sim | |
| 22 | Rosca | sim | sim | sim | |
| 23 | Seletor | sim | sim | sim | |
| 24 | SeletorEmPilulas | sim | sim | sim | |
| 25 | SeletorEmpresa | sim | sim | sim | |
| 26 | SeletorPeriodo | sim | sim | sim | |
| 27 | SeloOrigem | sim | sim | sim | |
| 28 | Semaforo | sim | sim | sim | |
| 29 | Silhueta (e TracoFantasma) | sim | sim | sim | |
| 30 | Superficie | sim | sim | sim | |
| 31 | TabelaIndicadores | sim | sim | sim | |
| 32 | Tendencia | sim | sim | sim | |
| 33 | TrilhaDeEtapas | sim | sim | sim | |
| 34 | Casca | sim | sim | sim | |
| 35 | Topo | sim | sim | sim | |
| 36 | TrilhoLateral | sim | sim | sim | |
| 37 | Marca | sim | sim | sim | |
| 38 | MolduraDaEntrada | sim | sim | sim | |
| 39 | PreviaDaCasca | sim | sim | sim | só desenvolvimento |

As 7 peças "só no catálogo" são trabalho preparado e ainda não ligado: **não apagar**. O anexo de componentes conta 41 porque separa `TracoFantasma` e o botão de ícone interno do topo.

---

## 7. Fora de escopo

Pendências que não são de design. Não viram etapa do plano.

| Pendência | Efeito | Evidência |
|---|---|---|
| Os números de entrada são lidos sempre no período padrão; a tabela segue o período escolhido | o cartão pode mostrar um período e o seletor outro | `src/dados/useEntrada.ts:7`, `src/dados/useIndicadores.ts:150` |
| A leitura real da saúde das fontes existe e nenhuma tela usa | o bloco não mostra a situação real das fontes | `src/dados/useSaudeFontes.ts:101` |
| O topo não recebe a lista de empresas nem a hora da última coleta | só "Todas as empresas"; a hora não aparece | `src/casca/Casca.tsx:67` |
| A chave de exemplo aparece para quem pode administrar; o comentário diz "só o master" | regra e comentário divergem | `src/casca/Casca.tsx:93`, `src/exemplo/ChaveDeExemplo.tsx:5` |
| Não há proteção contra erro inesperado de tela (nenhum `ErrorBoundary` no código) | uma falha pode deixar a tela em branco | [componentes §12.2](_partes/inventario-componentes-estados.md) |
| Documento de medidas do design desatualizado em 6 valores | quem seguir o documento usa medida errada | `docs/design/TOKENS.md:58`, `src/design/tokens.css:13` |

---

## 8. Não verificado

### Telas e estados não vistos

- Entrada com sessão real: código de 6 dígitos, cadastro do autenticador (QR), nova senha com link válido, pedido de troca do autenticador.
- Administração na rota real, atrás do login.
- Painéis com dado real. Só "sem dado" e "dados de exemplo". Carregando, erro e sem permissão só existem no catálogo.
- Troca de empresa (há uma opção só), e se o endereço guarda a empresa.
- Rentabilidade, Compras, Logística, Comunicação, Sentinela e Visão nunca foram abertos como imagem; Comercial e Estoque só em variante ou percurso.
- Catálogo abaixo da primeira tela; páginas abaixo da primeira tela a 375; a maioria das imagens de página inteira.
- Variantes capturadas e não olhadas: modo desempenho, foco no teclado, "Sobre este painel" aberto, tendência de 90 dias, todas as perguntas abertas, pergunta aberta sem dado, menu recolhido sem dado, lista do seletor no tema escuro.
- Não capturado: passar o mouse e dicas, larguras 768, 1024 e 1440, zoom de 200%, impressão.
- Rolagem ao voltar para o painel anterior.
- A rota `/dev/motor` e a aparência dos cartões com número real (criadas depois).

### Pontos lidos no código e não confirmados na tela

- Os inventários de código (fase 0, escala, componentes) não renderizaram nada; a medida em tela só vale para o que está nas seções 4 e 5.
- Barra lateral a 375 foi confirmada em tela depois; a largura de 1100 px que liga as três colunas tem margem estimada de cerca de 20 px.
- Anel de foco cortado na pergunta e na linha do dia; Esc na gaveta após clicar no texto.
- Origem dos textos de 10 e 17 px medidos em tela não foi rastreada na parte de telas.
- Estouro do caminho setor/pessoa: visto em imagem, sem medida.
- Contraste da hora do semáforo: medido, trecho não olhado de perto.
- Se o perfil Dev pode administrar (depende do banco).
- Se as fichas dos painéis estão publicadas no banco de produção, ou seja, qual desenho o usuário vê hoje.

### Informações que não existem

- Frequência real de uso por tela e perfil.
- Decisão sobre uso em televisão ou telão.
- Escala de letras do painel do Stripe; design do Linear.

### Ressalvas de método

- **Contagens classificadas à mão:** estados presentes, acessibilidade, alvos de clique, textos (erros e maiúsculas), contraste dos pares fora do programa, respostas do percurso e as duas contagens de "tela sem quebra/sem vazio". Outra pessoa pode classificar casos de fronteira de outro jeito.
- **Frequência de uso e pesos A/M/B são inferidos.**
- **Citações da internet** passaram por ferramenta intermediária de leitura.
- **Medidas feitas em versão anterior** à entrada do motor de indicadores. Mudaram depois `src/App.tsx` e telas de `src/paineis`; a lista de atenção e a contagem de alertas do painel agora podem receber dado real.
- **Conteúdo extremo foi injetado na tela:** testa o desenho, não as regras de cada peça.
- **Contraste sobre degradê** foi medido contra a cor média (aproximação); o valor bruto do programa de telas tinha falso positivo e foi recalculado.
- **Tempos de carregamento não foram avaliados** (máquina sob carga na captura).
- As capturas e medidas estão fora do repositório, em `/home/joaquim_ataides/projetos/_tmp/claude/promo360-auditoria/telas/`.
