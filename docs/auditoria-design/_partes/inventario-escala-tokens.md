# Inventário — escala, fontes, texto, cor, espaçamento, forma e layout (Fase 1: itens 1 [código], 4–9)

**Método.** Leitura sintática (API do TypeScript) de todo texto literal de `src/**/*.{ts,tsx}`, menos `*.test.*`, `*.d.ts` e `banco.tipos.ts`; CSS lido de `src/design/tokens.css`, `src/design/fonte.css`, `src/index.css`; contraste calculado com as funções de `scripts/conferir-contraste.ts`.
**Unidade de contagem:** local no código (uma classe escrita), não instância desenhada na tela.
**Caminhos** relativos à raiz do repo. Nada aqui foi visto renderizado: tudo é **NÃO VERIFICADO VISUALMENTE**.
**Só no catálogo de desenvolvimento** (`/dev/componentes`): `design/catalogo/Catalogo.tsx` (20 dos 200 tamanhos de texto) e os componentes que nenhuma tela de `paineis/`, `casca/`, `auth/` ou `administracao/` importa (LinhaDoDia, BarraEtapas, Cascata, MapaCalor, ComparacaoLadoALado, LinhaDoPedido, FaixaPrevisao). Defeito só neles pesa menos.

## Linha de base

| Dimensão | Dentro do padrão | % | Critério |
|---|---|---|---|
| Título de página | 1 de 6 | 17% | 20–28 px |
| Ícone ao lado de texto | 34 de 47 | 72% | desenho de 16–20 px |
| Altura de controle | 17 de 20 | 85% | 36, 40 ou 44 px |
| Padding de cartão | 9 de 13 | 69% | 16–24 px |
| Fontes (famílias e pesos) | 142 de 142 | 100% | 1 família; até 4 pesos (400/500/600/700) |
| Tamanho de texto | 121 de 200 | 61% | escala nomeada do `tailwind.config.ts` |
| Tamanho mínimo de texto | 193 de 200 | 97% | ≥ 12 px |
| Tracking | 7 de 17 | 41% | classe nomeada |
| Cor em tela | 350 de 351 | 99,7% | classe de token semântico |
| Contraste coberto pelo script | 106 de 106 | 100% | 53 pares × 2 temas |
| Tokens CSS usados | 110 de 131 | 84% | declarado e consumido |
| Espaçamento na grade de 4 px | 348 de 415 | 84% | padding, margem e vão |
| Raio | 54 de 68 | 79% | classe de token |
| Sombra | 5 de 5 | 100% | classe de token |
| Borda 1 px | 37 de 42 | 88% | 1 px ou 0 |
| z-index em escala nomeada | 0 de 16 | 0% | — |
| Duração de movimento | 3 de 5 | 60% | 150–250 ms |
| `prefers-reduced-motion` | 4 de 4 | 100% | animação/transição tratada |
| Breakpoints | 44 de 53 | 83% | padrão do Tailwind |
| Largura de página por token | 1 de 4 | 25% | `--largura-conteudo` |

---

## 1. Escala e proporção

### 1.1 Os 30 maiores textos

| # | px | Classe | Onde | Evidência |
|--:|--:|---|---|---|
| 1 | 36 | text-4xl | chamada da tela de entrada (vitrine) | `src/casca/MolduraDaEntrada.tsx:28` |
| 2 | 34 | text-cabecalho | h1 do painel | `src/paineis/MoldeDePainel.tsx:244` |
| 3 | 30 | text-3xl | h1 do catálogo (dev) | `src/design/catalogo/Catalogo.tsx:167` |
| 4 | 30 | text-3xl | h1 do painel aguardando | `src/paineis/PaginaPainel.tsx:21` |
| 5 | 28 | text-numero-grande | valor do cartão de número | `src/design/CartaoNumero.tsx:51` |
| 6 | 28 | text-numero-grande | valor da previsão | `src/design/FaixaPrevisao.tsx:100` |
| 7 | 28 | text-numero-grande | valor do cartão de tendência | `src/paineis/BlocosDoPainel.tsx:116` |
| 8 | 27 | text-[1.6875rem] | totais do cabeçalho do painel | `src/paineis/MoldeDePainel.tsx:258` |
| 9 | 24 | text-2xl | h1 Administração | `src/administracao/Administracao.tsx:35` |
| 10 | 22 | text-[1.375rem] | valor da meta | `src/design/CartaoNumero.tsx:165` |
| 11 | 21 | text-numero | valor na comparação | `src/design/ComparacaoLadoALado.tsx:93` |
| 12 | 21 | text-numero | % explicado | `src/design/LinhaDoDia.tsx:74` |
| 13 | 21 | text-numero | centro do anel | `src/paineis/MoldeDePainel.tsx:107` |
| 14 | 20 | text-[1.25rem] | parte da barra de meta | `src/design/BarraDeMeta.tsx:47` |
| 15 | 20 | text-xl | título de seção (dev) | `src/design/catalogo/Catalogo.tsx:67` |
| 16 | 20 | text-xl | estado vazio de página | `src/design/EstadoVazio.tsx:20` |
| 17 | 20 | text-xl | h2 da gaveta | `src/design/Gaveta.tsx:89` |
| 18 | 18 | text-titulo | título do cartão de número | `src/design/CartaoNumero.tsx:116` |
| 19 | 18 | text-titulo | catálogo | `src/design/catalogo/Catalogo.tsx:203` |
| 20 | 18 | text-titulo | catálogo | `src/design/catalogo/Catalogo.tsx:435` |
| 21 | 18 | text-titulo | catálogo | `src/design/catalogo/Catalogo.tsx:564` |
| 22 | 18 | text-titulo | catálogo | `src/design/catalogo/Catalogo.tsx:568` |
| 23 | 18 | text-titulo | catálogo | `src/design/catalogo/Catalogo.tsx:572` |
| 24 | 18 | text-titulo | comparação lado a lado | `src/design/ComparacaoLadoALado.tsx:64` |
| 25 | 18 | text-titulo | "sem dado" na comparação | `src/design/ComparacaoLadoALado.tsx:90` |
| 26 | 18 | text-titulo | estado vazio de cartão | `src/design/EstadoVazio.tsx:18` |
| 27 | 18 | text-titulo | estado vazio de seção | `src/design/EstadoVazio.tsx:19` |
| 28 | 18 | text-titulo | previsão | `src/design/FaixaPrevisao.tsx:67` |
| 29 | 18 | text-titulo | "Precisa de atenção" | `src/design/ListaAtencao.tsx:86` |
| 30 | 18 | text-titulo | h2 de bloco do painel | `src/paineis/BlocosDoPainel.tsx:40` |

