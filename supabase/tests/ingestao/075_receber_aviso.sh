#!/usr/bin/env bash
# Etapa 075 (e 076): o handler da edge function receber-aviso, rodando local, grava avisos assinados
# pelo PostgREST do banco descartável (api.registrar_evento, com um JWT service_role assinado com o
# segredo local do harness). Confere deduplicação, modo estrito × transição e o tempo de resposta.
# A edge NÃO é publicada: aqui só o código dela roda, no Node.
set -euo pipefail
# Não herda a entrada padrão de quem chama (o db:testar lê dela a lista de testes).
exec </dev/null

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
PORTA_REST="${PROMO360_REST_PORTA:-54330}"
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PREFIXO="0f3e0075-0000-4000-8000"
export SKIP_DOCKER_SHIM=1

sql() { docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 "$@"; }

limpar() {
  sql -v prefixo="$PREFIXO" >/dev/null 2>&1 <<'SQL' || true
delete from ingestao.rejeitado where evento_id::text like :'prefixo' || '%';
delete from ingestao.evento_recebido where evento_id::text like :'prefixo' || '%';
update ingestao.fonte set tipos_aceitos = '{}' where codigo in ('fast', 'champions') and tipos_aceitos && array['gravacao.concluida', 'pedido.aprovado'];
SQL
}
trap limpar EXIT
limpar

sql >/dev/null <<'SQL'
update ingestao.fonte set tipos_aceitos = array['gravacao.concluida'] where codigo = 'fast';
update ingestao.fonte set tipos_aceitos = array['pedido.aprovado'] where codigo = 'champions';
notify pgrst, 'reload schema';
SQL

# Segredo JWT local do PostgREST descartável (gerado pelo db:subir; nunca impresso).
JWT_SEGREDO="$(docker inspect "${NOME}-rest" --format '{{range .Config.Env}}{{println .}}{{end}}' | sed -n 's/^PGRST_JWT_SECRET=//p')"
[ -n "$JWT_SEGREDO" ] || { echo "not ok - segredo JWT local do PostgREST não encontrado"; exit 1; }

# Espera o PostgREST enxergar api.registrar_evento.
for _ in $(seq 1 30); do
  codigo="$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'Content-Profile: api' -H 'Content-Type: application/json' -d '{}' "http://127.0.0.1:${PORTA_REST}/rpc/registrar_evento" || echo 000)"
  [ "$codigo" != "000" ] && [ "$codigo" != "503" ] && [ "$codigo" != "404" ] && break
  sleep 1
done

falhas=0
REST_URL="http://127.0.0.1:${PORTA_REST}" JWT_SEGREDO="$JWT_SEGREDO" PREFIXO="$PREFIXO" \
  node --experimental-strip-types --no-warnings "$AQUI/075_receber_aviso.mjs" || falhas=1

conferir() {
  if [ "$2" = "$3" ]; then echo "ok - $1"; else echo "not ok - $1 (esperado: $3 · obtido: $2)"; falhas=1; fi
}
conferir "o evento enviado duas vezes tem 1 linha no banco, com 1 repetição" \
  "$(sql -v prefixo="$PREFIXO" <<<"select count(*) || ' ' || max(repeticoes) from ingestao.evento_recebido where evento_id::text = :'prefixo' || '-000000000001'")" "1 1"
conferir "22 avisos gravados (1 + 1 em transição + 20 da medição), nenhum dos recusados" \
  "$(sql -v prefixo="$PREFIXO" <<<"select count(*) from ingestao.evento_recebido where evento_id::text like :'prefixo' || '%'")" "22"
conferir "o tipo fora da lista ficou em ingestao.rejeitado, sem corpo" \
  "$(sql -v prefixo="$PREFIXO" <<<"select motivo || ':' || campo from ingestao.rejeitado where evento_id::text like :'prefixo' || '%'")" "tipo_nao_aceito:gravacao.reaberta"
conferir "sem a chave de serviço a porta responde 401 ou 403 (anon não executa)" \
  "$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'Content-Profile: api' -H 'Content-Type: application/json' -d '{"p_evento_id":"0f3e0075-0000-4000-8000-000000009999","p_fonte":"fast","p_tipo":"gravacao.concluida","p_versao":"1","p_ocorrido_em":"2027-01-01T00:00:00Z"}' "http://127.0.0.1:${PORTA_REST}/rpc/registrar_evento" | sed 's/40[13]/negado/')" "negado"

[ "$falhas" -eq 0 ]
