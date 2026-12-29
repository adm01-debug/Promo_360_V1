#!/usr/bin/env bash
# Gera os tipos da tela a partir do esquema `api` do banco descartável (migrations já aplicadas).
# Uso: scripts/db/tipos.sh             grava src/dados/banco.tipos.ts   (npm run db:tipos)
#      scripts/db/tipos.sh --conferir  gera de novo e compara           (npm run db:tipos:conferir)
# Fala só com 127.0.0.1: o endereço é montado aqui, com a senha local lida do próprio contêiner.
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/db/_comum.sh
. "$AQUI/_comum.sh"

DESTINO="$RAIZ/src/dados/banco.tipos.ts"
CLI="$RAIZ/node_modules/.bin/supabase"

exigir_local
exigir_docker
exigir_no_ar
[ -x "$CLI" ] || falhar "CLI do Supabase não encontrado em node_modules. Rode: npm ci"

gerar() {
  local senha
  senha="$(docker exec "$NOME" printenv POSTGRES_PASSWORD)"
  echo '// GERADO por `npm run db:tipos` a partir do esquema `api` do banco. Não edite à mão:'
  echo '// mexeu em `api`, regenere na mesma PR (`npm run db:tipos:conferir` reprova a diferença).'
  # `--remote=<endereço>` é só o nome da opção do CLI para "banco por endereço"; o endereço é local.
  # `PGSSLMODE=disable` cala o aviso "Connected ... without TLS" que o CLI imprime no stdout e que
  # entraria nos tipos gerados (o `2>/dev/null` abaixo só descarta o stderr).
  PGSSLMODE=disable DO_NOT_TRACK=1 "$CLI" gen types typescript --schema api \
    --remote="postgresql://postgres:${senha}@127.0.0.1:${PORTA}/postgres" 2>/dev/null ||
    falhar "o CLI do Supabase não conseguiu gerar os tipos (banco no ar? migrations aplicadas?)"
}

case "${1:-}" in
  '')
    gerar >"$DESTINO"
    echo "ok: tipos gravados em src/dados/banco.tipos.ts"
    ;;
  --conferir)
    [ -f "$DESTINO" ] || falhar "src/dados/banco.tipos.ts não existe. Rode: npm run db:tipos"
    if diff <(gerar) "$DESTINO" >/dev/null; then
      echo "tipos em dia"
    else
      falhar "src/dados/banco.tipos.ts difere do esquema api do banco. Rode: npm run db:tipos"
    fi
    ;;
  *) falhar "uso: scripts/db/tipos.sh [--conferir]" ;;
esac
