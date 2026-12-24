# Telas renderizadas — escala em tela, espaços vazios, quebras e "na cadeira do usuário"

Parte da auditoria de design do Promo 360 (FASE 1 itens 1 a 3, medidos em tela, e FASE 2). Tudo aqui foi **medido no DOM por script** ou **visto em captura**; o que não foi aberto está marcado **NÃO VERIFICADO VISUALMENTE**.

## 0. Como foi feito

- **Código auditado:** commit `ea203b4` da branch `claude/chore-auditoria-design-261223-2303`. Nenhum arquivo da aplicação foi alterado.
- **Como as telas foram abertas:** prévia de desenvolvimento sem login (`/dev/casca/...`, `src/casca/previa/PreviaDaCasca.tsx`), servida por dois Vite locais meus (portas 5211 e 5212), **encerrados pelo PID ao final** (978707 e 978709; portas conferidas livres).
- **Entrada:** capturada de dois jeitos — sem ambiente (mostra só o aviso "Ambiente não configurado", `src/auth/Entrar.tsx:208`) e com um endereço de servidor de mentira (`http://127.0.0.1:9`) só para o formulário desenhar. Nenhuma senha foi usada e nada chegou a servidor real.
- **Administração:** a prévia só mostra a frase "A administração fica fora da prévia" (`src/casca/previa/PreviaDaCasca.tsx:60`). Como o componente real é estático (`src/administracao/Administracao.tsx`), ele foi montado em tempo de execução dentro da casca da prévia (sem tocar em arquivo) para ser visto e medido. A rota real, atrás do login (`src/App.tsx:70-71`), não foi aberta.
- **Larguras e temas:** 375×812, 1366×768, 1920×1080 × claro e escuro. Painéis em dois modos: **sem dado** (estado atual do sistema) e **dados de exemplo** (chave do perfil master).
- **Onde está o material (fora do repositório):** `/home/joaquim_ataides/projetos/_tmp/claude/promo360-auditoria/telas/`
  - `capturas/` — 747 imagens PNG (469 das rotas, 162 de variantes, 104 de conteúdo extremo, 12 do percurso). Nome: `<rota>__<modo>__<largura>__<tema>--dobra.png` (primeira dobra) e `--inteira.png` (página inteira).
  - `medidas/` — 394 arquivos JSON, um por rota × largura × tema (e por variante/extremo).
  - `scripts/` — `01-capturar.mjs`, `02-variantes.mjs`, `03-extremo.mjs`, `04-percurso.mjs`, `05-administracao.mjs`, `agregar.py`; `percurso.json` e `indice-0X.json` na raiz.
- **Abreviação usada nas evidências:** `CAP/` = `/home/joaquim_ataides/projetos/_tmp/claude/promo360-auditoria/telas/capturas/`.

### Limites da medição (para ninguém ler número errado)

- **Contraste:** o script pegava como fundo a cor do `body` (228 232 234) onde o fundo visível é o da área de conteúdo (245 247 248). Os pares foram recalculados com o fundo certo; os "reprovados 4,47:1" do JSON bruto são falso positivo. Texto sobre degradê foi medido contra a cor média — é aproximação.
- **"Filho sai do pai":** foram descartados o conteúdo de `<details>` fechado e o que está dentro de área com rolagem própria (o menu lateral).
- **Imagem "inteira":** a faixa fixa "DADOS DE EXEMPLO" e o menu aparecem no meio da imagem — é efeito da captura, não defeito.
- **Conteúdo extremo:** injetado no DOM depois de a tela pronta; testa o que o CSS aguenta, não a regra do componente (que hoje corta listas em 4 e 6 itens e abrevia valores em "mi"/"mil").
- **Máquina sob carga** (média 18–22 durante a captura): tempos não são confiáveis e não foram usados como achado.

## 1. Resumo em números

| Largura | Combinações medidas | Com rolagem horizontal | Quebras (soma) | — elementos fora da janela | — texto cortado sem dica | — filho sai do pai | — fileiras desiguais | Títulos/botões em 2+ linhas | Vazios (cartões com vão ≥ 32 px) |
|---|---|---|---|---|---|---|---|---|---|
| 375 | 78 | 62 | 8482 | 6712 | 980 | 728 | 0 | 1284 | 314 |
| 1366 | 78 | 0 | 348 | 12 | 180 | 104 | 52 | 1134 | 304 |
| 1920 | 78 | 0 | 62 | 0 | 60 | 0 | 0 | 684 | 288 |

**Como contar:** *quebra* = página com rolagem horizontal (1) + elementos que passam da borda direita da janela + textos cortados sem dica (`title`) + filhos que saem do retângulo do pai + fileiras de cartões com alturas diferentes. *Vazio* = cartão com um bloco interno sem conteúdo de 32 px ou mais de altura (acima do respiro máximo de 24 px do briefing). Títulos/botões em 2+ linhas estão em coluna à parte.

Leitura rápida:

- **375 px:** não há leiaute de celular. 62 das 78 combinações rolam para o lado; só as telas de entrada e a "não encontrada" fora da casca cabem. Os números de 375 abaixo descrevem uma tela quebrada, não ajustes finos.
- **1366 px:** a página não rola para o lado; as quebras são cortes sem dica, estouros pequenos (4 a 16 px) e fileiras desiguais. O problema principal é de **proporção**: o cartão de cabeçalho toma 21–26% da dobra e só 2 de 5 cartões de número cabem inteiros.
- **De onde vêm os vazios:** em cada painel, o cartão de cabeçalho (40 px, 39–42% da altura sem conteúdo), 2 a 3 cartões de número ou da linha do meio (32–144 px) e os grupos de "Alertas previstos" (38 px cada). No estado real de hoje (sem dado), a Visão geral tem os dois maiores: "Precisa da sua atenção" com 259 px vazios e "Jornada do pedido" com 125 px.
- **1920 px:** leiaute estável; conteúdo com 1568 px (82% da janela), margens de 35/52 px — sem área morta lateral nos painéis. Sobra é na Administração (800 px vazios à direita) e na entrada.
- **Claro × escuro:** a geometria é idêntica nos dois temas em todas as 117 telas × largura (por isso a tabela traz uma linha "claro = escuro").

## 2. (i) Espaços vazios e quebras — por tela × largura × tema

