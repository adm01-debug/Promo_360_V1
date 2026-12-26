#!/usr/bin/env bash
# Roda os testes de banco: supabase/tests/**/*.sql (pgTAP) e supabase/tests/**/*.sh.
# Falha com `not ok`, erro de SQL, arquivo sem plano ou teste de linha de comando reprovado.
# Uso: scripts/db/testar.sh [arquivo …]   (ou: npm run db:testar)
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/db/_comum.sh
. "$AQUI/_comum.sh"

exigir_local
exigir_docker
exigir_no_ar

# Apoio do harness (esquema `teste`, pgTAP): existe só no banco descartável, nunca em migration.
# `sessao.sql` vem primeiro (cria o esquema); os demais apoios dependem dele.
while IFS= read -r apoio; do
  rodar_sql_harness <"$apoio" >/dev/null || falhar "apoio $(basename "$apoio") falhou"
done < <(
  echo "$TESTES/_apoio/sessao.sql"
  find "$TESTES/_apoio" -maxdepth 1 -name '*.sql' ! -name 'sessao.sql' | LC_ALL=C sort
)

listar_testes() {
  if [ "$#" -gt 0 ]; then
    printf '%s\n' "$@"
  else
    find "$TESTES" \( -path "$TESTES/_apoio" -o -path "$TESTES/harness" \) -prune -o \
      -type f \( -name '*.sql' -o -name '*.sh' \) -print | LC_ALL=C sort
  fi
}

arquivos=0
itens=0
while IFS= read -r arquivo; do
  arquivos=$((arquivos + 1))
  rotulo="${arquivo#"$TESTES"/}"
  echo "testando ${rotulo}"
  case "$arquivo" in
    *.sh)
      saida="$(bash "$arquivo" 2>&1)" || {
        echo "$saida" >&2
        falhar "teste ${rotulo} reprovou"
      }
      echo "$saida"
      itens=$((itens + $(echo "$saida" | grep -cE '^ok ' || true)))
      ;;
    *)
      saida="$(rodar_sql -A -t <"$arquivo" 2>&1)" || {
        echo "$saida" >&2
        falhar "teste ${rotulo} parou com erro de SQL"
      }
      echo "$saida"
      # Nunca `echo | grep -q`: com pipefail, o grep fecha o cano no primeiro achado, o echo morre e o achado vira "não achou".
      if grep -qE '^(not ok|# Looks like)' <<<"$saida"; then
        falhar "teste ${rotulo} tem item reprovado"
      fi
      grep -qE '^1\.\.[0-9]+' <<<"$saida" || falhar "teste ${rotulo} não rodou pgTAP (sem plano)"
      itens=$((itens + $(echo "$saida" | grep -cE '^ok ' || true)))
      ;;
  esac
done < <(listar_testes "$@")
[ "$arquivos" -gt 0 ] || falhar "nenhum teste em supabase/tests/"
echo "ok: ${arquivos} arquivos de teste, ${itens} itens ok, nenhum reprovado"