**Todo texto ≥ 30 px:** itens 1 a 4 (4 locais). Acima de 36 px: nenhum.

### 1.2 Título de página por rota

| Rota / estado | Título | ÷ corpo 14 | Evidência |
|---|--:|--:|---|
| `/painel/:slug` carregado | 34 px / 500 | 2,43 | `src/paineis/MoldeDePainel.tsx:244` |
| `/painel/:slug` aguardando | 30 px / 600 | 2,14 | `src/paineis/PaginaPainel.tsx:21` |
| `/administracao` | 24 px / 600 | 1,71 | `src/administracao/Administracao.tsx:35` |
| `/entrar/perdi-o-autenticador` | 16 px / 600 | 1,14 | `src/auth/PerdiAutenticador.tsx:32` |
| `/entrar/definir-senha` | h1 14 px cinza | 1,00 | `src/auth/DefinirSenha.tsx:245` |
| `/dev/componentes` | 30 px / 600 | 2,14 | `src/design/catalogo/Catalogo.tsx:167` |
| `/entrar` | sem `<h1>` em `src/auth/Entrar.tsx` | — | `src/auth/Entrar.tsx:244` |
| não encontrada | sem título | — | `src/App.tsx:28` |

A mesma rota de painel tem dois tamanhos de título (34 e 30) e dois pesos conforme o estado.

### 1.3 Números de destaque

| px | Usos | Evidência |
|--:|--:|---|
| 28 | 3 | `src/design/CartaoNumero.tsx:51`, `src/design/FaixaPrevisao.tsx:100`, `src/paineis/BlocosDoPainel.tsx:116` |
| 27 | 1 | `src/paineis/MoldeDePainel.tsx:258` |
| 22 | 1 | `src/design/CartaoNumero.tsx:165` |
| 21 | 3 | `src/paineis/MoldeDePainel.tsx:107`, `src/design/LinhaDoDia.tsx:74`, `src/design/ComparacaoLadoALado.tsx:93` |
| 20 / 17 | 1 / 1 | `src/design/BarraDeMeta.tsx:47` |
| 15 | 1 | `src/design/BarraDeMeta.tsx:85` |

6 tamanhos distintos de número destacado fora o 15; todos ≤ 32 px.

### 1.4 Alturas de botão e de campo

| Altura px | Controle | Evidência |
|--:|---|---|
| 44 | `.campo` | `src/index.css:34` |
| 44 | `.botao` | `src/index.css:37` |
| 44 | `.botao-leve` | `src/index.css:45` |
| 40 | `.botao-de-icone` | `src/index.css:49` |
| 36 | seletor de empresa/período | `src/design/Seletor.tsx:29` |
| 42 | busca do topo | `src/casca/Topo.tsx:128` |
| 36 | chave de exemplo | `src/exemplo/ChaveDeExemplo.tsx:18` |
| 30 (+6 da moldura) | seletor em pílulas | `src/design/SeletorEmPilulas.tsx:21` |
| 40 | fechar gaveta (sobrescreve `.botao-leve`) | `src/design/Gaveta.tsx:98` |
| 40 | abrir item (sobrescreve `.botao-leve`) | `src/design/ListaAtencao.tsx:142` |
| 44 / 40 em tela baixa | item da barra lateral | `src/casca/TrilhoLateral.tsx:36` |
| 44 | "Sair" | `src/casca/TrilhoLateral.tsx:171` |
| 40 | ligações "ver mais" (4) | `src/paineis/BlocosDoPainel.tsx:83`, `src/design/FaixaPrevisao.tsx:157`, `src/design/LinhaDoPedido.tsx:58`, `src/design/ListaAtencao.tsx:164` |
| 40 | botões da tabela (2) | `src/design/TabelaIndicadores.tsx:62`, `src/design/TabelaIndicadores.tsx:133` |
| 36 | resumo "sobre o painel" | `src/paineis/MoldeDePainel.tsx:264` |
| 48 | "ver todos" | `src/paineis/MoldeDePainel.tsx:303` |

Distintas: 30, 36, 40, 42, 44, 48. Sem altura declarada (ligação-botão de 12 px, alvo abaixo de 24 px): `src/auth/Entrar.tsx:65`, `src/auth/Entrar.tsx:108`.

### 1.5 Padding de cartão e de página

| Padding | px | Onde | Evidência |
|---|--:|---|---|
| p-5 | 20 | `Superficie` normal | `src/design/Superficie.tsx:13` |
| p-6 | 24 | `Superficie` amplo | `src/design/Superficie.tsx:13` |
| p-5 | 20 | cartões de Administração (2) | `src/administracao/Administracao.tsx:42`, `:46` |
| p-7 | 28 | cartões de acesso (3) | `src/auth/Entrar.tsx:243`, `src/auth/DefinirSenha.tsx:242`, `src/auth/PerdiAutenticador.tsx:31` |
| p-4 | 16 | painel de alertas do topo | `src/casca/Topo.tsx:176` |
| p-4 | 16 | miniaturas da entrada | `src/casca/MolduraDaEntrada.tsx:43` |
| p-[19px] | 19 | painel dos três totais | `src/paineis/MoldeDePainel.tsx:249` |
| p-2.5 | 10 | cartão de área | `src/paineis/CapaDaVisaoGeral.tsx:90` |

