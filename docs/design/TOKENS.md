# Tokens de design

Fonte única: `src/design/tokens.css`, importado por `src/index.css`. O Tailwind lê os tokens em `tailwind.config.ts`; nas telas a cor entra só por classe (`bg-superficie`, `text-suave`, `text-ok-texto`…). Nenhuma cor solta em `.tsx` (gráfico em SVG usa `currentColor` com classe de cor): `grep -rnE "#[0-9a-fA-F]{3,8}|rgb\(" src --include=*.tsx` devolve vazio.

Referência: `docs/design/REFERENCIA-VISUAL.md` (Kinora, Q91; verde-limão, Q92). Valores escritos à mão, olhando as três capturas; nada copiado do template.

`src/design/tokens.test.ts` confere que o tema claro e o escuro têm a mesma lista de tokens. `scripts/conferir-contraste.ts` (etapa 029) confere o contraste dos pares usados.

## Cores (canais RGB)

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--pagina` | `228 232 234` | `0 0 0` | Fora da moldura da janela |
| `--fundo` | `245 247 248` | `5 5 6` | Fundo da página |
| `--superficie` | `255 255 255` | `14 16 17` | Cartão, trilho, topo, gaveta |
| `--relevo` | `242 244 245` | `18 20 21` | Degrau acima da superfície: linha em foco, controle dentro do cartão |
| `--realce` | `240 242 243` | `28 29 31` | Item sob o ponteiro, seletor em pílula |
| `--borda` | `229 231 235` | `30 30 31` | Divisória e contorno de controle |
| `--borda-controle` | `128 135 145` | `112 118 126` | Borda de campo, seletor e botão leve: 3:1 contra a superfície (etapa 029) |
| `--lateral` | `238 241 242` | `0 0 0` | Barra lateral e painel de marca da entrada: um degrau entre o fundo e o cartão |
| `--campo` | `238 241 242` | `23 24 24` | Busca do topo |
| `--texto` | `10 10 10` | `255 255 255` | Texto principal e números |
| `--texto-secundario` | `64 67 63` | `213 216 215` | Texto do seletor em pílula |
| `--sutil` | `99 103 104` | `178 180 182` | Saudação e pergunta do cabeçalho |
| `--suave` | `104 105 105` | `142 142 142` | Rótulo, legenda, unidade |
| `--destaque` | `154 230 0` | `154 230 0` | A única cor de destaque (Q92): botão principal, série do gráfico, item ativo |
| `--sobre-destaque` | `16 20 1` | `16 20 1` | Texto sobre o destaque: sempre escuro |
| `--destaque-texto` | `76 122 2` | `154 230 0` | Texto e ícone na cor de destaque; no claro, tom fechado para passar no contraste |
| `--destaque-suave` | `236 249 208` | `30 44 8` | Pílula do item ativo, fundo do ícone em círculo |
| `--barra` | `76 122 2` | `154 230 0` | Preenchimento de barra de progresso sobre a trilha (3:1) |
| `--foco` | `76 122 2` | `154 230 0` | Anel de foco (2 px) |
| `--trilha` | `230 233 230` | `35 35 37` | Trilha de barra e de anel |
| `--bolha` | `49 51 52` | `49 51 52` | Fundo do rótulo flutuante do gráfico |
| `--bolha-texto` | `255 255 255` | `255 255 255` | Texto do rótulo flutuante |
| `--cinza-fundo` | `233 236 240` | `36 39 42` | Fundo de "sem dado" e "aguardando implantação": cinza nunca é verde |
| `--cinza-texto` | `84 90 100` | `176 182 190` | Texto de "sem dado" e "aguardando implantação" |
| `--ok-fundo` | `214 243 233` | `8 56 44` | Semáforo "ok" |
| `--ok-texto` | `0 104 79` | `110 231 190` | Semáforo "ok": verde fechado, diferente do destaque |
| `--ambar-fundo` | `255 237 213` | `70 44 10` | Semáforo "atenção" |
| `--ambar-texto` | `138 66 0` | `255 200 140` | Semáforo "atenção" |
| `--critico-fundo` | `254 226 226` | `84 22 22` | Semáforo "crítico" |
| `--critico-texto` | `170 20 20` | `255 196 196` | Semáforo "crítico" |
| `--erro-fundo` | `253 226 226` | `80 24 24` | Falha da tela (não é estado de indicador) |
| `--erro-texto` | `153 27 27` | `254 202 202` | Falha da tela |

Estado nunca vem só pela cor: `Pilula` e `Semaforo` sempre trazem ícone e texto. A cor de destaque nunca indica estado.

## Cartão

O plano chama estes tokens de "vidro". Por decisão do dono (Q91) o valor é o cartão do Kinora: fundo sólido com degradê vertical leve, borda de 1 px em degradê (realce no topo no tema escuro), sombra macia, **sem desfoque**. O modo desempenho (`data-vidro='desligado'`) tira o degradê, a sombra, os halos e o desfoque do topo.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--vidro-preenchimento` | branco até quase-branco, de cima para baixo | branco a 6% no topo, 1,8% a 42%, transparente embaixo | Degradê vertical do cartão, sobre `--superficie` |
| `--vidro-borda` | preto a 7% | branco a 9% | Borda de 1 px de bloco dentro do cartão, do topo e da barra lateral |
| `--vidro-aresta` | preto de 5% a 10%, de cima para baixo | branco de 24% no alto a 5% | A borda de 1 px do cartão é este degradê: no escuro, realce no topo |
| `--vidro-sombra` | `0 1px 2px` a 4% + `0 16px 32px -20px` a 18% | filete interno branco a 5% + `0 22px 44px -22px` preto a 95% | Sombra macia: o cartão sai do fundo |
| `--chip-fundo` / `--chip-anel` | destaque a 16% / anel de 1 px no tom fechado a 24% | destaque a 13% / anel de 1 px a 30% com brilho | Chip de ícone (`ChipDeIcone`): decoração, não diz estado |
| `--ativo-fundo` / `--ativo-anel` | branco / anel de 1 px com sombra curta | degradê de destaque de 20% a 6% / anel com brilho | Item ativo da barra lateral (`.item-ativo`) |
| `--vidro-desfoque` | `0px` | `0px` | Mantido pelo nome do plano; o Kinora não usa desfoque |
| `--sombra-1` | `0 1px 2px` a 5% | `0 1px 2px` preto a 50% | Controle |
| `--sombra-2` | `0 6px 16px -6px` a 12% | `0 8px 20px -8px` preto a 70% | Dica flutuante, menu |
| `--sombra-3` | `0 24px 48px -16px` a 22% | `0 28px 56px -16px` preto a 85% | Gaveta |
| `--fundo-mancha-1` / `--fundo-mancha-2` / `--fundo-mancha-3` | branco a 95% / destaque a 14% / destaque a 7% | branco a 5% / destaque a 11% / destaque a 4,5% | Profundidade do fundo (`Fundo`): mancha clara no alto, halo verde-limão no canto de cima à direita e outro, mais fraco, embaixo à esquerda |
| `--veu` | preto a 32% | preto a 62% | Escurecimento atrás da gaveta |

