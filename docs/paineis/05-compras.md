# Painel Compras

> **CORREÇÕES PENDENTES — análise do ecossistema, 23/12/2026.** Onde o texto abaixo divergir destes pontos, valem estes. Fonte e evidência: `../MELHORIAS-E-DECISOES.md`, seção 7, e `../analise-ecossistema/`.
> - Tolerância de recebimento vale como regra (DD-136): quantidade ±3%, unitário ±R$ 0,50, total ±R$ 50, atraso até 2 dias só registrado.
> - Prazo de cotação: 8 h úteis. Dado real hoje nos painéis da VPS (cerca de 3.350 itens contra 34 pedidos no Supply). O Supply marca pagamento como pago sozinho.


A pergunta que responde: a compra está protegendo a margem e o prazo do cliente?

Aprovado pelo dono em 23/12/2026 (Q22).

## Custo — a compra está protegendo a margem?
- **Economia realizada:** diferença entre o preço cotado no orçamento e o preço efetivamente pago, em valor e percentual. Fonte: Supply, Gifts.
- **Variação de preço:** quanto o custo de cada produto subiu ou caiu em relação à última compra. Fonte: Supply.
- **Custo comprado sobre o faturamento:** quanto de cada real vendido vai para o fornecedor. Fonte: Supply, Finance.
- **Compras de urgência:** quantas foram feitas fora do prazo normal, e o custo extra de frete e preço. Fonte: Supply.

## Prazo — a compra está atrasando o pedido?
- **Tempo do pedido fechado até a compra emitida.** É o principal: cada dia parado aqui sai do prazo do cliente. Fonte: Champions, Supply.
- **Fila aguardando compra,** em quantidade, valor e dias parados. Fonte: Supply.
- **Compras aguardando aprovação,** com o tempo médio de aprovação. Fonte: Supply.
- **Tempo de resposta das cotações** enviadas aos fornecedores. Fonte: Supply.

## Fornecedor — quem entrega e quem falha?
- **Entrega no prazo e completa,** por fornecedor. Fonte: Supply, Estoki.
- **Prazo prometido contra prazo real,** por fornecedor. Fonte: Supply, Estoki.
- **Reprovação na triagem:** quanto de cada fornecedor chega com defeito ou divergência. Fonte: Estoki.
- **Divergência entre pedido, recebimento e nota,** nas tolerâncias do manual (quantidade ±3%, valor unitário ±R$ 0,50, total ±R$ 50). Fonte: Supply, Estoki, Finance.
- **Concentração:** quanto da compra depende dos 3 maiores fornecedores. Fonte: Supply.

## Controle — a compra segue as regras?
- **Compras com cotação comparada** (pelo menos 2 fornecedores) contra compras diretas. Fonte: Supply.
- **Compras fora do fluxo,** feitas sem pedido de compra no sistema. Fonte: Supply, Finance.
- **Quem pediu e quem aprovou,** para garantir a regra de que quem pede não aprova. Fonte: Supply.

## Na tela de entrada
Cinco números: tempo do pedido fechado até a compra emitida, fila aguardando compra, entrega no prazo e completa, economia realizada e reprovação na triagem. O restante abre por clique, em cada família.

## Alertas
- **Compra aguardando aprovação há mais de 1 dia útil** — resumo das 8h.
- **Pedido fechado há mais de 2 dias úteis sem compra emitida** — resumo das 8h; WhatsApp na hora se o prazo do cliente estiver em risco.
- **Entrega de fornecedor atrasada que compromete a data prometida ao cliente** — WhatsApp na hora.
- **Divergência fora da tolerância entre pedido, recebimento e nota** — resumo das 8h.

Limites iniciais, ajustáveis pelo dono na tela de configurações.

## OKRs
- **Comprar mais rápido.** Resultado-chave: reduzir o tempo do pedido fechado até a compra emitida para [SUA META] dias.
- **Fornecedores confiáveis.** Resultado-chave: levar a entrega no prazo e completa a [SUA META]% e a reprovação na triagem abaixo de [SUA META]%.
- **Proteger a margem.** Resultado-chave: atingir [SUA META]% de economia realizada sobre o custo cotado.

Metas definidas depois de 3 meses de medição real.

## Recortes e níveis
Empresa → comprador. Por fornecedor, por produto, por pedido do cliente, por tipo de fornecedor (importadora, gravadora, fabricante, distribuidor).

## Armadilhas
- **Economia sem prazo engana:** um desconto de fornecedor que entrega atrasado custa mais do que economiza. Economia sempre ao lado da entrega no prazo e da reprovação na triagem.
- **"No prazo" precisa de regra única:** contra a data prometida pelo fornecedor na compra, não contra a data pedida.
- **Economia prevista não é economia realizada:** só conta o que foi efetivamente pago.

## Fontes
- https://www.jaggaer.com/blog/important-areas-to-track-procurement-kpis
- https://business.amazon.com/en/blog/procurement-kpis
- https://www.mindsprint.com/resources/blogs/procurement-key-performance-indicators
- https://goremy.ai/blog/articles/procurement-kpis-to-track
