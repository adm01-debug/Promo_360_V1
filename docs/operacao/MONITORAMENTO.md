# Monitoramento do próprio painel

O painel avisa quando ele mesmo para. Este documento diz **o que** vigia o painel, **onde** está cada peça,
**como** conferir que está vivo e **o que** fazer quando algo aparece. Quem opera sem ter participado da
construção lê só este arquivo; o resto está em [`MANUAL-DE-OPERACAO.md`](MANUAL-DE-OPERACAO.md) (rotinas e
funções de borda) e [`INCIDENTES.md`](INCIDENTES.md) (o que fazer quando já falhou).

## Resumo: quem vigia o quê

| Quem pode falhar | Quem percebe | De quanto em quanto tempo | O que aparece no painel 13 |
|---|---|---|---|
| Aviso crítico que ninguém recebeu | `alerta.vigiar()` | 15 min | "Alerta que não chegou a ninguém" (`P13.F2.I08`) |
| Resumo da manhã não saiu | `alerta.vigiar()` | 15 min | "Último envio do resumo diário" (`P13.F2.I09`) |
| Rotina agendada quebrada | `ingestao.rodar_saude()` | 5 min | "Rotinas automáticas com falha" (`P13.F2.I07`) |
| Fonte de dado muda ou com erro | `ingestao.rodar_saude()` | 5 min | "Ligações paradas", "idade do dado", "sem sinal de vida" (`P13.F2.I01`, `I03`, `I06`) |
| Mensagem recusada na entrada | `ingestao.rodar_saude()` | 5 min | "Mensagens recusadas" (`P13.F2.I04`) |
| Banco chegando no teto de 500 MB | `ingestao.rodar_saude()` | 5 min | Tamanho do banco contra o teto (`P13.F4.I06`) |
| A própria tela quebrando na mão do usuário | `ingestao.rodar_saude()` (lê `ingestao.erro_da_tela`, gravada por `api.registrar_erro_da_tela`) | 5 min | "Erros vistos pelo usuário" (`P13.F1.I05`) — soma das contagens das últimas 24 h |

Regra de ouro: **tudo o que o painel mostra sobre si mesmo tem que vir de uma rotina agendada no banco**.
A tela não calcula monitoramento; ela lê o que a rotina gravou. Se a rotina parar, o número envelhece e o
próprio painel mostra o envelhecimento — é assim que "o painel avisa quando ele mesmo para".

## As rotinas agendadas (`cron.job`)

Conferir o que está agendado e se está rodando:

```sql
-- o que está agendado
select jobid, jobname, schedule, active from cron.job order by jobname;

-- as últimas execuções de cada rotina
select j.jobname, d.status, d.start_time, d.end_time
from cron.job j
left join cron.job_run_details d on d.jobid = j.jobid
where d.start_time > now() - interval '2 days'
order by j.jobname, d.start_time desc;
```

| Rotina | Quando roda | O que faz | Onde está declarada |
|---|---|---|---|
| `saude-fontes` | a cada 5 min | recalcula a saúde de todas as fontes e grava os números de monitoramento do painel 13 | `supabase/migrations/20261223201200_ingestao_saude_rotina.sql` |
| `vigia-avisos` | a cada 15 min | percebe aviso crítico sem entrega e resumo do dia não enviado | `supabase/migrations/20261225102200_alerta_vigia.sql` (corpo reescrito em `20261228000100_fila_validade.sql`) |
| `resumo-8h` | **10:00 UTC, seg a sex** = **7h de Brasília** | prepara o resumo da manhã | `20261225102000_alerta_resumo.sql`, horário trocado em `20261226000000_resumo_as_7h.sql` |
| `avaliar-alertas` | a cada minuto | compara números com regras | `20261225101600_alerta_fase_silencio.sql` |
| `enviar-avisos` | a cada minuto | entrega a fila de avisos | `20261225101900_alerta_despacho.sql` |
| `recalculo-medidas` | a cada minuto | leva itens aceitos para os números | `20261225101000_medida_semaforo.sql` |
| `processar-avisos-recebidos` | a cada 5 min | trata eventos vindos de outros sistemas | `20261228000500_consumidor_de_avisos.sql` |
| `lista-presenca` | a cada 5 min | monta a lista de presença do dia | `20261225102100_alerta_lista_presenca.sql` |
| `semaforo-envelhecer` | 03:05 | passa semáforo de amarelo para vermelho | `20261225101000_medida_semaforo.sql` |
| `limpeza-ingestao` | 06:40 | consolida uso do dia e apaga histórico antigo | `20261223201500_ingestao_limpeza.sql` |
| `coleta-<fonte>` | conforme a fonte | coleta de uma fonte ligada | `20261223200700_ingestao_agenda.sql` (uma por fonte) |

