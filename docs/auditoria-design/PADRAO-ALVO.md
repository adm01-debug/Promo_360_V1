# Padrão-alvo de design — Promo 360

Este documento diz para onde o desenho do Promo 360 deve convergir. Ele não cria um desenho novo: fixa o que **já predomina no código**
(menor mudança) e corrige só o que fica abaixo do piso do `BRIEFING.md`. As cores e a identidade verde-limão **não mudam**: nenhum valor
de cor é alterado; só passam a ter nome dois usos que hoje estão escritos à mão.

Conferido contra o código do commit `8848389` (depois da entrada do motor de indicadores). Toda linha `arquivo:linha` abaixo existe nesse
commit. As contagens da seção 12 foram feitas por script sobre `src/**/*.{ts,tsx,css}`, fora os arquivos de teste. O plano que leva o
código até aqui é o `PLANO-150.md`; as etapas são citadas pelo número (ex.: E010).

Limite deste documento: os números de tela da seção 9 que dependem de mudança ainda não feita foram **calculados pelas classes**, não
renderizados. Cada um tem a etapa do plano que o mede.

---

## 1. Classificação das rotas

Tela de **trabalho** = a pessoa lê número e decide; vale o piso de trabalho do briefing (corpo 14, apoio 12, título de página 24).
Tela de **vitrine** = primeira impressão, sem dado; pode usar um texto maior e um painel de marca.

| Rota | Onde nasce | Classe | Peso (fase 0) |
|---|---|---|---|
| `/entrar` | src/App.tsx:52 | vitrine (painel de marca) + formulário | A |
| `/entrar/definir-senha` | src/App.tsx:71 | vitrine + formulário | M |
| `/entrar/perdi-o-autenticador` | src/App.tsx:70 | vitrine + formulário | B |
| `/` | src/App.tsx:74 | trabalho (leva ao primeiro painel liberado) | A |
| `/painel/visao-geral`, `comercial`, `rentabilidade`, `financeiro`, `compras`, `estoque`, `gravacao`, `logistica`, `sistemas` | src/App.tsx:75 | trabalho | A |
| `/painel/comunicacao`, `pessoas`, `sentinela`, `visao` | src/App.tsx:75 | trabalho | M |
| `/administracao` | src/App.tsx:79 | trabalho | B |
| `/dev/componentes` | src/App.tsx:60 | trabalho (interna, só desenvolvedor) | B |
| `/dev/motor` | src/App.tsx:61 | trabalho (interna, só desenvolvedor) | B (rota nova, sem peso na fase 0) |
| prévia da casca | src/casca/previa/PreviaDaCasca.tsx:46 | trabalho (interna) | B |
| endereço inexistente | src/App.tsx:35 | trabalho (estado de página) | B |

Nas três telas de entrada só o painel de marca (metade esquerda, src/casca/MolduraDaEntrada.tsx:23) é vitrine. O cartão do formulário
segue as regras de trabalho.

---

## 2. Camadas de token

Duas camadas valem para tudo; a terceira só onde já existe.

1. **Primitivo** — variáveis CSS em `src/design/tokens.css` (src/design/tokens.css:11 em diante): o valor bruto, por tema.
2. **Semântico** — o nome de uso, na ponte do Tailwind (`tailwind.config.ts`, tailwind.config.ts:64 e tailwind.config.ts:73): `text-corpo`,
   `rounded-controle`, `bg-superficie`. **Componente só usa o nome semântico**; nunca o valor nem a escala crua do Tailwind
   (`text-sm`, `rounded-md`, `z-50`).
3. **Componente** — classes compartilhadas que já existem e continuam: `.cartao` (src/index.css:31), `.campo` (src/index.css:34),
   `.botao` (src/index.css:37), `.botao-leve` (src/index.css:45), `.botao-de-icone` (src/index.css:49),
   `.linha-de-lista` (src/design/tokens.css:419), `.painel-vidro` (src/design/tokens.css:407), `.pilula-seletor` (src/design/tokens.css:586),
   `.item-do-trilho` (src/design/tokens.css:529). Não se cria token de componente novo: o que se repete vira componente React
   (seção 8).

Nenhum token existente é apagado por este padrão. Tokens sem uso hoje (`--espaco-*`, séries de gráfico) são trabalho ainda não ligado.

---

## 3. Texto

### 3.1 Os 8 papéis

