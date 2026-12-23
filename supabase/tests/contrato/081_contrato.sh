#!/usr/bin/env bash
# Etapa 081: roda todos os casos de contrato (supabase/tests/contrato/casos/*.json) por
# ingestao.processar_carga e confere, caso a caso, o resultado esperado: aceitos, recusados e motivo.
# Cada caso roda numa transação desfeita. Os mesmos arquivos são conferidos contra o esquema JSON em
# src/dados/contrato.test.ts (npm run test).
set -euo pipefail
# Não herda a entrada padrão de quem chama (o db:testar lê dela a lista de testes).
exec </dev/null

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export SKIP_DOCKER_SHIM=1

falhas=0
total=0
while IFS= read -r caso; do
  total=$((total + 1))
  saida="$(docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 -v caso="$caso" <<'SQL' 2>&1 || true
begin;
select teste.rodar_caso_contrato(:'caso'::jsonb);
rollback;
SQL
)"
  linha="$(echo "$saida" | grep -E '^(ok|not ok) - ' | head -1 || true)"
  if [ -z "$linha" ]; then
    linha="not ok - caso ${total}: erro de SQL: $(echo "$saida" | head -2 | tr '\n' ' ')"
  fi
  echo "$linha"
  case "$linha" in ok\ *) ;; *) falhas=$((falhas + 1)) ;; esac
done < <(node "$AQUI/resolver-casos.mjs")

if [ "$total" -lt 13 ]; then
  echo "not ok - só ${total} caso(s) de contrato; o mínimo é 13"
  falhas=$((falhas + 1))
fi
echo "# ${total} casos de contrato, $((total - falhas)) batem com o esperado"
[ "$falhas" -eq 0 ]