**Atenção ao nome antigo:** a rotina chama-se `resumo-8h`, mas **desde 26/12/2026 roda às 7h de Brasília**
(`0 10 * * 1-5` em UTC). O nome é histórico; vale o horário da tabela acima.

**Histórico:** `cron.job_run_details` guarda **7 dias** de execuções
(`20261223201500_ingestao_limpeza.sql`). Para investigar uma falha mais velha que isso, não há registro —
por isso o que importa tem que estar gravado em `medida`/`alerta`, não só no log do cron.

## Quando uma rotina é considerada com falha

A pergunta é respondida por uma função só: `ingestao.rotinas_com_falha()` (versão vigente em
`supabase/migrations/20270122000000_rotinas_no_horario.sql`). Ela devolve `(rotina, motivo, ultima_ok)` e
reconhece **três motivos diferentes**:

| Motivo | Vale para | Quer dizer |
|---|---|---|
| `duas_falhas_seguidas` | **qualquer** rotina de `cron.job` | as duas últimas execuções falharam |
| `sem_execucao_em_3_min` | **só as rotinas de coleta** (`coleta-<fonte>`) | a rotina deveria ter rodado nos últimos 3 min e não rodou |
| `nao_rodou_no_horario` | `resumo-8h` e `vigia-avisos` | já rodou antes, mas a execução esperada não veio |

Como o `nao_rodou_no_horario` mede o horário:

- **`resumo-8h`:** a próxima ocorrência em dia útil na hora `resumo.hora` (07:00 em Brasília) depois da última
  execução; acusa quando essa hora + `motor.vigia_resumo_tolerancia_min` (15 min) já passou e a última
  execução com sucesso é anterior a ela. Feriado e fim de semana não contam (calendário do núcleo).
- **`vigia-avisos`:** 15 min depois da última execução; acusa quando a última execução com sucesso tem mais de
  15 min + `motor.vigia_prazo_entrega_min` (15 min).
- Rotina que nunca rodou não é acusada por este motivo (só se falhar abertamente ou for coleta).

Quando a regra `A-P13-G0-09` ("Rotina automática com falha") dispara, o painel 13 mostra a pendência e o
aviso sai para o dono. Ela está ligada ao indicador `P13.F2.I07` (`supabase/tests/118_alertas_ligados.sql`);
a rotina que parou no horário sobe esse indicador mesmo sem erro aberto (`supabase/tests/137_vigia_rotinas.sql`).

## Os três números do checklist desta etapa

Ver no painel 13, faixa "avisos entregues" (`src/paineis/13-sistemas/AvisosEntregues.tsx`), que mostra
`data-trecho="P13.F2.I08"` e `data-trecho="P13.F2.I09"` com data e hora.

### `P13.F2.I08` — Alerta que não chegou a ninguém

- **Quem grava:** `alerta.vigiar()`, pela rotina `vigia-avisos`.
- **O que conta:** ocorrência **crítica** ainda ativa cujo prazo de entrega (`motor.vigia_prazo_entrega_min`)
  já passou e que **não** tem entrega confirmada em `alerta.entrega`. Ocorrência que ainda está dentro do
  prazo, ou que está esperando a porta abrir, não conta.
- **Quando sobe:** um aviso crítico fica sem ninguém receber além do prazo.
- **O que fazer:** olhar a pendência `vigia:alerta_sem_entrega` ("Alerta crítico que não chegou a ninguém"),
  conferir qual canal falhou e ver [`INCIDENTES.md`](INCIDENTES.md).

### `P13.F2.I09` — Último envio do resumo diário

- **Quem grava:** `alerta.vigiar()`, pela rotina `vigia-avisos`.
- **O que conta:** horas desde a última entrega confirmada de resumo (`alerta.entrega` com `tipo = 'resumo'`
  e `estado = 'entregue'`).