| Tela | Modo | Largura | Tema | Rolagem horiz. (px a mais) | Elementos fora da janela | Texto cortado sem dica / total cortado | Filho sai do pai | Fileiras com alturas desiguais (maior dif. px) | Títulos/botões em 2+ linhas | Cartões com vão ≥ 32 px | Maior vão (px) — onde | Altura da página (dobras) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| visao-geral | exemplo | 375 | claro = escuro | 502 | 262 | 13 / 20 | 13 | 0 (0) | 35 | 7 | 68 — Margem do mês — abrir o deta | 11973 (14.7) |
| visao-geral | exemplo | 1366 | claro = escuro | 0 | 0 | 3 / 4 | 7 | 1 (21) | 29 | 4 | 144 — Saúde das fontes EXEMPLO ok | 3145 (4.1) |
| visao-geral | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 28 | 2 | 40 — Boa noite aguardando implant | 2965 (2.7) |
| visao-geral | sem dado | 375 | claro = escuro | 288 | 227 | 16 / 23 | 13 | 0 (0) | 34 | 6 | 261 — Precisa da sua atenção aguar | 10834 (13.3) |
| visao-geral | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 3 | 13 | 0 (0) | 24 | 6 | 259 — Precisa da sua atenção aguar | 2951 (3.8) |
| visao-geral | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 28 | 5 | 259 — Precisa da sua atenção aguar | 2902 (2.7) |
| comercial | exemplo | 375 | claro = escuro | 502 | 87 | 15 / 25 | 13 | 0 (0) | 19 | 7 | 67 — Conversão de orçamentos — ab | 15454 (19) |
| comercial | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 8 | 1 | 3 (21) | 18 | 3 | 54 — Saúde das fontes EXEMPLO ok | 3758 (4.9) |
| comercial | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 12 | 3 | 50 — Alertas deste painel 20 aler | 3572 (3.3) |
| comercial | sem dado | 375 | claro = escuro | 288 | 62 | 18 / 33 | 13 | 0 (0) | 19 | 3 | 40 — Boa noite aguardando implant | 15080 (18.6) |
| comercial | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 6 | 1 | 1 (21) | 18 | 4 | 54 — Saúde das fontes Champions G | 3631 (4.7) |
| comercial | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 10 | 4 | 50 — Alertas deste painel 20 aler | 3506 (3.2) |
| rentabilidade | exemplo | 375 | claro = escuro | 502 | 81 | 15 / 26 | 13 | 0 (0) | 21 | 7 | 68 — Frete total sobre a receita | 13130 (16.2) |
| rentabilidade | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 5 | 2 | 1 (21) | 18 | 5 | 70 — Margem de contribuição do mê | 3082 (4) |
| rentabilidade | exemplo | 1920 | claro = escuro | 0 | 0 | 2 / 3 | 0 | 0 (0) | 14 | 5 | 67 — Margem de contribuição do mê | 2960 (2.7) |
| rentabilidade | sem dado | 375 | claro = escuro | 288 | 58 | 18 / 34 | 13 | 0 (0) | 19 | 2 | 40 — Boa noite aguardando implant | 12816 (15.8) |
| rentabilidade | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 3 | 1 | 0 (0) | 16 | 7 | 98 — Margem de contribuição do mê | 2985 (3.9) |
| rentabilidade | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 2 | 6 | 81 — Margem de contribuição do mê | 2894 (2.7) |
| financeiro | exemplo | 375 | claro = escuro | 502 | 108 | 17 / 28 | 13 | 0 (0) | 19 | 7 | 68 — Faturamento e margem do mês | 17774 (21.9) |
| financeiro | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 6 | 1 | 2 (21) | 20 | 4 | 54 — Saúde das fontes EXEMPLO ok | 4268 (5.6) |
| financeiro | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 16 | 3 | 50 — Alertas deste painel 26 aler | 4134 (3.8) |
| financeiro | sem dado | 375 | claro = escuro | 288 | 73 | 20 / 36 | 13 | 0 (0) | 19 | 2 | 40 — Boa noite aguardando implant | 17364 (21.4) |
| financeiro | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 4 | 1 | 0 (0) | 20 | 3 | 54 — Saúde das fontes Finance Cha | 4167 (5.4) |
| financeiro | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 0 | 3 | 50 — Alertas deste painel 26 aler | 4080 (3.8) |
| compras | exemplo | 375 | claro = escuro | 502 | 63 | 13 / 22 | 13 | 0 (0) | 22 | 7 | 68 — Reprovação na triagem — abri | 8601 (10.6) |
| compras | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 7 | 1 | 0 (0) | 10 | 4 | 117 — Saúde das fontes EXEMPLO ok | 2116 (2.8) |
| compras | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 10 | 4 | 65 — Saúde das fontes EXEMPLO ok | 2015 (1.9) |
| compras | sem dado | 375 | claro = escuro | 288 | 42 | 16 / 30 | 12 | 0 (0) | 18 | 2 | 40 — Boa noite aguardando implant | 8227 (10.1) |
| compras | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 5 | 1 | 0 (0) | 8 | 4 | 117 — Saúde das fontes Supply Esto | 2048 (2.7) |
| compras | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 2 | 4 | 65 — Saúde das fontes Supply Esto | 1950 (1.8) |
| estoque | exemplo | 375 | claro = escuro | 502 | 79 | 15 / 26 | 13 | 0 (0) | 23 | 6 | 66 — Valor imobilizado dentro de | 13368 (16.5) |
| estoque | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 6 | 1 | 2 (21) | 20 | 3 | 54 — Saúde das fontes EXEMPLO ok | 3045 (4) |
| estoque | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 12 | 3 | 50 — Alertas deste painel 12 aler | 2878 (2.7) |
| estoque | sem dado | 375 | claro = escuro | 288 | 59 | 18 / 34 | 13 | 0 (0) | 19 | 2 | 40 — Boa noite aguardando implant | 13080 (16.1) |
| estoque | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 4 | 1 | 0 (0) | 20 | 3 | 54 — Saúde das fontes Estoki Supp | 2930 (3.8) |
| estoque | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 2 | 3 | 50 — Alertas deste painel 12 aler | 2821 (2.6) |
| gravacao | exemplo | 375 | claro = escuro | 502 | 67 | 15 / 26 | 13 | 0 (0) | 21 | 6 | 67 — Aprovação na primeira vez no | 11477 (14.1) |
| gravacao | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 8 | 1 | 1 (21) | 20 | 4 | 70 — Vai caber? Carga contra capa | 2920 (3.8) |
| gravacao | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 14 | 4 | 60 — Vai caber? Carga contra capa | 2806 (2.6) |
| gravacao | sem dado | 375 | claro = escuro | 288 | 55 | 18 / 34 | 12 | 0 (0) | 19 | 3 | 40 — Boa noite liga em parte Grav | 11225 (13.8) |
| gravacao | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 6 | 1 | 0 (0) | 18 | 5 | 98 — Vai caber? Carga contra capa | 2816 (3.7) |
| gravacao | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 2 | 5 | 84 — Vai caber? Carga contra capa | 2740 (2.5) |
| logistica | exemplo | 375 | claro = escuro | 502 | 78 | 15 / 22 | 13 | 0 (0) | 18 | 7 | 67 — Entregue no prazo e completo | 13577 (16.7) |
| logistica | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 7 | 1 | 1 (21) | 14 | 3 | 54 — Saúde das fontes EXEMPLO ate | 3149 (4.1) |
| logistica | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 4 | 3 | 50 — Alertas deste painel 14 aler | 3035 (2.8) |
| logistica | sem dado | 375 | claro = escuro | 288 | 63 | 18 / 30 | 13 | 0 (0) | 18 | 2 | 40 — Boa noite aguardando implant | 13301 (16.4) |
| logistica | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 5 | 1 | 1 (21) | 12 | 6 | 54 — Saúde das fontes Loggi Lalam | 3081 (4) |
| logistica | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 12 | 4 | 50 — Alertas deste painel 14 aler | 2970 (2.8) |
| comunicacao | exemplo | 375 | claro = escuro | 502 | 80 | 15 / 26 | 13 | 0 (0) | 21 | 6 | 59 — Tempo de 1ª resposta de hoje | 11928 (14.7) |
| comunicacao | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 7 | 1 | 1 (21) | 20 | 3 | 54 — Saúde das fontes EXEMPLO ate | 2898 (3.8) |
| comunicacao | exemplo | 1920 | claro = escuro | 0 | 0 | 2 / 3 | 0 | 0 (0) | 14 | 3 | 50 — Alertas deste painel 11 aler | 2790 (2.6) |
| comunicacao | sem dado | 375 | claro = escuro | 288 | 55 | 18 / 34 | 13 | 0 (0) | 19 | 2 | 40 — Boa noite aguardando implant | 11640 (14.3) |
| comunicacao | sem dado | 1366 | claro = escuro | 0 | 0 | 3 / 6 | 1 | 0 (0) | 16 | 4 | 54 — Saúde das fontes Zapp Hello | 2837 (3.7) |
| comunicacao | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 2 | 4 | 50 — Alertas deste painel 11 aler | 2737 (2.5) |
| pessoas | exemplo | 375 | claro = escuro | 502 | 129 | 23 / 31 | 13 | 0 (0) | 25 | 7 | 67 — Dia explicado e indícios par | 23941 (29.5) |
| pessoas | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 8 | 1 | 5 (21) | 34 | 4 | 58 — Presença de hoje — abrir o d | 5334 (6.9) |
| pessoas | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 3 | 0 | 0 (0) | 28 | 4 | 50 — Alertas deste painel 33 aler | 5014 (4.6) |
| pessoas | sem dado | 375 | claro = escuro | 288 | 101 | 26 / 39 | 13 | 0 (0) | 19 | 2 | 40 — Boa noite aguardando implant | 23664 (29.1) |
| pessoas | sem dado | 1366 | claro = escuro | 0 | 0 | 2 / 6 | 1 | 1 (21) | 32 | 5 | 85 — Presença de hoje — abrir o d | 5122 (6.7) |
| pessoas | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 3 | 0 | 0 (0) | 8 | 5 | 70 — Presença de hoje — abrir o d | 4945 (4.6) |
| sentinela | exemplo | 375 | claro = escuro | 502 | 94 | 19 / 30 | 13 | 0 (0) | 31 | 8 | 67 — Alertas confirmados por dois | 23356 (28.8) |
| sentinela | exemplo | 1366 | claro = escuro | 0 | 0 | 5 / 10 | 1 | 1 (21) | 22 | 7 | 75 — Saúde das fontes EXEMPLO ate | 5384 (7) |
| sentinela | exemplo | 1920 | claro = escuro | 0 | 0 | 2 / 3 | 0 | 0 (0) | 18 | 6 | 60 — Agentes ativos: X de Y — abr | 5195 (4.8) |
| sentinela | sem dado | 375 | claro = escuro | 288 | 73 | 22 / 38 | 13 | 0 (0) | 23 | 5 | 40 — Boa noite aguardando implant | 23068 (28.4) |
| sentinela | sem dado | 1366 | claro = escuro | 0 | 0 | 4 / 9 | 1 | 0 (0) | 22 | 7 | 97 — Agentes ativos: X de Y — abr | 5260 (6.8) |
| sentinela | sem dado | 1920 | claro = escuro | 0 | 0 | 2 / 3 | 0 | 0 (0) | 12 | 6 | 83 — Agentes ativos: X de Y — abr | 5141 (4.8) |
| visao | exemplo | 375 | claro = escuro | 502 | 177 | 33 / 44 | 13 | 0 (0) | 29 | 14 | 60 — Perda sem explicação no mês, | 54226 (66.8) |
| visao | exemplo | 1366 | claro = escuro | 0 | 0 | 6 / 9 | 1 | 2 (21) | 42 | 12 | 77 — Câmeras no ar e gravando: X | 11348 (14.8) |
| visao | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 30 | 12 | 60 — Câmeras no ar e gravando: X | 11119 (10.3) |
| visao | sem dado | 375 | claro = escuro | 288 | 152 | 36 / 52 | 13 | 0 (0) | 27 | 10 | 40 — Boa noite aguardando implant | 53986 (66.5) |
| visao | sem dado | 1366 | claro = escuro | 0 | 0 | 4 / 7 | 1 | 1 (21) | 40 | 13 | 104 — Câmeras no ar e gravando: X | 11204 (14.6) |
| visao | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 26 | 13 | 83 — Câmeras no ar e gravando: X | 11064 (10.2) |
| sistemas | exemplo | 375 | claro = escuro | 502 | 71 | 15 / 24 | 13 | 0 (0) | 15 | 6 | 54 — Backup — abrir o detalhe 78 | 12262 (15.1) |
| sistemas | exemplo | 1366 | claro = escuro | 0 | 0 | 4 / 12 | 1 | 2 (21) | 14 | 3 | 54 — Saúde das fontes EXEMPLO ok | 3348 (4.4) |
| sistemas | exemplo | 1920 | claro = escuro | 0 | 0 | 1 / 3 | 0 | 0 (0) | 10 | 3 | 50 — Alertas deste painel 16 aler | 3203 (3) |
| sistemas | sem dado | 375 | claro = escuro | 288 | 61 | 18 / 32 | 13 | 0 (0) | 15 | 2 | 40 — Boa noite liga em parte Sist | 12070 (14.9) |
| sistemas | sem dado | 1366 | claro = escuro | 0 | 1 | 2 / 12 | 1 | 0 (0) | 14 | 4 | 54 — Saúde das fontes Verificação | 3268 (4.3) |
| sistemas | sem dado | 1920 | claro = escuro | 0 | 0 | 1 / 3 | 0 | 0 (0) | 14 | 4 | 50 — Alertas deste painel 16 aler | 3151 (2.9) |
| administracao-injetada | — | 375 | claro = escuro | 502 | 16 | 1 / 2 | 1 | 0 (0) | 2 | 0 | 1 — Conectado como previa@exempl | 4196 (5.2) |
| administracao-injetada | — | 1366 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 808 (1.1) |
| administracao-injetada | — | 1920 | claro = escuro | 0 | 0 | 0 / 1 | 0 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 1080 (1) |
| administracao-previa | — | 375 | claro = escuro | 502 | 16 | 1 / 2 | 1 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 812 (1) |
| administracao-previa | — | 1366 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 768 (1) |
| administracao-previa | — | 1920 | claro = escuro | 0 | 0 | 0 / 1 | 0 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 1080 (1) |
| catalogo-componentes | — | 375 | claro = escuro | 556 | 845 | 1 / 16 | 23 | 0 (0) | 73 | 18 | 206 — carregando… carregando… carr | 31862 (39.2) |
| catalogo-componentes | — | 1366 | claro = escuro | 0 | 5 | 1 / 5 | 7 | 0 (0) | 26 | 21 | 569 — Tendência de demonstração Pe | 11022 (14.4) |
| catalogo-componentes | — | 1920 | claro = escuro | 0 | 0 | 0 / 1 | 0 | 0 (0) | 12 | 22 | 194 — carregando… | 10243 (9.5) |
| definir-senha | com formulário | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| definir-senha | com formulário | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 768 (1) |
| definir-senha | com formulário | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 1080 (1) |
| definir-senha | sem ambiente | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| definir-senha | sem ambiente | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 768 (1) |
| definir-senha | sem ambiente | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 1080 (1) |
| entrar | com formulário | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| entrar | com formulário | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 768 (1) |
| entrar | com formulário | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 1080 (1) |
| entrar | sem ambiente | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| entrar | sem ambiente | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 768 (1) |
| entrar | sem ambiente | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 1080 (1) |
| nao-encontrada-dev | sem ambiente | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| nao-encontrada-dev | sem ambiente | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 768 (1) |
| nao-encontrada-dev | sem ambiente | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 1080 (1) |
| nao-encontrada-fora | sem ambiente | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| nao-encontrada-fora | sem ambiente | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 768 (1) |
| nao-encontrada-fora | sem ambiente | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 1080 (1) |
| nao-encontrada-na-casca | — | 375 | claro = escuro | 288 | 11 | 1 / 2 | 1 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 812 (1) |
| nao-encontrada-na-casca | — | 1366 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 768 (1) |
| nao-encontrada-na-casca | — | 1920 | claro = escuro | 0 | 0 | 0 / 1 | 0 | 0 (0) | 0 | 0 | 1 — Conectado como previa@exempl | 1080 (1) |
| inexistente | — | 375 | claro = escuro | 288 | 11 | 1 / 2 | 2 | 0 (0) | 0 | 1 | 67 — Painel não encontrado. | 812 (1) |
| inexistente | — | 1366 | claro = escuro | 0 | 0 | 1 / 2 | 0 | 0 (0) | 0 | 1 | 67 — Painel não encontrado. | 768 (1) |
| inexistente | — | 1920 | claro = escuro | 0 | 0 | 0 / 1 | 0 | 0 (0) | 0 | 1 | 67 — Painel não encontrado. | 1080 (1) |
| perdi-o-autenticador | com formulário | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| perdi-o-autenticador | com formulário | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 768 (1) |
| perdi-o-autenticador | com formulário | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 1080 (1) |
| perdi-o-autenticador | sem ambiente | 375 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 0 —  | 812 (1) |
| perdi-o-autenticador | sem ambiente | 1366 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 768 (1) |
| perdi-o-autenticador | sem ambiente | 1920 | claro = escuro | 0 | 0 | 0 / 0 | 0 | 0 (0) | 0 | 0 | 7 —  | 1080 (1) |

