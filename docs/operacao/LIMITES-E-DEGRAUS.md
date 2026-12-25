# Limites do plano gratuito

Medido em produção em 25/12/2026, sem nenhum sistema ligado ainda.

| Limite | Hoje | Teto |
|---|---|---|
| Tamanho do banco | 21,8 MB (4,4%) | 500 MB |
| Chamadas de função no mês | 0 | 500 mil |
| Rotinas com falha em 2 dias | 0 de 10.092 execuções | — |
| Rotina de 1 minuto mais demorada | 0,98 s (`recalculo-medidas`) | 60 s |

O tamanho aparece no painel Sistemas ("Crescimento do banco") e a regra "Banco perto do limite do plano" abre em 80%, em silêncio.

## Quando enche

Só três tabelas técnicas cresceram ~3 MB em menos de 2 dias, sem nenhuma fonte ligada:

| Tabela | Tamanho | O que é |
|---|---|---|
| `cron.job_run_details` | 1,6 MB | diário das rotinas |
| `ingestao.item_aceito` | 0,7 MB | itens já aplicados |
| `medida.rodada` | 0,7 MB | diário do cálculo |

Nesse ritmo são cerca de 50 MB por mês: **80% em uns 8 meses, e bem antes com os sistemas ligados**. É estimativa de dois dias; refazer com 30 dias de dado real.

A causa é a ordem de 25/12 de não apagar nada, que também vale para esses diários técnicos. Eles não guardam dado de negócio. Decisão do dono: apagar só os diários técnicos com mais de 30 dias, ou subir o plano.

## Outros riscos do plano gratuito

- O projeto pausa depois de uma semana sem uso. As rotinas de minuto mantêm o banco ativo; se isso conta como uso para o Supabase: **NÃO VERIFICADO**.
- Não há cópia de segurança do provedor.

## Degrau seguinte

Preços em [`../CUSTO-MENSAL.md`](../CUSTO-MENSAL.md), item 2.1: projeto na organização paga, de US$ 10 a US$ 15 por mês. Resolve tamanho (8 GB), pausa e cópia diária de 7 dias.
