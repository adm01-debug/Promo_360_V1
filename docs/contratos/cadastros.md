# Cadastros de referência — bloco `cadastros` do contrato `indicadores-360` (versão 1.4)

Sem estes cadastros o painel não separa número por pessoa, setor, cargo ou empresa: item com chave desconhecida é recusado.
Vão na **mesma porta** `indicadores-360` de cada dono, em um objeto opcional no topo da resposta. Sem segunda porta, chave ou rotina.

| Dono | Blocos |
|---|---|
| Departamento Pessoal (`dp`) | `unidades`, `setores`, `cargos`, `pessoas`, `postos`, `coberturas`, `escalas`, `feriados`, `termos` |
| Finance (`finance`) | `empresas` |

Bloco mandado por outro sistema é recusado (`dado_proibido`).

## Campos

`*` = obrigatório. Texto de até 120 caracteres; datas `AAAA-MM-DD`; horas `HH:MM`. O que não se aplica: `null` ou fora.

| Bloco | Campos |
|---|---|
| `empresas`, `unidades` | `chave`*, `nome`*, `ativo` |
| `setores` | `chave`*, `nome`*, `unidade`, `pai` (setor), `coordenador` (chave da pessoa), `ativo` |
| `cargos` | `chave`*, `nome`*, `setor`, `ativo` |
| `pessoas` | `chave`* (`dp_colaborador_id`), `nome`* (de exibição), `setor`, `cargo`, `unidade`, `chefe` (pessoa), `situacao` (`ativo`, `afastado`, `desligado`) |
| `postos` | `chave`*, `nome`*, `setor`, `unidade`, `tipo`* (`fixo_pc`, `fixo_bancada`, `circulante`, `externo`), `critico`, `titular` (pessoa), `vigente_de`*, `vigente_ate` |
| `coberturas` | `posto`*, `cobre`* (pessoa), `coberta` (pessoa), `ordem`, `vigente_de`*, `vigente_ate` |
| `escalas` | `chave`*, `alvo_tipo`* (`setor`, `cargo`, `pessoa`), `alvo`*, `dias_semana`* (1 = segunda a 7 = domingo), `hora_inicio`*, `hora_fim`*, `intervalo_inicio` e `intervalo_fim` (os dois ou nenhum), `vigente_de`*, `vigente_ate` |
| `feriados` | `data`*, `nome`*, `ambito`* (`nacional`, `estadual`, `municipal`), `unidade` (sem ela, vale para todas), `removido` |
| `termos` | `pessoa`*, `versao`*, `assinado_em`* |

Unidades que já existem: `rio-verde` e `sao-paulo`. Use estas chaves.

**Proibido, em qualquer campo:** CPF, telefone, e-mail, endereço, salário, motivo de atestado ou qualquer dado de saúde. Campo fora
da tabela recusa o registro inteiro.

## Regras

- Cada registro é o retrato inteiro dele: campo que deixa de vir fica vazio.
- **Sumir da lista não apaga ninguém.** Para tirar: `ativo: false`, `situacao: "desligado"`, `vigente_ate` ou `removido: true`.
- Toda chave citada precisa existir, nesta leitura ou em uma anterior. A ordem dentro da lista não importa. Nada é casado por nome.
- Registro errado é recusado sozinho, com o motivo; os vizinhos entram.
- Os cadastros são gravados antes dos números da mesma leitura.
- Pode mandar a lista inteira em toda leitura: o que não mudou não é regravado.

## Exemplo

```json
{
  "contrato_versao": "1.4", "fonte": "dp", "gerado_em": "2027-01-05T08:00:00-03:00", "sinal_de_vida": "2027-01-05T08:00:00-03:00", "itens": [],
  "cadastros": {
    "setores": [{ "chave": "gravacao", "nome": "Gravação", "unidade": "rio-verde", "coordenador": "c-001" }],
    "pessoas": [{ "chave": "c-001", "nome": "Nome de exibição", "setor": "gravacao", "situacao": "ativo" }]
  }
}
```