### Largura útil × largura da janela

| Largura | Tela | Largura do conteúdo (px) | % da janela | Sobra |
|---|---|---|---|---|
| 1366 | painéis | 1100 | 81% | menu 216 + margens 16/25 |
| 1920 | painéis e catálogo | 1568 | 82% | menu 248 + margens 35/52 (teto de 1600 px em `src/design/tokens.css:46`) |
| 375 | painéis | 109 | 29% | menu fixo de 216 px (`src/design/tokens.css:55`) |
| 1366 | administração | 768 | 56% | 332 px vazios à direita da coluna (`max-w-3xl`, `src/administracao/Administracao.tsx:33`) |
| 1920 | administração | 768 | 40% | 800 px vazios à direita e ≈ 290 px abaixo (lido na captura) |
| 1366 | entrar (cartão) | 384 | 28% | tela dividida em duas metades (`src/casca/MolduraDaEntrada.tsx:21`) |
| 1920 | entrar (cartão) | 384 | 20% | idem; coluna esquerda com dois vãos de ≈ 235 px (lido na captura) |

### Os maiores vazios dentro de cartão (exemplos medidos)

| Tela | Largura | Cartão | Tamanho do cartão (px) | Maior bloco vazio (px) | % da altura sem conteúdo |
|---|---|---|---|---|---|
| Visão geral, **sem dado** (estado real hoje) | 1366 / 1920 | Precisa da sua atenção | 354 × 401 / 508 × 401 | 259 | 77% / 86% |
| Visão geral, **sem dado** | 1366 e 1920 | Jornada do pedido | 1100 × 236 / 1568 × 236 | 125 | 67% |
| Compras, sem dado | 1366 | cartão da linha do meio | 364 × 427 | 117 | 40% |
| Visão geral, exemplo | 1366 | Saúde das fontes | 364 × 518 | 144 | 41% |
| Gravação, exemplo | 1366 | "Vai caber? Carga contra capacidade…" | 286 × 502 | 70 | 29% |
| Gravação, exemplo | 1366 | Saúde das fontes | 364 × 427 | 54 | 27% |
| Financeiro, sem dado | 1920 | Alertas deste painel | 508 × 401 | 50 | 33% |
| todos os painéis | 1366 e 1920 | cartão de cabeçalho | 486 × 450–552 / 698 × 430–455 | 40 | 39–42% |
| Visão geral, exemplo, "ver todos" aberto | 1366 | fileira do 6º cartão | — | ≈ 730 × 335 (duas de três colunas sem nada) | — |
| Catálogo | 1920 | estados "carregando…" | 435 × 234 | 194 | 100% (estado de demonstração) |

## 3. (ii) Escala em tela — maiores textos, em px computado

Tamanhos realmente em uso (contagem de textos, tema claro, todas as rotas):

| Largura | Tamanhos de fonte em uso (px: nº de textos) |
|---|---|
| 375 | 10: 36, 11: 316, 12: 1985, 12.5: 141, 13: 509, 13.5: 77, 14: 1782, 14.5: 683, 15: 27, 16: 91, 17: 40, 18: 347, 20: 23, 21: 22, 22: 66, 24: 1, 27: 78, 28: 89, 30: 1, 34: 26 |
| 1366 | 10: 43, 11: 316, 12: 2135, 12.5: 141, 13: 510, 13.5: 77, 14: 1803, 14.5: 837, 15: 223, 16: 91, 17: 47, 18: 347, 20: 23, 21: 22, 22: 66, 24: 1, 27: 78, 28: 89, 30: 1, 34: 26, 36: 14 |
| 1920 | 10: 43, 11: 316, 12: 2167, 12.5: 141, 13: 510, 13.5: 77, 14: 1803, 14.5: 837, 15: 223, 16: 91, 17: 47, 18: 347, 20: 23, 21: 22, 22: 66, 24: 1, 27: 78, 28: 89, 30: 1, 34: 26, 36: 14 |

- **21 tamanhos diferentes** em tela. Fora dos degraus do briefing (12 · 14 · 16–18 · 20–24 · até 28 · número até 32): **10, 11, 12,5, 13,5, 14,5, 15, 17, 21, 22, 27, 30, 34 e 36 px**.
- **Título de página ÷ corpo = 2,4** (34 px ÷ 14 px) nas 156 medidas de painel. O briefing pede título de 20–24 px (teto 28).
- **Maior texto em tela de trabalho:** 34 px (título do painel). 36 px só na tela de entrada (vitrine, permitido).

Textos de 20 px ou mais:

| px computado | Peso | Exemplo de texto | Seletor (final) | Telas onde aparece | Larguras |
|---|---|---|---|---|---|
| 36 | 600 | A empresa inteira, | `v.flex.flex-col.gap-3 > p.text-4xl.font-semibold.leading-tight` | 4 | 1366, 1920 |
| 36 | 600 | em uma tela só. | `ext-4xl.font-semibold.leading-tight > span.text-destaque-texto` | 4 | 1366, 1920 |
| 34 | 500 | Pessoas | `ative.mt-[0.8rem].flex > h1.min-w-0.text-cabecalho.font-medium` | 13 | 375, 1366, 1920 |
| 30 | 600 | Catálogo de componentes | `flex.flex-col.gap-1 > h1.text-3xl.font-semibold.tracking-tight` | 1 | 375, 1366, 1920 |
| 28 | 600 | 106 | `een > div.flex.min-w-0.flex-col > p.numero.flex.min-w-0 > span` | 14 | 375, 1366, 1920 |
| 28 | 600 | 106 | `rade-2 > section.vidro.p-5.flex > p.numero.flex.items-baseline` | 13 | 375, 1366, 1920 |
| 28 | 600 | 1,28 | ` div.flex.flex-col.gap-1 > p.numero.flex.items-baseline > span` | 1 | 375, 1366, 1920 |
| 27 | 500 | 6 | `flex.min-w-0.flex-1 > span.numero.text-[1.6875rem].font-medium` | 13 | 375, 1366, 1920 |
| 24 | 600 | Administração | `flex.flex-col.gap-2 > h1.text-2xl.font-semibold.tracking-tight` | 1 | 375, 1366, 1920 |
| 22 | 600 | 133 | `lex.flex-col.gap-1 > span.numero.text-[1.375rem].font-semibold` | 14 | 375, 1366, 1920 |
| 21 | 600 | 65% | `one.absolute.inset-x-0 > span.numero.text-numero.font-semibold` | 10 | 375, 1366, 1920 |
| 21 | 600 | 76% | `x.items-baseline.gap-2 > span.numero.text-numero.font-semibold` | 1 | 375, 1366, 1920 |
| 21 | 600 | 86 | ` > li.flex.flex-col.gap-1 > p.numero.text-numero.font-semibold` | 1 | 375, 1366, 1920 |
| 20 | 600 | Painel não encontrado. | `ol.text-cinza-texto > p.inline-flex.items-center.font-semibold` | 1 | 375, 1366, 1920 |
| 20 | 600 | Composição | `.flex.flex-col.gap-1 > h2.text-xl.font-semibold.tracking-tight` | 1 | 375, 1366, 1920 |

### Ícone maior que o texto ao lado

| Caixa do ícone (px) | Desenho (px) | Texto vizinho (px) | Caixa ÷ texto | Ocorrências (1366, claro) | Exemplo |
|---|---|---|---|---|---|
| 132 | 58 | 16 | 8.2 | 26 | Boa noite |
| 36 | 22 | 12 | 3.0 | 24 | ok |
| 34 | 21 | 12 | 2.8 | 31 | Conectado como |
| 36 | 22 | 14.5 | 2.5 | 96 | Cópia em massa para pendrive o |
| 34 | 21 | 14 | 2.4 | 21 | 13 painéis, do comercial aos s |
| 36 | 22 | 15 | 2.4 | 180 | Cobertura — dá para confiar no |
| 36 | 22 | 18 | 2.0 | 226 | Alertas confirmados por dois s |
| 44 | 24 | 34 | 1.3 | 26 | Sentinela |

Briefing: ícone ao lado de texto com 16–20 px. Os discos de ícone têm 34–36 px (desenho de 21–22 px) em toda linha de lista e todo título de cartão; os ícones soltos do topo têm 24 px (`src/casca/Topo.tsx:57`).

### Alvos de clique

- **Menores que 24×24 px:** nenhum nos painéis. Fora deles: "Esqueci a senha / primeiro acesso" 197×16 px (`src/auth/Entrar.tsx:65`), "Voltar para a entrada" 16 px de altura (`src/auth/DefinirSenha.tsx:248`, `src/auth/PerdiAutenticador.tsx:58`), "abrir no Sistema A" 125×17 px no selo de origem (`src/design/SeloOrigem.tsx:72`, visto só no catálogo).
- **Entre 24 e 44 px:** itens do menu 172×40 px, botões de ícone 40×40, seletores 36 px de altura, busca 42 px. Para mouse, passa.

### Contraste (WCAG) dos textos mais apagados, já com o fundo corrigido

| Tema | Razão | Mínimo exigido | Passa? | px | Cor do texto (rgb) | Fundo (rgb) | Fundo em degradê? | Exemplo | Telas |
|---|---|---|---|---|---|---|---|---|---|
| claro | 4.52:1 | 3:1 | sim | 36 | 76 122 2 | 238 241 242 | sim | em uma tela só. | 4 |
| claro | 4.65:1 | 4.5:1 | sim | 12 | 76 122 2 | 236 249 208 | não | previsão | 1 |
| claro | 4.73:1 | 4.5:1 | sim | 14 | 104 105 105 | 235 238 240 | sim | (placeholder) Ir para o painel… | 18 |
| claro | 4.85:1 | 4.5:1 | sim | 11 | 104 105 105 | 238 241 242 | sim | Vendas e dinheiro | 18 |
| claro | 4.85:1 | 4.5:1 | sim | 12 | 104 105 105 | 238 241 242 | sim | Painel de gestão da diretoria | 4 |
| claro | 4.95:1 | 4.5:1 | sim | 12 | 76 122 2 | 250 251 250 | sim | ver as regras de todos | 13 |
| claro | 4.99:1 | 4.5:1 | sim | 12 | 104 105 105 | 242 244 245 | sim | Conectado como | 18 |
| claro | 4.99:1 | 4.5:1 | sim | 12.5 | 104 105 105 | 242 244 245 | não | chega: resumo das 8h | 12 |
| claro | 4.99:1 | 4.5:1 | sim | 13.5 | 104 105 105 | 242 244 245 | não | há 10 min | 13 |
| claro | 4.99:1 | 4.5:1 | sim | 14 | 104 105 105 | 242 244 245 | não | um degrau acima | 1 |
| escuro | 4.81:1 | 4.5:1 | sim | 14 | 142 142 142 | 33 35 38 | sim | (placeholder) Ir para o painel… | 18 |

- **Nenhum texto dos painéis, da entrada ou da administração reprova.** O mais apertado é o cinza de apoio (104 105 105) em 11–13,5 px: 4,85–4,99:1, folga de 0,35 a 0,5.
- **Reprova só no catálogo de componentes:** a hora dentro da pílula de semáforo ("· há 4 h", 12 px com 80% de opacidade, `src/design/Semaforo.tsx:47`): 3,87:1 (verde), 4,18:1 (âmbar) e 4,47:1 (vermelho). O texto "Desligado" (3,17:1) é de botão desativado, que a norma isenta.
- **Tema escuro:** nenhum par abaixo de 4,5:1; o mais baixo é o texto de exemplo da busca, 4,81:1.

## 4. (iii) Altura gasta antes do primeiro dado e cartões visíveis sem rolar — 1366×768