| Página | Padding | Evidência |
|---|---|---|
| área logada | 16 × 16 | `src/casca/Casca.tsx:73` |
| acesso | 24 | `src/auth/Entrar.tsx:242`, `src/auth/DefinirSenha.tsx:241`, `src/auth/PerdiAutenticador.tsx:30` |
| lateral da entrada | 48 | `src/casca/MolduraDaEntrada.tsx:23` |
| não encontrada | 32 | `src/App.tsx:28` |
| catálogo (dev) | 32 × 32 | `src/design/catalogo/Catalogo.tsx:163` |

### 1.6 Ícone ao lado de texto

| Desenho / disco | Texto vizinho | Razão | Evidência |
|---|---|--:|---|
| 22 / 36 | 15 px | 1,47 | `src/paineis/MoldeDePainel.tsx:158` (texto em `:159`) |
| 22 / 36 | 14,5 px | 1,52 | `src/paineis/BlocosDoPainel.tsx:69` (texto em `:71`) |
| 22 / 36 | 14,5 px | 1,52 | `src/paineis/CapaDaVisaoGeral.tsx:93` (texto em `:96`) |
| 22 / 36 | 13 px | 1,69 | `src/paineis/MoldeDePainel.tsx:256` (texto em `:257`) |
| 21 / 34 | 14 px | 1,50 | `src/casca/MolduraDaEntrada.tsx:35` |
| 21 / 34 | 12–13 px | 1,62 | `src/casca/TrilhoLateral.tsx:156` |
| 22 / 36 | 18 px | 1,22 | `src/design/ListaAtencao.tsx:85`, `src/design/CartaoNumero.tsx:114`, `src/paineis/BlocosDoPainel.tsx:39`, `src/paineis/CapaDaVisaoGeral.tsx:35`, `src/paineis/MoldeDePainel.tsx:76` |
| 24 (selo 44) | 34 px | 0,71 | `src/paineis/MoldeDePainel.tsx:245` |

Ícones soltos `Icone`: padrão 20 (`src/design/Icone.tsx:17`); 16 é o mais comum; 24 só em botão de ícone (`src/casca/Topo.tsx:57`). Disco `emblema`: 132 px com desenho de 58 (`src/design/ChipDeIcone.tsx`, mapa `MEDIDA`). O tamanho `grande` (46/29) não tem uso encontrado.

### 1.7 Gaveta, barra lateral, topo, contêineres

| Peça | Medida | Evidência |
|---|---|---|
| gaveta média / larga | 576 / 768 px | `src/design/Gaveta.tsx:20` |
| barra lateral | 248 px; 216 px até 1440; recolhida 76 px | `src/design/tokens.css:43`, `:44`, `:55` |
| topo | 70 px | `src/design/tokens.css:45` |
| painel de alertas | 320 px | `src/casca/Topo.tsx:176` |
| conteúdo | máx. 1600 px | `src/design/tokens.css:46`, `src/casca/Casca.tsx:73` |
| cabeçalho do painel | mín. 320 px de altura | `src/paineis/MoldeDePainel.tsx:232` |
| linhas da grade | mín. 376 / 302 / 245 px | `src/design/tokens.css` (`.grade-1/2/3`, a partir de 1080 px de contêiner) |

Em 1366 px o contêiner útil é ≈ 1100 px (1366 − moldura 18 − lateral 216 − padding 32), portanto acima do corte de 1080 da grade de 3 colunas; a margem é de ~20 px (estimativa pelo CSS, NÃO VERIFICADO VISUALMENTE).

### 1.8 Logotipo, avatar, discos, gráficos

| Peça | px | Evidência |
|---|---|---|
| marca (quadro / nome) | 32 (texto 10) / texto 17 | `src/casca/Marca.tsx:11`, `:15` |
| discos de ícone | 34, 36, 46, 132; selos 40, 44 | `src/design/ChipDeIcone.tsx` |
| selo de gravidade | 36 | `src/design/ListaAtencao.tsx:123` |
| anel / medidor | 124, 160, 168, 208 | `src/paineis/MoldeDePainel.tsx:104` |
| rosca | 168 | `src/design/BarraDeMeta.tsx:81`, `:89` |
| QR code | 176 | `src/auth/Entrar.tsx:183` |

---

## 4. Fontes

| Item | Medida | Evidência |
|---|---|---|
| Família declarada | Inter Variable (latino e latino-estendido, pacote local) | `src/design/fonte.css:3-21` |
| Pilha de fallback | Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif | `tailwind.config.ts`, `fontFamily.sans` |
| `font-display` | swap (2 de 2) | `src/design/fonte.css:6`, `:16` |
| Pré-carga (`preload`) | nenhuma | `index.html` |
| Pesos carregados | eixo variável 100–900 | `src/design/fonte.css:7` |
| Pesos usados | 600 ×80, 500 ×54, 400 (`font-normal`) ×6 + padrão, 700 ×2 | `font-bold`: `src/casca/Marca.tsx:11`, `src/exemplo/FaixaDeExemplo.tsx:16` |
| Outra família | `font-mono` ×1 (mono padrão do Tailwind; só a chave do autenticador) | `src/auth/Entrar.tsx:186` |
| Cópia da pilha em TS | string repetida; o campo não tem consumidor | `src/design/graficos/tema.ts:35` |

## 5. Texto

