# Plano de refinamento de design — Promo 360

TOTAL REAL: 115

São 115 etapas reais, não 150. Os 107 achados das partes (32 de escala e tokens, 40 de componentes e estados, 35 de tela) e os fatos da fase 0 descrevem em boa parte os mesmos defeitos por ângulos diferentes: o que foi visto no código e também na tela virou uma etapa só, citando as duas evidências. Onze mudanças de estrutura ou fluxo ficaram em "Propostas além do refinamento", sete itens que não são de desenho ficaram em "Fora de escopo" (entre eles A-23 e A-24, que pediam remover tokens ainda não ligados). Não foi criada etapa sem evidência para completar o número.

**Como ler.** As etapas estão na ordem de execução (E001 primeiro). Dentro de cada onda a ordem é: dependência, peso da tela na fase 0 (telas de uso diário antes) e impacto ÷ esforço. Cada etapa pode ser mergeada sozinha, salvo quando declara "Depende de". Todas as linhas `arquivo:linha` foram conferidas contra o código do commit `8848389` (depois da entrada do motor de indicadores). `CAP/` é a pasta de capturas `/home/joaquim_ataides/projetos/_tmp/claude/promo360-auditoria/telas/capturas/` (fora do repositório); `percurso.json` fica na pasta acima dela. As capturas e medidas de tela são do commit anterior ao motor: valem para o desenho, que o motor não alterou nesses pontos, mas não foram refeitas. "NÃO VERIFICADO VISUALMENTE" marca a etapa vista só no código. Siglas: A-nn = `_partes/inventario-escala-tokens.md`; B-nn = `_partes/inventario-componentes-estados.md`; T-nn = `_partes/telas-renderizadas.md`. Os tokens e limites citados em "Mudança" e "Aceite" estão em `PADRAO-ALVO.md`. Impacto: A alto, M médio, B baixo · Esforço: P pequeno, M médio, G grande · Risco: A alto, M médio, B baixo.

## Fechamento (25/12/2026)

As 115 etapas estão no código. Conferência: `npm run design:conferir` (nenhum valor solto nas telas), `npm run telas:medir` (108 telas em 375, 1366, 1440 e 1920 px, com e sem dados de exemplo), testes por comportamento e leitura das imagens, inclusive da Administração com banco descartável. O que ficou diferente do texto da etapa:

- **E005:** as migalhas de setor e pessoa saíram do topo quando os filtros entraram; o corte com dica foi aplicado na linha dos filtros, onde elas estão hoje.
- **E056:** a tabela alinha as linhas pelo meio, e valor e meta não quebram linha, para caber em 56 px.
- **E070:** a Administração virou oito telas depois do plano; usa a largura inteira do conteúdo (margens iguais) e o cartão padrão.
- **E075:** quando ainda falta o autenticador, o aviso diz "Senha salva. Falta só a segunda etapa.".
- **E080:** "Tentar de novo" redesenha a tela sem recarregar o navegador.
- **E096:** no lugar de rolar de lado, os controles do topo quebram linha abaixo de 768 px.
- **E099, E100, E104:** as frases proibidas só restam em comentários de código e na declaração das variáveis de ambiente.
- **E102:** o texto da ficha continua com o marcador original no banco (é a chave que liga a meta ao resultado); a tela o troca por "meta a definir" e "valor a informar".
- **E060 e E112:** com os dados de exemplo ligados, a faixa do pé ocupa 44 px e o menu rola; o limite de não rolar vale para o estado real.

## Índice por onda

| Onda | Quantidade | Etapas |
|---|---|---|
| 1 Quebras de design | 9 | E001–E009 |
| 2 Fundação | 19 | E010–E028 |
| 3 Fontes e proporções globais | 9 | E029–E037 |
| 4 Componentes base | 19 | E038–E056 |
| 5 Telas das tarefas frequentes | 13 | E057–E069 |
| 6 Demais telas | 3 | E070–E072 |
| 7 Estados e retorno | 11 | E073–E083 |
| 8 Navegação e acessibilidade | 12 | E084–E095 |
| 9 Responsivo, textos e formatos | 12 | E096–E107 |
| 10 Blindagem | 8 | E108–E115 |
| **Total** | **115** | |

## As 15 primeiras se só der para fazer 15

Escolhidas por efeito na leitura dos números nas telas de uso diário; as dependências entre elas estão todas dentro da lista.

- **E001 — Mostrar por inteiro a empresa e o período no topo a 1366 px.** Sem ler empresa e período, nenhum número da tela tem sentido; é uma troca de classes.
- **E002 — Impedir que o valor longo passe por cima da meta no cartão de número.** Dois números sobrepostos no cartão principal é o defeito mais grave de leitura; correção pequena.
- **E003 — Quebrar palavra longa no título do cartão e no título do painel.** Um nome longo hoje atravessa a tela; a correção vale para todo cartão.
- **E004 — Fazer a grade "Como está cada área" seguir a largura do cartão.** Conserta a página principal (Visão geral) a 1366, a largura mais comum.
- **E010 — Baixar o token do título de página de 34 px para 24 px.** Um token muda o título dos 13 painéis de 34 para 24 px.
- **E012 — Criar o papel de texto "subtítulo" de 16 px.** Base do título de cartão em 16 px; sem ela a fileira não baixa.
- **E020 — Criar a cor semântica "barra" para o preenchimento sobre a trilha.** Barra de progresso com contraste 1,25:1 no tema claro: é a leitura de meta.
- **E029 — Usar um só estilo de título em todas as páginas de trabalho.** O mesmo painel deixa de mudar o tamanho do título conforme o estado.
- **E054 — Fixar o título do cartão de número em 16 px com duas linhas reservadas.** Alinha os valores de cada fileira; é o que faz o painel "correr em linha reta".
- **E057 — Pôr as três contagens do cabeçalho do painel em uma linha.** Tira "6 · 6 · 11" do lugar de destaque do painel.
- **E058 — Reduzir a altura do cartão de cabeçalho do painel.** Devolve à dobra o espaço que o cabeçalho ocupa (21–26% hoje).
- **E059 — Baixar as alturas das fileiras de cartões para os números caberem na dobra.** Põe os cinco valores de número na primeira dobra a 1366×768.
- **E060 — Fazer os 13 painéis caberem no menu a 768 px de altura.** Hoje 4 dos 13 painéis ficam escondidos no menu a 768 px de altura.
- **E073 — Mostrar na gaveta o valor do número que foi clicado.** O detalhe deixa de negar o número que acabou de ser clicado.
- **E084 — Manter empresa e período ao trocar de painel.** O período escolhido deixa de se perder a cada troca de painel.

## Etapas

## Onda 1 Quebras de design

