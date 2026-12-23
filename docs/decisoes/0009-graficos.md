# 0009 — Gráficos: desenho próprio agora, biblioteca só com dado real

- **Estado:** decidida
- **Data:** 2026-12-23
- **Quem decidiu:** agente (Claude, etapa 020), seguindo o `AGENTS.md` ("Gráficos (Recharts) só entram quando houver dado real para desenhar")
- **Etapas afetadas:** 020, 024, 025 e a primeira etapa da F6 que desenhar série real

## Contexto

A F1 entrega os componentes sem nenhum número. A referência (Kinora) tem anel, rosca, barras com topo arredondado e linha com área em degradê. Nada disso pode ser desenhado na tela de negócio com dado de exemplo (espinha 2.4).

## Opções

1. Instalar a `recharts` agora — custo: cerca de 100 kB a mais no pacote sem nenhuma série real para desenhar; risco de alguém ligar dado de exemplo.
2. Desenhar em SVG próprio os gráficos pequenos e deixar a biblioteca para quando houver série real — custo zero de pacote hoje.

## Decisão

Opção 2.

- `src/design/graficos/tema.ts` é o tema único: a série principal usa a cor de destaque (`--destaque`), as séries de comparação são neutras, a grade é pontilhada e discreta, o texto usa a Inter. Devolve valores próprios para o claro e para o escuro e lê o tema ativo.
- `src/design/Tendencia.tsx` (minigráfico de linha ou de barras), `BarraEtapas`, `Cascata`, `MapaCalor`, `LinhaDoDia` e `LinhaDoPedido` são SVG ou CSS próprios, sem dependência.
- **A `recharts` é instalada na primeira etapa da F6 que desenhar série real**, e todo gráfico dela usa `temaDosGraficos()`. `grep -n "recharts" package.json` devolve vazio até lá.
- Nenhum gráfico é desenhado com dado de exemplo fora do catálogo interno (`/dev/componentes`), que traz a faixa "demonstração de componentes — não são números da empresa".

## Consequência

- Buraco na série aparece como falha na linha; nada é interpolado.
- Série com menos pontos que o mínimo mostra "histórico em formação" (Q55).
- Todo gráfico tem texto alternativo com primeiro valor, último valor e período.
- Anel e rosca da referência ficam para a etapa que tiver o dado; o traço (grosso, ponta arredondada) já está descrito em `docs/design/REFERENCIA-VISUAL.md`.