### 5.1 Tamanhos (200 usos, 20 valores em px)

| Classe | px | Usos | Concentração |
|---|--:|--:|---|
| text-legenda | 12 | 49 | LinhaDoDia 5 · ComparacaoLadoALado 4 · ListaAtencao 4 |
| text-corpo | 14 | 40 | MoldeDePainel 9 · Catalogo 9 |
| text-sm | 14 | 30 | Entrar 6 · DefinirSenha 5 · Administracao 4 |
| text-titulo | 18 | 16 | Catalogo 5 |
| text-xs | 12 | 9 | Entrar 5 |
| text-rotulo | 13 | 9 | CartaoNumero 3 |
| text-base | 16 | 8 | Administracao, CartaoNumero, BlocosDoPainel |
| text-[0.6875rem] | 11 | 6 | `src/casca/TrilhoLateral.tsx:122`, `src/design/BarraDeMeta.tsx:86`, `:107`, `src/design/MarcaDeExemplo.tsx:8`, `src/design/TrilhaDeEtapas.tsx:61`, `:63` |
| text-[0.90625rem] | 14,5 | 5 | `src/design/ListaAtencao.tsx:128`, `src/paineis/BlocosDoPainel.tsx:71`, `:176`, `src/paineis/CapaDaVisaoGeral.tsx:96`, `src/paineis/MoldeDePainel.tsx:358` |
| text-[0.9375rem] | 15 | 3 | `src/design/BarraDeMeta.tsx:85`, `src/paineis/MoldeDePainel.tsx:159`, `:247` |
| text-numero-grande | 28 | 3 | ver 1.3 |
| text-numero | 21 | 3 | ver 1.3 |
| text-xl | 20 | 3 | ver 1.1 |
| text-[1.0625rem] | 17 | 2 | `src/casca/Marca.tsx:15`, `src/design/BarraDeMeta.tsx:47` |
| text-[0.875rem] | 14 | 2 | `src/casca/TrilhoLateral.tsx:36`, `:171` |
| text-[0.78125rem] | 12,5 | 2 | `src/design/ListaAtencao.tsx:129`, `src/paineis/BlocosDoPainel.tsx:74` |
| text-3xl | 30 | 2 | ver 1.2 |
| text-2xl / text-4xl / cabecalho | 24 / 36 / 34 | 1 cada | ver 1.1 |
| text-[0.625rem] | 10 | 1 | `src/casca/Marca.tsx:11` |
| text-[1.25rem] / [1.375rem] / [0.84375rem] / [1.6875rem] | 20 / 22 / 13,5 / 27 | 1 cada | `src/design/BarraDeMeta.tsx:47`, `src/design/CartaoNumero.tsx:165`, `src/paineis/BlocosDoPainel.tsx:180`, `src/paineis/MoldeDePainel.tsx:258` |

Totais: **121 na escala nomeada** (61%); **54 na escala padrão do Tailwind** (xs, sm, base, xl…); **25 arbitrários** (13%). Sem o catálogo: 103 de 180 na escala nomeada (57%).
CSS: `.bolha` com 12 px/500/1 fixos (`src/design/tokens.css:781-783`); `.campo`, `.botao`, `.botao-leve` usam `text-sm` (`src/index.css:35`, `:38`, `:46`, dentro das regras das linhas 34, 37 e 45). Inline: nenhum `fontSize` em `style`. `tamanho: 11` no tema de gráficos sem consumidor (`src/design/graficos/tema.ts:35`).

### 5.2 Altura de linha, peso, tracking

| Item | Valores (usos) | Evidência |
|---|---|---|
| `leading-*` (18) | tight 10, snug 4, none 3, [1.7] 1 | `src/paineis/MoldeDePainel.tsx:247` |
| Altura da escala nomeada | 1 · 1,25 · 1,3 · 1,35 · 1,4 · 1,5 | `tailwind.config.ts`, `fontSize` |
| Tamanhos arbitrários | não definem altura de linha (herdam) | 25 usos |
| Peso (142) | semibold 80, medium 54, normal 6, bold 2 | §4 |
| Tracking (17) | tight 7; [0.08em] 6; [0.04em], [0.14em], [0.18em], [0.3em] 1 cada | `src/auth/PecasDaEntrada.tsx:17`, `src/casca/Marca.tsx:15`, `src/casca/MolduraDaEntrada.tsx:27`, `src/exemplo/FaixaDeExemplo.tsx:16` |
| Caixa alta | 9 usos de `uppercase` | `src/casca/TrilhoLateral.tsx:122` |
| Algarismo tabular (`.numero`) | 50 usos | `src/index.css:41` |

## 6. Cor

### 6.1 Cor fora dos tokens e paleta crua

- Hex/rgb/hsl literal em `.ts/.tsx`: **0**. Em `src/design/graficos/tema.ts:6` e `src/design/Rosca.tsx:43-44` o `rgb()` envolve `var(--token)`.
- Literais em `tokens.css` são as próprias definições de token; `src/index.css`: 0.
- Paleta crua do Tailwind: **1** — `bg-white` em `src/auth/Entrar.tsx:183` (fundo do QR code, que precisa ser branco).
- Classes de cor semânticas: 350. Mais usadas: suave 129, texto 66, borda 22, destaque 18, cinza-texto 15.
- Opacidade por sufixo: 35 usos, 14 valores (60 ×13, 70 ×6, 30 ×3, 55 ×2, [0.03] ×2, e 15, 20, 35, 40, 50, [0.06], [0.14], [0.16], [0.85] ×1).

### 6.2 Tokens órfãos (21 de 131)