| Papel | Classe | Tamanho | Altura de linha | Peso | Entre letras | Uso |
|---|---|---|---|---|---|---|
| vitrine | `text-vitrine` | 36 px | 1.2 | 600 | `tracking-tight` | só a chamada do painel de marca em `/entrar` |
| página | `text-cabecalho` | 24 px | 1.25 | 600 | `tracking-tight` | o h1 de toda tela de trabalho |
| número grande | `text-numero-grande` | 28 px | 1 | 600 | normal, algarismos tabulares | valor do cartão de número |
| número | `text-numero` | 20 px | 1 | 600 | normal, algarismos tabulares | meta, contagem, número de apoio |
| título | `text-titulo` | 18 px | 1.35 | 600 | normal | título de bloco e de seção, título da gaveta, h1 do cartão de entrada |
| subtítulo | `text-subtitulo` | 16 px | 1.4 | 600 (400 na unidade) | normal | título do cartão de número, prefixo/unidade ao lado do valor |
| corpo | `text-corpo` | 14 px | 1.5 | 400 (500 em rótulo de controle e título de linha) | normal | texto corrido, linha de lista, campo, botão |
| legenda | `text-legenda` | 12 px | 1.4 | 400 (500 em rótulo) | normal; `tracking-rotulo` só no sobretítulo em caixa alta | apoio, rodapé de cartão, eixo de gráfico |

De onde vem: seis papéis já existem (tailwind.config.ts:65 a tailwind.config.ts:71). Mudam dois valores — página de 34 para 24 px
(E010) e número de 21 para 20 px (E011) — e entram dois nomes para tamanhos que o código já usa sem nome:
`subtitulo` (hoje `text-base`, 8 usos; E012) e `vitrine` (hoje `text-4xl`, 1 uso; E013).
O papel `rotulo` de 13 px (tailwind.config.ts:70) deixa de ser usado (E035): 12, 13 e 14 px são três tamanhos de apoio quase iguais.

### 3.2 Pesos e letras

- Pesos: **400, 500, 600 e 700**. O 700 fica só na sigla da marca (src/casca/Marca.tsx:11) e na faixa de exemplo (src/exemplo/FaixaDeExemplo.tsx:16).
- Espaço entre letras: `tracking-tight` (títulos de página e vitrine), `tracking-rotulo` 0.08em (sobretítulo em caixa alta),
  `tracking-marca` 0.18em (nome "Promo 360"), `tracking-codigo` 0.3em (campo do código de 6 dígitos). Nenhum outro (E014).
- Caixa alta só em sobretítulo de 12 px (ex.: src/paineis/MoldeDePainel.tsx:408) e na marca. Título de grupo do menu é em caixa normal (E006).
- Número sempre com a classe `.numero` (src/index.css:41): algarismos tabulares, alinhado à direita em coluna.

### 3.3 Regras

1. Uma tela de trabalho tem **um h1**, em `text-cabecalho`. Nenhum texto passa de 28 px fora do painel de marca da entrada.
2. Em um painel o histograma de tamanhos tem no máximo **7 valores**: 12, 14, 16, 18, 20, 24, 28. Hoje são 21 (achado T-05).
3. Nada abaixo de 12 px.
4. Tamanho de texto nunca é escrito entre colchetes (`text-[…]`) nem com a escala crua do Tailwind.

---

## 4. Cor

- **Só cor semântica.** Componente usa as cores da lista `CORES` (tailwind.config.ts:7); nenhum `#hex`, `rgb(…)` ou cor crua do Tailwind
  em `*.tsx`. Exceção única e nomeada: o fundo branco do QR code (src/auth/Entrar.tsx:183), que precisa ser branco nos dois temas.
- **Nenhum valor muda.** O verde-limão (`--destaque`, `154 230 0`) continua sendo a cor de marca, de botão principal e de item ativo.
- **Um nome novo, sem cor nova:** `barra` — preenchimento de barra de progresso sobre a trilha. Vale `76 122 2` no tema claro (o valor
  que `--destaque-profundo` já tem) e `154 230 0` no escuro (o `--destaque`). Motivo: verde-limão sobre a trilha clara tem 1,25:1
  (achado A-19); com `barra`, 4,19:1 no claro e 10,23:1 no escuro, medidos sobre os valores atuais (E020).
- Contraste: texto ≥ 4,5:1; elemento gráfico e borda de controle ≥ 3:1. Todo par usado em tela entra em `PARES`
  (scripts/conferir-contraste.ts:63); `opacity-*` não é usado para clarear texto (E093).
