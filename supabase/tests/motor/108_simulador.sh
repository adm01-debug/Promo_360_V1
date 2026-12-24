#!/usr/bin/env bash
# Etapa 108 · o motor de ponta a ponta com rede de verdade, no banco descartável:
# o pg_net do banco chama a porta indicadores-360 do simulador local → a carga é validada → os itens
# aceitos viram medida → o avaliador abre o alerta (em silêncio, Q67) → nada entra na fila de avisos.
# O mesmo caminho até a fila e até a api, com a regra liberada pelo dono, está em supabase/tests/108_motor.sql.
# Nunca chama sistema real. Nenhuma fonte de verdade é ligada; ao terminar, remove o que criou.
set -euo pipefail
exec </dev/null

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PORTA_SIM="${PROMO360_SIM_PORTA:-8787}"
export SKIP_DOCKER_SHIM=1

sql() { docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 "$@"; }

PONTE="$(docker inspect "$NOME" --format '{{range .NetworkSettings.Networks}}{{.Gateway}}{{end}}')"
CHAVE="chave-local-$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')"
BASE="http://${PONTE}:${PORTA_SIM}"

limpar() {
  [ -n "${PID_SIM:-}" ] && kill "$PID_SIM" 2>/dev/null || true
  sql >/dev/null 2>&1 <<'SQL' || true
delete from alerta.atencao where causa in (select causa from alerta.ocorrencia where fonte = 'simulador');
delete from ingestao.fonte where tipo = 'teste';
delete from vault.secrets where name like 'promo360\_leitura\_simulador%';
SQL
}
trap limpar EXIT
limpar

# O simulador manda em P07.E.01 o minuto do relógio; a regra A-P07-G0-01 dispara com valor >= 1.
# Na virada da hora o valor é 0: espera o minuto seguinte para o caso ser sempre o mesmo.
while [ "$(date -u +%M)" = "00" ] || { [ "$(date -u +%M)" = "59" ] && [ "$(date -u +%S)" -gt 40 ]; }; do sleep 5; done

SIM_HOST="$PONTE" SIM_PORTA="$PORTA_SIM" SIM_CHAVE="$CHAVE" node "$RAIZ/ferramentas/simulador-fonte/servidor.mjs" >/dev/null 2>&1 &
PID_SIM=$!
for _ in $(seq 1 30); do curl -s -o /dev/null "${BASE}/saude" && break; sleep 0.2; done
curl -s -o /dev/null "${BASE}/saude" || { echo "not ok - o simulador não subiu em ${BASE}"; exit 1; }

sql -v base="$BASE" -v chave="$CHAVE" >/dev/null <<'SQL'
insert into ingestao.fonte (codigo, nome, tipo, url_porta, nome_segredo_vault, ativa, ligada_em, estagio, tempo_limite_ms)
values ('simulador', 'Simulador: motor de ponta a ponta', 'teste', :'base' || '/boa/indicadores-360', 'promo360_leitura_simulador', true, now(), 'em_implantacao', 2000);
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('simulador', '1', 'indicadores-360.v1', current_date);
select vault.create_secret(:'chave', 'promo360_leitura_simulador', 'segredo local de teste');
-- A coleta é disparada à mão, uma vez: sem tirar a rotina, a virada do minuto dispararia outra no meio do teste.
select cron.unschedule(jobname) from cron.job where jobname like 'coleta-simulador%';
select ingestao.coletar('simulador');
SQL
sleep 3
sql >/dev/null <<'SQL'
select ingestao.recolher_respostas();
select ingestao.processar_carga(e.id) from ingestao.execucao_coleta e
where e.fonte = 'simulador' and e.resultado = 'pendente' and e.respondida_em is not null order by e.id;
SQL

falhas=0
conferir() { if [ "$2" = "$3" ]; then echo "ok - $1"; else echo "not ok - $1 (esperado: $3 · obtido: $2)"; falhas=$((falhas + 1)); fi; }

conferir "porta: o pg_net chamou o simulador e a coleta fechou ok" \
  "$(sql -c "select resultado || ' ' || status_http || ' ' || itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where fonte = 'simulador'")" "ok 200 2+0"
ENVIADO="$(sql -c "select valor from ingestao.item_aceito where fonte = 'simulador' and codigo = 'P07.E.01'")"
conferir "item aceito: os 2 itens da carga estão na fila do motor" "$(sql -c "select count(*) from ingestao.item_aceito where fonte = 'simulador'")" "2"

sql >/dev/null <<'SQL'
select medida.recalcular();
select medida.calcular_semaforo();
select alerta.atualizar_silencio();
select alerta.avaliar();
SQL

conferir "medida: medida.valor_atual tem o mesmo valor que a porta mandou em P07.E.01" \
  "$(sql -c "select a.valor from medida.valor_atual a join medida.recorte r on r.id = a.recorte_id where a.indicador = 'P07.E.01' and a.fonte = 'simulador' and r.nivel = 'empresa'")" "$ENVIADO"
conferir "medida: o item de um setor que o núcleo não conhece é recusado com o motivo, sem virar número" \
  "$(sql -c "select count(*) filter (where i.recusa_motor is not null) || '/' || (select count(*) from medida.valor_atual a where a.indicador = 'P07.F1.I01' and a.fonte = 'simulador') from ingestao.item_aceito i where i.fonte = 'simulador' and i.codigo = 'P07.F1.I01'")" "1/0"
conferir "nenhum item ficou sem aplicar" "$(sql -c "select count(*) from ingestao.item_aceito where fonte = 'simulador' and aplicado_em is null")" "0"
conferir "semáforo: sem meta cadastrada a Gravação não fica verde" \
  "$(sql -c "select count(*) from medida.estado_semaforo where painel = 7 and cor = 'verde'")" "0"
conferir "alerta: a regra A-P07-G0-01 abriu a ocorrência com o valor da porta, em silêncio (Q67)" \
  "$(sql -c "select estado || ' ' || (valor_observado = ${ENVIADO:-0})::text || ' ' || fonte from alerta.ocorrencia where regra = 'A-P07-G0-01' and fonte = 'simulador' and encerrada_em is null")" "silencio true simulador"
conferir "fila de aviso: em silêncio, nenhuma entrega foi criada" \
  "$(sql -c "select count(*) from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.fonte = 'simulador'")" "0"
conferir "a chave de leitura não ficou em nenhuma tabela do motor" \
  "$(sql -v chave="$CHAVE" <<<"select (select count(*) from medida.valor_atual v where v::text like '%' || :'chave' || '%') + (select count(*) from alerta.ocorrencia o where o::text like '%' || :'chave' || '%') + (select count(*) from ingestao.item_aceito i where i::text like '%' || :'chave' || '%')")" "0"

[ "$falhas" -eq 0 ]
