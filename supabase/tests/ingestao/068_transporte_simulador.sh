#!/usr/bin/env bash
# Etapa 068 (transporte): a coleta manda a chave de leitura no cabeçalho cadastrado na fonte.
# Duas formas provadas contra o simulador local, pelo pg_net do banco descartável:
#   porta própria     → Authorization: Bearer <chave>
#   atrás de gateway  → apikey + Authorization com a chave PÚBLICA, e a chave de leitura em X-Indicadores-Chave
# Nunca chama sistema real. Nenhuma fonte de verdade é ligada.
set -euo pipefail
exec </dev/null

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PORTA_SIM="${PROMO360_SIM_PORTA:-8787}"
export SKIP_DOCKER_SHIM=1

sql() { docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 "$@"; }

PONTE="$(docker inspect "$NOME" --format '{{range .NetworkSettings.Networks}}{{.Gateway}}{{end}}')"
CHAVE="chave-local-$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')"
PUBLICA="chave-publica-do-simulador"
BASE="http://${PONTE}:${PORTA_SIM}"

limpar() {
  [ -n "${PID_SIM:-}" ] && kill "$PID_SIM" 2>/dev/null || true
  sql >/dev/null 2>&1 <<'SQL' || true
delete from ingestao.fonte where tipo = 'teste';
delete from vault.secrets where name like 'promo360\_leitura\_simulador%';
SQL
}
trap limpar EXIT
limpar

SIM_HOST="$PONTE" SIM_PORTA="$PORTA_SIM" SIM_CHAVE="$CHAVE" node "$RAIZ/ferramentas/simulador-fonte/servidor.mjs" >/dev/null 2>&1 &
PID_SIM=$!
for _ in $(seq 1 30); do curl -s -o /dev/null "${BASE}/saude" && break; sleep 0.2; done
curl -s -o /dev/null "${BASE}/saude" || { echo "not ok - o simulador não subiu em ${BASE}"; exit 1; }

sql -v base="$BASE" -v chave="$CHAVE" -v publica="$PUBLICA" >/dev/null <<'SQL'
insert into ingestao.fonte (codigo, nome, tipo, url_porta, nome_segredo_vault, ativa, ligada_em, estagio, tempo_limite_ms,
                            cabecalho_da_chave, prefixo_da_chave, cabecalhos_publicos) values
  ('simulador', 'Simulador: porta própria', 'teste', :'base' || '/boa/indicadores-360', 'promo360_leitura_simulador', true, now(), 'em_implantacao', 2000,
   'Authorization', 'Bearer ', '{}'),
  ('simuladorgateway', 'Simulador: atrás de gateway', 'teste', :'base' || '/gateway/simuladorgateway/indicadores-360', 'promo360_leitura_simuladorgateway', true, now(), 'em_implantacao', 2000,
   'X-Indicadores-Chave', '', jsonb_build_object('apikey', :'publica', 'Authorization', 'Bearer ' || :'publica')),
  ('simuladorgwerrada', 'Simulador: gateway, chave de leitura errada', 'teste', :'base' || '/gateway/indicadores-360', 'promo360_leitura_simuladorgwerrada', true, now(), 'em_implantacao', 2000,
   'X-Indicadores-Chave', '', jsonb_build_object('apikey', :'publica', 'Authorization', 'Bearer ' || :'publica')),
  ('simuladorgwnaporta', 'Simulador: gateway, chave no cabeçalho antigo', 'teste', :'base' || '/gateway/indicadores-360', 'promo360_leitura_simuladorgwnaporta', true, now(), 'em_implantacao', 2000,
   'Authorization', 'Bearer ', '{}');
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde)
select codigo, '1', 'indicadores-360.v1', current_date from ingestao.fonte where tipo = 'teste';
select vault.create_secret(:'chave', nome_segredo_vault, 'segredo local de teste')
from ingestao.fonte where tipo = 'teste' and codigo <> 'simuladorgwerrada';
select vault.create_secret('chave-errada-de-teste', 'promo360_leitura_simuladorgwerrada', 'segredo local de teste');
-- Fonte ativa ganha a rotina coleta-<fonte> (etapa 071); aqui a coleta é disparada à mão, uma vez:
-- sem tirar a rotina, a virada do minuto dispararia uma segunda coleta no meio do teste.
select cron.unschedule(jobname) from cron.job where jobname like 'coleta-simulador%';
select ingestao.coletar(codigo) from ingestao.fonte where tipo = 'teste';
SQL
sleep 3
sql >/dev/null <<'SQL'
select ingestao.recolher_respostas();
select ingestao.processar_carga(e.id) from ingestao.execucao_coleta e
where e.resultado = 'pendente' and e.respondida_em is not null order by e.id;
SQL