- Opacidade só nos degraus do Tailwind (`/5`, `/15`, `/30`, `/60`, `/85`…), nunca `/[0.…]` (E023).
- Estado nunca só por cor: semáforo compacto também tem forma (E092).

---

## 5. Espaço

- Grade de **4 px**. Escala usada: **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64**, mais **20** só como respiro interno de cartão.
- Em classes: `1 2 3 4 6 8 12 16` (e `5` só em `Superficie`, src/design/Superficie.tsx:13). Meio-passo (`1.5`, `2.5`, `3.5`, `0.5`) não existe:
  hoje são 57 usos (E026,
  E027, E028).
- Conversão única: `0.5 → 1`, `1.5 → 2`, `2.5 → 3`, `3.5 → 4`.
- Vão entre cartões da grade: **16 px** (`--vao-da-grade`, hoje 14; E019). Recuo da página: 16 px (src/casca/Casca.tsx:73).
- Respiro interno: cartão 20 px (24 no cartão largo); linha de lista 12 px na horizontal; cartão de entrada 24 px.
- Espaço entre colchetes só em geometria de gráfico (posição de eixo e de linha). Fora disso, não.
- Larguras de página com nome: `max-w-conteudo` (1600 px, src/design/tokens.css:46) e `max-w-leitura` (768 px), as duas
  centralizadas (E022, E070).

---

## 6. Forma

### 6.1 Raios — 4

| Nome | Valor | Uso |
|---|---|---|
| `rounded-cartao` | 20 px | cartão, gaveta, quadro flutuante |
| `rounded-controle` | 12 px | botão, campo, linha de lista, aviso, painel de vidro |
| `rounded-bolha` | 8 px | dica, marca, barra de gráfico, contorno de foco de texto |
| `rounded-pilula` | 999 px | pílula, ponto, amostra de legenda, trilha de barra |

Os tokens `--raio-item` (11 px, src/design/tokens.css:14) e `--raio-painel` (16 px, src/design/tokens.css:12) passam a valer o mesmo
que `--raio-controle` (E017, E018). A moldura da janela (22 px, src/design/tokens.css:41) é própria deste
sistema e não entra na conta. Raio cru do Tailwind (`rounded-sm/md/xl`, `rounded-[9px]`) não é usado (E025).

### 6.2 Sombras — 3

`shadow-sombra-1` (controle ativo dentro de um grupo), `shadow-sombra-2` (cartão no ponteiro, quadro flutuante), `shadow-sombra-3`
(gaveta). Já são só três (tailwind.config.ts:81); nada muda.

### 6.3 Camadas (z-index) com nome

| Nome | Valor | Uso |
|---|---|---|
| `z-base` | 1 | conteúdo por cima do realce do item de menu |
| `z-fixo` | 10 | cabeçalho fixo de tabela, alvo por cima da área clicável do cartão |
| `z-lateral` | 21 | barra lateral |
| `z-topo` | 30 | topo; barra fixa do catálogo |
| `z-popover` | 40 | quadro de alertas (dentro do topo) |
| moldura | 40 e 41 | aro da janela (src/design/tokens.css:369), em CSS; própria deste sistema |
| `z-gaveta` | 50 | gaveta e véu |
| `z-aviso` | 60 | faixa de exemplo, aviso da prévia, "pular para o conteúdo" |

Hoje são 16 usos de número solto, com empate em 50 entre gaveta e faixa de exemplo (E015).

---

## 7. Controles e ícones

### 7.1 Alturas de controle — 3

| Nome | Valor | Uso |
|---|---|---|
| `controle-p` | 32 px | botão dentro de grupo (seletor em pílulas), ligação de texto |
| `controle-m` | 40 px | **padrão**: tudo no topo, botão leve, botão de ícone, linha de lista, resumo "Sobre este painel" |
| `controle-g` | 44 px | formulário das telas de entrada: campo e botão principal; botão de pergunta |

Hoje há 6 alturas (30, 36, 40, 42, 44, 48; achado A-13). Alvo de clique nunca menor que **24 px**. Item do menu: 40 px; 32 px quando a
janela tem menos de 960 px de altura; 28 px abaixo de 800 px (E060).

### 7.2 Estados de todo controle

Repouso · ponteiro (`hover`) · foco visível (contorno de 2 px afastado 2 px, src/index.css:17) ·
pressionado (`active`, desce 1 px) · ligado (fundo `destaque-suave`, diferente do ponteiro) · desabilitado (opacidade 50%, sem ponteiro).
Hoje faltam ponteiro no botão principal, pressionado em todos e desabilitado em dois (E038, E039,
E040, E041).

