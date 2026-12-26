# Canal de aviso anônimo — bloco `avisos_anonimos` do contrato `indicadores-360` (versão 1.7)

O canal é construído no Departamento Pessoal (Q88). O painel só mostra **quantos avisos chegaram e como terminaram** (Q62).
Só o DP manda, pela mesma porta, uma lista com o retrato de cada mês:

| Campo | Regra |
|---|---|
| `mes` | `AAAA-MM` |
| `desfecho` | `em_apuracao`, `procedente`, `improcedente` ou `sem_apuracao` |
| `quantidade` | Inteiro de 0 para cima. Mandar de novo atualiza o mês |

**Proibido:** texto do aviso, hora, setor, identificador ou qualquer outro campo (o registro é recusado inteiro).
O total do mês pode ir também como número comum (`P10.F3.I08`, `P11.F7.I10`, `P12.F8.I06`), sempre **sem** pessoa, setor ou outro
detalhe; esses três códigos não aceitam a lista "um por um" (`casos`).
