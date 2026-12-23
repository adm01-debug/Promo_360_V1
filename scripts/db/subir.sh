#!/usr/bin/env bash
# Banco descartável do Promo 360: Postgres local em contêiner, só para testar migration e RLS.
# Uso: scripts/db/subir.sh subir | aplicar | testar | derrubar
# Nunca fala com banco remoto: tudo acontece dentro do contêiner, pela máquina local.
set -euo pipefail

NOME="promo360-descartavel"
PORTA="54329"
IMAGEM="${PROMO360_PG_IMAGEM:-supabase/postgres:17.12.0.012}"
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MIGRATIONS="${PROMO360_MIGRATIONS:-$RAIZ/supabase/migrations}"
TESTES="$RAIZ/supabase/tests"

# Nesta máquina existe um atalho em ~/.local/bin/docker que troca "docker run --name" por um banco
# num serviço compartilhado. O teste de migration precisa do contêiner de verdade (imagem do Supabase,
# papéis e extensões próprios), então pedimos o Docker real pelo desvio que o próprio atalho documenta.
export SKIP_DOCKER_SHIM=1

falhar() {
  echo "erro: $*" >&2
  exit 1
}

exigir_docker() {
  command -v docker >/dev/null 2>&1 ||
    falhar "Docker não encontrado. Instale o Docker Engine (https://docs.docker.com/engine/install/) e rode de novo."
  docker info >/dev/null 2>&1 ||
    falhar "o Docker está instalado, mas não responde. Inicie o serviço (sudo service docker start) e rode de novo."
}

existe() {
  [ -n "$(docker ps -aq --filter "name=^${NOME}$")" ]
}

exigir_no_ar() {
  [ -n "$(docker ps -q --filter "name=^${NOME}$")" ] ||
    falhar "o contêiner ${NOME} não está no ar. Rode: scripts/db/subir.sh subir"
}

# Roda um arquivo .sql dentro do contêiner, como o papel postgres (o mesmo das migrations no Supabase).
rodar_sql() {
  docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 "$@"
}

subir() {
  exigir_docker
  existe && falhar "o contêiner ${NOME} já existe. Rode antes: scripts/db/subir.sh derrubar"
  # Senha local gerada na hora: vive só dentro do contêiner em memória e some com ele.
  local senha
  senha="$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  docker run -d --name "$NOME" \
    -p "127.0.0.1:${PORTA}:5432" \
    --tmpfs /var/lib/postgresql/data \
    -e POSTGRES_PASSWORD="$senha" \
    -e PGPASSWORD="$senha" \
    "$IMAGEM" >/dev/null
  echo "subindo ${NOME} (${IMAGEM}) em 127.0.0.1:${PORTA}, dados em memória…"
  local tentativa
  for tentativa in $(seq 1 90); do
    if rodar_sql -c "select 1 from pg_roles where rolname = 'service_role'" 2>/dev/null | grep -q 1; then
      echo "ok: banco descartável no ar"
      return 0
    fi
    sleep 1
  done
  docker logs --tail 30 "$NOME" >&2 || true
  falhar "o banco não respondeu em 90 s (registro do contêiner acima)"
}

aplicar() {
  exigir_docker
  exigir_no_ar
  local total=0 arquivo
  while IFS= read -r arquivo; do
    echo "aplicando $(basename "$arquivo")"
    rodar_sql <"$arquivo" || falhar "migration $(basename "$arquivo") falhou"
    total=$((total + 1))
  done < <(find "$MIGRATIONS" -maxdepth 1 -name '*.sql' | sort)
  echo "ok: ${total} migrations aplicadas"
}

testar() {
  exigir_docker
  exigir_no_ar
  local total=0 arquivo saida
  while IFS= read -r arquivo; do
    total=$((total + 1))
    echo "testando $(basename "$arquivo")"
    saida="$(rodar_sql -A -t <"$arquivo" 2>&1)" || {
      echo "$saida" >&2
      falhar "teste $(basename "$arquivo") parou com erro de SQL"
    }
    echo "$saida"
    if echo "$saida" | grep -qE '^(not ok|# Looks like)'; then
      falhar "teste $(basename "$arquivo") tem item reprovado"
    fi
    echo "$saida" | grep -qE '^1\.\.[0-9]+' || falhar "teste $(basename "$arquivo") não rodou pgTAP (sem plano)"
  done < <(find "$TESTES" -maxdepth 1 -name '*.sql' | sort)
  [ "$total" -gt 0 ] || falhar "nenhum teste em supabase/tests/"
  echo "ok: ${total} arquivos de teste, nenhum item reprovado"
}

derrubar() {
  exigir_docker
  if existe; then
    docker rm -f "$NOME" >/dev/null
    echo "ok: ${NOME} removido"
  else
    echo "ok: ${NOME} não existia"
  fi
}

case "${1:-}" in
  subir) subir ;;
  aplicar) aplicar ;;
  testar) testar ;;
  derrubar) derrubar ;;
  *) falhar "uso: scripts/db/subir.sh subir | aplicar | testar | derrubar" ;;
esac