### 7.3 Ícones

- Só os de `src/design/icones.ts`, traço **2**.
- Ao lado de texto: **16 px** (com legenda ou corpo) ou **20 px** (com título e nos botões do topo).
- Disco de ícone (`ChipDeIcone`): pequeno 28/16 em linha de lista, médio 32/20 em título de bloco e de cartão, grande 40/24. Hoje
  34/21, 36/22 e 46/29 (src/design/ChipDeIcone.tsx:6; E050, E051).
- A caixa do ícone não passa de 2 × o tamanho do texto vizinho.

---

## 8. Regras por peça

**Cartão.** Sempre `Superficie`; raio 20, respiro 20. Título em `text-subtitulo` com duas linhas reservadas (os valores da fileira
ficam na mesma altura; E054). Valor e meta nunca se sobrepõem: sem largura, a meta desce (E002). Cartão clicável
muda no ponteiro e mostra o foco no cartão inteiro (E053). Rodapé com fonte e hora em `text-legenda`.

**Cabeçalho de bloco.** Um componente (`CabecalhoDeBloco`): disco médio + título em `text-titulo` + estado ou controle à direita
(E047).

**Lista.** Um componente (`LinhaDeLista`): 40 px de altura mínima, disco pequeno, título em `text-corpo` peso 500 (até 2 linhas),
apoio em `text-legenda`, ação à direita. Linhas de uma lista que divide a altura do cartão crescem por igual (E048,
E063).

**Tabela.** Linha de até 56 px; número à direita com algarismos tabulares; sem rolagem interna dentro da página; cabeçalho ordenável
com estado de ponteiro (E056, E107, E082).

**Gaveta.** Entra pela direita, 576 px (src/design/Gaveta.tsx:20), camada `z-gaveta`, título em `text-titulo`. Abre mostrando **o mesmo
valor** do que foi clicado e depois a definição (E073). Fecha no Esc mesmo depois de um clique no conteúdo (E088).

**Quadro flutuante.** Fecha ao clicar fora, no Esc e ao trocar de página; o foco volta para quem abriu (E087).

**Estado vazio.** Sempre `EstadoVazio`, nunca parágrafo solto. Seis tipos (src/design/textosDeEstado.ts:26); em tela sem outro título, é o h1
(E052). Diz o que é, por que está assim e, quando há o que fazer, traz o botão. Um bloco sem dado tem a altura do seu
conteúdo, não a de quando está cheio (E064).

**Retorno.** Toda ação dá resposta visível: busca sem resultado escreve a frase (E074); salvar a senha confirma (E075);
erro traz "Tentar de novo" (E077); erro ao desenhar a tela mostra o estado de erro, não tela branca (E080).
Mensagens de sucesso e erro usam `Aviso` (E049).

**Formulário.** Um componente (`Campo`): rótulo acima, erro abaixo ligado ao campo; mensagens próprias em português, sem o balão do
navegador (E043, E079). Ligação de texto: `LinkDeTexto`, 14 px sublinhado, 32 px de altura (E044).

**Movimento.** Uma duração e uma curva: `--duracao` 200 ms e `--curva` (E016). Só em abrir/fechar (menu, gaveta, sanfona)
e em estado de ponteiro. `prefers-reduced-motion` desliga deslizamento (já existe: src/index.css:20).

**Texto (pt-BR).**
- Rótulo de ação começa com maiúscula e é verbo: "Ver alertas", "Tentar de novo" (E098).
- Nome de estado e pílula ficam em minúscula ("aguardando implantação", "liga em parte") — é a identidade textual que predomina.
- Uma palavra por conceito: "alerta" (não "aviso"), "sistema de origem" (não "sistema dono"), "aguardando implantação" para dado que
  ainda não chegou (E101, E100, E099).
- Nada de marcador de rascunho, código interno ou nome de variável na tela (E102, E103, E104).
- Erro diz o próximo passo (E105).
- Formatos: moeda abreviada "R$ 1,28 mi"; hora "8 h"; negativo com "−"; data dd/mm/aaaa (E106).
- Título da aba: "<página> · Promo 360" (E085).

---

## 9. Sem espaço vazio, sem quebra — limites que se medem