- **Quando vira problema:** se em **dia útil** não houve envio do resumo de hoje até o horário dele mais a
  tolerância (`motor.vigia_resumo_tolerancia_min`), o número é pintado como crítico
  (`data-resumo-nao-saiu="sim"`) e nasce a pendência `vigia:resumo:<dia>` ("Resumo diário não enviado").
- **O que fazer:** conferir `resumo-8h` na tabela de rotinas acima e a fila de `alerta.entrega` do dia.

### `P13.F2.I07` — Rotinas automáticas com falha

- **Quem grava:** `ingestao.rodar_saude()`, pela rotina `saude-fontes`.
- **O que conta:** quantas linhas `ingestao.rotinas_com_falha()` devolve (tabela de motivos acima),
  inclusive `nao_rodou_no_horario` de `resumo-8h` e `vigia-avisos`.
- **Onde mais aparece:** a mesma função alimenta `rotina_parada` em `ingestao.saude_fonte`, que a tela lê
  em `src/dados/useSaudeFontes.ts` como `rotinaParada` em cada fonte.
- **O que fazer:** identificar a rotina que falhou em `cron.job_run_details` e corrigir a causa; o número
  volta a zero quando as execuções voltarem a dar certo.

## Pendências que o vigia abre e fecha sozinho

| Pendência | Título no painel 13 | Abre quando | Fecha quando |
|---|---|---|---|
| `vigia:alerta_sem_entrega` | Alerta crítico que não chegou a ninguém | aviso crítico passou do prazo sem entrega | todos os avisos críticos voltam a ter entrega ou saem do prazo |
| `vigia:resumo:<AAAA-MM-DD>` | Resumo diário não enviado | dia útil sem o resumo do dia depois do horário + tolerância | o resumo do dia é entregue |

Quando o vigia encontra um problema desses ele **também** cria um aviso para o dono por um caminho
diferente do que falhou (se o que falhou foi WhatsApp, ele usa e-mail). Isso é o "segundo caminho": a
falha de um canal não pode esconder a notícia da falha. Se não houver dono cadastrado, o aviso fica com
`estado = 'sem_destinatario'` e aparece na fila para alguém com perfil `master` resolver.

## A "verificação externa" do endereço e da saúde

O plano original falava em uma função de borda chamada `saude`. **Ela não existe e não vai existir**: o
que ela faria já é feito por duas peças do banco, e criar uma terceira seria duplicar.

| O que se queria da borda `saude` | O que existe de verdade | Como se confere |
|---|---|---|
| dizer que o endereço está no ar | o próprio site estático, na Cloudflare | `curl -I https://promo-360.adm01.workers.dev` → 200 com os cabeçalhos de segurança (ver `PUBLICACAO.md`) |
| dizer a saúde das fontes | visão `api.saude_fontes` + rotina `saude-fontes` (`ingestao.rodar_saude()`) | consultar a visão no SQL ou abrir o painel 13 |
| dizer que o banco responde | a própria consulta acima | se ela falha, o banco está fora |

Conferência externa, de fora do navegador (não depende da tela abrir):

```bash
# o endereço responde?
curl -s -o /dev/null -w '%{http_code}\n' https://promo-360.adm01.workers.dev

# as três rotas principais respondem?
for rota in / /entrar /painel/13; do
  printf '%s -> ' "$rota"
  curl -s -o /dev/null -w '%{http_code}\n' "https://promo-360.adm01.workers.dev$rota"
done
```

No banco (SQL de leitura, com `api.saude_fontes`):

```sql
select fonte, estado, rotina_parada, ultimo_sinal_de_vida, atualizado_em
from api.saude_fontes
order by nome;
```

`estado` diferente de `viva_com_movimento` ou `rotina_parada = true` em qualquer linha **já é** a resposta
"tem fonte com problema" — não é preciso painel nem tela para descobrir isso.

## Monitor de erros da tela (fonte ligada; falta publicar)

O painel 13 documenta `P13.F1.I05` "Erros vistos pelo usuário": até aqui esse número não tinha fonte. A
migration `20270123000000_erros_da_tela.sql` (etapa 247 · F11-1, ordem E094) ligou a fonte:

- Tabela `ingestao.erro_da_tela`: um relato agrupado por rota, tipo, mensagem, versão e hora cheia
  (`hora = date_trunc('hour', recebido_em)`), com a contagem somada do grupo e a última ocorrência. A
  contagem é o total real do grupo (sem teto). A leitura é só de quem vê o painel 13 (`master`, `dev`) e exige
  duas etapas (`acesso.exige_aal2()`); escrita direta não existe para ninguém.
