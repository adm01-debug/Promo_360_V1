#!/usr/bin/env bash
# Gancho pre-push: recusa qualquer envio direto para a main. Mudança só entra por PR.
# O git chama este gancho com uma linha por referência enviada, na entrada padrão:
#   <ref local> <sha local> <ref remota> <sha remoto>
# Instalação (uma vez por clone; vale para todas as worktrees dele):
#   git config core.hooksPath scripts/ganchos
set -euo pipefail

recusado=0
while read -r _ref_local _sha_local ref_remota _sha_remoto; do
  if [ "$ref_remota" = "refs/heads/main" ]; then
    recusado=1
  fi
done

if [ "$recusado" -eq 1 ]; then
  echo "guarda-main: envio direto para a main recusado." >&2
  echo "Abra uma PR a partir da sua branch (docs/plano/CONVENCOES-DE-PR.md)." >&2
  exit 1
fi
