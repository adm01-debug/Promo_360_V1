#!/usr/bin/env bash
# Etapa 238: toda tabela que guarda algo de pessoa tem de estar no relatório de impacto.
# Coluna nova com pessoa, usuário, autor, destinatário ou nome sem linha no documento reprova aqui.
set -euo pipefail
exec </dev/null

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
DOC="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)/docs/juridico/RELATORIO-DE-IMPACTO.md"
export SKIP_DOCKER_SHIM=1

tabelas="$(docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 <<'SQL'
select distinct c.table_schema || '.' || c.table_name
from information_schema.columns c join information_schema.tables t using (table_schema, table_name)
where t.table_type = 'BASE TABLE' and c.table_schema in ('acesso', 'alerta', 'config', 'ingestao', 'medida', 'nucleo', 'previsao')
  and c.column_name ~ '(pessoa|usuario|destinatario|autor|coordenador|chave_dp|ligada_por|liberado_por|nome_exibicao|chefe|titular)'
order by 1;
SQL
)"
[ -n "$tabelas" ] || { echo "not ok - a consulta não achou nenhuma tabela"; exit 1; }
falhas=0
while IFS= read -r tabela; do
  if grep -qF "\`${tabela}\`" "$DOC"; then echo "ok - ${tabela} está no relatório de impacto"; else echo "not ok - ${tabela} guarda dado de pessoa e não está no relatório de impacto"; falhas=$((falhas + 1)); fi
done <<<"$tabelas"
[ "$falhas" -eq 0 ]
