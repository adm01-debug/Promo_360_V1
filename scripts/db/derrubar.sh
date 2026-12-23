#!/usr/bin/env bash
# Remove o banco descartável (contêineres e rede). Os dados estavam em memória: somem junto.
# Uso: scripts/db/derrubar.sh         (ou: npm run db:derrubar)
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/db/_comum.sh
. "$AQUI/_comum.sh"

exigir_local
exigir_docker
# O compose exige as duas variáveis só para ler o arquivo; aqui o valor não é usado.
export PROMO360_PG_SENHA=- PROMO360_JWT_SEGREDO=-
if existe || [ -n "$(docker ps -aq --filter "name=^${NOME_REST}$")" ]; then
  compor down --volumes --remove-orphans >/dev/null 2>&1 || true
  # Contêiner criado pela versão antiga do script (docker run) não pertence ao compose.
  # Só os dois nomes deste harness são tocados.
  for nome in "$NOME" "$NOME_REST"; do
    [ -z "$(docker ps -aq --filter "name=^${nome}$")" ] || docker rm -f -v "$nome" >/dev/null
  done
  echo "ok: ${NOME} removido"
else
  echo "ok: ${NOME} não existia"
fi
