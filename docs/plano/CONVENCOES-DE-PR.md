# Convenções de PR

Valem para toda PR deste repositório. Objetivo: quem **não** executou a etapa consegue conferir o que foi feito só lendo a PR.

## Regras

1. **Uma etapa, uma branch, uma PR.** Branch `claude/<tipo>-<slug>-<AAMMDD-HHMM>` (ou o prefixo do agente), criada da `main` atualizada, em worktree própria.
2. **Título** `tipo(escopo): assunto`, em PT-BR, dizendo o que muda. Tipos: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`.
3. **Um commit atômico por etapa**, com o mesmo formato do título.
4. **Merge por squash**, e a branch é apagada depois. Ninguém faz commit nem push direto na `main` (o gancho `scripts/guarda-main.sh` recusa).
5. **Evidência colada**, não descrita: a tabela de `npm run verificar`, a saída do comando que o checklist da etapa pede, a consulta e o resultado.
6. **O que não foi verificado vai escrito**, com o motivo. Nada de "testado" ou "funcionando" sem ter rodado.
7. **Fica aberta para o dono** (o agente não faz o merge): PR com migration ou qualquer DDL, PR que toca `.github/`, segredo, infraestrutura, custo novo, exclusão de dado ou que dependa de portão do dono ainda não respondido.
8. Tela: toda PR que muda o que aparece traz imagem no tema claro e no escuro, e os estados vazio, carregando, erro e sem permissão.
9. Depois do merge: conferir a `main`, atualizar a linha da etapa em `docs/plano/PROGRESSO.md` e remover a worktree.

## Modelo de PR

O corpo de toda PR segue este modelo. Enquanto o dono não liberar arquivo em `.github/` (registro `docs/decisoes/0003-protecao-da-main.md`), o modelo vive aqui e o executor copia o bloco abaixo; liberado, ele passa a `.github/pull_request_template.md` e aparece sozinho ao abrir a PR.

```markdown
## Etapa NNN — título

**Causa:** por que esta mudança existe (a etapa do plano, a pendência, o defeito).

**O que mudou:**
- …

## Verificação

Saída de `npm run verificar`:

| passo | resultado | duração |
|---|---|---|

## Imagens (quando muda a tela)

| Tema claro | Tema escuro |
|---|---|

## Checklist da etapa

- [ ] item copiado do plano — evidência

## Não verificado

- o que ficou sem verificar e por quê (ou "nada")
```

## Instalar o gancho local

Uma vez por clone (vale para todas as worktrees dele):

```
git -C ~/projetos/Promo_360_V1 config core.hooksPath scripts/ganchos
```

O gancho só existe nas branches que já têm `scripts/ganchos/`; em branch mais antiga ele não roda. `core.hooksPath` passa a valer no lugar de `.git/hooks`: gancho que existir lá deixa de rodar neste clone.
