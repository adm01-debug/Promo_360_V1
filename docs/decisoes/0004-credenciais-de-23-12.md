# 0004 — Troca das credenciais expostas em 23/12/2026

- **Estado:** aguardando o dono
- **Data:** 2026-12-23
- **Quem decidiu:** — (portão do dono: só ele troca a senha do banco e revoga o token)
- **Etapas afetadas:** 007, 008 e todas as etapas de banco da F2 (033 a 062)

Este registro guarda **só data, hora e quem**. Nenhum valor de credencial entra aqui.

## Contexto

Em 23/12/2026 foram colados em um chat a senha do banco do Promo 360 (a mesma de outros 19 sistemas, segundo o plano) e um token de acesso do Supabase de prefixo `sbp_`. Pela regra da casa, credencial exposta em chat é trocada.

Conferido em 23/12/2026: o histórico inteiro do repositório não tem segredo (`gitleaks detect --log-opts="--all"` → `no leaks found`) e o `.env.example` traz só a URL e a chave pública.

## Opções

1. **Trocar tudo agora (recomendada):** senha nova e única no projeto do Promo 360, token revogado, e senha nova em cada um dos outros sistemas. Roteiro: `docs/operacao/ROTEIRO-TROCA-DE-CREDENCIAIS.md`.
2. **Trocar só o Promo 360 e o token agora** e os outros sistemas em seguida, um por chat dono. Destrava a F2 mais cedo; os outros bancos seguem com a senha exposta até a troca.

## Decisão

`aguardando o dono`.

| Item | Trocado por | Data e hora |
|---|---|---|
| Senha do banco do Promo 360 | aguardando o dono | — |
| Token de acesso `sbp_` revogado | aguardando o dono | — |
| Senha dos outros sistemas (pedido a cada chat dono pelo mural) | aguardando o dono | — |

## Consequência

- **Trava:** nenhuma etapa de banco da F2 começa enquanto as duas primeiras linhas estiverem em `aguardando o dono` (nota no `docs/plano/PROGRESSO.md`).
- A etapa 008 (cópia de segurança externa) depende desta: a rotina recebe um usuário somente-leitura criado depois da troca.
- Os pedidos de troca aos outros sistemas saem pelo mural, registrados pelo coordenador.