| Rota | Modo | Y do 1º dado útil (px) | % dos 768 px antes do 1º dado | Cartão de cabeçalho (l × a px) | % da área da dobra no cabeçalho | Cartões de número: inteiros na dobra / mostrados | Com o valor visível na dobra | Altura da página (dobras) |
|---|---|---|---|---|---|---|---|---|
| visao-geral | exemplo | 176.6 | 23 | 486 × 476 | 22 | 2 / 5 | 5 | 3145 (4.1) |
| visao-geral | sem dado | 237.1 | 31 | 486 × 476 | 22 | 2 / 5 | 5 | 2951 (3.8) |
| comercial | exemplo | 176.6 | 23 | 486 × 527 | 24 | 2 / 5 | 5 | 3758 (4.9) |
| comercial | sem dado | 255 | 33 | 486 × 527 | 24 | 2 / 5 | 5 | 3631 (4.7) |
| rentabilidade | exemplo | 176.6 | 23 | 486 × 502 | 23 | 2 / 5 | 5 | 3082 (4) |
| rentabilidade | sem dado | 255 | 33 | 486 × 502 | 23 | 2 / 5 | 5 | 2985 (3.9) |
| financeiro | exemplo | 176.6 | 23 | 486 × 527 | 24 | 2 / 5 | 5 | 4268 (5.6) |
| financeiro | sem dado | 255 | 33 | 486 × 527 | 24 | 2 / 5 | 5 | 4167 (5.4) |
| compras | exemplo | 176.6 | 23 | 486 × 471 | 22 | 2 / 5 | 5 | 2116 (2.8) |
| compras | sem dado | 255 | 33 | 486 × 450 | 21 | 2 / 5 | 5 | 2048 (2.7) |
| estoque | exemplo | 176.6 | 23 | 486 × 502 | 23 | 2 / 5 | 5 | 3045 (4) |
| estoque | sem dado | 255 | 33 | 486 × 502 | 23 | 2 / 5 | 5 | 2930 (3.8) |
| gravacao | exemplo | 164 | 21 | 486 × 502 | 23 | 2 / 5 | 5 | 2920 (3.8) |
| gravacao | sem dado | 242.4 | 32 | 486 × 502 | 23 | 2 / 5 | 5 | 2816 (3.7) |
| logistica | exemplo | 164 | 21 | 486 × 476 | 22 | 2 / 5 | 5 | 3149 (4.1) |
| logistica | sem dado | 242.4 | 32 | 486 × 476 | 22 | 2 / 5 | 5 | 3081 (4) |
| comunicacao | exemplo | 164 | 21 | 486 × 502 | 23 | 2 / 5 | 5 | 2898 (3.8) |
| comunicacao | sem dado | 242.4 | 32 | 486 × 502 | 23 | 2 / 5 | 5 | 2837 (3.7) |
| pessoas | exemplo | 164 | 21 | 486 × 502 | 23 | 2 / 5 | 5 | 5334 (6.9) |
| pessoas | sem dado | 242.4 | 32 | 486 × 502 | 23 | 2 / 5 | 5 | 5122 (6.7) |
| sentinela | exemplo | 164 | 21 | 486 × 527 | 24 | 2 / 5 | 5 | 5384 (7) |
| sentinela | sem dado | 242.4 | 32 | 486 × 527 | 24 | 2 / 5 | 5 | 5260 (6.8) |
| visao | exemplo | 176.6 | 23 | 486 × 552 | 26 | 2 / 5 | 2 | 11348 (14.8) |
| visao | sem dado | 255 | 33 | 486 × 552 | 26 | 2 / 5 | 5 | 11204 (14.6) |
| sistemas | exemplo | 164 | 21 | 486 × 502 | 23 | 2 / 5 | 5 | 3348 (4.4) |
| sistemas | sem dado | 242.4 | 32 | 486 × 502 | 23 | 2 / 5 | 5 | 3268 (4.3) |
| administracao-injetada | — | — | — | — | — | 0 / 0 | 0 | 808 (1.1) |
| administracao-previa | — | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| catalogo-componentes | — | 487.6 | 63 | — | — | 4 / 14 | 4 | 11022 (14.4) |
| definir-senha | com formulário | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| definir-senha | sem ambiente | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| entrar | com formulário | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| entrar | sem ambiente | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| nao-encontrada-dev | sem ambiente | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| nao-encontrada-fora | sem ambiente | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| nao-encontrada-na-casca | — | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| inexistente | — | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| perdi-o-autenticador | com formulário | — | — | — | — | 0 / 0 | 0 | 768 (1) |
| perdi-o-autenticador | sem ambiente | — | — | — | — | 0 / 0 | 0 | 768 (1) |

- O topo ocupa de y=9 a y=79 (70 px, `src/design/tokens.css:45`) e o conteúdo começa em y=95: **12% dos 768 px** antes de qualquer conteúdo.
- O primeiro número aparece em y=164–177 (21–23%) no modo de exemplo. Passa na regra "primeiro dado sem rolar".
- **Só 2 dos 5 cartões de número cabem inteiros** na dobra, nos 13 painéis. Os outros 3 começam em y=586–636 e são cortados pela borda (o valor aparece, o gráfico não).
- O cartão de cabeçalho (saudação, título de 34 px, emblema de 132 px e três contagens da ficha) mede 486 × 450–552 px: **21–26% da área da dobra** e 44% da largura do conteúdo, sem nenhum número do negócio.
- Páginas longas: 2,7 a 7 dobras; **Visão (câmeras) 14,8 dobras** (11 348 px), Pessoas 6,9, Sentinela 7, Financeiro 5,6 — a seção "Alertas previstos" abre a lista inteira (até 2 862 px num bloco só).
- Menu lateral a 768 px de altura: área de itens com 455 px para 668 px de conteúdo — **8 dos 13 painéis inteiros à vista**; Pessoas, Sentinela, Visão e Sistemas ficam abaixo, sem indicação de que há mais.

## 5. (iv) Conteúdo extremo (injetado no DOM, sem alterar código)

| Caso | Onde | O que aconteceu (medido) | Captura |
|---|---|---|---|
| Nome de 80 caracteres com espaços | título do cartão de número | corta em 2 linhas com reticências e **tem dica**; a 1920 cabe em 2 linhas; o cartão grande a 1366 cresce de 476 para 772 px porque o título do painel (h1) também recebeu o texto e foi a 8 linhas (340 px) | `CAP/ext-nome80-cartao--visao-geral__1366__claro--dobra.png`, `CAP/ext-nome80-cartao--gravacao__1920__claro--dobra.png` |
| Nome de 80 caracteres | título do painel (h1, 34 px) | **não corta nem reduz**: 5 linhas a 1920, 8 linhas a 1366; empurra tudo para baixo | idem |
| Nome de 80 caracteres | item de "Precisa da sua atenção" | **12 linhas** (218 px de altura) num cartão de ≈ 290 px; sem reticências, sem dica | `CAP/ext-nome80-lista--visao-geral__1366__claro--inteira.png` |
| Nome de 80 caracteres | nome da fonte em "Saúde das fontes" e nome do alerta em "Alertas deste painel" | 1 linha, reticências, **com dica** — ok | `CAP/ext-nome80-lista--gravacao__1366__claro--inteira.png` |
| Nome de 80 caracteres | nome da área em "Como está cada área"; nome do painel no menu | 1 linha com reticências, **sem dica** | `CAP/ext-nome80-lista--visao-geral__1366__claro--inteira.png` |
| Nome de 80 caracteres | etapa da "Jornada do pedido" | coluna de 70 px, **8 linhas** (134 px) | idem |
| Palavra única de 80 caracteres (sem espaço) | título do cartão de número | **estoura**: texto com 824 px sai 545 px do cartão e 220 px da janela a 1366 (413 px do cartão a 1920; 711 px da janela a 375); passa por cima do cartão vizinho | `CAP/ext-nome80-sem-espaco--gravacao__1366__claro--dobra.png` |
| Valor de 9 dígitos "R$ 123.456.789,00" | valor do cartão de número (28 px) | o valor precisa de 222 px e tem 19 px a 1366 (151 px a 1920): **fica por cima da coluna "Meta"**, os dois ilegíveis; a legenda "contra o mês anterior" quebra em 3 linhas | `CAP/ext-valor-9-digitos--visao-geral__1366__claro--dobra.png` |
| Lista com 0 itens | "Precisa da sua atenção", "Saúde das fontes", "Alertas deste painel" | o cartão encolhe (518 → 332 px; 427 → 330 px) e fica só o título e o rodapé; **nenhuma frase de vazio aparece** (o vazio de verdade é tratado pelo componente, não pelo CSS) | `CAP/ext-lista-0--visao-geral__1366__claro--inteira.png` |
| Lista com 1 item | idem | 1 linha (36–91 px); cartão fica com a altura da fileira e o resto vazio | `CAP/ext-lista-1--visao-geral__1366__claro--inteira.png` |
| Lista com 200 itens | idem | **sem teto nem rolagem própria**: o cartão vai a 19 849 px (Visão geral) e 10 619 px (Gravação) e leva a fileira inteira junto | `CAP/ext-lista-200--visao-geral__1366__claro--inteira.png` |

Efeitos por caso e largura: `indice-03.json` (campo `efeito`). Tema escuro repetido a 1366: mesmos números.

## 6. (v) Percurso das tarefas — diretor, 1366×768, tema claro

Fatos medidos em `percurso.json`; capturas `CAP/per-*.png`. As quatro perguntas do briefing: **(1)** sabe o que fazer? **(2)** vê onde clicar? **(3)** entende o controle? **(4)** vê que funcionou?

| Tarefa | (1) | (2) | (3) | (4) | Causa visual do "não" |
|---|---|---|---|---|---|
| **(a)** abrir e saber em 1 minuto o que precisa de atenção | não | não | sim | — | O que salta primeiro é o cartão de cabeçalho (saudação, "Visão geral" a 34 px, emblema de 132 px, contagens 6/7/5 da ficha). "Precisa da sua atenção" está em **y=1644, 2,1 dobras abaixo**; "Como está cada área" em y=1011. Os 4 itens de atenção **não são clicáveis** (0 de 4 com destino). O único sinal na dobra são as bolinhas de cor do menu (Estoque vermelho; Financeiro, Gravação e Pessoas âmbar), pequenas e sem legenda — e Pessoas fica fora da vista. Sem dado (estado real hoje), a dobra mostra só títulos e "aguardando implantação". |
| **(b)** abrir um painel e achar o número | sim | sim | sim | sim | Os 5 números de entrada têm o valor na dobra (2 cartões inteiros, 3 cortados). O 6º fica atrás de "ver todos os 6 números". Os outros **51 indicadores do Financeiro** estão em 8 perguntas fechadas a partir de y=1544 (2 dobras abaixo), sem busca de indicador. |
| **(c)** trocar empresa e período | sim | sim | **não** | **não** | A 1366, com a chave de exemplo no topo, os seletores mostram **"Todas …" e "Est…"** (133 e 107 px): não dá para ler o que está aplicado. A lista aberta é a nativa do sistema (branca, realce azul). Trocar para "Este trimestre": a URL ganha `?periodo=este-trimestre`, o seletor continua "Est…" e **nada mais muda na tela** (nem aviso, nem o valor do cartão no exemplo). Empresa tem **uma opção só** ("Todas as empresas"); a explicação "empresas emissoras: aguardando implantação" só aparece em janela larga (classe `2xl`, `src/design/Seletor.tsx:42`; vista a 1920, ausente a 1366). Ao ir a outro painel pelo menu, **o período volta a "Este mês"** sem avisar. |
| **(d)** abrir o detalhe de um número e voltar | sim | sim | sim | **não** | Abrir e fechar funciona: Esc fecha, o foco volta ao cartão, a rolagem fica (520 → 520), o botão voltar do navegador fecha, clicar fora fecha. Mas, no exemplo, o cartão mostra "9" e **a gaveta diz "aguardando implantação — o sistema de origem ainda não entrega este número"**: o detalhe não repete o valor, a meta nem o gráfico. A gaveta ocupa 576 px (42% da janela) com definição + lista de fontes previstas. |
| **(e)** ir de um painel a outro pelo menu e pela busca | sim | parcial | sim | parcial | Menu: item ativo marcado; **4 painéis fora da vista** a 768 px de altura, sem sinal de rolagem. Busca: "esto" + Enter leva a Estoque e limpa o campo (ok); "/" e Ctrl+K focam o campo (ok, mas nada na tela conta isso). **"faturamento" + Enter: nada acontece e nada é dito**; o campo só acha nome de painel. Aba do navegador sempre "Promo 360". |
| **(f)** ver alertas | sim | sim | **não** | **não** | O sino não tem contagem. Com exemplo ligado, a página diz "4 precisam de ação" e o menu tem bolinhas vermelha e âmbar, mas **o sino abre "nenhum alerta está ativo"**. O quadro não fecha ao clicar fora; Esc só fecha se o foco estiver nele. Em cada painel, "Alertas deste painel" mostra 4 dos N previstos (`src/paineis/BlocosDoPainel.tsx:48`). |
| **(g)** entrar / definir senha | sim | sim | sim | parcial | Formulário claro, foco inicial no e-mail, campos de 44 px. Sem título de página (nenhum h1 em `/entrar`). Enviar vazio: balão **nativo do navegador** (na captura, em inglês: "Please fill out this field."). Servidor fora do ar: "Sem conexão com o servidor de acesso. Confira a internet e tente de novo." (ok). "Esqueci a senha / primeiro acesso" é um link de 12 px com 16 px de altura. Definir senha sem link válido: aviso + "Pedir novo link" (ok). **Etapa do código, cadastro do autenticador e formulário de nova senha: NÃO VERIFICADO VISUALMENTE** (precisam de sessão real). |
| **(h)** administração | sim | — | — | — | Página só de leitura: título de 24 px, dois cartões de texto em coluna de 768 px; **nenhum controle**. A 1920 sobram 800 px vazios à direita. Os seletores de empresa/período e a busca do topo continuam ali sem efeito nessa tela. Vista com o componente real montado na prévia; **a rota real atrás do login: NÃO VERIFICADO VISUALMENTE**. |

