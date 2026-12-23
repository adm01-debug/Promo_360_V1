# 0001 — Espinha do plano: esquemas, rotinas e edge functions de nomes fixos

- **Estado:** decidida
- **Data:** 2026-12-23
- **Quem decidiu:** dono (aprovou o plano de 250 etapas; PR #3) e agente (claude, na montagem do plano)
- **Etapas afetadas:** todas (001 a 250)

## Contexto

O plano foi escrito em sete frentes e é executado por agentes diferentes. Sem nomes fixos, cada etapa criaria o próprio nome para o mesmo objeto. A fonte é `docs/plano/ESPINHA.md` (repetida no início do `docs/plano/PLANO.md`), seções 3 e 6.

## Opções

1. Nomes fixos na espinha, valendo sobre o texto de cada etapa.
2. Cada etapa nomeia o que cria e uma etapa final harmoniza — retrabalho em migration já aplicada.

## Decisão

Vale a opção 1. Não se renomeia o que está abaixo.

**Esquemas do banco** (só `api` fica exposto na API; views com `security_invoker = true`; toda policy exige `acesso.exige_aal2()`):

| Esquema | Para quê |
|---|---|
| `nucleo` | Referências lidas do DP e do Finance (empresa, setor, cargo, pessoa, posto, escala, feriado, unidade) e as funções de dia e hora útil |
| `acesso` | Perfis, o que cada um vê, registro de acesso |
| `config` | Parâmetros, metas, limites de alerta, destinatários, regra de posto, chaves jurídicas, histórico de alteração |
| `ingestao` | Fontes, contratos, coletas, eventos recebidos, rejeitados, saúde das fontes |
| `medida` | Catálogo de indicadores, valor atual, série diária, recorte, semáforo |
| `alerta` | Regras, ocorrências, entregas, fase de silêncio, "Precisa da sua atenção" |
| `previsao` | Leitura do livro de previsões do Fator X e acerto |
| `cruzamento` | Linha do dia, linha do pedido, indício, taxa de descarte |
| `api` | Views e RPCs que a tela chama |

**Rotinas agendadas (`pg_cron`):** `coleta-<fonte>`, `recalculo-medidas`, `avaliar-alertas`, `enviar-avisos`, `resumo-8h`, `lista-presenca`, `semaforo-envelhecer`, `saude-fontes`, `vigia-avisos`, `acerto-previsoes`, `retencao-series`, `monitor-tamanho`, `limpeza-ingestao`.

**Edge functions:** `receber-aviso`, `enviar-aviso`, `resumo-diario`, `saude`. Tudo o mais é SQL (funções e `pg_net`), por causa do teto de chamadas do plano gratuito (Q69).

**Códigos:** indicador `Pnn.Fx.Iyy`, número de entrada `Pnn.E.yy`, alerta `A-Pnn-Gg-yy`, previsão `PRV-01` a `PRV-20`; fontes `fast`, `dp`, `champions`, `finance`, `supply`, `estoki`, `loggi`, `lalamove`, `design`, `gifts`, `singu`, `zapp`, `hello`, `fuxico`, `sentinela`, `visao`, `fatorx` e `promo360`.

## Consequência

- Onde duas etapas citarem o mesmo objeto, a de número menor cria o mínimo e a de número maior completa; ninguém recria.
- Nome novo, fora da espinha, entra no anexo do plano e em registro próprio nesta pasta.
- Mudança de nome fixo exige registro novo que substitua este e migration de ida e volta.