Medidos em navegador com a janela indicada, tema claro e escuro, estado real (sem a faixa de exemplo), salvo quando dito.

| # | Limite | Hoje (medido) | Etapa |
|---|---|---|---|
| 1 | A 1366×768, o primeiro número de negócio (`[data-valor]` do 1º cartão) tem `top` ≤ 200 px | ≈ 178 px (lido na captura de Gravação) | E112 |
| 2 | A 1366×768, a 2ª fileira de cartões começa em y ≤ 470 e os **5 valores** têm `bottom` ≤ 724 | 2ª fileira em y = 586–636 | E059 |
| 3 | A 1440×900 e a 1920×1080, os **5 cartões de número inteiros** na dobra | 2 de 5 a 1366×768 | E059 |
| 4 | Conteúdo do cartão de cabeçalho do painel ≤ 304 px de altura a 1366 | cartão de 450–552 px | E058 |
| 5 | Nenhum cartão com bloco interno vazio de 32 px ou mais | 54–144 px (fontes); 259 px (atenção sem dado) | E063, E064 |
| 6 | Em cada fileira de cartões, os valores começam no mesmo y (diferença ≤ 1 px) | y≈693 e y≈706 na mesma fileira | E054 |
| 7 | `scrollWidth` do documento = largura da janela a 1366, 1440 e 1920 (e a 375 depois da etapa) | 62 de 78 combinações com rolagem lateral a 375 | E096 |
| 8 | Nenhum texto cortado sem `title` | 25 legendas a 1366 | E009 |
| 9 | Nenhum texto fora do retângulo do seu cartão, com palavra de 80 letras e valor de 9 dígitos | sai 545 px; valor sobre a meta | E003, E002 |
| 10 | A 1366 com a chave de exemplo, lê-se "Todas as empresas" e o período por inteiro | 133 e 107 px, cortados | E001 |
| 11 | A 1366×768, os 13 painéis à vista no menu, sem rolar | 8 de 13 | E060 |
| 12 | Todos os controles do topo com 40 px | 36, 40 e 42 px | E061 |
| 13 | Tabela: linha ≤ 56 px; 7 indicadores sem rolagem interna a 1366×768 | 98–115 px por linha | E056 |
| 14 | Nenhuma fileira de cartões com célula vazia | vazio de ≈ 730 × 335 px | E066 |
| 15 | Entrada a 1920×1080: nenhum vão vertical entre blocos acima de 64 px | ≈ 235 px | E069 |

Os limites 2, 3, 4 e 11 foram **calculados pelas classes** (soma de respiros, alturas de linha e reservas), não renderizados; a etapa
indicada só é aceita com a medida em navegador.

---

## 10. Onde o piso do briefing foi ajustado, e por quê

1. **"N cartões inteiros a 1366×768".** O briefing dá esse exemplo. Com o desenho atual do cartão (título, valor com comparação, legenda
   de 2 linhas, gráfico e rodapé com fonte e hora) a conta dá ≈ 352 px na 1ª fileira e ≈ 336 px na 2ª, mais 96 px de topo e 16 de vão:
   800 px. Fazer caber em 768 exigiria tirar a legenda ou o gráfico do cartão — mudança de conteúdo, não refinamento. O padrão fixa
   então: a 1366×768 os **5 valores** visíveis (limite 2) e os 5 cartões inteiros a partir de 900 px de altura (limite 3).
2. **Espaço de 20 px.** A escala do briefing não tem 20. Ele fica como respiro interno de cartão porque é o que todo cartão já usa
   por `Superficie`; trocar por 16 ou 24 mudaria os 13 painéis sem ganho.
3. **Alturas 32 / 40 / 44** em vez do exemplo 32 / 36 / 40: 40 px é o que predomina (botões de ícone e botão leve já reescrito para 40)
   e 44 px é o que o formulário de entrada já usa; 36 px some.
4. **Texto de 36 px** existe, acima do teto de 32 do número, só na chamada do painel de marca da entrada (tela de vitrine).
5. **Item do menu com 28 px** abaixo de 800 px de altura de janela: fica abaixo do controle pequeno (32), mas acima do alvo mínimo de
   24 px, para os 13 painéis ficarem à vista sem rolar.
6. **Estados em minúscula.** Nomes de estado e pílulas não começam com maiúscula: é a identidade textual que predomina e não atrapalha
   a leitura; ações e frases completas começam com maiúscula.

---

## 11. Regra comum × próprio deste sistema