### E001 — Mostrar por inteiro a empresa e o período no topo a 1366 px
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** Com a chave de exemplo à vista, os seletores encolhem para 133 e 107 px e o texto é cortado ("Todas …", "Est…"): o grupo do recorte pode encolher e o `select` tem `truncate`.
- **Usuário percebe:** Não consegue ler de qual empresa e de qual período são os números da tela.
- **Evidência:** src/casca/Topo.tsx:105 (grupo com `min-w-0`), src/design/Seletor.tsx:29 (`truncate`), src/casca/Topo.tsx:123 (pílula de estado disputa a largura); achado T-07: CAP/var-alertas-abertos--visao-geral__1366__claro--dobra.png, CAP/per-c-periodo-trimestre-1366.png (sem a chave 201 e 163 px; com a chave 132–133 e 107–108 px)
- **Mudança:** no grupo do recorte, `min-w-0` → `shrink-0`; no `select`, tirar `truncate` e `max-w-full`; na pílula "dados: aguardando implantação" do topo, o texto passa a `hidden min-[1500px]:inline` e ficam o ícone e o `title` com a frase inteira.
- **Arquivos:** src/casca/Topo.tsx, src/design/Seletor.tsx
- **Aceite:** a 1366×768 com a chave de exemplo ligada, os dois `select` têm `scrollWidth <= clientWidth` e mostram "Todas as empresas" e "Este trimestre"; `grep -c "truncate" src/design/Seletor.tsx` = 0.
- **Impacto:** A · **Esforço:** P · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E002 — Impedir que o valor longo passe por cima da meta no cartão de número
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** A coluna da meta não encolhe e a linha não quebra: quando o valor não cabe, é desenhado por cima da coluna "Meta".
- **Usuário percebe:** Dois números embaralhados, ilegíveis, no cartão mais importante do painel.
- **Evidência:** src/design/CartaoNumero.tsx:146 (linha sem quebra), src/design/CartaoNumero.tsx:157 (meta não encolhe); achado T-22: CAP/ext-valor-9-digitos--visao-geral__1366__claro--dobra.png ("R$ 123.456.789,00" precisa de 222 px; tem 19 px a 1366 e 151 px a 1920; conteúdo extremo injetado)
- **Mudança:** linha do valor: `flex items-start justify-between gap-4` → `flex flex-wrap items-start justify-between gap-x-4 gap-y-2`; coluna do valor: `min-w-0` → `min-w-fit`. A meta desce para a linha de baixo quando a largura não dá.
- **Arquivos:** src/design/CartaoNumero.tsx
- **Aceite:** com o valor "R$ 123.456.789,00" injetado, os retângulos (`getBoundingClientRect`) de `[data-valor]` e `[data-meta]` não se cruzam a 1366 e a 1920; teste de componente cobre o caso.
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E003 — Quebrar palavra longa no título do cartão e no título do painel
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** Título sem ponto de quebra (código, e-mail, razão social colada) sai do cartão; o título do painel não tem corte nem dica.
- **Usuário percebe:** Um nome atravessa o cartão vizinho e a borda da tela.
- **Evidência:** src/design/CartaoNumero.tsx:123 e src/design/CartaoNumero.tsx:129 (`line-clamp-2` sem quebra de palavra), src/paineis/MoldeDePainel.tsx:265 (h1 sem corte); achado T-23: CAP/ext-nome80-sem-espaco--gravacao__1366__claro--dobra.png (824 px de texto; sai 545 px do cartão e 220 px da janela a 1366)
- **Mudança:** nos dois `span[data-rotulo]`: `line-clamp-2` → `line-clamp-2 [overflow-wrap:anywhere]`; no h1 do painel: acrescentar `line-clamp-2 [overflow-wrap:anywhere]` e `title={ficha.nome}`.
- **Arquivos:** src/design/CartaoNumero.tsx, src/paineis/MoldeDePainel.tsx
- **Aceite:** com uma palavra de 80 letras injetada no nome do indicador e no nome do painel, nenhum texto passa do retângulo do seu cartão a 1366 (`right` do texto ≤ `right` do cartão).
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E004 — Fazer a grade "Como está cada área" seguir a largura do cartão
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** A grade escolhe 4 colunas pela largura da janela (`lg:`), mas o cartão tem ≈ 354 px: os links ficam 6,5 a 16,5 px mais largos que a célula.
- **Usuário percebe:** Os quadradinhos das áreas encostam e passam uns sobre os outros na página principal.
- **Evidência:** src/paineis/CapaDaVisaoGeral.tsx:87 (colunas pela janela), src/paineis/CapaDaVisaoGeral.tsx:93; achado T-09: CAP/painel-visao-geral__exemplo__1366__claro--inteira.png (12 nomes em 2 linhas em células de 135–152 px)
- **Mudança:** no cartão das áreas, acrescentar `[container-type:inline-size]`; na lista: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4` → `grid-cols-2 [@container(min-width:420px)]:grid-cols-3`.
- **Arquivos:** src/paineis/CapaDaVisaoGeral.tsx
- **Aceite:** a 1366 e a 1920, para todo `a` dentro de `[data-areas]`: largura do link ≤ largura da sua célula (`li`); nenhuma sobreposição entre links vizinhos.
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E005 — Manter as migalhas de setor e pessoa em uma linha dentro do topo
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** Com setor e pessoa no recorte, a migalha quebra em linhas (`flex-wrap`) dentro de uma barra de 70 px.
- **Usuário percebe:** A 1366 o nome do setor aparece cortado no alto e o nome da pessoa cai por cima do cartão do painel.
- **Evidência:** src/design/MigalhasNivel.tsx:23, src/casca/Topo.tsx:109; achado T-08: CAP/var-migalhas-setor-pessoa--comercial__1366__claro--dobra.png, CAP/var-migalhas-setor-pessoa--comercial__1920__escuro--dobra.png (visto na imagem; sem medida por script)
- **Mudança:** na lista: `flex flex-wrap` → `flex flex-nowrap min-w-0`; cada nível ganha `min-w-0 max-w-48 truncate` e `title` com o nome inteiro; o invólucro em Topo mantém `min-w-0` (é a migalha que encolhe, não os seletores).
- **Arquivos:** src/design/MigalhasNivel.tsx, src/casca/Topo.tsx
- **Aceite:** em `/painel/comercial?setor=Vendas%20Corporativas&pessoa=Maria%20Aparecida%20de%20Souza` a 1366, todo texto do topo tem `bottom` ≤ `bottom` da barra de 70 px e os dois seletores continuam com o texto inteiro.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** E001
- **Status:** [x]

### E006 — Fazer o título de grupo do menu caber inteiro
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** "PESSOAS E MONITORAMENTO" em 11 px, caixa alta e letras espaçadas precisa de 191 px e tem 172: é cortado sem dica.
- **Usuário percebe:** Um título de seção pela metade no menu, em toda tela, a 1366.
- **Evidência:** src/casca/TrilhoLateral.tsx:122 (`truncate`, 11 px, `uppercase`, `tracking-[0.08em]`); achado T-18: CAP/painel-gravacao__exemplo__1366__claro--dobra.png (191 > 172 px em todas as telas com casca a 1366)
- **Mudança:** `truncate … text-[0.6875rem] font-medium uppercase tracking-[0.08em]` → `truncate … text-legenda font-medium` (12 px, sem caixa alta, sem espaçamento), mais `title={grupo.titulo}`.
- **Arquivos:** src/casca/TrilhoLateral.tsx
- **Aceite:** a 1366 e a 1440, todo título de grupo tem `scrollWidth <= clientWidth`; `grep -c "uppercase" src/casca/TrilhoLateral.tsx` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E007 — Manter o halo do emblema dentro do cartão de cabeçalho
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** O halo do emblema (`inset: -30%` num disco de 132 px a 30 px da borda) passa do cartão e é cortado em linha reta.
- **Usuário percebe:** Um círculo "mordido" no canto do primeiro cartão de todo painel.
- **Evidência:** src/design/tokens.css:476 (halo ≈ 40 px para fora de um disco a 30 px da borda), src/design/tokens.css:467, src/paineis/MoldeDePainel.tsx:255; achado T-25: CAP/painel-visao-geral__exemplo__1366__claro--dobra.png (conteúdo de 493 px num cartão de 484 px, nos 13 painéis, a 1366 e 1920)
- **Mudança:** `.emblema::before { inset: -30% }` → `inset: -20%` (26 px, menor que o recuo de 30 px).
- **Arquivos:** src/design/tokens.css
- **Aceite:** no cartão `[data-cabecalho-do-painel]` dos 13 painéis, a 1366 e 1920, `scrollWidth <= clientWidth`.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E008 — Limitar a duas linhas o título de cada item de "Precisa da sua atenção"
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** O título do item não tem corte: num cartão de ≈ 290 px cada item ocupa 4 a 5 linhas apertadas.
- **Usuário percebe:** A lista do que precisa de ação vira um bloco de texto difícil de varrer.
- **Evidência:** src/design/ListaAtencao.tsx:128 (sem `line-clamp`); achado T-10: CAP/per-a-visao-geral-exemplo-1366.png (4 itens, cartão de ≈ 290 px de largura)
- **Mudança:** no título do item: acrescentar `line-clamp-2` e `title={item.titulo}`.
- **Arquivos:** src/design/ListaAtencao.tsx
- **Aceite:** a 1366, nenhum título de item tem mais de 2 linhas (altura ≤ 2 × altura de linha) e todo título cortado tem `title`.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E009 — Dar dica com o texto inteiro a todo texto cortado
- **Onda:** 1 Quebras de design
- **Tipo:** Correção
- **Problema:** Seis textos são cortados com reticências e não têm `title`: legenda do cartão, nome da área, item do menu, nome da parte na barra de meta, nome e fonte na linha do dia, nome da pessoa na comparação.
- **Usuário percebe:** A explicação do número termina em "…" e não há como ler o resto ali.
- **Evidência:** src/design/CartaoNumero.tsx:180, src/paineis/CapaDaVisaoGeral.tsx:100, src/casca/TrilhoLateral.tsx:51, src/design/BarraDeMeta.tsx:46, src/design/LinhaDoDia.tsx:96, src/design/ComparacaoLadoALado.tsx:88; achados T-17 e B-40: CAP/per-e-busca-sem-resultado-1366.png (25 legendas cortadas sem dica a 1366, tema claro; 2 a 1920)
- **Mudança:** acrescentar `title` com o texto inteiro nos seis pontos (legenda: `title={legenda}`; área: `title={area.nome}`; menu aberto: `title={props.nome}`; barra de meta: `title={parte.rotulo}`; linha do dia: `title={trilha.nome}` e `title={trilha.fonte}`; comparação: `title={pessoa.nome}`).
- **Arquivos:** src/design/CartaoNumero.tsx, src/paineis/CapaDaVisaoGeral.tsx, src/casca/TrilhoLateral.tsx, src/design/BarraDeMeta.tsx, src/design/LinhaDoDia.tsx, src/design/ComparacaoLadoALado.tsx
- **Aceite:** em qualquer painel e no catálogo, a 1366 e 1920: todo elemento com `scrollWidth > clientWidth` ou `scrollHeight > clientHeight` por `truncate`/`line-clamp` tem `title` (contador "texto cortado sem dica" = 0).
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

## Onda 2 Fundação

### E010 — Baixar o token do título de página de 34 px para 24 px
- **Onda:** 2 Fundação
- **Tipo:** Ajuste
- **Problema:** O título do painel usa 34 px, acima do teto de 28 do briefing; a razão título ÷ corpo é 2,4.
- **Usuário percebe:** O nome do painel, que ele já sabe pelo menu, é o maior texto da tela — maior que qualquer número.
- **Evidência:** src/design/tokens.css:31, tailwind.config.ts:65; achados A-01 e T-04: CAP/painel-pessoas__exemplo__1366__claro--dobra.png (34 px, peso 500, nos 13 painéis × 3 larguras)
- **Mudança:** `--texto-pagina: 2.125rem` → `1.5rem` (24 px); a entrada `cabecalho` do Tailwind mantém `lineHeight: 1.25`.
- **Arquivos:** src/design/tokens.css
- **Aceite:** `grep -c -- "--texto-pagina: 1.5rem" src/design/tokens.css` = 1; em qualquer painel, `getComputedStyle(h1).fontSize` = "24px".
- **Impacto:** A · **Esforço:** P · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E011 — Arredondar o token de número de 21 px para 20 px
- **Onda:** 2 Fundação
- **Tipo:** Ajuste
- **Problema:** O número médio da escala vale 21 px (1.3125rem), valor quebrado e fora dos degraus de 4 px da escala.
- **Usuário percebe:** Números quase do mesmo tamanho que outros textos de 20 e 22 px, sem ser iguais.
- **Evidência:** src/design/tokens.css:33, tailwind.config.ts:67; achado T-05 (21 tamanhos de fonte em tela)
- **Mudança:** `--texto-numero: 1.3125rem` → `1.25rem` (20 px).
- **Arquivos:** src/design/tokens.css
- **Aceite:** `grep -c -- "--texto-numero: 1.25rem" src/design/tokens.css` = 1.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E012 — Criar o papel de texto "subtítulo" de 16 px
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Há 8 usos de `text-base` (16 px) fora dos tokens: título de cartão secundário, unidade ao lado do número e h2 da Administração não têm papel com nome.
- **Usuário percebe:** Nada ainda; é a base para os títulos de cartão em 16 px.
- **Evidência:** tailwind.config.ts:68 (a escala não tem degrau entre 18 e 14), src/administracao/Administracao.tsx:43, src/design/CartaoNumero.tsx:52 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tokens.css`: `--texto-subtitulo: 1rem; /* 16 px — título de cartão e unidade */`; em `tailwind.config.ts` (`fontSize`): `subtitulo: ['var(--texto-subtitulo)', { lineHeight: '1.4' }]`.
- **Arquivos:** src/design/tokens.css, tailwind.config.ts
- **Aceite:** `grep -c "subtitulo:" tailwind.config.ts` = 1 e `grep -c -- "--texto-subtitulo" src/design/tokens.css` = 1; `npm run verificar` passa.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E013 — Criar o papel de texto "vitrine" para a chamada da tela de entrada
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** A chamada da tela de entrada usa `text-4xl` (36 px), único texto acima de 28 px e fora dos tokens.
- **Usuário percebe:** Nada muda na tela; o tamanho passa a ter nome e fica restrito à vitrine.
- **Evidência:** src/casca/MolduraDaEntrada.tsx:28; achado T-04 (aceite: nenhum texto acima de 28 px fora da tela de entrada) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tokens.css`: `--texto-vitrine: 2.25rem`; em `tailwind.config.ts`: `vitrine: ['var(--texto-vitrine)', { lineHeight: '1.2' }]`; em MolduraDaEntrada: `text-4xl font-semibold leading-tight` → `text-vitrine font-semibold`.
- **Arquivos:** src/design/tokens.css, tailwind.config.ts, src/casca/MolduraDaEntrada.tsx
- **Aceite:** `grep -rnE "text-(4|5|6)xl" src --include=*.tsx` = 0; a chamada continua com 36 px computados.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E014 — Dar nome aos três espaçamentos entre letras
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Há 10 espaçamentos entre letras escritos à mão em 5 valores (0.04, 0.08, 0.14, 0.18 e 0.3 em).
- **Usuário percebe:** Rótulos em caixa alta com espaçamentos ligeiramente diferentes de uma tela para outra.
- **Evidência:** src/paineis/MoldeDePainel.tsx:408, src/casca/MolduraDaEntrada.tsx:27, src/casca/Marca.tsx:15, src/exemplo/FaixaDeExemplo.tsx:16, src/auth/PecasDaEntrada.tsx:17; achado A-32 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tailwind.config.ts` (`letterSpacing`): `rotulo: '0.08em'`, `marca: '0.18em'`, `codigo: '0.3em'`. Trocas: `[0.08em]` e `[0.14em]` → `tracking-rotulo`; `[0.18em]` → `tracking-marca`; `[0.3em]` → `tracking-codigo`; `[0.04em]` (faixa de exemplo) → sem classe.
- **Arquivos:** tailwind.config.ts, src/paineis/MoldeDePainel.tsx, src/casca/MolduraDaEntrada.tsx, src/casca/Marca.tsx, src/exemplo/FaixaDeExemplo.tsx, src/auth/PecasDaEntrada.tsx, src/design/BarraDeMeta.tsx, src/design/MarcaDeExemplo.tsx, src/design/catalogo/Catalogo.tsx
- **Aceite:** `grep -rn "tracking-\[" src --include=*.tsx` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E015 — Dar nome às camadas de sobreposição (z-index)
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Há 16 usos de z-index em 8 valores sem nome; a gaveta e a faixa de exemplo empatam em 50.
- **Usuário percebe:** Risco de a faixa de exemplo ficar por baixo ou por cima da gaveta conforme a ordem no HTML.
- **Evidência:** src/design/Gaveta.tsx:78 e src/exemplo/FaixaDeExemplo.tsx:16 (empate), src/casca/Topo.tsx:93, src/casca/TrilhoLateral.tsx:97, src/design/tokens.css:369; achado A-27 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tailwind.config.ts` (`zIndex`): `base: 1`, `fixo: 10`, `lateral: 21`, `topo: 30`, `popover: 40`, `gaveta: 50`, `aviso: 60`. Trocas: `z-[1]` → `z-base`; `z-10` → `z-fixo`; `z-[21]` → `z-lateral`; `z-30` → `z-topo`; `z-40` do quadro de alertas → `z-popover`; `z-40` da barra do catálogo → `z-topo`; `z-50` da gaveta → `z-gaveta`; `z-50` da faixa de exemplo e do aviso da prévia → `z-aviso`. A moldura (40/41, em CSS) fica como está, registrada no padrão.
- **Arquivos:** tailwind.config.ts, src/casca/Topo.tsx, src/casca/TrilhoLateral.tsx, src/casca/previa/PreviaDaCasca.tsx, src/design/Gaveta.tsx, src/design/SeloOrigem.tsx, src/design/EstadoVazio.tsx, src/design/LinhaDoDia.tsx, src/design/TrilhaDeEtapas.tsx, src/design/TabelaIndicadores.tsx, src/design/Tendencia.tsx, src/design/catalogo/Catalogo.tsx, src/exemplo/FaixaDeExemplo.tsx
- **Aceite:** `grep -rnE "\bz-(\[|[0-9])" src --include=*.tsx | grep -v "\.test\."` = 0; com a gaveta aberta e o modo de exemplo ligado, a faixa fica por cima do véu.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E016 — Criar os tokens de duração e curva e usar 200 ms no menu
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** A barra lateral anima em 300 ms (o briefing pede 150–250) e a gaveta em 180 ms, com duração e curva escritas à mão em três pontos.
- **Usuário percebe:** O menu abre mais devagar que a gaveta; o sistema não tem um ritmo só.
- **Evidência:** src/casca/TrilhoLateral.tsx:97, src/design/tokens.css:832, src/design/tokens.css:835; achado A-28 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tokens.css`: `--duracao: 200ms; --curva: cubic-bezier(0.2, 0, 0, 1);`; em `tailwind.config.ts`: `transitionDuration: { padrao: 'var(--duracao)' }` e `transitionTimingFunction: { padrao: 'var(--curva)' }`. Trocas: `duration-300 ease-out` → `duration-padrao ease-padrao`; `180ms ease-out` → `var(--duracao) var(--curva)` nas duas animações.
- **Arquivos:** src/design/tokens.css, tailwind.config.ts, src/casca/TrilhoLateral.tsx
- **Aceite:** `grep -rn "duration-300" src` = 0 e `grep -c "180ms" src/design/tokens.css` = 0; o bloco `prefers-reduced-motion` continua igual.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E017 — Igualar o raio "item" ao raio "controle"
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** `--raio-item` vale 11 px e `--raio-controle` 12 px: dois tokens a 1 px de distância.
- **Usuário percebe:** Cantos de linhas de lista quase iguais aos dos botões, sem serem iguais.
- **Evidência:** src/design/tokens.css:14, src/design/tokens.css:13; achado A-26 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `--raio-item: 11px` → `--raio-item: var(--raio-controle)` (o token continua existindo; o valor passa a ser um só).
- **Arquivos:** src/design/tokens.css
- **Aceite:** `grep -c -- "--raio-item: 11px" src/design/tokens.css` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E018 — Igualar o raio "painel" ao raio "controle"
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** O raio de 16 px existe só para o painel de vidro do cabeçalho e o cartão do rodapé do menu: é o quinto raio do sistema (o briefing pede até 4).
- **Usuário percebe:** Mais um arredondamento diferente dentro do mesmo cartão.
- **Evidência:** src/design/tokens.css:12 (usado em 2 regras de `tokens.css`; nenhuma classe `rounded-painel` em `src`: 0 ocorrências) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `--raio-painel: 16px` → `--raio-painel: var(--raio-controle)`. Raios do sistema passam a ser 4: cartão 20, controle 12, bolha 8, pílula.
- **Arquivos:** src/design/tokens.css
- **Aceite:** `grep -c -- "--raio-painel: 16px" src/design/tokens.css` = 0; `.painel-vidro` e `.lateral-cartao` com `border-radius` computado de 12 px.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E019 — Levar o vão da grade de 14 px para 16 px
- **Onda:** 2 Fundação
- **Tipo:** Ajuste
- **Problema:** O vão entre cartões vale 14 px, fora da grade de 4 px.
- **Usuário percebe:** Nada perceptível isolado; alinha os cartões com o recuo de 16 px da página.
- **Evidência:** src/design/tokens.css:28; achado A-31 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `--vao-da-grade: 14px` → `16px`.
- **Arquivos:** src/design/tokens.css
- **Aceite:** `grep -c -- "--vao-da-grade: 14px" src/design/tokens.css` = 0; distância entre dois cartões vizinhos = 16 px a 1366.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E020 — Criar a cor semântica "barra" para o preenchimento sobre a trilha
- **Onda:** 2 Fundação
- **Tipo:** Correção
- **Problema:** No tema claro a barra de progresso em verde-limão tem contraste 1,25:1 contra a trilha (mínimo para gráfico: 3:1).
- **Usuário percebe:** Mal distingue onde a barra termina; a leitura do "quanto falta" se perde.
- **Evidência:** src/paineis/MoldeDePainel.tsx:124 (trilha; o preenchimento logo abaixo usa `bg-destaque`), src/design/BarraDeMeta.tsx:26, scripts/conferir-contraste.ts:63 (o par não é conferido); achado A-19. Medido no código atual: `destaque-profundo` (76 122 2) × `trilha` (230 233 230) = 4,19:1 no claro; `destaque` × `trilha` = 10,23:1 no escuro
- **Mudança:** em `tokens.css`: `--barra: 76 122 2` no tema claro e `--barra: 154 230 0` no escuro (os valores de `--destaque-profundo` e `--destaque`; nenhuma cor nova); em `tailwind.config.ts`: `barra` na lista `CORES`; trocar `bg-destaque` → `bg-barra` no preenchimento da barra de meta do Molde (a linha logo abaixo da trilha) e no primeiro item de `TOM` e `PONTO` da BarraDeMeta; em `conferir-contraste.ts`: `naoTexto('barra', 'trilha', 'preenchimento da barra de progresso')`.
- **Arquivos:** src/design/tokens.css, tailwind.config.ts, src/paineis/MoldeDePainel.tsx, src/design/BarraDeMeta.tsx, scripts/conferir-contraste.ts
- **Aceite:** `npx tsx scripts/conferir-contraste.ts` passa com o par `barra` × `trilha` ≥ 3:1 nos dois temas; `grep -c "'trilha'" scripts/conferir-contraste.ts` ≥ 1.
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E021 — Dar nome às três alturas de controle (32, 40 e 44 px)
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Os controles usam 6 alturas escritas à mão (30, 36, 40, 42, 44 e 48 px).
- **Usuário percebe:** Botões e campos da mesma linha com alturas diferentes.
- **Evidência:** src/design/SeletorEmPilulas.tsx:21 (30), src/design/Seletor.tsx:29 (36), src/index.css:50 (40), src/casca/Topo.tsx:128 (42), src/index.css:35 (44), src/paineis/MoldeDePainel.tsx:324 (48); achados A-13 e B-26 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tailwind.config.ts` (`spacing`): `'controle-p': '2rem'` (32), `'controle-m': '2.5rem'` (40), `'controle-g': '2.75rem'` (44). Só cria os nomes; a aplicação é das etapas de cada componente.
- **Arquivos:** tailwind.config.ts
- **Aceite:** `grep -c "controle-" tailwind.config.ts` = 3; uma classe `h-controle-m` gera `height: 2.5rem` no build.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E022 — Dar nome às duas larguras de página (conteúdo e leitura)
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** A largura máxima da página aparece de três jeitos: token de 1600 px, 1400 px fixo em duas páginas e 768 px (`max-w-3xl`).
- **Usuário percebe:** Ao sair de um painel carregado para um "aguardando", a coluna da página muda de largura.
- **Evidência:** src/casca/Casca.tsx:73 (1600), src/paineis/PaginaPainel.tsx:20, src/design/catalogo/Catalogo.tsx:163, src/administracao/Administracao.tsx:33; achado A-18 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tailwind.config.ts` (`maxWidth`): `conteudo: 'var(--largura-conteudo)'`, `leitura: '48rem'`. Trocas: `max-w-[var(--largura-conteudo)]` e os dois `max-w-[1400px]` → `max-w-conteudo`; `max-w-3xl` → `max-w-leitura`.
- **Arquivos:** tailwind.config.ts, src/casca/Casca.tsx, src/paineis/PaginaPainel.tsx, src/design/catalogo/Catalogo.tsx, src/administracao/Administracao.tsx, src/paginas/EstadosDoMotor.tsx
- **Aceite:** `grep -rn "max-w-\[1400px\]" src` = 0 e `grep -rnE "max-w-(3xl|\[var)" src --include=*.tsx` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E023 — Trocar as opacidades escritas à mão pelos degraus do Tailwind
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Há 6 opacidades arbitrárias (0.03, 0.06, 0.14, 0.16, 0.85); o hover de dois botões do painel usa 3% de preto em vez do token `relevo` que a tabela já usa.
- **Usuário percebe:** Hover quase invisível na pergunta e no botão "ver todos".
- **Evidência:** src/paineis/MoldeDePainel.tsx:166 e src/paineis/MoldeDePainel.tsx:324 (`hover:bg-texto/[0.03]`), src/design/MapaCalor.tsx:17, src/design/Silhueta.tsx:148, src/design/TabelaIndicadores.tsx:127 (o hover que já usa token) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `hover:bg-texto/[0.03]` → `hover:bg-relevo` (2 usos); no MapaCalor: `/[0.06]` → `/5`, `/[0.16]` → `/15`, `/[0.85]` → `/85`; na Silhueta: `/[0.14]` → `/15`.
- **Arquivos:** src/paineis/MoldeDePainel.tsx, src/design/MapaCalor.tsx, src/design/Silhueta.tsx
- **Aceite:** `grep -rnE "/\[0\.[0-9]+\]" src --include=*.tsx` = 0; `npx tsx scripts/conferir-contraste.ts` continua passando.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E024 — Dar nome às duas larguras de quebra do topo (1500 e 1700 px)
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** O topo usa duas larguras de quebra escritas à mão (`min-[1500px]`, `min-[1700px]`), fora da lista de telas do Tailwind.
- **Usuário percebe:** Nada na tela; evita que cada controle do topo invente a sua largura de quebra.
- **Evidência:** src/casca/Topo.tsx:128, src/exemplo/ChaveDeExemplo.tsx:24 (3 ocorrências) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** em `tailwind.config.ts`, `theme.screens` com a lista completa em ordem crescente (os padrões `sm`, `md`, `lg`, `xl`, depois `largo: '1500px'`, `2xl`, `amplo: '1700px'`), para as regras saírem na ordem certa. Trocas: `min-[1500px]:` → `largo:`; `min-[1700px]:` → `amplo:`.
- **Arquivos:** tailwind.config.ts, src/casca/Topo.tsx, src/exemplo/ChaveDeExemplo.tsx
- **Aceite:** `grep -rnE "min-\[[0-9]+px\]:" src --include=*.tsx` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E001
- **Status:** [x]