### Conferências pedidas

| Item | Resultado | Evidência |
|---|---|---|
| Item ativo do menu | **ok com ressalva** — marcado (`aria-current`) em todas as rotas; a 1366×768 fica fora da vista em Pessoas, Sentinela, Visão e Sistemas | `CAP/painel-sistemas__sem-dado__1366__escuro--dobra.png`; `percurso.json` → `a.exemplo.menuCabeSemRolar` (8 de 13) |
| Título da página | **h1 ok** (1 por painel); **aba do navegador não muda** ("Promo 360" em todas as rotas) | `index.html:7`; nenhum `document.title` em `src/` |
| Voltar preserva filtro | **ok** — voltar do navegador restaura `?periodo=este-trimestre` | `percurso.json` → `c.voltarRestauraOPeriodo` |
| Trocar de painel preserva filtro | **não** — menu e busca abrem `/painel/<nome>` sem o período | `src/casca/TrilhoLateral.tsx:42`, `src/casca/Topo.tsx:84` |
| Voltar preserva rolagem | **ok ao fechar a gaveta** (520 → 520). Ao trocar de painel a rolagem vai a 0 (esperado). Rolagem ao **voltar para o painel anterior: NÃO VERIFICADO** | `percurso.json` → `d.rolagemPreservada`, `e` |
| Gaveta fecha no Esc e devolve o foco | **ok** — foco volta ao botão do cartão | `percurso.json` → `d.escFecha`, `d.focoVoltaAoCartao` |
| URL reflete painel, filtro e período | **painel ok, período ok, detalhe ok** (`?detalhe=P04.E.04`); **modo de exemplo não** (some ao recarregar); **empresa: NÃO VERIFICADO** (só há uma opção) | `percurso.json` → `c`, `d` |
| Teclado | 24 Tabs até o primeiro número; não há "pular para o conteúdo" | `percurso.json` → `e.tabsAteOPrimeiroNumero` |

## 7. (vi) Heurísticas de Nielsen

| # | Heurística | Achado |
|---|---|---|
| 1 | Visibilidade do estado do sistema | Trocar o período não dá retorno visível; seletores truncados ("Todas …", "Est…") escondem o filtro aplicado; aba sempre "Promo 360"; sino sem contagem. A pílula "dados: aguardando implantação" é clara. |
| 2 | Correspondência com o mundo real | Linguagem simples, em português — ok. Ressalvas: "[SUA META]" aparece cru em toda linha de tabela e na gaveta; código "P07.E.01" como subtítulo da gaveta. |
| 3 | Controle e liberdade do usuário | Gaveta: Esc, voltar e clique fora fecham — ok. O quadro de alertas não fecha ao clicar fora. |
| 4 | Consistência e padrões | 21 tamanhos de fonte; título de página com 34, 30, 24, 16 ou 14 px conforme a tela; lista do seletor é a nativa do sistema no meio de uma tela toda desenhada; cartão mostra o número e a gaveta diz que não há número. |
| 5 | Prevenção de erros | ok — só leitura; a busca tem lista de sugestões. Ressalva: validação da entrada é o balão nativo do navegador. |
| 6 | Reconhecer em vez de lembrar | Período aplicado só se lê abrindo o seletor (a 1366); 4 painéis fora da vista no menu; 51 indicadores atrás de perguntas fechadas, sem busca. |
| 7 | Flexibilidade e eficiência | Atalhos "/" e Ctrl+K — ok, mas invisíveis. Período não acompanha a troca de painel; 24 Tabs até o primeiro número. |
| 8 | Estética e desenho minimalista | Cabeçalho ocupa 21–26% da dobra com saudação, emblema e contagens da ficha; "aguardando implantação" aparece 3 vezes nos primeiros 140 px a 1920; disco de ícone de 36 px em toda linha. |
| 9 | Reconhecer e recuperar erros | Entrada sem servidor, link vencido e indicador inexistente têm mensagem clara — ok. Busca sem resultado: silêncio. |
| 10 | Ajuda e documentação | "Sobre este painel" explica recorte, acesso e fontes — ok. Textos cortados sem dica (legenda do cartão, grupo do menu, nome da área). |

## 8. (vii) Cobertura — o que foi capturado, medido e olhado

**C** = capturada (dobra + inteira) · **M** = medida por script · **O** = imagem aberta e olhada por mim. Vazio = não existe.

| Tela | Modo | 375 claro | 375 escuro | 1366 claro | 1366 escuro | 1920 claro | 1920 escuro |
|---|---|---|---|---|---|---|---|
| painel visao-geral | exemplo | C M O | C M O | C M O | C M | C M O | C M O |
| painel visao-geral | sem dado | C M | C M | C M O | C M O | C M | C M |
| painel comercial | exemplo | C M | C M | C M | C M | C M | C M |
| painel comercial | sem dado | C M | C M | C M | C M | C M | C M |
| painel rentabilidade | exemplo | C M | C M | C M | C M | C M | C M |
| painel rentabilidade | sem dado | C M | C M | C M | C M | C M | C M |
| painel financeiro | exemplo | C M | C M O | C M | C M O | C M | C M |
| painel financeiro | sem dado | C M | C M | C M | C M | C M O | C M |
| painel compras | exemplo | C M | C M | C M | C M | C M | C M |
| painel compras | sem dado | C M | C M | C M | C M | C M | C M |
| painel estoque | exemplo | C M | C M | C M | C M | C M | C M |
| painel estoque | sem dado | C M | C M | C M | C M | C M | C M |
| painel gravacao | exemplo | C M | C M | C M O | C M | C M | C M |
| painel gravacao | sem dado | C M O | C M | C M | C M | C M | C M |
| painel logistica | exemplo | C M | C M | C M | C M | C M | C M |
| painel logistica | sem dado | C M | C M | C M | C M | C M | C M |
| painel comunicacao | exemplo | C M | C M | C M | C M | C M | C M |
| painel comunicacao | sem dado | C M | C M | C M | C M | C M | C M |
| painel pessoas | exemplo | C M | C M | C M O | C M | C M | C M |
| painel pessoas | sem dado | C M | C M | C M | C M | C M | C M O |
| painel sentinela | exemplo | C M | C M | C M | C M | C M | C M |
| painel sentinela | sem dado | C M | C M | C M | C M | C M | C M |
| painel visao | exemplo | C M | C M | C M | C M | C M | C M |
| painel visao | sem dado | C M | C M | C M | C M | C M | C M |
| painel sistemas | exemplo | C M | C M | C M | C M | C M O | C M |
| painel sistemas | sem dado | C M | C M O | C M | C M O | C M | C M |
| administracao-injetada | — | C M O | C M | C M O | C M | C M O | C M O |
| administracao-previa | — | C M | C M | C M O | C M | C M | C M |
| catalogo-componentes | — | C M O | C M O | C M O | C M O | C M O | C M O |
| definir-senha | com formulário | C M | C M | C M O | C M | C M | C M |
| definir-senha | sem ambiente | C M | C M | C M | C M | C M | C M |
| entrar | com formulário | C M O | C M O | C M O | C M O | C M O | C M O |
| entrar | sem ambiente | C M | C M | C M O | C M | C M | C M |
| nao-encontrada-dev | sem ambiente | C M | C M | C M | C M | C M | C M |
| nao-encontrada-fora | sem ambiente | C M | C M | C M | C M | C M | C M |
| nao-encontrada-na-casca | — | C M | C M | C M | C M | C M | C M |
| painel inexistente | — | C M | C M | C M | C M | C M | C M |
| perdi-o-autenticador | com formulário | C M | C M | C M | C M O | C M | C M |
| perdi-o-autenticador | sem ambiente | C M | C M | C M | C M | C M | C M |

Total: **234 combinações capturadas e medidas; 37 olhadas.**

Variantes, extremos e percurso (capturados a 375, 1366 e 1920 nos dois temas, salvo indicação):

| Conjunto | Imagens | Olhadas |
|---|---|---|
| Variantes (`var-*`): trilho recolhido, gaveta (sem dado, exemplo, código inválido), alertas abertos, seletor de período aberto, busca com texto, "ver todos" (exemplo e sem dado), família aberta (exemplo e sem dado), todas as famílias abertas, "sobre este painel", modo desempenho, migalhas de setor/pessoa, foco no teclado, tendência de 90 dias | 162 | 10: trilho recolhido (Visão geral, 1366 claro); gaveta exemplo (1366 escuro); gaveta sem dado (375 claro); gaveta com código inválido (1366 claro); alertas abertos (1366 claro); seletor de período aberto (1366 claro); "ver todos" (1366 escuro); família aberta com exemplo (1366 claro); migalhas (1366 claro e 1920 escuro) |
| Conteúdo extremo (`ext-*`): tema claro nas 3 larguras, escuro a 1366 | 104 | 3: valor de 9 dígitos (1366 claro); palavra de 80 letras (1366 claro); nome de 80 no cartão (1920 claro). Os demais efeitos vêm das medidas em `indice-03.json` |
| Percurso (`per-*`): 1366 claro | 12 | 2: busca sem resultado; entrar com envio vazio. Os demais passos vêm de `percurso.json` |

### NÃO VERIFICADO VISUALMENTE

