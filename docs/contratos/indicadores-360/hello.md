# Fonte `hello` — o que entrega na porta `indicadores-360`

Porta: `GET /rest/v1/rpc/indicadores_360_hello` do banco do Hello; chave no cabeçalho `X-Indicadores-Chave`.
Publicada em produção em 31/12/2026 e conferida de fora: chave inválida recebe `401`. Estreia declarada: **05/01/2027**;
antes dela a porta responde sem itens e o painel não mostra número.
O contrato do lado do Hello está em `docs/contratos/indicadores-360/hello.md` do repositório dele.

**Ainda não ligada.** Falta a chave: o hash no Hello e o valor no Vault daqui (`promo360_leitura_hello`), pelo procedimento
`docs/operacao/chaves-das-fontes.md`. Sem ela a migration `20270122000000_fonte_hello.sql` não muda nada.

## Entrega

| Código | O que é | De onde sai no Hello |
|---|---|---|
| `P09.F2.I01` | Ligações feitas no dia | ligações de saída concluídas, perdidas ou com falha |
| `P09.F2.I02` | Ligações recebidas no dia | ligações de entrada |
| `P09.F1.I05` | Ligações perdidas no dia | ligações com estado perdida |
| `P10.F10.I03` | Ligação sem registro no mês | concluída sem atendente identificado |

Só o total: nenhum vem por colaborador ainda.

## Falta entregar

| Código | O que falta lá |
|---|---|
| `P09.F2.I06` | ligações tentadas sem sucesso, à parte das feitas |
| `P09.F1.I05` | o tempo de retorno da ligação perdida |
| Recorte por pessoa | o atendente pela chave `dp_colaborador_id`, e o ramal ligado ao posto do DP |
| Alerta `A-P09-G0-02` | depende do tempo de retorno |