### E025 — Trocar os raios fora de token pelos quatro raios do sistema
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Há 14 raios fora de token (`sm`, `md`, `t-md`, `xl`, `[9px]`).
- **Usuário percebe:** Cantos de 2, 6, 9 e 12 px misturados em avisos, gráficos e legendas.
- **Evidência:** src/auth/Entrar.tsx:183, src/auth/PecasDaEntrada.tsx:6, src/design/MapaCalor.tsx:63, src/design/Cascata.tsx:93, src/design/TrilhaDeEtapas.tsx:39, src/design/BarraEtapas.tsx:64, src/design/LinhaDoPedido.tsx:37, src/design/LinhaDoDia.tsx:85, src/design/CartaoNumero.tsx:121, src/casca/Marca.tsx:11; achado A-25 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `rounded-xl` → `rounded-controle` (2); `rounded-md` → `rounded-bolha` (3); `rounded-t-md` → `rounded-t-bolha` (5); `rounded-sm` das amostras de legenda → `rounded-pilula` (3); `rounded-sm` do botão do título do cartão → `rounded-bolha`; `rounded-[9px]` da marca → `rounded-bolha`.
- **Arquivos:** src/auth/Entrar.tsx, src/auth/PecasDaEntrada.tsx, src/design/MapaCalor.tsx, src/design/Cascata.tsx, src/design/TrilhaDeEtapas.tsx, src/design/BarraEtapas.tsx, src/design/LinhaDoPedido.tsx, src/design/LinhaDoDia.tsx, src/design/CartaoNumero.tsx, src/casca/Marca.tsx
- **Aceite:** `grep -rnE "rounded(-t)?-(sm|md|lg|xl|\[)" src --include=*.tsx | grep -v "\.test\."` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E026 — Pôr na grade de 4 px os espaçamentos dos blocos do painel
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Os três arquivos do painel têm 22 espaçamentos em meio-passo (`*-1.5`, `*-2.5`, `*-3.5`, `*-0.5`): 6, 10 e 14 px.
- **Usuário percebe:** Ícone e texto com respiros de 10 px numa linha e 12 px na vizinha.
- **Evidência:** src/paineis/MoldeDePainel.tsx:258 (10 no Molde), src/paineis/BlocosDoPainel.tsx:69 (10 em Blocos), src/paineis/CapaDaVisaoGeral.tsx:93 (2 na Capa); achados A-29 e A-16 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** regra única: `0.5` → `1`, `1.5` → `2`, `2.5` → `3`, `3.5` → `4` (ex.: `gap-2.5` → `gap-3`, `py-1.5` → `py-2`, `pr-3.5` → `pr-4`, `p-2.5` → `p-3`, `mt-0.5` → `mt-1`).
- **Arquivos:** src/paineis/MoldeDePainel.tsx, src/paineis/BlocosDoPainel.tsx, src/paineis/CapaDaVisaoGeral.tsx
- **Aceite:** `grep -nE "\b(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-y|space-x)-[0-3]\.5\b" src/paineis/*.tsx | grep -v "\.test\."` = 0.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E027 — Pôr na grade de 4 px os espaçamentos da casca
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** A casca tem 10 espaçamentos em meio-passo e o recuo do menu em 14 e 22 px, derivado de um trilho recolhido de 76 px.
- **Usuário percebe:** Itens do menu e marca com recuos que não batem com os 16 e 24 px do resto da tela.
- **Evidência:** src/casca/TrilhoLateral.tsx:92 (recuos de 14 e 22 px), src/casca/TrilhoLateral.tsx:106, src/design/tokens.css:44, src/casca/Marca.tsx:8, src/exemplo/ChaveDeExemplo.tsx:18; achado A-29 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `--largura-trilho-recolhido: 76px` → `80px`; recuo do menu: `px-3.5` → `px-4` (recolhido: 48 + 2 × 16 = 80) e `px-[22px]` → `px-6`; demais meio-passos pela regra `0.5` → `1`, `1.5` → `2`, `2.5` → `3`, `3.5` → `4` em TrilhoLateral, Topo, Marca, PreviaDaCasca e ChaveDeExemplo.
- **Arquivos:** src/design/tokens.css, src/casca/TrilhoLateral.tsx, src/casca/Topo.tsx, src/casca/Marca.tsx, src/casca/previa/PreviaDaCasca.tsx, src/exemplo/ChaveDeExemplo.tsx
- **Aceite:** `grep -rnE "\b(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y)-([0-3]\.5\b|\[22px\])" src/casca src/exemplo --include=*.tsx | grep -v "\.test\."` = 0; menu recolhido sem rolagem horizontal.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** E006
- **Status:** [x]

