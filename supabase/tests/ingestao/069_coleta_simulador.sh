#!/usr/bin/env bash
# Etapas 068 a 070, de verdade: o pg_net do banco descartável chama o simulador de fonte
# (ferramentas/simulador-fonte/) e cada desfecho é conferido em ingestao.execucao_coleta:
# resposta boa (ok), 500 (erro_http), lenta além do limite (tempo_esgotado) e silêncio (sem_resposta).
# Roda dentro de `npm run db:testar`. Nunca chama sistema real: só o simulador, na rede do contêiner.
set -euo pipefail
# Não herda a entrada padrão de quem chama (o db:testar lê dela a lista de testes).
exec </dev/null

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PORTA_SIM="${PROMO360_SIM_PORTA:-8787}"
export SKIP_DOCKER_SHIM=1

sql() { docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 "$@"; }

# O simulador escuta no endereço da máquina dentro da rede do contêiner (só o contêiner alcança).
PONTE="$(docker inspect "$NOME" --format '{{range .NetworkSettings.Networks}}{{.Gateway}}{{end}}')"
CHAVE="chave-local-$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')"
BASE="http://${PONTE}:${PORTA_SIM}"

limpar() {
  [ -n "${PID_SIM:-}" ] && kill "$PID_SIM" 2>/dev/null || true
  sql >/dev/null 2>&1 <<'SQL' || true
delete from ingestao.fonte where tipo = 'teste';
delete from vault.secrets where name like 'promo360\_leitura\_simulador%';
delete from medida.indicador where nome = 'indicador do simulador';
SQL
}
trap limpar EXIT
limpar

SIM_HOST="$PONTE" SIM_PORTA="$PORTA_SIM" SIM_CHAVE="$CHAVE" SIM_ATRASO_MS=4000 \
  node "$RAIZ/ferramentas/simulador-fonte/servidor.mjs" >/dev/null 2>&1 &
PID_SIM=$!
for _ in $(seq 1 30); do
  curl -s -o /dev/null "${BASE}/saude" && break
  sleep 0.2
done
curl -s -o /dev/null "${BASE}/saude" || { echo "not ok - o simulador não subiu em ${BASE}"; exit 1; }

sql -v base="$BASE" -v chave="$CHAVE" >/dev/null <<'SQL'
insert into medida.indicador (codigo, painel, familia, nome) values
  ('P07.F1.I01', 7, 'F1', 'indicador do simulador'), ('P07.E.01', 7, 'E', 'indicador do simulador')
on conflict (codigo) do nothing;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, nome_segredo_vault, ativa, ligada_em, estagio, tempo_limite_ms) values
  ('simulador', 'Simulador: resposta boa', 'teste', :'base' || '/boa/indicadores-360', 'promo360_leitura_simulador', true, now(), 'em_implantacao', 1000),
  ('simulador500', 'Simulador: erro 500', 'teste', :'base' || '/erro500/indicadores-360', 'promo360_leitura_simulador500', true, now(), 'em_implantacao', 1000),
  ('simuladorlento', 'Simulador: lento', 'teste', :'base' || '/lenta/indicadores-360', 'promo360_leitura_simuladorlento', true, now(), 'em_implantacao', 1000),
  ('simuladormudo', 'Simulador: silêncio', 'teste', :'base' || '/silencio/indicadores-360', 'promo360_leitura_simuladormudo', true, now(), 'em_implantacao', 1000),
  ('simuladorsemacesso', 'Simulador: chave errada', 'teste', :'base' || '/boa/indicadores-360', 'promo360_leitura_simuladorsemacesso', true, now(), 'em_implantacao', 1000);
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde)
select codigo, '1', 'indicadores-360.v1', current_date from ingestao.fonte where tipo = 'teste';
select vault.create_secret(:'chave', nome_segredo_vault, 'segredo local de teste')
from ingestao.fonte where tipo = 'teste' and codigo <> 'simuladorsemacesso';
select vault.create_secret('chave-errada-de-teste', 'promo360_leitura_simuladorsemacesso', 'segredo local de teste');
-- Fonte ativa ganha a rotina coleta-<fonte> (etapa 071); aqui a coleta é disparada à mão, uma vez:
-- sem tirar a rotina, a virada do minuto dispararia uma segunda coleta no meio do teste.
select cron.unschedule(jobname) from cron.job where jobname like 'coleta-simulador%';
select ingestao.coletar(codigo) from ingestao.fonte where tipo = 'teste';
SQL