## Forma, espaço e texto (iguais nos dois temas)

| Token | Valor | Uso |
|---|---|---|
| `--raio-cartao` | `20px` | Cartão |
| `--raio-controle` | `12px` | Botão, campo, seletor, item do menu |
| `--raio-painel` | `var(--raio-controle)` | Painel interno: o mesmo do controle |
| `--raio-item` | `var(--raio-controle)` | Linha de lista: o mesmo do controle |
| `--raio-bolha` | `8px` | Rótulo flutuante, marca, topo de barra |
| `--raio-pilula` | `999px` | Pílula e ponto |
| `--vao-da-grade` | `16px` | Vão entre cartões |
| `--texto-vitrine` | `2.25rem` | `text-vitrine`: chamada da tela de entrada |
| `--texto-pagina` | `1.5rem` | `text-cabecalho`: título da página |
| `--texto-numero-grande` | `1.75rem` | `text-numero-grande`: número do cartão |
| `--texto-numero` | `1.25rem` | `text-numero`: número ao lado de ícone |
| `--texto-titulo` | `1.125rem` | `text-titulo`: título de bloco |
| `--texto-subtitulo` | `1rem` | `text-subtitulo`: título de cartão e unidade |
| `--texto-corpo` | `0.875rem` | `text-corpo`: texto corrido e controle |
| `--texto-legenda` | `0.75rem` | `text-legenda`: rótulo e legenda; piso da escala |
| `--largura-trilho` | `248px` | Barra lateral aberta (216 px até 1440 px de janela) |
| `--largura-trilho-recolhido` | `80px` | Barra lateral recolhida |
| `--altura-topo` | `70px` | Topo |
| `--largura-conteudo` | `1600px` | `max-w-conteudo`: largura máxima da página |
| `--duracao` | `200ms` | `duration-padrao`: única duração de transição |
| `--curva` | `cubic-bezier(0.2, 0, 0, 1)` | `ease-padrao`: única curva |

Nomes que vivem em `tailwind.config.ts`:

| Nome | Valor | Uso |
|---|---|---|
| `controle-p` / `controle-m` / `controle-g` | 32 / 40 / 44 px | Altura de controle: dentro de linha, padrão, formulário |
| `z-base`, `z-fixo`, `z-lateral`, `z-topo`, `z-popover`, `z-gaveta`, `z-aviso` | 1, 10, 21, 30, 40, 50, 60 | Camadas, de baixo para cima (a moldura da janela usa 40 e 41, em CSS) |
| `tracking-rotulo`, `tracking-marca`, `tracking-codigo` | 0,08 / 0,18 / 0,3 em | Rótulo em caixa alta, marca e código de 6 dígitos |
| `largo:`, `amplo:` | 1500 e 1700 px | Larguras em que o topo mostra mais texto |
| `max-w-leitura` | 48 rem | Coluna de leitura |

O que confere: `npm run design:conferir` (nenhum valor solto nas telas), `npm run telas:medir` (limites medidos em navegador) e `src/design/documentacao.test.ts` (esta página igual a `tokens.css`).

## Onde o plano diverge da referência

| Texto da etapa | O que vale | Por quê |
|---|---|---|
| "destaque em preto" | destaque verde-limão `#9ae600` | Q92 |
| "vidro fosco com desfoque" | cartão sólido, sem desfoque | Q91, `REFERENCIA-VISUAL.md` |
| raio 28 px e 14 px | 20 px e 12 px | `REFERENCIA-VISUAL.md`, item "Cartão" |

## Passada de fidelidade (23–27/12/2026): medidas adotadas da referência

Os valores abaixo foram medidos na referência em dezembro de 2026. O plano de design (`docs/auditoria-design/PLANO-150.md`) ajustou depois a escala de texto, os espaços, os raios e os discos de ícone: **onde esta tabela diverge das tabelas de cima, valem as de cima**. O código é nosso: nenhum HTML, CSS, nome de classe, ícone, imagem ou texto do template entrou no repositório.

| O quê | Medida adotada |
|---|---|
| Moldura da janela | recuo de 8 px (16 px a partir de 1500 px de largura), raio 22 px, aro de 1 px em degradê |
| Barra lateral | 216 px (248 px em janela larga); recolhida 76 px com item de 48 px; item com altura mínima de 44 px, texto 14 px, raio 12 px, ícone 20 px; item ativo com lavagem na cor de destaque, brilho e aro em degradê |
| Topo | 70 px de altura; botões de 40 × 40 px com ícone de 24 px; busca de 204 × 42 px (228 px em janela larga) |
| Cartão | raio 20 px, respiro 20 px (24 px no cartão largo); cinco camadas: brilho em diagonal, dois reflexos, degradê e aro em degradê na borda de 1 px; halo de borda |
| Grade | vão de 14 px; 1ª linha `1,586fr 0,981fr 0,933fr` (mín. 376 px); 2ª linha `1fr 1fr 1,03fr` (mín. 302 px); linha de dois `0,786fr 1fr` (mín. 245 px); duas colunas a partir de 680 px e três a partir de 1080 px **da largura do conteúdo** |
| Texto | título da página 34 px médio; título de cartão 18 px seminegrito; número grande 28 px seminegrito com unidade de 16 px; rótulo 13 px; descrição 15 px com entrelinha 1,7 |
| Disco de ícone | 36 px (34 e 46 nas variantes), degradê de três paradas, anel cônico, brilho radial; desenho de 22 px com traço 2,25, em degradê vertical e sombra de 2 px; tons destaque, âmbar e neutro |
| Painel interno de vidro | raio 16 px, respiro 19 px, desfoque de 8 px |
| Seletor em pílula | raio total, fundo de realce, texto 14 px médio |
| Linha de lista | raio 11 px, fundo de relevo, título 14,5 px, apoio 12,5 px |
| Anel | caixa de 160, raios 74 / 57 / 40, traço 12 com ponta redonda, trilha discreta, brilho de 6 px |
| Rosca | caixa de 190, raio 76, traço 38, total no centro |
| Barras | até 18 px de largura, topo redondo, degradê vertical; a mais recente em destaque pleno |
| Linha | traço 2 px, curva suave, área em degradê de 28% a 0, grade tracejada `4 4`, pontos de 8 px com aura (o mais recente maior) |
| Rótulo flutuante | raio 8 px, 12 px médio, seta de 8 px |

Ajustes por contraste (o medido reprovava para texto): `--suave` no claro ficou `104 105 105` (medido `109 110 110`); o traço fantasma passou de 20% para 14% de opacidade.

O que não foi trazido, de propósito: a ilustração do corpo e os banners com foto (no lugar do desenho, o cartão largo leva o disco de ícone do painel em tamanho grande), a bandeira de idioma e o retrato do usuário.
