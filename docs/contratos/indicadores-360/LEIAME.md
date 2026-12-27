# Contrato `indicadores-360` — versão 1.7

O que cada sistema dono entrega na porta somente-leitura `indicadores-360` e como o Promo 360 a lê.
Decisão do dono: Q70 (23/12/2026). Formato: seção 3.4 da espinha (`docs/plano/PLANO.md`).
O modelo que cada fonte preenche é `_modelo.md` (já publicado aos donos): onde este arquivo e o modelo
divergirem, **vale o modelo**. O esquema executável é `supabase/contratos/indicadores-360.v1.schema.json`
e a mesma regra roda no banco em `ingestao.validar_carga`.

## 1. Formato

Chamada: `GET <url da porta>?desde=<gerado_em da última leitura aceita>`, com o cabeçalho
`Authorization: Bearer <chave de leitura do Promo 360>`. O Promo 360 chama a cada minuto e espera a
resposta por até 10 segundos (o modelo pede resposta em até 5). O parâmetro `desde` é ajuda, não
obrigação: a porta pode sempre devolver o retrato atual.

Resposta (`200`, JSON):

| Campo | Obrigatório | Regra |
|---|---|---|
| `contrato_versao` | sim | Texto `MAIOR` ou `MAIOR.MENOR` (`"1"` e `"1.0"` são a mesma versão) |
| `fonte` | sim | Código fixo da fonte (`fast`, `dp`, `champions`, `finance`, `supply`, `estoki`, `loggi`, `lalamove`, `design`, `gifts`, `singu`, `zapp`, `hello`, `fuxico`, `sentinela`, `visao`, `fatorx`) |
| `gerado_em` | sim | Instante em que o dono calculou, **com fuso** (`2027-01-05T16:20:00-03:00`) |
| `sinal_de_vida` | sim | Instante da última vez em que o sistema esteve de pé lendo a própria base, com fuso. Anda mesmo sem movimento |
| `data_de_estreia` | não | Data (`AAAA-MM-DD`) a partir da qual o dado é real (Q55) |
| `itens` | sim | Lista; pode vir vazia (fonte viva, sem movimento) |
| `dimensoes` | não | Rótulos das opções de filtro (ver "Filtros") |
| `previsoes`, `acertos` | não | Só o Fator X: o livro de previsões (`docs/contratos/livro-de-previsoes.md`), desde a versão 1.3 |
| `cadastros` | não | Só o DP (pessoas, setores, cargos, escalas, feriados, termo…) e o Finance (empresas): `docs/contratos/cadastros.md`, desde a versão 1.4 |
| `casos` | não | A lista por trás de um número: `docs/contratos/casos.md`, desde a versão 1.5 |
| `enderecos` | não | `{ "fila": "https://…", "tarefas": "https://…" }`: a tela da fila de integração e o quadro de tarefas do dono, desde a versão 1.6. Endereço que deixa de vir sai |
| `avisos_anonimos` | não | Só o DP: `docs/contratos/canal-anonimo.md`, desde a versão 1.7 |

Cada item:

| Campo | Obrigatório | Regra |
|---|---|---|
| `codigo` | sim | Código do catálogo do Promo 360 (`Pnn.Fx.Iyy` ou `Pnn.E.yy`), em `docs/paineis/catalogo/` |
| `recorte` | sim | Objeto só com `empresa`, `setor`, `pessoa`, `cliente`, `ramo`, `produto` e as chaves da seção "Filtros". O que não se aplica vai `null`. Um item por combinação |
| `periodo` | sim | `tipo` (`agora`, `dia`, `semana`, `mes`, `trimestre`, `ano`), `inicio` e `fim` explícitos, no fuso de São Paulo: data (`AAAA-MM-DD`) ou instante com fuso |
| `valor` | sim | Número. Sem dado: **omitir o item**; `null` é aceito e vira "sem dado". Nunca zero no lugar de "não sei" |
| `unidade` | sim | Texto curto (`ordens`, `min`, `R$`, `%`) |
| `n_amostra` | não | Inteiro: quantos casos sustentam o número |
| `referencia_abrir` | não | Endereço `https` do item ou da lista no sistema dono |

Um número, uma fonte: se duas fontes mandam o mesmo código no mesmo recorte, vale a fonte dona declarada no
catálogo; sem dona, fica a que já estava até a leitura dela vencer. Nada é somado; a outra leitura é guardada à
parte e, sem dona, o painel avisa.

Item com `setor`, `pessoa`, `empresa`, `unidade` ou `cargo` que o cadastro do painel ainda não tem não vira
valor (nem entra no total): fica recusado com `chave_nao_casa`, avisa na lista de atenção e é aplicado quando o
cadastro chegar. Os setores vêm do DP; mande sempre também o total sem detalhe.

Chaves do recorte: `pessoa` = `dp_colaborador_id` (DP); `cliente` = `singu_empresa_id` (Singu);
`empresa` = chave da empresa emissora no Finance. Chave que o Promo 360 não reconhece faz o item ser
recusado com `chave_nao_casa`; nada é casado por nome.

Erros: chave inválida `401`; fora do ar `503`. Nunca `200` com lista vazia para esconder erro.

## Filtros (dimensões) — versão 1.1

Campos opcionais; quem não manda nada continua valendo como está.

- **No `recorte`**, além das seis chaves: `unidade`, `fornecedor`, `pedido`, `canal`, `tecnica`, `maquina`, `transportadora`, `rota`, `camera`, `sistema`, `etapa`, `turno`, `cargo`. Cada combinação é um item próprio; o item
  detalhado **não** entra no total, então o total continua sendo mandado num item sem essas chaves. Texto de até 120
  caracteres. `unidade` e `cargo` são as chaves do cadastro do DP; `pedido` é a chave única do pedido.
