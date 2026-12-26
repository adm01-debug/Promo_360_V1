# Contrato do livro de previsões — versão 1

O que o Fator X guarda e entrega em cada previsão, e como o Promo 360 a lê (Q36, Q64, Q66).

**Regra da previsão única.** Cada previsão tem uma conta só, guardada no Fator X. Promo 360, Champions e Finance leem o
mesmo número. O Promo 360 nunca calcula nem corrige previsão. A conta é por regra ou estatística; a IA só explica.

**Situação.** O lado do Promo 360 está pronto. O Fator X ainda não respondeu ao pedido 133 (`docs/plano/PEDIDOS-AOS-DONOS.md`)
e só constrói depois de o dono aprovar o custo. Até lá, cada cartão mostra "aguardando implantação".

## 1. Como chega

Na mesma porta `indicadores-360` do Fator X (`docs/contratos/indicadores-360/LEIAME.md`), em dois blocos opcionais no topo
da resposta: `previsoes` e `acertos`. Sem segunda porta, segunda chave nem segunda rotina. Só a fonte `fatorx` escreve no
livro; bloco vindo de outra é recusado com `dado_proibido`.

`data_previsao` e `medido_em` não passam do dia em que a resposta foi gerada, e `alvo_fim` fica a menos de 10 anos dela.

Entrada que não serve é recusada sozinha, com o motivo; as vizinhas entram. A primeira publicação de cada dia é a que vale:
repetir é inofensivo, e mandar outro número para o mesmo dia não troca o que já foi guardado.

### `previsoes`: a previsão feita em um dia

| Campo | Obrigatório | Regra |
|---|---|---|
| `codigo` | sim | `PRV-01` a `PRV-20` |
| `empresa` | não | Chave da empresa emissora; ausente = todas |
| `horizonte` | sim | `mes`, `30d`, `60d`, `90d`, `semana-01` a `semana-13` (minúsculas, até 20 caracteres) |
| `cenario` | não | `base` (padrão), `pior` ou `melhor` |
| `data_previsao` | sim | Dia em que foi feita (`AAAA-MM-DD`) |
| `alvo_fim` | sim | Último dia que ela cobre |
| `valor` | sim | O mais provável. `null` só com `meses_que_faltam` acima de zero |
| `unidade` | sim | `BRL`, `pct`, `pedidos`, `h`… |
| `faixa_min`, `faixa_max` | conforme o selo | Obrigatórias em estimativa; proibidas em `baseada-em-fatos` |
| `faixa_texto` | não | "em 8 de cada 10 meses assim" |
| `fato`, `estimado`, `meta` | não | As partes do número e a meta |
| `selo` | sim | `baseada-em-fatos`, `estimativa-simples` ou `modelo-testado` |
| `metodo` | sim | Uma frase curta |
| `meses_que_faltam` | não | Quanto falta de histórico para ligar a estimativa |
| `explicacao_ref` | não | Endereço `https` da explicação no Fator X |

### `acertos`: o quanto a previsão acertou

| Campo | Obrigatório | Regra |
|---|---|---|
| `codigo`, `empresa`, `horizonte` | como acima | |
| `medido_em` | sim | Dia da medição |
| `degrau` | sim | `dia-1`, `m3`, `m6`, `m12` ou `m24` |
| `medicoes` | sim | Quantos períodos já foram conferidos. Com menos de 3, a tela diz "acerto ainda não medido" |
| `erro_pct` | não | Soma dos erros sem sinal ÷ soma do realizado, nos últimos 6 períodos, em % |
| `vies_pct` | não | O mesmo, com sinal. Positivo = prevê a mais |
| `faixa_dentro`, `faixa_total` | juntos | Em quantos períodos o realizado caiu na faixa |
| `ganho_sobre_simples` | não | Erro da previsão ÷ erro da conta simples. Acima de 1 = pior: volta um degrau |
| `mudanca_7d_pct` | não | Quanto a previsão mudou em uma semana |
| `falta_para_subir` | não | Frase curta: "faltam 2 meses de dado" |

Proibido: nome de pessoa ou de cliente, em qualquer campo de texto. Campo fora das tabelas é recusado.

### Caixa: como publicar o PRV-10 e o PRV-11

- **PRV-10**: uma linha por semana, `horizonte` de `semana-01` a `semana-13`, `cenario` `base`, `alvo_fim` no último dia da semana,
  `valor` = saldo previsto no fim dela, `fato` e `estimado` = as partes desse saldo.
- **PRV-11**: uma linha por choque, um por vez, com `horizonte` `atraso` (todos atrasam mais), `maior-cliente` (o maior cliente
  não paga) ou `vendas-metade` (vendas novas caem pela metade). `valor` = o **menor** saldo das 13 semanas naquele choque e
  `alvo_fim` = o fim da semana em que ele acontece.

O caixa mínimo é do dono, fica no Promo 360 (`caixa.minimo`) e vale para as empresas juntas: o Fator X não precisa dele.

## 2. As 20 previsões

Nome, pergunta, painel, dono do dado, dado mínimo e dia em que a previsão passa a valer ficam em `previsao.catalogo`
(migration `20270112000000_livro_de_previsoes.sql`). Os prazos e dias são proposta, ajustável.

| Código | Previsão | Painéis |
|---|---|---|
| PRV-01 | Fechamento do mês | 1, 2 |
| PRV-02 | Cobertura da meta | 2 |
| PRV-03 | Vendas nos próximos dias | 2 |
| PRV-04 | Orçamentos ainda vivos | 2 |
| PRV-05 | Orçamentos grandes: sim ou não | 2 |
| PRV-06 | Clientes que deveriam ter recomprado | 2 |
| PRV-07 | Calendário de datas | 2 |
| PRV-08 | A receber pela data provável | 4 |
| PRV-09 | A pagar | 4 |
| PRV-10 | Semana mais apertada do caixa | 1, 4 |
| PRV-11 | Cenários de caixa | 4 |
| PRV-12 | Risco de atraso de pagamento | 4 |
| PRV-13 | Perda esperada do vencido | 4 |
| PRV-14 | Comissões a pagar | 2, 4 |
| PRV-15 | Dinheiro empatado nos pedidos | 4 |
| PRV-16 | Impostos a pagar | 4 |
| PRV-17 | Distância até o limite do regime | 4 |
| PRV-18 | Pedidos com risco de atraso | 1, 8 |
| PRV-19 | Carga da gravação | 7 |
| PRV-20 | Compras a emitir | 5 |

## 3. Respostas dos donos

| Sistema | O que se pede | Resposta |
|---|---|---|
| Fator X | Informar o custo; depois de aprovado, guardar o livro e entregar os dois blocos | sem resposta até 25/12/2026 |
| Champions | Ler a previsão de vendas do livro; dizer o destino da que já roda lá sobre dado de teste | sem resposta até 25/12/2026 |
| Finance | Ler a previsão de caixa e de impostos do livro; dizer o destino da que já existe lá | sem resposta até 25/12/2026 |
