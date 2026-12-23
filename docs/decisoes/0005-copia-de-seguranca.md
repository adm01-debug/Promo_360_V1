# 0005 — Cópia de segurança externa do banco

- **Estado:** aguardando o dono
- **Data:** 2026-12-23
- **Quem decidiu:** — (portão do dono: entregar à rotina de cópia a credencial somente-leitura do banco)
- **Etapas afetadas:** 008, 243 e o painel Sistemas (F6)

## Contexto

O banco oficial está no plano gratuito do Supabase, que não tem cópia de segurança do provedor (Q69). A casa já tem uma rotina que copia os bancos do Supabase para a pasta de rede. O desenho da cópia do Promo 360 está em `docs/operacao/COPIA-DE-SEGURANCA.md`.

A etapa depende da 007: a credencial da cópia nasce depois da troca das credenciais expostas em 23/12.

## Opções

1. **Entrar na rotina da casa (recomendada):** cópia diária por `pg_dump`, com usuário somente-leitura, para a pasta de rede. Sem custo novo.
2. **Cópia do provedor:** exige o plano pago do Supabase (custo mensal; contraria a Q69).
3. **Sem cópia até haver dado real:** custo zero e risco de perder a configuração (perfis, limites, regras) já na onda A.

## Decisão

`aguardando o dono`: falta (a) a troca de credenciais da etapa 007 e (b) o dono entregar à rotina de cópia a credencial somente-leitura do projeto. Recomendação: opção 1.

O pedido a `claude/coordenador` está redigido em `docs/operacao/COPIA-DE-SEGURANCA.md`. Resposta (`ACEITO` ou `IMPEDIDO`) e primeira cópia (data e tamanho): ainda não há.

## Consequência

- O teste de restauração fica na **etapa 243** (F11) e alimenta o indicador "último teste de restauração" do painel Sistemas (Q28).
- Enquanto a rotina não confirmar a primeira cópia, o painel Sistemas mostra o item como "aguardando implantação".
- Nenhum script de cópia entra neste repositório; a cópia nunca roda com `service_role`.