- **No topo**, `dimensoes`: lista de `{ "dimensao", "chave", "rotulo" }` para o filtro mostrar o nome de cada chave.
  `dimensao` é uma de `cliente`, `ramo`, `produto`, `fornecedor`, `pedido`, `canal`, `tecnica`, `maquina`,
  `transportadora`, `rota`, `camera`, `sistema`, `etapa`, `turno`. Só chave e rótulo: nenhum cadastro é copiado. **Nunca** nome
  de pessoa (departamento, cargo, unidade, empresa e pessoa vêm do cadastro espelhado). Sem carga, o filtro fica vazio.
- **`periodo.tipo`** aceita também `trimestre` e `ano`. Se a fonte não mandar, o Promo 360 só soma os meses nos
  indicadores marcados como acontecimento (hoje, só `P13.F2.I08`); foto do momento (em risco, aguardando, abertos) não é somada.

## Período corrente (obrigatório)

Cada sistema dono manda o **período corrente**, como retrato atual: `agora`, ou o dia, a semana ou o mês que contém
o momento da resposta. Por quê: o Promo 360 só dispara alerta, pinta o semáforo e monta o resumo diário com o período
em curso e com leitura recente (até 24 horas). Dado só de um período encerrado (ontem, o mês passado) entra no
histórico, mas a regra não dispara e o número aparece como "sem dado". Enquanto a situação durar, o item continua na
resposta à leitura completa (sem `desde`), mesmo sem mudança de valor.

## 2. Versões

- `MAIOR.MENOR`. Campo opcional novo sobe a **menor** e não quebra quem lê. Campo retirado, renomeado,
  tipo trocado ou regra mais dura sobe a **maior**.
- Quebra é avisada no mural antes. As duas versões maiores convivem por um prazo combinado no aviso
  (proposta inicial, ajustável: 30 dias); o Promo 360 guarda a versão vigente de cada fonte em
  `ingestao.contrato`.
- Versão que o Promo 360 não conhece: a leitura inteira é recusada (`contrato_invalido`) e nada entra.
- A entrega não garante ordem nem unicidade (o kit repete entregas de 1 a 32 minutos): o desempate é
  sempre `gerado_em`. Item repetido é ignorado; item mais velho que o já aceito é recusado com
  `mais_velho_que_aplicado`.

## 3. Exemplos

Só códigos reais do catálogo; `<valor>` no lugar do número.

Com movimento:

```json
{
  "contrato_versao": "1",
  "fonte": "fast",
  "gerado_em": "2027-01-05T16:20:00-03:00",
  "sinal_de_vida": "2027-01-05T16:19:58-03:00",
  "data_de_estreia": "2027-01-05",
  "itens": [
    {
      "codigo": "P07.F1.I01",
      "recorte": { "empresa": null, "setor": "gravacao", "pessoa": null, "cliente": null, "ramo": null, "produto": null },
      "periodo": { "tipo": "dia", "inicio": "2027-01-05", "fim": "2027-01-05" },
      "valor": <valor>,
      "unidade": "ordens",
      "n_amostra": <valor>,
      "referencia_abrir": "https://<sistema-dono>/ordens?filtro=em-risco"
    },
    {
      "codigo": "P07.E.01",
      "recorte": { "empresa": null, "setor": null, "pessoa": null, "cliente": null, "ramo": null, "produto": null },
      "periodo": { "tipo": "agora", "inicio": "2027-01-05", "fim": "2027-01-05" },
      "valor": <valor>,
      "unidade": "ordens"
    }
  ]
}
```

Viva e sem movimento (válida):

```json
{
  "contrato_versao": "1",
  "fonte": "fast",
  "gerado_em": "2027-01-05T16:21:00-03:00",
  "sinal_de_vida": "2027-01-05T16:20:59-03:00",
  "itens": []
}
```

## 4. Proibido enviar

CPF, salário, motivo de saúde, texto de mensagem, chave PIX, imagem, áudio, vídeo, nome de pessoa,
telefone, e-mail, endereço. Colaborador só pela chave única do DP. Qualquer campo fora das tabelas da
seção 1 faz o item ser recusado com `dado_proibido` (campo estranho no topo recusa a leitura inteira).
Linha crua também não entra: só indicador já calculado pelo dono.

Motivos de recusa (lista fechada): `esquema_invalido`, `codigo_desconhecido`, `unidade_divergente`,
`dado_proibido`, `relogio_no_futuro` (`gerado_em` mais de 2 minutos à frente do relógio do painel;
proposta inicial, ajustável), `chave_nao_casa`, `mais_velho_que_aplicado`.

## 5. Como o dono testa

1. Antes de pedir a ligação: validar uma resposta de exemplo contra
   `supabase/contratos/indicadores-360.v1.schema.json` (qualquer validador de JSON Schema 2020-12).
2. Chamada de conferência, do lado do dono, com a chave de leitura entregue ao Promo 360:
   `curl -H "Authorization: Bearer <chave>" "<url da porta>"` → `200` com o formato da seção 1; sem a
   chave → `401`.
3. Depois de ligada (data de estreia combinada no mural): o painel **Sistemas** mostra a fonte com o
   estado (`viva, com movimento`, `viva, sem movimento`, `muda`, `com erro`), a hora do último sinal de
   vida e a idade do dado. Item recusado aparece com o motivo na administração.
4. Enquanto não houver ligação, a fonte fica "aguardando implantação": nada é lido nem inventado.

Estado de cada fonte e histórico do pedido: `docs/plano/PEDIDOS-AOS-DONOS.md`.
