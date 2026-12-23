# 0003 — Proteção da `main` e modelo de PR

- **Estado:** aguardando o dono
- **Data:** 2026-12-23
- **Quem decidiu:** — (portão do dono: configuração do repositório e arquivo em `.github/`)
- **Etapas afetadas:** 006 e todas as PRs seguintes

## Contexto

Vários agentes trabalham no mesmo repositório. A regra "nunca commitar na `main`" hoje depende só de disciplina.

Consulta feita em 23/12/2026 (somente leitura):

```
$ gh api repos/adm01-debug/Promo_360_V1/branches/main/protection
{"message":"Branch not protected","status":"404"}
$ gh api repos/adm01-debug/Promo_360_V1/rulesets
[]
```

Leitura: a `main` **não tem regra de proteção** e não há conjunto de regras. A resposta foi 404 ("não protegida") e não 403 ("recurso indisponível no plano"), o que indica que a conta aceita a proteção em repositório privado. **NÃO VERIFICADO:** se a criação da regra é aceita, porque criar é ato do dono e não foi tentado.

O que esta etapa já entrega sem mexer em configuração:

- `scripts/guarda-main.sh` + `scripts/ganchos/pre-push`: gancho local que recusa `git push` para `main`. Testado com envio simulado (`git -c core.hooksPath=… push --dry-run origin HEAD:main` → "guarda-main: envio direto para a main recusado", código 1; o mesmo comando para a branch de trabalho passa).
- `docs/plano/CONVENCOES-DE-PR.md`, com o modelo de PR.

O gancho local protege só o clone em que foi instalado e pode ser ignorado com `--no-verify`. Só a regra no GitHub vale para todos.

## Opções

1. **Regra de proteção no GitHub (recomendada):** PR obrigatória para a `main`, sem push forçado, sem exclusão da branch. Não exige aprovação de revisor (o dono não revisa código; a conferência é pela evidência colada). Sem custo.
2. **Só o gancho local.** Sem mudança no repositório; proteção parcial.
3. **Além da regra, o modelo de PR em `.github/pull_request_template.md`**, para o modelo aparecer sozinho ao abrir PR. Depende de liberar arquivo em `.github/` (não é workflow e não gasta minutos).

## Decisão

`aguardando o dono`. Pergunta em uma linha: **"Posso ligar na `main` a regra 'só entra por PR, sem push forçado e sem exclusão', instalar o gancho local no clone da casa e criar o modelo de PR em `.github/`?"**

Enquanto não houver resposta: nenhuma configuração do repositório foi alterada, nenhum arquivo foi criado em `.github/` e o gancho não foi instalado em clone nenhum (`core.hooksPath` é configuração do clone compartilhado pelas worktrees de todos os agentes).

## Consequência

- Com o "sim": o agente aplica a regra (um comando), instala o gancho no clone da casa, move o modelo de PR para `.github/pull_request_template.md` em PR própria, deixada aberta para o dono, e este registro passa a `decidida` com a data.
- Com o "não": vale só a convenção escrita; este registro passa a `decidida` com a opção escolhida.
- Não trava nenhuma etapa: as PRs seguem o modelo de `docs/plano/CONVENCOES-DE-PR.md` desde já.