- RPC `api.registrar_erro_da_tela(ocorrido_em, rota, tipo, mensagem, versao, contagem)`: quem a chama
  precisa ver o painel 13 e ter duas etapas; janela de 7 dias (até 5 min no futuro), limite de 200
  registros por minuto (código `54000`), e as mesmas regras de "nunca pode" da tabela abaixo.
- O navegador chama a RPC pelo capturador de `src/monitor/capturador.ts` (instalado em `src/main.tsx`,
  com rota `window.location.pathname`).
- `ingestao.rodar_saude()` (cada 5 min) grava `P13.F1.I05` como a soma das contagens dos grupos com
  `hora` dentro das últimas 24 h (`unidade = 'erros'`, `sentido = 'menor_melhor'`, `tipo_agregacao = 'ultimo_valor'`).
- Reverter a migration (`supabase/rollback/20270123000000_erros_da_tela.down.sql`) exige a tabela vazia:
  com registros, a reversão recusa rodar e nada é apagado.

Decisão tomada nesta etapa, e o motivo:

- **Não** se contratou serviço pago nem se embutiu código de terceiro na tela. O plano exige plano gratuito
  e proíbe dado pessoal no relato.
- O caminho foi implementado exatamente com essas regras: sem custo, sem código de terceiro e sem dado
  pessoal. O teste `supabase/tests/138_erros_da_tela.sql` prova o caminho inteiro no banco descartável
  (grava, agrupa, recusa dado pessoal, recusa quem não pode, limita 200/min, e o número sobe no painel).
- **Em produção a fonte ainda não está ligada**: a migration e o capturador estão no repositório (PR), mas
  a aplicação no banco e a publicação da tela dependem do dono. Enquanto isso, `P13.F1.I05` continua sem
  valor em produção — o correto é aparecer sem valor, nunca com número inventado.

O que um relato de erro pode conter, e o que **nunca** pode:

| Pode (não identifica ninguém) | Não pode (dado pessoal ou segredo) |
|---|---|
| data e hora | nome, e-mail, telefone, matrícula |
| rota da tela (`/painel/13`) | texto digitado pelo usuário |
| código do erro (`TypeError`, `HTTP 500`) | chave, token, cookie, cabeçalho `authorization` |
| identificador da versão publicada (o mesmo do rodapé) | qualquer conteúdo de tela com dado de pessoa |

Exemplo de relato aceitável (é isso que deve chegar do registro de erros):

```text
2026-12-30T11:42:07-03:00  rota=/painel/13  tipo=TypeError
  mensagem="Cannot read properties of undefined"  versao=abc1234 · 2026-12-30
```

Exemplo de relato **recusado** (tem dado pessoal — não deve ser gravado):

```text
2026-12-30T11:42:07-03:00  usuario=joao.silva@promo.com.br  senha=...  formulario="CPF 123.456.789-00"
```

A recusa é por constraint no banco (`erro_da_tela_sem_dado_pessoal`: `@`, `senha`, `token`,
`authorization`, `cookie`, `bearer`, `cpf` e sequências de 9 ou mais dígitos) e pela RPC. A rota aceita só
caminho em letras minúsculas, números e hífen (`/painel/13`); a mensagem tem no máximo 200 caracteres.
## O que conferir quando alguém diz "o painel está errado"

Na ordem, do mais rápido ao mais caro:

1. **A rotina rodou?** A consulta de `cron.job_run_details` acima, das últimas 2 horas.
2. **O número foi gravado?** `select indicador, valor, unidade, estado, gerado_em from medida.valor_atual where indicador in ('P13.F2.I07','P13.F2.I08','P13.F2.I09') order by gerado_em desc limit 9;`
3. **O banco responde de fora?** `select fonte, estado, rotina_parada from api.saude_fontes;`
4. **A tela publicada é a versão da `main`?** O rodapé mostra `versao <commit> · <data>`
   (`docs/operacao/PUBLICACAO.md`). Se não bater com a `main`, a publicação está atrasada.
5. **O endereço responde?** O `curl` acima.

Só depois disso vale olhar código. Em quatro de cinco casos o problema é uma rotina que parou ou uma
publicação atrasada — e as duas coisas aparecem nos passos 1 e 4.