falhas=0
conferir() { if [ "$2" = "$3" ]; then echo "ok - $1"; else echo "not ok - $1 (esperado: $3 · obtido: $2)"; falhas=$((falhas + 1)); fi; }
desfecho() { sql -c "select resultado || coalesce(' ' || status_http, '') from ingestao.execucao_coleta where fonte = '$1'"; }
recusa() { sql -c "select count(*) from ingestao.fonte where codigo = '$1' and $2"; }

conferir "porta própria: chave em Authorization: Bearer → coleta ok" "$(desfecho simulador)" "ok 200"
conferir "atrás de gateway: cabeçalhos públicos + chave em X-Indicadores-Chave → coleta ok" "$(desfecho simuladorgateway)" "ok 200"
conferir "as duas formas entregam os 2 itens da resposta" \
  "$(sql -c "select string_agg(itens_aceitos::text, '+' order by fonte) from ingestao.execucao_coleta where fonte in ('simulador', 'simuladorgateway')")" "2+2"
conferir "gateway com chave de leitura errada: 401 e fonte marcada" \
  "$(sql -c "select e.resultado || ' ' || e.status_http || ' ' || (f.credencial_recusada_em is not null)::text from ingestao.execucao_coleta e join ingestao.fonte f on f.codigo = e.fonte where e.fonte = 'simuladorgwerrada'")" "erro_http 401 true"
conferir "gateway chamado no formato antigo (chave em Authorization): 401" "$(desfecho simuladorgwnaporta)" "erro_http 401"
conferir "a chave de leitura não fica em ingestao.fonte nem em ingestao.execucao_coleta" \
  "$(sql -v chave="$CHAVE" <<<"select (select count(*) from ingestao.fonte f where f::text like '%' || :'chave' || '%') + (select count(*) from ingestao.execucao_coleta e where e::text like '%' || :'chave' || '%')")" "0"
conferir "cabeçalho público com chave secreta é recusado" \
  "$(sql 2>&1 <<<"update ingestao.fonte set cabecalhos_publicos = '{\"apikey\": \"sb_secret_valor-de-teste\"}' where codigo = 'simuladorgateway'" | grep -c 'fonte_cabecalhos_so_publicos' || true)" "1"
conferir "cabeçalho público com token de gestão (sbp_) é recusado" \
  "$(sql 2>&1 <<<"update ingestao.fonte set cabecalhos_publicos = '{\"apikey\": \"sbp_valor-de-teste\"}' where codigo = 'simuladorgateway'" | grep -c 'fonte_cabecalhos_so_publicos' || true)" "1"
JWT_SERVICO="x.$(printf '{"role":"service_role"}' | base64 | tr '+/' '-_' | tr -d '=').y"
conferir "cabeçalho público com JWT de papel service_role é recusado" \
  "$(sql -v jwt="$JWT_SERVICO" 2>&1 <<<"update ingestao.fonte set cabecalhos_publicos = jsonb_build_object('apikey', :'jwt') where codigo = 'simuladorgateway'" | grep -c 'fonte_cabecalhos_so_publicos' || true)" "1"
conferir "cabeçalho público não pode repetir o cabeçalho da chave" \
  "$(sql 2>&1 <<<"update ingestao.fonte set cabecalhos_publicos = '{\"x-indicadores-chave\": \"qualquer\"}' where codigo = 'simuladorgateway'" | grep -c 'fonte_cabecalhos_so_publicos' || true)" "1"
conferir "cabeçalho fora da lista é recusado" \
  "$(sql 2>&1 <<<"update ingestao.fonte set cabecalho_da_chave = 'Cookie', prefixo_da_chave = '' where codigo = 'simuladorgateway'" | grep -c 'violates check constraint' || true)" "1"
conferir "prefixo Bearer só com Authorization" \
  "$(sql 2>&1 <<<"update ingestao.fonte set prefixo_da_chave = 'Bearer ' where codigo = 'simuladorgateway'" | grep -c 'fonte_prefixo_so_com_authorization' || true)" "1"
conferir "nenhuma fonte de verdade foi ligada" "$(sql -c "select count(*) from ingestao.fonte where tipo = 'externa' and ativa")" "0"

[ "$falhas" -eq 0 ]
