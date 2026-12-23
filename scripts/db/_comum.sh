#!/usr/bin/env bash
# Parte comum dos scripts do banco descartável (subir, aplicar, testar, derrubar).
# Tudo acontece dentro do contêiner local, por `docker exec`. Nunca fala com banco remoto.
# Não é para rodar direto: os outros scripts carregam este arquivo.
set -euo pipefail

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
NOME_REST="${NOME}-rest"
PORTA="${PROMO360_PG_PORTA:-54329}"
PORTA_REST="${PROMO360_REST_PORTA:-54330}"
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MIGRATIONS="${PROMO360_MIGRATIONS:-$RAIZ/supabase/migrations}"
REVERSOES="${PROMO360_REVERSOES:-$RAIZ/supabase/rollback}"
TESTES="$RAIZ/supabase/tests"
COMPOSE="$TESTES/harness/docker-compose.yml"

# Nesta máquina existe um atalho em ~/.local/bin/docker que troca "docker run --name" por um banco
# num serviço compartilhado. O teste de migration precisa do contêiner de verdade (imagem do Supabase,
# papéis e extensões próprios), então pedimos o Docker real pelo desvio que o próprio atalho documenta.
export SKIP_DOCKER_SHIM=1
export PROMO360_PG_NOME="$NOME" PROMO360_PG_PORTA="$PORTA" PROMO360_REST_PORTA="$PORTA_REST"

falhar() {
  echo "erro: $*" >&2
  exit 1
}

# Trava: estes scripts só existem para o banco local. Qualquer destino que não seja a própria
# máquina é recusado antes de qualquer comando, mesmo que o destino nem chegasse a ser usado.
exigir_local() {
  local variavel valor
  for variavel in DB_HOST PGHOST; do
    valor="${!variavel:-}"
    case "$valor" in
      '' | localhost | 127.0.0.1 | ::1) ;;
      *) falhar "trava do banco descartável: ${variavel}=${valor} não é localhost. Estes scripts só falam com o contêiner local; produção nunca recebe migration por aqui (docs/plano/APLICACAO-EM-PRODUCAO.md)." ;;
    esac
  done
  for variavel in DATABASE_URL DB_URL SUPABASE_DB_URL PGSERVICE; do
    [ -z "${!variavel:-}" ] ||
      falhar "trava do banco descartável: a variável ${variavel} está definida. Limpe-a: estes scripts só falam com o contêiner local."
  done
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
    falhar "o contêiner ${NOME} não está no ar. Rode: npm run db:subir"
}

# Roda SQL dentro do contêiner, como o papel postgres (o mesmo das migrations no Supabase).
rodar_sql() {
  docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 "$@"
}

# Só para o que é do harness e exige o superusuário da imagem (papel reservado `authenticator`,
# função no esquema `auth`). Migration e teste nunca usam: rodam como `postgres`, igual à produção.
rodar_sql_harness() {
  docker exec -i "$NOME" psql -h 127.0.0.1 -U supabase_admin -d postgres -X -q -v ON_ERROR_STOP=1 "$@"
}

compor() {
  docker compose -f "$COMPOSE" "$@"
}

# Lista as migrations em ordem de nome. Os irmãos de verificação (*.verify.sql) não são migration.
listar_migrations() {
  find "$MIGRATIONS" -maxdepth 1 -name '*.sql' ! -name '*.verify.sql' | LC_ALL=C sort
}

# Pede ao PostgREST local que releia o catálogo (só existe quando o serviço `rest` está no ar).
recarregar_api() {
  rodar_sql -c "notify pgrst, 'reload schema'" >/dev/null 2>&1 || true
}