**Regra comum (reaproveitável em outros sistemas):**
- as camadas primitivo → semântico e a proibição de valor cru em componente;
- os 8 papéis de texto com esses nomes e tamanhos, 4 pesos, piso de 12 px, um h1 por tela;
- grade de 4 px e a escala 4/8/12/16/24/32/48/64;
- 4 raios, 3 sombras, camadas z com nome;
- 3 alturas de controle, alvo mínimo de 24 px, os 6 estados de controle;
- ícone de 16/20 px, traço 2, caixa ≤ 2 × o texto;
- componentes `Campo`, `LinkDeTexto`, `Aviso`, `EstadoVazio`, `LinhaDeLista`, `CabecalhoDeBloco`, `ValorComUnidade`;
- regras de texto pt-BR e de retorno (seção 8);
- os limites medidos da seção 9 e o conferidor (`design:conferir`, `telas:medir`, contraste).

**Próprio do Promo 360:**
- as cores, com o verde-limão `154 230 0`, e os temas claro e escuro;
- a moldura da janela (raio 22 px e aro), o vidro dos cartões e o painel de vidro;
- o cartão de cabeçalho do painel com saudação, emblema e contagens da ficha;
- as três grades do painel e suas proporções (src/design/tokens.css:626);
- a marca "Promo 360" (quadrado de 32 px, espaço entre letras de 0.18em);
- a faixa e a chave de dados de exemplo;
- os textos de estado em minúscula e a saudação por hora do dia;
- as larguras de quebra do topo (1500 e 1700 px) e a largura do menu (248 / 80 px).

---

## 12. Migração: valor atual → token

Contagem = ocorrências no código atual (`src`, sem testes). O exemplo é uma das ocorrências.

### Texto

| Valor atual | Vira | Ocorrências | Exemplo | Etapa |
|---|---|---|---|---|
| `--texto-pagina: 2.125rem` (34 px) | `1.5rem` (24 px) | 1 token | src/design/tokens.css:31 | E010 |
| `--texto-numero: 1.3125rem` (21 px) | `1.25rem` (20 px) | 1 token | src/design/tokens.css:33 | E011 |
| `text-2xl`, `text-3xl` | `text-cabecalho` | 3 | src/paineis/PaginaPainel.tsx:21 | E029 |
| `text-4xl` | `text-vitrine` | 1 | src/casca/MolduraDaEntrada.tsx:28 | E013 |
| `text-xl` | `text-titulo` (h1 de estado: `text-cabecalho`) | 3 | src/design/Gaveta.tsx:89 | E034, E052 |
| `text-base` | `text-subtitulo` (saudação: `text-corpo`) | 8 | src/design/CartaoNumero.tsx:52 | E034 |
| `text-sm` | `text-corpo` | 33 | src/auth/Entrar.tsx:38 | E030 |
| `text-xs` | `text-legenda` | 9 | src/auth/Entrar.tsx:65 | E030 |
| `text-[0.875rem]` | `text-corpo` | 2 | src/casca/TrilhoLateral.tsx:36 | E030 |
| `text-rotulo` (13 px) | `text-legenda` (controle: `text-corpo`) | 9 | src/design/CartaoNumero.tsx:150 | E035 |
| `text-[0.9375rem]` (15 px) | `text-corpo` | 3 | src/paineis/MoldeDePainel.tsx:169 | E031 |
| `text-[0.90625rem]` (14,5 px) | `text-corpo` | 5 | src/design/ListaAtencao.tsx:128 | E031 |
| `text-[0.84375rem]` (13,5 px) | `text-corpo` | 1 | src/paineis/BlocosDoPainel.tsx:181 | E031 |
| `text-[0.78125rem]` (12,5 px) | `text-legenda` | 2 | src/paineis/BlocosDoPainel.tsx:75 | E031 |
| `text-[0.6875rem]` (11 px) | `text-legenda` | 6 | src/design/MarcaDeExemplo.tsx:8 | E032, E006 |
| `text-[0.625rem]` (10 px) | `text-legenda` | 1 | src/casca/Marca.tsx:11 | E036 |
| `text-[1.6875rem]` (27 px) | `text-numero` | 1 | src/paineis/MoldeDePainel.tsx:279 | E033, E057 |
| `text-[1.375rem]` (22 px) | `text-numero` | 1 | src/design/CartaoNumero.tsx:165 | E033 |
| `text-[1.25rem]` (20 px) | `text-numero` | 1 | src/design/BarraDeMeta.tsx:47 | E033 |
| `text-[1.0625rem]` (17 px) | `text-subtitulo` | 2 | src/design/BarraDeMeta.tsx:47 | E033, E036 |
| `leading-[1.7]` | sem classe (1.5 do papel) | 1 | src/paineis/MoldeDePainel.tsx:268 | E031 |
| `tracking-[0.08em]`, `tracking-[0.14em]` | `tracking-rotulo` | 7 | src/paineis/MoldeDePainel.tsx:408 | E014 |
| `tracking-[0.18em]` | `tracking-marca` | 1 | src/casca/Marca.tsx:15 | E014 |
| `tracking-[0.3em]` | `tracking-codigo` | 1 | src/auth/PecasDaEntrada.tsx:17 | E014 |
| `tracking-[0.04em]` | sem classe | 1 | src/exemplo/FaixaDeExemplo.tsx:16 | E014 |

