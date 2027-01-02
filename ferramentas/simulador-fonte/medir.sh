#!/usr/bin/env bash
# Mede a coleta de ponta a ponta no banco descartável, com o simulador de fonte (etapas 071, 078 e 084):
# liga duas fontes de teste, deixa as rotinas do pg_cron rodarem por N minutos e imprime o relatório
# (coletas por desfecho, disparos no mesmo segundo, sessões abertas, idade do dado, saúde das fontes).
# Só fala com o contêiner local do harness. Ao terminar, desliga e remove tudo o que criou.
# Uso: ferramentas/simulador-fonte/medir.sh [minutos]     (padrão: 30; precisa de npm run db:subir && npm run db:aplicar)
set -euo pipefail

MINUTOS="${1:-30}"
NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PORTA_SIM="${PROMO360_SIM_PORTA:-8790}"
export SKIP_DOCKER_SHIM=1

sql() { docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 "$@"; }

[ -n "$(docker ps -q --filter "name=^${NOME}$")" ] || { echo "erro: o contêiner ${NOME} não está no ar (npm run db:subir && npm run db:aplicar)" >&2; exit 1; }

PONTE="$(docker inspect "$NOME" --format '{{range .NetworkSettings.Networks}}{{.Gateway}}{{end}}')"
CHAVE="chave-local-$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')"
BASE="http://${PONTE}:${PORTA_SIM}"

limpar() {
  [ -n "${PID_SIM:-}" ] && kill "$PID_SIM" 2>/dev/null || true
  [ -n "${PID_SIM2:-}" ] && kill "$PID_SIM2" 2>/dev/null || true
  sql >/dev/null 2>&1 <<'SQL' || true
delete from ingestao.fonte where tipo = 'teste';
delete from vault.secrets where name like 'promo360\_leitura\_simulador%';
delete from medida.indicador where nome = 'indicador do simulador';
SQL
}
trap limpar EXIT
limpar

# Um simulador por fonte: a carga traz o código da fonte, e carga de outra fonte é recusada.
PORTA_SIM2=$((PORTA_SIM + 1))
BASE2="http://${PONTE}:${PORTA_SIM2}"
SIM_HOST="$PONTE" SIM_PORTA="$PORTA_SIM" SIM_CHAVE="$CHAVE" SIM_FONTE=simulador node "$RAIZ/ferramentas/simulador-fonte/servidor.mjs" >/dev/null 2>&1 &
PID_SIM=$!
SIM_HOST="$PONTE" SIM_PORTA="$PORTA_SIM2" SIM_CHAVE="$CHAVE" SIM_FONTE=simulador2 node "$RAIZ/ferramentas/simulador-fonte/servidor.mjs" >/dev/null 2>&1 &
PID_SIM2=$!
sleep 1
curl -s -o /dev/null "${BASE}/saude" && curl -s -o /dev/null "${BASE2}/saude" || { echo "erro: o simulador não subiu em ${BASE} e ${BASE2}" >&2; exit 1; }

sql -v base="$BASE" -v base2="$BASE2" -v chave="$CHAVE" >/dev/null <<'SQL'
insert into medida.indicador (codigo, painel, familia, nome) values
  ('P07.F1.I01', 7, 'F1', 'indicador do simulador'), ('P07.E.01', 7, 'E', 'indicador do simulador')
on conflict (codigo) do nothing;
select vault.create_secret(:'chave', 'promo360_leitura_simulador', 'segredo local de teste');
select vault.create_secret(:'chave', 'promo360_leitura_simulador2', 'segredo local de teste');
insert into ingestao.fonte (codigo, nome, tipo, url_porta, nome_segredo_vault, ativa, ligada_em, estagio, deslocamento_s) values
  ('simulador', 'Simulador local', 'teste', :'base' || '/boa/indicadores-360', 'promo360_leitura_simulador', true, now(), 'em_implantacao', 0),
  ('simulador2', 'Simulador local 2', 'teste', :'base2' || '/vazia/indicadores-360', 'promo360_leitura_simulador2', true, now(), 'em_implantacao', 5);
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde)
select codigo, '1', 'indicadores-360.v1', current_date from ingestao.fonte where tipo = 'teste';
SQL

echo "medindo por ${MINUTOS} min (início: $(date '+%H:%M:%S'))…"
max_sessoes=0
fim=$(( $(date +%s) + MINUTOS * 60 ))
while [ "$(date +%s)" -lt "$fim" ]; do
  n="$(sql -c "select count(*) from pg_stat_activity where application_name = 'pg_cron' or query like '%ingestao.rodar_coleta%' and pid <> pg_backend_pid()")"
  [ "$n" -gt "$max_sessoes" ] && max_sessoes="$n"
  sleep 5
done
sleep 12

echo "== rotinas agendadas"
sql -c "select jobname || ' · ' || schedule from cron.job where jobname like 'coleta-%' or jobname in ('saude-fontes', 'limpeza-ingestao') order by 1"
echo "== coletas por fonte e desfecho"
sql -c "select fonte || ' · ' || resultado || ' · ' || count(*) from ingestao.execucao_coleta where fonte like 'simulador%' group by fonte, resultado order by fonte, resultado"
echo "== pares de coletas das duas fontes disparadas no mesmo segundo"
sql -c "select count(*) from ingestao.execucao_coleta a join ingestao.execucao_coleta b on a.fonte = 'simulador' and b.fonte = 'simulador2' and date_trunc('second', a.disparada_em) = date_trunc('second', b.disparada_em)"
echo "== maior número de sessões das rotinas vistas de uma vez (amostra a cada 5 s)"
echo "$max_sessoes"
echo "== idade do dado ao ficar disponível (respondida_em − gerado_em), em segundos: fonte · coletas · mediana · pior caso"
sql -c "select fonte || ' · ' || count(*) || ' · ' || round((percentile_cont(0.5) within group (order by extract(epoch from respondida_em - gerado_em)))::numeric, 2) || ' · ' || round(max(extract(epoch from respondida_em - gerado_em))::numeric, 2) from ingestao.execucao_coleta where fonte like 'simulador%' and resultado = 'ok' group by fonte order by 1"
echo "== execuções das rotinas no pg_cron: rotina · estado · vezes"
sql -c "select j.jobname || ' · ' || d.status || ' · ' || count(*) from cron.job_run_details d join cron.job j on j.jobid = d.jobid where j.jobname like 'coleta-simulador%' or j.jobname = 'saude-fontes' group by j.jobname, d.status order by j.jobname, d.status"
if [ "$(sql -c "select to_regclass('ingestao.saude_fonte') is not null")" = "t" ]; then
  echo "== saúde das fontes de teste: fonte · estado · idade do dado (s) · mediana do dia (s) · pior do dia (s) · desvio de relógio (s)"
  sql -c "select fonte || ' · ' || estado || ' · ' || coalesce(idade_dado_s::text, '—') || ' · ' || coalesce(idade_mediana_dia_s::text, '—') || ' · ' || coalesce(idade_pior_dia_s::text, '—') || ' · ' || coalesce(desvio_relogio_s::text, '—') from ingestao.saude_fonte where fonte like 'simulador%' order by 1"
fi
echo "fim: $(date '+%H:%M:%S')"
