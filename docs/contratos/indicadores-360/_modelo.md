# Contrato `indicadores-360` — modelo por fonte

Cada sistema dono copia este arquivo para `docs/contratos/indicadores-360/<fonte>.md` (no Promo 360, por PR ou pedido no mural) e preenche a tabela do fim. Decisão do dono: Q70 (23/12/2026). Formato: seção 3.4 da espinha (`docs/plano/PLANO.md`).

## O que a porta é

- Uma porta **somente-leitura** no sistema dono, com chave própria só de leitura (uma por consumidor; a do Promo 360 fica no Vault do Promo 360, nunca em código).
- O Promo 360 chama a porta em intervalo fixo (um minuto por padrão). A porta precisa responder em até 5 segundos e aguentar essa cadência.
- Devolve **indicadores já calculados pelo dono**, nunca linhas cruas. O Promo 360 não refaz conta de outro sistema.
- Sem carga do passado: só vale o que acontecer da **data de estreia** em diante (Q51, Q55).
- Sem dado pessoal além da chave única do colaborador (`dp_colaborador_id`). Nada de nome, CPF, telefone, motivo de saúde, texto de conversa.
- Avisos críticos **não** passam por aqui: seguem por evento do kit, assinados.

## Transporte

- **Só `GET`.** A resposta é o JSON do modelo abaixo, em UTF-8.
- **Onde vai a chave de leitura do Promo 360:**
  - porta própria do sistema dono: `Authorization: Bearer <chave>`;
  - porta atrás de um gateway que já usa `Authorization` (caso de função ou edge function no Supabase do dono, que exige `apikey` e `Authorization: Bearer <chave pública do projeto>`): a chave do Promo 360 vai no cabeçalho `X-Indicadores-Chave`, e os cabeçalhos públicos do gateway são cadastrados à parte.
- **Chave inválida ou ausente: `401`.** O Promo 360 marca a fonte como "credencial recusada" e não insiste com a mesma chave.
- No cadastro da fonte (`ingestao.fonte`): `cabecalho_da_chave` (`Authorization`, `X-Indicadores-Chave` ou `x-api-key`), `prefixo_da_chave` (`Bearer ` só para `Authorization`) e `cabecalhos_publicos` (só valores **públicos**, como a chave publicável do projeto dono; segredo nunca entra ali: fica no Vault).

## Resposta

```json
{
  "contrato_versao": "1",
  "fonte": "fast",
  "gerado_em": "2026-12-23T16:20:00-03:00",
  "sinal_de_vida": "2026-12-23T16:19:58-03:00",
  "data_de_estreia": "2027-01-05",
  "itens": [
    {
      "codigo": "P07.F1.I01",
      "recorte": { "empresa": null, "setor": "gravacao", "pessoa": null, "cliente": null, "ramo": null, "produto": null },
      "periodo": { "tipo": "dia", "inicio": "2026-12-23", "fim": "2026-12-23" },
      "valor": 4,
      "unidade": "ordens",
      "n_amostra": 37,
      "referencia_abrir": "https://<sistema-dono>/ordens?filtro=em-risco"
    }
  ]
}
```

| Campo | Regra |
|---|---|
| `contrato_versao` | Texto. Mudança que quebra quem lê sobe a versão e é avisada no mural antes |
| `fonte` | Código fixo da fonte: `fast`, `dp`, `champions`, `finance`, `supply`, `estoki`, `loggi`, `lalamove`, `design`, `gifts`, `singu`, `zapp`, `hello`, `fuxico`, `sentinela`, `visao`, `fatorx` |
| `gerado_em` | Hora em que o dono calculou, com fuso |
| `sinal_de_vida` | Hora da última vez em que o sistema dono esteve de pé e lendo a própria base. É separado de movimento: sem pedido novo o sinal continua andando |
| `data_de_estreia` | A partir de quando o dado é real. Antes dela o Promo 360 mostra "aguardando implantação" |
| `codigo` | Código do indicador no catálogo do Promo 360 (`Pnn.Fx.Iyy` ou `Pnn.E.yy`), em `docs/paineis/catalogo/` |
| `recorte` | Empresa emissora, setor, pessoa (`dp_colaborador_id`), cliente (chave do Singu), ramo, produto e, opcionais, as chaves de "Filtros". O que não se aplica vai `null`. Um item por combinação |
| `periodo` | `tipo`: `agora`, `dia`, `semana`, `mes`, `trimestre`, `ano`; `inicio` e `fim` no fuso de São Paulo |
| `valor` e `unidade` | Número e unidade. Sem dado: omitir o item (o painel mostra "sem dado"); nunca mandar zero no lugar |
| `n_amostra` | Quantos casos sustentam o número. O painel esconde média com amostra pequena |
| `referencia_abrir` | Link para o item ou a lista no sistema dono. É o que o clique do diretor abre |

