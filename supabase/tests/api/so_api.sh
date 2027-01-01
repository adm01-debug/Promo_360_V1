#!/usr/bin/env bash
# Etapa 036: a API só enxerga o esquema `api`. Pergunta ao PostgREST local por cada um dos oito
# esquemas internos e por `public` e exige 406 (PGRST106); com `api`, nunca 406.
# Roda dentro de `npm run db:testar` (precisa do banco descartável no ar).
set -euo pipefail

PORTA_REST="${PROMO360_REST_PORTA:-54330}"
BASE="http://127.0.0.1:${PORTA_REST}"
RECUSADOS=(nucleo acesso config ingestao medida alerta previsao cruzamento public)

perguntar() {
  curl -s -o /tmp/promo360-so-api.$$ -w '%{http_code}' -H "Accept-Profile: $1" "${BASE}/rpc/minhas_permissoes" || echo 000
}

# O PostgREST relê o catálogo depois das migrations; espera até ele responder com o catálogo carregado.
pronto=0
for _ in $(seq 1 30); do
  codigo="$(perguntar api)"
  if [ "$codigo" != "000" ] && [ "$codigo" != "503" ]; then
    pronto=1
    break
  fi
  sleep 1
done
[ "$pronto" -eq 1 ] || { echo "not ok - o PostgREST local não respondeu em 30 s (${BASE})"; rm -f /tmp/promo360-so-api.$$; exit 1; }

falhas=0
for esquema in "${RECUSADOS[@]}"; do
  codigo="$(perguntar "$esquema")"
  erro="$(grep -o 'PGRST[0-9]*' /tmp/promo360-so-api.$$ | head -1 || true)"
  if [ "$codigo" = "406" ] && [ "$erro" = "PGRST106" ]; then
    echo "ok - ${esquema}: 406 PGRST106"
  else
    echo "not ok - ${esquema}: esperado 406 PGRST106, veio ${codigo} ${erro}"
    falhas=$((falhas + 1))
  fi
done

codigo="$(perguntar api)"
if [ "$codigo" != "406" ]; then
  echo "ok - api: ${codigo} (nunca 406)"
else
  echo "not ok - api: devolveu 406"
  falhas=$((falhas + 1))
fi
rm -f /tmp/promo360-so-api.$$
[ "$falhas" -eq 0 ]
