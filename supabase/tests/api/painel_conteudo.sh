#!/usr/bin/env bash
# Etapa 010: (1) o conteúdo de config.ficha_painel é o mesmo de docs/paineis/fichas/NN.json, campo a
# campo; (2) pela API local, `rpc/painel` existe com o argumento `p_painel` (o nome que a tela envia),
# recusa quem não entrou e recusa sessão de duas etapas sem cadastro no painel.
# Roda dentro de `npm run db:testar` (precisa do banco descartável no ar).
set -euo pipefail

AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RAIZ="$(cd "$AQUI/../../.." && pwd)"
NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
PORTA_REST="${PROMO360_REST_PORTA:-54330}"
BASE="http://127.0.0.1:${PORTA_REST}"
export SKIP_DOCKER_SHIM=1
falhas=0

# 1. Conteúdo: o banco devolve um objeto {painel: ficha}; o Node compara com cada arquivo.
docker exec "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t \
  -c "select coalesce(jsonb_object_agg(painel, conteudo), '{}') from config.ficha_painel" </dev/null |
  FICHAS="$RAIZ/docs/paineis/fichas" node -e '
    const { readdirSync, readFileSync } = require("node:fs")
    const { isDeepStrictEqual } = require("node:util")
    const noBanco = JSON.parse(readFileSync(0, "utf8"))
    const arquivos = readdirSync(process.env.FICHAS).filter((n) => /^\d{2}\.json$/.test(n)).sort()
    let falhas = 0
    for (const nome of arquivos) {
      const painel = Number(nome.slice(0, 2))
      const doArquivo = JSON.parse(readFileSync(`${process.env.FICHAS}/${nome}`, "utf8"))
      if (isDeepStrictEqual(noBanco[painel], doArquivo)) console.log(`ok - ficha ${nome}: o banco guarda o mesmo conteúdo do arquivo`)
      else { console.log(`not ok - ficha ${nome}: o conteúdo no banco difere do arquivo`); falhas++ }
    }
    const sobra = Object.keys(noBanco).filter((p) => !arquivos.includes(`${String(p).padStart(2, "0")}.json`))
    if (arquivos.length === 13 && sobra.length === 0) console.log("ok - 13 arquivos de ficha, nenhuma linha no banco sem arquivo")
    else { console.log(`not ok - esperados 13 arquivos e nenhuma sobra; arquivos: ${arquivos.length}, sobra no banco: ${sobra.join(", ")}`); falhas++ }
    process.exit(falhas === 0 ? 0 : 1)
  ' || falhas=$((falhas + 1))

# 2. Pela API local (PostgREST). A resposta vai para um arquivo temporário; `chamar` devolve o código HTTP.
RESPOSTA="$(mktemp)"
trap 'rm -f "$RESPOSTA"' EXIT
chamar() { # corpo [token]
  local cabecalho=()
  [ -z "${2:-}" ] || cabecalho=(-H "Authorization: Bearer $2")
  curl -s -o "$RESPOSTA" -w '%{http_code}' -X POST "${BASE}/rpc/painel" \
    -H 'Content-Type: application/json' "${cabecalho[@]}" -d "$1" || echo 000
}
conferir() { # rótulo · código obtido · código esperado · trecho esperado no corpo
  if [ "$2" = "$3" ] && grep -q "$4" "$RESPOSTA"; then
    echo "ok - $1: $2 $4"
  else
    echo "not ok - $1: esperado $3 com \"$4\", veio $2 $(head -c 200 "$RESPOSTA")"
    falhas=$((falhas + 1))
  fi
}

# O PostgREST relê o catálogo depois das migrations; espera até ele conhecer a função.
for _ in $(seq 1 30); do
  codigo="$(chamar '{"p_painel": 7}')"
  [ "$codigo" = "000" ] || [ "$codigo" = "503" ] || [ "$codigo" = "404" ] || break
  sleep 1
done

conferir 'sem sessão' "$(chamar '{"p_painel": 7}')" 401 42501
conferir 'argumento com outro nome não acha a função' "$(chamar '{"n": 7}')" 404 PGRST202

# Sessão de duas etapas de uma conta que não está cadastrada no painel: o token é assinado aqui com o
# segredo local do contêiner (gerado ao subir, some ao derrubar; nunca é impresso).
SEGREDO="$(docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "${NOME}-rest" | sed -n 's/^PGRST_JWT_SECRET=//p')"
TOKEN="$(SEGREDO="$SEGREDO" node -e '
  const { createHmac, randomUUID } = require("node:crypto")
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url")
  const corpo = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role: "authenticated", aal: "aal2", sub: randomUUID(), exp: Math.floor(Date.now() / 1000) + 300 })}`
  console.log(`${corpo}.${createHmac("sha256", process.env.SEGREDO).update(corpo).digest("base64url")}`)
')"
conferir 'duas etapas, conta sem cadastro no painel' "$(chamar '{"p_painel": 7}' "$TOKEN")" 403 'sem acesso a este painel'

[ "$falhas" -eq 0 ]
