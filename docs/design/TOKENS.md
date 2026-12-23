# Tokens de design

Fonte única: `src/design/tokens.css`, importado por `src/index.css`. O Tailwind lê os tokens em `tailwind.config.ts`; nas telas a cor entra só por classe (`bg-superficie`, `text-suave`, `text-ok-texto`…). Nenhuma cor solta em `.tsx` (gráfico em SVG usa `currentColor` com classe de cor): `grep -rnE "#[0-9a-fA-F]{3,8}|rgb\(" src --include=*.tsx` devolve vazio.

Referência: `docs/design/REFERENCIA-VISUAL.md` (Kinora, Q91; verde-limão, Q92). Valores escritos à mão, olhando as três capturas; nada copiado do template.

`src/design/tokens.test.ts` confere que o tema claro e o escuro têm a mesma lista de tokens. `scripts/conferir-contraste.ts` (etapa 029) confere o contraste dos pares usados.

## Cores (canais RGB)

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--fundo` | `241 243 245` | `5 5 6` | Fundo da página |
| `--superficie` | `255 255 255` | `14 16 17` | Cartão, trilho, topo, gaveta |
| `--relevo` | `245 246 248` | `24 27 29` | Degrau acima da superfície: linha em foco, controle dentro do cartão |
| `--borda` | `226 229 233` | `38 41 43` | Divisória e contorno de controle |
| `--borda-controle` | `128 135 145` | `112 118 126` | Borda de campo, seletor e botão leve: 3:1 contra a superfície (etapa 029) |
| `--texto` | `10 12 14` | `244 245 246` | Texto principal e números |
| `--suave` | `92 98 108` | `160 166 174` | Rótulo, legenda, unidade |
| `--lateral` | `247 248 250` | `9 10 11` | Barra lateral e painel de marca da entrada: um degrau entre o fundo e o cartão |
| `--destaque` | `154 230 0` | `154 230 0` | A única cor de destaque (Q92): botão principal, série do gráfico, item ativo |
| `--sobre-destaque` | `18 24 4` | `18 24 4` | Texto sobre o destaque: sempre escuro |
| `--destaque-texto` | `58 102 0` | `154 230 0` | Texto e ícone na cor de destaque; no claro, tom fechado para passar no contraste |
| `--destaque-suave` | `236 249 208` | `30 44 8` | Pílula do item ativo, fundo do ícone em círculo |
| `--foco` | `58 102 0` | `154 230 0` | Anel de foco (2 px) |
| `--cinza-fundo` / `--cinza-texto` | `233 236 240` / `84 90 100` | `36 39 42` / `176 182 190` | "sem dado", "aguardando implantação": cinza nunca é verde |
| `--ok-fundo` / `--ok-texto` | `214 243 233` / `0 104 79` | `8 56 44` / `110 231 190` | Semáforo "ok": verde fechado e azulado, diferente do destaque |
| `--ambar-fundo` / `--ambar-texto` | `255 237 213` / `138 66 0` | `70 44 10` / `255 200 140` | Semáforo "atenção" |
| `--critico-fundo` / `--critico-texto` | `254 226 226` / `170 20 20` | `84 22 22` / `255 196 196` | Semáforo "crítico" |
| `--erro-fundo` / `--erro-texto` | `253 226 226` / `153 27 27` | `80 24 24` / `254 202 202` | Falha da tela (não é estado de indicador) |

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
| `--raio-cartao` | `20px` | Cartão (o plano citava 28 px; vale a referência do Kinora) |
| `--raio-controle` | `10px` | Botão, campo, seletor, item do trilho (o plano citava 14 px) |
| `--raio-pilula` | `999px` | Pílula e ponto |
| `--espaco-1` … `--espaco-12` | `4px` … `48px` | Passos de 4 px; respiro interno do cartão = `--espaco-6` (24 px) |
| `--texto-numero-grande` | `2.5rem` | Número de destaque |
| `--texto-numero` | `1.75rem` | Número do cartão |
| `--texto-titulo` | `1.0625rem` | Título de cartão (peso 600) |
| `--texto-corpo` | `0.875rem` | Texto corrido |
| `--texto-legenda` | `0.75rem` | Rótulo e legenda |
| `--largura-trilho` / `--largura-trilho-recolhido` | `232px` / `76px` | Barra lateral aberta e recolhida |
| `--altura-topo` | `68px` | Topo |

## Onde o plano diverge da referência

| Texto da etapa | O que vale | Por quê |
|---|---|---|
| "destaque em preto" | destaque verde-limão `#9ae600` | Q92 |
| "vidro fosco com desfoque" | cartão sólido, sem desfoque | Q91, `REFERENCIA-VISUAL.md` |
| raio 28 px e 14 px | 20 px e 10 px | `REFERENCIA-VISUAL.md`, item "Cartão" |