1. **Entrada com sessão real:** etapa do código de 6 dígitos, cadastro do autenticador (QR), formulário de nova senha com link válido, pedido de troca do autenticador. Só foram vistos os estados que desenham sem servidor.
2. **Administração na rota real** (atrás do login). Visto o componente real montado na casca da prévia.
3. **Painéis com dado real** — só "sem dado" e "dados de exemplo". Estados carregando, erro e sem permissão só existem no catálogo.
4. **Troca de empresa** — o seletor tem uma opção.
5. **Oito painéis nunca abertos como imagem de rota:** Comercial, Rentabilidade, Compras, Estoque, Logística, Comunicação, Sentinela e Visão foram capturados e medidos nas 12 combinações cada, mas só vistos em variante ou no percurso (Comercial, Estoque) ou não vistos. Dos 156 retratos de painel, 17 foram olhados.
6. **Catálogo abaixo da primeira dobra** (11 022 px): medido inteiro; olhada a primeira dobra nas 6 combinações (a imagem inteira é ilegível nesse tamanho).
7. **Página abaixo da dobra a 375 px** e a maioria das imagens "inteira".
8. **Variantes capturadas e não olhadas:** modo desempenho, foco no teclado, "sobre este painel" aberto, tendência de 90 dias, todas as famílias abertas (Financeiro), família aberta sem dado, trilho recolhido sem dado.
9. **Não capturado:** estados de passar o mouse e dicas, larguras intermediárias (768, 1024, 1440), zoom do navegador a 200%, impressão.

## 9. (viii) Achados candidatos a etapa

Cada achado é 1 tela ou 1 padrão. Caminhos de código são relativos à raiz do repositório, com a linha conferida no commit `ea203b4`.

### T-01 — Não existe leiaute para 375 px (toda a casca)
- **Problema:** o menu lateral fica fixo com 216 px e o conteúdo sobra com 109–141 px; a página rola para o lado.
- **O que o usuário percebe:** no celular vê o menu e uma tira de texto com uma palavra por linha; o topo mostra só dois ícones cortados.
- **Evidência:** `CAP/painel-visao-geral__exemplo__375__claro--dobra.png`, `CAP/catalogo-componentes__unico__375__escuro--dobra.png`, `CAP/administracao-injetada__unico__375__claro--dobra.png` · largura da página 663 px (sem dado) e 877 px (exemplo) numa janela de 375; 62 de 78 combinações com rolagem horizontal; 6 712 elementos além da borda direita · `src/casca/Casca.tsx:53` (linha flex sem quebra), `src/casca/TrilhoLateral.tsx:95-98` (menu sempre visível), `src/design/tokens.css:55` (216 px abaixo de 1440).
- **De → para:** menu sempre aberto → abaixo de 768 px o menu fecha e abre por cima (botão que já existe no topo); topo em duas linhas (seletores embaixo).
- **Aceite:** a 375×812, `document.documentElement.scrollWidth === 375` em todas as rotas e conteúdo com 343 px ou mais.

### T-02 — Cartão de cabeçalho do painel domina a primeira dobra
- **Problema:** o primeiro bloco de todo painel é saudação + título de 34 px + emblema de 132 px + três contagens da ficha (números, perguntas, alertas previstos), que não são números do negócio.
- **O que o usuário percebe:** abre o painel e o que salta é "Boa noite / Gravação / 6 · 6 · 11"; os números de verdade ficam apertados à direita e abaixo.
- **Evidência:** `CAP/painel-gravacao__exemplo__1366__claro--dobra.png`, `CAP/painel-visao-geral__exemplo__1920__escuro--dobra.png` · cartão de 486 × 450–552 px a 1366 = 21–26% da área da dobra e 44% da largura do conteúdo (698 × 430–455 px a 1920); 39–42% da altura dele sem conteúdo; "com indicadores" quebra em 2 linhas e passa 4 px da sua coluna (26 medidas) · `src/paineis/MoldeDePainel.tsx:232` (`min-h-[320px]`), `:234-235` (emblema), `:249` (caixa das contagens), `:258` (27 px); `src/design/tokens.css:626` (coluna de 1,586 fr); `src/design/ChipDeIcone.tsx:11` (132 px).
- **De → para:** cartão de 450–552 px de altura → faixa de título com até 96 px (título, pergunta do painel em uma linha, estado); contagens da ficha vão para "Sobre este painel"; emblema sai.
- **Aceite:** a 1366×768 o cabeçalho ocupa no máximo 8% da área da dobra e os 5 cartões de número aparecem inteiros.

### T-03 — Só 2 dos 5 cartões de número cabem inteiros a 1366×768
- **Problema:** as fileiras têm altura mínima de 376 px e 302 px e o gráfico reserva 150/112 px; a segunda fileira começa em y=586–636.
- **O que o usuário percebe:** vê dois números com gráfico e três cartões cortados no pé da tela; precisa rolar para ler o painel de 5 números.
- **Evidência:** `CAP/painel-financeiro__exemplo__1366__escuro--inteira.png`, `CAP/per-b-financeiro-exemplo-1366.png` · "inteiros na dobra / mostrados" = 2 / 5 nos 13 painéis, nos dois modos (tabela da seção 4) · `src/design/tokens.css:627` e `:635` (alturas mínimas), `src/design/CartaoNumero.tsx:185` (`min-h-[150px]` / `min-h-[112px]`).
- **De → para:** cartões de 323–552 px → até 220 px (gráfico de 64–80 px), cinco na mesma dobra.
- **Aceite:** a 1366×768, `cartoesNumeroInteirosNaDobra` = 5 em todos os painéis.

### T-04 — Título de página com 34 px (teto do briefing: 28)
- **Problema:** o título do painel usa 34 px; a razão título ÷ corpo é 2,4.
- **O que o usuário percebe:** o nome do painel (que ele já sabe pelo menu) é o maior texto da tela, maior que qualquer número.
- **Evidência:** `CAP/painel-pessoas__exemplo__1366__claro--dobra.png` · 34 px, peso 500, nos 13 painéis × 3 larguras (26 ocorrências por largura); razão 2,4 nas 156 medidas · `src/design/tokens.css:31`, `src/paineis/MoldeDePainel.tsx:244`; variações: 30 px em `src/paineis/PaginaPainel.tsx:21`, 24 px em `src/administracao/Administracao.tsx:35`, 16 px em `src/auth/PerdiAutenticador.tsx:32`.
- **De → para:** 34 px → 24 px, o mesmo em toda página de trabalho.
- **Aceite:** nenhum texto acima de 28 px fora da tela de entrada; todo h1 de página com o mesmo tamanho computado.

### T-05 — 21 tamanhos de fonte em tela, 10 fora dos degraus
- **Problema:** há tamanhos quebrados escritos direto no componente (12,5 · 13,5 · 14,5 · 15 · 17 · 22 · 27 px) além de 10 e 11 px.
- **O que o usuário percebe:** textos quase iguais mas não iguais lado a lado (14 e 14,5; 12 e 12,5); a tela parece desalinhada sem ele saber dizer por quê.
- **Evidência:** tabela de tamanhos da seção 3 · a 1366, tema claro: 837 textos em 14,5 px, 223 em 15 px, 141 em 12,5 px, 77 em 13,5 px, 316 em 11 px, 43 em 10 px · `src/paineis/BlocosDoPainel.tsx:71` (14,5), `:74` (12,5), `:180` (13,5); `src/design/ListaAtencao.tsx:128` (14,5); `src/paineis/MoldeDePainel.tsx:159` e `:247` (15), `:258` (27); `src/design/CartaoNumero.tsx:165` (22); `src/casca/TrilhoLateral.tsx:122` (11). A origem dos textos de 10 e 17 px não foi rastreada por mim.
- **De → para:** 21 tamanhos → 12 · 14 · 16 · 18 · 24 · 28 (número).
- **Aceite:** o histograma de `font-size` computado de qualquer painel tem no máximo 6 valores, todos da lista.

### T-06 — Menu lateral esconde 4 painéis a 768 px de altura
- **Problema:** a área de itens tem 455 px para 668 px de conteúdo e rola por dentro sem nenhum sinal; o rodapé (Administração, "Conectado como", Sair) ocupa o resto.
- **O que o usuário percebe:** acha que o sistema tem 9 painéis; em Sistemas, Pessoas, Sentinela e Visão o item marcado some.
- **Evidência:** `CAP/painel-sistemas__sem-dado__1366__escuro--dobra.png`, `CAP/administracao-previa__unico__1366__claro--dobra.png` · 8 de 13 itens inteiros à vista (`percurso.json` → `a.exemplo.menuCabeSemRolar`) · `src/casca/TrilhoLateral.tsx:36` (itens de 40 px abaixo de 960 de altura), `:106` (`overflow-y-auto`), `:150-177` (rodapé).
- **De → para:** itens de 40 px + cartão de usuário de 56 px → itens de 32 px e usuário em uma linha; item ativo rolado para a vista ao abrir.
- **Aceite:** a 1366×768 os 13 painéis ficam à vista sem rolar o menu; se rolar, o item ativo está sempre visível.

### T-07 — Seletores de empresa e período cortados no topo ("Todas …", "Est…")
- **Problema:** a 1366, com a chave "dados de exemplo" no topo, os seletores encolhem para 133 e 107 px e o texto é cortado.
- **O que o usuário percebe:** não consegue ler qual empresa e qual período está vendo — a informação que dá sentido a todos os números.
- **Evidência:** `CAP/var-alertas-abertos--visao-geral__1366__claro--dobra.png`, `CAP/per-c-periodo-trimestre-1366.png`; a 1920 com migalhas: `CAP/var-migalhas-setor-pessoa--comercial__1920__escuro--dobra.png` ("To…", "Est…") · sem a chave: 201 e 163 px (cabe); com a chave: 132–133 e 107–108 px · `src/casca/Topo.tsx:96` (linha única de 70 px), `:105-107`, `:122-128` (pílula de estado e busca de 204 px disputam a largura); `src/design/Seletor.tsx:29` (`truncate`); `src/exemplo/ChaveDeExemplo.tsx:24`.
- **De → para:** todos encolhem por igual → seletores com largura do próprio texto garantida; abaixo de 1500 px a pílula "dados: aguardando implantação" vira ícone com dica e a busca vira botão.
- **Aceite:** a 1366 com a chave visível, lê-se "Todas as empresas" e "Este trimestre" por inteiro.

### T-08 — Migalhas de setor e pessoa estouram o topo
- **Problema:** com setor e pessoa no recorte, a migalha quebra em linhas dentro de uma barra de 70 px.
- **O que o usuário percebe:** a 1366 os seletores viram ícones sem texto, "Vendas Corporativas" aparece cortado no alto e "Maria Aparecida de Souza" cai por cima do cartão do painel; a 1920 a migalha ocupa duas linhas tortas.
- **Evidência:** `CAP/var-migalhas-setor-pessoa--comercial__1366__claro--dobra.png`, `CAP/var-migalhas-setor-pessoa--comercial__1920__escuro--dobra.png` (visto na imagem; não há medida por script) · `src/casca/Topo.tsx:108-110`, `src/design/MigalhasNivel.tsx:22` (`flex flex-wrap`).
- **De → para:** migalha dentro da linha dos seletores → faixa própria logo abaixo do topo, uma linha, com reticências e dica.
- **Aceite:** com `?setor=…&pessoa=…` a 1366, nenhum texto do topo fica fora da barra e os dois seletores mostram o texto.

### T-09 — "Como está cada área" estoura as células a 1366 (Visão geral)
- **Problema:** a grade de áreas escolhe 4 colunas pela largura da janela, mas o cartão tem ≈ 354 px.
- **O que o usuário percebe:** os quadradinhos das áreas encostam e passam uns sobre os outros; os nomes quebram em 2 linhas ou são cortados sem dica.
- **Evidência:** `CAP/painel-visao-geral__exemplo__1366__claro--inteira.png` · links 6,5 a 16,5 px mais largos que a sua célula; 12 nomes em 2 linhas (células de 135–152 px) · `src/paineis/CapaDaVisaoGeral.tsx:84` (`lg:grid-cols-4` pela janela), `:90`.
- **De → para:** colunas pela largura da janela → pela largura do cartão (2 colunas até 420 px, 3 acima).
- **Aceite:** nenhum link de área maior que a sua célula a 1366 e 1920; nomes em 1 linha.

