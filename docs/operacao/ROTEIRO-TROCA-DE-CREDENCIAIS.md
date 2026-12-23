# Roteiro: troca das credenciais expostas em 23/12/2026

**Para o dono.** Em 23/12/2026 a senha do banco do Promo 360 (a mesma usada em outros sistemas da casa) e um token de acesso do Supabase (prefixo `sbp_`) foram colados em um chat. Credencial exposta em chat não se "esconde": **troca-se**. Só o dono faz a troca; nenhum agente gera, lê, copia ou guarda esses valores.

Regra de ouro durante todo o roteiro: **nenhum valor em tela compartilhada, chat, arquivo do repositório, PR ou log.** O valor novo vai direto do painel do Supabase para o cofre do dono.

## 1. Senha do banco do Promo 360

1. Abrir o painel do Supabase, projeto de referência `kpekxndkmnrpectktpbz`.
2. Configurações do projeto → Banco de dados → redefinir a senha do banco.
3. Usar senha **nova, gerada pelo painel e única deste projeto** (não repetir a de nenhum outro sistema).
4. Guardar só no cofre do dono. A tela do Promo 360 não usa essa senha: ela usa apenas a URL e a chave pública (`.env.example`).

## 2. Token de acesso `sbp_`

1. No painel do Supabase → conta → tokens de acesso.
2. **Revogar** o token exposto em 23/12.
3. Criar outro só se algum serviço precisar, com o nome do uso, e guardar só no cofre.
4. Conferir se a rotina de cópia de segurança e algum conector usam o token antigo; se usarem, atualizar lá pelo cofre (nunca por chat).

## 3. Os outros sistemas com a mesma senha

O plano registra que a senha exposta é igual à de **outros 19 sistemas**. Cada um precisa de senha própria e nova.

1. Para cada sistema, repetir o passo 1 no projeto dele.
2. O pedido a cada chat dono vai pelo mural, uma linha por sistema, sem valor nenhum:

   ```
   AAAA-MM-DD HH:MM | claude/coordenador | <repositório do sistema> | trocar a senha do banco; exposta em 23/12. Só o dono troca; o chat confere depois onde a senha antiga era usada (rotinas, conectores, cópia de segurança) e responde ACEITO ou IMPEDIDO
   ```

3. A relação nominal dos 19 sistemas fica com o dono e o coordenador. **Não foi levantada nesta etapa:** exigiria abrir o cadastro de credenciais, o que o executor não faz.

## 4. O que o agente confere (sem ver valor nenhum)

| Conferência | Comando | Resultado em 23/12/2026 |
|---|---|---|
| Histórico inteiro do repositório sem segredo | `gitleaks detect --config .gitleaks.toml --redact --log-opts="--all"` | `no leaks found` (26 commits) |
| `.env.example` só com URL e chave pública | leitura do arquivo | duas variáveis: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` |
| Arquivos de rascunho com o padrão do token em `~/projetos/_tmp/claude` | `grep -rlE 'sbp_[A-Za-z0-9]{20,}' ~/projetos/_tmp/claude \| wc -l` (só a contagem e os caminhos) | **NÃO VERIFICADO:** não rodado nesta execução; fica para o coordenador, que avisa o dono sem apagar nada |

## 5. Depois da troca

1. O dono informa **só a data e a hora** da troca de cada item. O registro vai em `docs/decisoes/0004-credenciais-de-23-12.md`.
2. A linha 007 do `docs/plano/PROGRESSO.md` sai de `aguardando o dono`.
3. **Trava:** nenhuma etapa de banco da F2 (033 a 062) começa antes disso.
