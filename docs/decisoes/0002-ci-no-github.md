# 0002 — Verificação automática (CI) no GitHub

- **Estado:** decidida
- **Data:** 2026-12-23
- **Quem decidiu:** dono (Q72, `docs/MELHORIAS-E-DECISOES.md`, seção 1)
- **Etapas afetadas:** 004, 005, 006, 241 a 250

## Contexto

O repositório é privado e não tem workflow em `.github/`. Em repositório privado o GitHub Actions desconta minutos da cota da conta. A etapa 004 criou o comando único `npm run verificar`, que roda na máquina e cuja saída vai colada na PR.

Medição feita na etapa 004, em 23/12/2026, nesta máquina, com Node 22 e dependências já instaladas:

| Passo | Duração |
|---|---|
| typecheck | 3,7 s |
| lint | 2,5 s |
| test | 1,9 s |
| build | 1,3 s |
| gitleaks | 1,1 s |
| verificar:migrations (sobe o banco descartável, aplica, testa, derruba) | 4,6 s |
| fichas | 1,6 s |
| conferir-progresso | 0,5 s |
| **Total (relógio)** | **17,8 s** |

Estimativa para o Actions (não medida; o repositório nunca rodou workflow): além dos 18 s, cada execução baixa o código, instala o Node, roda `npm ci`, instala o gitleaks e baixa a imagem `supabase/postgres` (3 GB). Conta-se de 3 a 5 minutos por execução, cobrados por minuto cheio.

| Ritmo | Conta | Minutos |
|---|---|---|
| 250 PRs, 3 envios por PR, 4 min por execução | 250 × 3 × 4 | 3.000 no total do plano |
| As 250 PRs em 3 meses | 3.000 ÷ 3 | 1.000 por mês |
| As 250 PRs em 1 mês | — | 3.000 no mês |

A migration e a carga crescem a cada fase: o tempo por execução sobe ao longo do plano.

Limite conhecido da conta: a fila e a cobrança do Actions já travaram outros repositórios da casa (a conta tem cerca de 20 execuções simultâneas para todos os repositórios, e em 13/12 nenhum workflow iniciava por cobrança). Workflow que não inicia não é defeito do código: ler a anotação da execução antes de culpar a mudança. A cota de minutos incluída no plano da conta **não foi conferida** nesta etapa (exige o painel de cobrança, que é do dono).

## Opções

1. **(a) Sem CI.** Cada agente roda `npm run verificar` na máquina antes da PR e cola a saída. Custo zero. Risco: depende da disciplina do executor; quem revisa confere a tabela colada.
2. **(b) Workflow único** `.github/workflows/verificar.yml`, que roda `npm run verificar` só em PR para `main`, com cancelamento de execução repetida. Custo: os minutos estimados acima. Risco: fila e cobrança da conta travarem o merge.

Recomendação do plano: (a) até a onda B, revendo na etapa 241 (F11).

## Decisão

**Opção (a), sem workflow.** Decisão do dono em 23/12/2026, registrada como Q72: "sem workflow por enquanto; cada agente roda `npm run verificar` na máquina antes do merge. Rever quando houver dado real".

## Consequência

- Nenhum arquivo em `.github/workflows/`. `ls .github/workflows` não existe.
- A tabela de `npm run verificar` é item obrigatório de toda PR (`docs/plano/CONVENCOES-DE-PR.md`).
- Revisão marcada para quando houver dado real (etapa 241). Se o dono aprovar a opção (b), o workflow nasce em PR própria, deixada aberta para ele.
