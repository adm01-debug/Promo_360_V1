#!/usr/bin/env bash
# Sobe o banco descartável do Promo 360: Postgres local em contêiner (e o PostgREST local),
# só para testar migration e RLS. Dados em memória.
# Uso: scripts/db/subir.sh            (ou: npm run db:subir)
# Os nomes antigos continuam valendo: scripts/db/subir.sh subir | aplicar | testar | derrubar
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/db/_comum.sh
. "$AQUI/_comum.sh"

subir() {
  exigir_local
  exigir_docker
  existe && falhar "o contêiner ${NOME} já existe. Rode antes: npm run db:derrubar"
  # Senha e segredo locais gerados na hora: vivem só dentro dos contêineres e somem com eles.
  PROMO360_PG_SENHA="$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  PROMO360_JWT_SEGREDO="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  export PROMO360_PG_SENHA PROMO360_JWT_SEGREDO
  compor up -d db >/dev/null 2>&1 || falhar "não foi possível criar o contêiner ${NOME} (docker compose up)"
  echo "subindo ${NOME} em 127.0.0.1:${PORTA}, dados em memória…"
  local tentativa pronto=0
  for tentativa in $(seq 1 90); do
    if rodar_sql -c "select 1 from pg_roles where rolname = 'service_role'" 2>/dev/null | grep -q 1; then
      pronto=1
      break
    fi
    sleep 1
  done
  if [ "$pronto" -ne 1 ]; then
    docker logs --tail 30 "$NOME" >&2 || true
    falhar "o banco não respondeu em 90 s (registro do contêiner acima)"
  fi
  rodar_sql_harness <"$TESTES/harness/iniciar.sql" >/dev/null || falhar "preparo do harness (iniciar.sql) falhou"
  # O PostgREST entra como `authenticator`, com a mesma senha local gerada acima.
  rodar_sql_harness -v senha="$PROMO360_PG_SENHA" <<<"alter role authenticator with login password :'senha';"
  compor up -d rest >/dev/null 2>&1 || falhar "não foi possível criar o contêiner ${NOME_REST} (docker compose up)"
  echo "ok: banco descartável no ar (API local em 127.0.0.1:${PORTA_REST})"
}

case "${1:-subir}" in
  subir) subir ;;
  aplicar) shift; exec "$AQUI/aplicar.sh" "$@" ;;
  testar) shift; exec "$AQUI/testar.sh" "$@" ;;
  derrubar) shift; exec "$AQUI/derrubar.sh" "$@" ;;
  *) falhar "uso: scripts/db/subir.sh [subir | aplicar | testar | derrubar]" ;;
esac