## Filtros (dimensões) — versão 1.2

Campos opcionais; quem não manda nada continua valendo como está.

- **No `recorte`**, além das seis chaves: `unidade`, `fornecedor`, `pedido`, `canal`, `tecnica`, `maquina`, `transportadora`, `rota`, `camera`, `sistema`, `turno`, `cargo`, `etapa`. Cada combinação é um item próprio; o item
  detalhado **não** entra no total, então o total continua sendo mandado num item sem essas chaves. Texto de até 120
  caracteres. `unidade` e `cargo` são as chaves do cadastro do DP; `pedido` é a chave única do pedido.
- **No topo**, `dimensoes`: lista de `{ "dimensao", "chave", "rotulo" }` para o filtro mostrar o nome de cada chave.
  `dimensao` é uma de `cliente`, `ramo`, `produto`, `fornecedor`, `pedido`, `canal`, `tecnica`, `maquina`,
  `transportadora`, `rota`, `camera`, `sistema`, `turno`, `etapa`. Só chave e rótulo: nenhum cadastro é copiado. **Nunca** nome
  de pessoa (departamento, cargo, unidade, empresa e pessoa vêm do cadastro espelhado). Sem carga, o filtro fica vazio.
- **`periodo.tipo`** aceita também `trimestre` e `ano`. Se a fonte não mandar, o Promo 360 só soma os meses nos
  indicadores marcados como acontecimento (hoje, só `P13.F2.I08`); foto do momento (em risco, aguardando, abertos) não é somada.

- **Nome da etapa na Visão geral:** em `P01.F4.I02`, o rótulo (em `dimensoes`) ou a chave de `etapa` é um dos 14 nomes da ficha
  (orçamento, aprovação do cliente, crédito, formalização, compra, fornecedor, triagem, gravação, manuseio, nota, expedição,
  transporte, entrega, recebimento), com ou sem acento. Outro nome aparece escrito embaixo da trilha, fora dela.
- **`etapa`** (1.2) é a etapa da jornada do pedido, em `P01.F4`. **Nunca** vai em `setor`, que é departamento do DP: ali o
  item é recusado. Mande a chave que o sistema já usa e o nome em `dimensoes`.

## Linha do pedido

Para o pedido aparecer em `/pedido/<chave>`, cada sistema manda, das etapas que são dele, itens com `recorte.pedido` e
`recorte.etapa`, `periodo.tipo` `agora` e `periodo.inicio` no dia em que a etapa começou. O nome da etapa vai em `dimensoes`.

| Código | Valor | Unidade |
|---|---|---|
| `P06.F3.I02` | tempo total na etapa | `min` ou `h` |
| `P10.F12.I04` | parte desse tempo que foi trabalho | `pct` |
| `P10.F12.I05` | quantas vezes o pedido voltou à etapa | `voltas` |

Sem o evento de início do trabalho, mande só o tempo total: a tela diz o que falta. Nunca `pessoa` nesses itens.

## Os três enganos que derrubam a leitura inteira ou o item

- **Hora sem o fuso certo.** `gerado_em` e `sinal_de_vida` precisam de `±HH:MM`. No Postgres,
  `to_char(now() at time zone 'America/Sao_Paulo', '…OF')` escreve a hora de São Paulo com `+00`: 3 horas errada e fora
  do formato. Use `to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`.
- **Link sem endereço.** `referencia_abrir` começa com `https://`. Sem link possível, mande `null`.
- **Chave como argumento.** A leitura é `GET` e a chave vai no cabeçalho, nunca no endereço: endereço fica em registro.

## Erros

- Chave inválida: 401. Fora do ar para manutenção: 503. Nunca devolver 200 com lista vazia para esconder erro.
- Indicador que o sistema ainda não calcula: não mandar. O estado fica "aguardando implantação" no painel.

## A preencher por fonte

| Código | Nome do indicador | De onde sai no sistema dono | Já entrega? | Observação |
|---|---|---|---|---|
| | | | sim / não | |

Estado da ligação e histórico do pedido: `docs/plano/PEDIDOS-AOS-DONOS.md`.
