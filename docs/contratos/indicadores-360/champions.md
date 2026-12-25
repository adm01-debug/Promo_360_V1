# Fonte `champions` — o que entrega na porta `indicadores-360`

Porta: `GET /rest/v1/rpc/indicadores_360_champions` do banco do Champions; chave no cabeçalho `X-Indicadores-Chave`.
Ligada em 25/12/2026. Estreia declarada: **05/01/2027**; antes dela a porta responde sem itens e o painel não mostra número.
O contrato do lado do Champions está em `docs/contratos/indicadores-360-champions.md` do repositório dele.

## Já entrega

| Código | O que é | De onde sai no Champions |
|---|---|---|
| `P02.F3.I01` | Faturado no mês contra a meta | pedidos reais formalizados, desde a estreia |
| `P02.F3.I03` | Valor médio por pedido | os mesmos pedidos |
| `P01.F2.I04` | Meta do mês | metas de venda do mês |
| `P01.F4.I02` | Pedidos em cada etapa, e o total | pedidos confirmados, em preparação e enviados |
| `P01.F4.I03` | Valor parado em cada etapa, e o total | idem |
| `P02.F6.I01` | Desconto concedido no mês | orçamentos reais com desconto |
| `P02.F6.I06` | Comissão apurada no mês | comissões do mês |

Nenhum vem por empresa emissora, vendedor ou cliente ainda: só o total.

## Falta entregar

| Código | O que falta lá |
|---|---|
| `P02.F1.I04`, `P02.F1.I07`, `P02.F2.I06` | desfecho e motivo de perda obrigatórios em todo orçamento |
| `P01.F4.I01`, `P01.F4.I04` a `P01.F4.I10` | histórico de mudança de etapa e retorno das etapas de produção |
| `P04.F8.I02`, `P04.F8.I03` | pedido formalizado sem pagamento e comissão sobre pedido cancelado, com link |
| Alertas `A-P02-G0-06` e `A-P02-G0-14` | dependem dos números acima |

## Regras combinadas

- **Sem a data do evento do cliente, mede-se só contra a data prometida.** O campo ainda não existe no pedido (Q58).
- Na jornada, o crédito vem antes da formalização e a nota antes do despacho.
- O valor médio é mostrado junto do valor típico (mediana) quando os dois existirem.