### E028 — Pôr na grade de 4 px os espaçamentos dos componentes de desenho
- **Onda:** 2 Fundação
- **Tipo:** Padronização
- **Problema:** Catorze componentes de `src/design` somam 25 espaçamentos em meio-passo.
- **Usuário percebe:** Pílulas, semáforos e linhas de lista com respiros de 6 e 10 px ao lado de outros de 8 e 12.
- **Evidência:** src/design/ListaAtencao.tsx:120, src/design/Semaforo.tsx:43, src/design/EstadoVazio.tsx:18, src/design/CartaoNumero.tsx:147; contagem por arquivo: ListaAtencao 4, LinhaDoPedido 4, Semaforo 2, Pilula 2, EstadoVazio 2, Comparacao 2, CartaoNumero 2 e mais 7 arquivos com 1; achado A-29 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** mesma regra: `0.5` → `1`, `1.5` → `2`, `2.5` → `3`, `3.5` → `4`. Ficam de fora, como geometria de gráfico, `top-[1.0625rem]` (FaixaPrevisao) e `top-[5.5rem]` (TrilhaDeEtapas).
- **Arquivos:** src/design/*.tsx, src/design/catalogo/Catalogo.tsx
- **Aceite:** `grep -rnE "\b(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-y|space-x)-[0-3]\.5\b" src/design --include=*.tsx | grep -v "\.test\."` = 0.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** —
- **Status:** [x]

## Onda 3 Fontes e proporções globais

### E029 — Usar um só estilo de título em todas as páginas de trabalho
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Padronização
- **Problema:** O título de página aparece em 4 estilos: 34 px/500 no painel carregado, 30 px/600 no painel "aguardando" e no catálogo, 24 px/600 na Administração.
- **Usuário percebe:** O mesmo painel muda o tamanho do título conforme o estado em que abre.
- **Evidência:** src/paineis/MoldeDePainel.tsx:265, src/paineis/PaginaPainel.tsx:21, src/administracao/Administracao.tsx:35, src/design/catalogo/Catalogo.tsx:167, src/paginas/EstadosDoMotor.tsx:81; achados A-02, A-03 e T-04
- **Mudança:** os cinco h1 passam a `text-cabecalho font-semibold tracking-tight` (24 px / 1.25 / 600).
- **Arquivos:** src/paineis/MoldeDePainel.tsx, src/paineis/PaginaPainel.tsx, src/administracao/Administracao.tsx, src/design/catalogo/Catalogo.tsx, src/paginas/EstadosDoMotor.tsx
- **Aceite:** `grep -rnE "text-(2xl|3xl)" src --include=*.tsx` = 0; em painel, painel aguardando, Administração e catálogo, `fontSize` e `fontWeight` computados do h1 = 24px e 600.
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** E010
- **Status:** [x]

### E030 — Trocar `text-sm` e `text-xs` pelos papéis corpo e legenda
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Padronização
- **Problema:** 33 usos de `text-sm`, 9 de `text-xs` e 2 de `text-[0.875rem]` convivem com `text-corpo` e `text-legenda`: mesmo tamanho, altura de linha diferente.
- **Usuário percebe:** Parágrafos de 14 px com entrelinhas diferentes entre a tela de entrada e os painéis.
- **Evidência:** src/index.css:35 (`.campo`), src/auth/Entrar.tsx:38, src/administracao/Administracao.tsx:23, src/casca/TrilhoLateral.tsx:36, src/App.tsx:35; achado A-11 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `text-sm` e `text-[0.875rem]` → `text-corpo`; `text-xs` → `text-legenda` (inclusive nas regras `.campo`, `.botao` e `.botao-leve`).
- **Arquivos:** src/index.css, src/auth/*.tsx, src/administracao/Administracao.tsx, src/casca/*.tsx, src/casca/previa/PreviaDaCasca.tsx, src/App.tsx
- **Aceite:** `grep -rnE "\btext-(xs|sm)\b|text-\[0\.875rem\]" src --include=*.tsx --include=*.css | grep -v "\.test\."` = 0.
- **Impacto:** M · **Esforço:** M · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E031 — Trocar os tamanhos quebrados de linha de lista por corpo e legenda
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Padronização
- **Problema:** Títulos e apoios de linha usam 15, 14,5, 13,5 e 12,5 px escritos à mão: a 1366 são 837 textos em 14,5 px, 223 em 15, 77 em 13,5 e 141 em 12,5.
- **Usuário percebe:** Textos quase iguais mas não iguais lado a lado (14 e 14,5; 12 e 12,5); a tela parece desalinhada.
- **Evidência:** src/design/ListaAtencao.tsx:128, src/paineis/BlocosDoPainel.tsx:72, src/paineis/BlocosDoPainel.tsx:181, src/paineis/CapaDaVisaoGeral.tsx:99, src/paineis/MoldeDePainel.tsx:169, src/paineis/MoldeDePainel.tsx:268, src/design/BarraDeMeta.tsx:85, src/paineis/BlocosDoPainel.tsx:75, src/design/ListaAtencao.tsx:129; achados A-09, A-10 e T-05
- **Mudança:** `text-[0.9375rem]`, `text-[0.90625rem]` e `text-[0.84375rem]` → `text-corpo`; `text-[0.78125rem]` → `text-legenda`; `leading-[1.7]` → sem classe (vale o 1.5 do papel).
- **Arquivos:** src/design/ListaAtencao.tsx, src/paineis/BlocosDoPainel.tsx, src/paineis/CapaDaVisaoGeral.tsx, src/paineis/MoldeDePainel.tsx, src/design/BarraDeMeta.tsx
- **Aceite:** `grep -rnE "text-\[0\.(9375|90625|84375|78125)rem\]|leading-\[" src --include=*.tsx` = 0.
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E032 — Subir para 12 px os textos de 11 px
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Correção
- **Problema:** Há 6 pontos do código com texto de 11 px, abaixo do piso de 12 (um deles, o título de grupo do menu, já sai na etapa de quebras): marca "EXEMPLO", etapas da jornada, "meta" e "de <valor>" da barra de meta (316 textos em 11 px a 1366).
- **Usuário percebe:** Letra miúda demais nos rótulos dos gráficos.
- **Evidência:** src/design/MarcaDeExemplo.tsx:8, src/design/TrilhaDeEtapas.tsx:61, src/design/TrilhaDeEtapas.tsx:63, src/design/BarraDeMeta.tsx:86, src/design/BarraDeMeta.tsx:107; achados A-07 e T-05
- **Mudança:** `text-[0.6875rem]` → `text-legenda` nos cinco pontos.
- **Arquivos:** src/design/MarcaDeExemplo.tsx, src/design/TrilhaDeEtapas.tsx, src/design/BarraDeMeta.tsx
- **Aceite:** `grep -rn "text-\[0\.6875rem\]" src` = 0; nenhum `font-size` computado abaixo de 12 px em painel.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E006
- **Status:** [x]

### E033 — Pôr na escala os números de 27, 22, 20 e 17 px
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Padronização
- **Problema:** Quatro números usam tamanhos únicos escritos à mão: total do cabeçalho (27 px), meta do cartão (22), valores da barra de meta (20 e 17).
- **Usuário percebe:** Números de pesos visuais diferentes para a mesma importância.
- **Evidência:** src/paineis/MoldeDePainel.tsx:279, src/design/CartaoNumero.tsx:165, src/design/BarraDeMeta.tsx:47 (mesma linha: `text-[1.25rem]`); achados A-04, A-05 e A-06
- **Mudança:** `text-[1.6875rem]`, `text-[1.375rem]` e `text-[1.25rem]` → `text-numero` (20 px); `text-[1.0625rem]` → `text-subtitulo` (16 px).
- **Arquivos:** src/paineis/MoldeDePainel.tsx, src/design/CartaoNumero.tsx, src/design/BarraDeMeta.tsx
- **Aceite:** `grep -rnE "text-\[1\.(6875|375|25|0625)rem\]" src/paineis src/design` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E011, E012
- **Status:** [x]

### E034 — Trocar `text-base` e `text-xl` pelos papéis subtítulo e título
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Padronização
- **Problema:** 8 usos de `text-base` e 3 de `text-xl` ficam fora dos papéis de texto.
- **Usuário percebe:** Título da gaveta em 20 px e título de bloco em 18 px para o mesmo nível de informação.
- **Evidência:** src/design/CartaoNumero.tsx:52, src/paineis/BlocosDoPainel.tsx:119, src/administracao/Administracao.tsx:43, src/paineis/MoldeDePainel.tsx:259, src/design/Gaveta.tsx:89, src/design/catalogo/Catalogo.tsx:67 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `text-base` → `text-subtitulo` (unidade ao lado do número e h2 da Administração); saudação do cabeçalho: `text-base` → `text-corpo`; `text-xl` da gaveta e do catálogo → `text-titulo`. (EstadoVazio e as telas de entrada são das etapas próprias.)
- **Arquivos:** src/design/CartaoNumero.tsx, src/paineis/BlocosDoPainel.tsx, src/administracao/Administracao.tsx, src/paineis/MoldeDePainel.tsx, src/design/Gaveta.tsx, src/design/catalogo/Catalogo.tsx
- **Aceite:** `grep -rnE "\btext-(base|xl)\b" src/design/CartaoNumero.tsx src/paineis src/administracao src/design/Gaveta.tsx src/design/catalogo` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E012
- **Status:** [x]

### E035 — Migrar os usos do papel "rótulo" (13 px) para "legenda" (12 px)
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Padronização
- **Problema:** O papel de 13 px tem 9 usos e fica entre 12 e 14 px: três tamanhos quase iguais para texto de apoio.
- **Usuário percebe:** Apoios de 12 e 13 px lado a lado no mesmo cartão.
- **Evidência:** tailwind.config.ts:70, src/design/CartaoNumero.tsx:150, src/design/SeletorEmPilulas.tsx:21, src/exemplo/ChaveDeExemplo.tsx:18, src/paineis/MoldeDePainel.tsx:278; achado T-05 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `text-rotulo` → `text-legenda` nos 9 usos (na chave de exemplo e no seletor em pílulas, `text-corpo`, por serem rótulo de controle). O token `--texto-rotulo` continua declarado.
- **Arquivos:** src/design/CartaoNumero.tsx, src/design/SeletorEmPilulas.tsx, src/exemplo/ChaveDeExemplo.tsx, src/paineis/MoldeDePainel.tsx, src/paineis/BlocosDoPainel.tsx, src/casca/TrilhoLateral.tsx
- **Aceite:** `grep -rn "text-rotulo" src --include=*.tsx | grep -v "\.test\."` = 0; histograma de `font-size` de qualquer painel sem 13 px.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E036 — Pôr o texto da marca nos papéis de texto
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Ajuste
- **Problema:** A sigla da marca usa 10 px e o nome "Promo 360" 17 px: dois tamanhos que só existem ali.
- **Usuário percebe:** Nada perceptível; a marca deixa de ser a origem dos textos de 10 e 17 px.
- **Evidência:** src/casca/Marca.tsx:11, src/casca/Marca.tsx:15; achados A-08 e T-05 (43 textos em 10 px a 1366; a origem dos textos de 10 e 17 px não tinha sido rastreada na medição de tela) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** sigla: `text-[0.625rem]` → `text-legenda` (12 px, cabe no quadrado de 32 px); nome: `text-[1.0625rem]` → `text-subtitulo` (16 px). Cor, caixa alta e espaçamento da marca não mudam.
- **Arquivos:** src/casca/Marca.tsx
- **Aceite:** `grep -c "text-\[" src/casca/Marca.tsx` = 0; a sigla não passa do quadrado (`scrollWidth <= clientWidth`).
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E012
- **Status:** [x]

### E037 — Baixar os ícones do topo de 24 px para 20 px
- **Onda:** 3 Fontes e proporções globais
- **Tipo:** Ajuste
- **Problema:** Os três botões de ícone do topo desenham o ícone em 24 px ao lado de textos de 14 px (o briefing pede 16–20).
- **Usuário percebe:** Lua, medidor e sino pesam mais que os seletores ao lado.
- **Evidência:** src/casca/Topo.tsx:57; achados A-12 e T-26 (ícones do topo com 24 px)
- **Mudança:** `tamanho={24}` → `tamanho={20}` no botão de ícone do topo (o botão continua com 40 px).
- **Arquivos:** src/casca/Topo.tsx
- **Aceite:** todo `svg` dentro de `.botao-de-icone` no topo com 20 × 20 px computados.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

## Onda 4 Componentes base

### E038 — Criar o estado de ponteiro (hover) no botão principal
- **Onda:** 4 Componentes base
- **Tipo:** Correção
- **Problema:** `.botao` não muda ao passar o ponteiro; é o botão de "Entrar", "Salvar a senha" e "Tentar de novo".
- **Usuário percebe:** Passa o mouse no botão verde e nada acontece; não sabe se é clicável.
- **Evidência:** src/index.css:38 (regra `.botao` sem `hover:`); achado B-01 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** na regra `.botao`: acrescentar `enabled:hover:brightness-95` e `transition-[filter] duration-padrao`.
- **Arquivos:** src/index.css
- **Aceite:** `grep -c "enabled:hover:brightness-95" src/index.css` = 1; com o ponteiro sobre "Entrar", `getComputedStyle(botao).filter` = "brightness(0.95)".
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E016
- **Status:** [x]

### E039 — Criar o estado pressionado nos três botões compartilhados
- **Onda:** 4 Componentes base
- **Tipo:** Correção
- **Problema:** Nenhum controle responde ao clique: há 0 ocorrências de `active:` em todo o `src`.
- **Usuário percebe:** Clica e o botão não dá sinal de que recebeu o clique.
- **Evidência:** src/index.css:38 (`.botao`), src/index.css:46 (`.botao-leve`), src/index.css:50 (`.botao-de-icone`); achado B-02 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** acrescentar `enabled:active:translate-y-px` nas três regras.
- **Arquivos:** src/index.css
- **Aceite:** `grep -c "active:translate-y-px" src/index.css` = 3.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E040 — Dar estado desabilitado ao botão leve e ao botão de ícone
- **Onda:** 4 Componentes base
- **Tipo:** Correção
- **Problema:** Só `.botao` tem `disabled:`; `.botao-leve` e `.botao-de-icone` desabilitados ficam iguais aos ativos e ainda reagem ao ponteiro.
- **Usuário percebe:** Um botão que não funciona com cara de botão que funciona.
- **Evidência:** src/index.css:46 e src/index.css:50 (sem `disabled:`), contra src/index.css:38 (`disabled:opacity-50`); achado B-03 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** nas duas regras: acrescentar `disabled:pointer-events-none disabled:opacity-50`; em `.botao`: acrescentar `disabled:pointer-events-none`.
- **Arquivos:** src/index.css
- **Aceite:** `grep -c "disabled:opacity-50" src/index.css` = 3; teste de componente: botão leve `disabled` tem opacidade 0.5.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E041 — Diferenciar o botão de ícone ligado do estado de ponteiro
- **Onda:** 4 Componentes base
- **Tipo:** Correção
- **Problema:** O botão de ícone "ligado" (menu recolhido, tema escuro) usa `bg-realce`, a mesma cor do hover.
- **Usuário percebe:** Não distingue "está ligado" de "estou com o mouse em cima".
- **Evidência:** src/casca/Topo.tsx:55 (`bg-realce`), src/index.css:50 (`hover:bg-realce`); achado B-04 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `bg-realce` → `bg-destaque-suave text-destaque-texto` quando `pressionado` (par já conferido em `conferir-contraste.ts`).
- **Arquivos:** src/casca/Topo.tsx
- **Aceite:** com o menu recolhido, a cor de fundo do botão é diferente da cor de fundo no hover de um botão desligado (valores computados diferentes).
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E042 — Levar o botão leve para 40 px e tirar os ajustes caso a caso
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** `.botao-leve` nasce com 44 px e é reescrito para 40 px em cada uso (`min-h-10`).
- **Usuário percebe:** Botões secundários com alturas diferentes conforme a tela.
- **Evidência:** src/index.css:46 (`min-h-11`), src/design/Gaveta.tsx:98, src/design/ListaAtencao.tsx:142; achado A-14
- **Mudança:** `.botao-leve`: `min-h-11` → `min-h-controle-m`; `.botao` e `.campo`: `min-h-11` → `min-h-controle-g`; `.botao-de-icone`: `h-10 w-10` → `h-controle-m w-controle-m`; na Gaveta: `botao-leve h-10 min-h-10 w-10` → `botao-leve w-controle-m`; na ListaAtencao: tirar `min-h-10`.
- **Arquivos:** src/index.css, src/design/Gaveta.tsx, src/design/ListaAtencao.tsx
- **Aceite:** `grep -rnE "botao-leve[^\"`]*min-h-10" src` = 0; `grep -c "min-h-11" src/index.css` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E021
- **Status:** [x]

### E043 — Criar o componente Campo (rótulo, entrada e erro ligados)
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** O par rótulo + campo é montado à mão em 6 lugares das telas de entrada; nenhum liga a mensagem de erro ao campo (`aria-invalid` não existe em `src`).
- **Usuário percebe:** O erro aparece longe do campo errado; leitor de tela não diz qual campo falhou.
- **Evidência:** src/auth/Entrar.tsx:38 e src/auth/Entrar.tsx:50, src/auth/PecasDaEntrada.tsx:17, src/auth/DefinirSenha.tsx:153 (única ligação existente, da regra da senha); achado B-17 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo `src/design/Campo.tsx`: `<label>` em `text-corpo font-medium`, entrada `.campo`, erro em `text-legenda text-erro-texto` logo abaixo, com `aria-invalid` e `aria-describedby` apontando para o erro. Trocar os 6 usos (Entrar 2, DefinirSenha 2, PedidoDeLink 1, código de 6 dígitos 1).
- **Arquivos:** src/design/Campo.tsx (novo), src/auth/Entrar.tsx, src/auth/DefinirSenha.tsx, src/auth/PedidoDeLink.tsx, src/auth/PecasDaEntrada.tsx, src/design/catalogo/Catalogo.tsx
- **Aceite:** `grep -rn "flex flex-col gap-1 text-" src/auth` = 0; teste: campo com erro tem `aria-invalid="true"` e o texto do erro é o alvo do `aria-describedby`.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** E030
- **Status:** [x]

### E044 — Criar o componente LinkDeTexto com 32 px de altura
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** As ligações das telas de entrada são texto de 12 px sublinhado, com ≈ 16 px de altura (alvo mínimo: 24), copiadas em 7 lugares.
- **Usuário percebe:** "Esqueci a senha / primeiro acesso" — o caminho de quem nunca entrou — é a menor coisa do cartão e difícil de acertar.
- **Evidência:** src/auth/Entrar.tsx:65, src/auth/DefinirSenha.tsx:93, src/auth/DefinirSenha.tsx:248, src/auth/PedidoDeLink.tsx:49, src/auth/PerdiAutenticador.tsx:58 (6 com esta mesma classe); achados B-10, A-15 e T-30: CAP/entrar__ambiente-de-mentira__1366__claro--dobra.png (alvos de 197 × 16 px)
- **Mudança:** novo `src/design/LinkDeTexto.tsx` (serve a `<a>`, `<Link>` e `<button>`): `inline-flex min-h-controle-p items-center text-corpo font-medium text-texto underline underline-offset-2 hover:text-destaque-texto`. Trocar os 7 usos.
- **Arquivos:** src/design/LinkDeTexto.tsx (novo), src/auth/Entrar.tsx, src/auth/DefinirSenha.tsx, src/auth/PedidoDeLink.tsx, src/auth/PerdiAutenticador.tsx
- **Aceite:** `grep -rn "font-semibold text-texto underline" src/auth` = 0; em /entrar, toda ligação com altura ≥ 32 px.
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** E021
- **Status:** [x]

### E045 — Extrair o cartão das telas de entrada para um componente
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** A mesma casca (`main` centralizado + cartão `max-w-sm p-7`) está copiada em 3 telas, com 28 px de respiro (fora da escala) e 384 px de largura.
- **Usuário percebe:** A 1920 o cartão de entrada ocupa 20% da largura da janela.
- **Evidência:** src/auth/Entrar.tsx:242, src/auth/Entrar.tsx:243, src/auth/DefinirSenha.tsx:241, src/auth/PerdiAutenticador.tsx:31; achados B-25, A-16 e T-29: CAP/entrar__ambiente-de-mentira__1920__claro--dobra.png (cartão de 384 × 438 px)
- **Mudança:** novo `src/auth/CartaoDeEntrada.tsx`: `main` centralizado + `Superficie` com `w-full max-w-md gap-6 p-6` (448 px, respiro de 24). Trocar as 3 cópias; `p-7` deixa de existir.
- **Arquivos:** src/auth/CartaoDeEntrada.tsx (novo), src/auth/Entrar.tsx, src/auth/DefinirSenha.tsx, src/auth/PerdiAutenticador.tsx
- **Aceite:** `grep -rnE "\bp-7\b" src` = 0 e `grep -rn "flex min-h-screen items-center justify-center" src/auth | wc -l` = 1.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E046 — Extrair o componente de valor com unidade
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** "Número grande + prefixo/unidade pequenos" é montado em 3 lugares, com a unidade em tamanhos diferentes.
- **Usuário percebe:** "R$" e "%" em tamanhos diferentes entre o cartão, a tendência e a previsão.
- **Evidência:** src/design/CartaoNumero.tsx:51, src/paineis/BlocosDoPainel.tsx:117; achado B-22 (terceira cópia em `src/design/FaixaPrevisao.tsx`) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo `src/design/ValorComUnidade.tsx` (número em `text-numero-grande font-semibold`, prefixo e unidade em `text-subtitulo font-normal text-suave`, com `flex-wrap`); trocar as 3 montagens.
- **Arquivos:** src/design/ValorComUnidade.tsx (novo), src/design/CartaoNumero.tsx, src/paineis/BlocosDoPainel.tsx, src/design/FaixaPrevisao.tsx
- **Aceite:** `grep -rn "partesDoValor(" src --include=*.tsx | grep -v "\.test\." | grep -vc ValorComUnidade` = 0.
- **Impacto:** M · **Esforço:** M · **Risco:** B
- **Depende de:** E034
- **Status:** [x]

### E047 — Extrair o cabeçalho de bloco (ícone, título, estado)
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** O cabeçalho de bloco (disco de ícone + título + marca de exemplo/estado) tem 4 implementações.
- **Usuário percebe:** Títulos de bloco com ícone, respiro e alinhamento ligeiramente diferentes.
- **Evidência:** src/paineis/BlocosDoPainel.tsx:37, src/paineis/CapaDaVisaoGeral.tsx:31, src/design/ListaAtencao.tsx:82, src/paineis/MoldeDePainel.tsx:78; achado B-23 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo `src/design/CabecalhoDeBloco.tsx`: `ChipDeIcone` médio + título em `text-titulo font-semibold` + área à direita para marca de exemplo, estado ou controle; `gap-3`. Trocar as 4 implementações.
- **Arquivos:** src/design/CabecalhoDeBloco.tsx (novo), src/paineis/BlocosDoPainel.tsx, src/paineis/CapaDaVisaoGeral.tsx, src/design/ListaAtencao.tsx, src/paineis/MoldeDePainel.tsx
- **Aceite:** os 4 arquivos importam `CabecalhoDeBloco`; `grep -c "function Titulo\|function Cabecalho" src/paineis/*.tsx` = 0.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E048 — Extrair a linha de lista com uma só altura
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** A linha de lista é montada em 4 lugares, com alturas mínimas de 36 e 44 px e respiros diferentes.
- **Usuário percebe:** Listas vizinhas (alertas, fontes, atenção) com linhas de alturas diferentes.
- **Evidência:** src/design/ListaAtencao.tsx:120, src/paineis/BlocosDoPainel.tsx:69, src/paineis/BlocosDoPainel.tsx:171, src/paineis/CapaDaVisaoGeral.tsx:93; achado B-24 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo `src/design/LinhaDeLista.tsx`: `linha-de-lista flex min-h-controle-m items-center gap-3 px-3 py-1` (40 px), com lugares para ícone, texto em duas linhas e ação. Trocar as 3 linhas horizontais (a célula de área segue com desenho próprio, usando a mesma classe base).
- **Arquivos:** src/design/LinhaDeLista.tsx (novo), src/design/ListaAtencao.tsx, src/paineis/BlocosDoPainel.tsx
- **Aceite:** `grep -rn "linha-de-lista flex min-h-" src --include=*.tsx` só em `LinhaDeLista.tsx`; as três listas com linhas de 40 px ou mais, todas com a mesma altura mínima computada.
- **Impacto:** M · **Esforço:** M · **Risco:** M
- **Depende de:** E021, E026, E028
- **Status:** [x]

### E049 — Unificar o alerta de erro da casca com o componente Aviso
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** A casca desenha o seu alerta de erro à mão, com outro raio e outro respiro que o `Aviso` das telas de entrada.
- **Usuário percebe:** Dois desenhos de mensagem de erro no mesmo sistema.
- **Evidência:** src/casca/Casca.tsx:69, src/auth/PecasDaEntrada.tsx:6; achado B-27 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** mover `Aviso` de `src/auth/PecasDaEntrada.tsx` para `src/design/Aviso.tsx` (`rounded-controle px-3 py-2 text-corpo`); a Casca passa a usar `<Aviso tom="erro">`.
- **Arquivos:** src/design/Aviso.tsx (novo), src/auth/PecasDaEntrada.tsx, src/casca/Casca.tsx
- **Aceite:** `grep -rn "bg-erro-fundo" src --include=*.tsx | grep -v "\.test\." | wc -l` = 1.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E025, E030
- **Status:** [x]

### E050 — Reduzir os discos de ícone e o traço para as medidas do texto
- **Onda:** 4 Componentes base
- **Tipo:** Ajuste
- **Problema:** Os discos usam desenho de 21, 22 e 29 px com traço 2,25: a 1366 há 226 discos de 36 px ao lado de texto de 18 px e 180 ao lado de texto de 15 px.
- **Usuário percebe:** Os ícones pesam mais que as palavras; a tela fica cheia de bolinhas.
- **Evidência:** src/design/ChipDeIcone.tsx:7, src/design/ChipDeIcone.tsx:8, src/design/ChipDeIcone.tsx:9, src/design/ChipDeIcone.tsx:65; achados A-12, B-28 e T-26
- **Mudança:** `MEDIDA`: pequeno 34/21 → 28/16; medio 36/22 → 32/20; grande 46/29 → 40/24; traço 2.25 → 2 (o emblema é da etapa do cabeçalho).
- **Arquivos:** src/design/ChipDeIcone.tsx
- **Aceite:** `grep -nE "icone: (21|22|29)" src/design/ChipDeIcone.tsx` = 0; em painel, todo `svg` de disco pequeno/médio com 16 ou 20 px.
- **Impacto:** M · **Esforço:** P · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E051 — Usar o disco pequeno nas linhas de lista e nas células de área
- **Onda:** 4 Componentes base
- **Tipo:** Ajuste
- **Problema:** Linhas de lista com texto de 12–14 px levam disco médio de 36 px (2,5 a 3 vezes o texto).
- **Usuário percebe:** Em cada linha o ícone é maior que as duas linhas de texto juntas.
- **Evidência:** src/design/ListaAtencao.tsx:123 (selo de 36 px), src/paineis/CapaDaVisaoGeral.tsx:96 (disco médio na célula de área), src/paineis/MoldeDePainel.tsx:277; achado T-26 (96 discos de 36 px ao lado de 14,5 px e 55 ao lado de 12 px)
- **Mudança:** selo da ListaAtencao: `h-9 w-9` → `h-7 w-7` com ícone de 16; `tamanho="medio"` → `tamanho="pequeno"` nas células de área e nas linhas de alertas e fontes de BlocosDoPainel.
- **Arquivos:** src/design/ListaAtencao.tsx, src/paineis/CapaDaVisaoGeral.tsx, src/paineis/BlocosDoPainel.tsx
- **Aceite:** em listas, caixa do ícone ≤ 28 px (≤ 2 × o texto de 14 px); só títulos de bloco e de cartão usam disco médio.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E050
- **Status:** [x]

### E052 — Permitir que o estado vazio de página seja o título (h1) da tela
- **Onda:** 4 Componentes base
- **Tipo:** Correção
- **Problema:** `EstadoVazio` em tamanho de página escreve o título num `<p>` de 20 px; telas que só têm esse estado ficam sem h1.
- **Usuário percebe:** Leitor de tela não encontra o título da página; o tamanho (20 px) não bate com nenhum outro título.
- **Evidência:** src/design/EstadoVazio.tsx:20 (`text-xl`), src/design/EstadoVazio.tsx:55 (`<p>`), src/App.tsx:36 (uso sem outro h1); achado B-14 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** nova propriedade `nivel` (`"p"` por padrão, `"h1"`): com `"h1"` o título é `<h1 className="text-cabecalho font-semibold tracking-tight first-letter:uppercase">`; sem ela, o tamanho de página passa de `text-xl` para `text-titulo`. `Carregando` em App passa `nivel="h1"`.
- **Arquivos:** src/design/EstadoVazio.tsx, src/App.tsx
- **Aceite:** `grep -c "text-xl" src/design/EstadoVazio.tsx` = 0; teste: `EstadoVazio tamanho="pagina" nivel="h1"` expõe `getByRole("heading", { level: 1 })`.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E029
- **Status:** [x]

### E053 — Sinalizar que o cartão de número abre o detalhe
- **Onda:** 4 Componentes base
- **Tipo:** Correção
- **Problema:** O cartão inteiro é clicável (área invisível sobre ele), mas não muda no ponteiro e o foco aparece só em volta do título.
- **Usuário percebe:** Não descobre que pode clicar no número para ver a definição.
- **Evidência:** src/design/CartaoNumero.tsx:121 (`after:absolute after:inset-0`, sem hover); achado B-05 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** no cartão com `aoAbrir`: acrescentar `hover:shadow-sombra-2 has-[button:focus-visible]:outline has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-foco`; no botão do título: `focus-visible:outline-none`.
- **Arquivos:** src/design/CartaoNumero.tsx
- **Aceite:** com o ponteiro sobre o cartão, `box-shadow` computado = `--sombra-2`; com Tab no título, o contorno de foco tem o tamanho do cartão.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E054 — Fixar o título do cartão de número em 16 px com duas linhas reservadas
- **Onda:** 4 Componentes base
- **Tipo:** Ajuste
- **Problema:** Título de 18 px em colunas de 244–276 px quebra em 2 ou 3 linhas; o cartão vizinho tem 1 linha e os valores ficam em alturas diferentes.
- **Usuário percebe:** Os números da mesma fileira não se alinham; o olho não corre em linha reta.
- **Evidência:** src/design/CartaoNumero.tsx:116, src/design/CartaoNumero.tsx:115; achado T-16: CAP/per-e-busca-sem-resultado-1366.png (valores em y≈693 e y≈706 na mesma fileira; a 1366, 77 títulos em 2 linhas e 7 em 3)
- **Mudança:** h3: `text-titulo` → `text-subtitulo` (16 px / 1.4); caixa do título: `min-h-9 … items-center` → `min-h-11 … items-start` (44 px = 2 linhas reservadas; o corte em 2 linhas já existe).
- **Arquivos:** src/design/CartaoNumero.tsx
- **Aceite:** em cada fileira de cartões de número, a 1366 e 1920, o `top` de `[data-valor]` é o mesmo em todos os cartões (diferença ≤ 1 px).
- **Impacto:** A · **Esforço:** P · **Risco:** B
- **Depende de:** E012
- **Status:** [x]

### E055 — Pôr o seletor em pílulas na altura de controle
- **Onda:** 4 Componentes base
- **Tipo:** Padronização
- **Problema:** Os botões do seletor em pílulas têm 30 px dentro de uma moldura com 3 px de respiro: 36 px no total, fora das três alturas.
- **Usuário percebe:** O seletor de janela da tendência é mais baixo que os outros controles do painel.
- **Evidência:** src/design/SeletorEmPilulas.tsx:21, src/design/SeletorEmPilulas.tsx:12; achado A-13 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** botões: `min-h-[30px]` → `min-h-controle-p` (32); moldura: `p-[3px]` → `p-1` (total 40 px = `controle-m`).
- **Arquivos:** src/design/SeletorEmPilulas.tsx
- **Aceite:** `grep -c "\[" src/design/SeletorEmPilulas.tsx` = 0; altura computada do grupo = 40 px.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E021
- **Status:** [x]

### E056 — Compactar as linhas da tabela de indicadores e tirar a rolagem interna
- **Onda:** 4 Componentes base
- **Tipo:** Ajuste
- **Problema:** Cada linha traz nome + descrição de até 3 linhas (98–115 px) e a tabela fica numa caixa de 512 px com rolagem própria dentro da página.
- **Usuário percebe:** Vê 5 de 7 indicadores, rola a caixa e a página ao mesmo tempo.
- **Evidência:** src/design/TabelaIndicadores.tsx:98, src/design/TabelaIndicadores.tsx:128, src/design/TabelaIndicadores.tsx:141; achado T-27: CAP/var-familia-aberta--gravacao-exemplo__1366__claro--dobra.png, CAP/per-d-tabela-aberta-1366.png (linhas de 98–115 px; 7 linhas)
- **Mudança:** invólucro: `max-h-[32rem] overflow-auto` → `overflow-x-auto`; células: `py-3` → `py-2`; a descrição sai da linha e vira `title` do nome (continua inteira na gaveta, no bloco "Definição").
- **Arquivos:** src/design/TabelaIndicadores.tsx
- **Aceite:** a 1366×768 uma família de 7 indicadores aparece inteira sem rolagem interna; toda linha do corpo com altura ≤ 56 px.
- **Impacto:** A · **Esforço:** M · **Risco:** M
- **Depende de:** —
- **Status:** [x]

## Onda 5 Telas das tarefas frequentes

### E057 — Pôr as três contagens do cabeçalho do painel em uma linha
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** O cabeçalho empilha, para cada contagem da ficha, disco de 36 px + rótulo + número de 27 px + nota; "com indicadores" quebra em 2 linhas e passa 4 px da coluna. São contagens da ficha, não números do negócio.
- **Usuário percebe:** Abre o painel e o que salta é "6 · 6 · 11" em letras grandes, antes de qualquer número de verdade.
- **Evidência:** src/paineis/MoldeDePainel.tsx:270 (`p-[19px]`, `md:max-w-[74%]`), src/paineis/MoldeDePainel.tsx:275, src/paineis/MoldeDePainel.tsx:279; achados T-02 e A-30: CAP/painel-gravacao__exemplo__1366__claro--dobra.png ("com indicadores" em 2 linhas, 26 medidas)
- **Mudança:** cada item vira uma linha: `Icone` de 16 px + total em `numero text-numero font-semibold` + rótulo em `text-legenda text-suave` (a nota "de entrada / com indicadores / previstos" fica no `title`, que já existe); lista: `p-[19px] … md:max-w-[74%]` → `px-4 py-3`; itens `flex-row items-center gap-2 whitespace-nowrap`.
- **Arquivos:** src/paineis/MoldeDePainel.tsx
- **Aceite:** a 1366, o bloco `[aria-label="O que este painel traz"]` tem altura ≤ 56 px nos 13 painéis e nenhum item quebra de linha.
- **Impacto:** A · **Esforço:** P · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E058 — Reduzir a altura do cartão de cabeçalho do painel
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** O primeiro cartão de todo painel tem 450–552 px de altura a 1366 (21–26% da dobra), com altura mínima de 320 px, emblema de 132 px e 39–42% da altura sem conteúdo.
- **Usuário percebe:** Os números de verdade ficam apertados à direita e abaixo de um cartão que só diz o nome do painel.
- **Evidência:** src/paineis/MoldeDePainel.tsx:253, src/design/ChipDeIcone.tsx:11, src/paineis/MoldeDePainel.tsx:264, src/paineis/MoldeDePainel.tsx:268 (`md:max-w-[62%]`), src/design/tokens.css:484; achado T-02: CAP/painel-gravacao__exemplo__1366__claro--dobra.png, CAP/painel-visao-geral__exemplo__1920__escuro--dobra.png
- **Mudança:** tirar `min-h-[320px]`; emblema 132/58 → 96/40, com `.emblema { right: 24px; top: 24px }`, halo `inset: -20%` e aros de `14px`/`30px` → `10px`/`20px`; colunas de texto `md:max-w-[66%]` e `md:max-w-[62%]` → `md:pr-32`; `mt-[0.8rem]` → `mt-3`; pergunta do painel com `line-clamp-3` e `title`.
- **Arquivos:** src/paineis/MoldeDePainel.tsx, src/design/ChipDeIcone.tsx, src/design/tokens.css
- **Aceite:** a 1366, a soma das alturas dos filhos de `[data-cabecalho-do-painel]` (conteúdo, sem o esticar da fileira) é ≤ 304 px nos 13 painéis; `grep -c "max-w-\[6" src/paineis/MoldeDePainel.tsx` = 0.
- **Impacto:** A · **Esforço:** M · **Risco:** M
- **Depende de:** E057
- **Status:** [x]

### E059 — Baixar as alturas das fileiras de cartões para os números caberem na dobra
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** As fileiras têm altura mínima de 376 e 302 px e o gráfico reserva 150/112 px: a segunda fileira começa em y=586–636 e só 2 dos 5 cartões cabem inteiros a 1366×768.
- **Usuário percebe:** Vê dois números com gráfico e três cartões cortados no pé da tela; precisa rolar para ler um painel de 5 números.
- **Evidência:** src/design/tokens.css:627, src/design/tokens.css:635, src/design/CartaoNumero.tsx:185, src/paineis/BlocosDoPainel.tsx:132, src/paineis/CapaDaVisaoGeral.tsx:73; achado T-03: CAP/painel-financeiro__exemplo__1366__escuro--inteira.png, CAP/per-b-financeiro-exemplo-1366.png ("inteiros na dobra / mostrados" = 2 / 5 nos 13 painéis)
- **Mudança:** `.grade-1`: `minmax(376px, auto)` → `minmax(320px, auto)`; `.grade-2`: `minmax(302px, auto)` → `minmax(280px, auto)`; reserva do gráfico no cartão: `min-h-[150px]` → `min-h-16` (64) e `min-h-[112px]` → `min-h-12` (48); `min-h-[129px]` → `min-h-24`; `min-h-[72px]` → `min-h-16`.
- **Arquivos:** src/design/tokens.css, src/design/CartaoNumero.tsx, src/paineis/BlocosDoPainel.tsx, src/paineis/CapaDaVisaoGeral.tsx
- **Aceite:** a 1366×768, sem a faixa de exemplo, nos 13 painéis: a segunda fileira começa em y ≤ 470 e os cinco `[data-valor]` têm `bottom` ≤ 724; a 1440×900 os 5 cartões de número aparecem inteiros (`cartoesNumeroInteirosNaDobra` = 5).
- **Impacto:** A · **Esforço:** M · **Risco:** M
- **Depende de:** E058, E054
- **Status:** [x]

### E060 — Fazer os 13 painéis caberem no menu a 768 px de altura
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** A 768 px de altura a área de itens tem 455 px para 668 px de conteúdo e rola por dentro sem sinal: só 8 de 13 painéis ficam à vista.
- **Usuário percebe:** Acha que o sistema tem 9 painéis; em Sistemas, Pessoas, Sentinela e Visão o item marcado some.
- **Evidência:** src/casca/TrilhoLateral.tsx:36, src/casca/TrilhoLateral.tsx:106, src/casca/TrilhoLateral.tsx:158, src/casca/TrilhoLateral.tsx:171; achado T-06: CAP/painel-sistemas__sem-dado__1366__escuro--dobra.png
- **Mudança:** abaixo de 800 px de altura (`[@media(max-height:799px)]`): item do menu e "Sair" com `min-h-7` (28 px); lista com `gap-0`; título de grupo com `pt-2 pb-0`; no cartão do rodapé, "Conectado como" vira `sr-only` e o cartão fica em uma linha (`py-1`). Entre 800 e 959 px: `min-h-10` → `min-h-8`.
- **Arquivos:** src/casca/TrilhoLateral.tsx
- **Aceite:** a 1366×768, com os 13 painéis e o rodapé de administrador, `nav.scrollHeight <= nav.clientHeight` (13 itens à vista); todo item com altura ≥ 24 px.
- **Impacto:** A · **Esforço:** P · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E061 — Deixar todos os controles do topo com 40 px
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Padronização
- **Problema:** Na mesma linha do topo há controles de 36 px (seletores, chave de exemplo), 40 px (botões de ícone) e 42 px (busca), com recuos de 17, 38 e 45 px escritos à mão.
- **Usuário percebe:** A linha do topo parece desalinhada: a busca é mais alta que os seletores ao lado.
- **Evidência:** src/design/Seletor.tsx:29 (36 px, `pl-[2.375rem]`), src/casca/Topo.tsx:128, src/casca/Topo.tsx:129, src/casca/Topo.tsx:142, src/exemplo/ChaveDeExemplo.tsx:18; achados A-13, B-26 e A-30
- **Mudança:** seletor: `h-9` → `h-controle-m`, `pl-[2.375rem]` → `pl-10`; busca: `h-[42px] w-[204px] min-[1500px]:w-[228px]` → `h-controle-m w-52 largo:w-56`, `left-[17px]` → `left-4`, `pl-[45px]` → `pl-11`; chave de exemplo: `h-9` → `h-controle-m`.
- **Arquivos:** src/design/Seletor.tsx, src/casca/Topo.tsx, src/exemplo/ChaveDeExemplo.tsx
- **Aceite:** a 1366 e 1920, todos os controles da linha do topo com 40 px de altura computada; `grep -cE "\[[0-9.]+(px|rem)\]" src/casca/Topo.tsx src/design/Seletor.tsx` = 0 (fora `top-[var(…)]`).
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E021, E024
- **Status:** [x]

### E062 — Pôr "Indicadores por pergunta" em uma coluna, uma linha por pergunta
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** As perguntas ficam em duas colunas de botões altos: a 1366, 122 botões em 3 linhas, 43 em 4 e 5 em 5, com até 21 px de diferença de altura na mesma fileira.
- **Usuário percebe:** Uma lista de perguntas com alturas diferentes lado a lado; difícil de varrer.
- **Evidência:** src/paineis/MoldeDePainel.tsx:352, src/paineis/MoldeDePainel.tsx:166, src/paineis/MoldeDePainel.tsx:169; achado T-19: CAP/var-familia-aberta--gravacao-exemplo__1366__claro--dobra.png
- **Mudança:** grade: `grid items-start … lg:grid-cols-2` → `grid … grid-cols-1`; botão: `min-h-[4.25rem] … py-3.5` → `min-h-controle-g … py-2`; pergunta com `truncate` e `title`; o contador continua à direita.
- **Arquivos:** src/paineis/MoldeDePainel.tsx
- **Aceite:** a 1366, toda pergunta em 1 linha e todos os botões de pergunta fechados com a mesma altura (44 px).
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E021, E031
- **Status:** [x]

### E063 — Tirar o bloco vazio do cartão "Saúde das fontes"
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** O cartão é esticado pelo vizinho mais alto e o rodapé é empurrado para o fim (`mt-auto`): sobra um vazio de 54 a 144 px no meio.
- **Usuário percebe:** Um buraco branco no meio do cartão (41% da altura na Visão geral).
- **Evidência:** src/paineis/BlocosDoPainel.tsx:154, src/paineis/BlocosDoPainel.tsx:189; achado T-20: CAP/painel-visao-geral__exemplo__1366__claro--inteira.png (144 px vazios num cartão de 364 × 518)
- **Mudança:** a lista de fontes passa a ocupar a altura livre (`flex-1`) e cada linha divide essa altura por igual (`flex-1` na linha, mantendo o mínimo de 40 px); o rodapé perde o `mt-auto`.
- **Arquivos:** src/paineis/BlocosDoPainel.tsx
- **Aceite:** na Visão geral e na Gravação a 1366, entre o último item da lista e o rodapé do cartão a distância é < 32 px.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E048
- **Status:** [x]

### E064 — Ajustar à altura do conteúdo os blocos sem dado da Visão geral
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** Sem fonte ligada (estado real de hoje), "Precisa da sua atenção" e "Jornada do pedido" mantêm a altura de quando têm conteúdo e mostram só o título e uma frase.
- **Usuário percebe:** Dois retângulos brancos grandes no meio da página principal.
- **Evidência:** src/paineis/MoldeDePainel.tsx:335, src/paineis/CapaDaVisaoGeral.tsx:117, src/design/TrilhaDeEtapas.tsx:33; achado T-35: CAP/painel-visao-geral__sem-dado__1366__escuro--inteira.png (cartão de 354 × 401 px com 259 px vazios; jornada de 1100 × 236 px com 125 px vazios)
- **Mudança:** na linha do meio, quando o estado não é `ok`: acrescentar `items-start` (cada cartão com a altura do próprio conteúdo) e `[grid-auto-rows:auto]`; na trilha de etapas sem dado: coluna `h-20` → `h-10`.
- **Arquivos:** src/paineis/MoldeDePainel.tsx, src/design/TrilhaDeEtapas.tsx
- **Aceite:** com tudo "aguardando implantação", a 1366 e 1920, nenhum cartão da Visão geral tem bloco interno vazio de 32 px ou mais.
- **Impacto:** M · **Esforço:** P · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E065 — Aplicar as alturas de controle aos botões do painel
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Padronização
- **Problema:** Os controles do painel usam 36 px ("Sobre este painel"), 40 px ("ver as regras") e 48 px ("ver todos"), cada um escrito à mão.
- **Usuário percebe:** Três alturas de botão na mesma página.
- **Evidência:** src/paineis/MoldeDePainel.tsx:285, src/paineis/MoldeDePainel.tsx:324, src/paineis/BlocosDoPainel.tsx:84; achado A-13 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `min-h-9` do resumo "Sobre este painel" → `min-h-controle-m`; `min-h-12` de "ver todos" → `min-h-controle-m`; `min-h-10` de "ver as regras" → `min-h-controle-m`.
- **Arquivos:** src/paineis/MoldeDePainel.tsx, src/paineis/BlocosDoPainel.tsx
- **Aceite:** `grep -nE "min-h-(9|10|12)\b" src/paineis/*.tsx | grep -v "\.test\."` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E021
- **Status:** [x]

### E066 — Fazer o sexto cartão ocupar a fileira inteira ao abrir "ver todos"
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** Mostram-se 5 números e esconde-se 1; ao abrir, o sexto ocupa uma de três colunas e sobra um vazio de ≈ 730 × 335 px.
- **Usuário percebe:** Um clique para ver um único cartão a mais, com dois terços da fileira vazios.
- **Evidência:** src/paineis/textos.ts:2, src/paineis/MoldeDePainel.tsx:319, src/paineis/MoldeDePainel.tsx:316; achado T-21: CAP/var-ver-todos--visao-geral__1366__escuro--dobra.png
- **Mudança:** na segunda grade, quando o total de números abertos deixa um cartão sozinho na última fileira (total 6), esse cartão recebe `col-span-full`.
- **Arquivos:** src/paineis/MoldeDePainel.tsx
- **Aceite:** com "ver todos" aberto na Visão geral a 1366 e 1920, nenhuma fileira de cartões tem célula vazia (soma das larguras dos cartões da fileira = largura da grade, menos os vãos).
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E067 — Tirar a nota repetida "aguardando implantação" do seletor de empresa
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** A 1920 o mesmo estado aparece três vezes nos primeiros 140 px: nota ao lado do seletor de empresa, pílula do topo e pílula do cabeçalho.
- **Usuário percebe:** A tela repete o aviso em vez de mostrar conteúdo.
- **Evidência:** src/design/Seletor.tsx:42 (nota visível a partir de 1536 px), src/casca/Topo.tsx:123, src/paineis/MoldeDePainel.tsx:262; achado T-32: CAP/painel-visao-geral__exemplo__1920__escuro--dobra.png
- **Mudança:** nota do seletor: `hidden max-w-[11rem] … 2xl:inline` → `sr-only` (continua ligada ao campo por `aria-describedby`). Ficam a pílula do topo (estado dos dados) e a do cabeçalho (estado do painel).
- **Arquivos:** src/design/Seletor.tsx
- **Aceite:** a 1920, a frase "aguardando implantação" aparece no máximo 2 vezes na primeira dobra com dados de exemplo; `grep -c "max-w-\[11rem\]" src/design/Seletor.tsx` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E068 — Dar título (h1) do mesmo tamanho às três telas de entrada
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Correção
- **Problema:** `/entrar` não tem h1; "Definir a senha" usa h1 de 14 px cinza e "Perdi o autenticador" h1 de 16 px.
- **Usuário percebe:** As três telas do mesmo fluxo parecem de sistemas diferentes; leitor de tela não anuncia onde está.
- **Evidência:** src/auth/Entrar.tsx:246 (parágrafo, sem h1), src/auth/DefinirSenha.tsx:245 (`text-sm text-suave`), src/auth/PerdiAutenticador.tsx:32 (`text-base`); achados B-13, A-03 e T-30: CAP/entrar__ambiente-de-mentira__1366__claro--dobra.png, CAP/definir-senha__ambiente-de-mentira__1366__claro--dobra.png
- **Mudança:** as três telas ganham `<h1 className="text-titulo font-semibold text-texto">` ("Entrar", "Definir a senha de acesso", "Perdi o autenticador"); em /entrar a frase "Painel de gestão da diretoria" fica como apoio em `text-corpo text-suave`.
- **Arquivos:** src/auth/Entrar.tsx, src/auth/DefinirSenha.tsx, src/auth/PerdiAutenticador.tsx
- **Aceite:** teste: `getByRole("heading", { level: 1 })` existe em /entrar, /entrar/definir-senha e /entrar/perdi-o-autenticador, com o mesmo `fontSize` computado (18px).
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E045
- **Status:** [x]

### E069 — Agrupar no centro o painel de marca da tela de entrada
- **Onda:** 5 Telas das tarefas frequentes
- **Tipo:** Ajuste
- **Problema:** A 1920 a metade esquerda da entrada espalha chamada, lista e miniaturas pela altura (`justify-between`), com dois vãos de ≈ 235 px.
- **Usuário percebe:** Muito espaço parado; as miniaturas tracejadas no pé parecem conteúdo que não carregou.
- **Evidência:** src/casca/MolduraDaEntrada.tsx:23; achado T-29: CAP/entrar__ambiente-de-mentira__1920__claro--dobra.png, CAP/entrar__ambiente-de-mentira__1920__escuro--dobra.png (vãos lidos na captura)
- **Mudança:** `justify-between gap-10 p-12` → `justify-center gap-12 p-12` (blocos agrupados no centro vertical, 48 px entre eles).
- **Arquivos:** src/casca/MolduraDaEntrada.tsx
- **Aceite:** a 1920×1080, nenhum vão vertical entre blocos vizinhos da metade esquerda passa de 64 px.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

## Onda 6 Demais telas

### E070 — Centralizar a Administração e usar o cartão padrão
- **Onda:** 6 Demais telas
- **Tipo:** Ajuste
- **Problema:** A página é uma coluna de 768 px encostada à esquerda dentro de uma área de até 1600 px, com dois cartões feitos com `.cartao … p-5` em vez de `Superficie`.
- **Usuário percebe:** A 1920, um bloco de texto à esquerda e 800 px de nada à direita.
- **Evidência:** src/administracao/Administracao.tsx:33 (sem `mx-auto`), src/administracao/Administracao.tsx:42, src/administracao/Administracao.tsx:46; achados A-17 e T-28: CAP/administracao-injetada__unico__1920__claro--dobra.png (conteúdo = 40% da janela a 1920)
- **Mudança:** `flex max-w-3xl flex-col` → `mx-auto flex w-full max-w-leitura flex-col`; os dois `section` com `cartao … p-5` → `<Superficie como="section" className="flex flex-col gap-3">` (respiro padrão de 20 px).
- **Arquivos:** src/administracao/Administracao.tsx
- **Aceite:** a 1920, as margens esquerda e direita do `article` são iguais (diferença ≤ 1 px); `grep -c "cartao " src/administracao/Administracao.tsx` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E022
- **Status:** [x]

### E071 — Dar à página não encontrada o estado padrão e um caminho de volta
- **Onda:** 6 Demais telas
- **Tipo:** Correção
- **Problema:** Endereço inexistente mostra só um parágrafo cinza de 14 px ("Página não encontrada."), sem título e sem ação.
- **Usuário percebe:** Cai numa tela quase vazia e não tem onde clicar para voltar.
- **Evidência:** src/App.tsx:35, src/casca/previa/PreviaDaCasca.tsx:61, src/casca/previa/PreviaDaCasca.tsx:60; achado B-14 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** os três parágrafos → `<EstadoVazio tipo="sem-dado" tamanho="pagina" nivel="h1" titulo="Página não encontrada" acao={{ rotulo: "Voltar ao início", aoAcionar: () => navegar("/") }} />` (na prévia, o texto próprio de cada caso).
- **Arquivos:** src/App.tsx, src/casca/previa/PreviaDaCasca.tsx
- **Aceite:** em `/qualquer-coisa`: existe h1 "Página não encontrada" e um botão "Voltar ao início" que leva a `/`; `grep -rn "text-sm text-suave" src/App.tsx src/casca/previa` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E052
- **Status:** [x]

### E072 — Usar o campo padrão no seletor da página de estados do motor
- **Onda:** 6 Demais telas
- **Tipo:** Padronização
- **Problema:** A página interna `/dev/motor` desenha o seu `select` à mão (`px-2 py-1`, ≈ 30 px de altura), fora das alturas de controle.
- **Usuário percebe:** Só o desenvolvedor vê: um seletor menor e com outro desenho que o resto do sistema.
- **Evidência:** src/paginas/EstadosDoMotor.tsx:85; página criada depois das medições de tela — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `rounded-controle border border-borda bg-relevo px-2 py-1` → `campo w-auto min-h-controle-m` (a classe `.campo` com 40 px).
- **Arquivos:** src/paginas/EstadosDoMotor.tsx
- **Aceite:** `grep -c "px-2 py-1" src/paginas/EstadosDoMotor.tsx` = 0; `select` com 40 px de altura computada.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E021, E042
- **Status:** [x]

## Onda 7 Estados e retorno

### E073 — Mostrar na gaveta o valor do número que foi clicado
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** No modo de exemplo o cartão mostra valor, meta e gráfico; a gaveta do mesmo número mostra só a definição e "aguardando implantação".
- **Usuário percebe:** Clica em "9 ordens em risco" e o detalhe responde que o número não existe.
- **Evidência:** src/paineis/MoldeDePainel.tsx:412 (a gaveta só desenha definição, estado vazio e ficha); achado T-12: CAP/var-gaveta--gravacao-exemplo__1366__escuro--dobra.png, CAP/per-d-gaveta-aberta-1366.png (`percurso.json` → `d.gaveta.mostraOValor: false`)
- **Mudança:** no alto da gaveta, quando o cartão de origem tem valor: o mesmo desenho de valor do cartão (`Valor` de CartaoNumero, ou `ValorComUnidade` quando existir), a comparação e a meta; o estado vazio só aparece quando o cartão também não tem valor. Definição e fontes continuam embaixo.
- **Arquivos:** src/paineis/MoldeDePainel.tsx
- **Aceite:** com o exemplo ligado em /painel/gravacao, o texto de `[data-valor]` no cartão clicado e na gaveta é o mesmo; sem exemplo, a gaveta mostra o estado vazio como hoje.
- **Impacto:** A · **Esforço:** M · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E074 — Avisar quando a busca do topo não encontra painel
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** Digitar algo que não é nome de painel e apertar Enter não faz nada e não diz nada.
- **Usuário percebe:** Digita "faturamento", aperta Enter, a tela não muda; conclui que a busca está quebrada.
- **Evidência:** src/casca/Topo.tsx:82 (sai em silêncio); achados B-09 e T-14: CAP/per-e-busca-sem-resultado-1366.png (`percurso.json` → `e.buscaSemResultado`: URL igual, nenhuma mensagem)
- **Mudança:** sem correspondência: mostrar logo abaixo do campo, em `role="status"`, a frase "Nenhum painel com esse nome." (`text-legenda text-suave`, em quadro `rounded-controle bg-superficie shadow-sombra-2 px-3 py-2`, camada `z-popover`); o foco fica no campo; a frase some ao digitar.
- **Arquivos:** src/casca/Topo.tsx
- **Aceite:** teste: digitar "xyz" + Enter mostra "Nenhum painel com esse nome." com `role="status"` e o campo continua com o foco.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E075 — Confirmar que a senha foi salva
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** Ao salvar a senha, a tela volta para /entrar sem dizer que deu certo.
- **Usuário percebe:** Não sabe se a senha nova já vale; tenta de novo.
- **Evidência:** src/auth/DefinirSenha.tsx:235 (navega sem mensagem); achado B-18 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** navegar para `/entrar` com `state: { aviso: "senha-salva" }`; a tela Entrar mostra `<Aviso tom="sucesso">Senha salva. Entre com a nova senha.</Aviso>` acima do formulário.
- **Arquivos:** src/auth/DefinirSenha.tsx, src/auth/Entrar.tsx
- **Aceite:** teste: depois de concluir a definição de senha, /entrar mostra "Senha salva. Entre com a nova senha." com `role="status"`.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E049
- **Status:** [x]

### E076 — Usar o estado vazio padrão nas telas de permissão
- **Onda:** 7 Estados e retorno
- **Tipo:** Padronização
- **Problema:** Carregando, erro e "sem permissão" são parágrafos e blocos feitos à mão em dois arquivos (o bloco de erro é idêntico nos dois).
- **Usuário percebe:** Mensagens soltas no canto da tela, sem título nem ícone, diferentes dos outros estados do sistema.
- **Evidência:** src/auth/PaginaInicial.tsx:20, src/auth/PaginaInicial.tsx:30, src/auth/RotaProtegida.tsx:57, src/auth/RotaProtegida.tsx:68; achados B-19 e B-14 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** os seis blocos → `EstadoVazio tamanho="pagina" nivel="h1"`: `tipo="carregando"`, `tipo="erro"` com `acao` "Tentar de novo" (recarregar permissões) e `tipo="sem-permissao"` com o texto atual no `detalhe`.
- **Arquivos:** src/auth/PaginaInicial.tsx, src/auth/RotaProtegida.tsx
- **Aceite:** `grep -cE "<p |<div role=" src/auth/PaginaInicial.tsx src/auth/RotaProtegida.tsx` = 0 em cada um; teste: rota sem permissão expõe um h1 com o texto do estado `sem-permissao`.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E052
- **Status:** [x]

### E077 — Oferecer "Tentar de novo" no erro de permissões do menu
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** Quando a leitura das permissões falha, o menu mostra a mensagem de erro sem nenhuma ação.
- **Usuário percebe:** Fica com o menu vazio e uma frase de erro; só resolve recarregando a página.
- **Evidência:** src/casca/TrilhoLateral.tsx:114; achado B-20 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** acrescentar `acao={{ rotulo: TENTAR_DE_NOVO, aoAcionar: recarregarPermissoes }}` ao `EstadoVazio` do menu.
- **Arquivos:** src/casca/TrilhoLateral.tsx
- **Aceite:** teste: com erro de permissões, o menu mostra um botão que chama `recarregarPermissoes` uma vez ao clicar.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E078 — Explicar o menu quando nenhum painel foi liberado
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** Sem painel liberado, a lista de grupos é vazia e o menu fica em branco.
- **Usuário percebe:** Vê uma barra lateral vazia e não sabe se está carregando ou se não tem acesso.
- **Evidência:** src/casca/TrilhoLateral.tsx:115 (lista vazia não desenha nada); achado B-21 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** quando `grupos.length === 0` e o estado é `ok`: `<EstadoVazio tipo="sem-permissao" tamanho="cartao" titulo="Nenhum painel liberado" detalhe="Quem libera o acesso é o dono." />`.
- **Arquivos:** src/casca/TrilhoLateral.tsx
- **Aceite:** teste: menu com 0 painéis mostra "Nenhum painel liberado".
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E079 — Validar o formulário de entrada com mensagens próprias em português
- **Onda:** 7 Estados e retorno
- **Tipo:** Padronização
- **Problema:** O formulário de entrada usa a validação nativa do navegador (`required`), com balão no idioma do navegador; a definição de senha usa validação própria (`noValidate`).
- **Usuário percebe:** Campo vazio: num formulário aparece um balão do navegador, no outro uma frase do sistema.
- **Evidência:** src/auth/Entrar.tsx:44 (validação nativa), src/auth/DefinirSenha.tsx:142 (validação própria) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** formulário de entrada com `noValidate`; campo vazio mostra, pelo `Campo`, "Informe o e-mail." e "Informe a senha." abaixo do campo, com `aria-invalid`.
- **Arquivos:** src/auth/Entrar.tsx
- **Aceite:** teste: enviar /entrar vazio mostra "Informe o e-mail." ligado ao campo por `aria-describedby`; nenhum balão nativo (`form.noValidate === true`).
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E043
- **Status:** [x]

### E080 — Mostrar o estado de erro padrão quando uma tela quebra ao desenhar
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** Não há barreira de erro: `ErrorBoundary`/`componentDidCatch` aparecem 0 vezes em `src`. Um erro ao desenhar um painel deixa a janela em branco.
- **Usuário percebe:** Tela branca, sem mensagem nem botão.
- **Evidência:** src/App.tsx:36 (só o carregamento tem estado; nenhum estado para erro de desenho) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo `src/design/BarreiraDeErro.tsx` em volta do `Outlet` da casca: mostra `EstadoVazio tipo="erro" tamanho="pagina" nivel="h1"` com a ação "Tentar de novo" (recarrega a rota); menu e topo continuam de pé.
- **Arquivos:** src/design/BarreiraDeErro.tsx (novo), src/casca/Casca.tsx
- **Aceite:** teste: um filho que lança erro dentro da casca mostra um h1 com o texto do estado `erro` e o menu continua na tela.
- **Impacto:** M · **Esforço:** P · **Risco:** M
- **Depende de:** E052
- **Status:** [x]

### E081 — Usar o Aviso nas mensagens de "Perdi o autenticador"
- **Onda:** 7 Estados e retorno
- **Tipo:** Padronização
- **Problema:** Sucesso e erro do pedido são parágrafos sem cor nem moldura, diferentes dos avisos das outras telas de entrada.
- **Usuário percebe:** A confirmação "Pedido registrado" passa despercebida: é só mais uma linha de texto.
- **Evidência:** src/auth/PerdiAutenticador.tsx:42, src/auth/PerdiAutenticador.tsx:51 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `<p role="status">Pedido registrado…</p>` → `<Aviso tom="sucesso">`; `<p role="alert">Não foi possível…</p>` → `<Aviso tom="erro">`.
- **Arquivos:** src/auth/PerdiAutenticador.tsx
- **Aceite:** `grep -cE "<p role=" src/auth/PerdiAutenticador.tsx` ≤ 1 (só o estado "enviando"); as duas mensagens com o fundo do `Aviso`.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E049
- **Status:** [x]

### E082 — Dar estado de ponteiro ao cabeçalho ordenável da tabela
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** Os cabeçalhos "Indicador" e "Valor" ordenam a tabela, mas não mudam no ponteiro.
- **Usuário percebe:** Não descobre que pode ordenar a tabela.
- **Evidência:** src/design/TabelaIndicadores.tsx:62 (sem `hover:`) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** acrescentar `hover:text-texto` ao botão do cabeçalho.
- **Arquivos:** src/design/TabelaIndicadores.tsx
- **Aceite:** com o ponteiro sobre "Indicador", a cor computada do botão é a de `--texto`.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E083 — Dar estado de ponteiro à chave de exemplo ligada
- **Onda:** 7 Estados e retorno
- **Tipo:** Correção
- **Problema:** A chave "dados de exemplo" só tem hover quando está desligada; ligada (verde), não reage.
- **Usuário percebe:** Não percebe que o mesmo controle desliga o modo de exemplo.
- **Evidência:** src/exemplo/ChaveDeExemplo.tsx:19 (hover só no ramo desligado) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** ramo ligado: `bg-destaque text-sobre-destaque` → `bg-destaque text-sobre-destaque hover:brightness-95`.
- **Arquivos:** src/exemplo/ChaveDeExemplo.tsx
- **Aceite:** com o exemplo ligado e o ponteiro sobre a chave, `filter` computado = "brightness(0.95)".
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

## Onda 8 Navegação e acessibilidade

### E084 — Manter empresa e período ao trocar de painel
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** Menu, busca e os cartões de área abrem `/painel/<nome>` sem o recorte: o período escolhido se perde ao mudar de painel.
- **Usuário percebe:** Escolhe "Este trimestre", vai ao Comercial e está de volta em "Este mês" sem aviso.
- **Evidência:** src/casca/TrilhoLateral.tsx:129, src/casca/Topo.tsx:84, src/paineis/CapaDaVisaoGeral.tsx:91; achado T-13: CAP/per-c-periodo-trimestre-1366.png (`percurso.json` → `c.periodoSobreviveATrocaDePainel: false`)
- **Mudança:** os três destinos passam a levar a busca atual da URL (`?empresa=…&periodo=…`), montada por uma função única do recorte; setor e pessoa não são levados (valem só para o painel de origem).
- **Arquivos:** src/casca/TrilhoLateral.tsx, src/casca/Topo.tsx, src/paineis/CapaDaVisaoGeral.tsx
- **Aceite:** teste: com `?periodo=este-trimestre`, clicar em "Comercial" no menu leva a `/painel/comercial?periodo=este-trimestre` e o seletor mostra "Este trimestre".
- **Impacto:** A · **Esforço:** M · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E085 — Escrever o nome da página no título da aba
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** O título do documento é sempre "Promo 360": não há atribuição a `document.title` em `src` (0 ocorrências).
- **Usuário percebe:** Com três painéis abertos em abas, todas se chamam "Promo 360"; o histórico do navegador também.
- **Evidência:** index.html:7; achados B-15 e T-15 (campo `navegacao.tituloDaAba` = "Promo 360" nas 234 medidas)
- **Mudança:** um efeito por rota define `document.title` como "<nome da página> · Promo 360" (painéis: nome do painel; demais: "Entrar", "Definir a senha", "Administração", "Componentes", "Página não encontrada").
- **Arquivos:** src/App.tsx, src/paineis/PaginaPainel.tsx, src/auth/Entrar.tsx, src/auth/DefinirSenha.tsx, src/auth/PerdiAutenticador.tsx, src/administracao/Administracao.tsx
- **Aceite:** teste: em /painel/financeiro `document.title` = "Financeiro · Promo 360"; em /entrar = "Entrar · Promo 360".
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E086 — Acrescentar a ligação "Pular para o conteúdo"
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** Quem navega por teclado dá 24 Tabs (13 painéis e 7 controles) até o primeiro número, em toda página.
- **Usuário percebe:** Precisa atravessar o menu e o topo inteiros a cada troca de página.
- **Evidência:** src/casca/Casca.tsx:53 (primeiro elemento da casca; nenhum atalho antes dele), src/casca/Casca.tsx:73; achados B-16 e T-34 (`percurso.json` → `e.tabsAteOPrimeiroNumero: 24`)
- **Mudança:** primeiro elemento da casca: `<a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-aviso botao-leve">Pular para o conteúdo</a>`; `main` ganha `id="conteudo"` e `tabIndex={-1}`.
- **Arquivos:** src/casca/Casca.tsx
- **Aceite:** teste: o primeiro Tab da página foca "Pular para o conteúdo"; Enter leva o foco ao `main`.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E015
- **Status:** [x]

### E087 — Fechar o quadro de alertas ao clicar fora, no Esc e ao trocar de página
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** O quadro do sino só fecha no Esc com o foco dentro do próprio bloco; fica aberto ao clicar fora e ao navegar.
- **Usuário percebe:** O quadro continua por cima do painel depois que ele já foi para outra tela.
- **Evidência:** src/casca/Topo.tsx:164 (Esc só no bloco), src/casca/Topo.tsx:176; achados B-08 e T-11: CAP/per-f-alertas-abertos-exemplo-1366.png (`percurso.json` → `f.cliqueForaFecha: false`)
- **Mudança:** fechar em três casos: `pointerdown` fora do bloco, `Escape` em qualquer lugar do documento e mudança de rota; ao fechar por Esc, o foco volta ao botão do sino.
- **Arquivos:** src/casca/Topo.tsx
- **Aceite:** teste cobre os três casos e confere `document.activeElement` = botão do sino depois do Esc.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E088 — Manter o foco e o Esc dentro da gaveta depois de clicar no conteúdo
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** O diálogo da gaveta não é focável: ao clicar num texto dela o foco cai no `body` e o Esc deixa de fechar.
- **Usuário percebe:** Clica na definição para selecionar um trecho, aperta Esc e a gaveta não fecha.
- **Evidência:** src/design/Gaveta.tsx:82 (sem `tabIndex`), src/design/Gaveta.tsx:78 (o Esc é ouvido só neste invólucro); achado B-07 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** acrescentar `tabIndex={-1}` ao elemento com `role="dialog"` (o clique no conteúdo passa a focar o diálogo).
- **Arquivos:** src/design/Gaveta.tsx
- **Aceite:** teste: clicar num parágrafo da gaveta e teclar Esc fecha a gaveta.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E089 — Ligar o botão "ver alertas" de "Precisa da sua atenção"
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** A lista tem a ação "ver alertas" pronta, mas o painel não passa `aoVerAlertas`: os itens não levam a lugar nenhum.
- **Usuário percebe:** Lê o que precisa de atenção e não tem onde clicar.
- **Evidência:** src/design/ListaAtencao.tsx:34 (propriedade existe), src/design/ListaAtencao.tsx:166 (botão pronto), src/paineis/MoldeDePainel.tsx:338 (chamada sem a propriedade); fase 0 (botão não ligado) e achado T-10: CAP/per-a-visao-geral-exemplo-1366.png (4 itens, 0 com link)
- **Mudança:** o Molde passa `aoVerAlertas`, que rola a página até a seção "Alertas previstos" (`scrollIntoView` no título da seção) e põe o foco nele.
- **Arquivos:** src/paineis/MoldeDePainel.tsx
- **Aceite:** teste: na Visão geral, clicar em "Ver alertas" deixa o título "Alertas previstos" com o foco.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E090 — Rolar o item ativo do menu para a vista
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** Quando o menu rola por dentro, o item do painel aberto pode ficar escondido (0 usos de `scrollIntoView` em `src`).
- **Usuário percebe:** Abre "Sistemas" pela busca e o menu não mostra onde está.
- **Evidência:** src/casca/TrilhoLateral.tsx:106; achado T-06: CAP/painel-sistemas__sem-dado__1366__escuro--dobra.png (item marcado fora da vista)
- **Mudança:** ao mudar a rota, o item com `aria-current="page"` recebe `scrollIntoView({ block: "nearest" })`.
- **Arquivos:** src/casca/TrilhoLateral.tsx
- **Aceite:** numa janela de 1366×600, abrir /painel/sistemas deixa o item "Sistemas" inteiro dentro da área visível do menu.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E091 — Mostrar inteiro o contorno de foco do botão de pergunta
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** O cartão da pergunta tem `overflow-hidden`; o contorno de foco do botão, desenhado para fora, é cortado.
- **Usuário percebe:** Quem navega por teclado não vê em qual pergunta está.
- **Evidência:** src/paineis/MoldeDePainel.tsx:159 (`overflow-hidden`), src/paineis/MoldeDePainel.tsx:166 (botão); achado B-06 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** no botão da pergunta: acrescentar `focus-visible:-outline-offset-2` (contorno para dentro).
- **Arquivos:** src/paineis/MoldeDePainel.tsx
- **Aceite:** com Tab no botão de uma pergunta, o contorno de foco aparece nos quatro lados (captura do estado de foco no catálogo).
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E092 — Dar forma, além da cor, ao semáforo compacto
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** No menu, nas áreas e nas fontes o estado é uma bolinha de 8 px: só a cor distingue ok, atenção, crítico e sem dado.
- **Usuário percebe:** Quem não distingue verde de vermelho não sabe qual área está crítica.
- **Evidência:** src/design/Semaforo.tsx:34; achado B-12 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** o ponto compacto passa a ter 10 px e forma por estado: círculo cheio (ok), triângulo (atenção), quadrado (crítico), círculo vazado (sem dado), desenhados em `svg` com a cor atual.
- **Arquivos:** src/design/Semaforo.tsx
- **Aceite:** captura do catálogo em escala de cinza: os 4 estados do semáforo compacto têm contornos diferentes; `title` e texto `sr-only` continuam.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E093 — Tirar a opacidade da hora na pílula de semáforo
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** A hora ("· há 4 h") usa 80% de opacidade sobre fundo colorido: 3,87:1 no verde, 4,18:1 no âmbar e 4,47:1 no vermelho (mínimo 4,5:1).
- **Usuário percebe:** O texto mais miúdo da pílula quase some.
- **Evidência:** src/design/Semaforo.tsx:47; achados A-20 e T-33: CAP/catalogo-componentes__unico__1366__claro--inteira.png (medido; trecho não olhado de perto)
- **Mudança:** `font-normal opacity-80` → `font-normal`.
- **Arquivos:** src/design/Semaforo.tsx
- **Aceite:** `grep -c "opacity-80" src/design/Semaforo.tsx` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E094 — Corrigir o contraste do texto sobre a hachura do mapa de calor
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** O texto da célula sem valor tem 3,92:1 (claro) e 4,04:1 (escuro) sobre a hachura.
- **Usuário percebe:** O traço das células sem dado fica difícil de ler.
- **Evidência:** src/design/MapaCalor.tsx:64, src/design/tokens.css:851 (listra de `cinza-texto` a 28% sobre `cinza-fundo`), scripts/conferir-contraste.ts:85 (os degraus são conferidos; a hachura não); achados A-21 e A-22 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** `hachura text-cinza-texto` → `hachura text-texto`; em `conferir-contraste.ts`, acrescentar `texto('texto', 'cinza-texto@0.28/cinza-fundo', 'célula sem valor do mapa de calor, sobre a listra')`.
- **Arquivos:** src/design/MapaCalor.tsx, scripts/conferir-contraste.ts
- **Aceite:** `npx tsx scripts/conferir-contraste.ts` lista o par novo e sai com 0 (≥ 4,5:1 nos dois temas).
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E095 — Ampliar para 24 px o alvo da ligação "abrir no sistema"
- **Onda:** 8 Navegação e acessibilidade
- **Tipo:** Correção
- **Problema:** A ligação "abrir no <fonte>" do rodapé do cartão tem ≈ 17 px de altura (mínimo: 24).
- **Usuário percebe:** Difícil de acertar com o ponteiro no rodapé do cartão.
- **Evidência:** src/design/SeloOrigem.tsx:70; achado B-11 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** acrescentar `min-h-6` à ligação.
- **Arquivos:** src/design/SeloOrigem.tsx
- **Aceite:** altura computada da ligação ≥ 24 px.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

## Onda 9 Responsivo, textos e formatos

### E096 — Evitar a rolagem lateral da casca abaixo de 768 px
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Correção
- **Problema:** O sistema é de mesa, mas abaixo de 768 px o menu fica fixo com 216 px e o conteúdo sobra com 109–141 px: a página rola para o lado em 62 de 78 combinações.
- **Usuário percebe:** No celular vê o menu e uma tira de texto com uma palavra por linha.
- **Evidência:** src/casca/Casca.tsx:53 (linha sem quebra), src/casca/TrilhoLateral.tsx:97 (menu sempre visível); achado T-01: CAP/painel-visao-geral__exemplo__375__claro--dobra.png (largura da página 663 e 877 px numa janela de 375)
- **Mudança:** sem redesenhar: abaixo de `md`, o menu fica sempre recolhido (80 px) e o botão de abrir some (`max-md:hidden`); a linha do topo ganha `max-md:overflow-x-auto`; o conteúdo usa a largura que sobra.
- **Arquivos:** src/casca/Casca.tsx, src/casca/TrilhoLateral.tsx, src/casca/Topo.tsx
- **Aceite:** a 375×812, `document.documentElement.scrollWidth` = 375 nas rotas de painel, Administração e entrada.
- **Impacto:** M · **Esforço:** M · **Risco:** A
- **Depende de:** E027
- **Status:** [x]

### E097 — Grafar "Chega:" de um só jeito
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Padronização
- **Problema:** A mesma informação aparece como "Chega:" na lista de alertas previstos e "chega:" no cartão de alertas.
- **Usuário percebe:** A mesma palavra com e sem maiúscula na mesma página.
- **Evidência:** src/paineis/MoldeDePainel.tsx:381, src/paineis/BlocosDoPainel.tsx:75; achado B-30 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** "chega: " → "Chega: " em BlocosDoPainel.
- **Arquivos:** src/paineis/BlocosDoPainel.tsx
- **Aceite:** `grep -rn "chega: {" src` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E098 — Começar com maiúscula todo rótulo de ação
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Padronização
- **Problema:** Parte dos botões começa em minúscula ("tentar de novo", "ver todos os 6 números", "ver alertas") e parte em maiúscula ("Entrar", "Salvar").
- **Usuário percebe:** Botões do mesmo sistema escritos com regras diferentes.
- **Evidência:** src/design/textosDeEstado.ts:53, src/paineis/textos.ts:16, src/paineis/textos.ts:17, src/paineis/textos.ts:29, src/paineis/textos.ts:24, src/design/ListaAtencao.tsx:166, src/design/SeloOrigem.tsx:72; achado B-29 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** "Tentar de novo", "Ver todos os N números", "Mostrar só os cinco primeiros", "Ver as regras de todos", "Abrir o painel", "Ver alertas", "Abrir no <fonte>". Pílulas e nomes de estado continuam em minúscula (regra do padrão).
- **Arquivos:** src/design/textosDeEstado.ts, src/paineis/textos.ts, src/design/ListaAtencao.tsx, src/design/SeloOrigem.tsx
- **Aceite:** `grep -nE "= '(tentar|ver|mostrar|abrir) " src/design/textosDeEstado.ts src/paineis/textos.ts` = 0; testes de texto atualizados passam.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E099 — Usar um só termo para "dado que ainda não chegou"
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Padronização
- **Problema:** O mesmo estado é dito de 4 jeitos no mesmo painel: "aguardando implantação", "fonte ainda não ligada", "lugar reservado: o desenho aparece quando a fonte for ligada" e "nenhuma ligada ainda".
- **Usuário percebe:** Parece que são quatro situações diferentes.
- **Evidência:** src/design/textosDeEstado.ts:36, src/design/textosDeEstado.ts:14, src/design/textosDeEstado.ts:20, src/paineis/textos.ts:30; achado B-31: CAP/painel-visao-geral__sem-dado__1366__claro--dobra.png ("aguardando implantação" e "fonte ainda não ligada" no mesmo cartão)
- **Mudança:** termo único: "aguardando implantação" para o estado; rodapé do cartão: "fonte ainda não ligada" → "fonte: aguardando implantação"; `LUGAR_RESERVADO` → "o desenho aparece quando a fonte for ligada"; `NENHUMA_FONTE_LIGADA` → "nenhuma fonte ligada".
- **Arquivos:** src/design/textosDeEstado.ts, src/paineis/textos.ts
- **Aceite:** `grep -rnE "ainda não ligada|ligada ainda|lugar reservado" src --include=*.ts --include=*.tsx | grep -v "\.test\."` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E100 — Dizer "sistema de origem" em toda a interface
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Padronização
- **Problema:** A ligação da lista de atenção diz "abrir no sistema dono" (jargão interno); o resto da interface diz "sistema de origem".
- **Usuário percebe:** "Sistema dono" não é um termo que o diretor use.
- **Evidência:** src/design/ListaAtencao.tsx:144, src/design/textosDeEstado.ts:44; achado B-32 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** "abrir no sistema dono" → "Abrir no sistema de origem".
- **Arquivos:** src/design/ListaAtencao.tsx
- **Aceite:** `grep -rn "sistema dono" src --include=*.tsx --include=*.ts | grep -v "\.test\."` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E101 — Usar só "alerta" (e não "aviso") para o que pede ação
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Padronização
- **Problema:** "Aviso" aparece como sinônimo de alerta em três frases e também como nome da gravidade mais leve.
- **Usuário percebe:** Não sabe se "aviso" e "alerta" são a mesma coisa.
- **Evidência:** src/paineis/textos.ts:9, src/paineis/textos.ts:28, src/casca/Topo.tsx:181, src/design/ListaAtencao.tsx:68; achado B-33 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** "os avisos (só) começam" → "os alertas (só) começam" nas três frases; gravidade `informativa`: "aviso" → "informativo".
- **Arquivos:** src/paineis/textos.ts, src/casca/Topo.tsx, src/design/ListaAtencao.tsx
- **Aceite:** `grep -rnE "os avisos|: 'aviso'" src --include=*.ts --include=*.tsx | grep -v "\.test\."` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E102 — Trocar o marcador "[SUA META]" por texto legível
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Correção
- **Problema:** O marcador de rascunho "[SUA META]" aparece em 3 pontos da tela: cartão de número, tabela de indicadores e gaveta.
- **Usuário percebe:** Vê um texto entre colchetes em caixa alta, com cara de erro, repetido em toda linha da tabela.
- **Evidência:** src/design/textosDeEstado.ts:62, src/design/CartaoNumero.tsx:162, src/design/TabelaIndicadores.tsx:162, src/paineis/MoldeDePainel.tsx:415; achado B-34: CAP/per-d-tabela-aberta-1366.png
- **Mudança:** `SUA_META = '[SUA META]'` → `'meta a definir'` (minúscula, como os demais estados).
- **Arquivos:** src/design/textosDeEstado.ts
- **Aceite:** `grep -rn "\[SUA META\]" src --include=*.ts --include=*.tsx | grep -v "\.test\."` = 0.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E103 — Tirar o código de catálogo do subtítulo da gaveta
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Correção
- **Problema:** O subtítulo da gaveta mostra "P07.F1.I01 · grupo": código interno do catálogo de indicadores.
- **Usuário percebe:** Um código que não significa nada para quem usa, no lugar mais visível do detalhe.
- **Evidência:** src/paineis/MoldeDePainel.tsx:400; achado B-36: CAP/per-d-gaveta-aberta-1366.png
- **Mudança:** subtítulo: "código · grupo" → só o grupo; o código vai para o fim da gaveta, na linha "Código no catálogo" em `text-legenda text-suave`.
- **Arquivos:** src/paineis/MoldeDePainel.tsx
- **Aceite:** teste: o subtítulo da gaveta não casa com `/P\d\d\./`.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E104 — Reescrever as mensagens de erro com termos técnicos
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Correção
- **Problema:** Quatro mensagens mostram nome de variável de ambiente e código de erro do banco a quem usa.
- **Usuário percebe:** Lê "faltam VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY" e não sabe o que fazer.
- **Evidência:** src/auth/Entrar.tsx:211, src/auth/DefinirSenha.tsx:209, src/dados/fonteDasFichas.ts:62, src/dados/fonteDasFichas.ts:75; achado B-37 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** telas de entrada: "O sistema ainda não foi configurado. Avise o desenvolvedor."; fichas: "O sistema ainda não foi configurado. Avise o desenvolvedor." e "Não foi possível ler este painel agora. Tente de novo em instantes." (o código continua só no `console.error`, que já existe).
- **Arquivos:** src/auth/Entrar.tsx, src/auth/DefinirSenha.tsx, src/dados/fonteDasFichas.ts
- **Aceite:** `grep -rnE "VITE_|\(código" src --include=*.tsx --include=*.ts | grep -v "\.test\." | grep -v "import.meta.env"` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

### E105 — Dizer o próximo passo nas mensagens de erro genéricas
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Correção
- **Problema:** Três mensagens de erro dizem que falhou e não dizem o que fazer.
- **Usuário percebe:** "O banco não respondeu." — e agora?
- **Evidência:** src/design/textosDeEstado.ts:39, src/dados/fonteDasFichas.ts:68, src/auth/ProvedorDeAcesso.tsx:38; achado B-38 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** detalhe padrão do tipo `erro`: "Tente de novo em instantes."; "O banco não respondeu." → "Sem resposta do servidor. Confira a internet e tente de novo."; "Não foi possível conferir a confirmação em duas etapas." → "… Tente entrar de novo."
- **Arquivos:** src/design/textosDeEstado.ts, src/dados/fonteDasFichas.ts, src/auth/ProvedorDeAcesso.tsx
- **Aceite:** toda mensagem de erro em `textosDeEstado.ts`, `fonteDasFichas.ts` e `ProvedorDeAcesso.tsx` termina com uma frase no imperativo ("Tente…", "Confira…", "Avise…"); testes de texto passam.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E104
- **Status:** [x]

### E106 — Escrever hora e sinal negativo de um só jeito
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Padronização
- **Problema:** A hora aparece como "08h" na linha do dia e "8 h" no resto; o negativo como "-" no formato de moeda e "−" na cascata.
- **Usuário percebe:** "08h" e "8 h" na mesma tela; sinal de menos com dois desenhos.
- **Evidência:** src/design/LinhaDoDia.tsx:145, src/design/formato.ts:67, src/design/formato.ts:34, src/design/Cascata.tsx:29; achado B-39 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** linha do dia: "08h" → "8 h" (função de `formato.ts`); `formato.ts`: sinal "-" → "−" (U+2212), o mesmo da cascata.
- **Arquivos:** src/design/LinhaDoDia.tsx, src/design/formato.ts
- **Aceite:** teste de `formato.ts` cobre "−R$ 1,2 mil" e "8 h"; `grep -c "padStart(2" src/design/LinhaDoDia.tsx` = 0.
- **Impacto:** B · **Esforço:** P · **Risco:** M
- **Depende de:** —
- **Status:** [x]

### E107 — Alinhar à direita a coluna Meta da tabela de indicadores
- **Onda:** 9 Responsivo, textos e formatos
- **Tipo:** Padronização
- **Problema:** "Valor" e "Mediana" são alinhados à direita; "Meta", que também é número, é alinhada à esquerda.
- **Usuário percebe:** Não consegue comparar valor e meta correndo o olho pela coluna.
- **Evidência:** src/design/TabelaIndicadores.tsx:111 (cabeçalho "Meta"), src/design/TabelaIndicadores.tsx:158 (célula sem `text-right`) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** cabeçalho e célula de "Meta": `text-left` → `text-right`.
- **Arquivos:** src/design/TabelaIndicadores.tsx
- **Aceite:** na tabela aberta, `text-align` computado = right nas colunas Valor, Mediana e Meta.
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** —
- **Status:** [x]

## Onda 10 Blindagem

### E108 — Criar o conferidor de design com a regra de tamanhos de texto
- **Onda:** 10 Blindagem
- **Tipo:** Padronização
- **Problema:** Nada impede que um tamanho de texto fora dos papéis volte: o ESLint só confere fronteiras de importação e o `verificar` não olha classes.
- **Usuário percebe:** Nada na tela; evita que os 21 tamanhos de fonte voltem.
- **Evidência:** eslint.config.js:51 (única regra de design no lint), package.json:16 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo `scripts/conferir-design.ts` + `npm run design:conferir`, chamado dentro de `verificar`. Primeira regra: em `src` (fora testes) são proibidos `text-(xs|sm|base|lg|xl|Nxl)` e `text-[<n>rem|px]`; permitidos só `vitrine`, `cabecalho`, `numero-grande`, `numero`, `titulo`, `subtitulo`, `corpo`, `legenda`.
- **Arquivos:** scripts/conferir-design.ts (novo), package.json
- **Aceite:** `npm run design:conferir` sai com 0; acrescentar `text-sm` a um arquivo faz o comando sair com 1 e citar arquivo e linha.
- **Impacto:** M · **Esforço:** M · **Risco:** B
- **Depende de:** E029, E030, E031, E032, E033, E034, E035, E036, E013, E052, E044, E068, E071, E076
- **Status:** [x]

### E109 — Acrescentar ao conferidor a regra da grade de 4 px
- **Onda:** 10 Blindagem
- **Tipo:** Padronização
- **Problema:** Nada impede que espaçamentos em meio-passo ou em pixels soltos voltem.
- **Usuário percebe:** Nada na tela; mantém os respiros na escala 4/8/12/16/24/32/48/64.
- **Evidência:** src/design/tokens.css:18 (a escala existe; nada a confere) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** regra: em `p*`, `m*`, `gap*`, `space-*` são proibidos passos `.5` e valores `[…px|rem]`; exceções nomeadas no próprio script: geometria de gráfico (`FaixaPrevisao`, `TrilhaDeEtapas`).
- **Arquivos:** scripts/conferir-design.ts
- **Aceite:** `npm run design:conferir` sai com 0; acrescentar `gap-2.5` faz sair com 1.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E108, E026, E027, E028, E057, E058, E061, E055
- **Status:** [x]

### E110 — Acrescentar ao conferidor as regras de raio, camada, espaçamento de letra e opacidade
- **Onda:** 10 Blindagem
- **Tipo:** Padronização
- **Problema:** Nada impede que raios, z-index, `tracking` e opacidades escritos à mão voltem.
- **Usuário percebe:** Nada na tela; mantém 4 raios, 7 camadas com nome e 3 espaçamentos de letra.
- **Evidência:** tailwind.config.ts:73 (os raios têm token; nada confere o uso) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** regra: proibidos `rounded-(sm|md|lg|xl|2xl|3xl|[…])`, `z-<número>` e `z-[…]`, `tracking-[…]`, `/[0.…]`, `duration-<número>`, `min-[…px]:`.
- **Arquivos:** scripts/conferir-design.ts
- **Aceite:** `npm run design:conferir` sai com 0; acrescentar `z-50` faz sair com 1.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E108, E025, E015, E014, E023, E016, E024
- **Status:** [x]

### E111 — Acrescentar ao conferidor a regra de cor só por token
- **Onda:** 10 Blindagem
- **Tipo:** Padronização
- **Problema:** Nada impede cor escrita à mão em componente; hoje há 1 `bg-white` (o fundo do QR code, que precisa ser branco nos dois temas).
- **Usuário percebe:** Nada na tela; garante que tema claro e escuro continuem inteiros.
- **Evidência:** src/auth/Entrar.tsx:183 (única cor fora de token em TSX, exceção legítima) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** regra: em `*.tsx` são proibidos `#rgb`/`#rrggbb`, `rgb(`/`hsl(` literais e classes de cor fora da lista `CORES` (`bg-white`, `text-black`, `bg-gray-*`…); exceção nomeada: o QR code de Entrar.
- **Arquivos:** scripts/conferir-design.ts
- **Aceite:** `npm run design:conferir` sai com 0; acrescentar `text-gray-500` faz sair com 1.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E108
- **Status:** [x]

### E112 — Trazer para o repositório o medidor de telas usado nos aceites
- **Onda:** 10 Blindagem
- **Tipo:** Padronização
- **Problema:** As medidas de tela desta auditoria (cartões inteiros na dobra, texto cortado sem dica, blocos vazios, rolagem lateral) foram feitas por script descartável fora do repositório; os aceites dependem delas.
- **Usuário percebe:** Nada na tela; uma mudança que corte texto ou tire um número da dobra passa a ser vista antes de publicar.
- **Evidência:** package.json:16 (nenhum script de medida de tela; existe só `scripts/capturar-telas.ts`); medidas de origem em `_partes/telas-renderizadas.md` — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo `scripts/medir-telas.ts` + `npm run telas:medir` (não entra no `verificar`: precisa de navegador). Mede, a 1366×768, 1440×900 e 1920×1080: `scrollWidth` do documento, `cartoesNumeroInteirosNaDobra`, `y` do primeiro `[data-valor]`, textos cortados sem `title`, blocos internos vazios ≥ 32 px, altura dos controles do topo. Falha quando um limite do PADRAO-ALVO é passado. Só mede: não grava nem envia dado.
- **Arquivos:** scripts/medir-telas.ts (novo), package.json
- **Aceite:** `npm run telas:medir` imprime uma linha por rota e sai com 0 com os limites do PADRAO-ALVO (seção 9).
- **Impacto:** A · **Esforço:** M · **Risco:** B
- **Depende de:** E059, E060, E061, E009, E063, E064
- **Status:** [x]

### E113 — Criar o teste de um título (h1) por rota
- **Onda:** 10 Blindagem
- **Tipo:** Padronização
- **Problema:** Hoje há telas com 0 h1 e nada confere isso.
- **Usuário percebe:** Nada na tela; uma tela nova sem título passa a quebrar o teste.
- **Evidência:** src/auth/Entrar.tsx:246 (tela sem h1 hoje), src/App.tsx:35; achados B-13 e B-14 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** novo teste que monta cada rota de `App.tsx` (com acesso de mentira) e exige exatamente um `heading` de nível 1.
- **Arquivos:** src/App.test.tsx (novo ou ampliado)
- **Aceite:** `npm test` passa com o teste novo cobrindo /entrar, /entrar/definir-senha, /entrar/perdi-o-autenticador, /painel/:slug (4 estados), /administracao, /dev/componentes e rota inexistente.
- **Impacto:** M · **Esforço:** P · **Risco:** B
- **Depende de:** E068, E052, E071, E076
- **Status:** [x]

### E114 — Acrescentar ao catálogo a página da escala (texto, espaço, raio, altura, camada)
- **Onda:** 10 Blindagem
- **Tipo:** Padronização
- **Problema:** O catálogo de componentes mostra os componentes, mas não a escala: quem cria uma tela nova não vê os 8 papéis de texto nem as 3 alturas de controle.
- **Usuário percebe:** Só o desenvolvedor vê; é onde se confere se um tamanho novo é mesmo necessário.
- **Evidência:** src/design/catalogo/Catalogo.tsx:167 (página sem seção de escala) — NÃO VERIFICADO VISUALMENTE
- **Mudança:** nova seção "Escala" no catálogo: os 8 papéis de texto com a frase de exemplo, a régua de espaços, os 4 raios, as 3 sombras, as 3 alturas de controle e as 7 camadas, todos lidos dos tokens.
- **Arquivos:** src/design/catalogo/Catalogo.tsx
- **Aceite:** /dev/componentes tem a seção "Escala" com 8 linhas de texto, cada uma com o `font-size` computado igual ao do PADRAO-ALVO.
- **Impacto:** B · **Esforço:** M · **Risco:** B
- **Depende de:** E012, E013, E021, E015
- **Status:** [x]

### E115 — Atualizar a documentação dos tokens com os valores reais
- **Onda:** 10 Blindagem
- **Tipo:** Correção
- **Problema:** `docs/design/TOKENS.md` diverge do código em 6 valores (raio de controle, número grande, número, título, largura do menu e altura do topo).
- **Usuário percebe:** Nada na tela; quem lê a documentação aplica o valor errado.
- **Evidência:** docs/design/TOKENS.md:58 (diz 10px; o código tem 12px), docs/design/TOKENS.md:61 (2.5rem × 1.75rem), docs/design/TOKENS.md:62 (1.75rem), docs/design/TOKENS.md:63 (1.0625rem × 1.125rem), docs/design/TOKENS.md:66 (232px × 248px), docs/design/TOKENS.md:67 (68px × 70px); fase 0 — NÃO VERIFICADO VISUALMENTE
- **Mudança:** reescrever a tabela de tokens a partir de `tokens.css` depois das ondas 2 e 3, incluindo os papéis novos (`vitrine`, `subtitulo`), alturas, camadas, movimento e a cor `barra`.
- **Arquivos:** docs/design/TOKENS.md
- **Aceite:** todo valor citado em `docs/design/TOKENS.md` é igual ao de `src/design/tokens.css` (conferido por um teste que lê os dois arquivos).
- **Impacto:** B · **Esforço:** P · **Risco:** B
- **Depende de:** E010, E011, E012, E013, E017, E018, E019, E020, E016, E027
- **Status:** [x]

## Backlog além das 150

Não há etapa além das 150 (o plano tem menos de 150). Ficam aqui itens percebidos sem medida suficiente para virar etapa:

- Catálogo de componentes a 1366: 5 elementos além da borda direita (contados na medição; a origem não foi rastreada).
- [x] Rótulo visível nos seletores do topo e na busca (hoje só para leitor de tela). Feito: `Seletor` e `BuscaDePainel` mostram o rótulo acima do campo (legenda em caixa alta, ligada ao campo por `htmlFor`/`id`), o nome acessível continua o mesmo e a barra do topo passou a ter altura mínima em vez de fixa; teste em `Topo.test.tsx`.
- Campo de formulário com 16 px abaixo de 640 px de largura, para o iPhone não ampliar a tela ao focar (não medido em aparelho).
- Trechos em inglês nos textos das fichas dos painéis (não inventariados).
- Pré-carga da fonte Inter (a troca de fonte ao abrir não foi medida).
- Conferência das larguras 768, 1024 e 1440 px (não capturadas nesta auditoria).
- Estados de ponteiro dos demais controles (não capturados em imagem).
- Revisão, como imagem, dos 8 painéis que foram só medidos por script (a lista está em `_partes/telas-renderizadas.md`, seção do que não foi verificado).
- [x] Tirar o `!important` do rodapé do menu (src/casca/TrilhoLateral.tsx:166). Feito: o separador do bloco Sair usa a classe dedicada `.rodape-divisor` (src/design/tokens.css), com posição e fio próprios, também na regra de alto contraste; o `topo-borda !bottom-auto top-0` saiu de src/casca/TrilhoLateral.tsx.
- Aviso da prévia da casca feito à mão (src/casca/previa/PreviaDaCasca.tsx:66) passar a usar `Pilula`.

## Propostas além do refinamento

Mudam estrutura, fluxo, menu ou criam função nova. Não fazem parte do refinamento; ficam só como título, para decisão do dono.

- Leiaute próprio para celular (menu que abre por cima, topo em duas linhas) — o sistema é de mesa pela resposta Q2; achado T-01.
- "Precisa da sua atenção" como primeiro bloco da Visão geral, em largura inteira, com cada item abrindo o painel da área — muda a ordem dos blocos; achado T-10.
- Cabeçalho do painel como faixa de título de até 96 px, sem emblema e sem as contagens da ficha — muda a estrutura do primeiro bloco; achado T-02.
- "Alertas previstos" em grupos fechados com contagem — muda o fluxo de leitura da seção; achado T-24.
- Mostrar sempre os 6 números de entrada, sem o botão "ver todos" — muda a regra de quantos números aparecem; achado T-21.
- Administração em duas colunas e sem os seletores de recorte no topo — muda a estrutura da tela; achado T-28.
- Lista própria para os seletores de empresa e período no lugar da lista nativa do sistema — componente novo; achado T-31.
- Busca do topo também encontrar indicador, não só painel — função nova; achado T-14.
- Migalhas de setor e pessoa em faixa própria abaixo do topo — muda a estrutura da casca; achado T-08.
- Período escrito por extenso junto ao título do painel — elemento novo no cabeçalho; achado T-13.
- Sino com contagem e a mesma lista de "Precisa da sua atenção" — função nova, depende de dado real; achado T-11.

## Fora de escopo

Não são defeitos de desenho (regra de negócio, dado, banco, código ainda não ligado). Não viram etapa deste plano.

- Sino sem contagem e com texto fixo "nenhum alerta está ativo" enquanto a página mostra 4 itens de exemplo — a contagem vem do motor de alertas, não do desenho (src/casca/Topo.tsx:181).
- Topo nunca recebe `empresas` nem `atualizadoEm`: o seletor só tem "Todas as empresas" e a hora de atualização nunca aparece — falta ligar o dado (src/casca/Casca.tsx:67).
- Códigos de decisão ("Q8, Q14, Q53…") nos textos das fichas — o texto vem das fichas carregadas no banco; a correção é de conteúdo e passa pelo caminho de carga do repositório (achado B-35).
- Hook de saúde das fontes sem consumidor na tela — trabalho não ligado; terminar e ligar, não apagar (fase 0).
- Tokens de série de gráfico e outros 12 tokens de cor/efeito sem consumidor (achado A-24), 9 tokens `--espaco-*` sem uso (achado A-23) e 7 componentes só de catálogo — trabalho ainda não ligado; nenhum é removido por este plano.
- Chave de exemplo liberada por `podeAdministrar` enquanto o comentário do código fala em "master" — regra de permissão, não desenho.
- Frequência real de uso das telas (peso da fase 0 foi atribuído por leitura, sem telemetria).
