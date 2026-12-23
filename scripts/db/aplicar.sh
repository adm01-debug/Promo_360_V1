#!/usr/bin/env bash
# Aplica as migrations de supabase/migrations/ no banco descartável, em ordem de nome.
# Uso: scripts/db/aplicar.sh               aplica tudo e roda os irmãos de verificação
#      scripts/db/aplicar.sh --ida-volta   aplica, reverte (supabase/rollback/*.down.sql, ordem
#                                          inversa), confere que nada sobrou e reaplica
# Ou: npm run db:aplicar [-- --ida-volta]
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/db/_comum.sh
. "$AQUI/_comum.sh"

aplicar_tudo() {
  local total=0 arquivo
  while IFS= read -r arquivo; do
    echo "aplicando $(basename "$arquivo")"
    rodar_sql <"$arquivo" || falhar "migration $(basename "$arquivo") falhou"
    total=$((total + 1))
  done < <(listar_migrations)
  recarregar_api
  echo "ok: ${total} migrations aplicadas"
}

# Cada irmão <migration>.verify.sql só lê e devolve, por linha, `ok: …` ou `FALHOU: motivo`.
verificar_tudo() {
  local total=0 linhas=0 arquivo irmao saida
  while IFS= read -r arquivo; do
    irmao="${arquivo%.sql}.verify.sql"
    [ -f "$irmao" ] || continue
    saida="$(rodar_sql -A -t <"$irmao" 2>&1)" || {
      echo "$saida" >&2
      falhar "verificação $(basename "$irmao") parou com erro de SQL"
    }
    if echo "$saida" | grep -vE '^ok(:|$)' | grep -q .; then
      echo "$saida" | grep -vE '^ok(:|$)' >&2
      falhar "verificação $(basename "$irmao") reprovou"
    fi
    linhas=$((linhas + $(echo "$saida" | grep -cE '^ok(:|$)')))
    total=$((total + 1))
  done < <(listar_migrations)
  echo "ok: ${total} verificações, ${linhas} linhas ok, nenhuma FALHOU"
}

reverter_tudo() {
  local total=0 arquivo volta
  while IFS= read -r arquivo; do
    volta="$REVERSOES/$(basename "${arquivo%.sql}").down.sql"
    [ -f "$volta" ] || falhar "migration $(basename "$arquivo") não tem reversão em supabase/rollback/"
    echo "revertendo $(basename "$arquivo")"
    rodar_sql <"$volta" || falhar "reversão $(basename "$volta") falhou"
    total=$((total + 1))
  done < <(listar_migrations | LC_ALL=C sort -r)
  recarregar_api
  echo "ok: ${total} migrations revertidas"
}

# Retrato do que as migrations criam: esquemas, tabelas, views, funções, tipos, gatilhos e policies
# fora dos esquemas que a imagem já traz. Depois da reversão o retrato tem de voltar ao do banco vazio.
retrato() {
  rodar_sql -A -t <<'SQL'
with nossos as (
  select oid, nspname from pg_namespace
  where nspname in ('nucleo','acesso','config','ingestao','medida','alerta','previsao','cruzamento','api')
)
select 'esquema ' || nspname from nossos
union all select 'relacao ' || n.nspname || '.' || c.relname from pg_class c join nossos n on n.oid = c.relnamespace
union all select 'funcao ' || n.nspname || '.' || p.proname from pg_proc p join nossos n on n.oid = p.pronamespace
union all select 'tipo ' || n.nspname || '.' || t.typname from pg_type t join nossos n on n.oid = t.typnamespace
union all select 'tabela em public ' || tablename from pg_tables where schemaname = 'public'
order by 1;
SQL
}

exigir_local
exigir_docker
exigir_no_ar

case "${1:-}" in
  '')
    aplicar_tudo
    verificar_tudo
    ;;
  --ida-volta)
    antes="$(retrato)"
    [ -z "$antes" ] || falhar "--ida-volta precisa de banco recém-criado (rode npm run db:derrubar && npm run db:subir)"
    aplicar_tudo
    verificar_tudo
    reverter_tudo
    depois="$(retrato)"
    if [ -n "$depois" ]; then
      echo "$depois" >&2
      falhar "a reversão deixou sobra no banco (lista acima)"
    fi
    echo "ok: reversão sem sobra"
    aplicar_tudo
    verificar_tudo
    echo "ok: ida e volta completas"
    ;;
  *) falhar "uso: scripts/db/aplicar.sh [--ida-volta]" ;;
esac