| Token | Declarado em |
|---|---|
| `--espaco-1,2,3,4,5,6,8,10,12` (9) | `src/design/tokens.css:18-26` |
| `--destaque-forte`, `--destaque-brilho` | `src/design/tokens.css:86`, `:87` |
| `--halo` | `src/design/tokens.css:94` |
| `--ambar` | `src/design/tokens.css:96` |
| `--serie-1…6` (6) | `src/design/tokens.css:112-117`; só citados por `CORES_DE_SERIE` (`src/design/graficos/tema.ts:44`), que ninguém importa |
| `--barra-degrade-ambar` | `src/design/tokens.css:124` |
| `--vidro-desfoque` | `src/design/tokens.css:146` |

(A linha citada é a do tema claro; o tema escuro redeclara os tokens de cor. `--serie-*` conta como órfão porque a única referência é uma exportação sem importador.)
Em `tailwind.config.ts`, 17 das 46 cores nunca viram classe utilitária (várias são usadas por `var()` no CSS).

### 6.3 Contraste — `npx tsx scripts/conferir-contraste.ts` (saída real, Node v22.23.5)

```text
106 pares conferidos; 0 abaixo do mínimo
Só informados (sem mínimo):
  claro  destaque × superficie          1,53:1  série do gráfico (todo gráfico traz o valor em texto)
  claro  borda × superficie             1,24:1  divisória e borda do cartão (decorativa)
  claro  destaque × relevo              1,39:1  desenho do disco de ícone (enfeite: o nome vem escrito ao lado)
  claro  campo × fundo                  1,06:1  busca do topo sem borda, como na referência (o campo tem ícone e rótulo)
  escuro destaque × superficie         12,44:1  série do gráfico (todo gráfico traz o valor em texto)
  escuro borda × superficie             1,15:1  divisória e borda do cartão (decorativa)
  escuro destaque × relevo             12,05:1  desenho do disco de ícone (enfeite: o nome vem escrito ao lado)
  escuro campo × fundo                  1,15:1  busca do topo sem borda, como na referência (o campo tem ícone e rótulo)
```

Cobertura: 53 pares × 2 temas; 4 pares só informados.

### 6.4 Pares usados em tela que o script NÃO cobre (calculados com as mesmas funções)

| Par | Claro | Escuro | Mín. | Onde |
|---|--:|--:|--:|---|
| `destaque` × `trilha` (barra de progresso) | **1,25** | 10,23 | 3 | `src/paineis/MoldeDePainel.tsx:118` (preenchimento em `:120`), `src/design/BarraDeMeta.tsx:100` |
| `ok-texto@80%` × `ok-fundo` | **3,86** | 6,11 | 4,5 | `src/design/Semaforo.tsx:47` (hoje só no catálogo) |
| `ambar-texto@80%` × `ambar-fundo` | **4,19** | 6,09 | 4,5 | idem |
| `cinza-texto@80%` × `cinza-fundo` | **3,80** | 5,24 | 4,5 | idem |
| `critico-texto@80%` × `critico-fundo` | **4,47** | 6,44 | 4,5 | idem |
| `cinza-texto` × listra da hachura | **3,92** | **4,04** | 4,5 | `src/design/MapaCalor.tsx:64` (só catálogo) |
| `suave@60%` × `superficie` (desenho de lugar reservado, decorativo) | 2,47 | 2,84 | — | `src/design/Silhueta.tsx:61`, `:78`, `:97`, `:109`, `:120`, `:130` |
| `critico-texto` / `ambar-texto` × `relevo` | 6,75 / 6,66 | 12,27 / 12,22 | 4,5 | `src/design/ListaAtencao.tsx:129` |
| `suave` × `texto 3%` (hover) | 5,19 | 5,49 | 4,5 | `src/paineis/MoldeDePainel.tsx:303` |
| `sobre-destaque` × listra da faixa de exemplo | 10,01 | 10,01 | 4,5 | `src/exemplo/FaixaDeExemplo.tsx:16` |
| `destaque-texto` × `fundo` | 4,78 | 13,28 | 4,5 | ligações fora de cartão |
| `texto-secundario` × `superficie` | 10,04 | 13,29 | 4,5 | `src/paineis/MoldeDePainel.tsx:259` |

## 7. Espaçamento (415 usos de padding, margem e vão)

| px | Usos | | px | Usos |
|--:|--:|---|--:|--:|
| 0 | 8 | | 16 | 75 |
| 1 | 1 | | 17 / 19 / 22 | 1 cada |
| 2 | 8 | | 20 | 13 |
| 3 | 1 | | 24 | 19 |
| 4 | 57 | | 28 | 3 |
| 6 | 24 | | 32 | 9 |
| 8 | 78 | | 38 / 40 / 45 / 64 | 1 cada |
| 10 | 17 | | 48 | 2 |
| 12 | 82 | | 12,8 | 1 |
| 14 | 10 | | | |

- **Fora da grade de 4 px: 67 (16%)** — `*-1.5` (6 px) 24, `*-2.5` (10 px) 17, `*-0.5` (2 px) 8, `*-3.5` (14 px) 8, demais 10. Concentração: MoldeDePainel 14, BlocosDoPainel 10, TrilhoLateral 7, LinhaDoPedido 4, ListaAtencao 4.
- **Fora da escala curta 4/8/12/16/24/32/48/64:** 84 (20%).
- **Arbitrários: 9** — `src/casca/Casca.tsx:53`, `src/casca/Topo.tsx:142`, `src/casca/TrilhoLateral.tsx:92`, `src/design/Seletor.tsx:29`, `src/design/SeletorEmPilulas.tsx:12`, `src/paineis/MoldeDePainel.tsx:74`, `:243`, `:249`, `:331`.
- Vão da grade: 14 px (`src/design/tokens.css:28`), fora da grade.

## 8. Forma