### T-10 — "Precisa da sua atenção" está 2,1 dobras abaixo e não leva a lugar nenhum
- **Problema:** a resposta da pergunta do diretor ("o que precisa de mim agora?") começa em y=1644; os itens são texto, sem destino.
- **O que o usuário percebe:** abre o sistema e não vê o que precisa de atenção; quando acha, lê 4–5 linhas apertadas por item e não tem onde clicar.
- **Evidência:** `CAP/per-a-visao-geral-exemplo-1366.png`, `CAP/painel-visao-geral__exemplo__1366__claro--inteira.png` · título em y=1644 (768 por dobra); 4 itens, 0 com link; cartão de ≈ 290 px de largura · `src/paineis/MoldeDePainel.tsx:314-321` (linha do meio, depois dos números), `src/design/ListaAtencao.tsx:128` (título sem corte), `:134` (pílula da área só em tela larga).
- **De → para:** terceira fileira → primeiro bloco da Visão geral, em largura inteira; cada item abre o painel da área.
- **Aceite:** a 1366×768 o título "Precisa da sua atenção" está em y ≤ 200 e todo item tem destino clicável.

### T-11 — Sino contradiz a página
- **Problema:** o sino não mostra contagem e, com dados de exemplo, abre "nenhum alerta está ativo" enquanto a página mostra "4 precisam de ação".
- **O que o usuário percebe:** dois lugares do mesmo sistema dizendo coisas opostas; o quadro não fecha ao clicar fora.
- **Evidência:** `CAP/var-alertas-abertos--visao-geral__1366__claro--dobra.png`, `CAP/per-f-alertas-abertos-exemplo-1366.png` · `percurso.json` → `f` (texto do quadro, `cliqueForaFecha: false`, `escFechaComFocoForaDoBotao: false`) · `src/casca/Topo.tsx:164` (Esc só no próprio bloco), `:172-183` (texto fixo).
- **De → para:** quadro com texto fixo → mesma lista e mesma contagem de "Precisa da sua atenção"; número no sino; fecha com clique fora e Esc.
- **Aceite:** a contagem do sino é igual à da lista; clicar fora fecha.

### T-12 — Gaveta de detalhe não mostra o número que foi clicado
- **Problema:** no modo de exemplo o cartão mostra valor, meta e gráfico; a gaveta do mesmo número mostra "aguardando implantação".
- **O que o usuário percebe:** clica em "9 ordens em risco" e o detalhe responde que o número não existe.
- **Evidência:** `CAP/var-gaveta--gravacao-exemplo__1366__escuro--dobra.png`, `CAP/per-d-gaveta-aberta-1366.png` · `percurso.json` → `d.gaveta.mostraOValor: false`; gaveta de 576 px (42% da janela), 502 px de conteúdo · `src/paineis/MoldeDePainel.tsx:375-390` (só definição, estado vazio e ficha).
- **De → para:** definição + estado vazio → valor, comparação, meta e gráfico do cartão no alto da gaveta; definição e fontes embaixo.
- **Aceite:** com exemplo ligado, o valor do cartão e o da gaveta são o mesmo texto.

### T-13 — Período: sem retorno ao trocar e perdido ao mudar de painel
- **Problema:** trocar o período só muda a URL e o seletor (cortado); menu e busca abrem o outro painel sem o período.
- **O que o usuário percebe:** escolhe "Este trimestre", nada na tela confirma; vai ao Comercial e está de volta em "Este mês" sem aviso.
- **Evidência:** `CAP/per-c-periodo-trimestre-1366.png` · `percurso.json` → `c` (`urlDepoisDeIrAOutroPainelPeloMenu: /painel/comercial`, `periodoSobreviveATrocaDePainel: false`, `ondeATelaDizOPeriodo`: só o seletor) · `src/casca/TrilhoLateral.tsx:42`, `src/casca/Topo.tsx:84`.
- **De → para:** destino fixo `/painel/<nome>` → destino com o recorte atual; período escrito por extenso junto ao título do painel.
- **Aceite:** depois de escolher "Este trimestre" e clicar em outro painel, a URL tem `periodo=este-trimestre` e a tela escreve "Este trimestre".

### T-14 — Busca sem resultado fica muda
- **Problema:** digitar algo que não é nome de painel e apertar Enter não faz nada e não diz nada.
- **O que o usuário percebe:** digita "faturamento", aperta Enter, a tela não muda; conclui que a busca está quebrada.
- **Evidência:** `CAP/per-e-busca-sem-resultado-1366.png` · `percurso.json` → `e.buscaSemResultado` (URL igual, nenhuma mensagem) · `src/casca/Topo.tsx:78-85`.
- **De → para:** silêncio → frase "nenhum painel com esse nome" sob o campo; em etapa própria, a busca também acha indicador.
- **Aceite:** Enter sem correspondência mostra a frase (anunciada como status) e mantém o foco no campo.

### T-15 — Aba do navegador sempre "Promo 360"
- **Problema:** o título do documento não muda com a rota.
- **O que o usuário percebe:** com três painéis abertos em abas, todas se chamam "Promo 360"; o histórico do navegador também.
- **Evidência:** campo `navegacao.tituloDaAba` = "Promo 360" nas 234 medidas · `index.html:7`; nenhuma atribuição a `document.title` em `src/`.
- **De → para:** "Promo 360" → "Financeiro · Promo 360".
- **Aceite:** `document.title` contém o nome da página em todas as rotas.

### T-16 — Títulos de cartão em 2 e 3 linhas desalinham os valores
- **Problema:** título de 18 px em colunas de 244–276 px quebra em 2–3 linhas; o cartão vizinho tem 1 linha.
- **O que o usuário percebe:** os números da mesma fileira ficam em alturas diferentes; o olho não corre em linha reta.
- **Evidência:** `CAP/per-e-busca-sem-resultado-1366.png` (segunda fileira: valores em y≈693 e y≈706), `CAP/painel-gravacao__exemplo__1366__claro--dobra.png` · a 1366, tema claro: 77 títulos em 2 linhas e 7 em 3; a 1920: 29 em 2 linhas · `src/design/CartaoNumero.tsx:116` (18 px), `:123` e `:129` (`line-clamp-2`).
- **De → para:** título de 18 px com altura livre → 16 px com altura reservada fixa (2 linhas) ou 1 linha com reticências e dica.
- **Aceite:** em cada fileira de cartões, o valor de todos começa no mesmo y.

### T-17 — Legenda do cartão cortada sem dica
- **Problema:** a legenda corta em 2 linhas com reticências e não tem `title`.
- **O que o usuário percebe:** a explicação do número termina em "…" e não há como ler o resto ali.
- **Evidência:** `CAP/per-e-busca-sem-resultado-1366.png` ("…e o mais antigo em…") · 25 legendas cortadas sem dica a 1366 (tema claro); 2 a 1920 · `src/design/CartaoNumero.tsx:180`.
- **De → para:** corte seco → mesma frase inteira na dica e na gaveta; legenda escrita para caber em 2 linhas de 280 px.
- **Aceite:** nenhum texto com reticências sem `title` (contador "texto cortado sem dica" = 0).

### T-18 — Título de grupo do menu cortado: "PESSOAS E MONITORAM…"
- **Problema:** o rótulo precisa de 191 px e tem 172; corta sem dica.
- **O que o usuário percebe:** um título de seção pela metade no menu, em toda tela, a 1366.
- **Evidência:** `CAP/painel-gravacao__exemplo__1366__claro--dobra.png` · 191 > 172 px em todas as telas com casca a 1366 · `src/casca/TrilhoLateral.tsx:122` (`truncate`, 11 px, espaçamento de 0,08 em), `src/design/tokens.css:55`.
- **De → para:** "Pessoas e monitoramento" com letras espaçadas → rótulo mais curto ou espaçamento menor.
- **Aceite:** a 1366 o rótulo cabe inteiro (`scrollWidth <= clientWidth`).

### T-19 — "Indicadores por pergunta": botões em 3–5 linhas e fileiras desiguais
- **Problema:** a pergunta de 15 px divide a linha com a marca "EXEMPLO" e o contador; em meia largura quebra em 3 a 5 linhas, e a grade alinha pelo topo.
- **O que o usuário percebe:** uma lista de perguntas com alturas diferentes lado a lado; difícil de varrer.
- **Evidência:** `CAP/var-familia-aberta--gravacao-exemplo__1366__claro--dobra.png` (pé da imagem) · a 1366, tema claro: 122 botões em 3 linhas, 43 em 4, 5 em 5; diferença de altura na mesma fileira de até 21 px em todas as páginas de painel · `src/paineis/MoldeDePainel.tsx:156`, `:159`, `:331` (`items-start`).
- **De → para:** duas colunas de botões altos → uma coluna em largura inteira, 1 linha por pergunta (contador à direita).
- **Aceite:** toda pergunta em 1 linha a 1366; fileiras com a mesma altura.

### T-20 — Bloco vazio em "Saúde das fontes"
- **Problema:** o cartão lista 6 fontes e "e mais N"; a fileira é esticada pelo vizinho mais alto e o rodapé é empurrado para baixo.
- **O que o usuário percebe:** um buraco branco de 54 a 144 px no meio do cartão.
- **Evidência:** `CAP/painel-visao-geral__exemplo__1366__claro--inteira.png` · 144 px vazios num cartão de 364 × 518 (41% da altura) na Visão geral; 54 px na Gravação · `src/paineis/BlocosDoPainel.tsx:153` (teto de 6), `:188` (`mt-auto`), `src/design/tokens.css:635`.
- **De → para:** teto fixo de 6 → mostrar todas as fontes enquanto houver altura; ou fileira com a altura do conteúdo.
- **Aceite:** nenhum cartão com bloco interno vazio de 32 px ou mais (contador de vazios = 0 nessa fileira).

### T-21 — "Ver todos os 6 números" deixa um cartão sozinho na fileira
- **Problema:** mostram-se 5 e esconde-se 1; ao abrir, o 6º ocupa uma de três colunas.
- **O que o usuário percebe:** um clique para ver um único cartão a mais, com dois terços da fileira vazios.
- **Evidência:** `CAP/var-ver-todos--visao-geral__1366__escuro--dobra.png` · vazio de ≈ 730 × 335 px (lido na captura) · `src/paineis/textos.ts:2` (`MAXIMO_DE_ENTRADA = 5`), `src/paineis/MoldeDePainel.tsx:292-306`.
- **De → para:** 2 + 3 + 1 escondido → 6 cartões sempre à vista em 2 fileiras de 3 (ou 1 fileira de 6 a 1920), sem botão.
- **Aceite:** nenhuma fileira de cartões com célula vazia; botão "ver todos" só existe acima de 6.

### T-22 — Valor longo passa por cima da meta
- **Problema:** o valor não encolhe, não quebra para baixo e não corta: quando não cabe, desenha por cima da coluna "Meta".
- **O que o usuário percebe:** dois números embaralhados, ilegíveis.
- **Evidência:** `CAP/ext-valor-9-digitos--visao-geral__1366__claro--dobra.png` · "R$ 123.456.789,00" precisa de 222 px; tem 19 px a 1366 e 151 px a 1920 (conteúdo extremo injetado; hoje o formato abrevia em "mi") · `src/design/CartaoNumero.tsx:51`, `:147` (coluna do valor pode encolher), `:157` (coluna da meta não encolhe).
- **De → para:** sobreposição → meta desce para baixo do valor quando a largura não dá.
- **Aceite:** com o valor "R$ 123.456.789,00" injetado, os retângulos do valor e da meta não se cruzam a 1366 e 1920.

