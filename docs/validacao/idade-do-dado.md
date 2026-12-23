# Idade do dado por fonte: medição do "até 1 minuto" (Q3)

Etapa 084 do plano. Mede o tempo entre o fato no sistema dono (`gerado_em` da resposta da porta
`indicadores-360`) e o dado disponível para a tela.

**O que esta medição prova e o que não prova.** Foi feita em 23/12/2026 no banco descartável
(Postgres 17.12, `pg_net` 0.20.4, `pg_cron` 1.6.4), com o simulador de fonte na mesma máquina. Prova
que o caminho do painel (rotina, chamada, validação, saúde) gasta menos de 1 segundo. **Não prova** o
tempo de um sistema real: a rede até o sistema dono e o tempo que ele leva para montar a resposta só
aparecem quando a primeira fonte for ligada (Fast, etapas 109 a 111). Em produção: NÃO VERIFICADO.

## Como foi medido

`ferramentas/simulador-fonte/medir.sh 30`: liga duas fontes de teste (uma com itens, uma com carga
vazia e sinal de vida), deixa as rotinas `coleta-<fonte>` e `saude-fontes` do `pg_cron` rodarem
sozinhas por 30 minutos, com o `pg_net` chamando o simulador de verdade, e lê o resultado das
tabelas. Ao terminar, remove o que criou.

## Resultado (30 minutos, 16:52 a 17:22)

| Medida | Fonte com itens | Fonte com carga vazia |
|---|---|---|
| Coletas | 30, todas `ok` (1 por minuto) | 30, todas `ok` |
| Do fato ao dado disponível: mediana | 0,23 s | 0,23 s |
| Do fato ao dado disponível: pior caso | 0,99 s | 0,42 s |
| Estado na saúde | `viva_com_movimento` | `viva_sem_movimento` |
| Desvio de relógio (mediana) | 0,2 s | 0,2 s |

- Pares de coletas das duas fontes disparadas no mesmo segundo: **0** (escalonamento de 5 s).
- Sessões das rotinas vistas ao mesmo tempo (amostra a cada 5 s): no máximo **1**.
- Execuções no `pg_cron`: `coleta-simulador` 30 e `coleta-simulador2` 30, todas `succeeded`;
  `saude-fontes` **6 rodadas seguidas, todas `succeeded`** (etapa 078 pedia 3).
- A fonte com carga vazia ficou `viva_sem_movimento` o tempo todo: viva e sem movimento não é erro.

## O que isso quer dizer para a tela

A coleta é de minuto em minuto. Entre uma coleta e a seguinte o dado envelhece: logo depois da coleta
tem menos de 1 segundo; logo antes da próxima, cerca de 60 segundos (na leitura final a saúde
marcava 61 s e 56 s). Em média, o número na tela tem cerca de **30 segundos**, com o pior caso perto
de **61 segundos**, quando a fonte responde na hora.

Um minuto é meta, não promessa: a tela mostra a hora de cada dado (`ultimo_dado_em` em
`api.saude_fontes`, que o `SeloOrigem` recebe por `origemDaFonte()`), e a fonte que passa de 15
minutos sem sinal de vida aparece como muda.

## Medição anterior, de 10 minutos (etapa 071)

Duas fontes, 10 coletas `ok` cada, 0 pares no mesmo segundo, no máximo 1 sessão por vez, mediana de
0,21 s e 0,22 s, pior caso 0,23 s.

## Como repetir

```
npm run db:subir && npm run db:aplicar
ferramentas/simulador-fonte/medir.sh 30
```