### 8.1 Raios
Tokens (6): 20, 16, 12, 11, 8, 999 px (`src/design/tokens.css:11-16`).
Classes (68): pílula 32, controle 17, cartão 5 = 54 em token; fora: `rounded-t-md` 4, `rounded-sm` 4, `rounded-md` 3, `rounded-xl` 2 (`src/auth/Entrar.tsx:183`, `src/auth/PecasDaEntrada.tsx:6`), `rounded-[9px]` 1 (`src/casca/Marca.tsx:11`). Moldura: 22 px (`src/design/tokens.css:42`).

### 8.2 Sombras, bordas, opacidade
- Sombras em classe: sombra-1 ×2, sombra-2 ×2, sombra-3 ×1 — 100% em token (3 níveis). Sombras de superfície vivem no CSS por token.
- Bordas: 1 px (`border` 16, `-t` 11, `-l` 4, `-b` 2, `divide-y` 3), `border-b-0` 1; grossas 5: `src/design/FaixaPrevisao.tsx:123`, `:129`, `:141`, `src/design/TrilhaDeEtapas.tsx:55`, `:57`.
- Cores de borda: `borda` (22), `borda-controle` (11, inclusive /60 e /70), `texto/60`, `ambar-texto/50`.
- `opacity-*`: 1 uso (`src/design/Semaforo.tsx:47`).

### 8.3 z-index (sem escala nomeada)

| z | Uso | Evidência |
|--:|---|---|
| −1 | fundo | `src/design/tokens.css:350` |
| 1 | conteúdo do item lateral, bolha | `src/casca/TrilhoLateral.tsx:43`, `:51`, `:53`, `src/design/Tendencia.tsx:193` |
| 10 | sobre cartão clicável, cabeçalho de tabela | `src/design/SeloOrigem.tsx:70`, `src/design/TabelaIndicadores.tsx:101`, `src/design/EstadoVazio.tsx:62`, `src/design/LinhaDoDia.tsx:121`, `src/design/TrilhaDeEtapas.tsx:53` |
| 21 | barra lateral | `src/casca/TrilhoLateral.tsx:97` |
| 30 | topo | `src/casca/Topo.tsx:93` |
| 40 | painel de alertas; máscara da moldura; topo do catálogo | `src/casca/Topo.tsx:176`, `src/design/tokens.css:364`, `src/design/catalogo/Catalogo.tsx:157` |
| 41 | aro da moldura | `src/design/tokens.css:369` |
| 50 | gaveta, faixa de exemplo, aviso da prévia | `src/design/Gaveta.tsx:78`, `src/exemplo/FaixaDeExemplo.tsx:16`, `src/casca/previa/PreviaDaCasca.tsx:66` |

8 valores distintos. Gaveta e faixa de exemplo empatam em 50.

### 8.4 Movimento

| Animação/transição | Duração · curva | Respeita redução? | Evidência |
|---|---|---|---|
| largura da barra lateral | 300 ms · ease-out | sim (regra global de transição) | `src/casca/TrilhoLateral.tsx:97`, `src/index.css:20` |
| seta do "sobre o painel" | 150 ms (padrão) | sim (global) | `src/paineis/MoldeDePainel.tsx:267` |
| gaveta entra | 180 ms · ease-out; reduzido: 120 ms linear (só opacidade) | sim | `src/design/tokens.css:832`, `:841` |
| véu | 180 ms · ease-out; reduzido: nenhuma | sim | `src/design/tokens.css:835`, `:844` |
| esqueleto | `animate-pulse` 2 s | sim (`motion-reduce:animate-none`) | `src/design/Esqueleto.tsx:20` |

Nenhuma animação sem tratamento. Não há token de duração nem de curva.

## 9. Layout

### 9.1 Breakpoints

| Tipo | Valor | Usos |
|---|---|--:|
| Tailwind | sm 13 · md 9 · lg 7 · xl 10 · 2xl 2 · max-sm 3 | 44 |
| arbitrário | `min-[1500px]` 1 (`src/casca/Topo.tsx:128`), `min-[1700px]` 2 (`src/exemplo/ChaveDeExemplo.tsx:24-25`), `max-height:959px` 1 (`src/casca/TrilhoLateral.tsx:36`) | 4 |
| CSS | 1499,98 px, 1440 px (`src/design/tokens.css:48`, `:53`) e contêiner 680 / 1080 px (grades) | 4 |
| contêiner inline | 19rem (`src/design/CartaoNumero.tsx:138`) | 1 |

Cortes de largura distintos no produto: 640, 768, 1024, 1280, 1440, 1500, 1536, 1700 px + contêiner 304, 680, 1080.

### 9.2 Larguras máximas de página

| Tela | Máx. | Alinhamento | Evidência |
|---|---|---|---|
| área logada | 1600 px (token) | centrado | `src/casca/Casca.tsx:73` |
| painel aguardando | 1400 px | centrado | `src/paineis/PaginaPainel.tsx:20` |
| catálogo (dev) | 1400 px | centrado | `src/design/catalogo/Catalogo.tsx:163` |
| administração | 768 px | **à esquerda** (sem `mx-auto`) | `src/administracao/Administracao.tsx:33` |
| acesso | 384 px | centrado | `src/auth/Entrar.tsx:243` |

### 9.3 Grades por tela

| Tela / peça | Colunas | Evidência |
|---|---|---|
| painel (3 grades CSS) | 1 → 2 (≥680) → 3 proporcionais (≥1080); 1.586/.981/.933, 1/1/1.03, .786/1 | `src/design/tokens.css` `.grade-1/2/3` |
| painel: alertas | 1 → 2 (lg) | `src/paineis/MoldeDePainel.tsx:331` |
| visão geral: áreas | 2 → 3 (sm) → 4 (lg) | `src/paineis/CapaDaVisaoGeral.tsx:84` |
| barra de meta | 2 → 4 (2xl) | `src/design/BarraDeMeta.tsx:42` |
| entrada | 5fr / 6fr (lg) | `src/casca/MolduraDaEntrada.tsx:21` |
| catálogo (dev) | 2, 3, 4, 6, 9 colunas | `src/design/catalogo/Catalogo.tsx:596` |