### T-23 — Palavra longa sem espaço estoura o cartão
- **Problema:** título sem ponto de quebra sai do cartão.
- **O que o usuário percebe:** um nome (código de produto, e-mail, razão social colada) atravessando o cartão vizinho e a borda da tela.
- **Evidência:** `CAP/ext-nome80-sem-espaco--gravacao__1366__claro--dobra.png` · 824 px de texto; sai 545 px do cartão e 220 px da janela a 1366 · `src/design/CartaoNumero.tsx:116-129` (sem quebra de palavra); o mesmo no título do painel, `src/paineis/MoldeDePainel.tsx:244`.
- **De → para:** sem regra → quebra em qualquer ponto (`overflow-wrap: anywhere`) dentro do corte de 2 linhas.
- **Aceite:** com uma palavra de 80 letras injetada, nenhum texto passa do retângulo do seu cartão.

### T-24 — "Alertas previstos" abre a lista inteira: páginas de até 14,8 dobras
- **Problema:** a última seção de cada painel mostra todos os alertas previstos, abertos.
- **O que o usuário percebe:** uma página sem fim; a barra de rolagem minúscula faz parecer que há muito mais dado do que há.
- **Evidência:** `CAP/painel-financeiro__exemplo__1366__escuro--inteira.png` · Visão 11 348 px (14,8 dobras), Sentinela 5 384, Pessoas 5 334 (um bloco de 2 862 px), Financeiro 4 268 (26 alertas, bloco de 2 206 px) · `src/paineis/MoldeDePainel.tsx:345-372`.
- **De → para:** lista aberta → grupos fechados com contagem; abre ao clicar.
- **Aceite:** com tudo fechado, nenhuma página de painel passa de 3 dobras a 1366×768.

### T-25 — Halo do emblema cortado pela borda do cartão
- **Problema:** os anéis decorativos do emblema passam do cartão e são cortados em linha reta no alto e à direita.
- **O que o usuário percebe:** um círculo "mordido" no canto do primeiro cartão.
- **Evidência:** `CAP/painel-visao-geral__exemplo__1366__claro--dobra.png` · conteúdo 493 px num cartão de 484 px, nos 13 painéis, a 1366 e 1920 · `src/design/tokens.css:465-473`, `src/paineis/MoldeDePainel.tsx:232-236`.
- **De → para:** resolvido junto com T-02 (emblema sai); se ficar, halo inteiro dentro do cartão.
- **Aceite:** o cartão de cabeçalho não aparece na lista de "cortado sem aviso".

### T-26 — Disco de ícone de 34–36 px ao lado de texto de 12–18 px
- **Problema:** todo título de cartão e toda linha de lista leva um disco de 36 px; o briefing pede ícone de 16–20 px ao lado de texto.
- **O que o usuário percebe:** os ícones pesam mais que as palavras; a tela fica cheia de bolinhas.
- **Evidência:** tabela "Ícone maior que o texto ao lado" (seção 3) · a 1366, tema claro: 226 discos de 36 px ao lado de 18 px (2,0×), 180 ao lado de 15 px (2,4×), 96 ao lado de 14,5 px (2,5×), 55 ao lado de 12 px (2,8–3,0×); ícones do topo com 24 px · `src/design/ChipDeIcone.tsx:7-9`, `src/design/CartaoNumero.tsx:114`, `src/casca/Topo.tsx:57`.
- **De → para:** disco 36 / desenho 22 → ícone de 18–20 px sem disco nas linhas de lista; disco só no título de seção.
- **Aceite:** caixa do ícone ≤ 1,5 × o tamanho do texto vizinho em listas e títulos de cartão; topo com 20 px.

### T-27 — Tabela de indicadores: linhas de 99 px dentro de uma caixa que rola
- **Problema:** cada linha traz nome + descrição de 3 linhas; a tabela fica numa caixa de 512 px com rolagem própria dentro da página.
- **O que o usuário percebe:** vê 5 de 7 indicadores, rola a caixa e a página ao mesmo tempo; "[SUA META]" repetido em toda linha; coluna "Mediana" vazia.
- **Evidência:** `CAP/var-familia-aberta--gravacao-exemplo__1366__claro--dobra.png`, `CAP/per-d-tabela-aberta-1366.png` · linhas de 98–115 px; 7 linhas; tabela de 1098 px sem rolagem horizontal (`percurso.json` → `d.tabela`) · `src/design/TabelaIndicadores.tsx:98` (`max-h-[32rem] overflow-auto`), `:128`.
- **De → para:** linha de 99 px → até 48 px (descrição vai para a dica e a gaveta); sem altura máxima até 12 linhas.
- **Aceite:** uma família de 7 indicadores aparece inteira a 1366×768 sem rolar a caixa.

### T-28 — Administração: coluna estreita e metade da tela vazia
- **Problema:** a página é uma coluna de 768 px encostada à esquerda, só com texto.
- **O que o usuário percebe:** a 1920, um bloco de texto à esquerda e 800 px de nada à direita; os seletores do topo continuam ali sem servir para essa tela.
- **Evidência:** `CAP/administracao-injetada__unico__1920__claro--dobra.png`, `CAP/administracao-injetada__unico__1366__claro--dobra.png` · conteúdo com 768 px = 40% da janela a 1920 (56% a 1366); ≈ 290 px vazios abaixo a 1920 · `src/administracao/Administracao.tsx:33` (`max-w-3xl`), `:35`.
- **De → para:** uma coluna → os dois cartões lado a lado na largura do conteúdo; seletores de recorte ocultos nessa rota.
- **Aceite:** a 1920 a largura útil é 80% ou mais da área de conteúdo.

### T-29 — Entrada: cartão pequeno e vãos na metade esquerda (1920)
- **Problema:** o cartão de entrada tem 384 px numa metade de ≈ 1030 px; a metade esquerda tem a chamada no meio, três miniaturas de gráfico sem dado no pé e dois vãos entre elas.
- **O que o usuário percebe:** muito espaço parado; as miniaturas tracejadas parecem conteúdo que não carregou.
- **Evidência:** `CAP/entrar__ambiente-de-mentira__1920__claro--dobra.png`, `CAP/entrar__ambiente-de-mentira__1920__escuro--dobra.png` · cartão de 384 × 438 px = 20% da largura da janela; vãos de ≈ 235 px acima da chamada e entre a lista e as miniaturas (lidos na captura) · `src/casca/MolduraDaEntrada.tsx:21`, `:28`; `src/auth/Entrar.tsx:243` (`max-w-sm`).
- **De → para:** blocos espalhados na altura → chamada, lista e miniaturas agrupadas no centro vertical; cartão com 420–440 px.
- **Aceite:** a 1920×1080 nenhum vão vertical entre blocos da metade esquerda passa de 64 px.

### T-30 — Entrada sem título e com links de 16 px de altura
- **Problema:** `/entrar` não tem título de página; os títulos das telas vizinhas têm 14 e 16 px; os links de ação são texto de 12 px.
- **O que o usuário percebe:** "Esqueci a senha / primeiro acesso" — o caminho de quem nunca entrou — é a menor coisa do cartão.
- **Evidência:** `CAP/entrar__ambiente-de-mentira__1366__claro--dobra.png`, `CAP/definir-senha__ambiente-de-mentira__1366__claro--dobra.png` · `percurso.json` → `g.estrutura` (`h1: []`; botão de 16 px de altura); alvos de 197×16 e 16 px de altura · `src/auth/Entrar.tsx:65`, `src/auth/DefinirSenha.tsx:248`, `src/auth/PerdiAutenticador.tsx:32` e `:58`.
- **De → para:** link de 12 px → botão leve de 14 px com 32 px de altura; título "Entrar" de 20 px no cartão.
- **Aceite:** todo alvo da entrada com 24 px ou mais de altura; um h1 por tela, mesmo tamanho nas três.

### T-31 — Lista do seletor é a nativa do sistema
- **Problema:** o seletor fechado é uma pílula desenhada; aberto, é a lista do sistema operacional.
- **O que o usuário percebe:** uma caixinha branca com realce azul e outra letra no meio da tela; no tema escuro o contraste com o resto é maior ainda.
- **Evidência:** `CAP/var-seletor-periodo-aberto--comercial__1366__claro--dobra.png` (tema escuro: capturado, não olhado) · `src/design/Seletor.tsx:29` (`select` nativo).
- **De → para:** decisão de produto: manter o nativo (mais simples e acessível) ou trocar por lista própria no padrão do quadro de alertas.
- **Aceite:** se trocar, a lista aberta usa as cores e a letra do tema nos dois temas e continua operável por teclado.

### T-32 — "Aguardando implantação" três vezes nos primeiros 140 px
- **Problema:** a 1920 o mesmo estado aparece na nota do seletor de empresa, na pílula do topo e na pílula do cabeçalho; sem dado, repete em cada cartão.
- **O que o usuário percebe:** a tela repete o aviso em vez de mostrar conteúdo.
- **Evidência:** `CAP/painel-visao-geral__exemplo__1920__escuro--dobra.png`, `CAP/painel-visao-geral__sem-dado__1366__claro--dobra.png` · `src/design/Seletor.tsx:42`, `src/casca/Topo.tsx:122-124`, `src/paineis/MoldeDePainel.tsx:241`.
- **De → para:** três avisos → um só, no topo; os cartões sem dado mostram o que virá, sem repetir a frase.
- **Aceite:** a frase aparece no máximo 1 vez na primeira dobra com dados de exemplo.

### T-33 — Hora da pílula de semáforo abaixo do contraste mínimo
- **Problema:** a hora ("· há 4 h") usa 80% de opacidade sobre fundo colorido.
- **O que o usuário percebe:** o texto mais miúdo da pílula quase some no verde e no âmbar.
- **Evidência:** `CAP/catalogo-componentes__unico__1366__claro--inteira.png` (medido; trecho não olhado de perto) · 3,87:1 (verde), 4,18:1 (âmbar), 4,47:1 (vermelho) para 12 px; mínimo 4,5:1 · `src/design/Semaforo.tsx:47` (`opacity-80`).
- **De → para:** 80% de opacidade → cor cheia do texto da pílula.
- **Aceite:** os três pares com 4,5:1 ou mais no tema claro.

### T-34 — Teclado: 24 Tabs até o primeiro número
- **Problema:** não há atalho para pular o menu e o topo.
- **O que o usuário percebe:** quem navega por teclado atravessa 13 painéis e 7 controles antes de chegar ao conteúdo, em toda página.
- **Evidência:** `percurso.json` → `e.tabsAteOPrimeiroNumero: 24`, `e.haLinkPularParaOConteudo: false` · `src/casca/Casca.tsx:53-73`.
- **De → para:** nada → link "pular para o conteúdo" visível ao receber foco, primeiro elemento da página.
- **Aceite:** 1 Tab + Enter leva o foco ao conteúdo principal.

### T-35 — Sem dado: "Precisa da sua atenção" e "Jornada do pedido" ficam quase vazios (Visão geral)
- **Problema:** no estado real de hoje (nenhuma fonte ligada) os dois blocos mantêm a altura de quando têm conteúdo e mostram só o título e uma frase.
- **O que o usuário percebe:** dois retângulos brancos grandes no meio da página principal.
- **Evidência:** `CAP/painel-visao-geral__sem-dado__1366__escuro--inteira.png` · "Precisa da sua atenção": cartão de 354 × 401 px com 259 px vazios (77% da altura) a 1366 e 86% a 1920; "Jornada do pedido": 1100 × 236 px com 125 px vazios (67%) · `src/paineis/MoldeDePainel.tsx:314-321`, `src/paineis/CapaDaVisaoGeral.tsx:113-127`, `src/design/tokens.css:635` (altura mínima da fileira).
- **De → para:** altura mínima fixa → no estado sem dado o bloco tem a altura do conteúdo (título, o que vai aparecer ali e de qual sistema vem).
- **Aceite:** com tudo "aguardando implantação", nenhum cartão da Visão geral tem bloco vazio de 32 px ou mais.
