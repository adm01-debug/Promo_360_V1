# Casos por trás de um número — bloco `casos` do contrato `indicadores-360` (versão 1.5)

O painel mostra o total **e** a lista: quem faltou, quem atrasou, cada ligação e para quem, cada pedido parado.
Vai na mesma porta `indicadores-360`, em uma lista opcional no topo da resposta. Sem segunda porta, chave ou rotina.

| Campo | Obrigatório | Regra |
|---|---|---|
| `codigo` | sim | Número do catálogo que este caso ajuda a contar (`Pnn.Fx.Iyy` ou `Pnn.E.yy`). Se o número tem dono no catálogo, só o dono manda |
| `chave` | sim | Identificador do caso no sistema de origem (até 120: letras, números, `.`, `_`, `:`, `-`). Mandar de novo com a mesma chave atualiza, não duplica |
| `quando` | sim | Dia (`AAAA-MM-DD`) ou instante **com fuso** |
| `aberto` | não | `true` enquanto ainda está acontecendo: aparece em qualquer período corrente |
| `pessoa` | não | `dp_colaborador_id`. O nome vem do cadastro do painel |
| `cliente` | não | `singu_empresa_id`; o nome vai em `dimensoes` |
| `tipo` | não | Categoria em minúsculas, sem acento nem número, palavras ligadas por `-` ou `_`, até 60 (`atestado`, `atraso`, `ligacao-recebida`) |
| `valor`, `unidade` | não | Duração, dias, reais: o tamanho do caso |
| `referencia_abrir` | não | Endereço `https` do caso no sistema de origem |
| `removido` | não | `true` retira o caso. Sumir da lista não retira |

**Proibido em qualquer campo:** nome de pessoa, telefone, e-mail, documento e **motivo de saúde** (o atestado vai só como
`atestado`). Campo fora da tabela recusa o caso inteiro.

Quem vê: o painel; nome de pessoa só para quem lê número por pessoa, e onde há chave jurídica (Sentinela, tempo fora), só com a
chave ligada e o termo assinado. Cada nome mostrado fica no registro de acesso.