---

## Achados candidatos a etapa

**A-01 — Título do painel em 34 px, acima do teto de 28.** Evidência: `src/design/tokens.css:31`, `src/paineis/MoldeDePainel.tsx:244`. De → para: `--texto-pagina` 2.125rem → 1.5rem (24 px). Aceite: `grep -c -- '--texto-pagina: 2.125rem' src/design/tokens.css` = 0.

**A-02 — O painel "aguardando" usa outro título (30 px/600) que o carregado (34 px/500).** `src/paineis/PaginaPainel.tsx:21`. De `text-3xl font-semibold tracking-tight` → o mesmo estilo de `MoldeDePainel.tsx:244`. Aceite: `grep -rn 'text-3xl' src/paineis` = 0.

**A-03 — Títulos das demais páginas em 4 tamanhos (24, 16, 14, nenhum).** `src/administracao/Administracao.tsx:35`, `src/auth/PerdiAutenticador.tsx:32`, `src/auth/DefinirSenha.tsx:245`, `src/auth/Entrar.tsx:244`. De → um papel `text-cabecalho` (24) em Administração e um papel único de título de cartão de acesso (18, `text-titulo`) nas três telas de acesso, com `<h1>` em `/entrar`. Aceite: `grep -rnE '<h1[^>]*text-(sm|base|2xl)' src/auth src/administracao` = 0.

**A-04 — Total do cabeçalho em 27 px, tamanho único no sistema.** `src/paineis/MoldeDePainel.tsx:258`. De `text-[1.6875rem]` → `text-numero`. Aceite: `grep -rn '1\.6875rem' src` = 0.

**A-05 — Meta do cartão em 22 px, fora da escala.** `src/design/CartaoNumero.tsx:165`. `text-[1.375rem]` → `text-numero`. Aceite: `grep -rn '1\.375rem' src` = 0.

**A-06 — Valores da barra de meta em 20 e 17 px, fora da escala.** `src/design/BarraDeMeta.tsx:47`. → `text-numero`/`text-titulo`. Aceite: `grep -rnE 'text-\[1\.(25|0625)rem\]' src/design/BarraDeMeta.tsx` = 0.

**A-07 — Texto de 11 px em 6 locais (abaixo do piso de 12).** `src/casca/TrilhoLateral.tsx:122`, `src/design/BarraDeMeta.tsx:86`, `:107`, `src/design/MarcaDeExemplo.tsx:8`, `src/design/TrilhaDeEtapas.tsx:61`, `:63`. → `text-legenda`. Aceite: `grep -rn 'text-\[0\.6875rem\]' src` = 0.

**A-08 — Sigla da marca em 10 px.** `src/casca/Marca.tsx:11`. `text-[0.625rem]` → `text-legenda`. Aceite: `grep -rn 'text-\[0\.625rem\]' src` = 0.

**A-09 — "Título de linha de lista" em três quase-iguais (14,5 · 15 · 13,5 px; 9 usos).** `src/design/ListaAtencao.tsx:128`, `src/paineis/BlocosDoPainel.tsx:71`, `:176`, `:180`, `src/paineis/CapaDaVisaoGeral.tsx:96`, `src/paineis/MoldeDePainel.tsx:159`, `:247`, `:358`, `src/design/BarraDeMeta.tsx:85`. → `text-corpo`. Aceite: `grep -rnE 'text-\[0\.(90625|9375|84375)rem\]' src` = 0.

**A-10 — Apoio de linha em 12,5 px.** `src/design/ListaAtencao.tsx:129`, `src/paineis/BlocosDoPainel.tsx:74`. → `text-legenda`. Aceite: `grep -rn '0\.78125rem' src` = 0.

**A-11 — `text-sm`/`text-xs` convivem com `text-corpo`/`text-legenda` (39 usos) e `text-[0.875rem]` repete o corpo (2).** `src/auth/Entrar.tsx:38`, `src/administracao/Administracao.tsx:36`, `src/index.css:35`, `src/casca/TrilhoLateral.tsx:36`, `:171`. → `text-corpo`/`text-legenda`. Aceite: `grep -rnE '\btext-(sm|xs)\b|text-\[0\.875rem\]' src --include=*.tsx --include=*.css --exclude=*.test.*` = 0.

**A-12 — Desenho de ícone maior que 20 px ao lado de texto (13 discos; até 1,69× o texto).** `src/design/ChipDeIcone.tsx` (`MEDIDA`: medio 36/22, pequeno 34/21), usos em §1.6. → desenho 20 em `medio`, 16 em `pequeno` (discos 36/32). Aceite: `grep -nE 'icone: (21|22)' src/design/ChipDeIcone.tsx` = 0.

**A-13 — Controles em 6 alturas; busca em 42 px ao lado de seletores de 36.** `src/casca/Topo.tsx:128`, `src/design/Seletor.tsx:29`, `src/exemplo/ChaveDeExemplo.tsx:18`, `src/design/SeletorEmPilulas.tsx:21`. → 36 em toda a linha do topo. Aceite: `grep -rn 'h-\[42px\]' src` = 0.

**A-14 — `.botao-leve` sobrescrito caso a caso para 40 px.** `src/design/Gaveta.tsx:98`, `src/design/ListaAtencao.tsx:142`. → variante compacta no componente. Aceite: `grep -rnE 'botao-leve[^"]*min-h-10' src` = 0.

**A-15 — Ligação-botão de 12 px sem altura mínima (alvo < 24 px).** `src/auth/Entrar.tsx:65`, `:108`. → `inline-flex min-h-10 items-center`. Aceite: `grep -rnE 'text-xs font-semibold text-texto underline' src/auth` = 0.