### Espaço e largura

| Valor atual | Vira | Ocorrências | Exemplo | Etapa |
|---|---|---|---|---|
| `*-0.5` (2 px) | `*-1` | 8 | src/paineis/BlocosDoPainel.tsx:75 | E026, E027, E028 |
| `*-1.5` (6 px) | `*-2` | 24 | src/paineis/MoldeDePainel.tsx:258 | idem |
| `*-2.5` (10 px) | `*-3` | 17 | src/design/ListaAtencao.tsx:120 | idem |
| `*-3.5` (14 px) | `*-4` | 8 | src/paineis/BlocosDoPainel.tsx:69 | idem |
| `--vao-da-grade: 14px` | `16px` | 1 token | src/design/tokens.css:28 | E019 |
| `px-[22px]` (e `px-3.5` recolhido) | `px-6` (e `px-4`) | 1 | src/casca/TrilhoLateral.tsx:92 | E027 |
| `--largura-trilho-recolhido: 76px` | `80px` | 1 token | src/design/tokens.css:44 | E027 |
| `p-[19px]` | `px-4 py-3` | 1 | src/paineis/MoldeDePainel.tsx:270 | E057 |
| `mt-[0.8rem]` | `mt-3` | 1 | src/paineis/MoldeDePainel.tsx:264 | E058 |
| `left-[17px]`, `pl-[45px]` | `left-4`, `pl-11` | 2 | src/casca/Topo.tsx:129 | E061 |
| `pl-[2.375rem]` | `pl-10` | 1 | src/design/Seletor.tsx:29 | E061 |
| `p-[3px]` | `p-1` | 1 | src/design/SeletorEmPilulas.tsx:12 | E055 |
| `p-7` (28 px) | `p-6` | 3 | src/auth/Entrar.tsx:243 | E045 |
| `max-w-[1400px]`, `max-w-[var(--largura-conteudo)]` | `max-w-conteudo` | 3 | src/paineis/PaginaPainel.tsx:20 | E022 |
| `max-w-3xl` | `max-w-leitura` | 4 | src/administracao/Administracao.tsx:33 | E022, E070 |
| `md:max-w-[66%]`, `[62%]`, `[74%]` | `md:pr-32` / sem limite | 3 | src/paineis/MoldeDePainel.tsx:264 | E058, E057 |
| `minmax(376px, auto)` (1ª fileira) | `minmax(320px, auto)` | 1 regra | src/design/tokens.css:627 | E059 |
| `minmax(302px, auto)` (2ª fileira) | `minmax(280px, auto)` | 1 regra | src/design/tokens.css:635 | E059 |
| `min-h-[150px]`, `min-h-[112px]` (reserva de gráfico) | `min-h-16`, `min-h-12` | 4 | src/design/CartaoNumero.tsx:185 | E059 |
| `min-h-[320px]` (cabeçalho) | sem altura mínima | 1 | src/paineis/MoldeDePainel.tsx:253 | E058 |

### Forma