pendentes="$(sql -c "select count(*) from ingestao.execucao_coleta e join ingestao.fonte f on f.codigo = e.fonte where f.tipo = 'teste' and e.resultado = 'pendente' and e.pedido_net_id is not null")"

# Espera o pg_net entregar (o lento estoura em 1 s) e recolhe.
sleep 3
sql >/dev/null <<'SQL'
select ingestao.recolher_respostas();
select ingestao.processar_carga(e.id) from ingestao.execucao_coleta e
where e.resultado = 'pendente' and e.respondida_em is not null order by e.id;
SQL

falhas=0
conferir() { # rótulo, obtido, esperado
  if [ "$2" = "$3" ]; then
    echo "ok - $1"
  else
    echo "not ok - $1 (esperado: $3 · obtido: $2)"
    falhas=$((falhas + 1))
  fi
}
desfecho() { sql -c "select resultado || coalesce(' ' || status_http, '') from ingestao.execucao_coleta where fonte = '$1'"; }

conferir "cinco chamadas geram cinco coletas pendentes com pedido_net_id" "$pendentes" "5"
conferir "resposta boa do simulador: coleta ok" "$(desfecho simulador)" "ok 200"
conferir "resposta boa: 2 itens aceitos e nenhum recusado" \
  "$(sql -c "select itens_aceitos || '+' || itens_rejeitados from ingestao.execucao_coleta where fonte = 'simulador'")" "2+0"
conferir "os 2 itens estão na fila do motor" "$(sql -c "select count(*) from ingestao.item_aceito where fonte = 'simulador'")" "2"
conferir "500 do simulador: erro_http" "$(desfecho simulador500)" "erro_http 500"
conferir "resposta lenta além do limite: tempo_esgotado" "$(desfecho simuladorlento)" "tempo_esgotado"
conferir "conexão derrubada sem resposta: sem_resposta" "$(desfecho simuladormudo)" "sem_resposta"
conferir "chave errada: erro_http 401 e fonte marcada" \
  "$(sql -c "select e.resultado || ' ' || e.status_http || ' ' || (f.credencial_recusada_em is not null)::text from ingestao.execucao_coleta e join ingestao.fonte f on f.codigo = e.fonte where e.fonte = 'simuladorsemacesso'")" "erro_http 401 true"
conferir "resposta com erro não cria item aceito" \
  "$(sql -c "select count(*) from ingestao.item_aceito where fonte <> 'simulador' and fonte like 'simulador%'")" "0"
conferir "nenhuma coleta ficou pendente" \
  "$(sql -c "select count(*) from ingestao.execucao_coleta e join ingestao.fonte f on f.codigo = e.fonte where f.tipo = 'teste' and e.resultado = 'pendente'")" "0"
conferir "a chave não aparece em ingestao.execucao_coleta" \
  "$(sql -v chave="$CHAVE" <<<"select count(*) from ingestao.execucao_coleta e where e::text like '%' || :'chave' || '%'")" "0"
conferir "erro curto e sem corpo (máximo 200 caracteres)" \
  "$(sql -c "select coalesce(max(char_length(erro)), 0) <= 200 and count(*) filter (where erro like '%falha_interna_simulada%') = 0 from ingestao.execucao_coleta where fonte like 'simulador%'")" "t"

[ "$falhas" -eq 0 ]