**A-16 — Cartões de acesso com 28 px de padding e cartão de área com 10.** `src/auth/Entrar.tsx:243`, `src/auth/DefinirSenha.tsx:242`, `src/auth/PerdiAutenticador.tsx:31`, `src/paineis/CapaDaVisaoGeral.tsx:90`. → `p-6` e `p-3`. Aceite: `grep -rnE '\bp-7\b' src` = 0.

**A-17 — Administração em coluna de 768 px encostada à esquerda dentro de área de até 1600.** `src/administracao/Administracao.tsx:33`. → `mx-auto`. Aceite: `grep -c 'mx-auto flex max-w-3xl' src/administracao/Administracao.tsx` = 1.

**A-18 — Larguras de página diferentes (1600 no token, 1400 fixo).** `src/paineis/PaginaPainel.tsx:20`, `src/design/catalogo/Catalogo.tsx:163`. → `max-w-[var(--largura-conteudo)]`. Aceite: `grep -rn 'max-w-\[1400px\]' src` = 0.

**A-19 — Barra de progresso no tema claro com 1,25:1 contra a trilha.** `src/paineis/MoldeDePainel.tsx:118-120`, `src/design/BarraDeMeta.tsx:100`. → preenchimento em `--destaque-profundo` no claro (mantém a identidade no escuro). Aceite: par `destaque*` × `trilha` ≥ 3:1 em `PARES` de `scripts/conferir-contraste.ts` e script sem falha.

**A-20 — `opacity-80` derruba o texto do semáforo para 3,80–4,47:1 no claro.** `src/design/Semaforo.tsx:47`. Remover a classe. Aceite: `grep -c 'opacity-80' src/design/Semaforo.tsx` = 0.

**A-21 — Texto sobre hachura com 3,92:1 (claro) e 4,04:1 (escuro).** `src/design/MapaCalor.tsx:64`. → alfa da listra menor ou `text-texto-secundario`. Aceite: par incluído no script, ≥ 4,5.

**A-22 — Script de contraste não cobre pares usados em tela.** `scripts/conferir-contraste.ts` (`PARES`), §6.4. Incluir barra×trilha, semáforo com alfa, hachura, texto de estado sobre `relevo`. Aceite: `grep -c "'trilha'" scripts/conferir-contraste.ts` ≥ 1.

**A-23 — 9 tokens `--espaco-*` declarados e nunca usados.** `src/design/tokens.css:18-26`. Remover (a escala é a do Tailwind). Aceite: `grep -c -- '--espaco-' src/design/tokens.css` = 0.

**A-24 — 12 tokens de cor/efeito sem consumidor.** §6.2. Ligar ou remover (série de gráfico: conferir antes se há gráfico planejado — regra do dono sobre código não ligado). Aceite: script de órfãos sem itens.

**A-25 — 14 raios fora de token (`sm`, `md`, `t-md`, `xl`, `[9px]`).** §8.1. → `rounded-bolha` (8) / `rounded-controle` (12). Aceite: `grep -rnE 'rounded(-t)?-(sm|md|xl|\[)' src --include=*.tsx --exclude=*.test.*` = 0.

**A-26 — Raios `item` 11 px e `controle` 12 px diferem 1 px; são 6 tokens.** `src/design/tokens.css:13-14`. → `--raio-item` = `--raio-controle`. Aceite: `grep -c -- '--raio-item: 11px' src/design/tokens.css` = 0.

**A-27 — z-index em 8 valores sem nome, com empate em 50.** §8.3. → escala `z-base/fixo/lateral/topo/popover/moldura/gaveta/aviso` no `tailwind.config.ts`. Aceite: `grep -rnE '\bz-(\[?[0-9]+)' src --include=*.tsx --exclude=*.test.*` = 0.

**A-28 — Transição da barra lateral em 300 ms e sem tokens de duração/curva.** `src/casca/TrilhoLateral.tsx:97`, `src/design/tokens.css:832`, `:835`. → 200 ms e um token. Aceite: `grep -rn 'duration-300' src` = 0.

**A-29 — 67 espaçamentos fora da grade de 4 px (`*-1.5`, `*-2.5`, `*-0.5`, `*-3.5`).** Concentração: `src/paineis/MoldeDePainel.tsx` (14), `src/paineis/BlocosDoPainel.tsx` (10). Uma etapa por componente. Aceite (por arquivo): `grep -nE '\b(p|px|py|pt|pb|pl|pr|m|mt|mb|ml|mr|gap|gap-x|gap-y)-(0|1|2|3)\.5\b' <arquivo>` = 0.

**A-30 — Padding arbitrário para encaixar ícone e painel.** `src/casca/Topo.tsx:142` (45 px), `src/design/Seletor.tsx:29` (38 px), `src/paineis/MoldeDePainel.tsx:249` (19 px), `:243` (12,8 px). → `pl-11`, `pl-10`, `p-5`, `mt-3`. Aceite: `grep -rnE '\b(p|pl|mt)-\[[0-9.]+(px|rem)\]' src/casca/Topo.tsx src/design/Seletor.tsx src/paineis/MoldeDePainel.tsx` = 0.

**A-31 — Vão da grade em 14 px.** `src/design/tokens.css:28`. → 16 px. Aceite: `grep -c -- '--vao-da-grade: 14px' src/design/tokens.css` = 0.

**A-32 — Tracking em 6 valores (10 arbitrários).** §5.2. → dois tokens (`tracking-tight`, `tracking-rotulo` 0.08em). Aceite: `grep -rn 'tracking-\[' src` = 0 (exceto o campo de código em `PecasDaEntrada.tsx:17`, se mantido por decisão).
