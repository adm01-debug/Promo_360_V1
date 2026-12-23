# 0010 — Entrada do painel: cinco números em destaque, o resto atrás de "ver todos"

- **Estado:** aguardando o dono
- **Data:** 2026-12-23
- **Quem decidiu:** agente (Claude, etapa 031) aplicou a regra do plano; a divergência com as fichas fica para o dono
- **Etapas afetadas:** 031 e toda etapa das Fases 6 e 7 que ligar os números de entrada de um painel

## Contexto

A regra da casa (Q75; seção 2 das melhorias) é: cada painel abre com no máximo cinco números. As fichas vigentes (`docs/paineis/fichas/NN.json`) trazem seis números de entrada em 12 dos 13 painéis (só Compras tem cinco).

## Opções

1. Mostrar os seis — contraria a regra dos cinco.
2. Mostrar os cinco primeiros da ficha e deixar os demais atrás de "ver todos" — cumpre a regra sem apagar nada da ficha.
3. Cortar o sexto número de cada ficha — muda a especificação aprovada dos painéis.

## Decisão

Opção 2, como a etapa 031 manda. O `MoldeDePainel` mostra os cinco primeiros na ordem da ficha; o botão "ver todos os N números" abre os demais no mesmo lugar e "mostrar só os cinco primeiros" recolhe. Nenhuma ficha foi alterada.

## O que o dono precisa responder

Para cada painel com seis números: **qual fica fora dos cinco?** Hoje é sempre o último da ficha, só pela ordem. A resposta pode ser "está bom assim", "troque a ordem na ficha" ou "tire o sexto".

## Consequência

- Enquanto não houver resposta, o sexto número continua a um clique.
- A resposta vira mudança na ordem das fichas (ou a retirada do sexto), nunca regra escondida na tela.