| Valor atual | Vira | Ocorrências | Exemplo | Etapa |
|---|---|---|---|---|
| `--raio-item: 11px` | `var(--raio-controle)` | 1 token | src/design/tokens.css:14 | E017 |
| `--raio-painel: 16px` | `var(--raio-controle)` | 1 token | src/design/tokens.css:12 | E018 |
| `rounded-xl` | `rounded-controle` | 2 | src/auth/PecasDaEntrada.tsx:6 | E025 |
| `rounded-md` | `rounded-bolha` | 3 | src/design/MapaCalor.tsx:63 | E025 |
| `rounded-t-md` | `rounded-t-bolha` | 4 | src/design/TrilhaDeEtapas.tsx:39 | E025 |
| `rounded-sm` | `rounded-pilula` (amostra de legenda) / `rounded-bolha` (botão) | 4 | src/design/LinhaDoPedido.tsx:37 | E025 |
| `rounded-[9px]` | `rounded-bolha` | 1 | src/casca/Marca.tsx:11 | E025 |
| `z-[1]` | `z-base` | 4 | src/casca/TrilhoLateral.tsx:43 | E015 |
| `z-10` | `z-fixo` | 5 | src/design/TabelaIndicadores.tsx:101 | E015 |
| `z-[21]` | `z-lateral` | 1 | src/casca/TrilhoLateral.tsx:97 | E015 |
| `z-30` | `z-topo` | 1 | src/casca/Topo.tsx:93 | E015 |
| `z-40` | `z-popover` (quadro) / `z-topo` (catálogo) | 2 | src/casca/Topo.tsx:176 | E015 |
| `z-50` | `z-gaveta` (gaveta) / `z-aviso` (faixa, prévia) | 3 | src/design/Gaveta.tsx:78 | E015 |
| `/[0.03]` (hover) | `hover:bg-relevo` | 2 | src/paineis/MoldeDePainel.tsx:166 | E023 |
| `/[0.06]`, `/[0.16]`, `/[0.85]`, `/[0.14]` | `/5`, `/15`, `/85`, `/15` | 4 | src/design/MapaCalor.tsx:17 | E023 |
| `duration-300 ease-out` | `duration-padrao ease-padrao` (200 ms) | 1 | src/casca/TrilhoLateral.tsx:97 | E016 |
| `180ms ease-out` (animações) | `var(--duracao) var(--curva)` | 2 | src/design/tokens.css:832 | E016 |
| `min-[1500px]:`, `min-[1700px]:` | `largo:`, `amplo:` | 3 | src/casca/Topo.tsx:128 | E024 |
| `inset: -30%` (halo do emblema) | `inset: -20%` | 1 regra | src/design/tokens.css:476 | E007 |

### Controles, ícones e cor

| Valor atual | Vira | Ocorrências | Exemplo | Etapa |
|---|---|---|---|---|
| `min-h-[30px]` | `min-h-controle-p` (32) | 1 | src/design/SeletorEmPilulas.tsx:21 | E055 |
| `h-9` em controle do topo (36 px) | `h-controle-m` (40) | 2 (seletor e chave) | src/design/Seletor.tsx:29 | E061 |
| `h-[42px]` | `h-controle-m` (40) | 1 | src/casca/Topo.tsx:128 | E061 |
| `min-h-11` em `.botao-leve` (44 px) | `min-h-controle-m` (40) | 1 regra + 2 reescritas | src/design/Gaveta.tsx:98 | E042 |
| `min-h-11` em `.campo` e `.botao` | `min-h-controle-g` (44) | 2 regras | src/index.css:35 | E042 |
| `min-h-9`, `min-h-10`, `min-h-12` em botões do painel | `min-h-controle-m` | 3 | src/paineis/MoldeDePainel.tsx:324 | E065 |
| `min-h-[4.25rem]` (botão de pergunta, 68 px) | `min-h-controle-g` (44) | 1 | src/paineis/MoldeDePainel.tsx:166 | E062 |
| `min-h-11` / `min-h-9` em linha de lista | `min-h-controle-m` (40) | 3 | src/paineis/BlocosDoPainel.tsx:171 | E048 |
| disco de ícone 34/21, 36/22, 46/29, traço 2.25 | 28/16, 32/20, 40/24, traço 2 | 1 tabela | src/design/ChipDeIcone.tsx:8 | E050 |
| emblema 132/58 | 96/40 | 1 linha | src/design/ChipDeIcone.tsx:11 | E058 |
| ícone de 24 px no topo | 20 px | 3 | src/casca/Topo.tsx:57 | E037 |
| `bg-destaque` em preenchimento sobre a trilha | `bg-barra` | 2 pontos | src/design/BarraDeMeta.tsx:26 | E020 |
| `bg-realce` em botão de ícone ligado | `bg-destaque-suave text-destaque-texto` | 1 | src/casca/Topo.tsx:55 | E041 |
| `opacity-80` em texto de pílula | sem classe | 1 | src/design/Semaforo.tsx:47 | E093 |
