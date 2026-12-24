# Motor de indicadores e alertas: validação por casos de regra

Etapa 108 do plano. Prova, no banco descartável, que o motor da F4 cumpre as decisões do dono: um caso
por decisão, mais o caminho inteiro de ponta a ponta (da porta do sistema dono ao que a tela lê).

**O que esta validação prova e o que não prova.** Foi feita em 23/12/2026 no banco descartável
(Postgres 17, `pg_net`, `pg_cron`), com valores sem sentido de negócio e pessoas fictícias. Prova a
lógica do motor. **Não prova** nada sobre sistema real: nenhuma fonte de verdade foi ligada, nenhuma
mensagem foi enviada e nada foi lido ou escrito em produção. Em produção: NÃO VERIFICADO.

## Como rodar

```
npm run db:testar -- supabase/tests/motor/casos/*.sql supabase/tests/108_motor.sql supabase/tests/motor/108_simulador.sh
```

Saída em 23/12/2026: `ok: 13 arquivos de teste, 82 itens ok, nenhum reprovado`. Os mesmos arquivos
entram no `npm run db:testar` completo, que toda PR de banco roda (`npm run verificar`).

## Casos de regra

| Caso | Decisão que prova | Resultado |
|---|---|---|
| `01-sem-dado-nao-dispara-nem-fica-verde` | Espinha 2.5; Q51 e Q55 ("sem dado" é estado, nunca zero) | 4 de 4: sem leitura e com leitura nula, **0 ocorrências** e semáforo **cinza**, mesmo com meta cadastrada |
| `02-fonte-muda-nao-encerra-ocorrencia` | Espinha 2.5 (silêncio não é saúde); MELHORIAS 7.5 | 3 de 3: 6 horas sem leitura nova e uma leitura sem valor não encerram a ocorrência |
| `03-um-caso-por-tipo-de-regra` | Etapas 094 e 095 (os 5 tipos das fichas) | 6 de 6: limite simples, horário, zona, repetição e segundo sinal abrem; fora do expediente a regra de horário não é avaliada |
| `04-segundo-sinal-da-mesma-fonte-nao-sobe` | Q26, Q27 e complemento 27a | 3 de 3: dois sinais da mesma fonte ficam em resumo; de outra fonte, sobe para crítico e guarda a origem |
| `05-saida-de-5-minutos-nao-conta` | Q43 | 5 de 5: saídas de 4 e 5 minutos ignoradas, 6 minutos segue; almoço não gera alerta; a tolerância vem de `config.parametro` |
| `06-silencio-nao-envia` | Q67 e Q79 | 5 de 5: 3 regras disparando em silêncio = **0 linhas em `alerta.entrega`**, 0 sinais no canal; no painel aparecem marcadas "em silêncio" |
| `07-seguranca-fisica-envia-no-primeiro-dia` | Q67 (exceção das duas regras de segurança física) | 4 de 4: acionamento de pânico com a fonte ligada hoje nasce ativo e entra na fila; a regra comum, no mesmo dia, não avisa |
| `08-atencao-com-7-e-um-por-causa` | Q8 e Q14 | 5 de 5: 12 ocorrências de 9 causas = 9 itens; a tela recebe 7 e "mais 2"; o crítico vem primeiro |
| `09-amarelo-vira-vermelho-apos-5-dias-uteis` | Etapa 093; Q8 | 4 de 4: amarelo na segunda 04/01, ainda amarelo na sexta 08/01 e no sábado, vermelho na segunda 11/01 |
| `10-sem-destinatario-aparece-no-vigia` | Q28, Q63; MELHORIAS 7.5 | 5 de 5: crítico sem destinatário conta 1 em `P13.F2.I08` e vira item crítico de atenção; `aguardando_porta` é contado à parte |
| `11-rls-e-aal2-na-api` | Q8, Q14 e Q53; espinha 3.1 | 7 de 7: só com a senha, 0 linhas nas cinco leituras e nas tabelas; sem o painel, recusa; margem sem liberação vem sem valor; conta desativada não lê |

## O caminho inteiro, de ponta a ponta

**Sem rede (`supabase/tests/108_motor.sql`, 22 de 22).** Uma carga no formato do contrato
`indicadores-360`, com 3 itens, entra pelo mesmo caminho da coleta:

1. Carga da porta: coleta `ok`.
2. Item aceito: 3 aceitos, 0 recusados, na fila do motor.
3. Medida: `medida.valor_atual` de `P07.E.01` = 12, com a fonte; o item sem valor não virou zero.
4. Semáforo: número-chave da Gravação 30 contra a meta 10 (menor é melhor) = vermelho; as áreas sem dado continuam cinza.
5. Alerta: 12 contra o limite 1 abre a ocorrência **em silêncio**, sem nenhuma linha na fila. Depois de o dono liberar a regra (`api.decidir_silencio`), a nova ocorrência nasce ativa.
6. Fila de aviso: 1 entrega para o dono, por WhatsApp, e 1 sinal no canal em tempo real. O despacho devolve `sem_canal` e a entrega fica `aguardando_porta`: a porta de envio do Zapp não existe. **Nenhuma chamada de rede** em todo o roteiro.
7. O que a tela lê: `api.entrada(7)` devolve 12, com fonte e link de abrir; o número sem leitura sai "sem dado"; `api.alertas(7)` traz o alerta ativo; `api.atencao()` traz 1 item crítico; `api.semaforo()` traz a Gravação em vermelho.

**Com rede de verdade (`supabase/tests/motor/108_simulador.sh`, 9 de 9).** O `pg_net` do banco
chama a porta do simulador local com a chave de leitura guardada no Vault; a coleta fecha `ok 200`
com 2 itens aceitos; `medida.valor_atual` fica com o mesmo valor que a porta mandou; o item de um setor
que o núcleo não conhece é recusado com o motivo, sem virar número; a regra `A-P07-G0-01` abre a
ocorrência em silêncio e nenhuma entrega é criada; a chave não aparece em nenhuma tabela do motor.
Ao terminar, o teste remove a fonte de teste e tudo o que ela gerou.

## O que ficou de fora

- **Envio de mensagem real:** a porta de envio do Zapp não existe. O envio foi testado só com um Zapp simulado (`supabase/functions/enviar-aviso/index.test.ts`).
- **270 das 274 regras:** as fichas não dizem de qual indicador cada regra lê. Só 4 têm o indicador ligado (`docs/paineis/catalogo/atributos.json`); as demais não são avaliadas até o mapa ser preenchido na F5.
- **Segundo sinal das fichas 11 e 12:** 70 regras esperam o cadastro do indicador que confirma.
- **Supressão por férias, folga, banco de horas, reunião, treinamento, rota externa e hora extra:** dependem de dado do DP que ainda não chega.
- **Desfecho:** nenhum sistema dono entrega desfecho ainda; a medição de cada regra mostra "desfecho aguardando implantação".
